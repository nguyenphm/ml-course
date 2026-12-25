## Trực giác

Trò chơi truyền tin: ba mươi người đứng thành hàng, người đầu thì thầm một câu, mỗi người nhắc lại cho người kế tiếp. Nếu ai cũng nói nhỏ hơn một chút so với những gì mình nghe, tới người thứ mười chỉ còn hơi thở. Nếu ai cũng nói to hơn một chút, cuối hàng là tiếng hét chói tai không còn nghe ra chữ. Muốn câu nói đi hết hàng, mỗi người phải giữ âm lượng **gần đúng bằng** mức mình nhận được.

Mạng nơ-ron sâu là hàng người đó, và tín hiệu phải đi hai lần: giá trị đi xuôi, gradient đi ngược. Mỗi lớp nhân tín hiệu với một ma trận. Nhân 0,7 lần qua 30 lớp còn khoảng $2 \cdot 10^{-5}$. Nhân 1,5 lần qua 30 lớp thành khoảng 190.000. Trường hợp đầu là **vanishing gradient** (gradient tiêu biến): loss đứng yên. Trường hợp sau là **exploding gradient** (gradient bùng nổ): loss thành `nan`.

Các công cụ trong bài đều nhằm giữ quá trình học ổn định, mỗi thứ ở một chỗ:

- **Khởi tạo** chọn âm lượng ban đầu cho từng người.
- **Normalization** đặt giữa hàng những người chỉnh lại âm lượng.
- **Lịch learning rate**, **gradient clipping** giữ cho mỗi bước cập nhật không quá đà.
- **Dropout** xử lý một chuyện khác: mạng học thuộc lòng.

Cuối bài là một quy trình chẩn đoán khi loss không giảm.

## Nền tảng toán học

### Phương sai đi qua một lớp

Xét một neuron $z = \sum_{j=1}^{d} w_j h_j$. Các $w_j$ độc lập, trung bình 0, phương sai $\operatorname{Var}(w)$, và độc lập với đầu vào. Khi đó

$$
\operatorname{Var}(z) = d \cdot \operatorname{Var}(w) \cdot \mathbb{E}[h^2]
\tag{1}
$$

- $z$: vô hướng. $\mathbf{w}, \mathbf{h}$: $(d)$, với $d$ là số đầu vào của lớp, còn gọi là **fan-in**.

Qua nhiều lớp, thừa số $d \cdot \operatorname{Var}(w)$ được nhân lặp lại. Muốn tín hiệu giữ nguyên độ lớn thì thừa số đó phải bằng đúng một con số, tùy hàm kích hoạt:

- Với hàm gần như đồng nhất quanh 0 như tanh, $\mathbb{E}[h^2] \approx \operatorname{Var}(z_{\text{prev}})$, nên cần $\operatorname{Var}(w) = 1/d$. Bản **Xavier** (hay Glorot) lấy trung bình của hai chiều xuôi và ngược: $\operatorname{Var}(w) = 2 / (d_{\text{in}} + d_{\text{out}})$.
- ReLU bỏ đi nửa âm, nên $\mathbb{E}[h^2] = \frac{1}{2}\operatorname{Var}(z_{\text{prev}})$. Bù lại bằng cách gấp đôi. Đó là khởi tạo **He** (hay Kaiming):

$$
w \sim \mathcal{N}\!\left(0,\ \frac{2}{d}\right)
\tag{2}
$$

Đây chính là `np.sqrt(2 / d)` đã dùng ở bài 3.1. Với $d = 256$, độ lệch chuẩn đúng là khoảng $0.088$. Lấy $0.05$ hay $0.15$ trông cũng hợp lý, nhưng sau 30 lớp thì khác nhau một trời một vực.

### Batch normalization

Khởi tạo chỉ đúng ở bước 0. Sau đó trọng số thay đổi. **Batch normalization** (BN) chuẩn hóa lại ở mọi bước. Với một batch $\mathbf{Z}$, tính trung bình và phương sai **của từng đặc trưng, dọc theo batch**:

$$
\begin{aligned}
\mu_j &= \frac{1}{B}\sum_{i=1}^{B} Z_{ij},
\qquad
s_j^2 = \frac{1}{B}\sum_{i=1}^{B} (Z_{ij} - \mu_j)^2 \\
\hat{Z}_{ij} &= \frac{Z_{ij} - \mu_j}{\sqrt{s_j^2 + \epsilon}},
\qquad
\operatorname{BN}(\mathbf{Z})_{ij} = \gamma_j \hat{Z}_{ij} + \beta_j
\end{aligned}
\tag{3}
$$

- $\mathbf{Z}, \hat{\mathbf{Z}}$: $(B \times m)$. $\boldsymbol{\mu}, \mathbf{s}^2, \boldsymbol{\gamma}, \boldsymbol{\beta}$: $(m)$. $\epsilon$: hằng số nhỏ, thường $10^{-5}$.
- $\boldsymbol{\gamma}$ và $\boldsymbol{\beta}$ được học, để mạng tự chọn lại thang đo và vị trí nếu cần.

Khi dự đoán, ta không muốn kết quả của một mẫu phụ thuộc vào các mẫu đi cùng, và nhiều khi chỉ có một mẫu. Vì vậy lúc huấn luyện, BN giữ thêm trung bình trượt của $\boldsymbol{\mu}$ và $\mathbf{s}^2$:

$$
\boldsymbol{\mu}_{\text{run}} \leftarrow 0.9\,\boldsymbol{\mu}_{\text{run}} + 0.1\,\boldsymbol{\mu}
\tag{4}
$$

- Mọi vector: $(m)$. $\mathbf{s}^2$ được cập nhật tương tự. Hệ số 0,1 là tham số `momentum` của PyTorch.

Ở chế độ `eval()`, BN dùng các giá trị đã lưu. Như vậy BN có **hai hành vi khác nhau**, và đó là nguồn của rất nhiều lỗi.

### Layer normalization

**Layer normalization** (LN) dùng cùng công thức nhưng tính trung bình **theo từng mẫu, dọc theo các đặc trưng**. Với hàng $i$, $\mu_i = \frac{1}{m}\sum_j Z_{ij}$.

| | Batch norm | Layer norm |
|---|---|---|
| Tính thống kê trên | cột, qua các mẫu | hàng, qua các đặc trưng |
| Phụ thuộc mẫu khác trong batch | Có | Không |
| Train khác eval | Có | Không |
| Batch nhỏ, chuỗi dài ngắn khác nhau | Kém ổn định | Không ảnh hưởng |
| Dùng nhiều ở | CNN | Transformer, RNN |

### Dropout

**Dropout** tắt ngẫu nhiên mỗi neuron với xác suất $p$ trong lúc huấn luyện. Neuron không thể trông cậy vào một "đồng nghiệp" cố định, nên mạng khó học thuộc các tổ hợp quá riêng biệt:

$$
\tilde{h}_j = \frac{r_j}{1 - p}\, h_j,
\qquad
r_j \sim \operatorname{Bernoulli}(1 - p)
\tag{5}
$$

- $\mathbf{h}, \mathbf{r}, \tilde{\mathbf{h}}$: $(m)$. $p \in [0, 1)$: vô hướng.

Phép chia cho $1 - p$ giữ $\mathbb{E}[\tilde{h}_j] = h_j$, nên lúc dự đoán chỉ cần bỏ dropout đi. Dropout là regularization: nó thường làm train loss cao hơn để đổi lấy khoảng cách train và validation nhỏ hơn. Nếu mạng còn underfitting, dropout làm mọi thứ tệ hơn.

### Lịch learning rate và gradient clipping

Lúc đầu trọng số còn ngẫu nhiên, và ước lượng của Adam chưa đáng tin, nên bước dài rất nguy hiểm. Về cuối, bước dài khiến ta nhảy quanh đáy. **Learning rate schedule** phổ biến nhất hiện nay là **warmup** tuyến tính rồi **cosine decay**:

$$
\eta_t =
\begin{cases}
\eta_{\mathrm{max}}\, \dfrac{t}{T_w} & t < T_w \\[2ex]
\eta_{\mathrm{max}}\, \dfrac{1}{2}\left(1 + \cos\left(\pi\, \dfrac{t - T_w}{T - T_w}\right)\right) & t \ge T_w
\end{cases}
\tag{6}
$$

- $t$: bước hiện tại. $T_w$: số bước warmup. $T$: tổng số bước. $\eta_t$: vô hướng.

**Gradient clipping** giới hạn độ dài của gradient trước khi cập nhật. Gom mọi gradient thành một vector $\mathbf{g}$:

$$
\mathbf{g} \leftarrow \mathbf{g} \cdot \min\!\left(1,\ \frac{c}{\lVert \mathbf{g} \rVert_2}\right)
\tag{7}
$$

- $\mathbf{g}$: $(p)$, với $p$ là tổng số tham số. $c$: ngưỡng, thường là 1.

Hướng giữ nguyên, chỉ độ dài bị cắt. Clipping cứu bạn khỏi một batch xấu, nhưng không chữa được gradient tiêu biến.

### Mixed precision

GPU hiện đại tính số 16 bit nhanh hơn số 32 bit đáng kể và chỉ tốn một nửa bộ nhớ cho giá trị trung gian. **Mixed precision** chạy các phép nhân ma trận bằng 16 bit, nhưng giữ bản gốc của trọng số ở 32 bit để không mất các cập nhật nhỏ.

| Kiểu | Lớn nhất | Số chuẩn nhỏ nhất | Chữ số có nghĩa |
|---|---|---|---|
| `float32` | $3.4 \cdot 10^{38}$ | $1.2 \cdot 10^{-38}$ | khoảng 7 |
| `float16` | 65504 | $6.1 \cdot 10^{-5}$ | khoảng 3 |
| `bfloat16` | $3.4 \cdot 10^{38}$ | $1.2 \cdot 10^{-38}$ | khoảng 2 |

Nhiều phần tử của gradient nhỏ hơn $10^{-8}$, mức mà `float16` làm tròn về 0. Cách chữa là **loss scaling**: nhân loss với một số lớn $S$ như $2^{16}$, tính gradient, rồi chia lại cho $S$ ở 32 bit. `bfloat16` có cùng phạm vi với `float32` nên không cần mẹo này, và là lựa chọn mặc định nếu phần cứng hỗ trợ.

## Trực quan hóa và video

![Trái: độ lệch chuẩn của activation qua 30 lớp ReLU trên thang log. Khởi tạo quá nhỏ giảm về gần 0, quá lớn tăng vọt, còn khởi tạo He đi ngang. Phải: learning rate tăng tuyến tính trong giai đoạn warmup rồi giảm theo đường cosine về 0.](/images/khoi-tao-va-lich-learning-rate.svg)

Trục tung bên trái là thang log, nên đường thẳng dốc nghĩa là giảm hoặc tăng theo **cấp số nhân**. Độ lệch chuẩn của trọng số ở đường cao nhất chỉ gấp ba lần đường thấp nhất.

**Tự thử:**

1. Lớp ReLU có 1024 đầu vào. Theo (2), độ lệch chuẩn của trọng số nên là bao nhiêu? Nếu lấy nhầm $1/d$ thay cho $2/d$ thì sau 20 lớp, độ lệch chuẩn của tín hiệu còn lại bao nhiêu phần?
2. Mở [Backprop Stepper](/playground?id=backprop-stepper), chọn **Tanh bão hòa**. Batch normalization đặt trước tanh sẽ thay đổi $z_1$ thế nào, và vì sao gradient quay trở lại?
3. Mở [Optimizer Arena](/playground?id=optimizer-arena), chọn **Learning rate quá lớn**. Gradient clipping có ngăn được phân kỳ ở đây không? Nó có đưa bạn tới đáy không?

### Video tham khảo

```video
{
  "title": "Building makemore Part 3: Activations & Gradients, BatchNorm",
  "source": "Andrej Karpathy",
  "youtubeId": "P6sfmUTpUmc",
  "searchQuery": "Andrej Karpathy building makemore part 3 activations gradients batchnorm"
}
```

```video
{
  "title": "CS231n Lecture 6: Training Neural Networks I",
  "source": "Stanford University",
  "youtubeId": "wEoyxE0GP2M",
  "searchQuery": "Stanford CS231n training neural networks initialization batch normalization lecture"
}
```

```video
{
  "title": "Normalizing Activations in a Network (C2W3L04)",
  "source": "DeepLearningAI, Andrew Ng",
  "youtubeId": "tNIpEZLv_eg",
  "searchQuery": "Andrew Ng normalizing activations in a network batch normalization C2W3L04"
}
```

## Code thực hành

### Tín hiệu qua 30 lớp

```python title="Ba cách khởi tạo, đo xuôi và ngược"
import numpy as np


def signal(scale: float, depth: int = 30, d: int = 256) -> list[float]:
    """Độ lớn của activation ở lớp 1, 10, 30 và gradient ở lớp 1."""
    rng = np.random.default_rng(0)
    H = rng.normal(size=(200, d))  # batch 200 mẫu
    weights, masks, sizes = [], [], []
    for _ in range(depth):
        W = rng.normal(0, scale, (d, d))
        Z = H @ W  # shape: (200, d)
        H = np.maximum(0, Z)
        weights.append(W)
        masks.append(Z > 0)
        sizes.append(float(Z.std()))
    delta = rng.normal(size=H.shape)  # gradient giả định ở lớp cuối
    for W, on in zip(reversed(weights), reversed(masks)):
        delta = (delta * on) @ W.T  # lượt ngược của một lớp
    return [sizes[0], sizes[9], sizes[29], float(delta.std())]


print("std trọng số   lớp 1    lớp 10    lớp 30    gradient")
for name, scale in (("0.05", 0.05), ("He", np.sqrt(2 / 256)),
                    ("0.15", 0.15)):
    row = "  ".join(f"{value:8.1e}" for value in signal(scale))
    print(f"{name:12s}{row}")
```

```output
std trọng số   lớp 1    lớp 10    lớp 30    gradient
0.05         8.0e-01   4.9e-03   5.3e-08   4.2e-08
He           1.4e+00   1.5e+00   1.4e+00   1.1e+00
0.15         2.4e+00   2.9e+02   1.1e+07   8.7e+06
```

Chỉ He giữ được cả hai chiều quanh mức 1. Với `0.05`, lớp đầu nhận gradient nhỏ hơn lớp cuối hơn hai mươi triệu lần.

### Batch norm và layer norm từ đầu

```python title="Công thức (3), (4) và khác biệt train / eval"
import numpy as np


class BatchNorm:
    def __init__(self, m: int, momentum: float = 0.1) -> None:
        self.gamma, self.beta = np.ones(m), np.zeros(m)  # được học
        self.mean, self.var = np.zeros(m), np.ones(m)  # trung bình trượt
        self.momentum, self.training = momentum, True

    def __call__(self, Z: np.ndarray) -> np.ndarray:
        """Z: (B, m). Thống kê lấy dọc theo trục 0."""
        if self.training:
            mean, var = Z.mean(axis=0), Z.var(axis=0)  # shape: (m,)
            k, B = self.momentum, len(Z)
            self.mean = (1 - k) * self.mean + k * mean
            # Trung bình trượt dùng phương sai chia cho B - 1
            self.var = (1 - k) * self.var + k * var * B / (B - 1)
        else:
            mean, var = self.mean, self.var
        return self.gamma * (Z - mean) / np.sqrt(var + 1e-5) + self.beta


def layer_norm(Z: np.ndarray) -> np.ndarray:
    """Thống kê lấy dọc theo trục 1, không cần nhớ gì."""
    mean, var = Z.mean(1, keepdims=True), Z.var(1, keepdims=True)
    return (Z - mean) / np.sqrt(var + 1e-5)


rng = np.random.default_rng(0)
bn = BatchNorm(3)
scale, shift = np.array([1.0, 50.0, 0.01]), np.array([0.0, 200.0, -3.0])
for _ in range(200):  # 200 batch huấn luyện, ba đặc trưng lệch thang
    out = bn(rng.normal(size=(64, 3)) * scale + shift)
print("train, trung bình:", np.abs(out.mean(axis=0)).round(3))
print("train, std:       ", out.std(axis=0).round(3))
print("trung bình trượt: ", bn.mean.round(2).tolist())

x = (np.array([[1.0, -1.0, 0.5]])) * scale + shift  # chỉ một mẫu
bn.training = False
print("eval, một mẫu:    ", bn(x).round(2))
bn.training = True
centered = x - x.mean(axis=0)
print("train, một mẫu:   ", centered / np.sqrt(x.var(axis=0) + 1e-5))
print("layer norm:       ", layer_norm(x).round(2))
```

```output
train, trung bình: [0. 0. 0.]
train, std:        [1.   1.   0.95]
trung bình trượt:  [-0.04, 202.03, -3.0]
eval, một mẫu:     [[ 1.05 -0.99  0.47]]
train, một mẫu:    [[0. 0. 0.]]
layer norm:        [[-0.68  1.41 -0.73]]
```

Đặc trưng thứ ba có std 0,95 thay vì 1, vì phương sai gốc của nó chỉ là $10^{-4}$ nên $\epsilon = 10^{-5}$ bắt đầu có ảnh hưởng.

Ở chế độ train với một mẫu, trung bình của batch chính là mẫu đó, nên kết quả luôn là 0: mọi thông tin biến mất. PyTorch báo lỗi trong trường hợp này. Batch 2 hay 4 mẫu thì không báo lỗi, chỉ cho thống kê rất nhiễu.

### Warmup và cosine

```python title="Công thức (6) và dropout (5)"
import math

import numpy as np


def learning_rate(t: int, warmup: int, total: int, top: float) -> float:
    """Tăng tuyến tính, rồi giảm theo nửa chu kỳ cosine."""
    if t < warmup:
        return top * t / warmup
    progress = (t - warmup) / (total - warmup)  # từ 0 tới 1
    return top * 0.5 * (1 + math.cos(math.pi * progress))


steps = (0, 50, 100, 325, 550, 775, 1000)
print({t: f"{learning_rate(t, 100, 1000, 3e-4):.1e}" for t in steps})

rng = np.random.default_rng(0)
h, p = np.full(100_000, 2.0), 0.3
dropped = h * (rng.random(h.shape) >= p) / (1 - p)
print(f"tắt {np.mean(dropped == 0):.1%}, trung bình {dropped.mean():.2f}")
```

```output
{0: '0.0e+00', 50: '1.5e-04', 100: '3.0e-04', 325: '2.6e-04', 550: '1.5e-04', 775: '4.4e-05', 1000: '0.0e+00'}
tắt 29.9%, trung bình 2.00
```

### Mạng 20 lớp trên dữ liệu thật

```python no-run title="Khởi tạo xấu, He, và He kèm batch norm"
import torch
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from torch import nn

X, y = load_digits(return_X_y=True)
split = train_test_split(X / 16, y, test_size=0.25, random_state=0,
                         stratify=y)
x_train, x_test = (torch.tensor(a, dtype=torch.float32) for a in split[:2])
y_train, y_test = (torch.tensor(a) for a in split[2:])


def deep_mlp(std: float | None, norm: bool, depth: int = 20) -> nn.Module:
    """std=None nghĩa là dùng khởi tạo He."""
    layers, d = [], 64
    for _ in range(depth):
        linear = nn.Linear(d, 64)
        if std is None:
            nn.init.kaiming_normal_(linear.weight, nonlinearity="relu")
        else:
            nn.init.normal_(linear.weight, 0, std)
        nn.init.zeros_(linear.bias)
        layers += [linear, *([nn.BatchNorm1d(64)] if norm else []),
                   nn.ReLU()]  # thứ tự: Linear, BN, ReLU
        d = 64
    return nn.Sequential(*layers, nn.Linear(64, 10))


for name, std, norm in (("std 0.05", 0.05, False), ("He", None, False),
                        ("std 0.05 + BN", 0.05, True),
                        ("He + BN", None, True)):
    torch.manual_seed(0)
    model = deep_mlp(std, norm)
    optimizer = torch.optim.SGD(model.parameters(), lr=0.05)
    model.train()
    for step in range(600):
        batch = torch.randint(0, len(x_train), (64,))
        loss = nn.functional.cross_entropy(model(x_train[batch]),
                                           y_train[batch])
        optimizer.zero_grad()
        loss.backward()
        if step == 0:  # gradient của lớp đầu tiên
            first = model[0].weight.grad.norm().item()
        optimizer.step()
    model.eval()
    with torch.no_grad():
        accuracy = (model(x_test).argmax(1) == y_test).float().mean()
    print(f"{name:14s} |grad| lớp 1: {first:.0e}, "
          f"loss {loss.item():.3f}, test {accuracy:.3f}")
```

```output
std 0.05       |grad| lớp 1: 6e-12, loss 2.301, test 0.102
He             |grad| lớp 1: 2e-01, loss 0.991, test 0.644
std 0.05 + BN  |grad| lớp 1: 6e+01, loss 0.069, test 0.969
He + BN        |grad| lớp 1: 2e+01, loss 0.126, test 0.942
```

Với `std 0.05`, loss đứng ở $\ln 10 \approx 2.30$. Mạng không học được gì vì tín hiệu đã tắt trước khi tới lớp cuối. He giữ được gradient nên mạng bắt đầu học, nhưng 600 bước vẫn chưa đủ. Batch norm cứu được cả khởi tạo xấu và học nhanh hơn hẳn. Máy của bạn có thể cho số khác ở ba dòng cuối, vì sai số làm tròn đổi theo số luồng CPU và được khuếch đại qua 20 lớp, nhưng kết luận vẫn vậy.

Để ý cột gradient của hai dòng cuối: ở bước 0, gradient của lớp đầu lại rất lớn. Batch norm giữ ổn định chiều xuôi, còn chiều ngược có thể lớn dần qua từng lớp. Đó là một lý do mạng sâu còn cần warmup và residual connection của [bài sau](/lesson/mang-tich-chap-cnn).

### Một bước huấn luyện đầy đủ

```python no-run title="AdamW, clipping, warmup và bfloat16 đúng thứ tự"
import math

import torch
from torch import nn

torch.manual_seed(0)
device = "cuda" if torch.cuda.is_available() else "cpu"
model = nn.Sequential(nn.Linear(20, 128), nn.LayerNorm(128), nn.GELU(),
                      nn.Dropout(0.1), nn.Linear(128, 2)).to(device)

# Không áp weight decay lên bias và tham số của lớp norm
decay = [p for p in model.parameters() if p.ndim >= 2]
no_decay = [p for p in model.parameters() if p.ndim < 2]
optimizer = torch.optim.AdamW(
    [{"params": decay, "weight_decay": 0.05},
     {"params": no_decay, "weight_decay": 0.0}], lr=3e-3)
print("có decay:", len(decay), "| không decay:", len(no_decay))

total, warmup = 400, 40


def factor(t: int) -> float:
    """Công thức (6) chia cho eta_max."""
    if t < warmup:
        return (t + 1) / warmup  # tránh learning rate bằng 0 ở bước đầu
    return 0.5 * (1 + math.cos(math.pi * (t - warmup) / (total - warmup)))


scheduler = torch.optim.lr_scheduler.LambdaLR(optimizer, factor)
x = torch.randn(2000, 20, device=device)
y = (x[:, 0] * x[:, 1] > 0).long()  # nhãn dạng XOR
for step in range(total):
    batch = torch.randint(0, len(x), (128,), device=device)
    with torch.autocast(device, dtype=torch.bfloat16):  # chỉ lượt xuôi
        logits = model(x[batch])
        loss = nn.functional.cross_entropy(logits, y[batch])
    optimizer.zero_grad()
    loss.backward()  # nằm ngoài autocast
    norm = nn.utils.clip_grad_norm_(model.parameters(), 1.0)  # (7)
    optimizer.step()
    scheduler.step()  # theo bước, không theo epoch
    if step in (0, 40, 399):
        print(f"bước {step:3d}: loss {loss.item():.3f}, "
              f"|g| {norm.item():.2f}, lr {scheduler.get_last_lr()[0]:.1e}")
print("logit:", logits.dtype, "| trọng số:", model[0].weight.dtype)
```

```output
có decay: 2 | không decay: 4
bước   0: loss 0.741, |g| 0.66, lr 1.5e-04
bước  40: loss 0.639, |g| 0.42, lr 3.0e-03
bước 399: loss 0.098, |g| 0.43, lr 0.0e+00
logit: torch.bfloat16 | trọng số: torch.float32
```

`clip_grad_norm_` trả về độ dài **trước khi** cắt. Hãy ghi log con số này: nó tăng vọt trước khi loss thành `nan`, nên là tín hiệu báo sớm tốt nhất. Với `float16`, thêm `torch.amp.GradScaler` và gọi `scaler.unscale_(optimizer)` trước khi cắt.

## Bẫy thường gặp trong production

### Quy trình khi loss không giảm

Đừng đổi năm thứ cùng lúc. Đi theo thứ tự này, vì mỗi bước loại trừ một nhóm nguyên nhân:

1. **Loss ở bước 0.** Có gần $\ln K$ không? Không thì xem lại lớp cuối, khởi tạo và chuẩn hóa đầu vào.
2. **Học thuộc một batch**, như ở [bài 3.2](/lesson/pytorch-va-training-loop). Không được thì có lỗi trong code, chưa phải lúc chỉnh siêu tham số.
3. **Norm gradient từng lớp.** Lớp đầu nhỏ hơn lớp cuối nhiều bậc là vanishing gradient. Có `None` là lớp bị bỏ quên.
4. **Learning rate.** Thử $10^{-5}$ tới $10^{-1}$, mỗi lần gấp 10, mỗi mức vài trăm bước. Chọn mức lớn nhất mà loss vẫn giảm đều, rồi lùi lại vài lần.
5. **Nhìn dữ liệu ngay trước khi vào mô hình.** In vài mẫu cùng nhãn sau mọi bước tiền xử lý.

| Dấu hiệu | Nghi ngờ đầu tiên |
|---|---|
| Loss đứng ở $\ln K$ từ đầu | Gradient tiêu biến, nhãn bị xáo lệch, learning rate quá nhỏ |
| Loss giảm rồi vọt lên `nan` | Learning rate quá lớn, thiếu clipping, tràn số `float16` |
| Train giảm, validation tăng | Overfitting: thêm dữ liệu, augmentation, dropout, dừng sớm |
| Train tốt, `eval()` trên chính tập train lại tệ | Trung bình trượt của batch norm chưa đúng |

### Batch norm với batch nhỏ

```python no-run title="Sai số giữa train và eval theo batch size"
import torch
from torch import nn

torch.manual_seed(0)
data = torch.randn(4096, 32) * 3 + 5  # thống kê thật: 5 và 3
truth = (data - 5) / 3
for size in (2, 8, 64, 512):
    bn = nn.BatchNorm1d(32)
    errors = [(bn(part) - truth[i * size : (i + 1) * size]).abs().mean()
              for i, part in enumerate(data.split(size))]
    print(f"batch {size:3d}: lệch trung bình "
          f"{torch.stack(errors).mean().item():.3f}")
```

```output
batch   2: lệch trung bình 0.754
batch   8: lệch trung bình 0.348
batch  64: lệch trung bình 0.121
batch 512: lệch trung bình 0.042
```

Batch 2 cho sai số trung bình bằng ba phần tư độ lệch chuẩn của chính dữ liệu. Khi bộ nhớ chỉ cho phép vài ảnh mỗi GPU, hãy dùng `GroupNorm` hoặc `LayerNorm`. Gradient accumulation **không** giúp được, vì BN vẫn chỉ thấy từng phần nhỏ.

### float16 âm thầm làm tròn gradient về 0

```python title="Underflow, overflow và loss scaling"
import numpy as np

gradient = np.float16(1e-4) * np.float16(1e-4)  # tích hai số nhỏ
print("1e-4 * 1e-4 ở float16:", gradient)
scale = np.float32(2**16)  # nhân loss lên trước khi lượt ngược bắt đầu
scaled = np.float16(np.float32(1e-4) * scale) * np.float16(1e-4)
print(f"có loss scaling:      {np.float32(scaled) / scale:.2e}")

with np.errstate(over="ignore"):
    print("300 * 300 ở float16:  ", np.float16(300) * np.float16(300))
print("1000 + 0.2 ở float16: ", float(np.float16(1000) + np.float16(0.2)))
```

```output
1e-4 * 1e-4 ở float16: 0.0
có loss scaling:      1.00e-08
300 * 300 ở float16:   inf
1000 + 0.2 ở float16:  1000.0
```

Dòng cuối cho thấy vì sao trọng số gốc phải ở `float32`: cập nhật nhỏ cộng vào số lớn bị mất hoàn toàn. Loss scaling cũng tạo ra một lỗi thứ tự hay gặp: nếu cắt gradient **trước khi** chia lại cho $S$, ngưỡng 1 được so với gradient lớn gấp 65.536 lần, và mọi bước đều bị cắt gần như về 0.

### Gọi scheduler sai nhịp

Lịch có `total=10_000` bước nhưng `scheduler.step()` lại được gọi mỗi epoch một lần. Sau 30 epoch, lịch mới ở bước 30, vẫn trong giai đoạn warmup với learning rate gần 0. Chiều ngược lại cũng xảy ra: lịch tính theo epoch nhưng gọi theo bước, nên learning rate về 0 ngay trong epoch đầu. Hãy ghi log learning rate cùng với loss. Nhìn đồ thị là thấy ngay.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "train-tot-eval-te",
    "prompt": "Mô hình có batch norm, batch size 4. Loss lúc huấn luyện là 0,1. Chạy `model.eval()` trên **chính tập train** thì loss là 1,9. Nguyên nhân khả dĩ nhất?",
    "options": [
      { "text": "Overfitting", "explanation": "Overfitting thể hiện ở dữ liệu mới. Ở đây dữ liệu là chính tập train, nên phải tìm khác biệt giữa hai chế độ của mô hình." },
      { "text": "Trung bình trượt của batch norm không khớp với thống kê mà mạng thấy lúc huấn luyện", "explanation": "Đúng. Khi train, mỗi lớp chuẩn hóa bằng thống kê rất nhiễu của 4 mẫu. Khi eval, nó dùng trung bình trượt. Batch quá nhỏ làm hai con số khác xa nhau. Hãy tăng batch hoặc đổi sang group norm, layer norm.", "correct": true },
      { "text": "Quên `torch.no_grad()`", "explanation": "`no_grad()` chỉ ảnh hưởng tới bộ nhớ và tốc độ, không đổi giá trị đầu ra." },
      { "text": "Learning rate quá nhỏ", "explanation": "Learning rate không tham gia vào lúc đánh giá, và loss huấn luyện đã thấp." }
    ]
  },
  {
    "id": "loss-ket-lnk",
    "prompt": "Mạng 25 lớp ReLU, không có normalization, 5 lớp đầu ra. Loss đứng ở 1,609 suốt 2.000 bước. Norm gradient của lớp cuối là $10^{-1}$, của lớp đầu là $10^{-9}$. Làm gì trước?",
    "options": [
      { "text": "Tăng dropout để mạng tổng quát tốt hơn", "explanation": "Mạng chưa học được gì trên tập train, nên regularization chỉ làm tệ thêm." },
      { "text": "Thêm gradient clipping với ngưỡng 1", "explanation": "Clipping chỉ cắt gradient quá lớn. Gradient $10^{-9}$ đi qua nguyên vẹn." },
      { "text": "Dùng khởi tạo He và thêm normalization hoặc residual connection", "explanation": "Đúng. $1.609 \\approx \\ln 5$ là mức của mô hình chưa biết gì, và chênh lệch 8 bậc giữa hai đầu là vanishing gradient. Cả ba công cụ đều giữ độ lớn tín hiệu qua các lớp.", "correct": true }
    ]
  },
  {
    "id": "clip-moi-buoc",
    "prompt": "Bạn cắt gradient ở ngưỡng $c = 1$. Log cho thấy norm trước khi cắt là khoảng 40 ở **mọi** bước, từ đầu tới cuối. Nhận xét nào đúng?",
    "options": [
      { "text": "Mọi bước đều bị cắt, nên ngưỡng đang quyết định độ dài bước thay cho gradient", "explanation": "Đúng. Clipping nên là lưới an toàn cho vài batch hiếm. Bị cắt liên tục nghĩa là ngưỡng quá thấp so với mô hình, hoặc bạn đang cắt trước khi `unscale_`. Hãy kiểm tra thứ tự, rồi chọn ngưỡng theo phân phối norm thật.", "correct": true },
      { "text": "Tốt, clipping đang bảo vệ mô hình", "explanation": "Nếu mọi bước đều cần bảo vệ thì đó không còn là ngoại lệ. Thông tin về độ lớn của gradient đang bị bỏ hết." },
      { "text": "Gradient tiêu biến ở lớp đầu", "explanation": "Norm 40 là lớn. Hơn nữa norm tổng không cho biết gì về từng lớp riêng lẻ." }
    ]
  },
  {
    "id": "dropout-underfit",
    "prompt": "Train accuracy 71%, validation 70%, mục tiêu là 90%. Đồng nghiệp đề nghị tăng dropout từ 0,1 lên 0,5. Bạn trả lời sao?",
    "options": [
      { "text": "Đồng ý, vì dropout luôn cải thiện validation", "explanation": "Dropout chỉ giúp khi khoảng cách train và validation lớn. Ở đây khoảng cách chỉ là 1 điểm." },
      { "text": "Không, mô hình đang underfitting. Hãy giảm dropout, tăng kích thước mạng hoặc huấn luyện lâu hơn", "explanation": "Đúng. Train accuracy còn cách mục tiêu 19 điểm. Trước hết phải làm cho mô hình học được tập train, rồi mới lo tổng quát hóa.", "correct": true },
      { "text": "Đồng ý, nhưng phải tắt batch norm trước", "explanation": "Vấn đề không nằm ở tương tác giữa hai lớp này. Thêm dropout vẫn làm train accuracy giảm." }
    ]
  }
]
```

### Bài tập

Transformer ở Module 4 đặt layer norm ở mọi khối. Hãy viết lượt xuôi và lượt ngược cho nó:

$$
\mathbf{Y} = \boldsymbol{\gamma}^\top \odot \hat{\mathbf{Z}} + \boldsymbol{\beta}^\top,
\qquad
\hat{Z}_{ij} = \frac{Z_{ij} - \mu_i}{s_i},
\qquad
s_i = \sqrt{\tfrac{1}{m}\textstyle\sum_{j}(Z_{ij} - \mu_i)^2 + \epsilon}
$$

- $\mathbf{Z}, \hat{\mathbf{Z}}, \mathbf{Y}$: $(B \times m)$. $\boldsymbol{\gamma}, \boldsymbol{\beta}$: $(m)$. $\mu_i, s_i$: vô hướng cho từng hàng.

Cho trước $\boldsymbol{\Delta}_Y = \partial\mathcal{L}/\partial\mathbf{Y}$, tìm gradient theo $\boldsymbol{\gamma}$, $\boldsymbol{\beta}$, $\mathbf{Z}$ và kiểm tra bằng sai phân. Chú ý: mỗi $Z_{ij}$ ảnh hưởng tới **cả hàng** $i$ của đầu ra, qua $\mu_i$ và $s_i$.

````solution title="Lời giải"
Hai gradient đầu là trường hợp cộng dọc theo batch: $\partial\mathcal{L}/\partial\boldsymbol{\beta}$ là tổng các hàng của $\boldsymbol{\Delta}_Y$, còn $\partial\mathcal{L}/\partial\boldsymbol{\gamma}$ là tổng các hàng của $\boldsymbol{\Delta}_Y \odot \hat{\mathbf{Z}}$.

Với $\mathbf{Z}$, xét một hàng và đặt $\mathbf{a} = \boldsymbol{\gamma} \odot \boldsymbol{\delta}$ là gradient theo $\hat{\mathbf{z}}$, với $\boldsymbol{\delta}$ là hàng tương ứng của $\boldsymbol{\Delta}_Y$. Cộng ba đường (trực tiếp, qua $\mu$, qua $s$):

$$
\frac{\partial \mathcal{L}}{\partial z_j}
= \frac{1}{s}\left( a_j - \frac{1}{m}\sum_{k} a_k
- \hat{z}_j \cdot \frac{1}{m}\sum_{k} a_k \hat{z}_k \right)
$$

- $\mathbf{a}, \hat{\mathbf{z}}, \boldsymbol{\delta}$: $(m)$. $s$: vô hướng.

Số hạng thứ hai trừ đi phần làm cả hàng cùng tăng. Số hạng thứ ba trừ đi phần chỉ phóng to cả hàng. Cả hai thay đổi đó đều bị chuẩn hóa xóa mất, nên không thể ảnh hưởng tới loss.

```python title="Layer norm: xuôi, ngược và gradient check"
import numpy as np


def forward(Z: np.ndarray, gamma: np.ndarray, beta: np.ndarray,
            eps: float = 1e-5) -> tuple[np.ndarray, tuple]:
    """Z: (B, m); gamma, beta: (m,)."""
    s = np.sqrt(Z.var(axis=1, keepdims=True) + eps)  # shape: (B, 1)
    Z_hat = (Z - Z.mean(axis=1, keepdims=True)) / s
    return gamma * Z_hat + beta, (Z_hat, s, gamma)


def backward(delta: np.ndarray, cache: tuple) -> tuple[np.ndarray, ...]:
    """delta: (B, m). Trả về gradient theo Z, gamma, beta."""
    Z_hat, s, gamma = cache
    a = delta * gamma  # gradient theo Z_hat, shape: (B, m)
    through_mean = a.mean(axis=1, keepdims=True)
    through_std = Z_hat * (a * Z_hat).mean(axis=1, keepdims=True)
    return ((a - through_mean - through_std) / s,
            (delta * Z_hat).sum(axis=0), delta.sum(axis=0))


rng = np.random.default_rng(0)
Z, gamma, beta = rng.normal(size=(4, 6)), rng.normal(size=6), np.ones(6)
C = rng.normal(size=(4, 6))  # loss = tổng của C * Y, nên delta = C
grads = backward(C, forward(Z, gamma, beta)[1])

h, inputs = 1e-5, [Z, gamma, beta]
for name, value, grad in zip(("Z", "gamma", "beta"), inputs, grads):
    numeric = np.zeros_like(value)
    for at in np.ndindex(value.shape):
        original = value[at]
        value[at] = original + h
        up = np.sum(C * forward(*inputs)[0])
        value[at] = original - h
        down = np.sum(C * forward(*inputs)[0])
        value[at] = original
        numeric[at] = (up - down) / (2 * h)
    print(f"{name:5s} khớp sai phân: {np.allclose(numeric, grad)}")
print("tổng gradient mỗi hàng bằng 0:", np.allclose(grads[0].sum(1), 0))
```

```output
Z     khớp sai phân: True
gamma khớp sai phân: True
beta  khớp sai phân: True
tổng gradient mỗi hàng bằng 0: True
```

Dòng cuối kiểm chứng nhận xét ở trên: cộng một hằng số vào cả hàng không đổi đầu ra, nên gradient theo hướng đó bằng 0. Khi tự suy ra một gradient, tìm những tính chất như vậy là cách kiểm tra thứ hai, độc lập với sai phân.
````

### Mang theo sang bài sau

- Mạng sâu nhân tín hiệu nhiều lần. Khởi tạo He và normalization giữ thừa số mỗi lớp gần 1.
- Batch norm có hai chế độ và cần batch đủ lớn. Layer norm thì không.
- Khi loss không giảm: loss ban đầu, học thuộc một batch, norm gradient từng lớp, rồi mới tới learning rate.

Tới giờ ảnh vẫn bị trải thành một vector dài, và mạng không biết hai pixel nào nằm cạnh nhau. Bài [Mạng tích chập cho ảnh](/lesson/mang-tich-chap-cnn) đưa cấu trúc không gian vào mô hình, cùng residual connection để đi sâu hơn nữa.
