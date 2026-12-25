## Trực giác

Bạn đứng trước một bàn điều khiển có một triệu núm vặn. Trên màn hình chỉ có một con số: loss, tức mức sai của mô hình. Nhiệm vụ là vặn các núm sao cho con số đó nhỏ nhất. Nên vặn núm nào, theo chiều nào?

Cách ngây thơ là thử: nhích một núm một chút, xem loss đổi bao nhiêu, trả về chỗ cũ, rồi sang núm tiếp theo. Mỗi lần thử phải chạy lại cả mô hình. Nếu một lần chạy mất 0,1 giây thì hỏi hết một triệu núm mất hơn 27 giờ, chỉ để biết hướng đi cho **một** bước. Huấn luyện cần hàng nghìn bước như vậy.

Bài này dựng nên cách làm tốt hơn, gồm ba ý:

1. **Đạo hàm** (derivative) trả lời câu hỏi cho một núm: nhích đầu vào một chút thì đầu ra đổi gấp mấy lần mức nhích?
2. **Gradient** gom câu trả lời của mọi núm vào một vector. Vector này chỉ hướng làm loss tăng nhanh nhất, nên ta đi ngược lại.
3. **Chain rule** cho phép tính toàn bộ gradient với chi phí chỉ bằng vài lần chạy mô hình, dù có một triệu hay một tỉ núm. Đó là nền tảng của backpropagation.

Ý thứ ba dựa trên một nhận xét quen thuộc. Nếu tỉ giá tăng 1% làm giá nhập tăng 2%, và giá nhập tăng 1% làm giá bán tăng 0,5%, thì tỉ giá tăng 1% làm giá bán tăng khoảng $2 \cdot 0.5 = 1$ phần trăm. Ảnh hưởng qua một chuỗi thì **nhân** với nhau.

## Nền tảng toán học

### Đạo hàm: tỉ lệ thay đổi tại một điểm

$$
f'(x) = \frac{df}{dx} = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}
\tag{1}
$$

- $x$, $h$ và $f(x)$ đều là vô hướng. $h$ là mức nhích.

Cách đọc hữu ích nhất cho ML là **xấp xỉ tuyến tính**: khi $h$ nhỏ,

$$
f(x + h) \approx f(x) + f'(x)\, h
\tag{2}
$$

Nhìn đủ gần, mọi đường cong trơn đều giống đường thẳng, và $f'(x)$ là độ dốc của đường thẳng đó. Với $f(x) = x^2$ tại $x = 1.5$, đạo hàm là $2x = 3$. Nhích thêm $0.01$ thì $f$ tăng khoảng $0.03$. Giá trị chính xác là $0.0301$.

Những đạo hàm bạn sẽ gặp đi gặp lại:

| Hàm | Đạo hàm | Xuất hiện ở |
|---|---|---|
| $x^p$ | $p\,x^{p-1}$ | MSE, regularization |
| $e^x$ | $e^x$ | softmax |
| $\ln x$ | $1 / x$ | cross-entropy, log-likelihood |
| $\sigma(x) = 1 / (1 + e^{-x})$ | $\sigma(x)\,(1 - \sigma(x))$ | hồi quy logistic |
| $\tanh x$ | $1 - \tanh^2 x$ | RNN, LSTM |
| $\max(0, x)$ | 1 nếu $x > 0$, 0 nếu $x < 0$ | ReLU |

ReLU không có đạo hàm tại đúng $x = 0$. Trong thực tế, thư viện quy ước lấy 0 ở đó, và điều này hầu như không gây ảnh hưởng.

### Đạo hàm riêng và gradient

Khi $f$ nhận nhiều đầu vào, **đạo hàm riêng** (partial derivative) $\partial f / \partial x_j$ đo ảnh hưởng của riêng $x_j$, coi các đầu vào khác là hằng số. **Gradient** gom tất cả lại:

$$
\nabla f(\mathbf{x}) =
\begin{bmatrix}
\dfrac{\partial f}{\partial x_1} & \cdots & \dfrac{\partial f}{\partial x_d}
\end{bmatrix}^\top
\tag{3}
$$

- $\mathbf{x}$: $(d)$, $f(\mathbf{x})$: vô hướng, $\nabla f(\mathbf{x})$: $(d)$.

Quy tắc shape đáng nhớ nhất của bài: **gradient của một vô hướng theo biến nào thì có đúng shape của biến đó**. Loss theo ma trận trọng số $(m \times n)$ có gradient $(m \times n)$. Nếu code của bạn cho ra shape khác, code sai.

Với ví dụ $f(x_1, x_2) = \frac{1}{2}(x_1^2 + 3x_2^2)$, gradient là $(x_1, 3x_2)$.

### Vì sao đi ngược gradient thì giảm nhanh nhất

Mở rộng (2) cho nhiều biến, với một bước nhích $\boldsymbol{\delta}$ shape $(d)$:

$$
f(\mathbf{x} + \boldsymbol{\delta}) \approx f(\mathbf{x}) + \nabla f(\mathbf{x})^\top \boldsymbol{\delta}
= f(\mathbf{x}) + \lVert \nabla f(\mathbf{x}) \rVert_2 \, \lVert \boldsymbol{\delta} \rVert_2 \cos\theta
\tag{4}
$$

Vế phải dùng công thức hình học của [tích vô hướng](/lesson/vector-va-ma-tran), với $\theta$ là góc giữa bước đi và gradient. Trong mọi bước có cùng độ dài, $f$ tăng nhiều nhất khi $\cos\theta = 1$ (đi theo gradient) và giảm nhiều nhất khi $\cos\theta = -1$ (đi ngược lại). Khi $\cos\theta = 0$, $f$ gần như không đổi: ta đang đi dọc theo **đường đồng mức**, nên gradient luôn vuông góc với đường đồng mức.

Lưu ý chữ "gần như" trong (4): kết luận này chỉ đúng với bước nhỏ. Bước quá dài thì xấp xỉ hỏng, và loss có thể tăng. Đó là câu chuyện learning rate của [bài tối ưu](/lesson/toi-uu-voi-gradient-descent).

### Jacobian: khi đầu ra cũng là vector

Hàm $\mathbf{f}: \mathbb{R}^{d} \to \mathbb{R}^{m}$ có $m$ đầu ra, mỗi đầu ra có một gradient. Xếp chúng thành hàng, ta có **Jacobian**:

$$
\mathbf{J} = \frac{\partial \mathbf{f}}{\partial \mathbf{x}},
\qquad
J_{ij} = \frac{\partial f_i}{\partial x_j}
\tag{5}
$$

- $\mathbf{J}$: $(m \times d)$, hàng ứng với đầu ra, cột ứng với đầu vào.
- Hàm tuyến tính $\mathbf{f}(\mathbf{x}) = \mathbf{A}\mathbf{x}$ có Jacobian đúng bằng $\mathbf{A}$.
- Hàm áp dụng từng phần tử như sigmoid có Jacobian là ma trận chéo $(d \times d)$.

### Chain rule

Với hàm hợp $y = f(g(x))$, đặt $u = g(x)$. Đạo hàm qua chuỗi là tích các đạo hàm từng khâu, và dạng nhiều biến là tích các Jacobian:

$$
\frac{dy}{dx} = \frac{dy}{du} \cdot \frac{du}{dx},
\qquad
\frac{\partial \mathbf{y}}{\partial \mathbf{x}} =
\frac{\partial \mathbf{y}}{\partial \mathbf{u}} \,
\frac{\partial \mathbf{u}}{\partial \mathbf{x}}
\tag{6}
$$

- Với $\mathbf{x}$: $(d)$, $\mathbf{u}$: $(k)$, $\mathbf{y}$: $(m)$, shape là $(m \times d) = (m \times k)(k \times d)$.

Nếu một biến ảnh hưởng tới đầu ra qua **nhiều đường**, ta cộng đóng góp của từng đường. Phép nhân ma trận trong (6) đã làm việc cộng đó: tổng chạy qua $k$ biến trung gian.

**Ví dụ: một neuron.** Lấy $z = wx + b$, $\hat{y} = \sigma(z)$, $\mathcal{L} = (\hat{y} - y)^2$, tất cả là vô hướng. Nhân các đạo hàm dọc theo chuỗi:

$$
\frac{\partial \mathcal{L}}{\partial w}
= \underbrace{2(\hat{y} - y)}_{\partial \mathcal{L} / \partial \hat{y}}
\cdot \underbrace{\hat{y}(1 - \hat{y})}_{\partial \hat{y} / \partial z}
\cdot \underbrace{x}_{\partial z / \partial w}
\tag{7}
$$

Với $b$, chỉ khâu cuối đổi: $\partial z / \partial b = 1$. Hai khâu đầu dùng lại được. **Tính một lần, dùng cho mọi tham số** là toàn bộ bí quyết của backpropagation.

### Đi từ đầu nào của chuỗi?

Một mạng nhiều lớp có gradient là tích nhiều Jacobian. Đầu ra cuối là loss vô hướng, nên ma trận ngoài cùng bên trái chỉ có một hàng. Từ bài 1.1, ta biết đặt ngoặc ở đâu quyết định chi phí. Với hai Jacobian $(1000 \times 1000)$ và một hàng $(1 \times 1000)$ ở bên trái:

- Đi từ phía loss, tức từ trái sang: $1000^2 + 1000^2$, khoảng 2 triệu phép nhân. Đây là **reverse mode**, hay backpropagation.
- Đi từ phía đầu vào, tức từ phải sang: $1000^3 + 1000^2$, khoảng 1 tỉ phép nhân. Đây là **forward mode**.

Vì loss là một số còn tham số thì hàng triệu, reverse mode thắng áp đảo. Cái giá phải trả là bộ nhớ: phải giữ lại các giá trị trung gian của lượt tính xuôi.

### Gradient của hồi quy tuyến tính

Với $\mathbf{X}$: $(n \times d)$, $\mathbf{w}$: $(d)$, $\mathbf{y}$: $(n)$ và loss MSE:

$$
\mathcal{L}(\mathbf{w}) = \frac{1}{n} \lVert \mathbf{X}\mathbf{w} - \mathbf{y} \rVert_2^2,
\qquad
\nabla \mathcal{L}(\mathbf{w}) = \frac{2}{n}\, \mathbf{X}^\top (\mathbf{X}\mathbf{w} - \mathbf{y})
\tag{8}
$$

Đặt $\mathbf{r} = \mathbf{X}\mathbf{w} - \mathbf{y}$, shape $(n)$. Đạo hàm của $\frac{1}{n}\sum_i r_i^2$ theo $\mathbf{r}$ là $\frac{2}{n}\mathbf{r}^\top$, shape $(1 \times n)$. Jacobian của $\mathbf{r}$ theo $\mathbf{w}$ là $\mathbf{X}$, shape $(n \times d)$. Nhân lại được $(1 \times d)$, rồi chuyển vị thành cột $(d)$. Kiểm tra shape của (8): $(d \times n)(n) = (d)$, đúng shape của $\mathbf{w}$.

## Trực quan hóa và video

![Bên trái: đường cong x bình phương và tiếp tuyến tại x bằng 1,5 có độ dốc 3. Bên phải: các đường đồng mức hình elip, tại mỗi điểm mũi tên gradient vuông góc với đường đồng mức và chỉ ra ngoài, mũi tên ngược lại chỉ vào trong.](/images/gradient-va-duong-dong-muc.svg)

Hình phải vẽ đúng hàm $\frac{1}{2}(x_1^2 + 3x_2^2)$ ở trên. Các mũi tên có cùng độ dài để dễ nhìn hướng. Chú ý rằng mũi tên màu xanh lá **không** chỉ thẳng vào cực tiểu (dấu +). Hướng giảm nhanh nhất tại chỗ không phải là đường ngắn nhất tới đích.

**Tự thử:**

1. Ở hình trái, tại $x = 0$ tiếp tuyến nằm ngang. Đạo hàm bằng bao nhiêu, và điều đó nói gì về điểm này?
2. Ở hình phải, có những điểm nào mà mũi tên xanh lá chỉ đúng vào cực tiểu? Gợi ý: khi nào $(x_1, 3x_2)$ cùng phương với $(x_1, x_2)$?
3. Mở [Optimizer Arena](/playground?id=optimizer-arena), chọn "Convex bowl", và xem SGD đi lòng vòng vì lý do vừa nêu.

### Video tham khảo

```video
{
  "title": "Visualizing the chain rule and product rule",
  "source": "3Blue1Brown, Essence of calculus",
  "youtubeId": "YG15m2VwSjA",
  "searchQuery": "3Blue1Brown visualizing the chain rule and product rule essence of calculus"
}
```

```video
{
  "title": "The spelled-out intro to neural networks and backpropagation: building micrograd",
  "source": "Andrej Karpathy",
  "youtubeId": "VMj-3S1tku0",
  "searchQuery": "Andrej Karpathy spelled-out intro to neural networks and backpropagation building micrograd"
}
```

## Code thực hành

### Đạo hàm số và cỡ bước $h$

Ta không lấy được giới hạn trên máy, nhưng có thể chọn $h$ nhỏ. **Sai phân trung tâm** $\frac{f(x+h) - f(x-h)}{2h}$ chính xác hơn hẳn sai phân một phía, vì các sai số bậc thấp triệt tiêu nhau.

```python title="h nhỏ hơn không phải lúc nào cũng tốt hơn"
import math
from collections.abc import Callable


def forward_diff(f: Callable[[float], float], x: float, h: float) -> float:
    """Đúng theo công thức (1) với h hữu hạn."""
    return (f(x + h) - f(x)) / h


def central_diff(f: Callable[[float], float], x: float, h: float) -> float:
    """Nhích về cả hai phía, sai số cỡ h^2 thay vì h."""
    return (f(x + h) - f(x - h)) / (2 * h)


exact = math.exp(1.0)  # đạo hàm của e^x là chính nó
print("h       một phía   trung tâm")
for h in (1e-1, 1e-3, 1e-5, 1e-8, 1e-12):
    one_sided = abs(forward_diff(math.exp, 1.0, h) - exact)
    central = abs(central_diff(math.exp, 1.0, h) - exact)
    print(f"{h:.0e}   {one_sided:.0e}      {central:.0e}")
```

```output
h       một phía   trung tâm
1e-01   1e-01      5e-03
1e-03   1e-03      5e-07
1e-05   1e-05      6e-11
1e-08   7e-09      7e-09
1e-12   4e-04      2e-04
```

Sai số giảm rồi lại **tăng**. Khi $h$ quá nhỏ, $f(x+h)$ và $f(x-h)$ giống nhau tới hầu hết các chữ số, nên phép trừ chỉ còn lại nhiễu làm tròn. Với `float64`, $h$ cỡ $10^{-5}$ là lựa chọn an toàn cho sai phân trung tâm.

### Gradient check cho hồi quy tuyến tính

Đây là công cụ quan trọng nhất của bài. Mỗi khi tự suy ra một gradient, hãy so nó với sai phân số trên một bài toán nhỏ.

```python title="Công thức (8) và kiểm tra bằng sai phân"
from collections.abc import Callable

import numpy as np


def mse(w: np.ndarray, X: np.ndarray, y: np.ndarray) -> float:
    """Trung bình bình phương sai số."""
    residual = X @ w - y  # (n, d) @ (d,) - (n,) -> (n,)
    return float(np.mean(residual**2))


def mse_grad(w: np.ndarray, X: np.ndarray, y: np.ndarray) -> np.ndarray:
    """Công thức (8), cùng shape với w."""
    residual = X @ w - y  # shape: (n,)
    return 2 / len(y) * X.T @ residual  # (d, n) @ (n,) -> (d,)


def numerical_grad(
    f: Callable[[np.ndarray], float], w: np.ndarray, h: float = 1e-5
) -> np.ndarray:
    """Thử từng núm một: cần 2d lần gọi f."""
    grad = np.zeros_like(w)
    for j in range(w.size):
        step = np.zeros_like(w)
        step[j] = h  # chỉ nhích tham số thứ j
        grad[j] = (f(w + step) - f(w - step)) / (2 * h)
    return grad


rng = np.random.default_rng(0)
X = rng.normal(size=(20, 4))  # n = 20, d = 4
y = rng.normal(size=20)
w = rng.normal(size=4)

analytic = mse_grad(w, X, y)
numeric = numerical_grad(lambda v: mse(v, X, y), w)
gap = np.linalg.norm(analytic - numeric)
relative = gap / (np.linalg.norm(analytic) + np.linalg.norm(numeric))
print("shape:", analytic.shape, "== shape của w:", w.shape)
print("sai số tương đối dưới 1e-7:", relative < 1e-7)

# Công thức (4): cùng độ dài bước, đi ngược gradient giảm nhiều nhất
length = 1e-3
steepest = mse(w - length * analytic / np.linalg.norm(analytic), X, y)
others = rng.normal(size=(1000, 4))  # 1000 hướng ngẫu nhiên
others *= length / np.linalg.norm(others, axis=1, keepdims=True)
best_random = min(mse(w + step, X, y) for step in others)
print("thắng cả 1000 hướng ngẫu nhiên:", steepest < best_random)
```

```output
shape: (4,) == shape của w: (4,)
sai số tương đối dưới 1e-7: True
thắng cả 1000 hướng ngẫu nhiên: True
```

Dùng sai số **tương đối** vì gradient có thể rất lớn hoặc rất nhỏ. Mức tham khảo với `float64`: dưới $10^{-7}$ là tốt, trên $10^{-3}$ gần như chắc chắn có lỗi.

### Chain rule bằng tay trên một neuron

```python title="Tính xuôi rồi tính ngược, công thức (7)"
import math

x, y = 2.0, 1.0  # một mẫu dữ liệu
w, b = -0.5, 0.3  # tham số hiện tại

# Lượt xuôi: giữ lại mọi giá trị trung gian
z = w * x + b
y_hat = 1 / (1 + math.exp(-z))
loss = (y_hat - y) ** 2
print(f"z = {z:.4f}, y_hat = {y_hat:.4f}, loss = {loss:.4f}")

# Lượt ngược: bắt đầu từ loss, nhân dần đạo hàm của từng khâu
d_y_hat = 2 * (y_hat - y)  # dL / dy_hat
d_z = d_y_hat * y_hat * (1 - y_hat)  # nhân thêm dy_hat / dz
d_w = d_z * x  # nhân thêm dz / dw
d_b = d_z * 1.0  # dùng lại d_z, không tính lại từ đầu
print(f"dL/dw = {d_w:.6f}, dL/db = {d_b:.6f}")
```

```output
z = -0.7000, y_hat = 0.3318, loss = 0.4465
dL/dw = -0.592583, dL/db = -0.296292
```

PyTorch làm đúng việc này cho bạn. Nó ghi lại các phép tính của lượt xuôi rồi đi ngược chuỗi khi bạn gọi `backward()`:

```python no-run title="Đối chiếu với autograd của PyTorch"
import torch

x, y = torch.tensor(2.0), torch.tensor(1.0)
w = torch.tensor(-0.5, requires_grad=True)  # yêu cầu theo dõi gradient
b = torch.tensor(0.3, requires_grad=True)

loss = (torch.sigmoid(w * x + b) - y) ** 2  # lượt xuôi, đồ thị được ghi
loss.backward()  # lượt ngược, kết quả nằm trong .grad
print(f"dL/dw = {w.grad.item():.6f}, dL/db = {b.grad.item():.6f}")
```

```output
dL/dw = -0.592583, dL/db = -0.296292
```

### Jacobian và thứ tự nhân

```python title="Tích Jacobian đi từ loss và đi từ đầu vào"
import numpy as np

rng = np.random.default_rng(0)
A = rng.normal(size=(5, 3))  # lớp 1: R^3 -> R^5
B = rng.normal(size=(4, 5))  # lớp 2: R^5 -> R^4
x = rng.normal(size=3)

# Lượt xuôi: loss = tổng bình phương của B tanh(A x)
u = np.tanh(A @ x)  # shape: (5,)
v = B @ u  # shape: (4,)
loss = np.sum(v**2)  # vô hướng

# Jacobian của từng khâu, theo công thức (5)
J_loss = 2 * v[None, :]  # shape: (1, 4)
J_tanh = np.diag(1 - u**2)  # từng phần tử -> ma trận chéo (5, 5)

reverse = ((J_loss @ B) @ J_tanh) @ A  # từ loss về: luôn là một hàng
forward = J_loss @ (B @ (J_tanh @ A))  # từ đầu vào ra: luôn là ma trận
print("shape:", reverse.shape)
print("bằng nhau:", np.allclose(reverse, forward))

# Thực tế không ai tạo ma trận chéo: nhân từng phần tử là đủ
grad = A.T @ ((B.T @ (2 * v)) * (1 - u**2))  # shape: (3,)
print("cách viết gọn:", np.allclose(grad, reverse[0]))
```

```output
shape: (1, 3)
bằng nhau: True
cách viết gọn: True
```

Dòng gần cuối chính là backpropagation: đi ngược từng lớp, nhân với ma trận chuyển vị của lớp tuyến tính, nhân từng phần tử với đạo hàm của hàm kích hoạt. Bài [Mạng nơ-ron và backpropagation](/lesson/mang-neural-va-backpropagation) áp dụng nó cho mạng hoàn chỉnh.

## Bẫy thường gặp trong production

### Gradient tắt dần khi chuỗi dài

Đạo hàm của sigmoid lớn nhất là $0.25$, đạt tại $z = 0$. Chain rule nhân các đạo hàm lại, nên riêng phần sigmoid của 20 lớp đã nhân gradient với tối đa $0.25^{20} \approx 9 \times 10^{-13}$. Các lớp gần đầu vào gần như không học, còn loss thì vẫn giảm chút ít nhờ các lớp cuối, nên rất dễ tưởng mô hình đã hết khả năng. Cách phát hiện là ghi log norm của gradient **theo từng lớp**. Cách chữa: ReLU, residual connection, khởi tạo và chuẩn hóa hợp lý, xem bài [Huấn luyện mạng sâu ổn định](/lesson/huan-luyen-mang-sau).

### Gradient là nan dù loss vẫn bình thường

Hàm `sqrt` có đạo hàm vô hạn tại 0, và `log` cũng vậy. Khi chain rule nhân vô hạn với 0, kết quả là `nan`. Che giá trị xấu bằng `torch.where` không cứu được, vì lượt ngược vẫn đi qua nhánh bị che:

```python no-run title="Loss đúng, gradient hỏng"
import torch

x = torch.tensor([0.0, 1.0], requires_grad=True)
zero = torch.zeros(2)

masked = torch.where(x > 0, torch.log(x), zero)  # che SAU khi tính log
masked.sum().backward()
print("loss:", masked.sum().item(), "| grad:", x.grad.tolist())

x.grad = None  # xóa gradient cũ
safe = torch.where(x > 0, x, torch.ones(2))  # thay đầu vào TRƯỚC log
torch.where(x > 0, torch.log(safe), zero).sum().backward()
print("grad sau khi sửa:", x.grad.tolist())
```

```output
loss: 0.0 | grad: [nan, 1.0]
grad sau khi sửa: [0.0, 1.0]
```

Một batch như thế đủ biến toàn bộ trọng số thành `nan`. Hãy thay đầu vào trước khi đưa vào hàm nguy hiểm, hoặc cộng một hằng số nhỏ: `torch.sqrt(s + 1e-12)`. Khi cần truy tìm, `torch.autograd.set_detect_anomaly(True)` chỉ ra phép tính gây lỗi, nhưng chậm nên chỉ bật lúc gỡ lỗi.

### Gradient check báo sai dù công thức đúng

Ba nguyên nhân thường gặp: chạy ở `float32` (sai số làm tròn lấn át, hãy chuyển sang `float64`), để dropout hoặc nhiễu ngẫu nhiên bật nên hai lần gọi hàm cho hai kết quả khác nhau, và điểm kiểm tra nằm sát chỗ gãy của ReLU. Cố định seed, tắt phần ngẫu nhiên rồi mới kết luận công thức sai.

### Quên rằng gradient cộng dồn

Trong PyTorch, `backward()` **cộng** vào `.grad` chứ không ghi đè, đúng theo quy tắc "nhiều đường thì cộng lại". Quên gọi `optimizer.zero_grad()` thì mỗi bước dùng tổng gradient của mọi bước trước. Loss thường giảm lúc đầu rồi dao động ngày càng mạnh, trông rất giống learning rate quá lớn.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "grad-shape",
    "prompt": "`W` có shape `(64, 10)`, batch `X` có shape `(32, 64)`, và loss là một số. Đồng nghiệp tự tính gradient theo `W` và được shape `(32, 64, 10)`. Nhận xét nào đúng?",
    "options": [
      { "text": "Đúng, vì mỗi mẫu trong batch có một gradient riêng", "explanation": "Đó là gradient của 32 loss riêng lẻ. Loss đã được gộp thành một số, nên đóng góp của các mẫu phải được cộng hoặc lấy trung bình theo trục batch." },
      { "text": "Sai: gradient của một vô hướng theo `W` phải có shape `(64, 10)`", "explanation": "Đúng. Mỗi phần tử của `W` có đúng một đạo hàm riêng. Khả năng cao là code quên gộp trục batch.", "correct": true },
      { "text": "Sai: gradient phải có shape `(10, 64)` vì công thức có chuyển vị", "explanation": "Chuyển vị trong công thức là để shape khớp khi nhân, không phải để đảo shape của kết quả. Phép cập nhật `W - lr * grad` cần cùng shape với `W`." },
      { "text": "Không kết luận được khi chưa biết loss là MSE hay cross-entropy", "explanation": "Quy tắc shape đúng với mọi loss vô hướng, không phụ thuộc công thức." }
    ]
  },
  {
    "id": "gradient-check-h",
    "prompt": "Gradient check bằng sai phân trung tâm ở `float64` cho sai số tương đối $10^{-2}$ với $h = 10^{-13}$. Đổi sang $h = 10^{-5}$ thì sai số còn $10^{-9}$. Kết luận nào đúng?",
    "options": [
      { "text": "Gradient giải tích đúng, sai số lúc đầu do làm tròn", "explanation": "Đúng. Với $h = 10^{-13}$, hai giá trị hàm trùng nhau ở gần hết chữ số có nghĩa, nên hiệu của chúng chủ yếu là nhiễu. $h = 10^{-5}$ cân bằng giữa sai số xấp xỉ và sai số làm tròn.", "correct": true },
      { "text": "Gradient giải tích sai, vì $h$ nhỏ hơn phải cho kết quả chính xác hơn", "explanation": "Điều này đúng trên giấy, nhưng sai trên máy vì số thực dấu phẩy động có độ chính xác hữu hạn." },
      { "text": "Hàm không có đạo hàm tại điểm đó", "explanation": "Nếu vậy thì sai số ở $h = 10^{-5}$ cũng không thể nhỏ tới $10^{-9}$." }
    ]
  },
  {
    "id": "lop-dau-khong-hoc",
    "prompt": "Mạng 15 lớp dùng sigmoid. Norm gradient của lớp cuối là $10^{-2}$, của lớp đầu là $10^{-11}$. Biện pháp nào nhắm đúng nguyên nhân?",
    "options": [
      { "text": "Tăng learning rate lên $10^{9}$ lần để bù cho lớp đầu", "explanation": "Lớp cuối cũng nhận learning rate đó và phân kỳ ngay. Chênh lệch giữa các lớp mới là vấn đề." },
      { "text": "Huấn luyện thêm nhiều epoch", "explanation": "Với gradient nhỏ hơn 9 bậc, lớp đầu cần thời gian dài gấp khoảng một tỉ lần để đi được cùng quãng đường." },
      { "text": "Đổi sigmoid sang ReLU và thêm residual connection", "explanation": "Đúng. Chain rule nhân thêm một thừa số không quá 0,25 cho mỗi lớp sigmoid. ReLU có đạo hàm 1 ở phần dương, và residual connection tạo một đường đi mà gradient không bị nhân nhỏ.", "correct": true },
      { "text": "Đổi từ `float32` sang `float64`", "explanation": "`float32` biểu diễn được $10^{-11}$ bình thường. Gradient nhỏ là do phép nhân dây chuyền, không phải do kiểu số." }
    ]
  },
  {
    "id": "reverse-mode",
    "prompt": "Bạn có hàm nhận 3 tham số thiết kế và trả về 5.000 giá trị cảm biến, và cần toàn bộ Jacobian. Cách nào rẻ hơn?",
    "options": [
      { "text": "Reverse mode, vì backpropagation luôn nhanh nhất", "explanation": "Reverse mode cần một lượt ngược cho mỗi đầu ra, tức 5.000 lượt. Nó chỉ thắng khi đầu ra ít, như một loss vô hướng." },
      { "text": "Forward mode, vì chỉ cần một lượt cho mỗi đầu vào", "explanation": "Đúng. Jacobian có shape $(5000 \\times 3)$. Forward mode tính mỗi lượt một cột, nên chỉ cần 3 lượt.", "correct": true },
      { "text": "Hai cách như nhau vì kết quả giống nhau", "explanation": "Kết quả giống nhau nhờ tính kết hợp, nhưng chi phí phụ thuộc vào thứ tự nhân, như ở bài 1.1." }
    ]
  }
]
```

### Bài tập

Hồi quy logistic dự đoán $\mathbf{p} = \sigma(\mathbf{X}\mathbf{w})$ và dùng loss binary cross-entropy:

$$
\mathcal{L}(\mathbf{w}) = -\frac{1}{n}\sum_{i=1}^{n} \bigl[\, y_i \ln p_i + (1 - y_i)\ln(1 - p_i) \,\bigr]
$$

- $\mathbf{X}$: $(n \times d)$, $\mathbf{w}$: $(d)$, $\mathbf{p}, \mathbf{y}$: $(n)$, với $y_i \in \{0, 1\}$.

Dùng chain rule suy ra $\nabla \mathcal{L}(\mathbf{w})$, viết hàm `bce_grad(w, X, y)`, rồi kiểm tra bằng sai phân trung tâm.

````solution title="Lời giải"
Xét một mẫu, với $z_i = \mathbf{x}_i^\top\mathbf{w}$ và $p_i = \sigma(z_i)$. Hai khâu đầu của chuỗi là

$$
\frac{\partial \mathcal{L}_i}{\partial p_i} = \frac{p_i - y_i}{p_i(1 - p_i)},
\qquad
\frac{\partial p_i}{\partial z_i} = p_i(1 - p_i)
$$

Nhân lại, mẫu số triệt tiêu và chỉ còn $p_i - y_i$. Khâu cuối $\partial z_i / \partial \mathbf{w}$ là $\mathbf{x}_i$. Cộng mọi mẫu:

$$
\nabla \mathcal{L}(\mathbf{w}) = \frac{1}{n}\, \mathbf{X}^\top(\mathbf{p} - \mathbf{y})
$$

Shape: $(d \times n)(n) = (d)$.

```python title="Gradient của BCE và gradient check"
import numpy as np


def sigmoid(z: np.ndarray) -> np.ndarray:
    return 1 / (1 + np.exp(-z))


def bce(w: np.ndarray, X: np.ndarray, y: np.ndarray) -> float:
    """Binary cross-entropy trung bình."""
    p = sigmoid(X @ w)  # shape: (n,)
    return float(-np.mean(y * np.log(p) + (1 - y) * np.log(1 - p)))


def bce_grad(w: np.ndarray, X: np.ndarray, y: np.ndarray) -> np.ndarray:
    """X^T (p - y) / n, cùng shape với w."""
    return X.T @ (sigmoid(X @ w) - y) / len(y)


rng = np.random.default_rng(0)
X = rng.normal(size=(30, 3))
y = rng.integers(0, 2, size=30).astype(float)
w = rng.normal(size=3)

h = 1e-5
numeric = np.array(
    [
        (bce(w + h * e, X, y) - bce(w - h * e, X, y)) / (2 * h)
        for e in np.eye(3)  # e là vector cơ sở: nhích từng tham số
    ]
)
print("shape:", bce_grad(w, X, y).shape)
print("khớp sai phân:", np.allclose(bce_grad(w, X, y), numeric, atol=1e-8))
```

```output
shape: (3,)
khớp sai phân: True
```

Sự triệt tiêu này rất quan trọng trong thực tế. Nếu dùng MSE với sigmoid, thừa số $p_i(1 - p_i)$ còn nguyên, nên mẫu bị đoán sai một cách tự tin lại gần như không có gradient. Với cross-entropy, sai càng nhiều thì gradient càng lớn. Bài [Hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy) dùng lại kết quả này.
````

### Mang theo sang bài sau

- Gradient của loss theo một tham số có đúng shape của tham số đó.
- Chain rule nhân ảnh hưởng dọc theo chuỗi và cộng khi có nhiều đường.
- Suy ra gradient xong thì chạy gradient check trước khi tin nó.

Bài tiếp theo, [Xác suất và định lý Bayes](/lesson/xac-suat-va-bayes), thêm vào phần còn thiếu: cách làm việc với những điều ta không chắc chắn.
