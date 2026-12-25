## Trực giác

Đọc hai câu sau:

- "Con mèo không ăn cá vì nó quá **no**."
- "Con mèo không ăn cá vì nó quá **mặn**."

Bạn hiểu ngay "nó" ở câu đầu là con mèo, ở câu sau là cá. Hai câu chỉ khác nhau đúng một từ, và từ đó đứng **sau** "nó". Muốn hiểu "nó", bạn phải nhìn sang các từ khác, và biết nên nhìn vào từ nào.

LSTM ở [bài trước](/lesson/mo-hinh-chuoi-rnn-lstm) không nhìn được như vậy. Nó chỉ có bản tóm tắt của những gì đã đọc, và bản tóm tắt phai dần theo khoảng cách. **Attention** thay bản tóm tắt bằng quyền tra cứu: mỗi từ được nhìn thẳng vào mọi từ khác, rồi tự quyết định lấy bao nhiêu từ mỗi từ.

Hãy hình dung một thư viện. Bạn mang tới một câu hỏi (**query**). Mỗi cuốn sách có nhãn trên gáy (**key**) và nội dung bên trong (**value**). Bạn so câu hỏi với từng nhãn, rồi mang về nội dung của những cuốn khớp nhất. Attention khác thư viện ở một điểm: thay vì chọn đúng một cuốn, nó lấy trung bình có trọng số của **mọi** cuốn, cuốn càng khớp thì trọng số càng lớn. Nhờ vậy phép chọn có đạo hàm, nên học được bằng gradient descent.

Trong **self-attention**, mỗi từ vừa là người hỏi, vừa là một cuốn sách cho từ khác tra. Từ "nó" hỏi: "danh từ nào đang được nhắc tới?". Từ "Con mèo" có nhãn: "tôi là một sinh vật".

Mô hình thật làm việc với **token**, tức mảnh văn bản có thể là một từ hoặc một phần của từ. Bài 4.3 nói rõ về token. Ở đây cứ coi mỗi token là một từ.

## Nền tảng toán học

### Query, key và value

Xếp embedding của $T$ token thành các hàng của $\mathbf{X}$. Ba ma trận học được tạo ra ba vai trò:

$$
\mathbf{Q} = \mathbf{X}\mathbf{W}_Q,
\qquad
\mathbf{K} = \mathbf{X}\mathbf{W}_K,
\qquad
\mathbf{V} = \mathbf{X}\mathbf{W}_V
\tag{1}
$$

- $\mathbf{X}$: $(T \times d)$, với $d$ là số chiều của embedding.
- $\mathbf{W}_Q, \mathbf{W}_K$: $(d \times d_k)$. $\mathbf{W}_V$: $(d \times d_v)$.
- $\mathbf{Q}, \mathbf{K}$: $(T \times d_k)$. $\mathbf{V}$: $(T \times d_v)$. Hàng $i$ của mỗi ma trận thuộc về token $i$.

Vì sao cần ba ma trận mà không dùng thẳng $\mathbf{X}$? Vì điều một từ **đang tìm** khác với điều nó **có**. "Nó" tìm danh từ, nhưng bản thân nó không phải danh từ. Nếu $\mathbf{Q} = \mathbf{K}$ thì điểm của cặp $(i, j)$ luôn bằng điểm của cặp $(j, i)$, trong khi "nó" cần "Con mèo" hơn nhiều so với chiều ngược lại.

### Scaled dot-product attention

$$
\mathbf{S} = \frac{\mathbf{Q}\mathbf{K}^\top}{\sqrt{d_k}},
\qquad
\mathbf{A} = \operatorname{softmax}(\mathbf{S}),
\qquad
\mathbf{Z} = \mathbf{A}\mathbf{V}
\tag{2}
$$

- $\mathbf{S}, \mathbf{A}$: $(T \times T)$. $\mathbf{Z}$: $(T \times d_v)$.
- Softmax chạy **theo từng hàng**, nên mỗi hàng của $\mathbf{A}$ không âm và có tổng bằng 1.

Viết cho riêng token $i$, công thức dễ đọc hơn:

$$
\mathbf{z}_i = \sum_{j=1}^{T} \alpha_{ij} \mathbf{v}_j,
\qquad
\alpha_{ij} = \frac{\exp\left(\mathbf{q}_i^\top \mathbf{k}_j / \sqrt{d_k}\right)}{\sum_{l=1}^{T} \exp\left(\mathbf{q}_i^\top \mathbf{k}_l / \sqrt{d_k}\right)}
\tag{3}
$$

- $\mathbf{q}_i, \mathbf{k}_j$: $(d_k)$. $\mathbf{v}_j, \mathbf{z}_i$: $(d_v)$. $\alpha_{ij}$: vô hướng, là phần chú ý token $i$ dành cho token $j$.

Mỗi hàng $\mathbf{q}_i$ chấm điểm mọi key bằng [tích vô hướng](/lesson/vector-va-ma-tran), softmax đổi điểm thành tỉ lệ, rồi tỉ lệ đó trộn các value. Toàn bộ là hai phép nhân ma trận, nên GPU tính mọi token cùng lúc, không phải đợi từng bước như RNN.

### Vì sao chia cho căn bậc hai của số chiều key

Giả sử các thành phần của $\mathbf{q}$ và $\mathbf{k}$ độc lập, trung bình 0 và phương sai 1. Mỗi tích $q_m k_m$ cũng có trung bình 0 và phương sai 1. Phương sai của tổng các biến độc lập bằng tổng phương sai:

$$
\operatorname{Var}\left(\mathbf{q}^\top \mathbf{k}\right)
= \sum_{m=1}^{d_k} \operatorname{Var}(q_m k_m) = d_k
\tag{4}
$$

Độ lệch chuẩn của điểm là $\sqrt{d_k}$. Với $d_k = 64$, các điểm thường cách nhau cỡ 8 đơn vị, mà $e^8 \approx 3000$. Softmax khi đó gần như dồn hết vào một token. Vấn đề không nằm ở việc chọn một token, mà ở đạo hàm của softmax:

$$
\frac{\partial \alpha_i}{\partial s_j} = \alpha_i \left(\delta_{ij} - \alpha_j\right)
\tag{5}
$$

- $\delta_{ij}$ bằng 1 khi $i = j$, ngược lại bằng 0. Cả ma trận đạo hàm của một hàng có shape $(T \times T)$.

Khi một $\alpha$ gần 1 và phần còn lại gần 0, mọi phần tử của (5) đều gần 0. Mô hình vừa khởi tạo đã chọn ngẫu nhiên một token và không nhận được gradient để đổi ý. Chia cho $\sqrt{d_k}$ đưa độ lệch chuẩn về 1 với mọi $d_k$.

### Causal mask

Mô hình sinh văn bản đoán token kế tiếp từ các token đã có. Nếu lúc huấn luyện token 3 được nhìn token 4 thì nó chỉ việc chép đáp án. **Causal mask** chặn điều đó bằng cách cộng $-\infty$ vào điểm của mọi vị trí tương lai **trước** softmax:

$$
\mathbf{A} = \operatorname{softmax}(\mathbf{S} + \mathbf{M}),
\qquad
M_{ij} =
\begin{cases}
0 & j \le i \\
-\infty & j > i
\end{cases}
\tag{6}
$$

- $\mathbf{M}$: $(T \times T)$, phần trên đường chéo là $-\infty$.

Vì $e^{-\infty} = 0$, các vị trí bị che nhận trọng số đúng bằng 0, và phần còn lại vẫn có tổng bằng 1. Một lượt xuôi trên $T$ token nhờ vậy cho ta $T$ bài tập đoán từ cùng lúc.

### Multi-head attention

Một token thường cần nhiều loại thông tin cùng lúc: chủ ngữ là ai, tính từ nào bổ nghĩa, từ đứng ngay trước là gì. Một hàng softmax chỉ có một bộ trọng số. **Multi-head attention** chạy $h$ phép attention song song trên các không gian nhỏ hơn, rồi nối kết quả:

$$
\operatorname{MHA}(\mathbf{X}) = \left[\mathbf{Z}^{(1)}; \dots; \mathbf{Z}^{(h)}\right] \mathbf{W}_O
\tag{7}
$$

- Thường chọn $d_k = d_v = d / h$. Mỗi $\mathbf{Z}^{(r)}$: $(T \times d/h)$. Ma trận nối: $(T \times d)$. $\mathbf{W}_O$: $(d \times d)$. Kết quả: $(T \times d)$.

$\mathbf{W}_O$ trộn thông tin của các head với nhau. Tổng số tham số là $4d^2$ (không tính bias), không phụ thuộc $h$. Nhiều head hơn nghĩa là mỗi head hẹp hơn, không phải mô hình to hơn.

### Cross-attention, chi phí và một điều còn thiếu

Khi $\mathbf{Q}$ đến từ một chuỗi còn $\mathbf{K}, \mathbf{V}$ đến từ chuỗi khác, ta có **cross-attention**. Đây chính là attention nguyên thủy của dịch máy: decoder hỏi, encoder trả lời. Nếu chuỗi hỏi dài $T'$ thì $\mathbf{A}$ có shape $(T' \times T)$.

| | RNN | Self-attention |
|---|---|---|
| Số bước để hai token cách nhau $k$ vị trí gặp nhau | $k$ | 1 |
| Tính song song theo thời gian | Không | Có |
| Khối lượng tính | $O(T d^2)$ | $O(T^2 d + T d^2)$ |
| Biết thứ tự từ | Có sẵn | Không, khi không có mask |

Dòng thứ ba là cái giá: chuỗi dài gấp đôi thì phần $\mathbf{Q}\mathbf{K}^\top$ đắt gấp bốn. Dòng cuối là điều còn thiếu. Công thức (3) là một tổng, đổi chỗ các số hạng thì tổng không đổi, nên không có mask thì attention coi câu là một túi từ. [Bài sau](/lesson/kien-truc-transformer) bù lại bằng positional encoding.

## Trực quan hóa và video

```visualizer
self-attention
```

Vector trong mô phỏng được thiết kế tay với $d_k = 4$, để bạn đọc được ý nghĩa từng chiều. Khối code đầu tiên bên dưới tính lại đúng các con số này.

### Thử làm gì với visualizer này?

1. Chọn câu "quá no", nhìn hàng "nó", rồi chuyển sang câu "quá mặn". Token nào được chú ý nhiều nhất ở mỗi câu? Chỉ một từ cuối câu khác nhau, nhưng query của "nó" đã đổi. Trong mô hình thật, các lớp phía dưới tạo ra khác biệt này.
2. Bật **Causal mask của decoder** và so lại hai câu. Hàng "nó" bây giờ giống hệt nhau. Mô hình đọc từ trái sang phải chưa thể biết "nó" là ai, vì từ quyết định đứng ở phía sau.
3. Kéo **Temperature** xuống 0,1 rồi lên 5, và theo dõi entropy. Temperature thấp giống như quên chia cho $\sqrt{d_k}$: softmax dồn hết vào một token. Temperature cao làm mọi token được trộn đều, tức không chọn gì cả.

![Trái: ma trận trọng số attention năm hàng năm cột sau causal mask, phần trên đường chéo bằng 0 và mỗi hàng có tổng bằng 1. Phải: trọng số lớn nhất trong 16 token khi số chiều key tăng, không chia thì tiến dần tới 1, có chia cho căn bậc hai của số chiều thì gần như không đổi.](/images/causal-mask-va-scaling.svg)

### Video tham khảo

```video
{
  "title": "Attention in transformers, step-by-step | Deep Learning Chapter 6",
  "source": "3Blue1Brown",
  "searchQuery": "3Blue1Brown Attention in transformers step-by-step Deep Learning Chapter 6",
  "youtubeId": "eMlx5fFNoYc"
}
```

```video
{
  "title": "Attention for Neural Networks, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "searchQuery": "StatQuest Attention for Neural Networks clearly explained",
  "youtubeId": "PSs6nxngL6k"
}
```

```video
{
  "title": "CS224N: Self-Attention and Transformers",
  "source": "Stanford University",
  "searchQuery": "Stanford CS224N self-attention and transformers lecture"
}
```

## Code thực hành

### Attention trong 10 dòng NumPy

```python title="Công thức (2) với đúng các vector của visualizer"
import numpy as np


def softmax(scores: np.ndarray) -> np.ndarray:
    """Softmax theo hàng, trừ max trước để không tràn số."""
    e = np.exp(scores - scores.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


def attention(Q: np.ndarray, K: np.ndarray, V: np.ndarray
              ) -> tuple[np.ndarray, np.ndarray]:
    """Q: (T', d_k), K: (T, d_k), V: (T, d_v). Trả về Z và A."""
    S = Q @ K.T / np.sqrt(K.shape[-1])  # shape: (T', T)
    A = softmax(S)  # mỗi hàng có tổng bằng 1
    return A @ V, A  # shape: (T', d_v), (T', T)


words = ["Con mèo", "không", "ăn", "cá", "vì", "nó", "quá", "no"]
# Bốn chiều: sinh vật, đồ vật, tính chất, hành động
K = np.array([[2.6, 0.3, 0.2, 0.2], [0, 0, 0.3, 0.8],
              [0.2, 0.2, 0.1, 2.2], [0.3, 2.6, 0.2, 0.2],
              [0, 0, 0.4, 0.9], [0.9, 0.9, 0.2, 0.4],
              [0, 0, 0.9, 0.4], [0.7, 0, 2.1, 0.2]])
V = np.array([[1, 0.1, 0.1, 0.2], [0, 0, -0.6, 0.5], [0.2, 0.3, 0, 1],
              [0.3, 1, 0.1, 0], [0, 0, 0.2, 0.6], [0.5, 0.4, 0.1, 0.1],
              [0, 0, 0.5, 0.3], [0.6, 0, 1, 0]])
q = np.array([[2.6, 0.3, 0.9, 0.1]])  # "nó" đang tìm một sinh vật

z, A = attention(q, K, V)
for word, weight in zip(words, A[0]):
    print(f"{word:8s} {weight:4.0%} {'#' * round(40 * weight)}")
print("tổng trọng số:", A.sum().round(6), "| z:", z[0].round(2))
```

```output
Con mèo   65% ##########################
không      2% #
ăn         3% #
cá         5% ##
vì         2% #
nó         8% ###
quá        3% #
no        12% #####
tổng trọng số: 1.0 | z: [0.78 0.15 0.21 0.2 ]
```

Vector $\mathbf{z}$ của "nó" giờ mang phần lớn nội dung của "Con mèo", pha một ít tính chất của "no". Đó là ý nghĩa của một lớp attention: vector của mỗi từ được viết lại theo ngữ cảnh.

### Đo tác dụng của phép chia

```python title="Softmax bão hòa khi số chiều tăng"
import numpy as np


def softmax(s: np.ndarray) -> np.ndarray:
    e = np.exp(s - s.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


rng = np.random.default_rng(0)
n, T = 2000, 16  # 2.000 query, mỗi query nhìn 16 key
print(" d_k   std điểm | trọng số lớn nhất |  độ lớn đạo hàm")
print("                |  thô   chia căn   |  thô    chia căn")
for d_k in (4, 64, 1024):
    q = rng.normal(size=(n, 1, d_k))
    k = rng.normal(size=(n, T, d_k))
    raw = (q * k).sum(-1)  # tích vô hướng, shape: (n, T)
    top, slope = [], []
    for scores in (raw, raw / np.sqrt(d_k)):
        p = softmax(scores)
        top.append(p.max(axis=1).mean())
        # Đường chéo của công thức (5): đạo hàm theo chính điểm đó
        slope.append((p * (1 - p)).sum(axis=1).mean())
    print(f"{d_k:4d} {raw.std():10.1f} | {top[0]:4.2f} {top[1]:9.2f}   "
          f"| {slope[0]:6.3f} {slope[1]:8.3f}")
```

```output
 d_k   std điểm | trọng số lớn nhất |  độ lớn đạo hàm
                |  thô   chia căn   |  thô    chia căn
   4        2.0 | 0.43      0.24   |  0.703    0.866
  64        8.0 | 0.84      0.25   |  0.224    0.867
1024       32.0 | 0.96      0.25   |  0.055    0.867
```

Độ lệch chuẩn của điểm thô bám sát $\sqrt{d_k}$: 2, 8 và 32, đúng như (4). Ở $d_k = 1024$, softmax thô gần như chỉ còn một token và đạo hàm co lại nhiều lần. Cột có chia hầu như không đổi.

### Causal mask và thứ tự từ

```python title="Đổi tương lai không được làm đổi quá khứ"
import numpy as np


def softmax(s: np.ndarray) -> np.ndarray:
    e = np.exp(s - s.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


rng = np.random.default_rng(0)
T, d, d_k = 5, 8, 4
WQ, WK, WV = rng.normal(0, 0.5, (3, d, d_k))  # ba ma trận (d, d_k)


def self_attention(X: np.ndarray, causal: bool) -> np.ndarray:
    """X: (T, d). Trả về Z: (T, d_k)."""
    S = (X @ WQ) @ (X @ WK).T / np.sqrt(d_k)
    if causal:  # che phần trên đường chéo, công thức (6)
        future = np.triu(np.ones(S.shape, dtype=bool), k=1)
        S = np.where(future, -np.inf, S)
    return softmax(S) @ (X @ WV)


X = rng.normal(size=(T, d))
changed = X.copy()
changed[3] += 1.0  # chỉ sửa token ở vị trí 3
for causal in (False, True):
    gap = self_attention(X, causal) - self_attention(changed, causal)
    moved = np.flatnonzero(np.abs(gap).max(axis=1) > 1e-9)
    print(f"causal={causal!s:5s}: vị trí bị đổi", moved)

order = np.array([4, 2, 0, 3, 1])  # xáo trộn câu
Z = self_attention(X, False)
print("xáo câu chỉ xáo đầu ra:",
      np.allclose(self_attention(X[order], False), Z[order]))
```

```output
causal=False: vị trí bị đổi [0 1 2 3 4]
causal=True : vị trí bị đổi [3 4]
xáo câu chỉ xáo đầu ra: True
```

Phép thử đầu là cách kiểm tra mask đáng tin nhất, và bạn nên có nó trong bộ test của mọi mô hình sinh chuỗi. Phép thử sau xác nhận self-attention không có mask thì không biết thứ tự.

### Multi-head, đối chiếu với PyTorch

Mẹo cài đặt: không cần vòng lặp qua từng head. Nhân một lần với ma trận $(d \times d)$, rồi `reshape` thành $(h, T, d/h)$ để NumPy coi head như chiều batch.

```python no-run title="Công thức (7) khớp với nn.MultiheadAttention"
import numpy as np
import torch
from torch import nn


def softmax(s: np.ndarray) -> np.ndarray:
    e = np.exp(s - s.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


def multi_head(X: np.ndarray, WQ: np.ndarray, WK: np.ndarray,
               WV: np.ndarray, WO: np.ndarray, h: int) -> np.ndarray:
    """X: (T, d), mọi W: (d, d). Có causal mask."""
    T, d = X.shape

    def split(M: np.ndarray) -> np.ndarray:  # (T, d) thành (h, T, d/h)
        return M.reshape(T, h, d // h).transpose(1, 0, 2)

    Q, K, V = split(X @ WQ), split(X @ WK), split(X @ WV)
    S = Q @ K.transpose(0, 2, 1) / np.sqrt(d // h)  # (h, T, T)
    S = np.where(np.triu(np.ones((T, T), dtype=bool), 1), -np.inf, S)
    Z = softmax(S) @ V  # (h, T, d/h)
    return Z.transpose(1, 0, 2).reshape(T, d) @ WO  # nối các head


torch.manual_seed(0)
T, d, h = 6, 32, 4
layer = nn.MultiheadAttention(d, h, bias=False, batch_first=True).double()
x = torch.randn(1, T, d, dtype=torch.float64)
mask = torch.triu(torch.ones(T, T, dtype=torch.bool), 1)  # True: che
expected, _ = layer(x, x, x, attn_mask=mask)

# PyTorch xếp W_Q, W_K, W_V chồng lên nhau và lưu dạng chuyển vị
WQ, WK, WV = (w.T.detach().numpy() for w in layer.in_proj_weight.chunk(3))
WO = layer.out_proj.weight.T.detach().numpy()
mine = multi_head(x[0].numpy(), WQ, WK, WV, WO, h)
print("khớp:", np.allclose(mine, expected[0].detach().numpy()))
for heads in (1, 4, 16):
    m = nn.MultiheadAttention(d, heads, bias=False)
    print(f"{heads:2d} head: {sum(p.numel() for p in m.parameters())}"
          " tham số")
```

```output
khớp: True
 1 head: 4096 tham số
 4 head: 4096 tham số
16 head: 4096 tham số
```

### Chạy lại bài thử trí nhớ

Bài trước có một phép thử: nhãn nằm ở token đầu tiên, mọi token sau là nhiễu. LSTM chỉ đúng 50% ở độ dài 60 và đoán bừa ở 120. Giữ nguyên dữ liệu, số bước và optimizer, chỉ thay lớp hồi quy bằng một lớp attention.

```python no-run title="Một lớp attention trên bài thử trí nhớ dài"
import torch
import torch.nn.functional as F
from torch import nn


class AttentionReader(nn.Module):
    def __init__(self, d: int = 16) -> None:
        super().__init__()
        self.embed = nn.Embedding(8, d)  # 4 nhãn và 4 loại nhiễu
        self.qkv = nn.Linear(d, 3 * d, bias=False)
        self.head = nn.Linear(d, 4)

    def forward(self, ids: torch.Tensor) -> torch.Tensor:
        q, k, v = self.qkv(self.embed(ids)).chunk(3, dim=-1)  # (B, T, d)
        z = F.scaled_dot_product_attention(q[:, -1:], k, v)
        return self.head(z[:, 0])  # chỉ token cuối đặt câu hỏi


def make(n: int, T: int) -> tuple[torch.Tensor, torch.Tensor]:
    ids = torch.randint(4, 8, (n, T))  # nhiễu
    ids[:, 0] = torch.randint(0, 4, (n,))  # nhãn nằm ở đầu
    return ids, ids[:, 0]


for T in (5, 20, 60, 120):
    torch.manual_seed(0)
    model = AttentionReader()
    optimizer = torch.optim.Adam(model.parameters(), lr=3e-3)
    for _ in range(500):
        ids, y = make(64, T)
        loss = F.cross_entropy(model(ids), y)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
    ids, y = make(2000, T)
    with torch.no_grad():
        accuracy = (model(ids).argmax(1) == y).float().mean().item()
    size = sum(p.numel() for p in model.parameters())
    print(f"độ dài {T:3d}: {accuracy:.2f}  ({size} tham số)")
```

```output
độ dài   5: 1.00  (964 tham số)
độ dài  20: 1.00  (964 tham số)
độ dài  60: 1.00  (964 tham số)
độ dài 120: 1.00  (964 tham số)
```

Khoảng cách giữa câu hỏi và câu trả lời luôn là một bước, nên độ dài không còn là rào cản. Bài thử này cũng dễ cho attention ở một điểm: token nhãn khác hẳn token nhiễu, nên không cần biết vị trí. Nếu nhãn chỉ phân biệt được nhờ đứng **đầu câu**, mô hình trên sẽ thất bại vì thiếu thông tin thứ tự.

## Bẫy thường gặp trong production

### Hai API, hai quy ước mask ngược nhau

Trong PyTorch, mask kiểu `bool` của `nn.MultiheadAttention` dùng `True` để **che**. Còn `F.scaled_dot_product_attention` dùng `True` để **cho phép**. Chuyển code từ hàm này sang hàm kia mà quên đảo mask thì shape vẫn đúng và không có lỗi nào.

```python no-run title="Cùng một mask, hai ý nghĩa"
import torch
import torch.nn.functional as F

T = 4
x = torch.eye(T)[None]  # value là one-hot, nên đầu ra chính là trọng số
upper = torch.triu(torch.ones(T, T, dtype=torch.bool), 1)
zero = torch.zeros(1, T, 8)  # mọi điểm bằng nhau
right = F.scaled_dot_product_attention(zero, zero, x, attn_mask=~upper)
wrong = F.scaled_dot_product_attention(zero, zero, x, attn_mask=upper)
print("đúng, token 1 nhìn:", right[0, 1].tolist())
print("sai,  token 1 nhìn:", wrong[0, 1].tolist())
print("sai,  token cuối:  ", wrong[0, -1].tolist())
```

```output
đúng, token 1 nhìn: [0.5, 0.5, 0.0, 0.0]
sai,  token 1 nhìn: [0.0, 0.0, 0.5, 0.5]
sai,  token cuối:   [0.0, 0.0, 0.0, 0.0]
```

Bản sai làm token 1 chỉ nhìn **tương lai**, và hàng cuối không được nhìn ai cả. Nếu chỉ cần causal mask, hãy dùng `is_causal=True` thay vì tự dựng. Dấu hiệu nhận biết mask hở: loss huấn luyện thấp bất thường trong khi văn bản sinh ra vô nghĩa.

### Hàng bị che toàn bộ

Softmax của một hàng toàn $-\infty$ là $0/0$, tức `nan`. Chuyện này xảy ra khi một câu trong batch rỗng, hoặc khi đệm bên trái kết hợp với causal mask khiến token đệm đầu tiên không còn gì để nhìn. Một `nan` lan ra cả batch qua loss. Cách xử lý: luôn cho mỗi token nhìn chính nó, bỏ các vị trí đệm khỏi loss, và lọc mẫu rỗng từ khâu dữ liệu. Có phiên bản thư viện tự trả về 0 thay cho `nan`, nên đừng dựa vào `nan` để phát hiện lỗi mask.

### Che sau softmax

Nhân $\mathbf{A}$ với mask 0/1 **sau** softmax trông có vẻ tương đương, nhưng sai hai chỗ. Trọng số không còn có tổng bằng 1. Và mẫu số của softmax đã chứa điểm của các token tương lai, nên thông tin vẫn rò rỉ. Phải cộng $-\infty$ trước softmax. Khi tính bằng `float16`, dùng `torch.finfo(dtype).min` thay cho hằng số viết cứng như `-1e9`, vì số đó vượt quá phạm vi của kiểu này.

### Bộ nhớ tăng theo bình phương độ dài

Lưu $\mathbf{A}$ cho $T = 32\,000$ token, 32 head, kiểu `float16` cần $32\,000^2 \times 32 \times 2 \approx 65$ GB cho **một** lớp. Các cài đặt như FlashAttention tính theo từng khối và không bao giờ lưu cả ma trận, nên bộ nhớ chỉ tăng tuyến tính, dù khối lượng tính vẫn là bình phương. `F.scaled_dot_product_attention` tự chọn cài đặt phù hợp. Đòi trả về trọng số (`need_weights=True`) sẽ tắt đường nhanh đó, nên chỉ bật khi gỡ lỗi.

### Coi trọng số attention là lời giải thích

Bản đồ attention rất đẹp để đưa vào báo cáo, nhưng trọng số lớn chỉ nói rằng value đó được trộn nhiều ở **một head của một lớp**. Value ấy có thể gần bằng 0, và các lớp sau có thể bỏ qua nó. Nếu cần giải thích một quyết định cho khách hàng, hãy kiểm tra bằng can thiệp: xóa hoặc thay từ đó rồi xem dự đoán có đổi không.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "loss-qua-dep",
    "prompt": "Mô hình sinh văn bản tự viết đạt loss huấn luyện 0,02 chỉ sau vài trăm bước, loss validation cũng 0,02. Nhưng khi sinh văn bản, nó lặp lại một ký tự vô nghĩa. Bạn nghi ngờ điều gì đầu tiên?",
    "options": [
      { "text": "Overfitting, cần thêm dropout", "explanation": "Overfitting làm loss validation cao hơn loss huấn luyện. Ở đây hai số bằng nhau." },
      { "text": "Causal mask bị hở nên mỗi token nhìn thấy đáp án", "explanation": "Đúng. Mô hình chép token kế tiếp thay vì dự đoán nó, nên cả hai loss đều đẹp. Khi sinh văn bản không có tương lai để chép, nó không biết làm gì. Hãy sửa một token và kiểm tra các vị trí trước nó có đổi không.", "correct": true },
      { "text": "Learning rate quá nhỏ", "explanation": "Learning rate nhỏ làm loss giảm chậm, không phải thấp bất thường." },
      { "text": "Số head quá ít", "explanation": "Ít head có thể làm chất lượng kém đi, nhưng khi đó loss cũng cao." }
    ]
  },
  {
    "id": "quen-chia-can",
    "prompt": "Bạn quên chia cho $\\sqrt{d_k}$. Mô hình với $d_k = 8$ vẫn học được, nhưng khi tăng lên $d_k = 512$ thì loss gần như đứng yên từ đầu. Vì sao?",
    "options": [
      { "text": "Phép nhân ma trận lớn hơn gây tràn số", "explanation": "Điểm có độ lệch chuẩn khoảng 23, còn rất xa giới hạn của `float32`, và softmax đã trừ max." },
      { "text": "Mô hình có nhiều tham số hơn nên cần nhiều dữ liệu hơn", "explanation": "Thiếu dữ liệu làm validation kém, không làm loss huấn luyện đứng yên ngay từ đầu." },
      { "text": "Điểm có độ lệch chuẩn cỡ $\\sqrt{512} \\approx 23$, softmax bão hòa nên gradient gần 0", "explanation": "Đúng. Theo (4) độ lệch chuẩn tăng theo $\\sqrt{d_k}$, và theo (5) đạo hàm tắt khi một trọng số gần 1. Với $d_k = 8$ độ lệch chuẩn chỉ khoảng 2,8 nên vẫn học được.", "correct": true }
    ]
  },
  {
    "id": "tui-tu",
    "prompt": "Bộ phân loại cảm xúc gồm embedding, một lớp self-attention **không mask**, rồi lấy trung bình mọi token. Nó cho hai câu \"ngon chứ không dở\" và \"dở chứ không ngon\" cùng một điểm. Sửa thế nào?",
    "options": [
      { "text": "Thêm thông tin vị trí vào embedding", "explanation": "Đúng. Attention không mask chỉ xáo đầu ra theo cách xáo đầu vào, và phép trung bình xóa nốt thứ tự. Thêm positional encoding làm cùng một từ ở hai vị trí có vector khác nhau.", "correct": true },
      { "text": "Tăng số head", "explanation": "Mỗi head đều không biết thứ tự, nên nối nhiều head lại vẫn không biết." },
      { "text": "Xếp thêm nhiều lớp self-attention không mask", "explanation": "Mọi lớp đều giữ nguyên tính chất: xáo đầu vào thì đầu ra xáo theo. Trung bình cuối cùng vẫn giống nhau." },
      { "text": "Huấn luyện lâu hơn với nhiều câu phủ định", "explanation": "Hai câu cho đầu ra giống hệt nhau với **mọi** giá trị trọng số, nên không lượng dữ liệu nào tách được chúng." }
    ]
  },
  {
    "id": "gap-doi-context",
    "prompt": "Bạn tăng độ dài đầu vào từ 4.000 lên 16.000 token. Phần tính $\\mathbf{Q}\\mathbf{K}^\\top$ và số tham số của lớp attention thay đổi thế nào?",
    "options": [
      { "text": "Khối lượng tính gấp 4, tham số gấp 4", "explanation": "Các ma trận $\\mathbf{W}$ chỉ phụ thuộc $d$, còn $\\mathbf{S}$ có $T^2$ phần tử." },
      { "text": "Khối lượng tính gấp 16, tham số không đổi", "explanation": "Đúng. $T$ gấp 4 thì $T^2$ gấp 16. Bốn ma trận trọng số có tổng $4d^2$ tham số với mọi độ dài.", "correct": true },
      { "text": "Khối lượng tính gấp 16, tham số gấp 16", "explanation": "Ma trận $\\mathbf{A}$ được tính ra từ dữ liệu, không phải tham số được học." }
    ]
  }
]
```

### Bài tập

Batch thật vừa có câu dài ngắn khác nhau, vừa cần causal mask. Viết `masked_attention(Q, K, V, lengths)` xử lý cả hai:

$$
\text{allowed}_{bij} = (j \le i) \wedge (j < \ell_b)
$$

- $\mathbf{Q}, \mathbf{K}, \mathbf{V}$: $(B \times T \times d_k)$. $\ell_b$ là độ dài thật của câu $b$; vector các độ dài: $(B)$. Mask: $(B \times T \times T)$. Chỉ số bắt đầu từ 0.

Yêu cầu: trọng số tại vị trí bị che bằng đúng 0, đầu ra tại vị trí đệm bằng 0, không có `nan` kể cả với câu dài 0, và thay phần đệm bằng số bất kỳ không làm đổi kết quả.

````solution title="Lời giải"
Hai mask kết hợp bằng phép `&` và broadcasting: causal có shape $(T \times T)$, mask độ dài có shape $(B \times 1 \times T)$. Hàng không có vị trí hợp lệ được thay điểm bằng 0 trước softmax để tránh $0/0$, rồi trọng số của nó bị đặt về 0.

```python title="Kết hợp causal mask và padding mask"
import numpy as np


def masked_attention(Q: np.ndarray, K: np.ndarray, V: np.ndarray,
                     lengths: np.ndarray) -> np.ndarray:
    """Q, K, V: (B, T, d_k), lengths: (B,). Trả về (B, T, d_k)."""
    T, d_k = Q.shape[1:]
    real = np.arange(T) < lengths[:, None]  # token thật, (B, T)
    causal = np.tril(np.ones((T, T), dtype=bool))  # (T, T)
    allowed = causal & real[:, None, :]  # (B, T, T)

    S = Q @ K.transpose(0, 2, 1) / np.sqrt(d_k)
    empty = ~allowed.any(axis=-1, keepdims=True)  # hàng bị che hết
    S = np.where(allowed, S, -np.inf)
    S = np.where(empty, 0.0, S)  # tránh softmax của toàn âm vô cực
    e = np.exp(S - S.max(axis=-1, keepdims=True))
    A = np.where(allowed, e / e.sum(axis=-1, keepdims=True), 0.0)
    return (A @ V) * real[:, :, None]  # xóa đầu ra ở vị trí đệm


rng = np.random.default_rng(0)
B, T, d_k = 3, 6, 4
Q, K, V = rng.normal(size=(3, B, T, d_k))
lengths = np.array([6, 2, 0])  # có cả câu rỗng
Z = masked_attention(Q, K, V, lengths)
print("shape:", Z.shape, "| có nan:", bool(np.isnan(Z).any()))

alone = masked_attention(Q[1:2, :2], K[1:2, :2], V[1:2, :2],
                         np.array([2]))
print("khớp khi chạy riêng câu 1:", np.allclose(Z[1, :2], alone[0]))

pad = np.arange(T) >= lengths[:, None]
for M in (Q, K, V):
    M[pad] = 1e3  # thay phần đệm bằng số vô lý
print("không phụ thuộc phần đệm:",
      np.allclose(Z, masked_attention(Q, K, V, lengths)))
```

```output
shape: (3, 6, 4) | có nan: False
khớp khi chạy riêng câu 1: True
không phụ thuộc phần đệm: True
```

Để ý bước `S.max`: khi hàng còn ít nhất một vị trí hợp lệ, max là số hữu hạn nên `-inf` trừ đi vẫn là `-inf`, và `exp` cho đúng 0.
````

### Mang theo sang bài sau

- Query hỏi, key được so khớp, value được mang về. Đầu ra là trung bình có trọng số của các value.
- Chia cho $\sqrt{d_k}$ để softmax không bão hòa. Che bằng $-\infty$ trước softmax.
- Attention nối hai token bất kỳ trong một bước, nhưng tốn $T^2$ và không biết thứ tự.

Attention mới chỉ là một phép trộn. Bài [Kiến trúc Transformer](/lesson/kien-truc-transformer) thêm vị trí, feed-forward, residual và layer norm để biến nó thành một mô hình GPT hoàn chỉnh.
