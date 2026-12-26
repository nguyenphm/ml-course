Bạn đã biết [viết lời dặn](/lesson/prompt-va-llm-api), [tìm tài liệu](/lesson/rag-nang-cao), [đánh giá](/lesson/danh-gia-llm). Bài này ghép tất cả thành một sản phẩm: **trợ lý trả lời khách** cho chuỗi cửa hàng xe đạp *Vòng Quay*, dựa trên sổ tay nội bộ 61 mục. Khách hỏi, trợ lý trả lời, chỉ rõ lấy từ mục nào, và biết nói "không có thông tin" khi sổ tay không ghi.

Dữ liệu là giả tưởng, nhưng cách làm thì y hệt khi bạn làm cho sổ tay nhân sự của công ty, quy chế của trường, hay hướng dẫn sử dụng một sản phẩm. Toàn bộ code dưới đây chạy trên máy cá nhân, không cần khóa API. Hãy dành khoảng một tuần, mỗi ngày một hai tiếng.

```video
{
  "title": "Hướng dẫn xây dựng RAG chatbot từ A-Z",
  "source": "Việt Nguyễn AI",
  "youtubeId": "_F7Gnmk5Ta4",
  "searchQuery": "Việt Nguyễn AI Hướng dẫn xây dựng RAG chatbot từ A-Z",
  "length": "54:21",
  "lang": "vi",
  "note": "Dựng một chatbot hỏi đáp tài liệu từ đầu tới cuối bằng tiếng Việt. Xem để thấy các mảnh ghép lại với nhau ra sao, trước khi tự ghép."
}
```

```video
{
  "title": "How to Build RAG From Scratch in 50 Lines of Python - Full Tutorial",
  "source": "Tech With Tim",
  "youtubeId": "f9uAG3AQGWM",
  "searchQuery": "Tech With Tim How to Build RAG From Scratch in 50 Lines of Python - Full Tutorial",
  "length": "26:34",
  "lang": "en",
  "note": "Cùng ý tưởng bằng ít dòng code nhất có thể. Để ý những gì họ bỏ qua: kiểm tra câu trả lời và chấm điểm, đúng hai phần mà bài này làm kỹ."
}
```

## Đề bài và thước đo

### Thế nào là xong?

Viết ra **trước khi** gõ dòng code đầu tiên, để sau này khỏi tự dễ dãi với mình:

| Yêu cầu | Đo bằng gì | Ngưỡng |
|---|---|---|
| Tìm được đủ các mục cần thiết | Các mục đúng nằm trong 4 mục lấy ra | 85% |
| Trích đúng nguồn | Mã mục trong câu trả lời có trong đáp án | 85% |
| Đúng số liệu | Mọi con số của đáp án có mặt trong câu trả lời | 75% |
| Biết nói không biết | Câu hỏi ngoài sổ nhận đúng câu từ chối | 85% |
| Không bịa mã, không bịa số | Kiểm tra bằng code ở **mỗi** câu trả lời | Lệch thì báo người |

Để ý dòng cuối: nó không phải một con số trung bình, mà là một chốt chặn chạy ngoài thật, với từng khách.

### Bốn mảnh của hệ thống

```text title="Cấu trúc thư mục"
tro-ly/
  data/so-tay.json       61 mục của sổ tay
  data/cau-hoi.json      60 câu hỏi kèm đáp án và mã mục đúng
  tro_ly/kho.py          đọc sổ tay, tìm mục liên quan
  tro_ly/tra_loi.py      dựng lời dặn, gọi mô hình, kiểm tra câu trả lời
  tro_ly/app.py          API cho trang web hay ứng dụng gọi vào
  tests/test_tro_ly.py   test chạy trong nháy mắt, không cần mô hình
  danh_gia.py            chấm trên 60 câu, dưới ngưỡng thì báo lỗi
```

Hai file dữ liệu nằm trên GitHub: [sổ tay](https://github.com/nguyenphm/ml-course/blob/main/public/data/so-tay-vong-quay.json) và [câu hỏi](https://github.com/nguyenphm/ml-course/blob/main/public/data/cau-hoi-vong-quay.json). Mở ra rồi bấm nút tải xuống ở góc phải, nhớ đổi tên cho khớp. Về mô hình, cài [Ollama](https://ollama.com) rồi tải hai mô hình nhỏ:

```bash title="Chuẩn bị, tải khoảng 3 GB"
ollama pull qwen3:4b-instruct
ollama pull qwen3-embedding:0.6b
python -m venv .venv && source .venv/bin/activate
pip install numpy fastapi uvicorn pytest httpx
```

Trên Windows, dòng kích hoạt môi trường là `.venv\Scripts\activate`.

## Ngày 1 và 2: tìm đúng mục

Không tìm đúng thì viết hay mấy cũng sai, nên làm phần này trước. Mỗi mục trong sổ tay đã ngắn và trọn ý, vì vậy một mục là một đoạn, không cần cắt thêm.

```python no-run title="tro_ly/kho.py"
"""Đọc sổ tay và tìm mục liên quan: BM25 trộn với tìm theo nghĩa."""
import hashlib
import json
import re
import urllib.request
from collections import Counter
from pathlib import Path

import numpy as np

OLLAMA = "http://localhost:11434/v1"
NHUNG = "qwen3-embedding:0.6b"
DAN_TIM = ("Given a web search query, retrieve relevant passages that "
           "answer the query")  # câu dặn mà mô hình này được học cùng


def goi(duong: str, goi_tin: dict) -> dict:
    yeu_cau = urllib.request.Request(
        f"{OLLAMA}/{duong}", json.dumps(goi_tin).encode(),
        {"Content-Type": "application/json"})
    with urllib.request.urlopen(yeu_cau, timeout=300) as tra_loi:
        return json.load(tra_loi)


def nhung(van_ban: list[str]) -> np.ndarray:
    kq = goi("embeddings", {"model": NHUNG, "input": van_ban})["data"]
    V = np.array([d["embedding"] for d in kq])
    return V / np.linalg.norm(V, axis=1, keepdims=True)


def tu(chu: str) -> list[str]:
    return re.findall(r"\w+", chu.lower())


class Kho:
    def __init__(self, tep: Path, ham_nhung=nhung) -> None:
        self.muc = json.loads(tep.read_text("utf-8"))
        chu = [f"{m['chuong']}. {m['tieu_de']}. {m['noi_dung']}"
               for m in self.muc]
        self.nhung = ham_nhung
        # Sổ tay hoặc mô hình đổi thì mã băm đổi, vector cũ tự hết hạn
        ma = hashlib.sha256((NHUNG + "\n".join(chu)).encode()).hexdigest()
        nho = tep.with_suffix(f".{ma[:12]}.npy")
        if not nho.exists():
            np.save(nho, ham_nhung(chu))
        self.V = np.load(nho)
        self.tui = [Counter(tu(c)) for c in chu]
        self.dai = np.array([t.total() for t in self.tui])

    def bm25(self, cau: str, k1: float = 1.5, b: float = 0.75):
        diem = np.zeros(len(self.tui))
        for w in set(tu(cau)):
            f = np.array([t[w] for t in self.tui])
            co = np.count_nonzero(f)
            idf = np.log(1 + (len(f) - co + 0.5) / (co + 0.5))
            diem += idf * f * (k1 + 1) / (
                f + k1 * (1 - b + b * self.dai / self.dai.mean()))
        return diem

    def tim(self, cau: str, k: int = 4) -> list[dict]:
        v = self.nhung([f"Instruct: {DAN_TIM}\nQuery:{cau}"])[0]
        tron = sum(1 / (60 + np.argsort(np.argsort(-d)))
                   for d in (self.bm25(cau), self.V @ v))
        return [self.muc[i] for i in np.argsort(-tron)[:k]]
```

Ba chỗ đáng để ý:

- **Tên file vector chứa mã băm** của nội dung và tên mô hình. Sửa một chữ trong sổ tay là mã đổi, vector được tính lại. Bạn sẽ không bao giờ gặp cảnh tài liệu mới mà vector cũ.
- **`ham_nhung` truyền vào được.** Nhờ vậy test có thể đưa một hàm giả vào, khỏi cần bật mô hình.
- **Chưa cần vector database.** Với 61 mục, phép nhân ma trận mất chưa tới một phần nghìn giây. Khi có vài trăm nghìn mục hãy nghĩ tới [chỉ mục](/lesson/rag-nang-cao).

## Ngày 3 và 4: viết câu trả lời, rồi nghi ngờ nó

Lời dặn đòi hai thứ: trích mã mục, và một câu từ chối cố định. Cả hai đều để *code* kiểm tra được.

```python no-run title="tro_ly/tra_loi.py"
"""Dựng lời dặn, gọi mô hình, rồi kiểm tra câu trả lời bằng code."""
import re
from collections.abc import Callable
from dataclasses import dataclass, field

from .kho import goi

KHONG_BIET = "Sổ tay không có thông tin."
DAN = f"""Bạn là trợ lý của tiệm xe đạp Vòng Quay. Chỉ dùng thông tin \
trong các mục sổ tay được đưa.
- Khách thường không dùng đúng chữ trong sổ tay. Hãy tìm mục nói về cùng \
một việc, dù viết bằng từ khác.
- Trả lời thẳng vào câu hỏi, từ một đến ba câu. Cần tính toán thì viết \
phép tính.
- Cuối câu trả lời chép lại mã trong ngoặc vuông đứng đầu những mục đã dùng.
- Chỉ khi không mục nào nói về việc khách hỏi thì mới viết đúng một câu: \
{KHONG_BIET}"""
DON_VI = {"nghìn": 1_000, "triệu": 1_000_000}


@dataclass
class TraLoi:
    chu: str
    nguon: list[str] = field(default_factory=list)
    canh_bao: list[str] = field(default_factory=list)


def llm(dan: str, noi_dung: str) -> str:
    tin = [{"role": "system", "content": dan},
           {"role": "user", "content": noi_dung}]
    kq = goi("chat/completions", {
        "model": "qwen3:4b-instruct", "messages": tin, "temperature": 0,
        "max_tokens": 300})
    return kq["choices"][0]["message"]["content"].strip()


def so(chu: str) -> set[float]:
    """Các con số, quy về cùng đơn vị, bỏ mã mục như CH-01."""
    chu = re.sub(r"\b[A-Z]{2}-\w+", " ", chu)
    ra = set()
    for m in re.finditer(r"(\d+(?:[.,]\d+)*)\s*(nghìn|triệu)?", chu):
        con = re.sub(r"\.(?=\d{3}\b)", "", m[1])  # 432.000 thành 432000
        gia_tri = float(con.replace(",", ".")) * DON_VI.get(m[2], 1)
        ra.add(round(gia_tri, 4))
    return ra


def kiem_tra(chu: str, cau: str, cac_muc: list[dict]) -> TraLoi:
    if KHONG_BIET.rstrip(".") in chu:
        return TraLoi(KHONG_BIET)
    co = {m["ma"]: m for m in cac_muc}
    nguon = list(dict.fromkeys(re.findall(r"[A-Z]{2}-\d\d", chu)))
    canh_bao = [f"mã không được đưa: {m}" for m in nguon if m not in co]
    nguon = [m for m in nguon if m in co]
    if not nguon:
        canh_bao.append("không trích nguồn")
    can_cu = cau + " ".join(m["noi_dung"] for m in cac_muc)
    la = so(chu) - so(can_cu)
    if la:
        canh_bao.append("số không có trong sổ: "
                        + ", ".join(f"{x:.10g}" for x in sorted(la)))
    return TraLoi(chu, nguon, canh_bao)


def tra_loi(cau: str, tim: Callable, viet: Callable = llm) -> TraLoi:
    cac_muc = tim(cau)
    doan = "\n".join(f"[{m['ma']}] {m['tieu_de']}. {m['noi_dung']}"
                     for m in cac_muc)
    return kiem_tra(viet(DAN, f"{doan}\n\nCâu hỏi: {cau}"), cau, cac_muc)
```

Hàm `kiem_tra` không hiểu câu trả lời, nhưng nó bắt được ba kiểu bịa hay gặp nhất. Bạn thử được ngay trên trang:

```python title="Bốn câu trả lời đi qua chốt kiểm tra"
import re

MUC = {"DT-03": "Xe điện chỉ được đổi trả trong 7 ngày và khi pin chưa "
                "sạc quá 10 lần."}
DON_VI = {"nghìn": 1_000, "triệu": 1_000_000}


def so(chu: str) -> set[float]:
    """Các con số, quy về cùng đơn vị, bỏ mã mục như CH-01."""
    chu = re.sub(r"\b[A-Z]{2}-\w+", " ", chu)
    ra = set()
    for m in re.finditer(r"(\d+(?:[.,]\d+)*)\s*(nghìn|triệu)?", chu):
        con = re.sub(r"\.(?=\d{3}\b)", "", m[1])  # 432.000 thành 432000
        gia_tri = float(con.replace(",", ".")) * DON_VI.get(m[2], 1)
        ra.add(round(gia_tri, 4))
    return ra


def kiem_tra(chu: str, cau: str, muc: dict[str, str]) -> list[str]:
    nguon = re.findall(r"[A-Z]{2}-\d\d", chu)
    canh_bao = [f"mã không được đưa: {m}" for m in nguon if m not in muc]
    if not set(nguon) & set(muc):
        canh_bao.append("không trích nguồn")
    la = so(chu) - so(cau + " ".join(muc.values()))
    if la:
        canh_bao.append("số không có trong sổ: "
                        + ", ".join(f"{x:.10g}" for x in sorted(la)))
    return canh_bao


cau = "Mua VQ-E2 được 12 ngày, còn trả lại được không?"
for chu in ("Không, xe điện chỉ đổi trả trong 7 ngày [DT-03].",
            "Được, xe điện đổi trả trong 15 ngày [DT-03].",
            "Không, đã quá hạn 7 ngày [DT-09].",
            "Được, vì 12 ngày vẫn trong hạn 7 ngày [DT-03]."):
    print(chu, "\n   ->", kiem_tra(chu, cau, MUC) or "qua")
```

```output
Không, xe điện chỉ đổi trả trong 7 ngày [DT-03]. 
   -> qua
Được, xe điện đổi trả trong 15 ngày [DT-03]. 
   -> ['số không có trong sổ: 15']
Không, đã quá hạn 7 ngày [DT-09]. 
   -> ['mã không được đưa: DT-09', 'không trích nguồn']
Được, vì 12 ngày vẫn trong hạn 7 ngày [DT-03]. 
   -> qua
```

Câu cuối cùng sai bét mà vẫn qua. Đó là giới hạn của kiểm tra bằng code: nó soi được *con số*, không soi được *lập luận*.

Giới hạn đó lớn cỡ nào? Ở bài [đánh giá LLM](/lesson/danh-gia-llm) mình đã ghi nhãn đúng sai cho 60 câu trả lời của một trợ lý cùng loại. Cho phần soi số chạy qua cả 60 câu xem nó chặn được gì:

```python tiep title="Chốt chặn bắt được bao nhiêu câu sai?"
import csv
import json


def doc(tep: str):
    with open(tep, encoding="utf-8") as f:
        return list(csv.DictReader(f)) if "csv" in tep else json.load(f)


so_tay = {m["ma"]: m["noi_dung"] for m in doc("data/so-tay-vong-quay.json")}
nhan = {(int(d["so"]), d["ban"]): d["dung"] == "1"
        for d in doc("data/nhan-vong-quay.csv")}
dem = {True: [0, 0], False: [0, 0]}  # đúng hay sai -> [im lặng, báo]
for i, luot in enumerate(doc("data/tra-loi-vong-quay.json")):
    can_cu = luot["cau_hoi"] + " ".join(
        so_tay[m] for m in luot["moi"]["muc"])
    la = so(luot["moi"]["tra_loi"]) - so(can_cu)
    dem[nhan[i, "moi"]][bool(la)] += 1
    if la and nhan[i, "moi"]:
        print("báo nhầm:", luot["cau_hoi"][:44], sorted(la)[:3])
for ten, dung in (("đúng", True), ("sai", False)):
    im, bao = dem[dung]
    print(f"câu {ten:4s}: {im} câu qua, {bao} câu bị giữ")
```

```output
báo nhầm: Phí giao hàng đi tỉnh cho một chiếc xe đạp t [2.0]
báo nhầm: Tôi cao mét sáu lăm thì lấy khung nào vừa? [165.0]
báo nhầm: Con tôi cao một mét mốt, chọn xe nào? [1.0, 110.0]
báo nhầm: Mua trả góp 6 tháng cho VQ-M29 thì trả trước [0.2, 11.8, 2360000.0]
báo nhầm: Thuê 6 chiếc xe thành phố một ngày hết bao n [1.0, 48000.0, 432000.0]
báo nhầm: Nhân viên mua VQ-E1 giá nhân viên thì còn ba [0.25, 0.75, 14.5]
câu đúng: 42 câu qua, 6 câu bị giữ
câu sai : 10 câu qua, 2 câu bị giữ
```

Đa số câu sai vẫn lọt. Mô hình này hiếm khi bịa ra con số, nó hay sót điều kiện hoặc áp nhầm quy định hơn. Còn những câu bị báo nhầm phần lớn là có tính toán hoặc đổi đơn vị: 6 chiếc nhân 80 nghìn ra một con số mà sổ tay không ghi, "mét sáu lăm" thành 165. Mình giữ nguyên như vậy, vì câu nào dính tới tính tiền thì để nhân viên liếc qua cũng đáng. Phần còn lại phải nhờ tới việc chấm điểm.

## Ngày 5: chấm điểm

```python no-run title="danh_gia.py"
"""Chấm trợ lý trên 60 câu hỏi. Dưới ngưỡng thì thoát với mã lỗi 1."""
import json
import sys
import time
from collections import defaultdict
from pathlib import Path

from tro_ly.kho import Kho
from tro_ly.tra_loi import KHONG_BIET, so, tra_loi

NGUONG = {"tìm đủ mục": 0.85, "trích đúng mục": 0.85,
          "có đủ con số": 0.75, "biết nói không biết": 0.85}
kho = Kho(Path("data/so-tay.json"))
cot, giay, hong = defaultdict(list), [], []
for c in json.loads(Path("data/cau-hoi.json").read_text("utf-8")):
    bat_dau = time.perf_counter()
    kq = tra_loi(c["cau_hoi"], kho.tim)
    giay.append(time.perf_counter() - bat_dau)
    if c["muc"]:
        thay = {m["ma"] for m in kho.tim(c["cau_hoi"])}
        cham = {"tìm đủ mục": set(c["muc"]) <= thay,
                "trích đúng mục": bool(set(kq.nguon) & set(c["muc"])),
                "có đủ con số": so(c["dap_an"]) <= so(kq.chu)}
    else:
        cham = {"biết nói không biết": kq.chu == KHONG_BIET}
    for ten, dat in cham.items():
        cot[ten].append(dat)
    if not all(cham.values()):
        hong.append({"cau": c["cau_hoi"], "mau": c["dap_an"], "ra": kq.chu,
                     "truot": [k for k, v in cham.items() if not v]})

dat_het = True
for ten, nguong in NGUONG.items():
    ti_le = sum(cot[ten]) / len(cot[ten])
    dat_het &= ti_le >= nguong
    print(f"{ten:20s} {ti_le:4.0%} của {len(cot[ten])} câu, cần "
          f"{nguong:.0%} {'đạt' if ti_le >= nguong else 'CHƯA ĐẠT'}")
giay.sort()
print(f"thời gian: một nửa số câu dưới {giay[len(giay) // 2]:.1f} giây, "
      f"95% dưới {giay[int(0.95 * len(giay))]:.1f} giây")
Path("cau-hong.json").write_text(
    json.dumps(hong, ensure_ascii=False, indent=1), "utf-8")
print(len(hong), "câu cần đọc lại, xem trong cau-hong.json")
sys.exit(0 if dat_het else 1)
```

### Lần chấm đầu: trượt

```text title="Bản đầu tiên"
tìm đủ mục            92% của 52 câu, cần 85% đạt
trích đúng mục        81% của 52 câu, cần 85% CHƯA ĐẠT
có đủ con số          77% của 52 câu, cần 75% đạt
biết nói không biết  100% của 8 câu, cần 85% đạt
13 câu cần đọc lại, xem trong cau-hong.json
```

Phản xạ đầu tiên là lao vào sửa lời dặn. Khoan đã. Mở `cau-hong.json`, đọc đủ 13 câu, ghi bên cạnh mỗi câu nó hỏng *vì đâu*. Mình xếp được thế này:

| Vì đâu hỏng | Số câu | Ví dụ |
|---|---|---|
| Không lấy ra được mục cần thiết | 4 | "Không ưng thì gửi lại lấy tiền được không" kéo về mục phí gửi hàng, sót mục thời hạn đổi trả |
| Có đúng mục trong tay mà vẫn nói không có thông tin | 4 | Khách hỏi "bán lại chiếc cũ", sổ tay viết "đổi xe cũ lấy xe mới" |
| Chép nguyên mã ví dụ trong lời dặn | 2 | Trả lời đúng giá thuê xe mà ghi nguồn là `[CH-01]`, mục giờ mở cửa |
| Trả lời dùng được, đáp án mẫu khắt khe hơn câu hỏi | 2 | Nói đúng 14 ngày phép, không nhắc "cứ 3 năm cộng 1 ngày" |
| Có đủ thông tin mà suy luận sai | 1 | "Giảm 15%, tối đa 300 nghìn" bị hiểu thành "chỉ giảm trên 300 nghìn đầu tiên" |

Dòng thứ ba là lỗi của mình chứ không phải của mô hình: lời dặn bản đầu có ghi mẫu "ví dụ [CH-01]", và nó chép y như vậy. Mình còn tìm thêm được một lỗi nữa trong chính code chấm: "432.000 đồng" và "432 nghìn đồng" bị coi là hai số khác nhau. Vậy là sửa ba chỗ:

1. Lời dặn không còn mã ví dụ, chỉ tả mã nằm ở đâu.
2. Thêm hai câu: khách thường không dùng đúng chữ trong sổ, và chỉ được từ chối khi không mục nào nói về việc đang hỏi.
3. Hàm `so` quy mọi số tiền về đồng, kèm một bài test để không tái phạm.

### Chấm lại: đạt, nhưng khoan mừng

```text title="Bản thứ hai, chính là code ở trên"
tìm đủ mục            92% của 52 câu, cần 85% đạt
trích đúng mục        87% của 52 câu, cần 85% đạt
có đủ con số          81% của 52 câu, cần 75% đạt
biết nói không biết  100% của 8 câu, cần 85% đạt
thời gian: một nửa số câu dưới 9.9 giây, 95% dưới 29.3 giây
12 câu cần đọc lại, xem trong cau-hong.json
```

Bốn dòng đều đạt. Giờ đặt hai file `cau-hong.json` cạnh nhau: 5 câu cũ đã đúng, nhưng 4 câu đang đúng lại hỏng, còn 8 câu vẫn hỏng như trước. Năm tiến bốn lùi thì [kiểm định](/practice/so-hai-phien-ban) cho p-value bằng 1: với bộ đề này, chưa thể nói bản hai hơn bản một. Điều chắc chắn được sửa là hai lỗi mình *hiểu rõ nguyên nhân*, tức mã ví dụ và cách đọc số tiền.

![Hai hình. Bên trái là đường đi của một câu hỏi: khách hỏi, tìm 4 mục trong 61 mục, mô hình viết kèm mã mục, code soi mã và soi số, rồi tách làm hai ngả, không có gì lạ thì gửi cho khách, có mã lạ hoặc số lạ thì nhân viên xem lại. Bên phải là bốn thước đo của hai phiên bản kèm khoảng tin cậy 95%. Khoảng của hai bản đè lên nhau gần hết ở cả bốn hàng, và ngưỡng phải đạt đều nằm bên trong các khoảng đó.](/images/du-an-tro-ly-tai-lieu.svg)

Còn ba điều nữa phải nói thẳng khi báo cáo:

- **Bộ đề nhỏ.** 87% của 52 câu là 45 câu đúng. Khoảng tin cậy 95% của nó chạy từ 75% tới 93%, nên ngưỡng 85% đang nằm lọt bên trong. "100% biết nói không biết" chỉ dựa trên 8 câu, và tỉ lệ thật có thể thấp tới 68%.
- **Mình đã nhìn bài trước khi thi lại.** Lời dặn được sửa *sau khi* đọc chính 60 câu này, nên điểm bản hai hơi được nới tay. Muốn con số đáng tin thì viết thêm 60 câu mới, và chỉ chấm trên đó một lần.
- **Câu nguy hiểm nhất vẫn còn.** "Tôi hạng Vàng, mua VQ-E2 được 12 ngày rồi, còn trả lại được không?" Trợ lý đáp là được, kèm nguồn `[DT-01]` đàng hoàng, và chốt kiểm tra không kêu tiếng nào. Thực ra xe điện chỉ có 7 ngày, hạng nào cũng vậy. Khách sẽ chở xe tới rồi bị từ chối.

Câu cuối đó sửa ở đâu cho gọn? Không phải ở code. Mục DT-01 trong sổ tay viết về thời hạn chung mà không hề nhắc rằng xe điện có quy định riêng ở DT-03. Nhân viên mới đọc sổ cũng sẽ nhầm y như vậy. Thêm một câu "xe điện xem DT-03" vào mục DT-01 là cả người lẫn máy cùng hết nhầm. **Rất nhiều lỗi của trợ lý tài liệu nằm ở tài liệu.**

## Ngày 6: thành dịch vụ, có test

```python no-run title="tro_ly/app.py"
"""API: nhận câu hỏi, trả câu trả lời kèm nguồn, ghi nhật ký."""
import json
import logging
import time
import uuid
from functools import lru_cache
from pathlib import Path

from fastapi import Depends, FastAPI
from pydantic import BaseModel, Field

from .kho import Kho
from .tra_loi import tra_loi

app = FastAPI(title="Trợ lý sổ tay Vòng Quay")
nhat_ky = logging.getLogger("tro_ly")


class CauHoi(BaseModel):
    cau_hoi: str = Field(min_length=3, max_length=500)


class KetQua(BaseModel):
    ma_luot: str
    tra_loi: str
    nguon: list[str]
    can_nguoi_xem: bool


@lru_cache
def tro_ly():
    """Đọc sổ tay một lần khi có câu hỏi đầu tiên. Test sẽ thay hàm này."""
    kho = Kho(Path("data/so-tay.json"))
    return lambda cau: tra_loi(cau, kho.tim)


@app.post("/hoi")
def hoi(vao: CauHoi, tro=Depends(tro_ly)) -> KetQua:
    ma_luot, bat_dau = uuid.uuid4().hex[:8], time.perf_counter()
    kq = tro(vao.cau_hoi)
    giay = time.perf_counter() - bat_dau
    nhat_ky.info(json.dumps({
        "luot": ma_luot, "giay": round(giay, 2), "nguon": kq.nguon,
        "canh_bao": kq.canh_bao}, ensure_ascii=False))
    return KetQua(ma_luot=ma_luot, tra_loi=kq.chu, nguon=kq.nguon,
                  can_nguoi_xem=bool(kq.canh_bao))
```

Trường `can_nguoi_xem` là điểm nối với con người. Giao diện có thể hiện câu trả lời kèm dòng "nhân viên sẽ xác nhận lại", hoặc giữ lại chờ duyệt. Nhật ký ghi thời gian, nguồn và cảnh báo, **không** ghi nội dung khách hỏi, vì trong đó có thể có tên và số điện thoại.

```python no-run title="tests/test_tro_ly.py"
"""Test chạy trong nháy mắt vì không gọi mô hình thật."""
import pytest
from fastapi.testclient import TestClient

from tro_ly.app import app, tro_ly
from tro_ly.tra_loi import KHONG_BIET, TraLoi, kiem_tra, so, tra_loi

MUC = [{"ma": "DT-03", "tieu_de": "Đổi trả xe điện",
        "noi_dung": "Xe điện chỉ được đổi trả trong 7 ngày và khi pin "
                    "chưa sạc quá 10 lần."}]


def test_cau_tra_loi_tot():
    kq = kiem_tra("Trong 7 ngày [DT-03].", "Mấy ngày?", MUC)
    assert kq == TraLoi("Trong 7 ngày [DT-03].", ["DT-03"], [])


@pytest.mark.parametrize("chu, loi", [
    ("Trong 7 ngày.", "không trích nguồn"),
    ("Trong 7 ngày [BH-01].", "mã không được đưa: BH-01"),
    ("Trong 15 ngày [DT-03].", "số không có trong sổ: 15"),
])
def test_bat_duoc_cau_tra_loi_xau(chu, loi):
    assert loi in kiem_tra(chu, "Mấy ngày?", MUC).canh_bao


def test_khong_biet_thi_noi_khong_biet():
    kq = tra_loi("Giám đốc là ai?", lambda _: MUC, lambda *_: KHONG_BIET)
    assert kq == TraLoi(KHONG_BIET)


def test_ma_muc_khong_bi_tinh_la_so():
    assert so("VQ-E2 giá 22,9 triệu [XD-01]") == {22_900_000}


def test_hai_cach_viet_cung_mot_so_tien():
    assert so("còn 432.000 đồng") == so("432 nghìn đồng") == {432_000}
    assert so("10,875 triệu") == so("10.875.000 đồng") == {10_875_000}


@pytest.fixture
def khach():
    app.dependency_overrides[tro_ly] = lambda: (
        lambda cau: TraLoi("Trong 15 ngày.", [], ["không trích nguồn"]))
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_api_bao_can_nguoi_xem(khach):
    ra = khach.post("/hoi", json={"cau_hoi": "Đổi trong mấy ngày?"})
    assert ra.status_code == 200 and ra.json()["can_nguoi_xem"] is True


@pytest.mark.parametrize("cau", ["", "a" * 501])
def test_api_tu_choi_cau_hoi_la(khach, cau):
    assert khach.post("/hoi", json={"cau_hoi": cau}).status_code == 422
```

```bash title="Chạy test, bật dịch vụ, hỏi thử hai câu"
python -m pytest -q
# 10 passed in 0.30s

uvicorn tro_ly.app:app --reload      # để cửa sổ này chạy, mở cửa sổ mới
curl -X POST localhost:8000/hoi -H "Content-Type: application/json" \
     -d '{"cau_hoi": "Thuê 6 xe thành phố một ngày hết bao nhiêu?"}'
# {"ma_luot": "6d365cdb",
#  "tra_loi": "Giá thuê 1 xe thành phố một ngày là 80 nghìn đồng.
#      Thuê 6 xe: 6 × 80 = 480 nghìn đồng.
#      Vì thuê từ 5 xe trở lên được giảm 10%, nên giảm:
#      480 × 10% = 48 nghìn đồng.
#      Số tiền thực tế: 480 - 48 = 432 nghìn đồng. (TX-01)",
#  "nguon": ["TX-01"], "can_nguoi_xem": true}          sau 18 giây

curl -X POST localhost:8000/hoi -H "Content-Type: application/json" \
     -d '{"cau_hoi": ""}'
# {"detail": [{"type": "string_too_short", "loc": ["body", "cau_hoi"],
#              "msg": "String should have at least 3 characters", ...}]}
#                                              sau chưa tới 0,002 giây
```

Câu đầu tính đúng từng bước. `can_nguoi_xem` bật lên vì 480, 48 và 432 là những con số sổ tay không ghi, đúng như ta muốn với chuyện tiền bạc. Câu rỗng bị chặn ngay ở cửa, mô hình không phải chạy.

Còn 18 giây là quá lâu cho một ô chat. Máy của mình chỉ có bốn nhân CPU, không có card đồ họa. Có card thì nhanh hơn nhiều, và dù nhanh hay chậm bạn cũng nên hiện chữ dần dần ngay khi mô hình viết ra, để khách thấy có người đang trả lời.

## Ngày 7: kể lại, và đi tiếp

Viết một trang README trả lời năm câu: làm cho ai, đo bằng gì, được bao nhiêu, sai ở đâu, bước tiếp theo là gì. Người tuyển dụng đọc phần "sai ở đâu" kỹ nhất, vì nó cho thấy bạn có mở kết quả ra xem.

### Nâng cấp theo thứ tự đáng làm

1. **Sửa một dòng cho ấm máy.** Có câu trả lời đúng hết mà vẫn trượt, vì mô hình viết `(Ch-01)` thay cho `[CH-01]`. Sửa `kiem_tra` để nhận cả chữ thường, thêm một bài test, rồi chấm lại.
2. **Sửa sổ tay**, bắt đầu từ mục DT-01, rồi xem mấy câu "nhiều mục" có khá lên không.
3. **Ép khuôn phần nguồn**: bắt mô hình trả về JSON, trong đó mã mục chỉ được chọn trong bốn mã vừa đưa. Cách làm ở bài [prompt và API](/lesson/prompt-va-llm-api). Mã bịa sẽ biến mất hẳn thay vì bị bắt lại sau.
4. **Câu hỏi nối tiếp**: thêm bước [viết lại câu hỏi](/lesson/rag-nang-cao) khi có lịch sử trò chuyện.
5. **Nối công cụ**: tồn kho và lịch sửa xe là số liệu sống, không nằm trong sổ tay. Đó là việc của [agent](/lesson/agent-va-cong-cu).
6. **Đưa vào Docker và chạy kiểm tra tự động** mỗi lần sửa, như [dự án tổng kết](/lesson/du-an-tong-ket) sẽ hướng dẫn.

### Tự chấm

| Tiêu chí | Đạt | Tốt |
|---|---|---|
| Chạy được | Người khác làm theo README là chạy | Có Dockerfile, có kiểm tra tự động |
| Có số liệu | Bảng điểm trên 60 câu | Thêm 20 câu của riêng bạn, tách bộ chỉnh và bộ thi |
| Hiểu lỗi | Đọc hết câu hỏng, phân loại | So hai phiên bản trên cùng bộ đề, có [kiểm định](/practice/so-hai-phien-ban) |
| An toàn | Chặn mã bịa và số bịa | Thử gài lệnh vào một mục sổ tay và ghi lại chuyện gì xảy ra |

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "cau-hong",
    "prompt": "Bộ đề báo 9 câu hỏng. Bạn đọc thì thấy 6 câu lấy ra 4 mục đều không liên quan, 3 câu có mục đúng nhưng tính tiền sai. Nên làm gì trước?",
    "options": [
      { "text": "Đổi sang mô hình viết lớn hơn, vì cả 9 câu đều do nó viết ra cuối cùng", "explanation": "6 câu trong số đó hỏng từ trước khi mô hình kịp đọc." },
      { "text": "Thêm câu \"hãy tính toán cẩn thận\" vào lời dặn rồi chạy lại cả bộ đề", "explanation": "Có thể giúp 3 câu tính sai, nhưng bỏ qua nhóm lỗi lớn hơn." },
      { "text": "Cải thiện phần tìm kiếm, vì đó là nguyên nhân của đa số câu hỏng", "explanation": "Mô hình viết giỏi tới đâu cũng không trả lời đúng khi không được đưa thông tin.", "correct": true },
      { "text": "Hạ ngưỡng xuống cho vừa với kết quả hiện tại để kịp ngày phát hành", "explanation": "Ngưỡng đặt ra để bảo vệ khách, không phải để cho đẹp báo cáo." }
    ]
  },
  {
    "id": "test-gia",
    "prompt": "Vì sao test dùng một hàm giả thay cho mô hình thật?",
    "options": [
      { "text": "Để test nhanh, lần nào cũng ra kết quả như nhau, và chạy được trên máy không có mô hình", "explanation": "Test kiểm tra *code* của bạn. Chất lượng của mô hình là việc của `danh_gia.py`.", "correct": true },
      { "text": "Vì mô hình thật không trả lời được câu hỏi trong lúc chạy pytest trên máy của mình", "explanation": "Gọi được, chỉ là chậm và mỗi máy một khác." },
      { "text": "Vì dùng hàm giả thì điểm đánh giá trên 60 câu hỏi sẽ cao hơn so với mô hình thật", "explanation": "Test không tham gia vào điểm đánh giá." },
      { "text": "Vì FastAPI không cho phép gọi mô hình ngôn ngữ từ bên trong một bài test tự động", "explanation": "FastAPI không có giới hạn nào như vậy." }
    ]
  },
  {
    "id": "nhat-ky",
    "prompt": "Sếp muốn lưu nguyên văn mọi câu hỏi của khách để \"sau này phân tích\". Bạn nên đề xuất gì?",
    "options": [
      { "text": "Lưu hết ngay từ bây giờ, vì dữ liệu càng nhiều thì sau này huấn luyện mô hình càng tốt hơn nhiều", "explanation": "Dữ liệu cá nhân giữ mà không có mục đích rõ ràng là một món nợ." },
      { "text": "Lưu số liệu của mỗi lượt, còn nội dung thì che thông tin riêng, có thời hạn xóa và nói rõ với khách", "explanation": "Vẫn đủ để cải thiện hệ thống mà giảm rủi ro lộ dữ liệu và rủi ro pháp lý.", "correct": true },
      { "text": "Không lưu bất cứ thứ gì, kể cả thời gian phản hồi hay cảnh báo, cho an toàn tuyệt đối", "explanation": "Khi có sự cố bạn sẽ không biết chuyện gì đã xảy ra." },
      { "text": "Lưu nguyên văn nhưng chỉ cho lập trình viên xem, như vậy là đã đủ kín đáo rồi", "explanation": "Càng nhiều người mở được thì càng dễ lộ. Hạn chế người xem không thay được việc che dữ liệu." }
    ]
  }
]
```

Xong dự án này là xong Module 4. Module 5 trả lời câu hỏi tiếp theo: khi có một nghìn người dùng cùng lúc thì hệ thống phải [thiết kế ra sao](/lesson/thiet-ke-he-thong-ml).
