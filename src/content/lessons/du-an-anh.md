Một trạm cứu hộ chó mèo mỗi ngày đăng vài chục bài tìm chủ mới. Bài nào ghi đúng giống thì người muốn nhận nuôi tìm ra nhanh hơn hẳn. Nhưng tình nguyện viên trực ca không phải ai cũng phân biệt nổi mèo Ragdoll với mèo Birman. Trạm nhờ bạn làm một việc: chụp ảnh lên thì máy **gợi ý ba giống**, người trực chọn một, hoặc bỏ qua.

Dự án này đi trọn một vòng: soi dữ liệu, đặt mốc, tinh chỉnh, đọc lỗi, đóng gói thành dịch vụ, rồi tìm cách phá nó. Bạn sẽ gặp một chuyện hơi bất ngờ ở ngày thứ ba: mô hình được dạy kỹ hơn lại *thua* mô hình gần như không dạy gì. Toàn bộ code chạy trên máy cá nhân không có GPU. Hãy dành bảy buổi tối.

```video
{
  "title": "24. Học chuyển giao (Transfer Learning) - [Convolutional Neural Networks]",
  "source": "namkuner",
  "youtubeId": "SjBPrsRL9E4",
  "searchQuery": "namkuner 24 Học chuyển giao Transfer Learning - Convolutional Neural Networks",
  "length": "8:48",
  "lang": "vi",
  "note": "Học chuyển giao trong chín phút: mượn một mạng đã học trên hàng triệu ảnh rồi dạy thêm việc mới. Đây là ý tưởng trung tâm của dự án."
}
```

## Đề bài và thước đo

### Thế nào là xong?

| Yêu cầu | Đo bằng gì | Ngưỡng |
|---|---|---|
| Gợi ý có ích | Giống đúng nằm trong ba gợi ý, trên ảnh chưa từng thấy | 95% |
| Đáng tin khi tỏ ra chắc | Trong những lần máy ghi "chắc", đúng ngay gợi ý đầu | 98% |
| Đủ nhanh | Một ảnh trên CPU của máy thường | 200 mili giây |
| Không sập | Tệp rác, ảnh khổng lồ, ảnh điện thoại bị xoay | Qua hết test |

Vì sao là *ba* gợi ý mà không phải một? Vì có người đứng đó chọn. Việc của máy là rút 37 lựa chọn xuống còn ba, và nói thật khi nó không chắc.

### Dữ liệu

[Oxford-IIIT Pet](https://www.robots.ox.ac.uk/~vgg/data/pets/) có 7.349 ảnh của 12 giống mèo và 25 giống chó, đã chia sẵn tập học và tập thi. Giấy phép là CC BY-SA 4.0, còn bản quyền từng tấm ảnh vẫn thuộc về người chụp. Vì vậy bài này không đăng lại ảnh nào, và bạn cũng đừng đưa thư mục ảnh lên GitHub, chỉ đưa code và lệnh tải.

```bash title="Chuẩn bị, tải khoảng 800 MB"
python -m venv .venv && source .venv/bin/activate
pip install torch torchvision timm scikit-learn pillow safetensors \
    onnx onnxscript onnxruntime fastapi uvicorn python-multipart \
    pytest httpx
python -c "from torchvision.datasets import OxfordIIITPet as P; \
P('.', download=True)"
```

Trên Windows, dòng kích hoạt môi trường là `.venv\Scripts\activate`.

### Một câu hỏi khó chịu, nên hỏi ngay từ đầu

Chó mèo ở trạm cứu hộ Việt Nam phần lớn là chó ta, mèo mướp, hoặc lai đủ thứ. Chúng **không nằm trong 37 giống nào cả**. Một mô hình phân loại thì luôn phải chọn một trong 37 cái tên. Hãy giữ câu hỏi này trong đầu, ngày thứ tư ta sẽ đo xem nó tệ tới đâu.

## Ngày 1: soi dữ liệu trước khi dạy

Mở ảnh ra xem bằng mắt mười phút, rồi viết code hỏi những câu mà mắt không đếm nổi: có ảnh nào hỏng, bị xoay, hay trùng nhau không?

```python no-run title="chuan_bi.py"
"""Soi thư mục ảnh, bỏ ảnh trùng, rồi đưa mọi ảnh về cùng một cỡ."""
import csv
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

GOC = Path("oxford-iiit-pet")


def mo(tep: Path) -> tuple[Image.Image, dict]:
    with Image.open(tep) as anh:
        tin = {"định dạng": anh.format, "kiểu màu": anh.mode,
               "xoay": anh.getexif().get(274, 1) != 1}
        # EXIF ghi "ảnh này phải xoay", Pillow không tự xoay hộ bạn
        return ImageOps.exif_transpose(anh).convert("RGB"), tin


def dau_van_tay(anh: Image.Image) -> bytes:
    """dHash: thu về 9 x 8 ô xám, ghi lại ô nào sáng hơn ô bên trái."""
    o = np.asarray(anh.convert("L").resize((9, 8), Image.BILINEAR), int)
    return (o[:, 1:] > o[:, :-1]).tobytes()


def xu_ly(ten: str):
    anh, tin = mo(GOC / "images" / f"{ten}.jpg")
    vuong = ImageOps.fit(anh, (256, 256), Image.BICUBIC)  # cắt giữa
    return np.asarray(vuong), dau_van_tay(anh), tin


dong = []
for tap in ("trainval", "test"):
    for d in (GOC / f"annotations/{tap}.txt").read_text().splitlines():
        ten, lop, loai, _ = d.split()
        dong.append((ten, int(lop) - 1, "mèo" if loai == "1" else "chó",
                     "học" if tap == "trainval" else "thi"))
with ThreadPoolExecutor() as tho:
    kq = list(tho.map(xu_ly, [d[0] for d in dong]))

for cot in ("định dạng", "kiểu màu", "xoay"):
    print(f"{cot:9s}", dict(Counter(str(k[2][cot]) for k in kq)))
nhom = defaultdict(list)
for i, (_, van_tay, _) in enumerate(kq):
    nhom[van_tay].append(i)
nhom = [g for g in nhom.values() if len(g) > 1]
lan = [g for g in nhom if len({dong[i][3] for i in g}) > 1]
print(f"{len(nhom)} nhóm ảnh trùng nhau, "
      f"{len(lan)} nhóm có mặt ở cả hai tập")
print("ví dụ:", [dong[i][0] for i in lan[0]])

# Giữ mỗi nhóm một ảnh, ưu tiên bỏ ở tập học để tập thi nguyên vẹn
bo = {i for g in nhom
      for i in sorted(g, key=lambda i: dong[i][3] == "học")[1:]}
giu = [i for i in range(len(dong)) if i not in bo]
np.save("anh-256.npy", np.stack([kq[i][0] for i in giu]))
with open("nhan.csv", "w", newline="", encoding="utf-8") as f:
    csv.writer(f).writerows([("ten", "lop", "loai", "tap"),
                             *(dong[i] for i in giu)])
print(f"bỏ {len(bo)} ảnh, còn", dict(Counter(dong[i][3] for i in giu)))
```

```output
định dạng {'JPEG': 7345, 'PNG': 4}
kiểu màu  {'RGB': 7346, 'RGBA': 3}
xoay      {'False': 7345, 'True': 4}
30 nhóm ảnh trùng nhau, 19 nhóm có mặt ở cả hai tập
ví dụ: ['Egyptian_Mau_138', 'Egyptian_Mau_219']
bỏ 30 ảnh, còn {'học': 3655, 'thi': 3664}
```

Hàm `dau_van_tay` là một mẹo hay tên **dHash**: thu ảnh về 9 × 8 ô xám, rồi ghi lại ô nào sáng hơn ô bên trái. Hai bản của cùng một ảnh, dù bị nén lại hay đổi cỡ, vẫn ra cùng 64 bit đó.

Nó bắt được một chuyện đáng giật mình: 19 nhóm ảnh trùng có mặt ở **cả tập học lẫn tập thi**. Mô hình học thuộc những ảnh này thì vẫn được tính là "đoán đúng ảnh chưa từng thấy". Số ảnh ít nên điểm chỉ đổi chút xíu, nhưng ở dữ liệu tự cào về, phần trùng có thể lên tới vài chục phần trăm.

## Ngày 2: ba cái mốc

Trước khi tinh chỉnh bất cứ thứ gì, phải biết cách làm lười nhất được bao nhiêu:

```python no-run title="moc.py"
"""Ba mốc trước khi tinh chỉnh: đoán bừa, đếm màu, đặc trưng có sẵn."""
import csv
import time

import numpy as np
import timm
import torch
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X = np.load("anh-256.npy", mmap_mode="r")  # (n, 256, 256, 3), 0 tới 255
bang = list(csv.DictReader(open("nhan.csv", encoding="utf-8")))
y = np.array([int(d["lop"]) for d in bang])
hoc = np.array([d["tap"] == "học" for d in bang])
TB = torch.tensor([0.485, 0.456, 0.406]).view(3, 1, 1)
DL = torch.tensor([0.229, 0.224, 0.225]).view(3, 1, 1)


def cham(ten: str, F: np.ndarray, alpha: float) -> None:
    # scikit-learn trước bản 1.10 thì viết C=1 / alpha
    may = make_pipeline(StandardScaler(),
                        LogisticRegression(alpha=alpha, max_iter=1000))
    P = may.fit(F[hoc], y[hoc]).predict_proba(F[~hoc])
    trung = np.argsort(-P, axis=1)[:, :3] == y[~hoc][:, None]
    print(f"{ten:28s} đúng {trung[:, 0].mean():5.1%}, "
          f"có trong 3 gợi ý {trung.any(1).mean():.1%}")


print(f"đoán bừa một trong 37 giống: {1 / 37:.1%}")

# Mốc 1: chỉ đếm màu, mỗi kênh chia 4 mức
o = np.stack([(X[i, ::4, ::4] // 64 @ [16, 4, 1]).ravel()
              for i in range(len(X))])
mau = np.stack([np.bincount(h, minlength=64) for h in o]) / o.shape[1]
cham("đếm màu + hồi quy logistic", mau, 10)

# Mốc 2: MobileNet đã học trên ImageNet, giữ nguyên mọi trọng số
than = timm.create_model("mobilenetv3_large_100", pretrained=True,
                         num_classes=0).eval()
t0, F = time.perf_counter(), []
with torch.inference_mode():
    for i in range(0, len(X), 64):
        lo = torch.tensor(X[i:i + 64, 16:240, 16:240]).permute(0, 3, 1, 2)
        F.append(than((lo / 255 - TB) / DL).numpy())
F = np.concatenate(F)
moi = (time.perf_counter() - t0) / len(X)
print(f"đặc trưng {F.shape}, {1000 * moi:.0f} mili giây mỗi ảnh")
np.save("dac-trung.npy", F.astype(np.float16))
cham("MobileNet đứng yên + logistic", F, 1000)
```

```output
đoán bừa một trong 37 giống: 2.7%
đếm màu + hồi quy logistic   đúng  7.8%, có trong 3 gợi ý 18.3%
đặc trưng (7319, 1280), 6 mili giây mỗi ảnh
MobileNet đứng yên + logistic đúng 92.0%, có trong 3 gợi ý 99.2%
```

Đếm màu chỉ được 7,8%, vừa đủ để biết bài này không ăn may được. Còn mốc thứ ba thì làm ta phải dừng lại: lấy MobileNet đã học trên ImageNet, **không sửa một trọng số nào**, chỉ học một lớp hồi quy logistic ở cuối, đã được 92% và ba gợi ý trúng 99,2%.

Có gì mờ ám không? Có một điều phải nói thẳng. ImageNet, nơi MobileNet đã học, vốn có hơn một trăm giống chó. Nhiều giống trong bài này nó *đã gặp rồi*, có khi gặp đúng cả tấm ảnh, và ta không có cách nào kiểm tra. Đem mạng này đi phân loại vết nứt bê tông thì đừng mong được 92%.

Tới đây hai yêu cầu đầu đã gần xong mà chưa cần tinh chỉnh. Người vội sẽ bỏ qua bước này, huấn luyện ba ngày, rồi khoe 85%.

## Ngày 3: tinh chỉnh, và một cú bất ngờ

Giờ thử dạy cả mạng, theo hai cách:

- **Chỉnh thẳng:** gắn một lớp cuối khởi tạo ngẫu nhiên rồi cho cả mạng học năm vòng. Đây là cách hầu hết các bài hướng dẫn trên mạng làm.
- **Chỉnh nhẹ:** lớp cuối lấy luôn từ hồi quy logistic ở ngày 2, learning rate nhỏ, và BatchNorm giữ nguyên số liệu của ImageNet.

```python no-run title="hoc.py"
"""Tinh chỉnh MobileNet trên 37 giống chó mèo, theo hai cách."""
import csv
import json
import math
import time

import numpy as np
import timm
import torch
import torch.nn.functional as F
from safetensors.torch import save_file
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X = torch.from_numpy(np.load("anh-256.npy")).permute(0, 3, 1, 2)
bang = list(csv.DictReader(open("nhan.csv", encoding="utf-8")))
y = torch.tensor([int(d["lop"]) for d in bang])
hoc = torch.tensor([d["tap"] == "học" for d in bang])
TB = torch.tensor([0.485, 0.456, 0.406]).view(3, 1, 1)
DL = torch.tensor([0.229, 0.224, 0.225]).view(3, 1, 1)
LO = 64

torch.manual_seed(0)
xao = torch.randperm(int(hoc.sum()))
tap_hoc = hoc.nonzero()[:, 0][xao[400:]]
tap_val = hoc.nonzero()[:, 0][xao[:400]]  # 400 ảnh để theo dõi
tap_thi = (~hoc).nonzero()[:, 0]


def bien_doi(a: torch.Tensor) -> torch.Tensor:
    """Mỗi lô một kiểu cắt, lật, sáng tối khác nhau. Con vật vẫn vậy."""
    k = int(torch.randint(180, 257, ()))  # cắt một ô vuông cỡ bất kỳ
    y0, x0 = torch.randint(0, 257 - k, (2,)).tolist()
    a = F.interpolate(a[:, :, y0:y0 + k, x0:x0 + k].float(), size=224,
                      mode="bilinear", antialias=True)
    lat = torch.rand(len(a)) < 0.5
    a[lat] = a[lat].flip(3)
    sang = 1 + 0.25 * (2 * torch.rand(len(a), 1, 1, 1) - 1)
    return ((a * sang).clamp(0, 255) / 255 - TB) / DL


@torch.inference_mode()
def doan(mang: torch.nn.Module, tap: torch.Tensor) -> torch.Tensor:
    mang.eval()
    return torch.cat([
        mang((X[i][:, :, 16:240, 16:240] / 255 - TB) / DL).softmax(1)
        for i in tap.split(128)])


def gan_dau(mang: torch.nn.Module) -> None:
    """Học lớp cuối bằng hồi quy logistic rồi chép vào mạng."""
    D = np.load("dac-trung.npy").astype(np.float32)[tap_hoc]
    chuan, lr = make_pipeline(
        StandardScaler(), LogisticRegression(alpha=1000, max_iter=1000)
    ).fit(D, y[tap_hoc]).named_steps.values()
    W = lr.coef_ / chuan.scale_  # gộp luôn bước chuẩn hóa vào trọng số
    lop = mang.get_classifier()
    with torch.no_grad():
        lop.weight.copy_(torch.tensor(W))
        lop.bias.copy_(torch.tensor(lr.intercept_ - W @ chuan.mean_))


def chinh(mang: torch.nn.Module, lr_than: float, lr_dau: float,
          so_vong: int, dung_yen_bn: bool) -> None:
    dau = list(mang.get_classifier().parameters())
    than = [p for p in mang.parameters() if not any(p is q for q in dau)]
    toi_uu = torch.optim.AdamW([{"params": than, "lr": lr_than},
                                {"params": dau, "lr": lr_dau}],
                               weight_decay=0.02)
    tong = so_vong * math.ceil(len(tap_hoc) / LO)
    lich = torch.optim.lr_scheduler.LambdaLR(  # khởi động rồi giảm dần
        toi_uu, lambda b: min((b + 1) / 40,
                              0.5 + 0.5 * math.cos(math.pi * b / tong)))
    for vong in range(1, so_vong + 1):
        t0 = time.perf_counter()
        mang.train()
        for m in mang.modules():  # BatchNorm giữ số liệu của ImageNet
            if dung_yen_bn and isinstance(m, torch.nn.BatchNorm2d):
                m.eval()
        for i in tap_hoc[torch.randperm(len(tap_hoc))].split(LO):
            loss = F.cross_entropy(mang(bien_doi(X[i])), y[i],
                                   label_smoothing=0.1)
            toi_uu.zero_grad()
            loss.backward()
            toi_uu.step()
            lich.step()
        dung = (doan(mang, tap_val).argmax(1) == y[tap_val]).float()
        print(f"  vòng {vong}: đúng {dung.mean():.1%} trên 400 ảnh theo "
              f"dõi, {time.perf_counter() - t0:.0f} giây")


yt = y[tap_thi]
giong = {int(d["lop"]): d for d in bang}  # một ảnh đại diện mỗi giống
kq = {"ten": [giong[c]["ten"].rsplit("_", 1)[0].replace("_", " ").title()
              for c in range(37)],
      "loai": [giong[c]["loai"] for c in range(37)], "dung": yt.tolist()}
for ma, ten in (("dung_yen", "đứng yên"), ("chinh_thang", "chỉnh thẳng"),
                ("chinh_nhe", "chỉnh nhẹ")):
    print(ten)
    torch.manual_seed(1)
    mang = timm.create_model("mobilenetv3_large_100", pretrained=True,
                             num_classes=37, drop_rate=0.2)
    if ma == "chinh_thang":  # lớp cuối bắt đầu từ số ngẫu nhiên
        chinh(mang, 3e-4, 3e-3, 5, dung_yen_bn=False)
    else:
        gan_dau(mang)
    if ma == "chinh_nhe":
        chinh(mang, 1e-4, 1e-4, 3, dung_yen_bn=True)
    top = doan(mang, tap_thi).topk(3)
    trung = top.indices == yt[:, None]
    print(f"  tập thi: đúng {trung[:, 0].float().mean():.1%}, có trong 3 "
          f"gợi ý {trung.any(1).float().mean():.1%}")
    save_file(mang.state_dict(), f"{ma}.safetensors")
    kq[ma] = {"doan": top.indices.tolist(), "chac": [
        [round(v, 3) for v in h] for h in top.values.tolist()]}
with open("du-doan-thu-cung.json", "w", encoding="utf-8") as f:
    json.dump(kq, f, ensure_ascii=False, separators=(",", ":"))
```

```output
đứng yên
  tập thi: đúng 92.0%, có trong 3 gợi ý 99.2%
chỉnh thẳng
  vòng 1: đúng 78.5% trên 400 ảnh theo dõi, 129 giây
  vòng 2: đúng 82.7% trên 400 ảnh theo dõi, 193 giây
  vòng 3: đúng 84.5% trên 400 ảnh theo dõi, 73 giây
  vòng 4: đúng 83.7% trên 400 ảnh theo dõi, 79 giây
  vòng 5: đúng 84.2% trên 400 ảnh theo dõi, 76 giây
  tập thi: đúng 85.4%, có trong 3 gợi ý 95.7%
chỉnh nhẹ
  vòng 1: đúng 94.0% trên 400 ảnh theo dõi, 58 giây
  vòng 2: đúng 92.8% trên 400 ảnh theo dõi, 58 giây
  vòng 3: đúng 93.5% trên 400 ảnh theo dõi, 58 giây
  tập thi: đúng 92.5%, có trong 3 gợi ý 99.2%
```

Chỉnh thẳng bắt máy chạy gần mười phút để *đi lùi* từ 92% xuống 85%. Vì sao? Lúc đầu lớp cuối toàn số ngẫu nhiên, nên gradient dội ngược vào thân mạng rất lớn và rất vô nghĩa. Những đặc trưng quý mà ImageNet dạy cho bị phá trước khi lớp cuối kịp ổn định. Với hơn 3.000 ảnh học, năm vòng không đủ để dựng lại những gì đã mất.

Chỉnh nhẹ thì được 92,5%. Hơn nửa điểm, vậy có nên dùng nó không? Bộ dự đoán của cả ba nằm sẵn trong `data/du-doan-thu-cung.json`, bạn chạy được ngay trên trang:

```python title="Ba mô hình, so trên từng ảnh"
import json
import math

import numpy as np

with open("data/du-doan-thu-cung.json", encoding="utf-8") as f:
    d = json.load(f)
y = np.array(d["dung"])  # giống thật của 3.664 ảnh thi, từ 0 tới 36
MAY = {"dung_yen": "đứng yên", "chinh_thang": "chỉnh thẳng",
       "chinh_nhe": "chỉnh nhẹ"}
trung = {}
for ma, ten_may in MAY.items():
    dung = np.array(d[ma]["doan"]) == y[:, None]  # (3664, 3)
    trung[ma] = dung[:, 0]
    print(f"{ten_may:12s} đúng ngay {dung[:, 0].mean():.1%}, "
          f"có trong ba gợi ý {dung.any(1).mean():.1%}")

print("\nso từng ảnh với bản đứng yên:")
for ma in ("chinh_thang", "chinh_nhe"):
    hon = int((trung[ma] & ~trung["dung_yen"]).sum())
    kem = int((trung["dung_yen"] & ~trung[ma]).sum())
    n, it = hon + kem, min(hon, kem)  # như tung đồng xu n lần
    p = min(1, 2 * sum(math.comb(n, k) for k in range(it + 1)) / 2**n)
    print(f"{MAY[ma]:12s} khá lên {hon:3d} ảnh, tệ đi {kem:3d} ảnh, "
          f"p = {p:.2g}")
```

```output
đứng yên     đúng ngay 92.0%, có trong ba gợi ý 99.2%
chỉnh thẳng  đúng ngay 85.4%, có trong ba gợi ý 95.7%
chỉnh nhẹ    đúng ngay 92.5%, có trong ba gợi ý 99.2%

so từng ảnh với bản đứng yên:
chỉnh thẳng  khá lên  80 ảnh, tệ đi 322 ảnh, p = 1.7e-35
chỉnh nhẹ    khá lên  54 ảnh, tệ đi  36 ảnh, p = 0.073
```

Chỉnh nhẹ cứu được 54 ảnh nhưng làm hỏng 36 ảnh khác, và [kiểm định](/practice/so-hai-phien-ban) cho p = 0,073: chưa đủ để nói nó hơn thật. Ba gợi ý thì y như nhau. Ta chọn bản **đứng yên**: học lại trong vài giây khi có giống mới, và ít thứ có thể hỏng hơn. Biết dừng cũng là một kỹ năng.

```video
{
  "title": "PyTorch Tutorial 15 - Transfer Learning",
  "source": "Patrick Loeber",
  "youtubeId": "K0lWSB2QoIQ",
  "searchQuery": "Patrick Loeber PyTorch Tutorial 15 - Transfer Learning",
  "length": "14:55",
  "lang": "en",
  "note": "Tinh chỉnh cả mạng so với chỉ học lớp cuối bằng PyTorch. Xem xong hãy thử đoán vì sao kết quả trong video khác với kết quả của ta."
}
```

## Ngày 4: đọc lỗi

92% nghĩa là còn 294 ảnh sai. Chúng sai *kiểu gì* quan trọng hơn con số 294:

```python tiep title="Giống nào khó, cặp nào hay nhầm?"
from collections import Counter

doan = np.array(d["dung_yen"]["doan"])[:, 0]
ten, loai = np.array(d["ten"]), np.array(d["loai"])
sai = doan != y
print(f"{sai.sum()} ảnh sai, trong đó nhầm chó với mèo: "
      f"{(loai[doan[sai]] != loai[y[sai]]).sum()}")

ti_le = np.array([(doan[y == c] == c).mean() for c in range(37)])
print("năm giống khó nhất:")
for c in ti_le.argsort()[:5]:
    print(f"  {ti_le[c]:.0%} {ten[c]}")
print("hay nhầm nhất, giống thật rồi tới câu trả lời sai:")
for (a, b), n in Counter(zip(y[sai], doan[sai])).most_common(5):
    print(f"  {n:2d} lần {ten[a]} thành {ten[b]}")
```

```output
294 ảnh sai, trong đó nhầm chó với mèo: 7
năm giống khó nhất:
  62% American Pit Bull Terrier
  64% Staffordshire Bull Terrier
  75% British Shorthair
  77% Ragdoll
  79% Maine Coon
hay nhầm nhất, giống thật rồi tới câu trả lời sai:
  19 lần American Pit Bull Terrier thành Staffordshire Bull Terrier
  17 lần Ragdoll thành Birman
  15 lần Birman thành Ragdoll
  15 lần Staffordshire Bull Terrier thành American Pit Bull Terrier
  14 lần Egyptian Mau thành Bengal
```

Lỗi dồn vào vài cặp anh em: hai giống chó bull, hai giống mèo lông dài mắt xanh. Chính người nuôi còn cãi nhau. Với những cặp đó, ba gợi ý là câu trả lời đúng đắn hơn hẳn một cái tên. Chỉ có 7 lần nhầm chó thành mèo hoặc ngược lại, bảy ảnh đó đáng mở ra xem từng cái.

### Khi nào thì được ghi "chắc"?

```python tiep title="Nói ít đi thì đúng nhiều hơn"
chac = np.array(d["dung_yen"]["chac"])[:, 0]
print("ngưỡng   dám trả lời   đúng khi đã trả lời")
for nguong in (0, 0.3, 0.5, 0.7, 0.9):
    dam = chac >= nguong
    print(f"{nguong:5.1f} {dam.mean():12.0%} {(~sai[dam]).mean():17.1%}")
```

```output
ngưỡng   dám trả lời   đúng khi đã trả lời
  0.0         100%             92.0%
  0.3          96%             93.9%
  0.5          79%             97.5%
  0.7          53%             99.5%
  0.9           9%             99.7%
```

Ngưỡng 0,5 đạt 97,5%, sát nút mà chưa tới. Ngưỡng 0,7 đạt 99,5% và máy dám ghi "chắc" ở hơn nửa số ảnh. Ta chọn 0,7. Để ý cột giữa ở hàng cuối: đòi chắc 90% thì máy im lặng gần hết. Lớp cuối của ta bị ghì khá chặt (`alpha=1000` trong `moc.py`), nên nó nói 70% trong khi thực ra đúng hơn 99%. Số nó ghi ra là để *so sánh*, đừng đọc như xác suất thật. Muốn đọc được thì phải [hiệu chỉnh](/practice/do-hieu-chinh).

### Nó nhìn con vật, hay nhìn tấm thảm?

Ảnh chụp ở trường đua chó thì toàn cỏ xanh, ảnh mèo quý phái thì toàn ghế sofa. Mô hình có thể đang học *nền* mà ta không hay. Bộ dữ liệu này may mắn có kèm mặt nạ do người tô, cho biết đâu là con vật, nên ta kiểm tra được:

```python no-run title="soi.py"
"""Soi mô hình: nó nhìn con vật hay nhìn nền, gặp giống lạ thì ra sao."""
import csv
from pathlib import Path

import numpy as np
import timm
import torch
import torch.nn.functional as F
from PIL import Image, ImageOps
from safetensors.torch import load_file
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

KHUON = Path("oxford-iiit-pet/annotations/trimaps")
bang = list(csv.DictReader(open("nhan.csv", encoding="utf-8")))
y = np.array([int(d["lop"]) for d in bang])
hoc = np.array([d["tap"] == "học" for d in bang])
TB = torch.tensor([0.485, 0.456, 0.406]).view(3, 1, 1)
DL = torch.tensor([0.229, 0.224, 0.225]).view(3, 1, 1)
mang = timm.create_model("mobilenetv3_large_100", num_classes=37).eval()
mang.load_state_dict(load_file("dung_yen.safetensors"))

# 1.000 ảnh thi bất kỳ, kèm mặt nạ con vật do người của bộ dữ liệu tô
chon = np.random.default_rng(0).choice(np.flatnonzero(~hoc), 1000, False)
a = np.load("anh-256.npy", mmap_mode="r")[chon][:, 16:240, 16:240]
a = (torch.tensor(a).permute(0, 3, 1, 2) / 255 - TB) / DL
to = [ImageOps.fit(Image.open(KHUON / f"{bang[i]['ten']}.png"), (256, 256),
                   Image.NEAREST) for i in chon]
con = torch.tensor(np.stack(to)[:, 16:240, 16:240] != 2)[:, None]  # 2: nền
yt = torch.tensor(y[chon])


def khung(m: torch.Tensor) -> torch.Tensor:
    """Hình chữ nhật nhỏ nhất ôm trọn con vật."""
    doc = m.any(3, keepdim=True).int()
    ngang = m.any(2, keepdim=True).int()
    trong = [x.cummax(d).values & x.flip(d).cummax(d).values.flip(d)
             for x, d in ((doc, 2), (ngang, 3))]
    return (trong[0] & trong[1]).bool()


@torch.inference_mode()
def dung(anh: torch.Tensor) -> float:
    return torch.cat([mang(l).argmax(1) for l in anh.split(100)]
                     ).eq(yt).float().mean().item()


o = khung(con)
print(f"nguyên ảnh:            đúng {dung(a):.1%}")
print(f"tô xám nền:            đúng {dung(a * con):.1%}, "
      f"còn thấy {con.float().mean():.0%} ảnh")
print(f"tô xám khung con vật:  đúng {dung(a * ~o):.1%}, "
      f"còn thấy {(~o).float().mean():.0%} ảnh")


def nhiet(anh: torch.Tensor) -> torch.Tensor:
    """Grad-CAM ở khối tích chập cuối, một bản đồ 224 x 224 mỗi ảnh."""
    giu = {}
    moc = mang.blocks[-1].register_forward_hook(
        lambda m, vao, ra: giu.update(A=ra))
    diem = mang(anh).max(1).values.sum()  # điểm của giống được chọn
    moc.remove()
    g, = torch.autograd.grad(diem, giu["A"])
    L = (g.mean((2, 3), keepdim=True) * giu["A"]).sum(1, True).relu()
    return F.interpolate(L, size=224, mode="bilinear").detach()


H = torch.cat([nhiet(l) for l in a.split(100)])
tren = (H * con).sum((1, 2, 3)) / H.sum((1, 2, 3)).clamp(min=1e-9)
print(f"bản đồ nhiệt: {tren.mean():.0%} sức nóng nằm trên con vật, "
      f"trong khi con vật chiếm {con.float().mean():.0%} diện tích")

# Giấu lần lượt từng nhóm giống, huấn luyện lại lớp cuối, rồi đưa chúng ra
D = np.load("dac-trung.npy").astype(np.float32)
quen, la = [], []
for an in np.array_split(np.random.default_rng(0).permutation(37), 5):
    giau = np.isin(y, an)
    chuan = StandardScaler().fit(D[hoc & ~giau])
    lr = LogisticRegression(alpha=1000, max_iter=1000).fit(
        chuan.transform(D[hoc & ~giau]), y[hoc & ~giau])
    P = lr.predict_proba(chuan.transform(D[~hoc])).max(1)
    quen.append(P[~giau[~hoc]])
    la.append(P[giau[~hoc]])
quen, la = np.concatenate(quen), np.concatenate(la)
for nguong in (0.5, 0.7, 0.9):
    print(f"ngưỡng {nguong}: dám trả lời {np.mean(quen >= nguong):.0%} ảnh "
          f"giống quen, {np.mean(la >= nguong):.0%} ảnh giống lạ")
```

```output
nguyên ảnh:            đúng 91.6%
tô xám nền:            đúng 91.1%, còn thấy 60% ảnh
tô xám khung con vật:  đúng 3.0%, còn thấy 21% ảnh
bản đồ nhiệt: 86% sức nóng nằm trên con vật, trong khi con vật chiếm 60% diện tích
ngưỡng 0.5: dám trả lời 83% ảnh giống quen, 16% ảnh giống lạ
ngưỡng 0.7: dám trả lời 62% ảnh giống quen, 6% ảnh giống lạ
ngưỡng 0.9: dám trả lời 14% ảnh giống quen, 0% ảnh giống lạ
```

Ba dòng đầu là tin vui. Tô xám hết nền, điểm gần như không đổi: 91,1% so với 91,6%. Tô xám khung quanh con vật thì rơi xuống 3%, ngang đoán bừa. Phải che cả khung chữ nhật, vì tô đúng theo đường viền thì cái bóng còn lại vẫn là hình con vật. Bản đồ nhiệt cũng nói vậy: 86% sức nóng nằm trên con vật, dù nó chỉ chiếm 60% diện tích ảnh.

### Gặp giống lạ thì sao?

Ba dòng cuối trả lời câu hỏi khó chịu ở đầu bài. Đoạn code giấu đi từng nhóm bảy, tám giống, học lại lớp cuối, rồi đưa chính những giống bị giấu ra hỏi. Ở ngưỡng 0,7, máy vẫn ghi "chắc" với 6% số ảnh giống lạ, và lần nào cũng sai, vì tên đúng không có trong danh sách.

Nghe 6% thì ít. Nhưng thử tính cho trạm: cứ 100 con thì giả sử 90 con không thuộc giống nào trong danh sách.

- 90 con giống lạ: máy ghi "chắc" khoảng $90 \times 6\% \approx 5$ lần, sai cả 5.
- 10 con giống quen: máy ghi "chắc" khoảng $10 \times 62\% \approx 6$ lần, đúng gần hết.

Vậy ở trạm, cứ hai lần máy tỏ ra chắc thì gần một lần sai. Yêu cầu "98% khi ghi chắc" chỉ đạt với 37 giống đã học, *không* đạt ở nơi dùng thật. Đây là đúng cái bẫy [tỉ lệ nền](/lesson/xac-suat-va-bayes), và phải ghi nó ngay dòng đầu của README. Cách chữa nằm ở ngày thứ bảy.

```video
{
  "title": "Grad-CAM Explained | FREE XAI Course | L7 - Gradient-weighted Class Activation Mapping",
  "source": "A Data Odyssey",
  "youtubeId": "_QiebC9WxOc",
  "searchQuery": "A Data Odyssey Grad-CAM Explained FREE XAI Course L7 - Gradient-weighted Class Activation Mapping",
  "length": "13:37",
  "lang": "en",
  "note": "Grad-CAM hoạt động ra sao, từng bước một. Đoạn `nhiet` ở trên làm đúng những bước này."
}
```

![Ba biểu đồ của dự án. Trái, tỉ lệ đúng ngay gợi ý đầu: đoán bừa 2,7%, đếm màu 7,8%, chỉnh thẳng 85,4%, đứng yên 92,0%, chỉnh nhẹ 92,5%. Giữa: khi ngưỡng tăng từ 0 tới 0,9, tỉ lệ đúng trong những lần dám trả lời tăng từ 92% lên gần 100%, còn tỉ lệ dám trả lời giảm từ 100% xuống dưới 10%. Phải: nguyên ảnh đúng 91,6%, tô xám nền còn 91,1%, tô xám khung con vật còn 3,0%.](/images/du-an-anh.svg)

## Ngày 5: đóng gói

Mô hình đang cần PyTorch, thư viện `timm`, và một đoạn chuẩn hóa ảnh phải chép cho đúng. Bên nào chép sai một con số là điểm tụt mà không báo lỗi. Ta gói tất cả vào **một tệp ONNX**: nhận ảnh từ 0 tới 255, trả ra xác suất.

```python no-run title="xuat.py"
"""Đóng gói mô hình thành ONNX, so với bản gốc, đo tốc độ."""
import json
import time

import numpy as np
import onnxruntime as ort
import timm
import torch
from safetensors.torch import load_file

TB = torch.tensor([0.485, 0.456, 0.406]).view(3, 1, 1)
DL = torch.tensor([0.229, 0.224, 0.225]).view(3, 1, 1)


class DongGoi(torch.nn.Module):
    """Nhận ảnh 0 tới 255, trả xác suất: chuẩn hóa nằm luôn bên trong."""

    def __init__(self) -> None:
        super().__init__()
        self.mang = timm.create_model("mobilenetv3_large_100",
                                      num_classes=37)
        self.mang.load_state_dict(load_file("dung_yen.safetensors"))
        self.register_buffer("tb", TB)
        self.register_buffer("dl", DL)

    def forward(self, anh: torch.Tensor) -> torch.Tensor:
        return self.mang((anh / 255 - self.tb) / self.dl).softmax(1)


goi = DongGoi().eval()
mau = torch.zeros(2, 3, 224, 224)
lo = torch.export.Dim("lo", min=1, max=64)
torch.onnx.export(goi, (mau,), "thu-cung.onnx", dynamo=True,
                  input_names=["anh"], output_names=["xac_suat"],
                  dynamic_shapes=({0: lo},), external_data=False,
                  verbose=False)

X = np.load("anh-256.npy", mmap_mode="r")[::50, 16:240, 16:240]
X = np.ascontiguousarray(X.transpose(0, 3, 1, 2), dtype=np.float32)
phien = ort.InferenceSession("thu-cung.onnx",
                             providers=["CPUExecutionProvider"])
A = np.concatenate([phien.run(None, {"anh": X[i:i + 1]})[0]
                    for i in range(len(X))])
with torch.inference_mode():
    B = goi(torch.from_numpy(X)).numpy()
print(f"{len(X)} ảnh: xác suất lệch nhiều nhất {np.abs(A - B).max():.6f}, "
      f"cùng đáp án {np.mean(A.argmax(1) == B.argmax(1)):.0%}")

t = []
for i in range(200):
    t0 = time.perf_counter()
    phien.run(None, {"anh": X[i % len(X)][None]})
    t.append(1000 * (time.perf_counter() - t0))
print(f"mỗi ảnh {np.median(t):.0f} mili giây, 95% số lần dưới "
      f"{np.percentile(t, 95):.0f} mili giây")
ten = json.load(open("du-doan-thu-cung.json", encoding="utf-8"))
json.dump({"ten": ten["ten"], "loai": ten["loai"], "nguong": 0.7},
          open("giong.json", "w", encoding="utf-8"), ensure_ascii=False)
```

```output
147 ảnh: xác suất lệch nhiều nhất 0.000001, cùng đáp án 100%
mỗi ảnh 2 mili giây, 95% số lần dưới 2 mili giây
```

So với bản gốc trên 147 ảnh: cùng đáp án 100%, xác suất lệch nhau không quá một phần triệu. Luôn làm phép so này sau khi xuất, vì lỗi dịch từ khung này sang khung khác thường không báo gì cả. Mỗi ảnh tốn 2 mili giây trên CPU, dư sức so với mức 200 đề ra, và tệp nặng 17 MB.

Dịch vụ bây giờ không cần PyTorch nữa:

```python no-run title="app.py"
"""Dịch vụ gợi ý giống: nhận một ảnh, trả ba gợi ý và độ chắc."""
import io
import json

import numpy as np
import onnxruntime as ort
from fastapi import FastAPI, HTTPException, UploadFile
from PIL import Image, ImageOps, UnidentifiedImageError

TOI_DA = 8 * 1024 * 1024  # 8 MB
Image.MAX_IMAGE_PIXELS = 40_000_000  # chặn ảnh nhỏ mà bung ra khổng lồ
DINH_DANG = ("JPEG", "PNG", "WEBP")

app = FastAPI(title="Gợi ý giống chó mèo")
phien = ort.InferenceSession("thu-cung.onnx",
                             providers=["CPUExecutionProvider"])
with open("giong.json", encoding="utf-8") as f:
    GIONG = json.load(f)


def doc_anh(du_lieu: bytes) -> np.ndarray:
    """Đúng các bước của chuan_bi.py: xoay, RGB, cắt giữa 256, lấy 224."""
    try:
        with Image.open(io.BytesIO(du_lieu), formats=DINH_DANG) as anh:
            anh = ImageOps.exif_transpose(anh).convert("RGB")
    except (UnidentifiedImageError, OSError, ValueError,
            Image.DecompressionBombError) as loi:
        raise HTTPException(415, "Không đọc được ảnh này") from loi
    o = np.asarray(ImageOps.fit(anh, (256, 256), Image.BICUBIC), np.float32)
    return o[16:240, 16:240].transpose(2, 0, 1)[None]


@app.get("/song")
def song() -> dict:
    return {"song": True}


@app.post("/goi-y")
def goi_y(anh: UploadFile) -> dict:
    du_lieu = anh.file.read(TOI_DA + 1)  # không đọc quá giới hạn vào RAM
    if len(du_lieu) > TOI_DA:
        raise HTTPException(413, "Ảnh quá 8 MB")
    p = phien.run(None, {"anh": doc_anh(du_lieu)})[0][0]
    ba = np.argsort(-p)[:3]
    return {"chac": bool(p[ba[0]] >= GIONG["nguong"]),
            "goi_y": [{"giong": GIONG["ten"][i], "loai": GIONG["loai"][i],
                       "xac_suat": round(float(p[i]), 3)} for i in ba]}
```

Hàm `doc_anh` phải làm *đúng từng bước* như `chuan_bi.py`. Đây là chỗ hỏng thầm lặng nhất của mọi dịch vụ ảnh: lúc học thì cắt giữa rồi thu nhỏ, lúc chạy thì bóp méo cho vừa khung, và điểm tụt vài phần trăm mà chẳng ai biết vì sao.

## Ngày 6: thử phá nó

Người dùng sẽ gửi lên mọi thứ: tệp PDF đổi đuôi, ảnh 90 megapixel, ảnh đen trắng, ảnh chụp dọc bị nằm ngang. Viết hết thành test:

```python no-run title="test_app.py"
import io

import numpy as np
import pytest
from fastapi.testclient import TestClient
from PIL import Image

import app

khach = TestClient(app.app)


def goi(du_lieu: bytes):
    return khach.post("/goi-y", files={"anh": ("a.jpg", du_lieu)})


def tep(anh: Image.Image, dinh_dang: str = "PNG", **them) -> bytes:
    bo = io.BytesIO()
    anh.save(bo, dinh_dang, **them)
    return bo.getvalue()


@pytest.fixture
def anh() -> Image.Image:
    """Dải màu chuyển dần, trái khác phải, trên khác dưới."""
    x = np.linspace(0, 255, 300)
    o = np.stack(np.broadcast_arrays(x[:, None], x[None, ::-1], 90.0), 2)
    return Image.fromarray(o.astype(np.uint8))


def test_ba_goi_y_giam_dan(anh):
    kq = goi(tep(anh)).json()
    p = [g["xac_suat"] for g in kq["goi_y"]]
    assert len(p) == 3 and p == sorted(p, reverse=True)
    assert kq["chac"] == (p[0] >= app.GIONG["nguong"])


@pytest.mark.parametrize("rac", [b"", b"khong phai anh", b"GIF89a" * 9])
def test_tep_rac_bi_tu_choi(rac):
    assert goi(rac).status_code == 415


def test_anh_cut_giua_chung(anh):
    assert goi(tep(anh)[:400]).status_code == 415


def test_anh_qua_nang():
    assert goi(b"0" * (app.TOI_DA + 1)).status_code == 413


def test_anh_khong_lo_bi_chan():
    to = tep(Image.new("1", (9_500, 9_500)))  # vài KB, bung ra 90 triệu ô
    assert len(to) < 50_000 and goi(to).status_code == 415


def test_anh_chup_doc_duoc_xoay_lai(anh):
    """Điện thoại lưu ảnh nằm ngang rồi ghi chú "hãy xoay" vào EXIF."""
    ghi = Image.Exif()
    ghi[274] = 6
    nam = tep(anh.transpose(Image.Transpose.ROTATE_90), exif=ghi)
    assert np.array_equal(app.doc_anh(nam), app.doc_anh(tep(anh)))


def test_anh_den_trang_va_trong_suot(anh):
    for kieu in ("L", "RGBA", "P"):
        assert goi(tep(anh.convert(kieu))).status_code == 200
```

Đáng nói nhất là `test_anh_khong_lo_bi_chan`. Một tệp PNG vài KB có thể bung ra thành ảnh 90 triệu điểm, ngốn vài trăm MB bộ nhớ. Gửi chục cái như vậy là máy chủ gục. Phải chặn theo *số điểm ảnh* chứ không chỉ theo số MB của tệp. Pillow làm giúp việc đó, nhưng có một chi tiết dễ hiểu nhầm: vượt `MAX_IMAGE_PIXELS` thì nó mới *cảnh báo*, vượt **gấp đôi** nó mới từ chối. Đặt 40 triệu nghĩa là chặn từ 80 triệu điểm ảnh.

Chạy test, bật dịch vụ, rồi gửi vài tấm trong tập thi:

```bash title="Trên máy của mình"
pytest -q test_app.py
# 9 passed in 0.79s

uvicorn app:app --port 8124 &
curl -F "anh=@oxford-iiit-pet/images/Egyptian_Mau_100.jpg" \
    http://127.0.0.1:8124/goi-y
# {"chac":true,"goi_y":[
#   {"giong":"Egyptian Mau","loai":"mèo","xac_suat":0.858},
#   {"giong":"Bengal","loai":"mèo","xac_suat":0.103},
#   {"giong":"Maine Coon","loai":"mèo","xac_suat":0.003}]}

curl -F "anh=@oxford-iiit-pet/images/Ragdoll_100.jpg" \
    http://127.0.0.1:8124/goi-y
# {"chac":false,"goi_y":[
#   {"giong":"Birman","loai":"mèo","xac_suat":0.321},
#   {"giong":"Ragdoll","loai":"mèo","xac_suat":0.282},
#   {"giong":"Siamese","loai":"mèo","xac_suat":0.143}]}

curl -F "anh=@app.py" http://127.0.0.1:8124/goi-y
# {"detail":"Không đọc được ảnh này"}
```

Lượt thứ hai cho thấy vì sao ta thiết kế ba gợi ý. Con Ragdoll này bị xếp dưới Birman, đúng cặp mà tình nguyện viên hay nhầm. Máy không ghi "chắc", và tên đúng nằm ngay dòng thứ hai để người trực chọn.

## Ngày 7: kể lại, và đi tiếp

Trong README, hãy viết ra bốn điều mà người ta sẽ hỏi: 92% so với mốc nào, sai dồn vào đâu, vì sao không dùng bản tinh chỉnh, và nó *không* dùng được cho con vật nào.

### Nâng cấp theo thứ tự đáng làm

1. **Chụp 200 ảnh ở trạm thật.** Ảnh điện thoại, chuồng tối, con vật quay lưng. Chấm trên đó trước khi làm bất cứ việc gì khác. Điểm chắc chắn thấp hơn 92%, và con số đó mới là con số thật.
2. **Thêm lớp "không thuộc giống nào".** Gom ảnh chó ta, mèo mướp, lai, cho mô hình học như một lớp riêng.
3. **Thử một mạng lớn hơn** ở bước đứng yên. Chỉ đổi một dòng trong `moc.py`.
4. **Thu nhỏ cho điện thoại**: làm tròn về 8 bit như ở bài [nén mô hình](/lesson/nen-mo-hinh), rồi chấm lại cả hai mươi giống khó nhất chứ đừng chỉ nhìn con số chung.

### Đổi sang bài toán của bạn

Khung này dùng lại được cho lá cây bệnh, món ăn, linh kiện lỗi, loại rác. Chỉ cần sửa `chuan_bi.py` cho nó đọc thư mục của bạn. Vài trăm ảnh mỗi loại là đủ để bắt đầu, miễn là tập thi gồm những vật **khác hẳn** với tập học: khác cây, khác lô hàng, khác ngày chụp.

### Tự chấm

| Tiêu chí | Đạt | Tốt |
|---|---|---|
| Dữ liệu | Có kiểm tra ảnh trùng, ghi rõ giấy phép | Có tập thi tự chụp |
| So sánh | Có mốc không cần học, có mốc đứng yên | So từng ảnh, có kiểm định |
| Hiểu lỗi | Bảng giống khó, cặp hay nhầm | Kiểm tra nền, kiểm tra giống lạ |
| Chạy thật | Có API, có test với tệp rác | Có Docker và kiểm tra tự động như [dự án tổng kết](/lesson/du-an-tong-ket) |

```video
{
  "title": "Bài 5. Phân loại ảnh với Pytorch (P1) | Trí Tuệ Nhân Tạo ▶ Deep Learning với Python",
  "source": "Trí Tuệ Nhân Tạo",
  "youtubeId": "ZSjdUZlYTy4",
  "searchQuery": "Trí Tuệ Nhân Tạo Bài 5 Phân loại ảnh với Pytorch P1 Trí Tuệ Nhân Tạo Deep Learning với Python",
  "length": "8:27",
  "lang": "vi",
  "note": "Phân loại ảnh bằng PyTorch từ con số 0, phần đầu của một loạt bài tiếng Việt. Hợp để ôn lại vòng lặp huấn luyện trước khi tự làm với dữ liệu của bạn."
}
```

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "di-lui",
    "prompt": "Bạn gắn lớp cuối ngẫu nhiên vào một mạng đã học sẵn rồi cho cả mạng học với learning rate lớn. Điểm thấp hơn hẳn khi chỉ học lớp cuối. Vì sao?",
    "options": [
      { "text": "Mạng đã học sẵn thì không thể học thêm việc mới", "explanation": "Học thêm được, chỉ cần đi nhẹ tay." },
      { "text": "Lớp cuối quá nhỏ nên không chứa nổi 37 giống", "explanation": "Cùng lớp cuối đó vẫn đạt 92% khi thân mạng đứng yên." },
      { "text": "Gradient từ lớp cuối ngẫu nhiên phá các đặc trưng đã học", "explanation": "Đúng. Hãy học lớp cuối trước, rồi mới mở thân mạng với learning rate nhỏ.", "correct": true },
      { "text": "Dữ liệu có ảnh trùng nên mô hình học thuộc", "explanation": "Ảnh trùng làm điểm đẹp giả tạo, không làm điểm tụt." }
    ]
  },
  {
    "id": "trung-lap",
    "prompt": "Bộ ảnh tự cào của bạn có 25% ảnh trùng, chia ngẫu nhiên thành tập học và tập thi. Điểm thi 96%. Hiểu con số này thế nào?",
    "options": [
      { "text": "Có thể cao hơn thực tế nhiều, phải gom ảnh trùng rồi chia lại", "explanation": "Đúng. Một phần tập thi là ảnh mô hình đã học thuộc.", "correct": true },
      { "text": "Thấp hơn thực tế, vì ảnh trùng làm mô hình bối rối", "explanation": "Ảnh trùng nhãn thì không gây bối rối, nó chỉ làm đề thi dễ hơn." },
      { "text": "Đúng như thực tế, vì hai tập đã được chia ngẫu nhiên", "explanation": "Chia ngẫu nhiên từng ảnh chính là cách làm bản trùng rơi vào cả hai bên." },
      { "text": "Không nói lên gì, vì 25% ảnh trùng thì bỏ hết bộ dữ liệu", "explanation": "Bộ dữ liệu vẫn dùng tốt sau khi gom nhóm." }
    ]
  },
  {
    "id": "nen",
    "prompt": "Tô xám con vật, chỉ chừa lại nền, mà mô hình vẫn đoán đúng 60% số giống. Bạn kết luận gì?",
    "options": [
      { "text": "Mô hình rất giỏi vì đoán được cả khi không thấy con vật", "explanation": "Đoán giống mà không cần nhìn con vật là dấu hiệu xấu." },
      { "text": "Mặt nạ tô chưa kín nên con vật còn lộ ra ngoài", "explanation": "Đáng kiểm tra, nhưng 60% quá cao để giải thích chỉ bằng viền còn sót." },
      { "text": "Phải tăng số vòng huấn luyện để mô hình bớt đoán bừa", "explanation": "Học thêm trên cùng dữ liệu thì càng dựa vào nền." },
      { "text": "Nó dựa nhiều vào nền, ra chỗ chụp khác sẽ sai nhiều", "explanation": "Đúng. Cần thêm ảnh ở nhiều bối cảnh, hoặc thay nền ngẫu nhiên lúc học.", "correct": true }
    ]
  },
  {
    "id": "giong-la",
    "prompt": "Trạm chụp một con chó ta, máy trả về \"Shiba Inu, 74%\". Cách xử lý nào hợp lý nhất?",
    "options": [
      { "text": "Hạ ngưỡng xuống để máy đưa ra nhiều gợi ý hơn", "explanation": "Hạ ngưỡng thì càng nhiều câu trả lời sai mà tỏ ra chắc." },
      { "text": "Thu ảnh chó ta, thêm lớp \"không thuộc giống nào\", rồi đo lại", "explanation": "Đúng. Mô hình không thể nói điều nó chưa từng được dạy.", "correct": true },
      { "text": "Tin máy, vì 74% đã vượt ngưỡng 0,7 đặt ra từ trước", "explanation": "Ngưỡng đó đo trên 37 giống quen, không đảm bảo gì với giống lạ." },
      { "text": "Nâng ngưỡng lên 0,99 cho mọi ảnh để khỏi sai nữa", "explanation": "Máy sẽ im lặng với gần như mọi ảnh, kể cả giống nó biết rõ." }
    ]
  }
]
```

Luyện thêm có chấm tự động: [Dấu vân tay của ảnh](/practice/dau-van-tay-anh), [Cặp nào hay bị nhầm?](/practice/cap-hay-nham) và [Ngưỡng để dám trả lời](/practice/nguong-dam-tra-loi). Xong dự án này là xong Module 3. Module 4 mở chiếc hộp đang chạy phía sau ChatGPT, bắt đầu từ [self-attention](/lesson/self-attention).
