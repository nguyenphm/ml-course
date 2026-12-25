## Trực giác

Bàn phím điện thoại gợi ý từ tiếp theo khi bạn gõ "Hẹn gặp lại bạn vào ngày". Muốn đoán "mai", mô hình cần làm ba việc: biết từ nào đứng cạnh từ nào, gom thông tin từ các từ liên quan, rồi **suy luận** trên thông tin đã gom.

[Self-attention](/lesson/self-attention) chỉ làm tốt việc thứ hai. Nó là một phép trung bình có trọng số: rất giỏi chuyển thông tin giữa các vị trí, nhưng tự nó thiếu bốn thứ.

| Còn thiếu | Bổ sung bằng |
|---|---|
| Thứ tự từ | Positional encoding |
| Biến đổi phi tuyến trên từng token | Feed-forward network |
| Đường đi cho gradient khi xếp nhiều lớp | Residual connection |
| Thang giá trị ổn định | Layer normalization |

Hãy hình dung một nhóm làm báo cáo. Vòng một, mọi người **trao đổi**: ai cần gì thì hỏi người khác (attention). Vòng hai, mỗi người về bàn **tự xử lý** những gì vừa nghe (feed-forward). Ghi chú cũ không bị xóa mà được viết thêm vào (residual). Lặp lại vòng này 12 hay 80 lần, ta có một Transformer.

Hai trong bốn mảnh ghép đã có từ Module 3: residual connection ở [bài CNN](/lesson/mang-tich-chap-cnn) và layer norm ở [bài huấn luyện mạng sâu](/lesson/huan-luyen-mang-sau). Bài này thêm hai mảnh còn lại, rồi huấn luyện một GPT nhỏ biết làm phép cộng.

## Nền tảng toán học

### Bài toán: đoán token kế tiếp

Mô hình ngôn ngữ gán xác suất cho một chuỗi bằng quy tắc nhân của [xác suất có điều kiện](/lesson/xac-suat-va-bayes):

$$
P(w_1, \dots, w_T) = \prod_{t=1}^{T} P(w_t \mid w_1, \dots, w_{t-1})
\tag{1}
$$

Lấy âm log rồi chia trung bình, ta được loss huấn luyện, chính là cross-entropy trên $V$ lớp:

$$
\mathcal{L} = -\frac{1}{T} \sum_{t=1}^{T} \log P(w_t \mid w_1, \dots, w_{t-1})
\tag{2}
$$

- $w_t$: số thứ tự của token trong từ vựng cỡ $V$. $T$: độ dài chuỗi. $\mathcal{L}$: vô hướng.

Không cần ai gán nhãn: đáp án là chính văn bản, dịch đi một vị trí.

### Positional encoding

Cách đơn giản nhất là cộng một vector riêng cho mỗi vị trí vào embedding:

$$
\mathbf{x}_t = \mathbf{E}[w_t] + \mathbf{p}_t
\tag{3}
$$

- $\mathbf{E}$: $(V \times d)$. $\mathbf{x}_t, \mathbf{p}_t$: $(d)$.

Có ba cách tạo $\mathbf{p}_t$ phổ biến.

**Học được.** Một bảng $(T_{\mathrm{max}} \times d)$ học như embedding. GPT-2 và BERT dùng cách này. Nhược điểm: không có hàng nào cho vị trí vượt quá $T_{\mathrm{max}}$.

**Sin và cos.** Transformer gốc dùng công thức cố định, mỗi cặp chiều dao động ở một tần số:

$$
p_{t, 2m} = \sin(t\,\omega_m),
\quad
p_{t, 2m+1} = \cos(t\,\omega_m),
\quad
\omega_m = 10000^{-2m/d}
\tag{4}
$$

- $m = 0, \dots, d/2 - 1$ là số thứ tự của cặp chiều.

Nó giống đồng hồ nhiều kim: kim nhanh phân biệt hai vị trí sát nhau, kim chậm phân biệt đầu và cuối văn bản.

**RoPE** (rotary position embedding). Phần lớn LLM mã nguồn mở hiện nay dùng cách này. Thay vì cộng vào embedding, RoPE **xoay** query và key một góc tỉ lệ với vị trí. Với cặp chiều thứ $m$:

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

- $\mathbf{R}_t$: $(d_k \times d_k)$, ghép từ $d_k/2$ khối xoay $(2 \times 2)$ trên đường chéo. $\mathbf{q}_t, \mathbf{k}_s$: $(d_k)$.

Ma trận xoay thỏa $\mathbf{R}_t^\top \mathbf{R}_s = \mathbf{R}_{s-t}$, vì xoay ngược $t$ rồi xoay xuôi $s$ là xoay $s - t$. Do đó:

$$
\tilde{\mathbf{q}}_t^\top \tilde{\mathbf{k}}_s
= \mathbf{q}_t^\top \mathbf{R}_t^\top \mathbf{R}_s \mathbf{k}_s
= \mathbf{q}_t^\top \mathbf{R}_{s-t} \mathbf{k}_s
\tag{6}
$$

Điểm attention chỉ phụ thuộc **khoảng cách** $s - t$, không phụ thuộc vị trí tuyệt đối. Cụm "hẹn gặp lại" được hiểu như nhau dù nằm ở đầu hay giữa văn bản. Phép xoay cũng không đổi độ dài vector nên không làm lệch thang điểm.

### Feed-forward network

$$
\operatorname{FFN}(\mathbf{x}) = \mathbf{W}_2 \, \phi(\mathbf{W}_1 \mathbf{x} + \mathbf{b}_1) + \mathbf{b}_2
\tag{7}
$$

- $\mathbf{x}$: $(d)$. $\mathbf{W}_1$: $(d_{ff} \times d)$, $\mathbf{W}_2$: $(d \times d_{ff})$, $\mathbf{b}_1$: $(d_{ff})$, $\mathbf{b}_2$: $(d)$. Thường $d_{ff} = 4d$.
- $\phi$ là hàm kích hoạt. GPT-2 dùng **GELU**, một bản trơn của ReLU: $\phi(z) = z\,\Phi(z)$, với $\Phi$ là hàm phân phối tích lũy của Gaussian chuẩn.

Đây là một MLP hai lớp như ở [bài 3.1](/lesson/mang-neural-va-backpropagation), áp dụng cho **từng token riêng lẻ** với cùng trọng số. Attention trộn giữa các vị trí, FFN trộn giữa các đặc trưng. FFN chiếm khoảng hai phần ba số tham số của khối.

### Một khối Transformer

$$
\begin{aligned}
\mathbf{H} &= \mathbf{X} + \operatorname{MHA}(\operatorname{LN}(\mathbf{X})) \\
\mathbf{X}' &= \mathbf{H} + \operatorname{FFN}(\operatorname{LN}(\mathbf{H}))
\end{aligned}
\tag{8}
$$

- $\mathbf{X}, \mathbf{H}, \mathbf{X}'$: $(T \times d)$. Đầu vào và đầu ra cùng shape nên xếp chồng bao nhiêu khối cũng được.

Đây là kiểu **pre-norm**: chuẩn hóa trước khi vào mỗi nhánh. Đường chính từ đầu tới cuối mạng chỉ gồm các phép cộng, nên gradient đi thẳng về lớp đầu. Bản gốc năm 2017 là post-norm, đặt layer norm sau phép cộng, khó huấn luyện hơn khi mạng sâu và thường cần warmup cẩn thận.

Sau $L$ khối là một layer norm cuối và một phép chiếu ra từ vựng:

$$
\mathbf{Y} = \operatorname{LN}(\mathbf{X}^{(L)})\, \mathbf{E}^\top
\tag{9}
$$

- $\mathbf{Y}$: $(T \times V)$, hàng $t$ là logit cho token ở vị trí $t + 1$.

Dùng lại chính $\mathbf{E}$ ở đầu ra gọi là **weight tying**. Nó tiết kiệm $Vd$ tham số, với GPT-2 bản nhỏ là gần một phần ba mô hình.

### Đếm tham số

Attention có $4d^2$ trọng số, FFN có $8d^2$. Bỏ qua bias và layer norm:

$$
N \approx 12 L d^2 + V d
\tag{10}
$$

Công thức này đủ để nhẩm kích thước mô hình trong một buổi họp. Phần code sẽ đếm chính xác cho GPT-2.

### Encoder, decoder và encoder-decoder

| | Encoder | Decoder | Encoder-decoder |
|---|---|---|---|
| Ví dụ | BERT | GPT, Llama | Transformer gốc, T5 |
| Mask | Không, nhìn hai chiều | Causal | Encoder nhìn hai chiều, decoder causal và có cross-attention |
| Học bằng cách | Đoán token bị che giữa câu | Đoán token kế tiếp | Sinh chuỗi đích từ chuỗi nguồn |
| Hợp với | Phân loại, trích thực thể, embedding | Sinh văn bản, hội thoại | Dịch, tóm tắt |

Nếu chỉ cần phân loại email hay tạo embedding, một encoder vài trăm triệu tham số thường rẻ và nhanh hơn nhiều so với gọi một LLM.

Các LLM hiện nay giữ nguyên khung (8) và thay vài chi tiết: RoPE thay vị trí học được, **RMSNorm** (layer norm bỏ bước trừ trung bình), **SwiGLU** (FFN có thêm cổng nhân), và **grouped-query attention** (nhiều head dùng chung key và value để tiết kiệm bộ nhớ khi sinh văn bản).

## Trực quan hóa và video

![Trái: sơ đồ một khối Transformer kiểu pre-norm, đường chính đi thẳng từ dưới lên, hai nhánh attention và feed-forward đều qua layer norm rồi cộng trở lại. Phải: bản đồ nhiệt của positional encoding sin và cos, các chiều đầu dao động nhanh theo vị trí, các chiều sau gần như không đổi.](/images/khoi-transformer-va-vi-tri.svg)

**Tự thử:**

1. Ở hình trái, đi từ đầu vào lên đầu ra mà không vào nhánh nào. Bạn đi qua những phép toán gì? Đó là lý do gradient tới được lớp đầu.
2. Ở hình phải, so hai hàng sát nhau rồi hai hàng cách xa nhau. Những cột nào giúp phân biệt mỗi trường hợp?
3. Mở lại [Self-attention lab](/playground?id=self-attention) và bật causal mask. Hình dung mô phỏng đó là một head trong một lớp. GPT-2 bản nhỏ có 12 lớp, mỗi lớp 12 head, tức 144 bản đồ như vậy cho mỗi câu.

### Video tham khảo

```video
{
  "title": "Let's build GPT: from scratch, in code, spelled out.",
  "source": "Andrej Karpathy",
  "searchQuery": "Andrej Karpathy Let's build GPT from scratch in code spelled out",
  "youtubeId": "kCc8FmEb1nY"
}
```

```video
{
  "title": "Transformers, the tech behind LLMs | Deep Learning Chapter 5",
  "source": "3Blue1Brown",
  "searchQuery": "3Blue1Brown Transformers the tech behind LLMs Deep Learning Chapter 5",
  "youtubeId": "wjZofJX0v4M"
}
```

```video
{
  "title": "Transformer Neural Networks, ChatGPT's foundation, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "searchQuery": "StatQuest Transformer Neural Networks ChatGPT's foundation clearly explained",
  "youtubeId": "zxQyTK8quyY"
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

Ba cặp cách nhau 3 vị trí có cùng điểm, dù nằm ở đầu hay cuối văn bản.

### Một GPT bằng NumPy thuần

Toàn bộ lượt xuôi, từ số thứ tự token tới logit. Trọng số còn ngẫu nhiên, vì ta đang kiểm tra cấu trúc chứ chưa huấn luyện.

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
print(f"loss ban đầu {loss:.2f}, đoán đều ln(50) = {np.log(V):.2f}")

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
loss ban đầu 3.87, đoán đều ln(50) = 3.91
vị trí bị đổi: [6 7 8 9]
GPT-2 nhỏ: 124,439,808 tham số, nhẩm theo (10): 123,532,032
```

Hai phép thử này đáng làm với mọi mô hình mới. Loss ban đầu phải gần $\ln V$: cao hơn nhiều là khởi tạo quá lớn, thấp hơn là rò rỉ đáp án. Và sửa token 6 chỉ được phép đổi đầu ra từ vị trí 6 trở đi.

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

Tên lớp là "encoder", nhưng thêm causal mask thì nó chính là khối của GPT. Khác biệt giữa BERT và GPT ở mức kiến trúc chỉ là cái mask.

### Huấn luyện một GPT nhỏ biết cộng

Bài toán: cho chuỗi `27+58=`, sinh ra tổng. Mỗi ký tự là một token, từ vựng có 12 token. Đáp án viết **ngược** từ hàng đơn vị (`580` nghĩa là 085), để mô hình cộng có nhớ từ phải sang trái như ta làm trên giấy. Bài toán này nhỏ nhưng chấm điểm được chính xác, khác với sinh văn xuôi.

Có 10.000 cặp số. Mô hình học 8.000 cặp và bị kiểm tra trên 2.000 cặp chưa từng thấy. Ta cũng thử bỏ từng thành phần để xem nó đóng góp gì.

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

Bản đầy đủ cộng đúng mọi cặp số chưa từng thấy, tức nó học được quy tắc chứ không học thuộc. Dòng cuối dùng 4 lớp, vì residual chỉ thật sự cần khi mạng sâu. Thử 5 seed, mô hình 4 lớp không có residual lần nào cũng chỉ đúng dưới 1%, còn khi có residual thì 4 trong 5 lần đúng từ 99,9% trở lên. Với 2 lớp, bỏ residual vẫn thường học được: 4 trong 5 lần đúng trên 98%.

Kết quả bỏ vị trí mới đáng ngẫm: vẫn đúng 83%, và nếu huấn luyện 2.000 bước thay vì 1.000 thì nó cũng đạt 100%. Con số ở 1.000 bước đổi nhiều theo seed, từ 25% tới 83% trong 5 lần thử, vì mô hình đang học dở. Lý do nó học được là **causal mask để lộ vị trí**. Token đầu nhìn thấy 1 token, token thứ năm nhìn thấy 5, nên mô hình tự suy ra được thứ tự. Kết luận "attention không biết thứ tự" chỉ đúng hoàn toàn khi không có mask. Positional encoding ở đây giúp học nhanh hơn, còn với encoder như BERT thì nó là bắt buộc.

## Bẫy thường gặp trong production

### Dịch nhãn hai lần, hoặc quên dịch

Logit ở vị trí $t$ dự đoán token $t + 1$, nên nhãn phải dịch một vị trí. Một số thư viện, như lớp mô hình ngôn ngữ của Hugging Face Transformers, **tự dịch** khi bạn truyền `labels`. Nếu dataset của bạn cũng đã dịch, mô hình học cách đoán token cách hai vị trí: loss vẫn giảm, chỉ là chất lượng kém khó hiểu. Còn nếu không ai dịch, mô hình chỉ việc chép đầu vào và loss rơi nhanh về 0. Hãy in ra một mẫu cặp đầu vào và nhãn dưới dạng chữ trước khi huấn luyện.

### Sai vị trí khi dùng KV-cache

Lúc sinh văn bản, ta lưu key và value của các token cũ (**KV-cache**) để không tính lại. Mỗi bước chỉ đưa vào **một** token mới, và rất dễ gán cho nó vị trí 0 thay vì vị trí thật. Khi đó văn bản vài từ đầu có vẻ ổn rồi rối dần. Đệm bên trái trong batch cũng gây lỗi tương tự nếu vị trí đếm cả token đệm. Phép thử: logit khi dùng cache phải trùng với logit khi chạy lại cả chuỗi. Bài tập cuối bài làm đúng phép thử này.

### Vượt quá độ dài đã huấn luyện

Bảng vị trí học được báo lỗi ngay khi vượt $T_{\mathrm{max}}$. RoPE thì không: nó tính được góc cho mọi vị trí, nên mô hình vẫn chạy nhưng chất lượng giảm mạnh ở vùng chưa từng gặp. Lỗi im lặng này hay xuất hiện khi người dùng dán tài liệu dài hơn dữ liệu thử nghiệm của bạn. Hãy chặn độ dài ở tầng API, và đo chất lượng theo từng khoảng độ dài.

### Quên `eval()` khi sinh văn bản

Dropout còn bật làm mỗi token được sinh từ một mạng con ngẫu nhiên. Hệ quả là kết quả khác nhau giữa các lần chạy ngay cả khi luôn chọn token có logit lớn nhất, và một token lệch kéo cả đoạn sau lệch theo. Gọi `model.eval()` và `torch.inference_mode()` trước khi sinh.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "loss-ban-dau",
    "prompt": "GPT mới khởi tạo có từ vựng 32.000 token. Trước khi cập nhật bước nào, loss là 0,9. Kết luận nào hợp lý nhất?",
    "options": [
      { "text": "Khởi tạo rất tốt, tiếp tục huấn luyện", "explanation": "Mô hình chưa học gì thì không thể tốt hơn đoán đều. Khởi tạo tốt cho loss gần $\\ln 32000$." },
      { "text": "Có rò rỉ, vì đoán đều phải cho loss khoảng 10,4", "explanation": "Đúng. $\\ln 32000 \\approx 10.4$. Loss 0,9 mà chưa học thường do nhãn chưa được dịch: weight tying cùng residual khiến mô hình thiên về lặp lại token đầu vào, và nhãn lại chính là token đó.", "correct": true },
      { "text": "Learning rate quá lớn", "explanation": "Chưa có bước cập nhật nào nên learning rate chưa có tác dụng." },
      { "text": "Từ vựng quá lớn so với mô hình", "explanation": "Từ vựng lớn làm loss ban đầu cao hơn, không thấp đi." }
    ]
  },
  {
    "id": "gap-doi-d",
    "prompt": "Bạn có ngân sách tăng số tham số của các khối lên khoảng 4 lần. Phương án nào đúng?",
    "options": [
      { "text": "Tăng $d$ lên 4 lần, giữ $L$", "explanation": "Số tham số tỉ lệ với $d^2$, nên $d$ gấp 4 làm tham số gấp 16." },
      { "text": "Tăng số head lên 4 lần, giữ $d$ và $L$", "explanation": "Head chia nhỏ $d$ chứ không thêm tham số." },
      { "text": "Tăng $d$ lên 2 lần, giữ $L$", "explanation": "Đúng. Theo (10), phần khối là $12Ld^2$, nên $d$ gấp 2 thì tham số gấp 4. Tăng $L$ lên 4 lần cũng đạt con số đó nhưng độ trễ tăng, vì các lớp phải chạy nối tiếp.", "correct": true }
    ]
  },
  {
    "id": "bert-hay-gpt",
    "prompt": "Cần gán một trong 12 nhãn cho 5 triệu tin nhắn mỗi ngày, có 20.000 mẫu đã gán nhãn. Lựa chọn khởi đầu hợp lý?",
    "options": [
      { "text": "Fine-tune một encoder nhỏ kiểu BERT", "explanation": "Đúng. Phân loại cần đọc cả câu theo hai chiều và chỉ cần một lượt xuôi. Encoder nhỏ chạy rẻ ở khối lượng lớn, và 20.000 mẫu là đủ để fine-tune.", "correct": true },
      { "text": "Huấn luyện một GPT từ đầu trên 20.000 mẫu", "explanation": "20.000 mẫu quá ít để học ngôn ngữ từ đầu. Causal mask cũng là một ràng buộc không cần thiết cho phân loại." },
      { "text": "Dùng mô hình encoder-decoder vì có nhiều thành phần nhất", "explanation": "Decoder dùng để sinh chuỗi. Đầu ra ở đây chỉ là một nhãn, nên phần đó gây tốn thêm mà không giúp gì." }
    ]
  },
  {
    "id": "cache-sai",
    "prompt": "Dịch vụ sinh văn bản cho kết quả tốt khi tắt KV-cache. Khi bật cache, token đầu tiên vẫn đúng nhưng các token sau kém dần. Kiểm tra gì trước?",
    "options": [
      { "text": "Vị trí của token mới: có thể mỗi bước đều bị gán vị trí 0", "explanation": "Đúng. Token đầu tiên được sinh từ lượt xử lý cả prompt nên vị trí đúng. Từ bước thứ hai, đầu vào chỉ có một token, và chỉ số vị trí phải bằng độ dài cache.", "correct": true },
      { "text": "Temperature quá cao", "explanation": "Temperature ảnh hưởng như nhau dù bật hay tắt cache." },
      { "text": "GPU thiếu bộ nhớ cho cache", "explanation": "Thiếu bộ nhớ gây lỗi dừng chương trình, không làm chất lượng giảm từ từ." },
      { "text": "Cache làm mất độ chính xác vì lưu số đã tính", "explanation": "Key và value của token cũ không đổi nhờ causal mask, nên cache về mặt toán học cho đúng kết quả cũ. Sai khác làm tròn rất nhỏ." }
    ]
  }
]
```

### Bài tập

Nhờ causal mask, key và value của token cũ không bao giờ đổi khi có token mới. Viết `step(x, cache)` cho một lớp attention một head có RoPE: nhận **một** token, trả về đầu ra của token đó và cache mới.

$$
\mathbf{z}_t = \operatorname{softmax}\left(\frac{\tilde{\mathbf{q}}_t^\top \tilde{\mathbf{K}}_{\le t}^\top}{\sqrt{d_k}}\right) \mathbf{V}_{\le t}
$$

- $\tilde{\mathbf{q}}_t$: $(d_k)$. $\tilde{\mathbf{K}}_{\le t}, \mathbf{V}_{\le t}$: $((t + 1) \times d_k)$, gồm key đã xoay và value của các vị trí từ 0 tới $t$. $\mathbf{z}_t$: $(d_k)$.

Kiểm tra rằng kết quả trùng với lượt xuôi trên cả chuỗi. Rồi cố ý gán vị trí 0 cho mọi token mới và xem sai từ đâu.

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

### Mang theo sang bài sau

- Một khối gồm attention trộn giữa các vị trí và FFN xử lý từng vị trí, mỗi nhánh có layer norm và residual.
- RoPE xoay query và key để điểm chỉ phụ thuộc khoảng cách.
- Tham số của các khối xấp xỉ $12Ld^2$. Loss ban đầu phải gần $\ln V$.

Mini GPT ở trên có cùng kiến trúc với các mô hình hàng tỉ tham số. Khác biệt nằm ở dữ liệu, quy mô và cách huấn luyện tiếp theo. Bài [LLM và fine-tuning](/lesson/llm-va-fine-tuning) đi vào ba điều đó.
