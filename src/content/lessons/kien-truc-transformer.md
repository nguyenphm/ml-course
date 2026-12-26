## Trực giác

Bạn gõ "Hẹn gặp lại bạn vào ngày", bàn phím điện thoại gợi ý ngay "mai". ChatGPT cũng chỉ làm đúng một việc đó: **đoán từ tiếp theo**, viết nó ra, rồi lại đoán từ tiếp theo nữa. Khác nhau ở chỗ nó đoán giỏi tới mức viết được cả bài luận.

Bên trong là một kiến trúc tên **Transformer**. Bạn đã có mảnh ghép khó nhất là [self-attention](/lesson/self-attention). Nhưng attention một mình chỉ giỏi *nghe ngóng*. Nó còn thiếu bốn thứ:

| Còn thiếu | Bổ sung bằng | Đã gặp ở |
|---|---|---|
| Biết từ nào đứng trước, từ nào đứng sau | **Positional encoding** | bài này |
| Suy nghĩ về những gì vừa nghe | **Feed-forward network** | [bài mạng nơ-ron](/lesson/mang-neural-va-backpropagation) |
| Đường đi thẳng cho gradient | **Residual connection** | [bài CNN](/lesson/mang-tich-chap-cnn) |
| Giữ các con số ở mức vừa phải | **Layer normalization** | [bài huấn luyện mạng sâu](/lesson/huan-luyen-mang-sau) |

Hãy hình dung một nhóm làm báo cáo. Vòng một, mọi người **trao đổi**: ai cần gì thì hỏi người khác. Đó là attention. Vòng hai, ai về bàn nấy, **tự suy nghĩ** về những gì vừa nghe. Đó là feed-forward. Ghi chú cũ không bị xóa mà chỉ viết thêm vào. Đó là residual. Lặp lại hai vòng này 12 lần, hay 80 lần, bạn có một Transformer.

Cuối bài, bạn sẽ huấn luyện một GPT tí hon biết làm phép cộng.

```video
{
  "title": "Bàn về Attention is all you need trong kiến trúc Transformer - Mì AI",
  "source": "Mì AI",
  "youtubeId": "0COUd0-S37Q",
  "searchQuery": "Mì AI Bàn về Attention is all you need trong kiến trúc Transformer - Mì AI",
  "length": "6:53",
  "lang": "vi",
  "note": "Khởi động 7 phút: bài báo khai sinh ra Transformer nói gì."
}
```

## Nền tảng toán học

### Bài toán: đoán từ kế tiếp

Xác suất của cả câu bằng tích xác suất của từng từ khi đã biết các từ trước nó, đúng quy tắc nhân ở [bài xác suất](/lesson/xac-suat-va-bayes):

$$
P(w_1, \dots, w_T) = \prod_{t=1}^{T} P(w_t \mid w_1, \dots, w_{t-1})
\tag{1}
$$

Lấy âm log rồi chia trung bình, ta có loss. Đây chính là cross-entropy quen thuộc, chỉ là số lớp bằng số từ trong từ điển:

$$
\mathcal{L} = -\frac{1}{T} \sum_{t=1}^{T} \log P(w_t \mid w_1, \dots, w_{t-1})
\tag{2}
$$

- $w_t$: số thứ tự của từ thứ $t$ trong từ điển có $V$ từ. $T$: độ dài câu. $\mathcal{L}$: một con số.

Điều tuyệt vời là không cần ai gán nhãn. Đáp án chính là văn bản đó, dịch đi một từ. Cả Internet trở thành bài tập có sẵn lời giải.

### Cho mỗi vị trí một dấu riêng

Attention không biết thứ tự, nên ta phải báo cho nó. Cách đơn giản nhất: cộng thêm vào vector của từ một vector riêng cho vị trí đó.

$$
\mathbf{x}_t = \mathbf{E}[w_t] + \mathbf{p}_t
\tag{3}
$$

- $\mathbf{E}$: $(V \times d)$, bảng embedding. $\mathbf{x}_t, \mathbf{p}_t$: $(d)$.

Lấy $\mathbf{p}_t$ ở đâu ra? Có ba cách phổ biến.

**Cách 1: học luôn.** Làm một bảng, mỗi vị trí một hàng, để mô hình tự học. GPT-2 và BERT dùng cách này. Nhược điểm: học tới vị trí 1.024 thì vị trí 1.025 không có hàng nào.

**Cách 2: sin và cos.** Bài báo gốc năm 2017 dùng công thức có sẵn, không cần học:

$$
p_{t, 2m} = \sin(t\,\omega_m),
\quad
p_{t, 2m+1} = \cos(t\,\omega_m),
\quad
\omega_m = 10000^{-2m/d}
\tag{4}
$$

- $m = 0, \dots, d/2 - 1$: số thứ tự của cặp chiều. $\omega_m$ (đọc "ô-mê-ga"): tốc độ quay của cặp đó.

Trông lạ, nhưng nó chỉ là một chiếc **đồng hồ nhiều kim**. Kim giây quay nhanh, phân biệt hai vị trí sát nhau. Kim giờ quay chậm, phân biệt đầu và cuối văn bản. Nhìn tất cả các kim là biết đang ở vị trí nào.

**Cách 3: RoPE** (rotary position embedding), cách mà phần lớn LLM mã nguồn mở hiện nay dùng. Thay vì cộng thêm, ta **xoay** query và key một góc tỉ lệ với vị trí. Mỗi cặp chiều xoay như một kim đồng hồ:

$$
\mathbf{R}(t\,\omega_m) =
\begin{bmatrix}
\cos t\omega_m & -\sin t\omega_m \\
\sin t\omega_m & \cos t\omega_m
\end{bmatrix},
\quad
\tilde{\mathbf{q}}_t = \mathbf{R}_t \mathbf{q}_t,
\quad
\tilde{\mathbf{k}}_s = \mathbf{R}_s \mathbf{k}_s
\tag{5}
$$

- $\mathbf{R}(\cdot)$: $(2 \times 2)$, ma trận xoay ở [bài biến đổi tuyến tính](/lesson/bien-doi-tuyen-tinh-va-eigenvector). $\mathbf{R}_t$: $(d_k \times d_k)$, ghép từ $d_k/2$ khối xoay trên đường chéo.
- $\mathbf{q}_t, \mathbf{k}_s$ và bản đã xoay $\tilde{\mathbf{q}}_t, \tilde{\mathbf{k}}_s$: $(d_k)$.

Vì sao xoay lại hay? Hai kim đồng hồ cùng quay thêm 90 độ thì góc *giữa* chúng không đổi. Viết bằng ma trận, xoay ngược $t$ rồi xoay xuôi $s$ cũng là xoay $s - t$:

$$
\tilde{\mathbf{q}}_t^\top \tilde{\mathbf{k}}_s
= \mathbf{q}_t^\top \mathbf{R}_t^\top \mathbf{R}_s \mathbf{k}_s
= \mathbf{q}_t^\top \mathbf{R}_{s-t} \mathbf{k}_s
\tag{6}
$$

- Cả ba vế là một con số.

Điểm chỉ phụ thuộc **khoảng cách** giữa hai từ. "Hẹn gặp lại" được hiểu như nhau dù nằm ở đầu hay giữa văn bản.

### Feed-forward: ai về bàn nấy

$$
\operatorname{FFN}(\mathbf{x}) = \mathbf{W}_2 \, \phi(\mathbf{W}_1 \mathbf{x} + \mathbf{b}_1) + \mathbf{b}_2
\tag{7}
$$

- $\mathbf{x}$: $(d)$. $\mathbf{W}_1$: $(d_{\mathrm{ff}} \times d)$, $\mathbf{W}_2$: $(d \times d_{\mathrm{ff}})$, $\mathbf{b}_1$: $(d_{\mathrm{ff}})$, $\mathbf{b}_2$: $(d)$. Thường $d_{\mathrm{ff}} = 4d$.
- $\phi$ (đọc "phi"): hàm kích hoạt. GPT-2 dùng **GELU**, một bản ReLU được bo tròn góc.

Đây đúng là MLP hai lớp ở [bài mạng nơ-ron](/lesson/mang-neural-va-backpropagation), áp dụng cho **từng từ riêng lẻ** với cùng một bộ trọng số. Attention trộn thông tin *giữa các từ*. Feed-forward xử lý thông tin *trong một từ*. Phần này chiếm khoảng hai phần ba số tham số của mỗi khối.

### Ghép lại thành một khối

$$
\begin{aligned}
\mathbf{H} &= \mathbf{X} + \operatorname{MHA}(\operatorname{LN}(\mathbf{X})) \\
\mathbf{X}' &= \mathbf{H} + \operatorname{FFN}(\operatorname{LN}(\mathbf{H}))
\end{aligned}
\tag{8}
$$

- $\mathbf{X}, \mathbf{H}, \mathbf{X}'$: $(T \times d)$. $\operatorname{LN}$ là layer norm, $\operatorname{MHA}$ là multi-head attention.

Đọc thành lời: "chuẩn hóa, trao đổi, cộng vào ghi chú; chuẩn hóa, suy nghĩ, cộng vào ghi chú". Đầu vào và đầu ra cùng shape nên xếp chồng bao nhiêu khối cũng được. Kiểu chuẩn hóa *trước* mỗi nhánh gọi là **pre-norm**. Bài báo gốc chuẩn hóa *sau* phép cộng (post-norm), khó huấn luyện hơn khi mạng sâu.

Sau $L$ khối, ta so vector của mỗi từ với toàn bộ bảng embedding để chấm điểm cho từ kế tiếp:

$$
\mathbf{Y} = \operatorname{LN}(\mathbf{X}^{(L)})\, \mathbf{E}^\top
\tag{9}
$$

- $\mathbf{Y}$: $(T \times V)$. Hàng $t$ là điểm của mọi từ trong từ điển, cho vị trí $t + 1$.

Dùng lại chính bảng $\mathbf{E}$ ở đầu ra gọi là **weight tying**. Với GPT-2 bản nhỏ, mẹo này tiết kiệm 38,6 triệu tham số: từ 163 triệu xuống còn 124 triệu, bớt gần một phần tư.

### Nhẩm số tham số

Attention có $4d^2$, feed-forward có $8d^2$. Bỏ qua các phần lẻ:

$$
N \approx 12 L d^2 + V d
\tag{10}
$$

- $N$: số tham số. $L$: số khối. $d$: độ dài vector mỗi từ. $V$: số từ trong từ điển.

GPT-2 bản nhỏ: $12 \times 12 \times 768^2 + 50257 \times 768 \approx 124$ triệu. Đúng con số người ta công bố.

### Ba họ Transformer

| | Chỉ đọc (encoder) | Chỉ viết (decoder) | Đọc rồi viết (encoder-decoder) |
|---|---|---|---|
| Ví dụ | BERT | GPT, Llama | T5, Transformer gốc |
| Được nhìn | Cả hai phía | Chỉ phía trước | Phần đọc nhìn hai phía, phần viết chỉ nhìn phía trước |
| Học bằng cách | Điền từ bị che | Đoán từ kế tiếp | Viết câu đích từ câu nguồn |
| Hợp với | Phân loại, tìm tên riêng, tạo embedding | Viết, trò chuyện | Dịch, tóm tắt |

Nếu chỉ cần phân loại email, một encoder vài trăm triệu tham số thường rẻ và nhanh hơn nhiều so với gọi một LLM.

Các LLM hiện nay vẫn giữ nguyên khung (8), chỉ thay vài linh kiện: RoPE thay bảng vị trí, **RMSNorm** (layer norm bỏ bước trừ trung bình), **SwiGLU** (feed-forward có thêm một cổng nhân), và **grouped-query attention** (nhiều đầu dùng chung key và value để đỡ tốn bộ nhớ lúc viết).

## Trực quan hóa và video

![Trái: sơ đồ một khối Transformer kiểu pre-norm, đường chính đi thẳng từ dưới lên, hai nhánh attention và feed-forward đều qua layer norm rồi cộng trở lại. Phải: bản đồ nhiệt của positional encoding sin và cos, các chiều đầu dao động nhanh theo vị trí, các chiều sau gần như không đổi.](/images/khoi-transformer-va-vi-tri.svg)

**Tự thử:**

1. Ở hình trái, đi từ đầu vào lên đầu ra mà không vào nhánh nào. Bạn chỉ gặp phép toán gì? Đó là lý do gradient tới được lớp đầu.
2. Ở hình phải, so hai hàng sát nhau rồi hai hàng cách xa nhau. Những cột nào ("kim" nào) giúp phân biệt mỗi trường hợp?
3. Mở lại [mô phỏng Self-attention](/playground?id=self-attention) và bật causal mask. Phần nào của bảng luôn trống? Đó mới là *một* đầu trong *một* lớp. GPT-2 bản nhỏ có 12 lớp, mỗi lớp 12 đầu, vậy có bao nhiêu bảng như thế cho mỗi câu?

````solution title="Đáp án phần Tự thử"
**Câu 1.** Chỉ gặp phép cộng. Đạo hàm của phép cộng bằng 1, nên gradient đi ngược theo đường chính mà không bị nhân với ma trận nào.

**Câu 2.** Hai hàng sát nhau khác nhau ở các cột bên trái, tức là những "kim" quay nhanh. Các cột bên phải gần như y hệt nhau. Hai hàng cách xa nhau thì kim nhanh đã quay nhiều vòng nên khó nói, phải nhìn các cột ở giữa, những kim quay chậm hơn. Cột ngoài cùng bên phải gần như đứng yên trong 64 vị trí của hình, và chỉ có ích với văn bản dài hàng nghìn từ.

**Câu 3.** Nửa trên đường chéo luôn trống, vì không từ nào được nhìn các từ phía sau. Có $12 \times 12 = 144$ bảng.
````

```video
{
  "title": "Tất cả những gì bạn cần biết về Transformer trong 35 phút",
  "source": "Việt Nguyễn AI",
  "youtubeId": "Gc0HXCWT0IA",
  "searchQuery": "Việt Nguyễn AI Tất cả những gì bạn cần biết về Transformer trong 35 phút",
  "length": "38:34",
  "lang": "vi",
  "note": "Trọn vẹn kiến trúc Transformer bằng tiếng Việt."
}
```

```video
{
  "title": "Mì Transformer - tìm hiểu transformer theo cách dễ hiểu, dễ nhớ - Mì AI",
  "source": "Mì AI",
  "youtubeId": "DVouDUMNFDY",
  "searchQuery": "Mì AI Mì Transformer - tìm hiểu transformer theo cách dễ hiểu, dễ nhớ - Mì AI",
  "length": "1:12:09",
  "lang": "vi",
  "note": "Đi chậm hơn, từng khối một, hợp để xem lần hai."
}
```

```video
{
  "title": "Transformers, the tech behind LLMs | Deep Learning Chapter 5",
  "source": "3Blue1Brown",
  "youtubeId": "wjZofJX0v4M",
  "searchQuery": "3Blue1Brown Transformers, the tech behind LLMs Deep Learning Chapter 5",
  "length": "27:14",
  "lang": "en",
  "note": "Nhìn toàn cảnh một GPT bằng hình động."
}
```

```video
{
  "title": "Let's build GPT: from scratch, in code, spelled out.",
  "source": "Andrej Karpathy",
  "youtubeId": "kCc8FmEb1nY",
  "searchQuery": "Andrej Karpathy Let's build GPT: from scratch, in code, spelled out.",
  "length": "1:56:20",
  "lang": "en",
  "note": "Viết GPT từ dòng code đầu tiên. Dài, nhưng xem xong là hiểu tới tận gốc."
}
```

## Code thực hành

### RoPE: chỉ khoảng cách là quan trọng

```python title="Công thức (5) và (6)"
import numpy as np


def rope(x: np.ndarray, positions: np.ndarray) -> np.ndarray:
    """x: (T, d_k) với d_k chẵn, positions: (T,). Xoay từng cặp chiều."""
    d_k = x.shape[1]
    omega = 10000.0 ** (-np.arange(0, d_k, 2) / d_k)  # (d_k / 2,)
    angle = positions[:, None] * omega  # shape: (T, d_k / 2)
    cos, sin = np.cos(angle), np.sin(angle)
    even, odd = x[:, 0::2], x[:, 1::2]  # hai thành phần của mỗi cặp
    out = np.empty_like(x)
    out[:, 0::2] = cos * even - sin * odd
    out[:, 1::2] = sin * even + cos * odd
    return out


rng = np.random.default_rng(0)
q, k = rng.normal(size=(2, 1, 8))  # một query và một key


def score(t: int, s: int) -> float:
    """Điểm khi query ở vị trí t và key ở vị trí s."""
    return float((rope(q, np.array([t])) @ rope(k, np.array([s])).T)[0, 0])


print("không xoay:          ", round(float((q @ k.T)[0, 0]), 4))
for t, s in ((5, 2), (105, 102), (905, 902), (5, 4)):
    print(f"t={t:3d}, s={s:3d}, cách {t - s}:  {score(t, s):.4f}")
turned = rope(q, np.array([77]))
print("độ dài không đổi:", np.isclose(np.linalg.norm(turned),
                                      np.linalg.norm(q)))
```

```output
không xoay:           -1.468
t=  5, s=  2, cách 3:  -1.5865
t=105, s=102, cách 3:  -1.5865
t=905, s=902, cách 3:  -1.5865
t=  5, s=  4, cách 1:  -1.6954
độ dài không đổi: True
```

Ba cặp từ cùng cách nhau 3 vị trí có điểm y hệt, dù nằm ở đầu hay ở cuối văn bản.

### Một GPT bằng NumPy thuần

Toàn bộ đường đi từ số thứ tự của từ tới điểm số. Trọng số còn ngẫu nhiên, vì ta đang kiểm tra *cấu trúc*, chưa huấn luyện gì:

```python title="Lượt xuôi của GPT và đếm tham số GPT-2"
import numpy as np

Params = dict[str, np.ndarray]


def layer_norm(x: np.ndarray, g: np.ndarray, b: np.ndarray) -> np.ndarray:
    mean, var = x.mean(-1, keepdims=True), x.var(-1, keepdims=True)
    return g * (x - mean) / np.sqrt(var + 1e-5) + b


def softmax(s: np.ndarray) -> np.ndarray:
    e = np.exp(s - s.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


def attention(x: np.ndarray, p: Params, h: int) -> np.ndarray:
    T, d = x.shape
    qkv = x @ p["W_qkv"] + p["b_qkv"]  # (T, 3d)
    q, k, v = (m.reshape(T, h, d // h).transpose(1, 0, 2)
               for m in np.split(qkv, 3, axis=-1))  # (h, T, d/h)
    s = q @ k.transpose(0, 2, 1) / np.sqrt(d // h)
    s = np.where(np.triu(np.ones((T, T), dtype=bool), 1), -np.inf, s)
    z = (softmax(s) @ v).transpose(1, 0, 2).reshape(T, d)
    return z @ p["W_o"] + p["b_o"]


def ffn(x: np.ndarray, p: Params) -> np.ndarray:
    a = x @ p["W_1"] + p["b_1"]  # (T, 4d)
    a = 0.5 * a * (1 + np.tanh(np.sqrt(2 / np.pi)  # GELU xấp xỉ
                               * (a + 0.044715 * a**3)))
    return a @ p["W_2"] + p["b_2"]


def make_block(d: int, rng: np.random.Generator) -> Params:
    shapes = {"W_qkv": (d, 3 * d), "b_qkv": (3 * d,), "W_o": (d, d),
              "b_o": (d,), "W_1": (d, 4 * d), "b_1": (4 * d,),
              "W_2": (4 * d, d), "b_2": (d,)}
    p = {name: rng.normal(0, 0.02, s) * name.startswith("W")
         for name, s in shapes.items()}  # bias khởi tạo bằng 0
    return p | {"g1": np.ones(d), "s1": np.zeros(d),
                "g2": np.ones(d), "s2": np.zeros(d)}


def gpt(ids: np.ndarray, E: np.ndarray, P: np.ndarray,
        blocks: list[Params], h: int) -> np.ndarray:
    """ids: (T,). Trả về logit (T, V)."""
    x = E[ids] + P[: len(ids)]  # công thức (3)
    for p in blocks:  # công thức (8), kiểu pre-norm
        x = x + attention(layer_norm(x, p["g1"], p["s1"]), p, h)
        x = x + ffn(layer_norm(x, p["g2"], p["s2"]), p)
    d = x.shape[1]
    return layer_norm(x, np.ones(d), np.zeros(d)) @ E.T  # (9)


rng = np.random.default_rng(0)
V, T, d, h, L = 50, 10, 32, 4, 3
E, P = rng.normal(0, 0.02, (V, d)), rng.normal(0, 0.02, (T, d))
blocks = [make_block(d, rng) for _ in range(L)]
ids = rng.integers(0, V, T)
logits = gpt(ids, E, P, blocks, h)
prob = softmax(logits)
loss = -np.log(prob[np.arange(T - 1), ids[1:]]).mean()  # dịch 1 vị trí
print("logit:", logits.shape)
print(f"loss ban đầu {loss:.2f}, đoán đều log(50) = {np.log(V):.2f}")

other = ids.copy()
other[6] = (other[6] + 1) % V  # sửa token 6
moved = np.abs(gpt(other, E, P, blocks, h) - logits).max(axis=1) > 1e-12
print("vị trí bị đổi:", np.flatnonzero(moved))


def count(V: int, T_max: int, d: int, L: int) -> int:
    block = sum(w.size for w in make_block(d, np.random.default_rng(0))
                .values())
    return V * d + T_max * d + L * block + 2 * d  # 2d: layer norm cuối


exact, rough = count(50257, 1024, 768, 12), 12 * 12 * 768**2 + 50257 * 768
print(f"GPT-2 nhỏ: {exact:,} tham số, nhẩm theo (10): {rough:,}")
```

```output
logit: (10, 50)
loss ban đầu 3.87, đoán đều log(50) = 3.91
vị trí bị đổi: [6 7 8 9]
GPT-2 nhỏ: 124,439,808 tham số, nhẩm theo (10): 123,532,032
```

Hai phép thử này nên làm với mọi mô hình mới:

- Loss ban đầu phải gần $\log V$, vì chưa học thì chỉ biết đoán đều. Cao hơn nhiều là khởi tạo quá lớn. Thấp hơn hẳn là đáp án bị rò rỉ.
- Sửa từ số 6 thì chỉ được đổi đầu ra từ vị trí 6 trở đi.

### Đối chiếu một khối với PyTorch

```python no-run title="Khối NumPy khớp với nn.TransformerEncoderLayer"
import math

import numpy as np
import torch
from torch import nn


def softmax(s: np.ndarray) -> np.ndarray:
    e = np.exp(s - s.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


def norm(x: np.ndarray, p: dict[str, np.ndarray], name: str) -> np.ndarray:
    x = (x - x.mean(-1, keepdims=True)) / np.sqrt(
        x.var(-1, keepdims=True) + 1e-5)
    return x * p[name + ".weight"] + p[name + ".bias"]


gelu = np.vectorize(lambda z: 0.5 * z * (1 + math.erf(z / math.sqrt(2))))


def block(x: np.ndarray, p: dict[str, np.ndarray], h: int) -> np.ndarray:
    """x: (T, d). Trọng số PyTorch có shape (ra, vào) nên cần .T."""
    T, d = x.shape
    qkv = (norm(x, p, "norm1") @ p["self_attn.in_proj_weight"].T
           + p["self_attn.in_proj_bias"])
    q, k, v = (m.reshape(T, h, -1).transpose(1, 0, 2)
               for m in np.split(qkv, 3, axis=-1))
    s = q @ k.transpose(0, 2, 1) / np.sqrt(d // h)
    s[:, np.triu(np.ones((T, T), dtype=bool), 1)] = -np.inf
    z = (softmax(s) @ v).transpose(1, 0, 2).reshape(T, d)
    x = x + z @ p["self_attn.out_proj.weight"].T + p[
        "self_attn.out_proj.bias"]
    a = gelu(norm(x, p, "norm2") @ p["linear1.weight"].T
             + p["linear1.bias"])
    return x + a @ p["linear2.weight"].T + p["linear2.bias"]


torch.manual_seed(0)
T, d, h = 7, 32, 4
layer = nn.TransformerEncoderLayer(
    d, h, dim_feedforward=4 * d, dropout=0.0, activation="gelu",
    batch_first=True, norm_first=True).double()  # norm_first: pre-norm
x = torch.randn(1, T, d, dtype=torch.float64)
mask = torch.triu(torch.ones(T, T, dtype=torch.bool), 1)
expected = layer(x, src_mask=mask)[0].detach().numpy()
params = {name: w.numpy() for name, w in layer.state_dict().items()}
print("khớp:", np.allclose(block(x[0].numpy(), params, h), expected))
```

```output
khớp: True
```

Tên lớp là "encoder", nhưng thêm causal mask vào thì nó chính là khối của GPT. Khác biệt lớn nhất về kiến trúc giữa BERT và GPT là cái mask.

### Huấn luyện một GPT tí hon biết cộng

Bài toán: đọc `27+58=`, viết ra tổng. Mỗi ký tự là một token, từ điển có đúng 12 token. Đáp án viết **ngược** từ hàng đơn vị (`580` nghĩa là 085), để mô hình cộng có nhớ từ phải sang trái như bạn làm trên giấy.

Có 10.000 cặp số. Mô hình học 8.000 cặp, rồi thi trên 2.000 cặp chưa từng thấy. Ta cũng thử tháo bớt từng linh kiện xem nó quan trọng tới đâu. Tổng cộng ba lần huấn luyện, mất vài phút nếu chạy bằng CPU. `OneCycleLR` trong code là lịch learning rate có sẵn của PyTorch: tăng dần trong 30% số bước đầu rồi giảm về gần 0, cùng ý với warmup và cosine ở [bài huấn luyện mạng sâu](/lesson/huan-luyen-mang-sau):

```python no-run title="Mini GPT: huấn luyện, sinh chuỗi và bỏ bớt thành phần"
import torch
import torch.nn.functional as F
from torch import nn


class Block(nn.Module):
    def __init__(self, d: int, h: int, residual: bool) -> None:
        super().__init__()
        self.h, self.keep = h, float(residual)
        self.ln1, self.ln2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.qkv, self.out = nn.Linear(d, 3 * d), nn.Linear(d, d)
        self.ffn = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(),
                                 nn.Linear(4 * d, d))

    def forward(self, x: torch.Tensor) -> torch.Tensor:  # (B, T, d)
        B, T, d = x.shape
        q, k, v = (m.view(B, T, self.h, -1).transpose(1, 2)
                   for m in self.qkv(self.ln1(x)).chunk(3, dim=-1))
        z = F.scaled_dot_product_attention(q, k, v, is_causal=True)
        z = self.out(z.transpose(1, 2).reshape(B, T, d))  # nối các head
        x = self.keep * x + z
        return self.keep * x + self.ffn(self.ln2(x))


class GPT(nn.Module):
    def __init__(self, V: int, T: int, d: int = 64, h: int = 4, L: int = 2,
                 position: bool = True, residual: bool = True) -> None:
        super().__init__()
        self.token, self.position = nn.Embedding(V, d), nn.Embedding(T, d)
        self.scale = float(position)
        self.blocks = nn.Sequential(*(Block(d, h, residual)
                                      for _ in range(L)))
        self.ln = nn.LayerNorm(d)
        self.head = nn.Linear(d, V, bias=False)
        for module in self.modules():
            if isinstance(module, (nn.Linear, nn.Embedding)):
                nn.init.normal_(module.weight, 0, 0.02)
        self.head.weight = self.token.weight  # weight tying

    def forward(self, ids: torch.Tensor) -> torch.Tensor:  # (B, T)
        where = self.position.weight[: ids.shape[1]]
        x = self.token(ids) + self.scale * where
        return self.head(self.ln(self.blocks(x)))  # (B, T, V)


def generate(model: GPT, ids: torch.Tensor, steps: int) -> torch.Tensor:
    """Sinh tham lam: mỗi bước nối thêm token có logit lớn nhất."""
    for _ in range(steps):
        last = model(ids)[:, -1]  # chỉ cần logit ở vị trí cuối
        ids = torch.cat([ids, last.argmax(-1, keepdim=True)], dim=1)
    return ids


torch.manual_seed(0)
pair = torch.cartesian_prod(torch.arange(100), torch.arange(100))
a, b = pair[torch.randperm(10_000)].T
c, plus, equal = a + b, torch.full_like(a, 10), torch.full_like(a, 11)
data = torch.stack([a // 10, a % 10, plus, b // 10, b % 10, equal,
                    c % 10, c // 10 % 10, c // 100], dim=1)  # (10000, 9)
train, test = data[:8000], data[8000:]

settings = {"đầy đủ": {}, "bỏ vị trí": {"position": False},
            "bỏ residual": {"residual": False, "L": 4}}  # 4 lớp
for name, setting in settings.items():
    torch.manual_seed(0)
    model = GPT(V=12, T=9, **setting)
    optimizer = torch.optim.AdamW(model.parameters(), lr=3e-3)
    schedule = torch.optim.lr_scheduler.OneCycleLR(optimizer, 3e-3,
                                                   total_steps=1000)
    for _ in range(1000):
        batch = train[torch.randint(0, 8000, (256,))]
        logits = model(batch[:, :-1])  # đầu vào: bỏ token cuối
        # Đích dịch 1 vị trí. Chỉ tính loss trên 3 chữ số của đáp án
        loss = F.cross_entropy(logits[:, 5:].flatten(0, 1),
                               batch[:, 6:].flatten())
        optimizer.zero_grad()
        loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        optimizer.step()
        schedule.step()
    with torch.no_grad():
        output = generate(model, test[:, :6], 3)
    right = (output == test).all(dim=1).float().mean().item()
    print(f"{name:12s} loss {loss.item():.3f}, đúng cả tổng {right:.1%}")
    if not setting:
        for row in output[:3].tolist():
            text = "".join("0123456789+="[i] for i in row)
            print("   ", text[:6], text[:5:-1])  # đảo lại cho dễ đọc
```

```output
đầy đủ       loss 0.001, đúng cả tổng 100.0%
    80+52= 132
    03+66= 069
    90+79= 169
bỏ vị trí    loss 0.322, đúng cả tổng 82.9%
bỏ residual  loss 2.110, đúng cả tổng 0.9%
```

Bản đầy đủ cộng đúng mọi cặp số chưa từng thấy. Nó học được **quy tắc**, chứ không học thuộc lòng.

**Bỏ residual** thì hỏng hẳn. Dòng cuối dùng 4 lớp, vì residual chỉ thật sự cần khi mạng sâu. Mình thử 5 lần khởi tạo khác nhau: không có residual thì lần nào cũng đúng dưới 1%, có residual thì 4 trong 5 lần đúng từ 99,9% trở lên. Với mạng 2 lớp, bỏ residual vẫn thường học được.

**Bỏ vị trí** mới bất ngờ: vẫn đúng 83%. Con số này rất dao động: 5 lần khởi tạo cho từ 25% tới 83%. Giữ nguyên khởi tạo mà đổi phiên bản PyTorch hay số luồng CPU cũng ra số khác, mình từng gặp cả 38% lẫn 90%. Lý do là ở 1.000 bước mô hình đang học dở. Cho học 2.000 bước thì cả 5 lần đều đạt 100%.

Không có vị trí mà sao vẫn học được? Vì **causal mask để lộ vị trí**. Từ đầu tiên chỉ nhìn thấy 1 từ, từ thứ năm nhìn thấy 5 từ, nên mô hình tự suy ra thứ tự. Câu "attention không biết thứ tự" chỉ đúng hẳn khi không có mask, như ở BERT.

## Bẫy thường gặp trong production

### Dịch nhãn hai lần, hoặc quên dịch

Điểm ở vị trí $t$ là để đoán từ $t + 1$, nên nhãn phải dịch đi một từ. Một số thư viện, như Hugging Face Transformers, **tự dịch** khi bạn truyền `labels`. Nếu dữ liệu của bạn cũng đã dịch sẵn, mô hình sẽ học đoán từ cách *hai* vị trí: loss vẫn giảm, chỉ là viết dở một cách khó hiểu. Còn nếu không ai dịch, mô hình chỉ việc chép lại đầu vào và loss rơi nhanh về 0. Trước khi huấn luyện, hãy in một cặp đầu vào và nhãn ra dưới dạng chữ rồi đọc bằng mắt.

### Sai vị trí khi dùng KV cache

Khi viết từng từ, ta lưu lại key và value của các từ cũ để khỏi tính lại, gọi là **KV cache**. Mỗi bước chỉ đưa vào *một* từ mới, và rất dễ gán nhầm cho nó vị trí 0. Kết quả: vài từ đầu đọc còn ổn, sau đó rối dần. Phép thử: kết quả có cache phải trùng với kết quả chạy lại cả câu. Bài tập cuối bài làm đúng việc này.

### Vượt quá độ dài đã học

Bảng vị trí học được sẽ báo lỗi ngay khi vượt quá. RoPE thì không: vị trí nào nó cũng xoay được, nên mô hình vẫn chạy, chỉ là chất lượng tụt mạnh ở vùng chưa từng gặp. Lỗi này hay xuất hiện khi khách dán một tài liệu dài hơn mọi thứ bạn từng thử. Hãy chặn độ dài ở API, và đo chất lượng theo từng khoảng độ dài.

### Quên `eval()` khi viết

Dropout còn bật thì mỗi từ được viết bởi một mạng khác nhau. Cùng một câu hỏi cho kết quả khác nhau, kể cả khi luôn chọn từ có điểm cao nhất. Gọi `model.eval()` và bọc trong `torch.inference_mode()` trước khi viết.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "loss-ban-dau",
    "prompt": "Một GPT mới khởi tạo có từ điển 32.000 token. Chưa cập nhật bước nào mà loss đã là 0,9. Kết luận nào hợp lý nhất?",
    "options": [
      { "text": "Khởi tạo rất tốt, cứ huấn luyện tiếp thì sẽ hội tụ nhanh", "explanation": "Chưa học gì thì không thể giỏi hơn đoán đều. Khởi tạo tốt cho loss gần $\\log 32000 \\approx 10{,}4$." },
      { "text": "Đáp án bị rò rỉ, vì đoán đều phải cho loss khoảng 10,4", "explanation": "Đúng. Thường là do nhãn chưa được dịch: mô hình mới khởi tạo có xu hướng lặp lại từ đầu vào, và nhãn lại chính là từ đó.", "correct": true },
      { "text": "Learning rate quá lớn nên loss tụt ngay từ bước đầu", "explanation": "Chưa có bước cập nhật nào nên learning rate chưa có tác dụng gì." },
      { "text": "Từ điển quá lớn so với mô hình nên loss bị tính thiếu", "explanation": "Từ điển lớn làm loss ban đầu cao hơn, không thấp đi." }
    ]
  },
  {
    "id": "gap-doi-d",
    "prompt": "Bạn được phép tăng số tham số của các khối lên khoảng 4 lần. Phương án nào đúng?",
    "options": [
      { "text": "Tăng $d$ lên 4 lần, giữ $L$", "explanation": "Số tham số tỉ lệ với $d^2$, nên $d$ gấp 4 thì tham số gấp 16." },
      { "text": "Tăng số đầu lên 4 lần, giữ $d$ và $L$", "explanation": "Các đầu chia nhau $d$ chứ không thêm tham số." },
      { "text": "Tăng $d$ lên 2 lần, giữ $L$", "explanation": "Đúng. Theo (10), phần khối là $12Ld^2$. Tăng $L$ lên 4 lần cũng đạt con số đó, nhưng các lớp phải chạy nối tiếp nên chậm hơn.", "correct": true }
    ]
  },
  {
    "id": "bert-hay-gpt",
    "prompt": "Cần gán một trong 12 nhãn cho 5 triệu tin nhắn mỗi ngày, có 20.000 mẫu đã gán nhãn. Bắt đầu với gì?",
    "options": [
      { "text": "Tinh chỉnh (fine-tune) một encoder nhỏ kiểu BERT", "explanation": "Đúng. Phân loại cần đọc cả câu theo hai phía và chỉ cần một lượt tính. Encoder nhỏ chạy rẻ ở khối lượng lớn, và 20.000 mẫu là đủ để tinh chỉnh.", "correct": true },
      { "text": "Huấn luyện một GPT từ đầu trên 20.000 mẫu", "explanation": "20.000 mẫu quá ít để học ngôn ngữ từ con số 0. Việc chỉ được nhìn phía trước cũng là ràng buộc không cần thiết khi phân loại." },
      { "text": "Dùng encoder-decoder vì có nhiều thành phần nhất", "explanation": "Phần viết dùng để sinh ra cả câu. Ở đây đầu ra chỉ là một nhãn, nên phần đó tốn thêm mà không giúp gì." }
    ]
  },
  {
    "id": "cache-sai",
    "prompt": "Dịch vụ viết văn bản cho kết quả tốt khi tắt KV cache. Bật lên thì từ đầu tiên vẫn đúng, các từ sau dở dần. Kiểm tra gì trước?",
    "options": [
      { "text": "Vị trí của từ mới: có thể bước nào cũng bị gán vị trí 0", "explanation": "Đúng. Từ đầu tiên được viết sau lượt đọc cả câu hỏi nên vị trí đúng. Từ bước thứ hai, đầu vào chỉ có một từ, và vị trí của nó phải bằng độ dài cache.", "correct": true },
      { "text": "Temperature: có thể quá cao nên càng viết càng loạn", "explanation": "Temperature ảnh hưởng như nhau dù bật hay tắt cache." },
      { "text": "Bộ nhớ GPU: có thể không đủ chỗ nên cache bị cắt bớt", "explanation": "Thiếu bộ nhớ thì chương trình báo lỗi và dừng, không phải dở đi từ từ." },
      { "text": "Độ chính xác: cache lưu số đã tính nên sai số cộng dồn dần", "explanation": "Nhờ causal mask, key và value của từ cũ không bao giờ đổi, nên về mặt toán học cache cho đúng kết quả cũ. Sai số làm tròn rất nhỏ." }
    ]
  }
]
```

### Bài tập

Nhờ causal mask, key và value của các từ cũ không đổi khi có từ mới. Viết `step(x, cache)` cho một lớp attention một đầu có RoPE: nhận **một** từ, trả về đầu ra của từ đó và cache mới.

$$
\mathbf{z}_t = \operatorname{softmax}\left(\frac{\tilde{\mathbf{q}}_t^\top \tilde{\mathbf{K}}_{\le t}^\top}{\sqrt{d_k}}\right) \mathbf{V}_{\le t}
$$

- $\tilde{\mathbf{q}}_t$: $(d_k)$. $\tilde{\mathbf{K}}_{\le t}, \mathbf{V}_{\le t}$: $((t + 1) \times d_k)$, gồm key đã xoay và value của các vị trí từ 0 tới $t$. $\mathbf{z}_t$: $(d_k)$.

Kiểm tra rằng kết quả trùng với lượt chạy trên cả câu. Rồi cố ý gán vị trí 0 cho mọi từ mới và xem nó sai từ đâu.

````solution title="Lời giải"
Độ dài của cache chính là vị trí của token mới. Không cần mask, vì cache chỉ chứa quá khứ.

```python title="KV-cache: từng bước khớp với cả chuỗi"
import numpy as np

Cache = tuple[np.ndarray, np.ndarray]


def rope(x: np.ndarray, start: int) -> np.ndarray:
    """x: (T, d_k), hàng đầu nằm ở vị trí start."""
    T, d_k = x.shape
    omega = 10000.0 ** (-np.arange(0, d_k, 2) / d_k)
    angle = (start + np.arange(T))[:, None] * omega
    cos, sin = np.cos(angle), np.sin(angle)
    out = np.empty_like(x)
    out[:, 0::2] = cos * x[:, 0::2] - sin * x[:, 1::2]
    out[:, 1::2] = sin * x[:, 0::2] + cos * x[:, 1::2]
    return out


def softmax(s: np.ndarray) -> np.ndarray:
    e = np.exp(s - s.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


rng = np.random.default_rng(0)
T, d, d_k = 8, 16, 8
WQ, WK, WV = rng.normal(0, 0.5, (3, d, d_k))


def full(X: np.ndarray) -> np.ndarray:
    """Lượt xuôi trên cả chuỗi, có causal mask. X: (T, d)."""
    n = len(X)
    S = rope(X @ WQ, 0) @ rope(X @ WK, 0).T / np.sqrt(d_k)
    S = np.where(np.triu(np.ones((n, n), dtype=bool), 1), -np.inf, S)
    return softmax(S) @ (X @ WV)


def step(x: np.ndarray, cache: Cache, bug: bool = False
         ) -> tuple[np.ndarray, Cache]:
    """x: (1, d). Cache gồm K và V, mỗi thứ (t, d_k)."""
    t = 0 if bug else len(cache[0])  # vị trí của token mới
    K = np.concatenate([cache[0], rope(x @ WK, t)])  # (t + 1, d_k)
    V = np.concatenate([cache[1], x @ WV])
    A = softmax(rope(x @ WQ, t) @ K.T / np.sqrt(d_k))  # (1, t + 1)
    return A @ V, (K, V)


X = rng.normal(size=(T, d))
for bug in (False, True):
    cache: Cache = (np.zeros((0, d_k)), np.zeros((0, d_k)))
    rows = []
    for t in range(T):
        z, cache = step(X[t : t + 1], cache, bug)
        rows.append(z)
    same = np.isclose(np.concatenate(rows), full(X)).all(axis=1)
    print("vị trí 0 cho mọi token:" if bug else "vị trí đúng:", same)

n = 1000
print(f"số hàng K phải tính cho {n} token: không cache "
      f"{n * (n + 1) // 2:,}, có cache {n:,}")
```

```output
vị trí đúng: [ True  True  True  True  True  True  True  True]
vị trí 0 cho mọi token: [ True False False False False False False False]
số hàng K phải tính cho 1000 token: không cache 500,500, có cache 1,000
```

Token đầu tiên luôn đúng vì vị trí của nó đúng là 0, nên một phép thử chỉ sinh một token sẽ bỏ sót lỗi này. Cache đổi tính toán lấy bộ nhớ: mỗi lớp giữ $2Td$ số cho mỗi chuỗi. Bài [Serving](/lesson/serving-va-toi-uu-inference) tính con số đó cho các mô hình thật.
````

Luyện thêm:

- Viết code có máy chấm: [mã hóa vị trí](/practice/ma-hoa-vi-tri), [RoPE](/practice/rope), [layer norm](/practice/layernorm), [KV cache](/practice/kv-cache).
- [Bộ đề attention và Transformer](/problems/attention-transformer): đếm tham số một khối, tính bộ nhớ KV cache.

GPT tí hon của bạn có cùng kiến trúc với những mô hình hàng tỉ tham số. Khác nhau ở dữ liệu, quy mô và cách dạy tiếp theo. Bài [LLM và fine-tuning](/lesson/llm-va-fine-tuning) nói về ba điều đó.
