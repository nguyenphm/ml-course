## Trực giác

Đọc hai câu sau:

- "Con mèo không ăn cá vì nó quá **no**."
- "Con mèo không ăn cá vì nó quá **mặn**."

Bạn hiểu ngay "nó" ở câu đầu là con mèo, ở câu sau là cá. Hai câu chỉ khác nhau đúng một từ, và từ đó đứng **sau** "nó". Muốn hiểu "nó", bạn phải liếc sang các từ khác, và biết nên liếc vào từ nào.

LSTM ở [bài trước](/lesson/mo-hinh-chuoi-rnn-lstm) không liếc được. Nó chỉ có mẩu giấy tóm tắt những gì đã đọc, mà mẩu giấy ấy phai dần. **Attention** (cơ chế chú ý) bỏ mẩu giấy đi: mỗi từ được nhìn thẳng vào mọi từ khác, rồi tự quyết định nghe ai nhiều, nghe ai ít.

Hãy hình dung một buổi gặp mặt đông người. Ai cũng có ba thứ:

- Một **câu hỏi** đang muốn giải đáp, gọi là **query**. Từ "nó" hỏi: "Tôi đang nói về con vật nào vậy?"
- Một **bảng tên** đeo trước ngực, gọi là **key**. "Con mèo" đeo bảng: "Tôi là một con vật".
- Một **câu chuyện** để kể, gọi là **value**: nội dung thật mà người khác sẽ mang về.

Bạn đi một vòng, so câu hỏi của mình với bảng tên từng người. Ai càng khớp thì bạn nghe càng kỹ. Cuối cùng bạn ra về với một câu chuyện pha trộn, trong đó người khớp nhất chiếm phần lớn. Cả phòng làm việc này cùng một lúc, nên không ai phải chờ ai.

Vậy là đủ ý chính. Phần còn lại của bài chỉ là viết điều đó bằng ma trận.

```video
{
  "title": "AI Talk Việt | Ep3 – Hành Trình 20 Năm: Vì Sao Attention ‘Đập Tan’ RNN & LSTM?",
  "source": "AI Talk Việt",
  "youtubeId": "NZY9mgjygPk",
  "searchQuery": "AI Talk Việt AI Talk Việt Ep3 – Hành Trình 20 Năm: Vì Sao Attention ‘Đập Tan’ RNN & LSTM",
  "length": "14:20",
  "lang": "vi",
  "note": "Vì sao attention thay thế RNN và LSTM, kể theo dòng lịch sử, 14 phút."
}
```

Mô hình thật làm việc với **token**, tức mảnh văn bản có thể là một từ hoặc một phần của từ. [Bài về LLM](/lesson/llm-va-fine-tuning) sẽ nói kỹ. Ở đây cứ coi mỗi token là một từ.

## Nền tảng toán học

### Tạo câu hỏi, bảng tên và câu chuyện

Mỗi từ ban đầu chỉ có một vector embedding. Ta nhân nó với ba ma trận học được để có ba vai trò. Xếp vector của $T$ từ thành các hàng của $\mathbf{X}$ thì làm một lần cho cả câu:

$$
\mathbf{Q} = \mathbf{X}\mathbf{W}_Q,
\qquad
\mathbf{K} = \mathbf{X}\mathbf{W}_K,
\qquad
\mathbf{V} = \mathbf{X}\mathbf{W}_V
\tag{1}
$$

- $\mathbf{X}$: $(T \times d)$, $T$ từ, mỗi từ $d$ số.
- $\mathbf{W}_Q, \mathbf{W}_K$: $(d \times d_k)$. $\mathbf{W}_V$: $(d \times d_v)$.
- $\mathbf{Q}, \mathbf{K}$: $(T \times d_k)$. $\mathbf{V}$: $(T \times d_v)$. Hàng $i$ của mỗi ma trận thuộc về từ thứ $i$.

Vì sao không dùng thẳng $\mathbf{X}$ cho cả ba? Vì điều một từ **đang tìm** khác với điều nó **có**. "Nó" đi tìm một danh từ, nhưng bản thân nó không phải danh từ. Dùng chung thì "nó" cần "con mèo" bao nhiêu, "con mèo" cũng phải cần "nó" bấy nhiêu, nghe đã thấy vô lý.

### Chấm điểm, đổi thành phần trăm, rồi trộn

Đo độ khớp giữa câu hỏi và bảng tên bằng [tích vô hướng](/lesson/vector-va-ma-tran): càng cùng hướng thì càng lớn. Sau đó softmax đổi điểm thành phần trăm, rồi lấy trung bình các câu chuyện theo phần trăm đó. Với từ thứ $i$:

$$
\mathbf{z}_i = \sum_{j=1}^{T} \alpha_{ij} \mathbf{v}_j,
\qquad
\alpha_{ij} = \frac{\exp\left(\mathbf{q}_i^\top \mathbf{k}_j / \sqrt{d_k}\right)}{\sum_{l=1}^{T} \exp\left(\mathbf{q}_i^\top \mathbf{k}_l / \sqrt{d_k}\right)}
\tag{2}
$$

- $\mathbf{q}_i, \mathbf{k}_j$: $(d_k)$. $\mathbf{v}_j, \mathbf{z}_i$: $(d_v)$.
- $\alpha_{ij}$ (đọc "an-pha i j"): một con số từ 0 tới 1, là phần chú ý từ $i$ dành cho từ $j$. Cộng theo $j$ bằng 1.

Tính thử cho từ "nó" trong câu "quá no". Vector có 4 chiều nên $\sqrt{d_k} = 2$, và $\mathbf{q} = (2{,}6;\ 0{,}3;\ 0{,}9;\ 0{,}1)$:

| Từ $j$ | Key $\mathbf{k}_j$ | $\mathbf{q}^\top\mathbf{k}_j$ | Chia 2 | $\exp$ | Phần chú ý |
|---|---|---|---|---|---|
| Con mèo | (2,6; 0,3; 0,2; 0,2) | 7,05 | 3,53 | 33,95 | 65% |
| no | (0,7; 0; 2,1; 0,2) | 3,73 | 1,87 | 6,46 | 12% |
| cá | (0,3; 2,6; 0,2; 0,2) | 1,76 | 0,88 | 2,41 | 5% |
| năm từ còn lại | | | | 9,65 | 18% |

"Con mèo" thắng áp đảo. Vector mới của "nó" vì thế mang phần lớn nội dung của "con mèo".

Viết cho cả câu một lượt, đây là công thức nổi tiếng nhất của AI hiện đại:

$$
\mathbf{S} = \frac{\mathbf{Q}\mathbf{K}^\top}{\sqrt{d_k}},
\qquad
\mathbf{A} = \operatorname{softmax}(\mathbf{S}),
\qquad
\mathbf{Z} = \mathbf{A}\mathbf{V}
\tag{3}
$$

- $\mathbf{S}$, bảng điểm: $(T \times T)$. $\mathbf{A}$, bảng phần trăm: $(T \times T)$, softmax chạy **theo từng hàng**. $\mathbf{Z}$: $(T \times d_v)$.

Chỉ có hai phép nhân ma trận. GPU làm cho mọi từ cùng lúc, không phải đợi từng bước như RNN.

### Vì sao phải chia cho căn của số chiều?

Tích vô hướng là tổng của $d_k$ số hạng. Cộng càng nhiều số thì tổng càng dao động mạnh. Nếu mọi thành phần độc lập, trung bình 0 và phương sai 1, thì phương sai cộng dồn lại:

$$
\operatorname{Var}\left(\mathbf{q}^\top \mathbf{k}\right)
= \sum_{m=1}^{d_k} \operatorname{Var}(q_m k_m) = d_k
\tag{4}
$$

- Vế trái và vế phải đều là một con số. $q_m, k_m$: thành phần thứ $m$ của hai vector.

Độ lệch chuẩn là $\sqrt{d_k}$. Với $d_k = 64$, các điểm chênh nhau cỡ 8, mà $e^8 \approx 3000$: người dẫn đầu ăn hết. Điều đó không xấu nếu mô hình đã học xong. Nhưng lúc *mới bắt đầu*, trọng số còn ngẫu nhiên, nó đã chọn bừa một từ. Tệ hơn, nó không sửa được, vì đạo hàm của softmax là:

$$
\frac{\partial \alpha_i}{\partial s_j} = \alpha_i \left(\delta_{ij} - \alpha_j\right)
\tag{5}
$$

- $\delta_{ij}$ (đọc "đen-ta i j") bằng 1 khi $i = j$, ngược lại bằng 0. Đạo hàm của cả một hàng: $(T \times T)$.

Khi một $\alpha$ gần 1 và số còn lại gần 0, mọi đạo hàm này đều gần 0. Không có gradient thì không học được. Chia cho $\sqrt{d_k}$ kéo độ lệch chuẩn về 1, dù vector dài bao nhiêu.

### Không được nhìn trước đáp án

Mô hình viết văn bản, như ChatGPT, học bằng cách đoán từ kế tiếp. Nếu lúc học, từ thứ 3 được nhìn từ thứ 4 thì nó chỉ việc chép. **Causal mask** (mặt nạ nhân quả) che tương lai lại, bằng cách cộng $-\infty$ vào điểm của mọi từ phía sau, **trước** khi softmax:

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

- $\mathbf{M}$: $(T \times T)$, phần phía trên đường chéo là $-\infty$.

Vì $e^{-\infty} = 0$, các từ bị che nhận đúng 0%, và phần còn lại vẫn cộng thành 100%. Một câu $T$ từ cho ta $T$ bài tập đoán từ trong một lượt tính.

### Nhiều đầu, nhiều kiểu quan tâm

Trong một buổi gặp mặt, bạn có nhiều điều muốn hỏi: ai là chủ ngữ, tính từ nào nói về mình, từ ngay trước là gì. Một bảng phần trăm chỉ trả lời được một câu. **Multi-head attention** chạy $h$ phép attention song song, mỗi phép trên vector ngắn hơn, rồi nối kết quả:

$$
\operatorname{MHA}(\mathbf{X}) = \left[\mathbf{Z}^{(1)}; \dots; \mathbf{Z}^{(h)}\right] \mathbf{W}_O
\tag{7}
$$

- Thường chọn $d_k = d_v = d / h$. Mỗi $\mathbf{Z}^{(r)}$: $(T \times d/h)$. Nối lại: $(T \times d)$. $\mathbf{W}_O$: $(d \times d)$. Kết quả: $(T \times d)$.

$\mathbf{W}_O$ trộn thông tin giữa các đầu. Tổng tham số là $4d^2$ (không tính bias), không phụ thuộc $h$: nhiều đầu hơn nghĩa là mỗi đầu hẹp hơn, không phải mô hình to hơn.

### Cái giá phải trả

| | RNN | Self-attention |
|---|---|---|
| Hai từ cách nhau $k$ vị trí cần mấy bước để gặp nhau | $k$ | 1 |
| Tính song song mọi từ | Không | Có |
| Khối lượng tính | $O(T d^2)$ | $O(T^2 d + T d^2)$ |
| Tự biết thứ tự từ | Có | Không, nếu không có mask |

Hai dòng cuối là nhược điểm. Ai cũng phải so với tất cả mọi người, nên câu dài gấp đôi thì phần chấm điểm đắt gấp **bốn**. Và công thức (2) là một phép cộng: đổi chỗ các số hạng thì tổng không đổi, nên attention coi câu là một túi từ. [Bài sau](/lesson/kien-truc-transformer) sẽ bù lại thứ tự.

Còn một cái tên bạn sẽ gặp: khi câu hỏi đến từ chuỗi này còn bảng tên và câu chuyện đến từ chuỗi khác, ta gọi là **cross-attention**. Trong dịch máy, câu dịch hỏi, câu gốc trả lời. Chuỗi hỏi dài $T'$ thì $\mathbf{A}$: $(T' \times T)$.

## Trực quan hóa và video

```visualizer
self-attention
```

Các vector trong mô phỏng do mình tự đặt với $d_k = 4$, để bạn đọc được ý nghĩa từng chiều. Khối code đầu tiên bên dưới tính lại đúng các con số này.

**Thử làm gì với visualizer này?**

1. Chọn câu "quá no", nhìn hàng "nó", rồi chuyển sang câu "quá mặn". Từ nào được chú ý nhiều nhất ở mỗi câu? Chỉ một từ cuối khác nhau mà query của "nó" đã đổi. Trong mô hình thật, các lớp phía dưới tạo ra khác biệt này.
2. Bật **Causal mask của decoder** rồi so lại hai câu. Hàng "nó" giờ giống hệt nhau. Đọc từ trái sang phải thì chưa thể biết "nó" là ai, vì từ quyết định nằm phía sau.
3. Kéo **Temperature** xuống 0,1 rồi lên 5, và theo dõi entropy. Temperature thấp giống như quên chia cho $\sqrt{d_k}$: dồn hết vào một từ. Temperature cao thì trộn đều, tức chẳng chọn ai.

![Trái: ma trận trọng số attention năm hàng năm cột sau causal mask, phần trên đường chéo bằng 0 và mỗi hàng có tổng bằng 1. Phải: trọng số lớn nhất trong 16 token khi số chiều key tăng, không chia thì tiến dần tới 1, có chia cho căn bậc hai của số chiều thì gần như không đổi.](/images/causal-mask-va-scaling.svg)

```video
{
  "title": "Attention in transformers, step-by-step | Deep Learning Chapter 6",
  "source": "3Blue1Brown",
  "youtubeId": "eMlx5fFNoYc",
  "searchQuery": "3Blue1Brown Attention in transformers, step-by-step Deep Learning Chapter 6",
  "length": "26:10",
  "lang": "en",
  "note": "Nên xem. Hình động từng bước của query, key và value, đẹp nhất về chủ đề này."
}
```

```video
{
  "title": "Attention for Neural Networks, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "PSs6nxngL6k",
  "searchQuery": "StatQuest with Josh Starmer Attention for Neural Networks, Clearly Explained",
  "length": "15:51",
  "lang": "en",
  "note": "Attention trong dịch máy, tính tay với số nhỏ."
}
```

```video
{
  "title": "Stanford CS224N NLP with Deep Learning | 2023 | Lecture 8 - Self-Attention and Transformers",
  "source": "Stanford Online",
  "searchQuery": "Stanford Online Stanford CS224N NLP with Deep Learning 2023 Lecture 8 - Self-Attention and Transformers",
  "length": "1:17:04",
  "lang": "en",
  "note": "Bài giảng Stanford, đi từ RNN sang Transformer."
}
```

## Code thực hành

### Attention trong 10 dòng

```python title="Công thức (3) với đúng các vector của visualizer"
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

"Nó" giờ mang phần lớn nội dung của "Con mèo", pha một ít tính chất của "no". Một lớp attention làm đúng việc đó: viết lại vector của mỗi từ theo những từ xung quanh. Thử đổi `q` để "nó" đi tìm một đồ vật (chiều thứ hai) rồi chạy lại xem.

### Đo tác dụng của phép chia

Lấy query và key ngẫu nhiên, tăng dần số chiều, xem softmax "dồn phiếu" tới đâu:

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

Độ lệch chuẩn của điểm thô đúng bằng $\sqrt{d_k}$: 2, 8 và 32. Ở $d_k = 1024$, không chia thì một từ chiếm trung bình 96% dù mọi thứ đều ngẫu nhiên, và đạo hàm co lại hơn mười lần. Có chia thì gần như không đổi.

### Kiểm tra: đổi tương lai không được làm đổi quá khứ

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

Phép thử đầu là cách kiểm tra mask đáng tin nhất. Sửa một từ, rồi xem những vị trí nào bị đổi theo. Nếu một vị trí *phía trước* cũng đổi thì mask bị hở. Dòng cuối xác nhận: không có mask thì attention không biết thứ tự.

### Nhiều đầu, đối chiếu với PyTorch

Không cần vòng lặp qua từng đầu. Nhân một lần với ma trận $(d \times d)$, rồi `reshape` thành $(h, T, d/h)$. NumPy sẽ coi "đầu" như chiều batch:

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

Nhớ bài thử ở [bài trước](/lesson/mo-hinh-chuoi-rnn-lstm) chứ? Đáp án nằm ở phần tử đầu tiên, phía sau toàn nhiễu. LSTM bắt đầu đuối ở độ dài 60. Giữ nguyên dữ liệu, số bước và optimizer, chỉ thay lớp hồi quy bằng một lớp attention:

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

Từ cuối và từ đầu luôn cách nhau một bước, nên câu dài bao nhiêu cũng vậy. Nói cho công bằng: bài thử này dễ với attention, vì phần tử mang đáp án trông khác hẳn phần nhiễu. Nếu nó chỉ khác ở chỗ đứng **đầu câu**, mô hình trên sẽ thua, vì không biết thứ tự.

## Bẫy thường gặp trong production

### Hai hàm PyTorch hiểu mask ngược nhau

Với `nn.MultiheadAttention`, `True` nghĩa là **che**. Với `F.scaled_dot_product_attention`, `True` nghĩa là **cho phép nhìn**. Chuyển code từ hàm này sang hàm kia mà quên đảo thì shape vẫn đúng, không có lỗi nào:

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

Bản sai làm từ số 1 chỉ nhìn thấy **tương lai**, còn từ cuối không nhìn thấy ai. Nếu chỉ cần causal mask, hãy dùng `is_causal=True` thay vì tự dựng. Dấu hiệu mask bị hở: loss lúc học thấp bất thường mà văn bản viết ra vô nghĩa.

### Một hàng bị che hết

Softmax của một hàng toàn $-\infty$ là $0/0$, ra `nan`, rồi lan ra cả mẻ qua loss. Chuyện này xảy ra khi có câu rỗng, hoặc khi thêm phần đệm bên trái. Cách phòng: lọc câu rỗng từ khâu dữ liệu, luôn cho mỗi từ nhìn chính nó, và bỏ phần đệm khỏi loss. Có phiên bản thư viện tự trả về 0 thay cho `nan`, nên đừng chờ `nan` xuất hiện mới đi tìm lỗi.

### Che sau softmax

Tính softmax xong mới nhân với 0/1 thì trông có vẻ giống, nhưng sai hai chỗ: tổng không còn bằng 1, và mẫu số đã trót cộng điểm của tương lai, nên thông tin vẫn rò rỉ. Phải cộng $-\infty$ **trước** softmax. Khi dùng `float16`, thay số viết cứng như `-1e9` bằng `torch.finfo(dtype).min`, vì kiểu này không chứa nổi $-10^9$.

### Bộ nhớ tăng theo bình phương

Lưu cả bảng $\mathbf{A}$ cho 32.000 token, 32 đầu, `float16` cần $32\,000^2 \times 32 \times 2$ byte, khoảng 65 GB cho **một** lớp. Các bản cài đặt như FlashAttention tính theo từng khối và không bao giờ lưu cả bảng. `F.scaled_dot_product_attention` tự chọn bản phù hợp. Đòi trả về trọng số (`need_weights=True`) sẽ tắt đường nhanh đó, nên chỉ bật khi gỡ lỗi.

### Coi bảng chú ý là lời giải thích

Bảng màu attention đưa vào báo cáo rất đẹp. Nhưng nó chỉ cho biết một đầu, ở một lớp, trộn từ nào nhiều. Các lớp sau có thể bỏ qua hoàn toàn. Muốn biết từ nào thật sự ảnh hưởng tới quyết định, hãy xóa hoặc thay từ đó rồi xem dự đoán có đổi không.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "loss-qua-dep",
    "prompt": "Mô hình viết văn bản đạt loss 0,02 chỉ sau vài trăm bước, loss validation cũng 0,02. Nhưng khi cho viết thật, nó lặp lại một ký tự vô nghĩa. Bạn nghi điều gì đầu tiên?",
    "options": [
      { "text": "Mô hình học vẹt tập train nên cần thêm dropout", "explanation": "Học vẹt thì loss validation phải cao hơn loss lúc học. Ở đây hai số bằng nhau." },
      { "text": "Causal mask bị hở nên mỗi từ nhìn thấy đáp án", "explanation": "Đúng. Mô hình chép từ kế tiếp chứ không đoán, nên cả hai loss đều đẹp. Khi viết thật, không có tương lai để chép, nó không biết làm gì. Hãy sửa một từ rồi xem các vị trí phía trước có đổi không.", "correct": true },
      { "text": "Learning rate quá nhỏ nên mô hình dừng quá sớm", "explanation": "Learning rate nhỏ làm loss giảm chậm, không phải thấp bất thường." },
      { "text": "Quá ít đầu attention", "explanation": "Ít đầu có thể làm chất lượng kém đi, nhưng khi đó loss cũng cao." }
    ]
  },
  {
    "id": "quen-chia-can",
    "prompt": "Bạn quên chia cho $\\sqrt{d_k}$. Mô hình với $d_k = 8$ vẫn học được, nhưng với $d_k = 512$ thì loss gần như đứng yên ngay từ đầu. Vì sao?",
    "options": [
      { "text": "Ma trận lớn hơn làm các điểm bị tràn số, nên softmax trả về toàn `nan`", "explanation": "Điểm có độ lệch chuẩn khoảng 23, còn rất xa giới hạn của `float32`." },
      { "text": "Nhiều tham số hơn nên cần nhiều dữ liệu hơn hẳn thì loss mới bắt đầu giảm", "explanation": "Thiếu dữ liệu làm validation kém, chứ không làm loss lúc học đứng yên ngay từ đầu." },
      { "text": "Điểm có độ lệch chuẩn cỡ $\\sqrt{512} \\approx 23$, softmax dồn hết vào một từ nên gradient gần 0", "explanation": "Đúng. Theo (4) độ lệch chuẩn tăng theo $\\sqrt{d_k}$, và theo (5) đạo hàm tắt khi một phần chú ý gần 1. Với $d_k = 8$ thì chỉ khoảng 2,8 nên vẫn học được.", "correct": true }
    ]
  },
  {
    "id": "tui-tu",
    "prompt": "Bộ phân loại cảm xúc gồm embedding, một lớp self-attention **không mask**, rồi lấy trung bình mọi từ. Nó cho \"ngon chứ không dở\" và \"dở chứ không ngon\" cùng một điểm. Sửa thế nào?",
    "options": [
      { "text": "Thêm thông tin vị trí vào embedding", "explanation": "Đúng. Xáo đầu vào thì đầu ra chỉ xáo theo, và phép trung bình xóa nốt thứ tự. Thêm vị trí thì cùng một từ ở hai chỗ có vector khác nhau.", "correct": true },
      { "text": "Tăng số đầu", "explanation": "Đầu nào cũng không biết thứ tự, nên nối nhiều đầu lại vẫn không biết." },
      { "text": "Xếp thêm nhiều lớp self-attention không mask", "explanation": "Lớp nào cũng có tính chất: xáo đầu vào thì đầu ra xáo theo. Trung bình cuối cùng vẫn giống nhau." },
      { "text": "Huấn luyện lâu hơn với nhiều câu phủ định", "explanation": "Hai câu cho đầu ra giống hệt nhau với **mọi** giá trị trọng số, nên thêm bao nhiêu dữ liệu cũng không tách được." }
    ]
  },
  {
    "id": "gap-doi-context",
    "prompt": "Bạn tăng độ dài đầu vào từ 4.000 lên 16.000 token. Phần tính $\\mathbf{Q}\\mathbf{K}^\\top$ và số tham số của lớp attention thay đổi thế nào?",
    "options": [
      { "text": "Khối lượng tính gấp 4, tham số gấp 4", "explanation": "Các ma trận $\\mathbf{W}$ chỉ phụ thuộc $d$, còn bảng điểm $\\mathbf{S}$ có $T^2$ ô." },
      { "text": "Khối lượng tính gấp 16, tham số không đổi", "explanation": "Đúng. $T$ gấp 4 thì $T^2$ gấp 16. Bốn ma trận trọng số có tổng $4d^2$ tham số với mọi độ dài.", "correct": true },
      { "text": "Khối lượng tính gấp 16, tham số gấp 16", "explanation": "Bảng $\\mathbf{A}$ được tính ra từ dữ liệu, không phải tham số học được." }
    ]
  }
]
```

### Bài tập

Một mẻ thật vừa có câu dài ngắn khác nhau (cần che phần đệm), vừa cần che tương lai. Viết `masked_attention(Q, K, V, lengths)` lo cả hai. Từ $i$ của câu $b$ được nhìn từ $j$ khi cả hai điều sau đúng:

$$
j \le i
\quad \text{and} \quad
j < \ell_b
$$

- $\mathbf{Q}, \mathbf{K}, \mathbf{V}$: $(B \times T \times d_k)$. $\ell_b$: độ dài thật của câu $b$, vector các độ dài: $(B)$. Mask: $(B \times T \times T)$. Chỉ số đếm từ 0.

Yêu cầu: vị trí bị che nhận đúng 0%, đầu ra ở phần đệm bằng 0, không có `nan` kể cả với câu dài 0, và thay phần đệm bằng số bất kỳ không làm đổi kết quả.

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

Luyện thêm:

- Viết code có máy chấm: [attention](/practice/attention), [tách đầu](/practice/tach-dau), [softmax không tràn số](/practice/softmax-on-dinh).
- [Bộ đề attention và Transformer](/problems/attention-transformer): tính attention bằng tay, đếm shape của multi-head.

Attention mới chỉ là một phép trộn. Bài [Kiến trúc Transformer](/lesson/kien-truc-transformer) thêm vị trí, vài lớp quen thuộc nữa, và bạn sẽ có một GPT thu nhỏ chạy được.
