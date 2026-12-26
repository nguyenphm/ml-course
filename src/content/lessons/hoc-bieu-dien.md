## Trực giác

Công ty muốn mở cửa bằng khuôn mặt. Có 40 nhân viên, bạn huấn luyện một mạng phân loại 40 lớp, chạy rất tốt. Tuần sau tuyển thêm ba người: phải thêm ba lớp rồi huấn luyện lại. Rồi một người lạ đứng trước cửa: mạng vẫn buộc phải chọn một trong 40 cái tên, và cửa mở.

Lỗi nằm ở câu hỏi. Ta đã dạy mạng **tên của từng người**, trong khi thứ cần dạy là **thước đo**: hai ảnh của cùng một người thì gần nhau, của hai người khác nhau thì xa nhau.

Có thước rồi thì mọi chuyện nhẹ hẳn. Nhân viên mới tới, chụp một ảnh, cất thêm một vector, không phải học lại gì. Người lạ thì cách xa *tất cả* vector đã cất, cửa không mở.

Dạy một mạng đổi ảnh, câu chữ hay món hàng thành vector sao cho "gần nhau" có nghĩa là "giống nhau" gọi là **học biểu diễn** (representation learning). Bạn đã dùng sản phẩm của nó nhiều lần: vector của đoạn văn trong [RAG](/lesson/rag-nang-cao), vector ảnh của [CLIP](/lesson/vit-clip-da-phuong-thuc). Bài này mở nắp ra xem chúng được dạy thế nào.

```video
{
  "title": "44. Triplet Loss: Huấn luyện nhận diện khuôn mặt - [Convolutional Neural Networks]",
  "source": "namkuner",
  "youtubeId": "1-nCW7trZ78",
  "searchQuery": "namkuner 44 Triplet Loss Huấn luyện nhận diện khuôn mặt - Convolutional Neural Networks",
  "length": "15:02",
  "lang": "vi",
  "note": "Triplet loss giảng bằng tiếng Việt với bài toán nhận diện khuôn mặt."
}
```

## Nền tảng toán học

### Một mạng dùng hai lần

Cho hai ảnh đi qua **cùng một mạng**, cùng trọng số, được hai vector. Người ta gọi đó là **mạng Siamese** (tên một cặp song sinh dính liền). Chia mỗi vector cho độ dài của nó để mọi vector nằm trên mặt cầu bán kính 1:

$$
\mathbf{z} = \frac{f_{\boldsymbol{\theta}}(\mathbf{x})}{\lVert f_{\boldsymbol{\theta}}(\mathbf{x}) \rVert},
\qquad
\lVert \mathbf{z}_1 - \mathbf{z}_2 \rVert^2 = 2 - 2\, \mathbf{z}_1^\top \mathbf{z}_2
\tag{1}
$$

- $\mathbf{x}$: đầu vào, ví dụ ảnh $(1 \times 28 \times 28)$. $f_{\boldsymbol{\theta}}$: mạng nơ-ron. $\mathbf{z}$: vector biểu diễn, $(d)$, độ dài bằng 1.

Vế phải nói rằng trên mặt cầu, "khoảng cách nhỏ" và "tích vô hướng lớn" là một. Ta sẽ dùng tích vô hướng, vì nhân ma trận là xong cả lô.

### Bộ ba: gốc, bạn, và người lạ

**Triplet loss** nhìn mỗi lần ba ảnh: ảnh gốc $a$, ảnh khác của cùng người $p$, và ảnh của người khác $n$. Nó đòi người lạ phải xa hơn bạn **ít nhất một khoảng $m$**:

$$
\mathcal{L} = \max\!\left( 0,\; \lVert \mathbf{z}_a - \mathbf{z}_p \rVert^2 - \lVert \mathbf{z}_a - \mathbf{z}_n \rVert^2 + m \right)
\tag{2}
$$

- $\mathbf{z}_a, \mathbf{z}_p, \mathbf{z}_n$: $(d)$. $m > 0$: khoảng cách an toàn, một con số, ví dụ 0,2.

Khó ở chỗ chọn người lạ. Bốc bừa thì hầu hết người lạ đã ở rất xa, loss bằng 0 và mạng chẳng học được gì. Phải tìm **người lạ khó** (hard negative): những người trông hao hao mà vẫn khác người.

Có một đường khác tránh được chuyện chọn bộ ba. Cứ huấn luyện một bộ phân loại, mỗi người là một lớp, nhưng làm đề khó hơn: ảnh của Lan phải gần vector đại diện của Lan *thêm một góc nữa* thì mới được coi là đúng. Đó là **ArcFace**, công thức quen thuộc trong nhận diện khuôn mặt. Học xong thì bỏ lớp phân loại đi và chỉ giữ lại vector, nên người mới chưa từng có trong tập huấn luyện vẫn so được.

### Một chọi cả lô: InfoNCE

Thay vì mỗi lần một người lạ, hãy so với cả lô. Lấy $B$ cặp, mỗi ảnh gốc phải tìm ra đúng người bạn của mình trong $B$ ứng viên. Đó là bài phân loại $B$ lớp, và loss là cross-entropy quen thuộc:

$$
\mathcal{L}_i = -\log \frac{ \exp(s_{ii} / \tau) }{ \sum_{j=1}^{B} \exp(s_{ij} / \tau) },
\qquad
s_{ij} = \mathbf{z}_i^\top \mathbf{z}_j^{+}
\tag{3}
$$

- $\mathbf{z}_i$: vector ảnh gốc thứ $i$, $\mathbf{z}_j^{+}$: vector ảnh bạn của ảnh thứ $j$, đều là $(d)$. $s_{ij}$: độ giống nhau, từ −1 tới 1.
- $\tau$: **nhiệt độ**, một số dương nhỏ như 0,1.

Loss này có tên **InfoNCE**, cũng là loss của CLIP. Đạo hàm của nó rất đáng nhìn:

$$
\frac{\partial \mathcal{L}_i}{\partial s_{ij}} = \frac{1}{\tau} \bigl( p_{ij} - [i = j] \bigr),
\qquad
p_{ij} = \frac{ \exp(s_{ij} / \tau) }{ \sum_{k} \exp(s_{ik} / \tau) }
\tag{4}
$$

- $p_{ij}$: phần xác suất mạng đang gán cho ứng viên $j$. $[i = j]$: bằng 1 khi $j$ là bạn thật, ngược lại bằng 0.

Mỗi người lạ bị đẩy ra với lực đúng bằng $p_{ij}$. Người càng giống thì $p_{ij}$ càng lớn, càng bị đẩy mạnh. Vậy là việc đi tìm người lạ khó được làm **tự động**. Nhiệt độ quyết định độ kén chọn: $\tau$ nhỏ thì chỉ đẩy người giống nhất, $\tau$ lớn thì đẩy đều tay.

### Không có nhãn thì lấy cặp ở đâu ra?

Tự tạo. Lấy một ảnh, biến đổi ngẫu nhiên hai lần (cắt, xoay, đổi màu), được hai bản khác nhau của cùng một vật. Hai bản đó là một cặp bạn, mọi ảnh khác trong lô là người lạ. Cách này có tên **SimCLR**, và nó học được từ hàng triệu ảnh **không cần ai gán nhãn**.

Phép biến đổi là nơi bạn nói với mạng *điều gì không quan trọng*. Nói sai là hỏng:

| Phép biến đổi | Hợp với | Hỏng khi |
|---|---|---|
| Xoay thật mạnh | Ảnh lá cây, ảnh vệ tinh | Chữ số: 6 xoay ngược thành 9 |
| Đổi màu | Nhận ra đồ vật | Phân loại hoa theo màu, xem chuối đã chín chưa |
| Cắt một góc | Ảnh có một vật lớn | Ảnh X-quang, vùng bệnh nhỏ bị cắt mất |

### Sụp đổ: cách gian lận hoàn hảo

Nếu chỉ dạy "kéo hai bản lại gần nhau" thì mạng có một lời giải lười: **mọi ảnh ra cùng một vector**. Khoảng cách bằng 0, loss bằng 0, và chẳng học được gì. Hiện tượng đó gọi là **sụp đổ** (collapse). Có ba cách tránh:

- Có người lạ để đẩy ra, như InfoNCE.
- Một mạng học trò đuổi theo một **mạng thầy** thay đổi rất chậm, như BYOL và DINO. Cách này không cần người lạ.
- Phạt khi các chiều của vector ngừng dao động hoặc chép lại nhau, như VICReg.

Muốn phát hiện thì đo độ lệch chuẩn của từng chiều trên một lô. Vector $d$ chiều trải đều trên mặt cầu có độ lệch mỗi chiều khoảng $1/\sqrt{d}$. Thấy nó tụt về 0 là sụp.

### Hai tháp: khách một bên, món hàng một bên

Sàn bán hàng có 10 triệu món. Mỗi lần khách mở ứng dụng phải chọn ra vài trăm món trong vài chục mili giây. Mạng **hai tháp** (two-tower) dùng hai mạng khác nhau: một tháp đọc khách, một tháp đọc món. Vector của mọi món tính sẵn từ đêm trước và cất trong [chỉ mục tìm gần đúng](/lesson/rag-nang-cao). Khách tới thì chỉ chạy tháp khách một lần rồi đi tìm.

Dạy bằng (3): mỗi lượt bấm là một cặp (khách, món), các món khác trong lô là người lạ. Nhưng có một cái bẫy: món bán chạy có mặt trong gần như mọi lô, nên nó bị đem ra làm "người lạ" và bị đẩy **oan** nhiều nhất. Cách sửa là trừ đi log của xác suất món đó có mặt trong lô:

$$
\tilde{s}_{ij} = \mathbf{u}_i^\top \mathbf{v}_j - \log Q(j)
\tag{5}
$$

- $\mathbf{u}_i$: vector khách, $\mathbf{v}_j$: vector món, đều là $(d)$. $Q(j)$: tần suất món $j$ xuất hiện trong dữ liệu.
- Chỉ dùng $\tilde{s}$ lúc huấn luyện. Lúc phục vụ thì dùng thẳng $\mathbf{u}^\top \mathbf{v}$.

### Chấm một bộ vector thế nào?

Không có nhãn thì loss giảm chưa nói lên điều gì. Người ta chấm bằng việc thật:

- **Đầu dò tuyến tính** (linear probe): giữ nguyên mạng, học một lớp tuyến tính trên vector với vài nhãn. Vector tốt thì lớp tuyến tính là đủ.
- **Recall@K**: lấy $K$ hàng xóm gần nhất, đúng loại chiếm bao nhiêu phần trăm số lần.
- **Hai loại sai của máy mở cửa**: nhận nhầm người lạ và từ chối nhầm người nhà. Dời ngưỡng thì giảm được loại này nhưng tăng loại kia, nên phải báo cả hai.

## Trực quan hóa và video

![Ba biểu đồ. Trái: tỉ lệ nhận ra chữ chưa từng gặp theo số bước học, từ 30% vọt lên 60% sau 25 bước rồi chững ở 78%, cao hơn hẳn đường ngang 29% của cách so từng điểm ảnh. Giữa: phần lực đẩy lên bốn người lạ ở bốn mức nhiệt độ, ở 1 thì chia khá đều, ở 0,05 thì dồn 98% vào người giống nhất. Phải: độ chính xác trên chữ số viết tay theo số nhãn, SimCLR thua học từ đầu khi có 10 và 30 nhãn, nhưng vượt lên 89% và 96% khi có 100 và 1.000 nhãn.](/images/hoc-bieu-dien.svg)

Biểu đồ trái là lý do người ta mê cách học này: thước đo dùng được cho cả những thứ nó chưa từng thấy. Biểu đồ phải nhắc rằng nó không phải phép màu.

**Tự thử:**

1. Hai vector độ dài 1 tạo với nhau góc 60 độ. Tích vô hướng và bình phương khoảng cách bằng bao nhiêu?
2. Bình phương khoảng cách tới bạn là 0,3, tới người lạ là 0,4, khoảng an toàn $m = 0{,}2$. Triplet loss bằng bao nhiêu? Người lạ lùi ra 0,6 thì sao?
3. Mạng bị sụp đổ, mọi ảnh ra cùng một vector. Với lô 256 cặp thì InfoNCE bằng bao nhiêu, và con số đó giúp bạn nhận ra điều gì khi nhìn đường loss?
4. Món A chiếm 10% số lượt bấm, món B chiếm 0,1%. Theo công thức (5), món B được cộng nhiều hơn món A bao nhiêu điểm lúc huấn luyện?

````solution title="Đáp án phần Tự thử"
1. Tích vô hướng là $\cos 60^\circ = 0{,}5$. Theo (1), bình phương khoảng cách là $2 - 2 \times 0{,}5 = 1$.
2. $0{,}3 - 0{,}4 + 0{,}2 = 0{,}1$. Khi người lạ ở 0,6 thì $0{,}3 - 0{,}6 + 0{,}2 < 0$, loss bằng 0 và bộ ba này không dạy thêm được gì.
3. Mọi $s_{ij}$ bằng nhau nên mỗi ứng viên được $1/256$, loss là $\log 256 \approx 5{,}55$. Đường loss đứng im đúng ở $\log B$ nghĩa là mạng đang đoán bừa.
4. $-\log 0{,}001 - (-\log 0{,}1) = \log 100 \approx 4{,}6$ điểm. Trong thang điểm trước softmax, chừng đó là rất nhiều.
````

```video
{
  "title": "Contrastive Learning with SimCLR | Deep Learning Animated",
  "source": "Deepia",
  "youtubeId": "UqJauYELn6c",
  "searchQuery": "Deepia Contrastive Learning with SimCLR Deep Learning Animated",
  "length": "14:57",
  "lang": "en",
  "note": "SimCLR và họ hàng, có hình động rất rõ về kéo và đẩy."
}
```

```video
{
  "title": "C4W4L04 Triplet loss",
  "source": "DeepLearningAI",
  "youtubeId": "d2XB5-tuCWU",
  "searchQuery": "DeepLearningAI C4W4L04 Triplet loss",
  "length": "15:30",
  "lang": "en",
  "note": "Triplet loss và vì sao phải chọn người lạ khó."
}
```

```video
{
  "title": "Two Towers vs Siamese Networks vs Triplet Loss - Compute Comparable Embeddings",
  "source": "DataMListic",
  "youtubeId": "3CwWGSV0l9o",
  "searchQuery": "DataMListic Two Towers vs Siamese Networks vs Triplet Loss - Compute Comparable Embeddings",
  "length": "3:40",
  "lang": "en",
  "note": "Bốn phút phân biệt mạng Siamese và mạng hai tháp."
}
```

```video
{
  "title": "How AI Taught Itself to See [DINOv3]",
  "source": "Jia-Bin Huang",
  "youtubeId": "oGTasd3cliM",
  "searchQuery": "Jia-Bin Huang How AI Taught Itself to See DINOv3",
  "length": "15:57",
  "lang": "en",
  "note": "DINOv3: học không nhãn trên hơn một tỉ ảnh, và mạng thầy chống sụp đổ."
}
```

## Code thực hành

### Nhiệt độ quyết định đẩy ai

```python title="Bốn người lạ, bốn mức nhiệt độ"
import numpy as np

s = np.array([0.7, 0.6, 0.4, 0.1, -0.3])  # ô đầu là bạn, còn lại là lạ


def mat(s: np.ndarray, tau: float) -> float:
    return float(np.log(np.exp(s / tau).sum()) - s[0] / tau)  # (3)


print("nhiệt độ   loss   phần lực đẩy lên từng người lạ")
for tau in (1.0, 0.5, 0.1, 0.05):
    p = np.exp(s / tau) / np.exp(s / tau).sum()
    luc = p[1:] / p[1:].sum()
    print(f"{tau:7.2f} {mat(s, tau):7.2f}  ", luc.round(2))

tau, h = 0.1, 1e-6  # thử lại công thức (4) bằng cách nhích từng ô
p = np.exp(s / tau) / np.exp(s / tau).sum()
so = [(mat(s + h * e, tau) - mat(s - h * e, tau)) / (2 * h)
      for e in np.eye(5)]
print("công thức (4) khớp:", np.allclose(so, (p - np.eye(5)[0]) / tau))
```

```output
nhiệt độ   loss   phần lực đẩy lên từng người lạ
   1.00    1.27   [0.35 0.29 0.21 0.14]
   0.50    1.03   [0.45 0.3  0.17 0.08]
   0.10    0.35   [0.88 0.12 0.01 0.  ]
   0.05    0.13   [0.98 0.02 0.   0.  ]
công thức (4) khớp: True
```

Ở nhiệt độ 1, lực đẩy chia khá đều, người vốn đã ở rất xa vẫn nhận 14%. Ở 0,05, 98% lực dồn vào người giống nhất. Kén quá cũng có hại: nếu "người lạ" giống nhất ấy thật ra là cùng một người bị ghi nhãn nhầm, mạng sẽ dốc toàn lực học điều sai.

### Dạy thước đo trên 964 kiểu chữ

[Omniglot](https://github.com/brendenlake/omniglot) có 1.623 chữ cái từ 50 bảng chữ trên thế giới, mỗi chữ do 20 người viết tay. Ta học trên 964 chữ, rồi thi trên 659 chữ thuộc những bảng chữ **mạng chưa từng thấy**. Đề thi: cho xem 20 chữ lạ, mỗi chữ đúng một nét viết, rồi đưa nét viết của người khác và hỏi là chữ nào. Đoán bừa đúng 5%.

```python no-run title="Học kéo và đẩy, thi trên chữ chưa từng gặp"
import io
import json
import urllib.request
import zipfile
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F
from PIL import Image
from torch import nn

NGUON = ("https://raw.githubusercontent.com/brendenlake/omniglot/"
         "master/python/")


def tai(ten: str) -> torch.Tensor:
    """Nét bút là 1, nền là 0: (số chữ, 20 người viết, 1, 28, 28)."""
    tep = Path(ten + ".zip")
    if not tep.exists():
        urllib.request.urlretrieve(NGUON + tep.name, tep)
    with zipfile.ZipFile(tep) as z:
        anh = [Image.open(io.BytesIO(z.read(x))).convert("L")
               .resize((28, 28), Image.Resampling.BOX)
               for x in sorted(z.namelist()) if x.endswith(".png")]
    X = 1 - torch.tensor(np.stack(anh)) / 255
    return X.view(-1, 20, 1, 28, 28)


def tang(vao: int, ra: int) -> nn.Sequential:
    return nn.Sequential(nn.Conv2d(vao, ra, 3, padding=1, bias=False),
                         nn.BatchNorm2d(ra), nn.ReLU(), nn.MaxPool2d(2))


torch.manual_seed(0)
hoc, thi = tai("images_background"), tai("images_evaluation")
print(f"học trên {len(hoc)} chữ, thi trên {len(thi)} chữ chưa từng gặp")
mang = nn.Sequential(tang(1, 64), tang(64, 64), tang(64, 64),
                     tang(64, 64), nn.Flatten())  # mỗi ảnh ra 64 số


@torch.no_grad()
def vecto(x: torch.Tensor) -> torch.Tensor:
    mang.eval()
    z = F.normalize(mang(x), dim=1)  # công thức (1)
    mang.train()
    return z


def diem_anh(x: torch.Tensor) -> torch.Tensor:
    return F.normalize(x.flatten(1), dim=1)


def thi_mot_mau(ma_hoa, lan: int = 400, k: int = 20) -> float:
    g, dung = torch.Generator().manual_seed(1), 0.0
    for _ in range(lan):
        chu = torch.randperm(len(thi), generator=g)[:k]
        nguoi = torch.randperm(20, generator=g)
        mau, hoi = thi[chu, nguoi[0]], thi[chu, nguoi[1]]
        gan = (ma_hoa(hoi) @ ma_hoa(mau).T).argmax(1)
        dung += (gan == torch.arange(k)).float().mean().item()
    return dung / lan


print(f"so từng điểm ảnh: {thi_mot_mau(diem_anh):.1%}")
print(f"mạng chưa học:    {thi_mot_mau(vecto):.1%}")
B, TAU = 256, 0.1
toi_uu = torch.optim.Adam(mang.parameters(), lr=2e-3)
for buoc in range(1, 401):
    chu = torch.randperm(len(hoc))[:B]  # 256 chữ khác nhau
    nguoi = torch.rand(B, 20).argsort(1)[:, :2]  # hai người viết mỗi chữ
    a, b = hoc[chu, nguoi[:, 0]], hoc[chu, nguoi[:, 1]]
    z = F.normalize(mang(torch.cat([a, b])), dim=1)
    s = z[:B] @ z[B:].T / TAU  # (256, 256), đường chéo là cặp bạn
    dung = torch.arange(B)
    loss = (F.cross_entropy(s, dung) + F.cross_entropy(s.T, dung)) / 2
    toi_uu.zero_grad()
    loss.backward()
    toi_uu.step()
    if buoc in (25, 50, 100, 200, 400):
        print(f"bước {buoc:3d}: loss {loss.item():.2f}, "
              f"nhận ra chữ lạ {thi_mot_mau(vecto):.1%}")

# Cất vector của 40 chữ lạ, mỗi chữ 6 người viết, cho khối code sau
chon = torch.linspace(0, len(thi) - 1, 40).long()
z = vecto(thi[chon, :6].flatten(0, 1)).view(40, 6, 64)
Path("chu-la.json").write_text(json.dumps(
    {"thang": 127, "vecto": (127 * z).round().int().tolist()}))
```

```output
học trên 964 chữ, thi trên 659 chữ chưa từng gặp
so từng điểm ảnh: 28.7%
mạng chưa học:    30.2%
bước  25: loss 2.75, nhận ra chữ lạ 60.0%
bước  50: loss 2.32, nhận ra chữ lạ 71.1%
bước 100: loss 1.79, nhận ra chữ lạ 75.9%
bước 200: loss 1.35, nhận ra chữ lạ 77.6%
bước 400: loss 1.04, nhận ra chữ lạ 77.9%
```

Chỉ sau 25 bước, mạng nhận ra chữ lạ tốt gấp đôi cách so từng điểm ảnh, rồi dừng ở khoảng 78%. Nhớ rằng mọi chữ trong đề thi đều thuộc những bảng chữ nó chưa từng thấy. Nó không học *tên* của chữ nào cả, nó học **thế nào là hai nét viết của cùng một chữ**.

Hai chi tiết nữa. Từ bước 200 tới 400, loss vẫn giảm đều mà điểm thi gần như đứng yên, nên hãy tin bài thi, đừng tin loss. Và mạng chưa học gì cũng được 30%, vì một mạng ngẫu nhiên vẫn giữ lại phần nào hình dạng của ảnh.

### Người nhà hay người lạ?

Bộ vector vừa cất nằm sẵn trong `data/chu-la.json`. Coi mỗi chữ là một "người", mỗi nét viết là một lần chụp ảnh:

```python title="Chọn ngưỡng cho máy mở cửa"
import json

import numpy as np

with open("data/chu-la.json") as f:
    d = json.load(f)
Z = np.array(d["vecto"]) / d["thang"]  # (40 người, 6 ảnh, 64)
Z /= np.linalg.norm(Z, axis=2, keepdims=True)
nha, la = Z[:30], Z[30:]  # 30 nhân viên, 10 người lạ

so = nha[:, 0]  # mỗi nhân viên chỉ cất một ảnh
diem = nha[:, 1:] @ so.T  # (30, 5, 30): ảnh mới so với mọi ảnh đã cất
that = np.arange(30)[:, None]
print(f"gọi đúng tên nhân viên: {(diem.argmax(2) == that).mean():.0%}")

nguoi_nha = np.take_along_axis(diem, that[:, :, None], 2).ravel()
nguoi_la = (la @ so.T).max(2).ravel()  # người lạ giống ai nhất?
print("ngưỡng   mở nhầm cho người lạ   từ chối nhầm người nhà")
for nguong in (0.4, 0.5, 0.6, 0.7, 0.8):
    print(f"{nguong:5.1f}  {(nguoi_la >= nguong).mean():15.0%}  "
          f"{(nguoi_nha < nguong).mean():21.0%}")

so6 = nha[:, :3].mean(1)  # cất ba ảnh rồi lấy trung bình
so6 /= np.linalg.norm(so6, axis=1, keepdims=True)
dung = (nha[:, 3:] @ so6.T).argmax(2) == that
print(f"cất ba ảnh mỗi người thì gọi đúng tên: {dung.mean():.0%}")
```

```output
gọi đúng tên nhân viên: 75%
ngưỡng   mở nhầm cho người lạ   từ chối nhầm người nhà
  0.4              82%                    14%
  0.5              57%                    21%
  0.6              18%                    37%
  0.7               5%                    45%
  0.8               0%                    65%
cất ba ảnh mỗi người thì gọi đúng tên: 88%
```

Không ngưỡng nào hoàn hảo. Ở 0,6, cứ 100 lần người lạ đứng trước cửa thì 18 lần cửa mở, còn nhân viên bị bắt chụp lại 37 lần trong 100. Muốn chặn hết người lạ thì phải đẩy ngưỡng lên 0,8, và nhân viên bị từ chối hai phần ba số lần. Chọn chỗ nào là việc của người hiểu hậu quả: cửa kho tiền thì khắt khe, cửa phòng họp thì thoải mái hơn.

Cách rẻ nhất để khá lên không phải là học lại: cất ba ảnh mỗi người thay vì một, tỉ lệ gọi đúng tên đã tăng từ 75% lên 88%. Mạng ở đây rất nhỏ và chỉ học vài phút. Hệ thống khuôn mặt thật học trên hàng triệu người nên hai loại sai đều nhỏ hơn nhiều, nhưng sự giằng co giữa chúng thì vẫn thế.

### Học từ 60.000 ảnh không nhãn

Giờ tới trường hợp phổ biến nhất ở công ty: ảnh thì nhiều vô kể, nhãn thì chỉ có vài chục cái. Khối này cho SimCLR tự học trên ảnh chữ số MNIST mà **không xem nhãn**, rồi thử xem với 10, 30, 100 nhãn thì được bao nhiêu:

```python no-run title="SimCLR, rồi một lớp tuyến tính với vài nhãn"
import gzip
import urllib.request
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F
from sklearn.linear_model import LogisticRegression
from torch import nn

NGUON = "https://ossci-datasets.s3.amazonaws.com/mnist/"


def tai(ten: str, dau: int) -> np.ndarray:
    if not Path(ten).exists():
        urllib.request.urlretrieve(NGUON + ten, ten)
    return np.frombuffer(gzip.open(ten).read(), np.uint8)[dau:].copy()


def anh(ten: str) -> torch.Tensor:
    X = torch.tensor(tai(ten + "-images-idx3-ubyte.gz", 16))
    return X.view(-1, 1, 28, 28) / 255


X, X_thi = anh("train"), anh("t10k")
y, y_thi = (tai(t + "-labels-idx1-ubyte.gz", 8) for t in ("train", "t10k"))


def bien_doi(x: torch.Tensor) -> torch.Tensor:
    """Mỗi ảnh một phép xoay, phóng to, thu nhỏ và dời khác nhau."""
    n = len(x)
    goc = 0.7 * (torch.rand(n) - 0.5)  # chừng 20 độ về mỗi phía
    to = 0.7 + 0.6 * torch.rand(n, 1, 1)
    quay = torch.stack([goc.cos(), -goc.sin(), goc.sin(), goc.cos()], 1)
    doi = 0.4 * (torch.rand(n, 2, 1) - 0.5)
    A = torch.cat([to * quay.view(n, 2, 2), doi], 2)
    luoi = F.affine_grid(A, x.shape, align_corners=False)
    return F.grid_sample(x, luoi, align_corners=False)


def mang() -> nn.Sequential:
    lop = []
    for vao, ra in ((1, 32), (32, 64), (64, 128)):
        lop += [nn.Conv2d(vao, ra, 3, padding=1, bias=False),
                nn.BatchNorm2d(ra), nn.ReLU(), nn.MaxPool2d(2)]
    return nn.Sequential(*lop, nn.AdaptiveAvgPool2d(1), nn.Flatten())


@torch.no_grad()
def rut(m: nn.Module, x: torch.Tensor) -> np.ndarray:
    m.eval()
    return torch.cat([m(k) for k in x.split(1000)]).numpy()


def simclr(than: nn.Module, buoc: int = 600, B: int = 256) -> None:
    dau = nn.Sequential(nn.Linear(128, 128), nn.ReLU(), nn.Linear(128, 64))
    toi_uu = torch.optim.Adam([*than.parameters(), *dau.parameters()])
    for _ in range(buoc):
        x = X[torch.randint(len(X), (B,))]  # chỉ lấy ảnh, không lấy nhãn
        z = dau(than(torch.cat([bien_doi(x), bien_doi(x)])))
        z = F.normalize(z, dim=1)
        s = (z @ z.T / 0.2).fill_diagonal_(-1e9)  # không so với chính mình
        ban = torch.arange(2 * B).roll(B)  # bản kia của cùng một ảnh
        loss = F.cross_entropy(s, ban)
        toi_uu.zero_grad()
        loss.backward()
        toi_uu.step()


def hoc_tu_dau(i: np.ndarray) -> float:
    """Cùng mạng, cùng phép biến đổi, nhưng chỉ học trên các ảnh có nhãn."""
    torch.manual_seed(1)
    m, nhan = nn.Sequential(mang(), nn.Linear(128, 10)), torch.tensor(y)
    toi_uu = torch.optim.Adam(m.parameters())
    for _ in range(300):
        b = torch.tensor(i)[torch.randint(len(i), (64,))]
        loss = F.cross_entropy(m(bien_doi(X[b])), nhan[b].long())
        toi_uu.zero_grad()
        loss.backward()
        toi_uu.step()
    return (rut(m, X_thi).argmax(1) == y_thi).mean()


torch.manual_seed(0)
than = mang()
simclr(than)
CAC = {"điểm ảnh": (X.flatten(1).numpy(), X_thi.flatten(1).numpy()),
       "SimCLR": (rut(than, X), rut(than, X_thi))}

print("số nhãn   điểm ảnh   học từ đầu   SimCLR + một lớp")
for moi in (1, 3, 10, 100):
    diem = []
    for hat in range(3):  # ba lần chọn nhãn khác nhau
        rng = np.random.default_rng(hat)
        i = np.concatenate([rng.permutation(np.flatnonzero(y == c))[:moi]
                            for c in range(10)])
        may = LogisticRegression(max_iter=3000)
        ok = [may.fit(A[i], y[i]).score(B, y_thi) for A, B in CAC.values()]
        diem.append([ok[0], hoc_tu_dau(i), ok[1]])
    a, b, c = np.mean(diem, axis=0)
    print(f"{10 * moi:7d}  {a:9.1%}  {b:11.1%}  {c:17.1%}")
```

```output
số nhãn   điểm ảnh   học từ đầu   SimCLR + một lớp
     10      47.6%        45.3%              43.9%
     30      63.2%        72.4%              69.8%
    100      76.7%        86.5%              88.9%
   1000      87.2%        90.5%              96.3%
```

Với 1.000 nhãn, SimCLR cộng một lớp tuyến tính đạt 96,3%, hơn học từ đầu gần 6 điểm. Với 100 nhãn thì hơn 2,4 điểm. Nhưng nhìn hai hàng đầu: chỉ có 10 hay 30 nhãn thì nó *không hơn*. Mạng đã tự gom ảnh thành cụm, nhưng vẫn cần vài nhãn cho mỗi loại để lớp cuối biết cụm nào tên gì.

Chữ số viết tay là bài dễ, học từ đầu cũng đã khá. Ảnh càng phức tạp thì phần lợi càng lớn: trong [bài báo gốc](https://arxiv.org/abs/2002.05709), chỉ với 1% số nhãn của ImageNet, SimCLR đã đoán trúng trong năm lựa chọn đầu ở 85,8% số ảnh.

### Hai tháp và món bán chạy bị oan

Sàn giả lập có 300 món, món nổi nhất nổi gấp hơn trăm lần món ế nhất. Khách bấm vì hai lẽ: hợp gu, và món đó đang nổi. Hãy dạy hai tháp có và không có phần sửa ở công thức (5):

```python title="Đoán món khách sẽ bấm tiếp theo"
import numpy as np

rng = np.random.default_rng(0)
MON, D = 300, 8
noi = 1 / np.arange(1, MON + 1) ** 0.9  # độ nổi tiếng, món 0 nổi nhất
gu_mon = rng.normal(0, 0.7, (MON, D))


def bam(X: np.ndarray) -> np.ndarray:
    """Mỗi khách bấm một món, xác suất theo gu nhân độ nổi."""
    s = X @ gu_mon.T + np.log(noi)
    return (s + rng.gumbel(size=s.shape)).argmax(axis=1)


X, X_thi = rng.normal(size=(30_000, D)), rng.normal(size=(3000, D))
mon, that = bam(X), bam(X_thi)
Q = np.bincount(mon, minlength=MON) + 1
log_q = np.log(Q / Q.sum())


def hoc(sua: bool, buoc: int = 1500, B: int = 256) -> np.ndarray:
    r = np.random.default_rng(1)
    # tháp khách là một ma trận, tháp món là một bảng vector và một độ nổi
    ts = [r.normal(0, 0.1, (D, 16)), r.normal(0, 0.1, (MON, 16)),
          np.zeros(MON)]
    m, v = [[np.zeros_like(t) for t in ts] for _ in range(2)]
    for t in range(1, buoc + 1):
        i = r.integers(len(X), size=B)
        x, j = X[i], mon[i]
        u, w = x @ ts[0], ts[1][j]
        S = u @ w.T + ts[2][j]
        if sua:
            S = S - log_q[j]  # công thức (5)
        # hai khách bấm cùng một món thì không phải người lạ của nhau
        S[(j[:, None] == j) & ~np.eye(B, dtype=bool)] = -1e9
        P = np.exp(S - S.max(axis=1, keepdims=True))
        G = (P / P.sum(axis=1, keepdims=True) - np.eye(B)) / B
        g_mon, g_noi = np.zeros_like(ts[1]), np.zeros(MON)
        np.add.at(g_mon, j, G.T @ u)
        np.add.at(g_noi, j, G.sum(axis=0))
        for k, g in enumerate((x.T @ (G @ w), g_mon, g_noi)):
            m[k] = 0.9 * m[k] + 0.1 * g  # Adam
            v[k] = 0.999 * v[k] + 0.001 * g * g
            ts[k] -= (0.02 * m[k] / (1 - 0.9**t)
                      / (np.sqrt(v[k] / (1 - 0.999**t)) + 1e-8))
    return X_thi @ ts[0] @ ts[1].T + ts[2]


for ten, S in (("chỉ xếp theo độ nổi", np.tile(log_q, (3000, 1))),
               ("hai tháp, không sửa", hoc(False)),
               ("hai tháp, có sửa", hoc(True)),
               ("biết hết sự thật", X_thi @ gu_mon.T + np.log(noi))):
    dau = np.argpartition(-S, 10, axis=1)[:, :10]
    trung = (dau == that[:, None]).any(axis=1).mean()
    print(f"{ten:20s} Recall@10 {trung:.0%}, "
          f"món thuộc nhóm 30 món nổi nhất: {(dau < 30).mean():.0%}")
```

```output
chỉ xếp theo độ nổi  Recall@10 29%, món thuộc nhóm 30 món nổi nhất: 90%
hai tháp, không sửa  Recall@10 40%, món thuộc nhóm 30 món nổi nhất: 12%
hai tháp, có sửa     Recall@10 58%, món thuộc nhóm 30 món nổi nhất: 53%
biết hết sự thật     Recall@10 59%, món thuộc nhóm 30 món nổi nhất: 55%
```

Không sửa thì hai tháp gần như giấu biệt các món nổi: chúng chỉ chiếm một phần nhỏ trong mười gợi ý, dù khách vẫn bấm chúng rất nhiều. Trừ đi $\log Q$ là lấy lại được gần hết phần đã mất, chỉ kém người biết hết sự thật một chút.

## Bẫy thường gặp trong production

### Người lạ thật ra là người quen

Trong một lô 4.096 ảnh lấy trên mạng, thể nào cũng có hai ảnh cùng chụp tháp Eiffel. InfoNCE coi chúng là người lạ và ra sức đẩy xa. Lô càng to thì chuyện này càng nhiều. Dấu hiệu là các cặp "sai" có điểm rất cao. Lấy vài chục cặp như vậy ra xem bằng mắt, gộp ảnh trùng trước khi học, và đừng đặt nhiệt độ quá thấp.

### Đổi mô hình mà quên tính lại kho vector

Vector của mô hình cũ và mô hình mới nằm trong hai không gian chẳng liên quan gì tới nhau, dù cùng số chiều. Cập nhật tháp khách mà giữ nguyên vector món của tuần trước thì kết quả tìm kiếm thành ngẫu nhiên, và **không có lỗi nào được báo**. Luôn ghi phiên bản mô hình cạnh mỗi vector, và chỉ chuyển sang khi cả kho đã tính xong.

### Một ngưỡng cho tất cả

Ngưỡng 0,6 chọn trên ảnh nhân viên văn phòng có thể mở nhầm rất nhiều cho trẻ sinh đôi, hoặc từ chối oan những nhóm ít có mặt trong dữ liệu học. Hãy đo hai loại sai **riêng cho từng nhóm người**. Khuôn mặt là dữ liệu sinh trắc học: phải xin phép rõ ràng, cho người ta cách khác để vào cửa, và cất vector cẩn thận như cất mật khẩu.

### Đề thi lẫn vào đề học

Chia ngẫu nhiên theo *ảnh* thì cùng một người có mặt ở cả hai bên, và điểm đẹp giả tạo. Thứ cần đo là **người chưa từng gặp**, nên phải chia theo người, theo món, theo cửa hàng. Ở khối code Omniglot, toàn bộ bảng chữ của đề thi đều vắng mặt lúc học.

### Loss đứng yên không có nghĩa là học xong, loss đẹp không có nghĩa là học tốt

Loss của InfoNCE phụ thuộc cỡ lô: lô gấp đôi thì đề khó hơn và loss tự tăng. So loss giữa hai cấu hình khác cỡ lô là vô nghĩa. Hãy chạy đầu dò tuyến tính hoặc Recall@K trên một bộ nhỏ sau mỗi nghìn bước, cùng với độ lệch chuẩn từng chiều để canh sụp đổ.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "sup-do",
    "prompt": "Bạn huấn luyện mạng chỉ với lệnh \"kéo hai bản của cùng ảnh lại gần nhau\". Loss xuống đúng 0 sau vài trăm bước. Chuyện gì xảy ra?",
    "options": [
      { "text": "Mạng học quá tốt, có thể dừng sớm để tiết kiệm", "explanation": "Loss bằng 0 ở đây là dấu hiệu xấu, không phải tốt." },
      { "text": "Phép biến đổi quá mạnh nên hai bản không còn giống nhau", "explanation": "Nếu vậy loss phải cao, không thể về 0." },
      { "text": "Mọi ảnh đều ra cùng một vector", "explanation": "Đúng. Đó là lời giải lười nhất. Đo độ lệch chuẩn từng chiều sẽ thấy nó bằng 0.", "correct": true },
      { "text": "Tốc độ học quá nhỏ nên trọng số không đổi", "explanation": "Trọng số không đổi thì loss cũng không đổi." }
    ]
  },
  {
    "id": "bien-doi",
    "prompt": "Bạn dùng SimCLR trên ảnh trái cây để sau này phân loại chín hay còn xanh. Phép biến đổi nào nên bỏ?",
    "options": [
      { "text": "Đổi màu ngẫu nhiên", "explanation": "Đúng. Nó dạy mạng rằng màu không quan trọng, mà màu lại là thứ cho biết quả đã chín hay chưa.", "correct": true },
      { "text": "Lật trái phải", "explanation": "Quả lật lại vẫn chín y như cũ." },
      { "text": "Cắt lấy một góc lớn của ảnh", "explanation": "Màu vỏ vẫn còn đó trong phần được giữ lại." },
      { "text": "Dời ảnh vài điểm ảnh", "explanation": "Vị trí của quả trong khung hình không liên quan gì tới độ chín." }
    ]
  },
  {
    "id": "them-nguoi",
    "prompt": "Hệ thống mở cửa bằng vector có thêm 5 nhân viên mới. Cần làm gì?",
    "options": [
      { "text": "Thêm 5 lớp vào đầu ra rồi huấn luyện lại", "explanation": "Đó là cách của mạng phân loại theo tên." },
      { "text": "Tinh chỉnh mạng trên ảnh của 5 người đó cho tới khi khớp", "explanation": "Chưa cần, và làm vậy thì vector cũ của mọi người cũng phải tính lại." },
      { "text": "Tăng ngưỡng lên vì đông người hơn thì dễ nhầm hơn", "explanation": "Nên đo lại ngưỡng khi số người tăng nhiều, nhưng đó không phải việc để thêm người." },
      { "text": "Chụp ảnh, tính vector rồi cất thêm vào kho", "explanation": "Đúng. Thước đo không đổi, chỉ thêm vật để so.", "correct": true }
    ]
  },
  {
    "id": "hai-thap",
    "prompt": "Hai tháp của bạn gợi ý toàn món ít người biết, món bán chạy gần như biến mất. Nghi điều gì đầu tiên?",
    "options": [
      { "text": "Vector có quá ít chiều nên không chứa nổi món nổi", "explanation": "Ít chiều thì gợi ý kém đều, không ghét riêng món nổi." },
      { "text": "Quên trừ log tần suất khi lấy người lạ ngay trong lô", "explanation": "Đúng. Món nổi có mặt trong mọi lô nên bị đẩy oan nhiều nhất.", "correct": true },
      { "text": "Tháp khách và tháp món không dùng chung trọng số", "explanation": "Hai tháp vốn khác nhau vì đọc hai loại dữ liệu khác nhau." },
      { "text": "Chỉ mục tìm gần đúng bỏ sót hàng xóm", "explanation": "Bỏ sót xảy ra ngẫu nhiên, không nhằm riêng vào món nổi." }
    ]
  }
]
```

### Bài tập

Viết `nguoi_la_kho(Z, nhan, m)` nhận một lô vector đã chuẩn hóa `Z` $(n \times d)$ và nhãn `nhan` $(n)$. Với mỗi ảnh gốc, hãy chọn người bạn **xa nhất** và người lạ **gần nhất** trong lô, rồi trả về trung bình của công thức (2). Không dùng vòng lặp.

````solution title="Lời giải"
```python
import numpy as np


def nguoi_la_kho(Z: np.ndarray, nhan: np.ndarray, m: float) -> float:
    d = 2 - 2 * Z @ Z.T  # công thức (1): bình phương khoảng cách
    cung = nhan[:, None] == nhan
    xa_nhat = np.where(cung, d, -np.inf).max(axis=1)  # bạn khó nhất
    gan_nhat = np.where(cung, np.inf, d).min(axis=1)  # người lạ khó nhất
    return float(np.maximum(0, xa_nhat - gan_nhat + m).mean())


goc = np.radians([0, 10, 90, 100, 45])  # năm điểm trên đường tròn
Z = np.c_[np.cos(goc), np.sin(goc)]
print(round(nguoi_la_kho(Z, np.array([0, 0, 1, 1, 2]), 0.2), 4))
print(round(nguoi_la_kho(Z, np.array([0, 1, 0, 1, 2]), 0.2), 4))
```

```output
0.0
1.7357
```

Lần đầu, nhãn khớp với vị trí: các bạn đứng cạnh nhau, người lạ nào cũng cách xa hơn khoảng an toàn, nên loss bằng đúng 0 và lô này không dạy thêm được gì. Lần hai, nhãn bị trộn nên bạn thì xa, người lạ thì sát bên, loss vọt lên 1,74. Lấy đúng ca khó nhất học nhanh nhưng dễ bị vài nhãn sai kéo lệch, nên nhiều người chỉ lấy những người lạ *hơi* khó.
````

Luyện thêm có chấm tự động: [người lạ hơi khó](/practice/triplet-nua-kho), [ngưỡng cho máy mở cửa](/practice/nguong-xac-minh) và [loss ghép đôi của CLIP](/practice/clip-loss). Tiếp theo, ta dạy mạng **tự vẽ ra** ảnh mới: [autoencoder, VAE và GAN](/lesson/autoencoder-vae-gan).
