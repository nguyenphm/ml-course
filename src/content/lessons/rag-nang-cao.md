## Trực giác

Bạn vào làm ở một tiệm xe đạp. Ngày đầu, chủ tiệm đưa cuốn sổ tay 61 mục rồi bảo: khách hỏi gì thì tra trong này. Khách hỏi "Phí giao đi tỉnh bao nhiêu?", bạn tìm ra ngay. Rồi tới những câu khó hơn:

- "Đi xe lội nước ngập đường hôm bão, giờ phải làm gì?" Sổ không có chữ "bão", chỉ có mục "Đi mưa và rửa xe điện".
- "Xe báo lỗi E07". Có hai mục mã lỗi trông y hệt nhau, chỉ một mục có E07.
- "Thế còn xe điện thì sao?" *Thế còn* cái gì? Phải nhớ câu trước khách vừa hỏi.
- "Tôi hạng Vàng, mua xe điện 12 ngày, còn trả lại được không?" Có mục nói hạng Vàng được 30 ngày. Có mục khác nói xe điện chỉ 7 ngày, bất kể hạng nào.
- "Ai là giám đốc?" Sổ không viết. Câu trả lời đúng là "em không biết".

[Bài RAG đầu tiên](/lesson/rag-va-ai-agent) dạy bạn dựng một hệ thống chạy được. Bài này sửa từng chỗ hỏng ở trên, và lần nào cũng **đo** xem sửa có ích thật không. Mình soạn sẵn cuốn sổ tay của tiệm xe đạp tưởng tượng *Vòng Quay* cùng 60 câu hỏi có đáp án. Tất cả con số tìm kiếm trong bài là đo thật trên bộ đó, với mô hình embedding thật.

```video
{
  "title": "RAG là gì? Chunking, embedding, hybrid search, reranking và cách đo retrieval (giải thích dễ hiểu)",
  "source": "Học Build",
  "youtubeId": "2UGNXw-VfII",
  "searchQuery": "Học Build RAG là gì Chunking embedding hybrid search reranking và cách đo retrieval giải thích dễ hiểu",
  "length": "11:02",
  "lang": "vi",
  "note": "Nhìn lại cả đường ống RAG: cắt đoạn, embedding, tìm kết hợp, xếp hạng lại, và cách đo."
}
```

## Nền tảng toán học

### Tìm nhanh trong hàng triệu vector: HNSW

Muốn tìm nhà một người lạ ở thành phố khác, bạn không gõ cửa từng nhà. Bạn hỏi một người quen ở gần đó hơn, người ấy chỉ tới người gần hơn nữa. **HNSW** làm đúng vậy với vector. Mỗi vector nối với vài hàng xóm. Lúc tìm, đứng ở một điểm, nhìn các hàng xóm, bước tới người gần câu hỏi nhất, lặp lại.

Để bước đầu nhảy được xa, người ta xếp thêm vài tầng thưa ở trên, giống đi máy bay, rồi xe khách, rồi xe máy. Tầng cao nhất của mỗi điểm được bốc ngẫu nhiên:

$$
\ell = \left\lfloor \frac{-\log u}{\log M} \right\rfloor
\tag{1}
$$

- $u$: số ngẫu nhiên đều trong khoảng 0 tới 1. $M$: số hàng xóm mỗi điểm nối tới. $\ell$: tầng cao nhất có điểm này, số nguyên. Mỗi tầng trên chỉ còn khoảng $1/M$ số điểm của tầng dưới.

Lúc tìm có một núm vặn tên là `ef`: giữ bao nhiêu ứng viên trong tay trước khi dừng. Vặn lớn thì ít bỏ sót, đổi lại chậm hơn. Số lần so sánh chỉ tăng rất chậm khi kho lớn lên, nên HNSW là lựa chọn mặc định của hầu hết vector database.

### Nén vector: product quantization

Một triệu đoạn, mỗi đoạn 1.024 số FP32, là 4 GB chỉ riêng cho vector. **Product quantization** (PQ) nén lại như sau: cắt mỗi vector thành $m$ khúc, dùng K-means tìm 256 "khúc mẫu" cho mỗi vị trí, rồi thay mỗi khúc bằng số thứ tự của khúc mẫu gần nhất. Số thứ tự từ 0 tới 255 vừa đúng một byte:

$$
\mathbf{q}^\top \mathbf{x} \approx \sum_{j=1}^{m} \mathbf{q}^{(j)\top} \mathbf{c}^{(j)}_{k_j},
\qquad
\text{size} = m \text{ byte}
\tag{2}
$$

- $\mathbf{q}^{(j)}$: khúc thứ $j$ của câu hỏi, $(d/m)$. $\mathbf{c}^{(j)}_{k}$: khúc mẫu số $k$ ở vị trí $j$, $(d/m)$. $k_j$: mã một byte của vector $\mathbf{x}$ ở khúc $j$.

Với mỗi câu hỏi, tính trước $m$ bảng nhỏ gồm 256 điểm, sau đó chấm mỗi vector chỉ còn là cộng $m$ con số tra trong bảng. Vì là xấp xỉ, người ta lấy dư ra vài chục ứng viên rồi chấm lại bằng vector gốc.

### Hai kiểu mô hình chấm điểm

Embedding đọc câu hỏi và đoạn văn **riêng rẽ**, nên vector của đoạn văn tính sẵn được, tìm rất nhanh. Nhưng một vector phải tóm cả đoạn, chi tiết nhỏ như "E05" với "E03" dễ nhòe đi. **Cross-encoder** đọc câu hỏi và đoạn văn **cùng lúc**, từng token nhìn thấy nhau, nên phân biệt tinh hơn nhiều. Cái giá là phải chạy lại cho từng cặp.

| | Embedding (bi-encoder) | Reranker (cross-encoder) |
|---|---|---|
| Đọc | Riêng từng bên | Cả cặp cùng lúc |
| Tính sẵn được không | Có | Không |
| Một triệu đoạn | Vài mili giây | Vài giờ |
| Dùng để | Vớt ra vài chục ứng viên | Xếp lại vài chục ứng viên |

Vì vậy hệ thống thật có hai chặng: chặng một vớt rộng, chặng hai chọn kỹ. Giống tuyển người: lọc hồ sơ trước, phỏng vấn sau.

### Sửa câu hỏi trước khi tìm

Câu khách gõ hiếm khi là câu tìm kiếm tốt. Có mấy cách sửa, đều nhờ một LLM nhỏ làm:

- **Viết lại theo ngữ cảnh**: "Thế còn xe điện thì sao?" thành "Thời hạn đổi trả xe điện là bao lâu?".
- **Tách câu**: câu hỏi hai ý thì tìm hai lần.
- **HyDE**: bảo LLM viết thử một *câu trả lời giả định* rồi lấy nó đi tìm. Câu trả lời dù sai con số vẫn giống giọng tài liệu hơn là câu hỏi.

Mỗi cách thêm một lần gọi LLM, tức là thêm thời gian chờ. Chỉ thêm khi đo thấy có ích.

### Sửa tài liệu trước khi cất

Một đoạn tách khỏi tài liệu dễ mất ngữ cảnh. "Quy định này áp dụng cho mọi khách" thì là quy định nào? Hai cách chữa đơn giản mà hiệu quả:

- **Gắn tiêu đề** của chương và mục vào đầu mỗi đoạn trước khi tính vector.
- **Con để tìm, cha để đọc** (parent-child): cắt thật nhỏ để tìm cho trúng, nhưng khi đưa vào prompt thì đưa cả mục lớn chứa nó.

### Ba hướng nữa nên biết tên

- **ColBERT** giữ một vector cho **mỗi token** thay vì một vector cho cả đoạn. Với từng token của câu hỏi, nó tìm token giống nhất trong đoạn, rồi cộng các điểm lại. Chính xác hơn dùng một vector, nhanh hơn cross-encoder, đổi lại kho phình lên nhiều lần.
- **GraphRAG** cho LLM đọc trước toàn bộ kho, rút ra người, nơi chốn, quan hệ rồi dựng thành đồ thị và viết tóm tắt cho từng cụm. Nó hợp với câu hỏi kiểu "cả kho này nói chung về chuyện gì", thứ mà tìm vài đoạn giống nhất không trả lời được. Cái giá là rất nhiều lượt gọi LLM lúc dựng kho.
- **Tài liệu quét**: file PDF chụp lại hay ảnh hóa đơn không có chữ nào để cắt. Phải chạy **OCR** (nhận dạng chữ) trước, hoặc đưa thẳng ảnh trang cho [mô hình đọc được ảnh](/lesson/vit-clip-da-phuong-thuc). Sai ở đây thì mọi bước sau sai theo, nên hãy nhìn tận mắt vài chục trang đầu tiên.

## Trực quan hóa và video

![Hai hình. Trái: số lần so sánh cho mỗi câu hỏi và độ đầy đủ khi tìm bằng HNSW, đường của kho 1.000 vector và kho 4.000 vector nằm sát nhau, cả hai lên tới gần 100% với khoảng 300 lần so sánh. Phải: phần câu hỏi có đủ mục đúng trong ba mục đầu, tách theo bốn loại câu hỏi và bốn cách tìm; loại thẳng và loại mã số gần như đạt 100%, loại cần nhiều mục chỉ từ 60 tới 80%.](/images/rag-nang-cao.svg)

**Tự thử:**

1. Ở hình trái, kho lớn gấp 4 lần thì số lần so sánh tăng mấy lần để giữ cùng độ đầy đủ?
2. Ở hình phải, gắn tiêu đề giúp nhóm câu hỏi nào nhiều nhất? Nhóm nào thì cách nào cũng kém, và vì sao?
3. Nếu kho của bạn chỉ có 5.000 đoạn, có cần HNSW không?

````solution title="Đáp án phần Tự thử"
**Câu 1.** Kho 1.000 vector cần khoảng 214 lần so sánh để tìm đủ 98%. Kho 4.000 vector cần khoảng 300 lần cho 99%. Dữ liệu gấp 4 mà công việc chỉ gấp chừng một lần rưỡi.

**Câu 2.** Nhóm "nói khác" hưởng lợi nhiều nhất, từ 75% lên 94%: tiêu đề "Khách không có nhà" giúp câu "shipper tới mà không ai ở nhà" tìm đúng chỗ. Nhóm "nhiều mục" thì cách nào cũng kém. Câu hỏi mang hai ý nhưng chỉ có một vector, nên nó nghiêng về một ý và bỏ rơi ý kia.

**Câu 3.** Không. Nhân 5.000 vector 1.024 chiều với một câu hỏi chỉ mất vài mili giây trên một nhân CPU, mà tìm đủ 100%. HNSW đáng công khi kho lên tới vài trăm nghìn đoạn.
````

```video
{
  "title": "Vector Database Search - Hierarchical Navigable Small Worlds (HNSW) Explained",
  "source": "DataMListic",
  "youtubeId": "77QH0Y2PYKg",
  "searchQuery": "DataMListic Vector Database Search - Hierarchical Navigable Small Worlds HNSW Explained",
  "length": "8:03",
  "lang": "en",
  "note": "HNSW bằng hình động: các tầng, các bước nhảy, và vì sao nó nhanh."
}
```

```video
{
  "title": "Product Quantization for Vector Similarity Search (+ Python)",
  "source": "James Briggs",
  "youtubeId": "t9mRf2S5vDI",
  "searchQuery": "James Briggs Product Quantization for Vector Similarity Search Python",
  "length": "29:37",
  "lang": "en",
  "note": "Product quantization từng bước, có code Python."
}
```

```video
{
  "title": "The Best RAG Technique Yet? Anthropic’s Contextual Retrieval Explained!",
  "source": "Prompt Engineering",
  "youtubeId": "tmiBae2goJM",
  "searchQuery": "Prompt Engineering The Best RAG Technique Yet Anthropic s Contextual Retrieval Explained",
  "length": "16:14",
  "lang": "en",
  "note": "Contextual retrieval: gắn thêm ngữ cảnh cho mỗi đoạn trước khi cất."
}
```

```video
{
  "title": "Advanced RAG 05 - HyDE - Hypothetical Document Embeddings",
  "source": "Sam Witteveen",
  "youtubeId": "v_BnBEubv58",
  "searchQuery": "Sam Witteveen Advanced RAG 05 - HyDE - Hypothetical Document Embeddings",
  "length": "11:53",
  "lang": "en",
  "note": "HyDE: dùng câu trả lời giả định để đi tìm."
}
```

```video
{
  "title": "Giải thích cơ bản về Vector Database và test thử tốc độ truy vấn - Mì AI",
  "source": "Mì AI",
  "youtubeId": "fLMm57wvBA0",
  "searchQuery": "Mì AI Giải thích cơ bản về Vector Database và test thử tốc độ truy vấn - Mì AI",
  "length": "34:30",
  "lang": "vi",
  "note": "Vector database là gì, đo thử tốc độ truy vấn trên máy thật."
}
```

## Code thực hành

### HNSW từ con số 0

```python title="Hỏi đường qua hàng xóm"
import heapq

import numpy as np

rng = np.random.default_rng(0)


class HNSW:
    def __init__(self, X: np.ndarray, M: int = 8, ef: int = 40) -> None:
        self.X, self.M, self.ef = X, M, ef
        self.so_sanh, self.vao = 0, 0  # số lần đo khoảng cách, cửa vào
        self.tang: list[dict[int, list[int]]] = []  # điểm -> láng giềng
        for i in range(len(X)):
            self.chen(i)

    def kc(self, q: np.ndarray, i: list[int]) -> np.ndarray:
        self.so_sanh += len(i)
        return ((self.X[i] - q) ** 2).sum(axis=1)

    def di(self, q: np.ndarray, vao: int, ef: int, t: int
           ) -> list[tuple[float, int]]:
        """Đi trong tầng t, giữ ef điểm gần q nhất, trả về theo thứ tự."""
        d = float(self.kc(q, [vao])[0])
        tham, cho, tot = {vao}, [(d, vao)], [(-d, vao)]
        while cho:
            d, u = heapq.heappop(cho)  # điểm gần nhất chưa mở
            if len(tot) == ef and d > -tot[0][0]:
                break  # xa hơn cả người tệ nhất trong tay thì dừng
            moi = [v for v in self.tang[t][u] if v not in tham]
            tham.update(moi)
            for dv, v in zip(self.kc(q, moi).tolist(), moi):
                if len(tot) < ef or dv < -tot[0][0]:
                    heapq.heappush(cho, (dv, v))
                    heapq.heappush(tot, (-dv, v))
                    if len(tot) > ef:
                        heapq.heappop(tot)
        return sorted((-d, v) for d, v in tot)

    def chen(self, i: int) -> None:
        cao = int(-np.log(rng.random()) / np.log(self.M))  # công thức (1)
        q, vao, dinh = self.X[i], self.vao, len(self.tang) - 1
        for t in range(dinh, cao, -1):  # các tầng trên: chỉ đi cho gần
            vao = self.di(q, vao, 1, t)[0][1]
        for t in range(min(cao, dinh), -1, -1):  # từ đây xuống: nối dây
            gan, ke = self.di(q, vao, self.ef, t), self.tang[t]
            vao, ke[i] = gan[0][1], [v for _, v in gan[:self.M]]
            for v in ke[i]:
                ke[v].append(i)
                if len(ke[v]) > 2 * self.M:  # đông quá thì bỏ người xa
                    xa = ((self.X[ke[v]] - self.X[v]) ** 2).sum(axis=1)
                    ke[v] = [ke[v][j] for j in xa.argsort()[:2 * self.M]]
        for _ in range(cao - dinh):  # mở tầng mới, điểm này là cửa vào
            self.tang.append({i: []})
            self.vao = i

    def tim(self, q: np.ndarray, k: int, ef: int) -> list[int]:
        vao = self.vao
        for t in range(len(self.tang) - 1, 0, -1):
            vao = self.di(q, vao, 1, t)[0][1]
        return [v for _, v in self.di(q, vao, max(ef, k), 0)[:k]]


def tao(n: int, tam: np.ndarray) -> np.ndarray:
    X = tam[rng.integers(0, len(tam), n)] + 0.9 * rng.normal(size=(n, 24))
    return X / np.linalg.norm(X, axis=1, keepdims=True)


tam = rng.normal(size=(40, 24))
Q = tao(200, tam)
for n in (1000, 4000):
    X = tao(n, tam)
    kho = HNSW(X)
    dung = [set((-X @ q).argsort()[:10].tolist()) for q in Q]
    print(f"kho {n} vector, số điểm mỗi tầng: {[len(t) for t in kho.tang]}")
    for ef in (10, 40, 80):
        kho.so_sanh = 0
        trung = np.mean([len(dung[i] & set(kho.tim(q, 10, ef))) / 10
                         for i, q in enumerate(Q)])
        print(f"   ef={ef:2d}: tìm đủ {trung:.1%}, "
              f"mỗi câu so sánh {kho.so_sanh / len(Q):3.0f} lần")
```

```output
kho 1000 vector, số điểm mỗi tầng: [1000, 124, 18, 2]
   ef=10: tìm đủ 90.1%, mỗi câu so sánh  98 lần
   ef=40: tìm đủ 98.1%, mỗi câu so sánh 214 lần
   ef=80: tìm đủ 99.9%, mỗi câu so sánh 360 lần
kho 4000 vector, số điểm mỗi tầng: [4000, 474, 62, 11, 1]
   ef=10: tìm đủ 83.5%, mỗi câu so sánh 132 lần
   ef=40: tìm đủ 96.2%, mỗi câu so sánh 210 lần
   ef=80: tìm đủ 98.9%, mỗi câu so sánh 304 lần
```

Tính hết thì phải so sánh 1.000 hoặc 4.000 lần cho mỗi câu. Đi theo đồ thị thì chỉ vài trăm. Kho lớn gấp bốn mà số lần so sánh gần như đứng yên, chỉ cần vặn `ef` cao hơn một chút để khỏi sót.

### Nén 32 lần rồi vẫn tìm đúng

```python title="Product quantization"
import numpy as np

rng = np.random.default_rng(0)
n, d, m, K = 6000, 64, 8, 256
nen = rng.normal(size=(12, d))


def tao(n: int) -> np.ndarray:
    X = rng.normal(size=(n, 12)) @ nen + rng.normal(size=(n, d))
    return X / np.linalg.norm(X, axis=1, keepdims=True)


def kmeans(A: np.ndarray, vong: int = 8) -> tuple[np.ndarray, np.ndarray]:
    C = A[rng.choice(len(A), K, replace=False)]
    for lan in range(vong + 1):
        xa = (A**2).sum(1)[:, None] - 2 * A @ C.T + (C**2).sum(1)
        ma = xa.argmin(axis=1)
        if lan < vong:
            tong = np.zeros_like(C)
            np.add.at(tong, ma, A)
            dem = np.bincount(ma, minlength=K)[:, None]
            C = np.where(dem > 0, tong / np.maximum(dem, 1), C)
    return C, ma


X, Q = tao(n), tao(100)
khuc = X.reshape(n, m, d // m)  # cắt mỗi vector thành 8 khúc 8 số
mau, ma = zip(*(kmeans(khuc[:, j]) for j in range(m)))
mau = np.stack(mau)  # khúc mẫu: (8, 256, 8)
ma = np.stack(ma, axis=1).astype(np.uint8)  # mã: (6000, 8), mỗi mã 1 byte
print(f"gốc {X.astype(np.float32).nbytes:,} byte, "
      f"mã {ma.nbytes:,} byte, nhỏ đi {4 * d // m} lần")

bang = np.einsum("qjk,jck->qjc", Q.reshape(-1, m, d // m), mau)
diem = sum(bang[:, j][:, ma[:, j]] for j in range(m))  # công thức (2)
xep = np.argsort(-diem, axis=1)
dung = np.argsort(-Q @ X.T, axis=1)[:, :10]
for lay in (10, 50, 200):
    trung = 0
    for q, ung_vien, that in zip(Q, xep[:, :lay], dung):
        cham_lai = ung_vien[np.argsort(-X[ung_vien] @ q)[:10]]
        trung += len(set(cham_lai) & set(that))
    print(f"lấy {lay:3d} ứng viên rồi chấm lại: tìm đủ {trung / 1000:.1%}")
```

```output
gốc 1,536,000 byte, mã 48,000 byte, nhỏ đi 32 lần
lấy  10 ứng viên rồi chấm lại: tìm đủ 54.8%
lấy  50 ứng viên rồi chấm lại: tìm đủ 93.8%
lấy 200 ứng viên rồi chấm lại: tìm đủ 100.0%
```

Chỉ dựa vào mã thì sót gần một nửa. Lấy dư 50 ứng viên rồi chấm lại bằng vector gốc thì gần như đủ. Vector gốc để trên ổ cứng cũng được, vì mỗi câu hỏi chỉ đọc vài chục cái.

### Từ sổ tay tới vector thật

Khối này cần [Ollama](https://ollama.com) với mô hình `qwen3-embedding:0.6b` (khoảng 640 MB). Mỗi vector có 1.024 số, nhưng mô hình này được dạy theo kiểu "búp bê Nga": lấy 256 số đầu vẫn dùng được. Mình cắt còn 256 rồi làm tròn thành số nguyên một byte để file đủ nhẹ cho trang web.

```python no-run title="Nhúng 61 mục và 60 câu hỏi"
import base64
import json
import urllib.request
from pathlib import Path

import numpy as np


def nhung(van_ban: list[str]) -> np.ndarray:
    """Trả về ma trận (số văn bản, 1024), mỗi hàng dài 1."""
    yeu_cau = urllib.request.Request(
        "http://localhost:11434/v1/embeddings",
        json.dumps({"model": "qwen3-embedding:0.6b",
                    "input": van_ban}).encode(),
        {"Content-Type": "application/json"})
    with urllib.request.urlopen(yeu_cau, timeout=900) as tra_loi:
        kq = json.load(tra_loi)["data"]
    V = np.array([d["embedding"] for d in kq])
    return V / np.linalg.norm(V, axis=1, keepdims=True)


def doc(ten: str) -> list[dict]:
    return json.loads(Path(f"data/{ten}.json").read_text("utf-8"))


so_tay, hoi = doc("so-tay-vong-quay"), doc("cau-hoi-vong-quay")
vi_tri = {m["ma"]: i for i, m in enumerate(so_tay)}
co = [i for i, c in enumerate(hoi) if c["muc"]]  # bỏ câu ngoài sổ


def ti_le(Q: np.ndarray, T: np.ndarray) -> float:
    """Phần câu hỏi có mục gần nhất là một mục đúng."""
    gan = (Q @ T.T).argmax(axis=1)
    return np.mean([gan[i] in [vi_tri[x] for x in hoi[i]["muc"]]
                    for i in co])


# Nhà phát triển mô hình khuyên đặt một lời dặn trước câu hỏi
LOI_DAN = {
    "không dặn gì": "",
    "tự viết": "Tìm mục trong sổ tay cửa hàng xe đạp trả lời được câu hỏi",
    "mặc định": "Given a web search query, retrieve relevant passages that "
                "answer the query"}
V = {"noi_dung": nhung([m["noi_dung"] for m in so_tay]),
     "co_tieu_de": nhung([f"{m['chuong']}. {m['tieu_de']}. {m['noi_dung']}"
                          for m in so_tay])}
for ten, dan in LOI_DAN.items():
    dau = f"Instruct: {dan}\nQuery:" if dan else ""
    V["cau_hoi"] = nhung([dau + c["cau_hoi"] for c in hoi])
    print(f"lời dặn {ten:12s} mục đứng đầu là mục đúng: "
          f"{ti_le(V['cau_hoi'], V['co_tieu_de']):.0%}")

nho, tep = {}, {}  # giữ lời dặn mặc định, cắt còn 256 số, mỗi số 1 byte
for ten, A in V.items():
    A = A[:, :256]
    A = np.round(127 * A / np.abs(A).max(axis=1, keepdims=True))
    tep[ten] = base64.b64encode(A.astype(np.int8).tobytes()).decode()
    nho[ten] = A / np.linalg.norm(A, axis=1, keepdims=True)
Path("so-tay-vecto.json").write_text(json.dumps(tep))
print(f"mặc định, cắt còn 256 byte: "
      f"{ti_le(nho['cau_hoi'], nho['co_tieu_de']):.0%}")
print("file nặng", Path("so-tay-vecto.json").stat().st_size // 1000, "KB")
```

```output
lời dặn không dặn gì mục đứng đầu là mục đúng: 90%
lời dặn tự viết      mục đứng đầu là mục đúng: 75%
lời dặn mặc định     mục đứng đầu là mục đúng: 92%
mặc định, cắt còn 256 byte: 83%
file nặng 62 KB
```

Dòng thứ hai là một bài học đắt giá. Lời dặn mình tự viết nghe rõ ràng hơn hẳn câu chung chung của nhà phát triển, vậy mà kéo kết quả từ 92% xuống 75%. So từng câu thì có 9 câu chỉ lời dặn mặc định tìm đúng, và không có câu nào ngược lại. Mở 9 câu đó ra xem: 8 lần mục bị chọn nhầm có chữ "xe" ngay trong tiêu đề. Ví dụ "Sếp cần chứng từ để công ty thanh toán lại tiền mua xe" bị đưa tới mục "Gửi xe cũ đổi xe mới". Lời dặn cũng là chữ, nên nó góp phần vào vector, và chữ "cửa hàng xe đạp" kéo mọi câu hỏi về cùng một phía.

Dòng cuối là cái giá của việc nén: 1.024 số FP32 nặng 4 KB, ở đây chỉ còn 256 byte, và mục đúng đứng đầu ít hơn 9 điểm phần trăm.

### Từ khóa, theo nghĩa, hay cả hai?

Từ đây bạn chạy được ngay trên trang, vì vector đã tính sẵn trong `so-tay-vecto.json`.

```python title="Đo từng loại câu hỏi"
import base64
import json
import re
from collections import Counter
from pathlib import Path

import numpy as np


def doc(duong: str) -> list[dict] | dict[str, str]:
    return json.loads(Path(duong).read_text(encoding="utf-8"))


so_tay = doc("data/so-tay-vong-quay.json")
hoi = doc("data/cau-hoi-vong-quay.json")
tep = doc("data/so-tay-vecto.json")


def vecto(ten: str) -> np.ndarray:
    A = np.frombuffer(base64.b64decode(tep[ten]), dtype=np.int8)
    A = A.reshape(-1, 256).astype(float)
    return A / np.linalg.norm(A, axis=1, keepdims=True)


def tu(chu: str) -> list[str]:
    return re.findall(r"\w+", chu.lower())


tui = [Counter(tu(f"{m['chuong']} {m['tieu_de']} {m['noi_dung']}"))
       for m in so_tay]
dai = np.array([sum(t.values()) for t in tui])


def bm25(cau: str, k1: float = 1.5, b: float = 0.75) -> np.ndarray:
    diem = np.zeros(len(tui))
    for w in set(tu(cau)):
        f = np.array([t[w] for t in tui])
        co = np.count_nonzero(f)
        idf = np.log(1 + (len(tui) - co + 0.5) / (co + 0.5))
        diem += idf * f * (k1 + 1) / (
            f + k1 * (1 - b + b * dai / dai.mean()))
    return diem


def hang(S: np.ndarray) -> np.ndarray:  # hạng 0 là cao điểm nhất
    return np.argsort(np.argsort(-S, axis=1), axis=1)


diem = {"BM25": np.array([bm25(c["cau_hoi"]) for c in hoi]),
        "nghĩa, chỉ nội dung": vecto("cau_hoi") @ vecto("noi_dung").T,
        "nghĩa, có tiêu đề": vecto("cau_hoi") @ vecto("co_tieu_de").T}
diem["trộn hai cách"] = (1 / (60 + hang(diem["BM25"]))
                         + 1 / (60 + hang(diem["nghĩa, có tiêu đề"])))

ma = [m["ma"] for m in so_tay]
loai = ["thẳng", "nói khác", "mã số", "nhiều mục"]
print(f"{'đủ mục đúng trong 3 mục đầu':28s}", *(f"{x:>9s}" for x in loai),
      "     tất cả")
for ten, S in diem.items():
    H = hang(S)
    trung = {x: [] for x in loai}
    for c, h in zip(hoi, H):
        if c["muc"]:
            xa_nhat = max(h[ma.index(x)] for x in c["muc"])
            trung[c["loai"]].append(xa_nhat < 3)
    ca = np.concatenate(list(trung.values())).mean()
    print(f"{ten:28s}", *(f"{np.mean(v):9.0%}" for v in trung.values()),
          f"{ca:10.0%}")
```

```output
đủ mục đúng trong 3 mục đầu      thẳng  nói khác     mã số nhiều mục      tất cả
BM25                              100%       94%      100%       60%        90%
nghĩa, chỉ nội dung               100%       75%       90%       60%        83%
nghĩa, có tiêu đề                 100%       94%      100%       60%        90%
trộn hai cách                     100%       94%      100%       70%        92%
```

Bốn điều đáng để ý:

- **Gắn tiêu đề là món hời nhất.** Chỉ thêm tên chương và tên mục vào trước đoạn văn, tìm theo nghĩa tăng từ 83% lên 90%.
- **BM25 không hề thua.** Người ta hay nói tìm từ khóa sẽ gãy khi khách diễn đạt khác đi. Trên kho 61 mục này thì không, vì câu hỏi nào cũng dính một hai chữ hiếm như "sông" hay "chứng từ". Kho lớn hơn có thể khác, nên bạn phải đo trên kho của mình.
- **Trộn hai cách** được 92%, chỉ hơn một câu trong 52 câu. Chừng đó chưa đủ để nói là tốt hơn thật, nhưng nó cho thấy trộn ít khi làm hại.
- **Câu cần hai mục là chỗ gãy.** "Mua VQ-E2 gửi về Hà Nội thì tổng cộng trả bao nhiêu tiền?" cần mục giá xe và mục phí giao xe điện. Mục phí giao đứng tận hạng 36, vì câu hỏi không có chữ "giao" cũng chẳng có chữ "xe điện".

### Chấm lại bằng cross-encoder

Lấy 10 mục đầu của cách trộn, rồi để một reranker 0,6 tỉ tham số đọc từng cặp câu hỏi và mục. Reranker này là một LLM nhỏ được dạy để trả lời đúng một chữ, `yes` hoặc `no`. Điểm là chênh lệch giữa hai chữ đó.

```python no-run title="Mười ứng viên, đọc lại từng cặp"
# Chạy tiếp sau khối "Đo từng loại câu hỏi"
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

TEN = "Qwen/Qwen3-Reranker-0.6B"
tok = AutoTokenizer.from_pretrained(TEN, padding_side="left")
mo_hinh = AutoModelForCausalLM.from_pretrained(TEN, dtype=torch.float32)
CO, KHONG = (tok.convert_tokens_to_ids(x) for x in ("yes", "no"))
MAU = """<|im_start|>system
Judge whether the Document meets the requirements based on the Query and \
the Instruct provided. Note that the answer can only be "yes" or "no".\
<|im_end|>
<|im_start|>user
<Instruct>: Given a web search query, retrieve relevant passages that \
answer the query
<Query>: {cau}
<Document>: {muc}<|im_end|>
<|im_start|>assistant
<think>

</think>

"""


@torch.no_grad()
def cham(cau: str, cac_muc: list[int]) -> np.ndarray:
    cap = [MAU.format(cau=cau, muc=f"{so_tay[i]['tieu_de']}. "
                      f"{so_tay[i]['noi_dung']}") for i in cac_muc]
    vao = tok(cap, return_tensors="pt", padding=True)
    logit = mo_hinh(**vao, logits_to_keep=1).logits[:, -1]
    return (logit[:, CO] - logit[:, KHONG]).numpy()


trung = {x: [] for x in loai}
diem_dau = {"có trong sổ": [], "ngoài sổ": []}
for c, S in zip(hoi, diem["trộn hai cách"]):
    ung_vien = np.argsort(-S)[:10]
    d = cham(c["cau_hoi"], ung_vien.tolist())
    nhom = "có trong sổ" if c["muc"] else "ngoài sổ"
    diem_dau[nhom].append(float(d.max()))
    if c["muc"]:
        top = [ma[i] for i in ung_vien[np.argsort(-d)][:3]]
        trung[c["loai"]].append(set(c["muc"]) <= set(top))
print("sau khi chấm lại:", *(f"{x} {np.mean(v):.0%}," for x, v in
                             trung.items()),
      f"tất cả {np.concatenate(list(trung.values())).mean():.0%}")
for nhom, d in diem_dau.items():
    print(f"điểm cao nhất, câu {nhom:12s} giữa {np.median(d):5.1f}, "
          f"thấp nhất {min(d):5.1f}, cao nhất {max(d):5.1f}")
```

```output
sau khi chấm lại: thẳng 100%, nói khác 94%, mã số 100%, nhiều mục 80%, tất cả 94%
điểm cao nhất, câu có trong sổ  giữa   7.0, thấp nhất  -4.8, cao nhất  11.0
điểm cao nhất, câu ngoài sổ     giữa   0.3, thấp nhất  -3.7, cao nhất   8.8
```

Nhóm "nhiều mục" nhích từ 70% lên 80%, cả bộ lên 94%. Đó là thêm đúng một câu, nên bạn hãy coi đây là tín hiệu tốt chứ chưa phải bằng chứng. Cái giá thì rất rõ: mỗi câu hỏi mất thêm vài giây trên CPU của mình, trên GPU thì vài chục mili giây.

Hai dòng cuối trả lời một câu hỏi khác: có thể dùng điểm này để biết **câu nào sổ tay không có** không? Điểm của câu ngoài sổ thấp hơn hẳn, nhưng hai nhóm vẫn chồng lên nhau: có câu ngoài sổ được tới 8,8 điểm. Vì vậy ngưỡng điểm chỉ là lớp chặn đầu tiên. Lớp thứ hai là một LLM được phép nói "sổ tay không có thông tin này".

### Câu hỏi nối tiếp

```python no-run title="Viết lại câu hỏi nối tiếp"
# Chạy tiếp sau khối "Đo từng loại câu hỏi". Cần qwen3:4b-instruct
import urllib.request

DAN = """Khách đang nói chuyện với cửa hàng xe đạp. Viết lại câu cuối của
khách thành một câu hỏi đầy đủ, đọc riêng vẫn hiểu. Giữ nguyên ý, không trả
lời. Chỉ viết đúng một câu hỏi."""
CHUYEN = [  # câu trước, trả lời, câu nối tiếp, mục đúng
    ("Xe đạp thường được trả trong mấy ngày?", "15 ngày kể từ lúc nhận.",
     "Thế còn xe điện thì sao?", "DT-03"),
    ("Thuê xe thành phố một ngày bao nhiêu?", "80 nghìn đồng.",
     "Có phải để lại gì không?", "TX-02"),
    ("Khung xe bảo hành mấy năm?", "5 năm.", "Lốp thì sao?", "BH-02"),
    ("Giá VQ-E2 bao nhiêu?", "22,9 triệu đồng.",
     "Nó chở được bao nhiêu kg?", "KT-04"),
    ("Xe báo E07 là gì?", "Bộ sạc sai điện áp.",
     "Vậy giờ mua cục pin mới giá sao?", "XD-06"),
    ("Tôi muốn sơn lại xe.", "Sơn một màu giá 900 nghìn đồng.",
     "Ở Huế có làm không?", "CH-02")]


def viet_lai(truoc: str, tra_loi: str, cau: str) -> str:
    tin = [{"role": "system", "content": DAN},
           {"role": "user", "content": f"Khách: {truoc}\nCửa hàng: "
            f"{tra_loi}\nKhách: {cau}"}]
    goi = urllib.request.Request(
        "http://localhost:11434/v1/chat/completions",
        json.dumps({"model": "qwen3:4b-instruct", "messages": tin,
                    "temperature": 0, "max_tokens": 80}).encode(),
        {"Content-Type": "application/json"})
    with urllib.request.urlopen(goi, timeout=300) as ra:
        return json.load(ra)["choices"][0]["message"]["content"].strip()


for truoc, tra_loi, cau, dung in CHUYEN:
    moi = viet_lai(truoc, tra_loi, cau)
    h = [int((bm25(x) > bm25(x)[ma.index(dung)]).sum()) + 1
         for x in (cau, moi)]
    print(f"{cau}\n   -> {moi}\n   mục đúng đứng thứ {h[0]} -> {h[1]}")
```

```output
Thế còn xe điện thì sao?
   -> Xe điện thì được trả trong mấy ngày?
   mục đúng đứng thứ 17 -> 3
Có phải để lại gì không?
   -> Có phải mình cần để lại gì khi thuê xe thành phố một ngày không?
   mục đúng đứng thứ 2 -> 1
Lốp thì sao?
   -> Lốp xe bảo hành mấy năm?
   mục đúng đứng thứ 2 -> 2
Nó chở được bao nhiêu kg?
   -> VQ-E2 chở được bao nhiêu kg?
   mục đúng đứng thứ 1 -> 1
Vậy giờ mua cục pin mới giá sao?
   -> Giá cục pin mới bây giờ là bao nhiêu?
   mục đúng đứng thứ 6 -> 12
Ở Huế có làm không?
   -> Ở Huế có làm sơn xe không?
   mục đúng đứng thứ 1 -> 1
```

"Thế còn xe điện thì sao?" nhảy từ hạng 17 lên hạng 3, vì câu mới đã có chữ "trả". Nhưng đừng bỏ qua câu thứ năm: sau khi viết lại, mục đúng **tụt** từ hạng 6 xuống hạng 12. Mô hình viết gọn thành "Giá cục pin mới bây giờ" và đánh rơi chữ "mua", trong khi mục cần tìm tên là "Mua pin thay thế". Vì chuyện này, nhiều hệ thống tìm bằng cả câu gốc lẫn câu viết lại rồi trộn hai danh sách.

### Một kết quả âm

Mình cũng thử để chính mô hình này tách mười câu "nhiều mục" thành hai, ba câu nhỏ rồi tìm riêng từng câu. Lấy ba mục đầu của BM25 thì câu gốc đủ mục đúng 6 trên 10 lần, còn tách ra chỉ được 4 trên 10. Đọc các câu nó tách ra thì hiểu ngay: nó hay chép lại gần nguyên câu cũ, hoặc thêm câu "Tổng cộng phải trả là bao nhiêu?" mà không mục nào trả lời được.

Mẹo nào cũng có lúc không giúp gì, và chỉ có bộ đề mới cho bạn biết. Còn một hướng nữa là để mô hình tự tìm, đọc kết quả, rồi tìm tiếp nếu còn thiếu. [Bài về agent](/lesson/agent-va-cong-cu) thử hướng đó, và kết quả cũng không như mình mong.

## Bẫy thường gặp trong production

### Chỉ nhìn một con số trung bình

"Hệ thống tìm đúng 90%" nghe rất ổn. Tách theo loại câu hỏi mới thấy câu thẳng gần như không sai, còn câu cần gom hai mục thì sai cả đống. Người viết tài liệu thường tự nghĩ ra câu hỏi, và họ dùng đúng những chữ có trong tài liệu, nên bộ đề nghiêng hẳn về loại dễ. Hãy lấy câu hỏi từ khách thật, gắn nhãn loại, và báo cáo từng loại.

### Lời dặn viết theo cảm tính

Bạn vừa thấy ở trên: một câu dặn nghe hợp lý kéo tụt kết quả mà không có lỗi nào hiện ra. Mọi thứ đi kèm câu hỏi (lời dặn, tiền tố `query:`, cách ghép tiêu đề) đều là siêu tham số. Đọc trang giới thiệu của mô hình trước, dùng đúng lời dặn mặc định, rồi mới thử thứ khác và đo.

### Cắt ngang một cái bảng

Cắt tài liệu theo số ký tự thì dòng "VQ-E2 | 130 kg" rơi vào một đoạn, còn tiêu đề cột "Tải trọng tối đa" nằm ở đoạn trước. Mô hình đọc được số mà không biết số gì. Với bảng, hãy giữ nguyên cả bảng, hoặc biến mỗi dòng thành một câu đầy đủ kèm tên cột trước khi cất.

### Hai bản quy định cùng nằm trong kho

Quy định cũ cho trả hàng 30 ngày, bản mới là 15 ngày, cả hai đều còn trong kho và giống nhau tới 95%. Cả hai cùng lên đầu, và mô hình chọn đại một bản. Mỗi đoạn nên mang theo ngày hiệu lực và trạng thái, lọc bỏ bản hết hạn **trước khi** tìm, và khi hai đoạn trái nhau thì yêu cầu mô hình nói rõ là trái nhau.

### Thêm mỗi thứ một chút cho chắc

Viết lại câu hỏi, HyDE, tìm hai kiểu, chấm lại, thêm một vòng tự kiểm tra. Mỗi bước cộng vài trăm mili giây tới vài giây, và khách bỏ đi trước khi thấy câu trả lời. Hãy tháo từng bước ra rồi đo lại (ablation). Bước nào tháo ra mà điểm không giảm thì bỏ luôn.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "ef",
    "prompt": "Vector database dùng HNSW của bạn chỉ tìm đủ 88% hàng xóm thật. Mỗi lần tìm mất 4 ms, trong khi bạn được phép dùng tới 50 ms. Nên làm gì trước?",
    "options": [
      { "text": "Đổi sang mô hình embedding có nhiều chiều hơn", "explanation": "Lỗi ở đây là tìm sót trong đồ thị, vector tốt hơn cũng vẫn bị sót như vậy." },
      { "text": "Tăng `ef` lúc tìm rồi đo lại", "explanation": "Đúng. Đây là núm vặn rẻ nhất: không phải xây lại kho, chỉ đổi thêm vài mili giây lấy độ đầy đủ.", "correct": true },
      { "text": "Bỏ HNSW và so sánh với toàn bộ kho", "explanation": "Tìm đủ 100% nhưng có thể chậm gấp nhiều lần. Bạn còn dư nhiều thời gian để thử `ef` trước." },
      { "text": "Nén vector bằng PQ để máy đọc được nhanh hơn", "explanation": "Nén làm kết quả xấp xỉ thêm một lần nữa, và tốc độ không phải là vấn đề ở đây." }
    ]
  },
  {
    "id": "ca-kho",
    "prompt": "Reranker chính xác hơn embedding. Một bạn đề nghị bỏ embedding, cho reranker chấm cả 200.000 đoạn, mỗi đoạn mất 20 ms. Vấn đề là gì?",
    "options": [
      { "text": "Reranker chỉ làm việc được với tiếng Anh", "explanation": "Có nhiều reranker đa ngôn ngữ, mô hình trong bài đọc được tiếng Việt." },
      { "text": "Điểm của reranker không so sánh được giữa các đoạn", "explanation": "So được chứ, xếp hạng các đoạn cho cùng một câu hỏi chính là việc của nó." },
      { "text": "Mỗi câu hỏi mất hơn một giờ, vì từng cặp phải chạy lại", "explanation": "Đúng. $200.000 \\times 0{,}02 = 4.000$ giây. Vì vậy chặng một phải lọc còn vài chục ứng viên.", "correct": true },
      { "text": "Không có vấn đề gì nếu lưu lại điểm từ trước", "explanation": "Điểm phụ thuộc vào câu hỏi, mà câu hỏi thì chưa biết trước." }
    ]
  },
  {
    "id": "noi-tiep",
    "prompt": "Trợ lý trả lời tốt câu đầu tiên, nhưng cứ tới câu như \"Còn ở Huế thì sao?\" là đưa ra đoạn văn lạc đề. Sửa ở đâu?",
    "options": [
      { "text": "Tăng số đoạn lấy ra từ 3 lên 20", "explanation": "Câu tìm kiếm không nhắc tới chủ đề, thì lấy bao nhiêu đoạn cũng lạc." },
      { "text": "Viết lại câu hỏi dựa vào các lượt trước rồi mới tìm", "explanation": "Đúng. Bộ tìm kiếm không nhớ gì về cuộc trò chuyện, nên câu gửi cho nó phải tự đủ nghĩa.", "correct": true },
      { "text": "Đổi sang LLM lớn hơn để trả lời khéo hơn", "explanation": "LLM lớn hơn vẫn nhận đúng những đoạn lạc đề đó." },
      { "text": "Cắt tài liệu thành đoạn nhỏ hơn", "explanation": "Đoạn nhỏ hay lớn cũng không giúp câu \"Còn ở Huế thì sao?\" có thêm chủ đề." }
    ]
  },
  {
    "id": "nhieu-muc",
    "prompt": "Bảng đo cho thấy câu cần hai mục chỉ được đủ 60%, các loại khác đều trên 95%. Cách sửa nào nhắm đúng chỗ?",
    "options": [
      { "text": "Tìm nhiều lượt, mỗi lượt cho một ý", "explanation": "Đúng hướng. Mỗi ý có mục riêng của nó, còn một vector cho cả câu dễ nghiêng hẳn về một ý. Nhớ đo lại, vì tách ý không khéo thì chẳng được gì, như bạn vừa thấy.", "correct": true },
      { "text": "Đổi độ đo từ cosine sang khoảng cách Euclid", "explanation": "Với vector đã chuẩn hóa thì hai cách cho cùng một thứ tự." },
      { "text": "Dặn mô hình trả lời ngắn gọn hơn", "explanation": "Mục thứ hai chưa tới tay mô hình thì dặn gì cũng vô ích." },
      { "text": "Lấy một mục thay vì ba mục cho đỡ nhiễu", "explanation": "Câu cần hai mục mà chỉ lấy một thì chắc chắn thiếu." }
    ]
  }
]
```

### Bài tập

**Con để tìm, cha để đọc.** Mẹo này nói: cắt thật nhỏ để tìm cho trúng, rồi trả về cả mục lớn. Hãy thử nó trên sổ tay Vòng Quay. Cắt mỗi mục thành từng câu, chấm BM25 cho từng câu, điểm của mục là điểm của câu cao nhất. So với cách chấm cả mục, tách theo loại câu hỏi. Rồi viết hai câu kết luận **trung thực**.

````solution title="Lời giải"
```python title="Chấm theo câu con, trả về mục cha"
import json
import re
from collections import Counter
from pathlib import Path

import numpy as np


def doc(duong: str) -> list[dict]:
    return json.loads(Path(duong).read_text(encoding="utf-8"))


so_tay = doc("data/so-tay-vong-quay.json")
hoi = [c for c in doc("data/cau-hoi-vong-quay.json") if c["muc"]]
ma = [m["ma"] for m in so_tay]


def bm25(kho: list[str], cau: str, k1: float = 1.5, b: float = 0.75
         ) -> np.ndarray:
    tui = [Counter(re.findall(r"\w+", x.lower())) for x in kho]
    dai = np.array([sum(t.values()) for t in tui])
    diem = np.zeros(len(kho))
    for w in set(re.findall(r"\w+", cau.lower())):
        f = np.array([t[w] for t in tui])
        co = np.count_nonzero(f)
        idf = np.log(1 + (len(kho) - co + 0.5) / (co + 0.5))
        diem += idf * f * (k1 + 1) / (
            f + k1 * (1 - b + b * dai / dai.mean()))
    return diem


con, cha = [], []  # câu nhỏ, và số thứ tự của mục chứa nó
for i, m in enumerate(so_tay):
    for cau in re.split(r"(?<=[.!?])\s+", m["noi_dung"]):
        con.append(f"{m['tieu_de']}. {cau}")
        cha.append(i)
cha = np.array(cha)
ca_muc = [f"{m['tieu_de']}. {m['noi_dung']}" for m in so_tay]


def theo_con(cau: str) -> np.ndarray:  # điểm của mục = câu con cao nhất
    d = bm25(con, cau)
    return np.array([d[cha == i].max() for i in range(len(so_tay))])


loai = ["thẳng", "nói khác", "mã số", "nhiều mục"]
print(len(con), "câu con,", len(so_tay), "mục")
CACH = {"cả mục": lambda cau: bm25(ca_muc, cau), "câu con": theo_con}
for ten, cham in CACH.items():
    trung = {x: [] for x in loai}
    for c in hoi:
        top = {ma[i] for i in np.argsort(-cham(c["cau_hoi"]))[:3]}
        trung[c["loai"]].append(set(c["muc"]) <= top)
    tung_loai = [f"{x} {np.mean(v):4.0%} |" for x, v in trung.items()]
    print(f"{ten:8s}", *tung_loai,
          f"tất cả {np.mean(sum(trung.values(), [])):.0%}")
```

```output
243 câu con, 61 mục
cả mục   thẳng 100% | nói khác  94% | mã số 100% | nhiều mục  50% | tất cả 88%
câu con  thẳng 100% | nói khác  88% | mã số 100% | nhiều mục  50% | tất cả 87%
```

Không hơn, còn kém một chút. Mỗi mục trong sổ tay chỉ dài chừng 56 từ, vốn đã nhỏ rồi. Cắt nhỏ nữa thì hai manh mối nằm ở hai câu khác nhau bị tách ra, câu hỏi loại "nói khác" chịu thiệt.

Mẹo này sinh ra cho tài liệu có những mục dài vài trang. Kết luận đúng không phải là "cách này dở", mà là "với kho này, chưa cần". Có bộ đề trong tay thì mười phút là biết, khỏi phải cãi nhau.
````

Luyện thêm có chấm tự động: [cắt tài liệu theo mục](/practice/cat-theo-muc), [tìm theo đồ thị](/practice/tim-theo-do-thi) và [mã hóa PQ](/practice/ma-hoa-pq). Tiếp theo, ta để LLM tự bấm nút: [agent và công cụ](/lesson/agent-va-cong-cu).
