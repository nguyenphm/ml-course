## Trực giác

Một nhà máy chụp ảnh từng tấm kính trên băng chuyền để tìm vết xước. Bạn trải ảnh thành vector rồi đưa vào MLP của các bài trước. Kết quả trên tập test rất tốt. Tuần sau, ai đó lắp lại camera lệch đi vài milimét, và mô hình gần như đoán bừa.

Có hai chuyện đã xảy ra:

1. **MLP không biết pixel nào nằm cạnh pixel nào.** Xáo mọi ảnh theo cùng một hoán vị pixel thì MLP học tốt y như cũ. Với nó, ảnh chỉ là một danh sách số.
2. **MLP phải học lại cùng một vết xước ở từng vị trí.** Trọng số nhìn góc trên bên trái không liên quan gì tới trọng số nhìn góc dưới bên phải. Vết xước dời đi vài pixel là rơi vào những trọng số chưa từng thấy nó.

Con người tìm vết xước theo cách khác: nhìn qua một ô cửa nhỏ và **trượt** ô cửa đó khắp tấm kính. Cùng một con mắt, cùng một tiêu chí, áp dụng ở mọi nơi. **Convolution** (tích chập) làm đúng như vậy. Nó đưa vào mô hình hai giả định về ảnh: đặc trưng hữu ích mang tính **cục bộ**, và một đặc trưng có ích ở chỗ này thì cũng có ích ở chỗ khác. Mạng dùng convolution gọi là **convolutional neural network** (CNN).

## Nền tảng toán học

### Convolution

Ảnh là tensor $\mathbf{X}$ có số kênh, chiều cao và chiều rộng. Một **kernel** (hay filter) là một ô trọng số nhỏ. Tại mỗi vị trí, ta nhân từng phần tử của kernel với vùng ảnh nằm dưới nó rồi cộng lại:

$$
Y_{c,i,j} = b_c + \sum_{c'=1}^{C_{\text{in}}} \sum_{u=0}^{k-1} \sum_{v=0}^{k-1}
W_{c,c',u,v}\; X_{c',\, i+u,\, j+v}
\tag{1}
$$

- $\mathbf{X}$: $(C_{\text{in}} \times H \times W)$. Ảnh màu có $C_{\text{in}} = 3$.
- $\mathbf{W}$: $(C_{\text{out}} \times C_{\text{in}} \times k \times k)$, gồm $C_{\text{out}}$ kernel. $\mathbf{b}$: $(C_{\text{out}})$.
- $\mathbf{Y}$: $(C_{\text{out}} \times H' \times W')$. Mỗi kernel cho ra một **feature map**.

Với cả batch, mọi tensor có thêm một trục $B$ ở đầu. PyTorch xếp theo thứ tự $(B, C, H, W)$.

Mỗi ô của $\mathbf{Y}$ là một [tích vô hướng](/lesson/vector-va-ma-tran) giữa kernel và một mảnh ảnh, nên nó lớn khi mảnh ảnh **giống** kernel. Kernel vì vậy là một máy dò mẫu, và mẫu cần dò được học từ dữ liệu. Về mặt toán học, (1) là **cross-correlation**. Tích chập đúng nghĩa phải lật kernel trước, nhưng vì kernel được học nên lật hay không cũng như nhau, và cộng đồng deep learning gọi chung là convolution.

### Padding, stride và kích thước đầu ra

Kernel $k \times k$ không đặt được tâm vào sát mép nên đầu ra nhỏ hơn đầu vào. **Padding** thêm $p$ hàng và cột số 0 quanh ảnh. **Stride** $s$ là số pixel mỗi lần trượt:

$$
H' = \left\lfloor \frac{H + 2p - k}{s} \right\rfloor + 1
\tag{2}
$$

- Mọi ký hiệu: số nguyên. Công thức cho $W'$ giống hệt.

Hai cấu hình hay dùng: $k = 3, p = 1, s = 1$ giữ nguyên kích thước; $k = 3, p = 1, s = 2$ giảm một nửa.

### Ít tham số hơn bao nhiêu

Một lớp convolution có số tham số không phụ thuộc kích thước ảnh:

$$
\text{params} = C_{\text{out}}\,(C_{\text{in}}\, k^2 + 1)
\tag{3}
$$

Với ảnh màu $224 \times 224$, một lớp tuyến tính ra 1.000 neuron cần khoảng 150 triệu trọng số. Một lớp convolution $3 \times 3$ ra 64 kênh cần $64 \cdot (3 \cdot 9 + 1) = 1792$. Chênh lệch đến từ hai ý ở phần Trực giác: mỗi neuron chỉ nối với một vùng nhỏ, và mọi vị trí **dùng chung trọng số**.

Dùng chung trọng số còn cho một tính chất quan trọng, **translation equivariance**: dời ảnh đầu vào vài pixel thì feature map dời theo đúng chừng đó pixel, trừ phần sát mép và với stride bằng 1. Máy dò vết xước hoạt động ở mọi vị trí dù chỉ học ở một vị trí.

Nhưng ít tham số không có nghĩa là ít tính toán. Mỗi kernel phải trượt qua mọi vị trí, nên số phép nhân là $C_{\text{out}}\, C_{\text{in}}\, k^2 \cdot H'W'$.

### Pooling

**Max pooling** $2 \times 2$ chia feature map thành các ô vuông 4 pixel và giữ giá trị lớn nhất của mỗi ô. Lớp này không có tham số. Nó trả lời câu hỏi "mẫu này có xuất hiện quanh đây không?" thay vì "ở chính xác pixel nào?", nên đầu ra ít thay đổi khi mẫu dời đi một chút.

**Global average pooling** lấy trung bình cả feature map, đưa $(C \times H \times W)$ về $(C)$. Đặt nó trước lớp cuối thì mạng nhận được ảnh có kích thước bất kỳ.

### Receptive field

**Receptive field** của một ô là vùng ảnh gốc có thể ảnh hưởng tới nó. Một lớp $3 \times 3$ chỉ nhìn thấy 3 pixel theo mỗi chiều, nhưng xếp chồng lên nhau thì vùng nhìn rộng dần:

$$
r_l = r_{l-1} + (k_l - 1)\, j_{l-1},
\qquad
j_l = j_{l-1}\, s_l,
\qquad
r_0 = j_0 = 1
\tag{4}
$$

- $r_l$: receptive field sau lớp $l$, tính bằng pixel ảnh gốc. $j_l$: khoảng cách trên ảnh gốc giữa hai ô kề nhau của lớp $l$. $k_l$, $s_l$: kernel và stride.

Ba lớp $3 \times 3$ có receptive field $1 + 2 + 2 + 2 = 7$, ngang một lớp $7 \times 7$. Chúng dùng $3 \cdot 9 = 27$ trọng số cho mỗi cặp kênh thay vì 49, và có thêm hai lần phi tuyến. Đó là lý do kernel $3 \times 3$ rất phổ biến. Giảm kích thước bằng stride hay pooling làm $j$ tăng gấp đôi, nên các lớp sau nhìn rộng ra nhanh hơn nhiều.

Các lớp đầu thường học cạnh và màu, lớp giữa học hoa văn và bộ phận, lớp cuối học cả vật thể.

### Residual connection

Theo lý thuyết, mạng 50 lớp không thể tệ hơn mạng 20 lớp: 30 lớp thừa chỉ cần học hàm đồng nhất. Trên thực tế, mạng sâu thường có **train loss** cao hơn, tức là khó tối ưu chứ không phải overfitting. **ResNet** đổi cách đặt câu hỏi. Thay vì học cả đầu ra, mỗi khối chỉ học phần **cần sửa** so với đầu vào:

$$
\mathbf{h}_{l+1} = \mathbf{h}_l + F(\mathbf{h}_l; \boldsymbol{\theta}_l),
\qquad
\frac{\partial \mathcal{L}}{\partial \mathbf{h}_l}
= \left(\mathbf{I} + \mathbf{J}_{F}\right)^\top \frac{\partial \mathcal{L}}{\partial \mathbf{h}_{l+1}}
\tag{5}
$$

- $\mathbf{h}_l, \mathbf{h}_{l+1}$ và hai gradient: $(m)$, là feature map trải thành vector. $\mathbf{I}, \mathbf{J}_F$: $(m \times m)$, với $\mathbf{J}_F$ là Jacobian của $F$.

Muốn thành hàm đồng nhất, khối chỉ cần đưa $F$ về 0, việc rất dễ học. Còn trong lượt ngược, số hạng $\mathbf{I}$ là một **đường cao tốc**: gradient đi thẳng về lớp đầu mà không bị nhân nhỏ, kể cả khi $\mathbf{J}_F$ gần 0. Transformer ở Module 4 dùng lại đúng ý tưởng này. Khi khối đổi số kênh hoặc kích thước, nhánh tắt dùng một convolution $1 \times 1$ để hai vế cùng shape.

### Transfer learning

Cạnh, góc và hoa văn có ích cho gần như mọi bài toán ảnh. **Transfer learning** lấy mạng đã huấn luyện trên một tập lớn như ImageNet rồi dùng lại cho bài toán nhỏ của bạn:

| Cách làm | Cập nhật những gì | Khi nào dùng |
|---|---|---|
| Feature extraction | Chỉ lớp cuối mới | Rất ít nhãn, ảnh giống tập gốc |
| Fine-tuning | Toàn mạng, learning rate nhỏ | Vài trăm nhãn trở lên |
| Huấn luyện từ đầu | Toàn mạng, từ ngẫu nhiên | Rất nhiều nhãn, hoặc ảnh khác hẳn tập gốc |

Các mốc này chỉ là điểm bắt đầu. Hãy thử cả hai cách đầu trên tập validation.

## Trực quan hóa và video

![Bốn ô. Ô đầu là ảnh chữ số 8x8. Hai ô tiếp theo là feature map của kernel dò cạnh dọc và cạnh ngang, sáng ở nơi có cạnh theo đúng hướng đó. Ô cuối là lưới pixel cho thấy receptive field của một ô tăng từ 3x3, 5x5 lên 7x7 qua ba lớp.](/images/convolution-va-receptive-field.svg)

Hai feature map ở giữa đến từ **cùng một ảnh**, chỉ khác kernel. Màu cam là phản hồi dương, màu xanh là âm: kernel phân biệt được cạnh sáng sang tối với cạnh tối sang sáng.

**Tự thử:**

1. Ảnh $32 \times 32$ đi qua: conv $3 \times 3$ ($p = 1$), max pool 2, conv $3 \times 3$ ($p = 1$), max pool 2. Tính kích thước đầu ra và receptive field bằng (2) và (4).
2. Kernel $3 \times 3$ toàn số $\frac{1}{9}$ làm gì với ảnh? Kernel có 1 ở giữa và 0 ở chỗ khác thì sao?
3. Trong hình, vì sao cả hai feature map gần như bằng 0 ở nền trống?

### Video tham khảo

```video
{
  "title": "But what is a convolution?",
  "source": "3Blue1Brown",
  "youtubeId": "KuXjwB4LzSA",
  "searchQuery": "3Blue1Brown but what is a convolution"
}
```

```video
{
  "title": "Neural Networks Part 8: Image Classification with Convolutional Neural Networks",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "HGwBXDKFk9I",
  "searchQuery": "StatQuest image classification with convolutional neural networks CNNs"
}
```

```video
{
  "title": "CS231n Lecture 5: Convolutional Neural Networks",
  "source": "Stanford University",
  "youtubeId": "bNb2fEVKeEo",
  "searchQuery": "Stanford CS231n convolutional neural networks lecture"
}
```

## Code thực hành

### Convolution từ đầu

```python title="Công thức (1) và (2), đối chiếu với SciPy"
import numpy as np
from scipy.signal import correlate2d
from sklearn.datasets import load_digits


def conv2d(X: np.ndarray, W: np.ndarray, stride: int = 1,
           padding: int = 0) -> np.ndarray:
    """X: (C_in, H, Wd), W: (C_out, C_in, k, k)."""
    k = W.shape[-1]
    X = np.pad(X, ((0, 0), (padding, padding), (padding, padding)))
    height = (X.shape[1] - k) // stride + 1  # công thức (2)
    width = (X.shape[2] - k) // stride + 1
    Y = np.zeros((len(W), height, width))
    for i in range(height):
        for j in range(width):
            top, left = i * stride, j * stride
            patch = X[:, top : top + k, left : left + k]  # (C_in, k, k)
            Y[:, i, j] = (W * patch).sum(axis=(1, 2, 3))  # mọi kernel
    return Y


image = load_digits().images[1:2] / 16  # chữ số 1, shape: (1, 8, 8)
sobel = np.array([[-1.0, 0.0, 1.0], [-2.0, 0.0, 2.0], [-1.0, 0.0, 1.0]])
kernels = np.stack([sobel, sobel.T])[:, None]  # (2, 1, 3, 3)
maps = conv2d(image, kernels, padding=1)
print("shape:", image.shape, "->", maps.shape)
expected = correlate2d(image[0], sobel, mode="same")
print("khớp SciPy:", np.allclose(maps[0], expected))
print("stride 2:", conv2d(image, kernels, 2, 1).shape)
print("hàng 4, cạnh dọc:", maps[0, 4].round(1).tolist())

shifted = np.roll(image, 1, axis=2)  # dời ảnh sang phải 1 pixel
moved = conv2d(shifted, kernels, padding=1)
same = np.allclose(moved[:, :, 2:-1], maps[:, :, 1:-2])  # bỏ mép
print("dời ảnh thì feature map dời theo:", same)
```

```output
shape: (1, 8, 8) -> (2, 8, 8)
khớp SciPy: True
stride 2: (2, 4, 4)
hàng 4, cạnh dọc: [0.4, 1.1, 3.6, 2.9, -3.1, -4.0, -0.9, 0.0]
dời ảnh thì feature map dời theo: True
```

Kernel Sobel trả về số dương ở mép trái nét chữ (tối sang sáng), số âm ở mép phải. Hai vòng lặp này chỉ để đọc cho dễ. Thư viện gộp chúng thành phép nhân ma trận nên nhanh hơn rất nhiều.

### Receptive field: công thức và kiểm chứng

```python no-run title="Đếm pixel có gradient khác 0"
import torch
from torch import nn


def receptive_field(layers: list[tuple[int, int]]) -> int:
    """Công thức (4). Mỗi lớp là một cặp (kernel, stride)."""
    r = jump = 1
    for kernel, stride in layers:
        r += (kernel - 1) * jump
        jump *= stride
    return r


def measured(layers: list[tuple[int, int]], size: int = 65) -> int:
    """Lan gradient từ ô giữa về ảnh, đếm số cột bị ảnh hưởng."""
    net = nn.Sequential(*(nn.Conv2d(1, 1, k, s, k // 2)
                          for k, s in layers))
    for p in net.parameters():
        nn.init.ones_(p)  # trọng số dương để không triệt tiêu
    x = torch.zeros(1, 1, size, size, requires_grad=True)
    y = net(x)
    y[0, 0, y.shape[2] // 2, y.shape[3] // 2].backward()
    return int((x.grad[0, 0] != 0).any(dim=0).sum())


for name, layers in (("3 lớp 3x3", [(3, 1)] * 3),
                     ("1 lớp 7x7", [(7, 1)]),
                     ("4 lớp, stride 2 xen kẽ", [(3, 1), (3, 2)] * 2)):
    print(f"{name:23s} công thức {receptive_field(layers):2d}, "
          f"đo được {measured(layers):2d}")
```

```output
3 lớp 3x3               công thức  7, đo được  7
1 lớp 7x7               công thức  7, đo được  7
4 lớp, stride 2 xen kẽ  công thức 13, đo được 13
```

### MLP và CNN khi ảnh bị dời

Ta lặp lại câu chuyện camera lệch. Cả hai mô hình học trên ảnh chữ số đặt giữa khung, rồi được kiểm tra trên cùng tập test bị dời 1 hoặc 2 pixel.

```python no-run title="Cùng dữ liệu, hai giả định khác nhau"
import torch
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from torch import nn

images, y = load_digits(return_X_y=True)
images = torch.tensor(images / 16, dtype=torch.float32)
images = images.reshape(-1, 1, 8, 8)  # (n, C, H, W)
images = nn.functional.pad(images, (2, 2, 2, 2))  # khung 12x12
x_train, x_test, y_train, y_test = train_test_split(
    images, torch.tensor(y), test_size=0.25, random_state=0, stratify=y)


def build(name: str) -> nn.Module:
    if name == "MLP":
        return nn.Sequential(nn.Flatten(), nn.Linear(144, 128), nn.ReLU(),
                             nn.Linear(128, 10))
    return nn.Sequential(
        nn.Conv2d(1, 32, 3, padding=1), nn.ReLU(),  # (B, 32, 12, 12)
        nn.MaxPool2d(2),  # (B, 32, 6, 6)
        nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(),  # (B, 64, 6, 6)
        nn.AdaptiveMaxPool2d(1), nn.Flatten(),  # (B, 64)
        nn.Linear(64, 10))


for name in ("MLP", "CNN"):
    torch.manual_seed(0)
    model = build(name)
    optimizer = torch.optim.Adam(model.parameters(), lr=3e-3)
    for _ in range(600):
        batch = torch.randint(0, len(x_train), (64,))
        loss = nn.functional.cross_entropy(model(x_train[batch]),
                                           y_train[batch])
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
    model.eval()
    scores = []
    for shift in (0, 1, 2):
        moved = torch.roll(x_test, shift, dims=3)  # dời sang phải
        with torch.no_grad():
            hit = model(moved).argmax(1) == y_test
        scores.append(f"dời {shift}: {hit.float().mean():.3f}")
    size = sum(p.numel() for p in model.parameters())
    print(f"{name} ({size} tham số) | " + " | ".join(scores))
```

```output
MLP (19850 tham số) | dời 0: 0.960 | dời 1: 0.456 | dời 2: 0.131
CNN (19466 tham số) | dời 0: 0.987 | dời 1: 0.884 | dời 2: 0.987
```

CNN không hề thấy ảnh bị dời lúc học. Nó chịu được nhờ cấu trúc: convolution dò mẫu ở mọi vị trí, và max pooling toàn cục chỉ hỏi mẫu có xuất hiện hay không.

Vì sao dời 1 pixel lại hại hơn dời 2? Max pool có stride 2. Dời 2 pixel thì các ô vuông chứa đúng những giá trị cũ, chỉ đổi chỗ, nên kết quả giữ nguyên. Dời 1 pixel thì các ô bị chia lại. Tính equivariance vì thế chỉ chính xác với bội số của tổng stride. Muốn chắc chắn hơn, hãy thêm ảnh dời ngẫu nhiên vào tập train.

### Residual connection trong mạng sâu

```python no-run title="Mạng 40 lớp, có và không có nhánh tắt"
import torch
from sklearn.datasets import load_digits
from torch import nn


class Block(nn.Module):
    """Hai lớp convolution, cộng đầu vào nếu residual=True."""

    def __init__(self, channels: int, residual: bool) -> None:
        super().__init__()
        self.residual = residual
        self.body = nn.Sequential(
            nn.Conv2d(channels, channels, 3, padding=1, bias=False),
            nn.BatchNorm2d(channels), nn.ReLU(),
            nn.Conv2d(channels, channels, 3, padding=1, bias=False),
            nn.BatchNorm2d(channels))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        out = self.body(x)
        return torch.relu(out + x if self.residual else out)  # (5)


X, y = load_digits(return_X_y=True)
x = torch.tensor(X / 16, dtype=torch.float32).reshape(-1, 1, 8, 8)
y = torch.tensor(y)
for residual in (False, True):
    torch.manual_seed(0)
    model = nn.Sequential(
        nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(),
        *(Block(16, residual) for _ in range(20)),  # 40 lớp
        nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(16, 10))
    optimizer = torch.optim.SGD(model.parameters(), lr=0.05, momentum=0.9)
    losses = []
    for _ in range(300):
        batch = torch.randint(0, len(x), (64,))
        loss = nn.functional.cross_entropy(model(x[batch]), y[batch])
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        losses.append(loss.item())
    late = sum(losses[-20:]) / 20  # trung bình 20 bước cuối
    print(f"residual={residual!s:5s}: loss bước đầu {losses[0]:.2f}, "
          f"cuối {late:.3f}")
```

```output
residual=False: loss bước đầu 2.35, cuối 0.949
residual=True : loss bước đầu 3.08, cuối 0.026
```

Hai mạng có cùng số tham số và cùng dữ liệu. Mạng có nhánh tắt bắt đầu với loss cao hơn, vì 20 khối cộng dồn làm logit ban đầu lớn, nhưng học nhanh hơn hẳn. Đây là **train loss**, nên chênh lệch là chuyện tối ưu, không phải tổng quát hóa.

### Transfer learning với 50 ảnh có nhãn

Ta mô phỏng quy trình ở cỡ nhỏ, không cần tải trọng số ImageNet, với hai tình huống. Cả hai chỉ có 50 ảnh có nhãn cho bài toán đích:

- **Nguồn hẹp:** học trước trên chữ số 0 tới 4, rồi chuyển sang nhận dạng 5 tới 9.
- **Nguồn rộng:** học trước trên cả mười chữ số, rồi chuyển sang ảnh từ một camera mới, nhạt và nhiễu hơn.

```python no-run title="Từ đầu, đóng băng và fine-tuning"
import copy

import torch
from sklearn.datasets import load_digits
from torch import nn

X, y = load_digits(return_X_y=True)
x = torch.tensor(X / 16, dtype=torch.float32).reshape(-1, 1, 8, 8)
y = torch.tensor(y)


def backbone() -> nn.Module:
    """Phần trích đặc trưng, đầu ra (B, 64)."""
    return nn.Sequential(
        nn.Conv2d(1, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
        nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(),
        nn.AdaptiveMaxPool2d(1), nn.Flatten())


def fit(body: nn.Module, x: torch.Tensor, y: torch.Tensor,
        body_lr: float) -> nn.Module:
    """Gắn lớp cuối mới rồi học. body_lr = 0: đóng băng phần thân."""
    head = nn.Linear(64, int(y.max()) + 1)
    for p in body.parameters():
        p.requires_grad_(body_lr > 0)
    groups = [{"params": head.parameters(), "lr": 3e-3}]
    if body_lr > 0:
        groups.append({"params": body.parameters(), "lr": body_lr})
    optimizer = torch.optim.Adam(groups)
    for _ in range(300):
        batch = torch.randint(0, len(x), (32,))
        logits = head(body(x[batch]))
        loss = nn.functional.cross_entropy(logits, y[batch])
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
    return nn.Sequential(body, head)


def compare(source: tuple, target: tuple, shots: int) -> list[float]:
    """Accuracy khi học từ đầu, đóng băng và fine-tuning."""
    pretrained = backbone()
    fit(pretrained, *source, 3e-3)
    new_x, new_y = target
    order = torch.randperm(len(new_y))
    few = torch.cat([order[new_y[order] == k][:shots]
                     for k in new_y.unique()])
    rest = torch.ones(len(new_y), dtype=torch.bool)
    rest[few] = False  # phần còn lại dùng để kiểm tra
    scores = []
    for start, body_lr in ((backbone(), 3e-3), (pretrained, 0.0),
                           (pretrained, 1e-3)):
        model = fit(copy.deepcopy(start), new_x[few], new_y[few], body_lr)
        with torch.no_grad():
            hit = model(new_x[rest]).argmax(1) == new_y[rest]
        scores.append(hit.float().mean().item())
    return scores


narrow, broad = [], []
for seed in range(5):
    torch.manual_seed(seed)
    small = y < 5  # nguồn hẹp: chỉ biết 0..4, đích là 5..9
    narrow.append(compare((x[small], y[small]),
                          (x[~small], y[~small] - 5), shots=10))
    half = torch.randperm(len(y)) < 900  # hai nửa không trùng ảnh
    new_camera = 0.5 * x + 0.3 * torch.rand_like(x)  # nhạt và nhiễu
    broad.append(compare((x[half], y[half]),
                         (new_camera[~half], y[~half]), shots=5))
print("nguồn              từ đầu   đóng băng   fine-tuning")
for name, runs in (("hẹp, lớp khác", narrow), ("rộng, camera mới", broad)):
    a, b, c = torch.tensor(runs).mean(dim=0).tolist()
    print(f"{name:18s} {a:.3f}    {b:.3f}       {c:.3f}")
```

```output
nguồn              từ đầu   đóng băng   fine-tuning
hẹp, lớp khác      0.956    0.882       0.951
rộng, camera mới   0.804    0.901       0.870
```

Học trước **không phải lúc nào cũng có lợi**. Khi nguồn chỉ có năm lớp, các đặc trưng học được quá chuyên biệt: đóng băng chúng thua cả học từ đầu, còn fine-tuning chỉ gỡ hòa. Khi nguồn bao quát hơn bài toán đích, học trước thắng rõ, và đóng băng còn tốt hơn fine-tuning vì 50 ảnh quá ít để chỉnh cả mạng. ImageNet có ích chính vì nó rất rộng. Hãy luôn giữ một baseline học từ đầu để biết mình đang ở tình huống nào.

Với mạng thật, phần thân đến từ thư viện như `torchvision` hay `timm`. Các bước còn lại giống hệt: thay lớp cuối, chọn đóng băng hay không, dùng learning rate nhỏ hơn cho phần đã học.

## Bẫy thường gặp trong production

### Tiền xử lý lúc phục vụ khác lúc huấn luyện

Đây là nguyên nhân hàng đầu khiến mô hình ảnh tốt trên notebook nhưng tệ trên server. Không có lỗi nào được báo:

- **Thứ tự kênh.** OpenCV đọc ảnh theo BGR, Pillow đọc theo RGB.
- **Thang giá trị.** Mạng học với pixel từ 0 tới 1 nhưng server gửi 0 tới 255.
- **Thống kê chuẩn hóa.** Mạng học trước trên ImageNet cần đúng `mean` và `std` đi kèm trọng số.
- **Cách resize.** Hai thư viện dùng hai kiểu nội suy khác nhau, và ảnh bị méo tỉ lệ nếu không cắt.

Hãy đóng gói tiền xử lý cùng mô hình, và viết một test: cùng một file ảnh đi qua hai đường phải cho tensor giống nhau.

### Nhầm trục khi chuyển ảnh sang tensor

```python title="reshape không phải là đổi trục"
import numpy as np

image = np.zeros((4, 6, 3), dtype=np.uint8)  # (H, W, C) như Pillow
image[..., 0] = 200  # ảnh đỏ thuần
wrong = image.reshape(3, 4, 6)  # đúng shape, sai nội dung
right = image.transpose(2, 0, 1)  # (C, H, W)
print("shape giống nhau:", wrong.shape == right.shape)
print("reshape,   trung bình từng kênh:", wrong.mean((1, 2)).round(1))
print("transpose, trung bình từng kênh:", right.mean((1, 2)).round(1))
```

```output
shape giống nhau: True
reshape,   trung bình từng kênh: [66.7 66.7 66.7]
transpose, trung bình từng kênh: [200.   0.   0.]
```

`reshape` chỉ đọc lại dải bộ nhớ theo shape mới, như đã thấy ở [bài NumPy](/lesson/numpy-va-vectorization). Mọi kênh bị trộn vào nhau, mạng vẫn chạy và vẫn học được phần nào. Hãy dùng `transpose` hoặc `permute`, và **vẽ ảnh ra** ngay trước khi đưa vào mô hình.

### Augmentation làm đổi nhãn

**Data augmentation** tạo thêm mẫu bằng cách lật, xoay, cắt, đổi màu. Nó chỉ đúng khi phép biến đổi **không đổi nhãn**. Xoay 180 độ biến số 6 thành số 9. Lật ngang làm hỏng biển báo rẽ trái, chữ viết, và ảnh X-quang khi bên trái hay phải có ý nghĩa. Đổi màu mạnh phá bài toán phân loại độ chín của trái cây. Với mỗi phép biến đổi, hãy tự hỏi một người có còn gán đúng nhãn cũ không. Và chỉ áp dụng cho tập train.

### Batch norm vẫn thay đổi dù đã đóng băng

```python no-run title="requires_grad=False chưa đủ"
import torch
from torch import nn

torch.manual_seed(0)
body = nn.Sequential(nn.Conv2d(3, 4, 3), nn.BatchNorm2d(4))
for p in body.parameters():
    p.requires_grad_(False)  # tưởng là đã đóng băng

x = torch.randn(16, 3, 8, 8) * 2 + 1  # dữ liệu mới, thống kê khác
for mode in ("train", "eval"):
    body.train(mode == "train")
    before = body[1].running_mean.clone()
    body(x)
    changed = not torch.equal(before, body[1].running_mean)
    print(f"{mode:5s}: trung bình trượt thay đổi: {changed}")
```

```output
train: trung bình trượt thay đổi: True
eval : trung bình trượt thay đổi: False
```

Trung bình trượt là buffer, không phải tham số, nên nó được cập nhật ở mỗi lượt xuôi khi mô hình ở chế độ `train()`. Phần thân "đóng băng" vì vậy vẫn trôi dần. Khi fine-tuning với batch nhỏ, hãy gọi `body.eval()` **sau** `model.train()` ở đầu mỗi epoch.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "shape-lop-tuyen-tinh",
    "prompt": "Ảnh $3 \\times 64 \\times 64$ đi qua conv($k=3, p=1, s=1$, 32 kênh), max pool 2, conv($k=3, p=1, s=2$, 64 kênh), rồi `Flatten`. Lớp `nn.Linear` kế tiếp cần bao nhiêu đầu vào?",
    "options": [
      { "text": "$64 \\cdot 32 \\cdot 32 = 65536$", "explanation": "Mới tính một lần giảm kích thước. Còn lớp convolution thứ hai có stride 2." },
      { "text": "$64 \\cdot 16 \\cdot 16 = 16384$", "explanation": "Đúng. Convolution đầu giữ 64, pooling còn 32, convolution stride 2 cho $\\lfloor (32 + 2 - 3)/2 \\rfloor + 1 = 16$. Nhân với 64 kênh.", "correct": true },
      { "text": "$64 \\cdot 15 \\cdot 15 = 14400$", "explanation": "Đây là kết quả khi quên padding ở lớp stride 2. Có $p = 1$ thì ra 16." },
      { "text": "64, vì có 64 kênh", "explanation": "Điều này chỉ đúng nếu có global average pooling trước `Flatten`." }
    ]
  },
  {
    "id": "sau-hon-train-te-hon",
    "prompt": "CNN 18 lớp đạt train accuracy 94%. Thêm cho đủ 50 lớp cùng kiểu, có batch norm, không có nhánh tắt: train accuracy còn 88%, validation cũng giảm. Kết luận nào đúng?",
    "options": [
      { "text": "Mạng 50 lớp overfitting, cần thêm dropout", "explanation": "Overfitting làm train accuracy **tăng**. Ở đây chính train accuracy giảm." },
      { "text": "Mạng 50 lớp biểu diễn được ít hàm hơn", "explanation": "Ngược lại, nó chứa mọi hàm của mạng 18 lớp nếu các lớp thừa là hàm đồng nhất." },
      { "text": "Mạng sâu khó tối ưu hơn. Thêm residual connection", "explanation": "Đúng. Train kém đi khi thêm lớp là vấn đề tối ưu mà ResNet nhắm tới. Nhánh tắt làm hàm đồng nhất trở nên dễ học và cho gradient đường đi thẳng.", "correct": true }
    ]
  },
  {
    "id": "anh-lon-vat-lon",
    "prompt": "Mạng gồm 5 lớp convolution $3 \\times 3$ stride 1, rồi global average pooling, phân loại ảnh $512 \\times 512$ theo hình dáng của vật chiếm nửa ảnh. Kết quả kém, trong khi hoa văn bề mặt thì phân biệt tốt. Vì sao?",
    "options": [
      { "text": "Receptive field chỉ là 11 pixel, nên không ô nào thấy được hình dáng tổng thể", "explanation": "Đúng. $1 + 5 \\cdot 2 = 11$. Hoa văn nằm gọn trong 11 pixel, còn hình dáng thì không. Thêm stride hoặc pooling để receptive field tăng nhanh, hoặc thu nhỏ ảnh.", "correct": true },
      { "text": "Quá ít tham số nên phải tăng số kênh", "explanation": "Thêm kênh giúp dò nhiều loại mẫu hơn, nhưng mỗi mẫu vẫn chỉ rộng 11 pixel." },
      { "text": "Global average pooling chỉ chạy với ảnh vuông nhỏ", "explanation": "Lớp này nhận mọi kích thước. Nó lấy trung bình các dấu hiệu cục bộ, nên không tự tạo ra thông tin về hình dáng." }
    ]
  },
  {
    "id": "server-kem-hon",
    "prompt": "Mô hình fine-tune đạt 95% trên tập test. Trên server, cùng những ảnh đó chỉ còn 71%, không có lỗi nào trong log. Kiểm tra gì trước?",
    "options": [
      { "text": "Thu thập thêm dữ liệu và huấn luyện lại vì có drift", "explanation": "Đây vẫn là **cùng** những ảnh đó nên dữ liệu không đổi. Khác biệt nằm ở đường đi của ảnh tới mô hình." },
      { "text": "So tensor đầu vào của cùng một ảnh ở hai môi trường, và chế độ `eval()`", "explanation": "Đúng. Thứ tự kênh, thang giá trị, chuẩn hóa hay resize khác nhau đều làm giảm accuracy mà không báo lỗi. So tensor từng bước sẽ chỉ ra chỗ lệch đầu tiên.", "correct": true },
      { "text": "Đổi sang mạng lớn hơn", "explanation": "Mạng hiện tại đã đạt 95% với đúng những ảnh này. Khả năng của mạng không phải vấn đề." }
    ]
  }
]
```

### Bài tập

Các mạng cho điện thoại thay convolution thường bằng **depthwise separable convolution**, gồm hai bước:

1. **Depthwise:** mỗi kênh vào có một kernel $k \times k$ riêng và chỉ nhìn kênh đó.
2. **Pointwise:** một convolution $1 \times 1$ trộn các kênh lại.

- $\mathbf{X}$: $(C_{\text{in}} \times H \times W)$. $\mathbf{D}$: $(C_{\text{in}} \times k \times k)$. $\mathbf{Q}$: $(C_{\text{out}} \times C_{\text{in}})$. Bỏ qua bias.

Viết `separable(X, D, Q)` bằng NumPy với padding giữ nguyên kích thước. Chứng minh rằng nó là trường hợp đặc biệt của (1) bằng cách tìm $\mathbf{W}$ tương đương, kiểm chứng bằng số, rồi tính tỉ lệ tham số khi $C_{\text{in}} = 128$, $C_{\text{out}} = 256$, $k = 3$.

````solution title="Lời giải"
Viết cả hai bước thành một công thức:

$$
Y_{c,i,j} = \sum_{c'} Q_{c,c'} \sum_{u,v} D_{c',u,v}\, X_{c',\,i+u,\,j+v}
= \sum_{c'}\sum_{u,v} \underbrace{Q_{c,c'}\, D_{c',u,v}}_{W_{c,c',u,v}}\, X_{c',\,i+u,\,j+v}
$$

- $\mathbf{Y}$: $(C_{\text{out}} \times H \times W)$. $\mathbf{W}$: $(C_{\text{out}} \times C_{\text{in}} \times k \times k)$.

Đây là convolution thường với kernel bị ép thành dạng tích. Mọi kernel đầu ra dùng chung $C_{\text{in}}$ mẫu không gian, chỉ khác hệ số trộn. Số tham số giảm từ $C_{\text{out}} C_{\text{in}} k^2$ xuống $C_{\text{in}} k^2 + C_{\text{out}} C_{\text{in}}$, tức còn $1/C_{\text{out}} + 1/k^2$ lần.

```python title="Depthwise separable convolution"
import numpy as np
from numpy.lib.stride_tricks import sliding_window_view


def windows(X: np.ndarray, k: int) -> np.ndarray:
    """Mọi mảnh k x k, padding giữ nguyên cỡ: (C, H, W, k, k)."""
    p = k // 2
    padded = np.pad(X, ((0, 0), (p, p), (p, p)))
    return sliding_window_view(padded, (k, k), axis=(1, 2))


def conv(X: np.ndarray, W: np.ndarray) -> np.ndarray:
    """Công thức (1) không bias. W: (C_out, C_in, k, k)."""
    return np.einsum("ocuv,chwuv->ohw", W, windows(X, W.shape[-1]))


def separable(X: np.ndarray, D: np.ndarray, Q: np.ndarray) -> np.ndarray:
    """D: (C_in, k, k), Q: (C_out, C_in)."""
    depth = np.einsum("cuv,chwuv->chw", D, windows(X, D.shape[-1]))
    return np.einsum("oc,chw->ohw", Q, depth)  # trộn kênh


rng = np.random.default_rng(0)
X = rng.normal(size=(4, 10, 12))
D, Q = rng.normal(size=(4, 3, 3)), rng.normal(size=(6, 4))
W = np.einsum("oc,cuv->ocuv", Q, D)  # kernel tương đương
Y = separable(X, D, Q)
print("shape:", Y.shape, "| khớp conv thường:", np.allclose(Y, conv(X, W)))

c_in, c_out, k = 128, 256, 3
full, light = c_out * c_in * k**2, c_in * k**2 + c_out * c_in
print(f"tham số: {full} -> {light}, còn {light / full:.1%}")
```

```output
shape: (6, 10, 12) | khớp conv thường: True
tham số: 294912 -> 33920, còn 11.5%
```

Số phép nhân giảm theo cùng tỉ lệ, vì cả hai đều trượt qua cùng số vị trí. Cái giá là khả năng biểu diễn thấp hơn, thường được bù bằng nhiều lớp hoặc nhiều kênh hơn. Trong PyTorch, bước depthwise là `nn.Conv2d(c, c, k, padding=k // 2, groups=c)`.
````

### Mang theo sang bài sau

- Convolution là tích vô hướng trượt khắp ảnh: kết nối cục bộ, dùng chung trọng số.
- Tính trước shape bằng (2) và receptive field bằng (4), đừng thử sai.
- Residual connection cho gradient đường đi thẳng. Dữ liệu ít thì bắt đầu từ mạng đã học trước.

Ảnh có kích thước cố định và cấu trúc hai chiều. Văn bản, âm thanh và chuỗi giao dịch lại có độ dài tùy ý, và thứ tự quyết định ý nghĩa. Đó là chủ đề của bài [Mô hình chuỗi: RNN, LSTM và embedding](/lesson/mo-hinh-chuoi-rnn-lstm).
