## Trực giác

Một cửa hàng muốn tự động đọc đánh giá của khách. Hai câu sau dùng đúng cùng một tập từ:

- "Đồ ăn **ngon** chứ không **dở**."
- "Đồ ăn **dở** chứ không **ngon**."

Mô hình đếm từ cho hai câu này hai vector giống hệt nhau, nên phải trả về cùng một dự đoán. Thứ tự đã bị vứt bỏ ngay từ bước tạo đặc trưng.

Có thể nối vector của từng từ thành một vector dài rồi đưa vào MLP. Nhưng câu có thể có 5 từ hoặc 500 từ, còn MLP cần đầu vào cố định. Và giống như ảnh ở [bài trước](/lesson/mang-tich-chap-cnn), từ "ngon" ở vị trí 3 và "ngon" ở vị trí 30 sẽ rơi vào hai bộ trọng số không liên quan.

Hãy nghĩ cách bạn đọc một câu: từ trái sang phải, và sau mỗi từ, bạn cập nhật điều mình đang hiểu. **Recurrent neural network** (RNN, mạng hồi quy) làm đúng vậy. Nó giữ một vector gọi là **hidden state** (trạng thái ẩn), đóng vai trò bản tóm tắt của mọi thứ đã đọc. Ở mỗi bước, cùng một bộ trọng số trộn bản tóm tắt cũ với từ mới thành bản tóm tắt mới. Chuỗi dài bao nhiêu cũng chạy được.

Cái giá nằm ngay trong ý tưởng: một bản tóm tắt kích thước cố định, bị viết lại sau mỗi từ. Tới từ thứ 200, còn lại gì của từ đầu tiên? Câu hỏi này dẫn tới LSTM, rồi tới attention ở Module 4.

## Nền tảng toán học

### Embedding: từ số thứ tự tới vector

Đánh số từng từ trong từ vựng từ 0 tới $V - 1$. Con số này chỉ là nhãn: từ số 7 không "lớn hơn" từ số 3. **Word embedding** gán cho mỗi từ một vector được học, xếp thành các hàng của một ma trận:

$$
\mathbf{x}_t = \mathbf{E}^\top \mathbf{o}_t = \mathbf{E}[w_t]
\tag{1}
$$

- $\mathbf{E}$: $(V \times d)$. $w_t$: số thứ tự của từ tại vị trí $t$. $\mathbf{o}_t$: $(V)$ là vector one-hot có số 1 tại $w_t$. $\mathbf{x}_t$: $(d)$.

Hai vế bằng nhau, nhưng tra hàng $w_t$ rẻ hơn nhân ma trận rất nhiều. Trong lượt ngược, chỉ những hàng có mặt trong batch nhận gradient.

Embedding có thể học cùng mô hình, hoặc học trước từ văn bản không nhãn. Ý tưởng chung của các phương pháp như **word2vec** là: từ xuất hiện trong ngữ cảnh giống nhau thì nên có vector gần nhau. Độ gần đo bằng cosine như ở [bài 1.1](/lesson/vector-va-ma-tran).

### RNN

$$
\mathbf{h}_t = \tanh\left(\mathbf{W}_x \mathbf{x}_t + \mathbf{W}_h \mathbf{h}_{t-1} + \mathbf{b}\right),
\qquad
\mathbf{z}_t = \mathbf{W}_y \mathbf{h}_t + \mathbf{c}
\tag{2}
$$

- $\mathbf{x}_t$: $(d)$, $\mathbf{h}_t$: $(m)$, với $\mathbf{h}_0 = \mathbf{0}$. $\mathbf{z}_t$: $(K)$ là logit.
- $\mathbf{W}_x$: $(m \times d)$, $\mathbf{W}_h$: $(m \times m)$, $\mathbf{W}_y$: $(K \times m)$, $\mathbf{b}$: $(m)$, $\mathbf{c}$: $(K)$.
- Cả batch có shape $(B \times T \times d)$, với $T$ là số bước.

Cùng ba ma trận được dùng ở mọi bước, nên số tham số không phụ thuộc $T$. Tùy bài toán, ta lấy đầu ra ở bước cuối (phân loại câu) hoặc ở mọi bước (gán nhãn từng từ, đoán từ kế tiếp).

### Backpropagation through time

Trải RNN theo thời gian, ta được một mạng sâu $T$ lớp dùng chung trọng số. Backpropagation trên mạng đó gọi là **backpropagation through time** (BPTT). Gradient của một trọng số là tổng đóng góp của mọi bước. Ảnh hưởng của $\mathbf{h}_t$ tới $\mathbf{h}_T$ là một tích dài:

$$
\frac{\partial \mathbf{h}_T}{\partial \mathbf{h}_t}
= \prod_{k=T}^{t+1} \operatorname{diag}\left(1 - \mathbf{h}_k^2\right) \mathbf{W}_h
\tag{3}
$$

- Mỗi thừa số và cả tích: $(m \times m)$. $k$ giảm dần từ trái sang phải. $\mathbf{h}_k^2$ là bình phương từng phần tử.

**Cùng một** ma trận $\mathbf{W}_h$ được nhân lặp lại $T - t$ lần. Như với [eigenvector](/lesson/bien-doi-tuyen-tinh-va-eigenvector), nhân lặp lại thì eigenvalue quyết định tất cả. Thừa số của tanh không vượt quá 1, nên nếu giá trị kỳ dị lớn nhất của $\mathbf{W}_h$ nhỏ hơn 1 thì tích chắc chắn tắt dần theo cấp số nhân. Nếu $\mathbf{W}_h$ lớn, tích có thể bùng nổ. Gradient bùng nổ chữa được bằng [gradient clipping](/lesson/huan-luyen-mang-sau). Gradient tiêu biến thì không: mô hình đơn giản là không biết rằng từ đầu câu có liên quan tới loss ở cuối câu.

### LSTM

**Long short-term memory** (LSTM) thêm một vector thứ hai, **cell state** $\mathbf{c}_t$, đóng vai trò cuốn sổ ghi nhớ. Ba **cổng** (gate) có giá trị từ 0 tới 1 quyết định xóa gì, ghi gì và đọc gì. Đặt $\mathbf{u}_t = [\mathbf{h}_{t-1}; \mathbf{x}_t]$ là hai vector nối lại:

$$
\begin{aligned}
\mathbf{f}_t &= \sigma(\mathbf{W}_f \mathbf{u}_t + \mathbf{b}_f),
& \mathbf{i}_t &= \sigma(\mathbf{W}_i \mathbf{u}_t + \mathbf{b}_i) \\
\mathbf{o}_t &= \sigma(\mathbf{W}_o \mathbf{u}_t + \mathbf{b}_o),
& \mathbf{g}_t &= \tanh(\mathbf{W}_g \mathbf{u}_t + \mathbf{b}_g) \\
\mathbf{c}_t &= \mathbf{f}_t \odot \mathbf{c}_{t-1} + \mathbf{i}_t \odot \mathbf{g}_t,
& \mathbf{h}_t &= \mathbf{o}_t \odot \tanh(\mathbf{c}_t)
\end{aligned}
\tag{4}
$$

- $\mathbf{u}_t$: $(m + d)$. Bốn ma trận $\mathbf{W}$: $(m \times (m + d))$. Bốn bias và mọi vector còn lại: $(m)$.
- $\mathbf{f}_t$: cổng quên. $\mathbf{i}_t$: cổng ghi. $\mathbf{o}_t$: cổng đọc. $\mathbf{g}_t$: nội dung đề nghị ghi vào.

Chìa khóa là dấu cộng ở dòng thứ ba. Cell state được **sửa thêm** chứ không bị viết lại, nên theo đường đi thẳng qua $\mathbf{c}$:

$$
\frac{\partial \mathbf{c}_t}{\partial \mathbf{c}_{t-1}} \approx \operatorname{diag}(\mathbf{f}_t)
\tag{5}
$$

- Ma trận chéo $(m \times m)$. Dấu xấp xỉ vì ta bỏ qua các đường gián tiếp qua $\mathbf{h}_{t-1}$.

Khi cổng quên gần 1, gradient đi qua gần như nguyên vẹn. Đây là cùng ý tưởng với residual connection của bài trước: để một đường cộng cho tín hiệu đi. LSTM kéo dài trí nhớ rất nhiều, nhưng $0.95^{100} \approx 0.006$, nên nó vẫn có giới hạn.

**GRU** là bản gọn hơn: gộp cell state với hidden state và chỉ dùng hai cổng. Nó có ba khối trọng số thay vì bốn, tức ít hơn một phần tư số tham số, và chất lượng thường tương đương.

### Sequence-to-sequence và nút cổ chai

Dịch máy nhận một chuỗi và trả về một chuỗi khác, độ dài khác. Mô hình **sequence-to-sequence** (seq2seq) dùng hai RNN: **encoder** đọc câu nguồn, và trạng thái cuối của nó khởi động **decoder**, mạng sinh ra từng từ của câu đích:

$$
\mathbf{s}_0 = \mathbf{h}_T,
\qquad
\mathbf{s}_j = \operatorname{RNN}(\mathbf{y}_{j-1}, \mathbf{s}_{j-1})
\tag{6}
$$

- $\mathbf{h}_T, \mathbf{s}_j$: $(m)$. $\mathbf{y}_{j-1}$: $(d)$ là embedding của từ đích liền trước.

Lúc huấn luyện, decoder thường nhận từ đúng trong đáp án làm $\mathbf{y}_{j-1}$, gọi là **teacher forcing**. Lúc sử dụng, nó phải dùng từ do chính mình vừa sinh ra.

Toàn bộ câu nguồn, dài 5 hay 50 từ, phải chui qua một vector $m$ chiều. Đó là **nút cổ chai**. **Attention** bỏ nút này: ở mỗi bước, decoder nhìn lại **mọi** trạng thái $\mathbf{h}_1, \dots, \mathbf{h}_T$ và lấy trung bình có trọng số, với trọng số tùy vào điều nó đang cần. Transformer đi thêm một bước, bỏ luôn phần hồi quy. Module 4 bắt đầu từ đó.

## Trực quan hóa và video

![Trái: độ lớn ảnh hưởng của trạng thái cách đây k bước, thang log. RNN với trọng số nhỏ tắt rất nhanh, trọng số lớn hơn tắt chậm hơn, còn đường cell state của LSTM với cổng quên 0,98 gần như đi ngang. Phải: sơ đồ sequence-to-sequence, encoder đọc bốn từ rồi dồn tất cả vào một vector duy nhất nối sang decoder.](/images/tri-nho-rnn-va-nut-co-chai.svg)

**Tự thử:**

1. Ở hình trái, đường RNN tắt nhanh nhất còn khoảng bao nhiêu phần ảnh hưởng sau 20 bước? Với cổng quên 0,98, tính $0.98^{20}$ và so hai con số.
2. RNN cần học quy tắc "động từ tiếng Anh chia theo chủ ngữ cách đó 3 từ". Còn "đóng ngoặc đã mở cách đó 200 ký tự" thì sao? Kiểu nào cần LSTM?
3. Xem trước Module 4: mở [Playground](/playground?id=self-attention) và chọn một câu mẫu. Từ đầu câu và từ cuối câu cách nhau bao nhiêu bước trong attention?

### Video tham khảo

```video
{
  "title": "Recurrent Neural Networks (RNNs), Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "AsNTP8Kwu80",
  "searchQuery": "StatQuest Recurrent Neural Networks RNNs clearly explained"
}
```

```video
{
  "title": "Long Short-Term Memory (LSTM), Clearly Explained",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "YCzL96nL7j0",
  "searchQuery": "StatQuest Long Short-Term Memory LSTM clearly explained"
}
```

```video
{
  "title": "CS224N: Recurrent Neural Networks and Language Models",
  "source": "Stanford University, Christopher Manning",
  "searchQuery": "Stanford CS224N recurrent neural networks language models Christopher Manning lecture"
}
```

## Code thực hành

### Embedding và thứ tự từ

```python title="Tra bảng bằng nhân one-hot, và túi từ mất thứ tự"
import numpy as np

first = "đồ ăn ngon chứ không dở".split()
second = "đồ ăn dở chứ không ngon".split()
vocab = {word: i for i, word in enumerate(sorted(set(first)))}
a = np.array([vocab[word] for word in first])  # shape: (6,)
b = np.array([vocab[word] for word in second])

rng = np.random.default_rng(0)
E = rng.normal(size=(len(vocab), 4))  # shape: (V, d) = (6, 4)
one_hot = np.eye(len(vocab))[a]  # shape: (6, 6)
print("tra bảng bằng nhân one-hot:", np.allclose(E[a], one_hot @ E))
print("trung bình từ giống nhau:  ", np.allclose(E[a].mean(0),
                                                 E[b].mean(0)))

Wx, Wh = rng.normal(size=(5, 4)), rng.normal(0, 0.4, (5, 5))


def read(ids: np.ndarray) -> np.ndarray:
    """Trạng thái cuối của RNN, công thức (2) với b = 0."""
    h = np.zeros(5)
    for x in E[ids]:  # từng từ, từ trái sang phải
        h = np.tanh(Wx @ x + Wh @ h)
    return h


print("trạng thái RNN giống nhau: ", np.allclose(read(a), read(b)))
```

```output
tra bảng bằng nhân one-hot: True
trung bình từ giống nhau:   True
trạng thái RNN giống nhau:  False
```

### Embedding học từ ngữ cảnh

Không cần nhãn, chỉ cần đếm xem từ nào hay đứng cạnh từ nào. Ma trận đếm được chuẩn hóa thành **PPMI** (mức độ hai từ đi cùng nhau nhiều hơn ngẫu nhiên), rồi nén bằng SVD như ở [bài PCA](/lesson/kmeans-va-pca).

```python title="Vector từ bằng đồng xuất hiện và SVD"
import numpy as np

food, drink = ["phở", "cơm", "bánh_mì"], ["trà", "cà_phê", "sữa"]
city = ["huế", "đà_nẵng", "hà_nội"]
rng = np.random.default_rng(0)
sentences = []
for _ in range(3000):  # văn bản mô phỏng: ba kiểu câu
    who = rng.choice(["tôi", "anh", "chị", "bạn"])
    sentences += [[who, "ăn", rng.choice(food), "rất", "ngon"],
                  [who, "uống", rng.choice(drink), "rất", "ngon"],
                  [who, "đi", rng.choice(city), "hôm", "qua"]]

vocab = sorted({word for sentence in sentences for word in sentence})
index = {word: i for i, word in enumerate(vocab)}
counts = np.zeros((len(vocab), len(vocab)))
for sentence in sentences:
    ids = [index[word] for word in sentence]
    for i, center in enumerate(ids):
        for j in range(max(0, i - 2), min(len(ids), i + 3)):  # cửa sổ 2
            if i != j:
                counts[center, ids[j]] += 1

p = counts / counts.sum()
expected = p.sum(1, keepdims=True) * p.sum(0, keepdims=True)
ppmi = np.log(np.maximum(p / expected, 1))  # giữ phần dương
U, s, _ = np.linalg.svd(ppmi)
E = U[:, :8] * np.sqrt(s[:8])  # vector 8 chiều, shape: (V, 8)
E /= np.linalg.norm(E, axis=1, keepdims=True)  # để tích là cosine


def cosine(a: str, b: str) -> float:
    return float(E[index[a]] @ E[index[b]])


for pair in (("phở", "cơm"), ("phở", "trà"), ("phở", "huế"),
             ("trà", "cà_phê")):
    print(f"{pair[0]:3s} và {pair[1]:6s}: {cosine(*pair):.2f}")
```

```output
phở và cơm   : 1.00
phở và trà   : 0.30
phở và huế   : 0.10
trà và cà_phê: 1.00
```

"Phở" và "cơm" chưa từng đứng cùng câu, nhưng có ngữ cảnh giống nhau nên vector gần trùng nhau. "Phở" và "trà" giống nhau một phần, vì cả hai cùng đi với "rất ngon" nhưng khác động từ. Đây là văn bản mô phỏng rất sạch. Với văn bản thật, bạn cần hàng triệu câu và kết quả nhiễu hơn.

### RNN và BPTT từ đầu

```python title="Công thức (2), (3) và gradient check"
import numpy as np

Params = dict[str, np.ndarray]


def run(p: Params, X: np.ndarray, target: np.ndarray
        ) -> tuple[float, Params, np.ndarray]:
    """X: (T, d). Loss = nửa bình phương sai số ở bước cuối."""
    T, m = len(X), len(p["b"])
    H = np.zeros((T + 1, m))  # H[0] là trạng thái ban đầu
    for t in range(T):
        H[t + 1] = np.tanh(p["Wx"] @ X[t] + p["Wh"] @ H[t] + p["b"])
    error = H[T] - target  # shape: (m,)

    grads = {name: np.zeros_like(value) for name, value in p.items()}
    norms = np.zeros(T)  # độ lớn gradient của loss theo từng h_t
    dh = error  # gradient của loss theo h_T
    for t in reversed(range(T)):
        norms[t] = np.linalg.norm(dh)
        delta = dh * (1 - H[t + 1] ** 2)  # đi qua tanh, shape: (m,)
        grads["Wx"] += np.outer(delta, X[t])  # cộng dồn qua mọi bước
        grads["Wh"] += np.outer(delta, H[t])
        grads["b"] += delta
        dh = p["Wh"].T @ delta  # lùi một bước thời gian
    return 0.5 * float(error @ error), grads, norms


rng = np.random.default_rng(0)
d, m = 3, 16
X, target = rng.normal(0, 0.3, (40, d)), rng.normal(size=m)
Q = np.linalg.qr(rng.normal(size=(m, m)))[0]  # ma trận trực giao

params = {"Wx": rng.normal(0, 0.3, (m, d)), "Wh": 0.9 * Q,
          "b": np.zeros(m)}
_, grads, _ = run(params, X, target)
worst, h = 0.0, 1e-6
for name, value in params.items():
    for at in list(np.ndindex(value.shape))[::7]:  # thử một phần
        original, sides = value[at], []
        for sign in (1, -1):
            value[at] = original + sign * h
            sides.append(run(params, X, target)[0])
        value[at] = original
        numeric = (sides[0] - sides[1]) / (2 * h)
        worst = max(worst, abs(numeric - grads[name][at]))
print("gradient check, lệch dưới 1e-7:", worst < 1e-7)

print("độ lớn W_h    h_40      h_30      h_1")
for scale in (0.5, 0.9, 1.0):
    params["Wh"] = scale * Q  # mọi giá trị kỳ dị bằng scale
    _, _, norms = run(params, X, target)
    print(f"{scale:8.1f}   {norms[39]:.1e}   {norms[29]:.1e}   "
          f"{norms[0]:.1e}")
```

```output
gradient check, lệch dưới 1e-7: True
độ lớn W_h    h_40      h_30      h_1
     0.5   3.4e+00   2.6e-03   1.8e-12
     0.9   3.2e+00   5.0e-01   2.6e-03
     1.0   3.2e+00   1.0e+00   7.5e-02
```

Ngay cả khi mọi giá trị kỳ dị của $\mathbf{W}_h$ bằng đúng 1, đạo hàm của tanh vẫn làm gradient co lại dần.

### LSTM từ đầu, đối chiếu với PyTorch

```python no-run title="Công thức (4) khớp với nn.LSTM"
import numpy as np
import torch
from torch import nn


def sigmoid(z: np.ndarray) -> np.ndarray:
    return 1 / (1 + np.exp(-z))


def lstm(X: np.ndarray, W: np.ndarray, b: np.ndarray) -> np.ndarray:
    """X: (T, d), W: (4m, d + m), b: (4m,). Trả về mọi h_t, (T, m)."""
    m = len(b) // 4
    h, c = np.zeros(m), np.zeros(m)
    outputs = []
    for x in X:
        # Một phép nhân cho cả bốn khối, rồi cắt ra. Thứ tự của PyTorch
        i, f, g, o = np.split(W @ np.concatenate([x, h]) + b, 4)
        c = sigmoid(f) * c + sigmoid(i) * np.tanh(g)  # quên và ghi
        h = sigmoid(o) * np.tanh(c)  # đọc
        outputs.append(h)
    return np.array(outputs)


torch.manual_seed(0)
d, m, T = 3, 5, 7
layer = nn.LSTM(d, m, batch_first=True).double()
x = torch.randn(1, T, d, dtype=torch.float64)  # (B, T, d)
expected, (h_n, c_n) = layer(x)
W = torch.cat([layer.weight_ih_l0, layer.weight_hh_l0], dim=1)
b = layer.bias_ih_l0 + layer.bias_hh_l0  # PyTorch tách bias làm hai
mine = lstm(x[0].numpy(), W.detach().numpy(), b.detach().numpy())
print("output:", tuple(expected.shape), "| h_n:", tuple(h_n.shape))
print("khớp:", np.allclose(mine, expected[0].detach().numpy()))
for kind in (nn.RNN, nn.GRU, nn.LSTM):
    size = sum(p.numel() for p in kind(100, 128).parameters())
    print(f"{kind.__name__:4s}: {size} tham số")
```

```output
output: (1, 7, 5) | h_n: (1, 1, 5)
khớp: True
RNN : 29440 tham số
GRU : 88320 tham số
LSTM: 117760 tham số
```

### Ai nhớ được từ đầu tiên?

Bài thử tối giản cho trí nhớ dài: phần tử đầu tiên của chuỗi là nhãn (một trong bốn loại), mọi phần tử sau chỉ là nhiễu. Đoán bừa đúng 25%.

```python no-run title="RNN và LSTM khi khoảng cách tăng dần"
import torch
from torch import nn


class Reader(nn.Module):
    def __init__(self, kind: str, m: int = 32) -> None:
        super().__init__()
        self.embed = nn.Embedding(8, 16)  # 4 nhãn và 4 loại nhiễu
        layer = {"RNN": nn.RNN, "LSTM": nn.LSTM}[kind]
        self.rnn = layer(16, m, batch_first=True)
        if kind == "LSTM":  # cổng quên mở sẵn: tổng hai bias bằng 2
            with torch.no_grad():
                self.rnn.bias_ih_l0[m : 2 * m] = 1.0
                self.rnn.bias_hh_l0[m : 2 * m] = 1.0
        self.head = nn.Linear(m, 4)

    def forward(self, ids: torch.Tensor) -> torch.Tensor:
        output, _ = self.rnn(self.embed(ids))  # (B, T, m)
        return self.head(output[:, -1])  # chỉ dùng bước cuối


def make(n: int, T: int) -> tuple[torch.Tensor, torch.Tensor]:
    ids = torch.randint(4, 8, (n, T))  # nhiễu
    ids[:, 0] = torch.randint(0, 4, (n,))  # nhãn nằm ở đầu
    return ids, ids[:, 0]


def score(kind: str, T: int) -> float:
    """Huấn luyện 500 bước rồi đo trên 2.000 chuỗi mới."""
    torch.manual_seed(0)
    model = Reader(kind)
    optimizer = torch.optim.Adam(model.parameters(), lr=3e-3)
    for _ in range(500):
        ids, y = make(64, T)
        loss = nn.functional.cross_entropy(model(ids), y)
        optimizer.zero_grad()
        loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        optimizer.step()
    ids, y = make(2000, T)
    with torch.no_grad():
        return (model(ids).argmax(1) == y).float().mean().item()


lengths = (5, 20, 60, 120)
print("độ dài", *(f"{T:6d}" for T in lengths))
for kind in ("RNN", "LSTM"):
    print(f"{kind:6s}", *(f"{score(kind, T):6.2f}" for T in lengths))
```

```output
độ dài      5     20     60    120
RNN      1.00   0.23   0.26   0.25
LSTM     1.00   1.00   0.50   0.24
```

RNN thường đã đoán bừa từ độ dài 20. LSTM nhớ hoàn hảo ở độ dài 20, chỉ còn đúng một nửa ở 60, và cũng đoán bừa ở 120. Nó đẩy giới hạn ra xa chứ không xóa bỏ. Học lâu hơn sẽ cải thiện con số ở 60, nhưng tín hiệu ban đầu càng yếu thì càng cần nhiều bước để mô hình phát hiện ra quy luật.

## Bẫy thường gặp trong production

### Trạng thái cuối bị padding làm bẩn

Để gom câu dài ngắn khác nhau vào một batch, ta thêm token đệm (padding) vào cuối câu ngắn. RNN không biết đó là phần đệm, nên cứ tiếp tục cập nhật trạng thái.

```python no-run title="Cùng một câu, kết quả phụ thuộc câu đi kèm"
import torch
from torch import nn
from torch.nn.utils.rnn import pack_padded_sequence

torch.manual_seed(0)
embed = nn.Embedding(10, 8, padding_idx=0)  # số 0 là phần đệm
rnn = nn.GRU(8, 6, batch_first=True)
short = torch.tensor([[3, 7, 2]])
alone = rnn(embed(short))[1][0, 0]  # trạng thái cuối khi đứng một mình

batch = torch.tensor([[3, 7, 2, 0, 0, 0, 0], [5, 1, 4, 9, 8, 6, 2]])
lengths = torch.tensor([3, 7])
naive = rnn(embed(batch))[0][0, -1]  # lấy bước cuối của batch
packed = pack_padded_sequence(embed(batch), lengths, batch_first=True,
                              enforce_sorted=False)
fixed = rnn(packed)[1][0, 0]  # dừng đúng ở độ dài thật
print("lấy bước cuối, khớp:", torch.allclose(naive, alone, atol=1e-6))
print("dùng packed, khớp:  ", torch.allclose(fixed, alone, atol=1e-6))
```

```output
lấy bước cuối, khớp: False
dùng packed, khớp:   True
```

Lỗi này khiến dự đoán của một câu đổi theo câu dài nhất trong cùng batch, và batch size 1 trên server cho kết quả khác lúc đánh giá. Nó cũng có ở Transformer, nơi cách sửa là attention mask.

### Quên cắt đồ thị giữa các đoạn

Với chuỗi rất dài, ta chia thành đoạn và mang trạng thái từ đoạn này sang đoạn sau, gọi là **truncated BPTT**. Nếu mang nguyên trạng thái, PyTorch cố lan gradient về đoạn trước, nơi đồ thị đã bị giải phóng, và báo lỗi "Trying to backward through the graph a second time". Thêm `retain_graph=True` theo gợi ý của thông báo thì hết lỗi, nhưng bộ nhớ và thời gian mỗi bước tăng mãi. Cách đúng là cắt đồ thị nhưng giữ giá trị: `h = h.detach()` ở đầu mỗi đoạn. Và nhớ đặt trạng thái về 0 khi sang tài liệu mới, nếu không nội dung của khách hàng này sẽ ảnh hưởng tới dự đoán cho khách hàng khác.

### Từ mới và từ vựng lệch phiên bản

Từ vựng được xây từ tập train. Trên thực tế luôn có từ chưa gặp: tên sản phẩm mới, lỗi gõ, chữ viết tắt. Cần một token `<unk>` dành cho chúng, và mô hình phải thấy `<unk>` lúc học, ví dụ bằng cách thay các từ hiếm. Nguy hiểm hơn là xây lại từ vựng khi triển khai: thứ tự đổi thì số 7 không còn là từ cũ, embedding bị tra nhầm hàng, và không có lỗi nào được báo. Hãy lưu từ vựng **cùng file** với trọng số. Tokenizer ở Module 4 giải quyết từ mới bằng cách chia từ thành mảnh nhỏ.

### Teacher forcing che giấu lỗi tích lũy

Lúc huấn luyện, decoder luôn nhận từ đúng ở bước trước. Lúc sử dụng, nó nhận từ do mình sinh ra. Một từ sai đưa nó vào tình huống chưa từng gặp, và lỗi chồng lên lỗi. Dấu hiệu là loss trên validation rất đẹp nhưng câu sinh ra lặp hoặc lạc đề. Dự báo chuỗi thời gian nhiều bước gặp đúng vấn đề này. Hãy đánh giá bằng cách cho mô hình **tự chạy** như lúc sử dụng, đừng chỉ nhìn loss của teacher forcing.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "nho-30-buoc",
    "prompt": "RNN dự báo lượng điện theo giờ học tốt ảnh hưởng của 3 giờ gần nhất, nhưng bỏ qua quy luật lặp lại sau 168 giờ (một tuần). Gradient không hề bùng nổ. Cách nào nhắm đúng nguyên nhân?",
    "options": [
      { "text": "Thêm gradient clipping", "explanation": "Clipping chỉ xử lý gradient quá lớn. Ở đây gradient từ 168 bước trước đã tắt gần hết." },
      { "text": "Đưa thẳng giá trị cách đây 168 giờ vào làm đặc trưng, hoặc dùng LSTM", "explanation": "Đúng. Theo (3), ảnh hưởng giảm theo cấp số nhân của khoảng cách. Đặc trưng trễ rút khoảng cách từ 168 bước xuống 0. LSTM giúp thêm, nhưng 168 bước vẫn là xa. Khi đã biết chu kỳ, đặc trưng trễ là cách đơn giản và chắc chắn hơn.", "correct": true },
      { "text": "Tăng learning rate để gradient nhỏ có tác dụng", "explanation": "Phần gradient từ các bước gần cũng tăng theo, nên tỉ lệ giữa gần và xa không đổi." },
      { "text": "Tăng số tham số bằng cách mở rộng hidden state", "explanation": "Vector rộng hơn chứa được nhiều hơn, nhưng gradient vẫn đi qua cùng số phép nhân." }
    ]
  },
  {
    "id": "batch-size-doi-ket-qua",
    "prompt": "Mô hình GRU phân loại câu cho accuracy 91% khi đánh giá với batch 1, nhưng 84% với batch 64. Mô hình đã ở chế độ `eval()`. Nguyên nhân khả dĩ nhất?",
    "options": [
      { "text": "Dropout vẫn đang bật", "explanation": "`eval()` đã tắt dropout, và dropout không phụ thuộc batch size." },
      { "text": "Batch lớn làm mất độ chính xác số học", "explanation": "Sai lệch do làm tròn cỡ $10^{-6}$, không thể đổi 7 điểm accuracy." },
      { "text": "Mô hình lấy trạng thái ở bước cuối của batch, gồm cả phần đệm", "explanation": "Đúng. Với batch 1 không có phần đệm. Với batch 64, câu ngắn bị xử lý thêm nhiều token đệm trước khi lấy trạng thái. Dùng `pack_padded_sequence` hoặc lấy đầu ra tại vị trí `lengths - 1`.", "correct": true }
    ]
  },
  {
    "id": "cong-quen",
    "prompt": "Trong LSTM, nếu cổng quên luôn bằng 1 và cổng ghi luôn bằng 0 thì cell state làm gì?",
    "options": [
      { "text": "Giữ nguyên giá trị cũ mãi mãi, và gradient đi qua không đổi", "explanation": "Đúng. Theo (4), $\\mathbf{c}_t = \\mathbf{c}_{t-1}$. Đây là trạng thái nhớ hoàn hảo, và là lý do người ta hay khởi tạo bias của cổng quên là số dương.", "correct": true },
      { "text": "Bị xóa về 0 sau mỗi bước", "explanation": "Tên gọi dễ gây nhầm: $\\mathbf{f}_t$ là tỉ lệ được **giữ lại**. Giá trị 0 mới là xóa." },
      { "text": "Trở thành một RNN thường", "explanation": "RNN thường viết lại toàn bộ trạng thái ở mỗi bước. Ở đây không có gì được viết." }
    ]
  },
  {
    "id": "dich-cau-dai",
    "prompt": "Mô hình seq2seq LSTM dịch tốt câu dưới 15 từ, nhưng chất lượng giảm mạnh khi câu dài hơn 40 từ, dù tập train có nhiều câu dài. Thay đổi nào nhắm đúng vào kiến trúc?",
    "options": [
      { "text": "Huấn luyện thêm với nhiều câu ngắn", "explanation": "Mô hình đã làm tốt câu ngắn. Vấn đề nằm ở câu dài." },
      { "text": "Bỏ embedding và dùng one-hot để giữ đủ thông tin từng từ", "explanation": "Thông tin mất ở vector tóm tắt cuối encoder, không phải ở lớp embedding." },
      { "text": "Thêm attention để decoder nhìn lại mọi trạng thái của encoder", "explanation": "Đúng. Mọi câu, dài hay ngắn, đều phải nén vào một vector $m$ chiều. Attention cho decoder truy cập thẳng từng vị trí nên không còn nút cổ chai.", "correct": true }
    ]
  }
]
```

### Bài tập

Viết RNN xử lý cả batch có phần đệm mà không cần tách từng câu. Ý tưởng: ở mỗi bước, câu nào đã hết thì **giữ nguyên** trạng thái cũ.

$$
\mathbf{H}_t = \mathbf{m}_t \odot \tanh\left(\mathbf{X}_t \mathbf{W}_x^\top + \mathbf{H}_{t-1}\mathbf{W}_h^\top + \mathbf{b}^\top\right)
+ (1 - \mathbf{m}_t) \odot \mathbf{H}_{t-1}
$$

- $\mathbf{X}_t$: $(B \times d)$, $\mathbf{H}_t$: $(B \times m)$. $\mathbf{m}_t$: $(B \times 1)$, bằng 1 nếu câu còn từ ở bước $t$, ngược lại bằng 0.
- $\mathbf{W}_x$: $(m \times d)$, $\mathbf{W}_h$: $(m \times m)$, $\mathbf{b}$: $(m)$, như trong (2).

Viết `last_states(X, lengths, Wx, Wh, b)` và kiểm tra rằng kết quả trùng với việc chạy riêng từng câu, đồng thời không đổi khi phần đệm chứa giá trị bất kỳ.

````solution title="Lời giải"
Mặt nạ của mọi bước tính được bằng một phép broadcasting: so `np.arange(T)` với `lengths` thành ma trận $(B \times T)$. Hai vế của công thức là cách viết lựa chọn từng hàng, và `np.where` làm đúng việc đó.

```python title="RNN có mặt nạ, xử lý cả batch"
import numpy as np


def last_states(X: np.ndarray, lengths: np.ndarray, Wx: np.ndarray,
                Wh: np.ndarray, b: np.ndarray) -> np.ndarray:
    """X: (B, T, d), lengths: (B,). Trả về (B, m)."""
    B, T, _ = X.shape
    alive = np.arange(T) < lengths[:, None]  # shape: (B, T)
    H = np.zeros((B, len(b)))
    for t in range(T):
        new = np.tanh(X[:, t] @ Wx.T + H @ Wh.T + b)  # (B, m)
        H = np.where(alive[:, t : t + 1], new, H)  # hết câu thì giữ
    return H


rng = np.random.default_rng(0)
d, m = 4, 6
Wx, b = rng.normal(size=(m, d)), rng.normal(size=m)
Wh = rng.normal(0, 0.3, (m, m))
lengths = np.array([3, 8, 1, 5])
X = rng.normal(size=(4, 8, d))  # phần đệm đang là số ngẫu nhiên
batched = last_states(X, lengths, Wx, Wh, b)

alone = np.concatenate([  # chạy riêng từng câu, đã cắt phần đệm
    last_states(X[i : i + 1, :n], np.array([n]), Wx, Wh, b)
    for i, n in enumerate(lengths)])
print("shape:", batched.shape, "| khớp chạy riêng:",
      np.allclose(batched, alone))

X[np.arange(8) >= lengths[:, None]] = 1e6  # đổi phần đệm
print("không phụ thuộc phần đệm:",
      np.allclose(batched, last_states(X, lengths, Wx, Wh, b)))
```

```output
shape: (4, 6) | khớp chạy riêng: True
không phụ thuộc phần đệm: True
```

Phép thử thứ hai đáng đưa vào bộ test của mọi mô hình chuỗi: thay phần đệm bằng giá trị vô lý, và đầu ra không được đổi. Nó bắt được lỗi padding ở RNN, và cả lỗi thiếu mask ở Transformer.
````

### Mang theo sang Module 4

- Embedding là tra bảng, và từ có ngữ cảnh giống nhau thì có vector gần nhau.
- RNN nhân cùng một ma trận qua mọi bước nên quên theo cấp số nhân. LSTM thêm một đường cộng do các cổng điều khiển.
- Một vector tóm tắt duy nhất là nút cổ chai của seq2seq.

RNN còn một giới hạn: phải tính lần lượt từng bước nên không tận dụng hết GPU. Hết Module 3, bạn đã có backpropagation, vòng lặp huấn luyện, normalization, residual connection và embedding. Bài [Self-attention](/lesson/self-attention) ghép chúng với một ý tưởng mới: để mỗi từ nhìn thẳng vào mọi từ khác.
