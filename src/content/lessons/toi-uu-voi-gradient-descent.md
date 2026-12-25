## Trực giác

Bạn đứng trên sườn núi giữa sương mù dày đặc và muốn xuống thung lũng. Bạn không thấy đáy ở đâu, chỉ cảm nhận được độ dốc dưới chân. Cách hợp lý là bước một bước theo hướng dốc xuống mạnh nhất, dừng lại, cảm nhận lại độ dốc, rồi bước tiếp. Đó là **gradient descent**.

Huấn luyện mô hình là đúng tình huống này, chỉ khác là "ngọn núi" có hàng triệu chiều. Độ cao là loss, vị trí là bộ tham số, còn độ dốc là gradient mà [bài về chain rule](/lesson/dao-ham-gradient-chain-rule) đã chỉ cách tính. Vậy khó ở đâu? Ở ba câu hỏi:

1. **Bước dài bao nhiêu?** Bước ngắn quá thì đi mãi không tới. Bước dài quá thì nhảy qua đáy, sang sườn bên kia, có khi còn cao hơn chỗ cũ.
2. **Nếu địa hình không đều thì sao?** Trong một khe hẹp, vách hai bên rất dốc còn lòng khe gần như phẳng. Hướng dốc nhất chỉ vào vách, nên bạn cứ đập qua đập lại giữa hai vách mà nhích rất chậm dọc theo khe.
3. **Nếu cảm nhận độ dốc bị nhiễu thì sao?** Tính gradient trên toàn bộ dữ liệu quá đắt, nên ta chỉ ước lượng nó từ một nhóm nhỏ mẫu.

**Momentum**, **RMSProp** và **Adam** là các câu trả lời lần lượt được đề xuất cho câu thứ hai và thứ ba. Còn câu thứ nhất, chọn **learning rate**, vẫn là quyết định quan trọng nhất mà bạn phải tự đưa ra.

## Nền tảng toán học

### Gradient descent

$$
\boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \eta\, \mathbf{g}_t,
\qquad
\mathbf{g}_t = \nabla \mathcal{L}(\boldsymbol{\theta}_t)
\tag{1}
$$

- $\boldsymbol{\theta}_t$: $(d)$, tham số ở bước $t$. $\mathbf{g}_t$: $(d)$, gradient tại đó.
- $\eta > 0$: **learning rate** (tốc độ học), vô hướng.

### Learning rate lớn nhất là bao nhiêu?

Xét loss một biến đơn giản nhất, $\mathcal{L}(\theta) = \frac{1}{2} c\, \theta^2$, với $c > 0$ là **độ cong**. Gradient là $c\,\theta$, nên (1) thành

$$
\theta_{t+1} = (1 - \eta c)\,\theta_t
\quad\Longrightarrow\quad
\theta_t = (1 - \eta c)^t\, \theta_0
\tag{2}
$$

Mọi thứ phụ thuộc vào thừa số $1 - \eta c$:

| Điều kiện | Chuyện gì xảy ra |
|---|---|
| $\eta < 1/c$ | Tiến đều về 0, không vượt qua |
| $\eta = 1/c$ | Tới đáy trong một bước |
| $1/c < \eta < 2/c$ | Nhảy qua lại hai bên đáy nhưng vẫn gần dần |
| $\eta > 2/c$ | Mỗi bước xa đáy hơn: **phân kỳ** |

Với nhiều biến, độ cong được mô tả bởi **ma trận Hessian** $\mathbf{H}$: $(d \times d)$, chứa các đạo hàm bậc hai $H_{ij} = \partial^2 \mathcal{L} / \partial\theta_i \partial\theta_j$. Theo mỗi eigenvector của $\mathbf{H}$, bài toán lại giống trường hợp một biến với $c$ là eigenvalue tương ứng. Hướng cong nhất đặt ra giới hạn cho tất cả: $\eta < 2 / \lambda_{\mathrm{max}}$.

### Condition number và chuyện đi lòng vòng

Learning rate bị hướng cong nhất chặn trên, nhưng hướng phẳng nhất với độ cong $\lambda_{\mathrm{min}}$ lại chỉ co lại theo $1 - \eta\lambda_{\mathrm{min}}$ mỗi bước. Tỉ số

$$
\kappa = \frac{\lambda_{\mathrm{max}}}{\lambda_{\mathrm{min}}}
\tag{3}
$$

là **condition number** từ [bài 1.2](/lesson/bien-doi-tuyen-tinh-va-eigenvector). Số bước cần để hội tụ tăng tỉ lệ với $\kappa$. Nếu $\kappa = 10^4$, chuyện đơn giản nhất cũng cần hàng chục nghìn bước. Đây là lý do toán học của việc chuẩn hóa đặc trưng: nó kéo $\kappa$ về gần 1.

### Lồi, cực tiểu và saddle point

Hàm **lồi** (convex) là hàm mà đoạn thẳng nối hai điểm bất kỳ trên đồ thị không bao giờ nằm dưới đồ thị. Với hàm lồi, mọi cực tiểu địa phương đều là cực tiểu toàn cục. MSE của hồi quy tuyến tính và cross-entropy của hồi quy logistic đều lồi.

Loss của mạng nơ-ron thì không lồi. Gradient bằng 0 tại một điểm có thể ứng với ba tình huống, phân biệt qua eigenvalue của Hessian:

- Tất cả dương: cực tiểu địa phương.
- Tất cả âm: cực đại địa phương.
- Có cả dương lẫn âm: **saddle point** (điểm yên ngựa), xuống theo hướng này nhưng lên theo hướng kia.

Trong không gian nhiều chiều, để là cực tiểu thì **mọi** hướng đều phải cong lên. Vì vậy saddle point thường gặp hơn hẳn cực tiểu địa phương tồi. Quanh saddle, gradient rất nhỏ nên thuật toán chậm hẳn lại, trông như đã hội tụ.

### SGD: gradient từ mini-batch

Loss thường là trung bình trên $n$ mẫu. **Stochastic Gradient Descent** (SGD) thay gradient đầy đủ bằng trung bình trên một mini-batch $\mathcal{B}$ gồm $B$ mẫu chọn ngẫu nhiên:

$$
\hat{\mathbf{g}}_t = \frac{1}{B}\sum_{i \in \mathcal{B}} \nabla \mathcal{L}_i(\boldsymbol{\theta}_t),
\qquad
\mathbb{E}[\hat{\mathbf{g}}_t] = \mathbf{g}_t
\tag{4}
$$

- $\mathcal{L}_i$: loss của mẫu $i$, vô hướng. $\hat{\mathbf{g}}_t$: $(d)$.

Ước lượng này đúng về trung bình, và độ lệch chuẩn của nó giảm theo $1/\sqrt{B}$, như [bài xác suất](/lesson/xac-suat-va-bayes) đã chỉ ra. Tăng batch gấp 4 lần thì chi phí tăng 4 lần mà nhiễu chỉ giảm một nửa. Nhiễu cũng có ích: nó đẩy tham số ra khỏi saddle point.

### Momentum: nhớ hướng đã đi

$$
\mathbf{v}_{t+1} = \beta\,\mathbf{v}_t + \mathbf{g}_t,
\qquad
\boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \eta\,\mathbf{v}_{t+1}
\tag{5}
$$

- $\mathbf{v}_t$: $(d)$, "vận tốc", bắt đầu từ $\mathbf{0}$. $\beta$: vô hướng, thường là $0.9$.

Hình dung một viên bi lăn. Theo hướng hai vách khe, gradient đổi dấu liên tục nên các đóng góp triệt tiêu nhau. Theo lòng khe, gradient luôn cùng hướng nên chúng cộng dồn, tối đa tới $1/(1 - \beta) = 10$ lần. Đây là quy ước của PyTorch. Một số tài liệu nhân $\mathbf{g}_t$ với $1 - \beta$, khi đó learning rate tương đương phải lớn hơn 10 lần.

### RMSProp: mỗi tham số một cỡ bước

$$
\mathbf{s}_{t+1} = \rho\,\mathbf{s}_t + (1 - \rho)\,\mathbf{g}_t^{2},
\qquad
\boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \eta\,\frac{\mathbf{g}_t}{\sqrt{\mathbf{s}_{t+1}} + \epsilon}
\tag{6}
$$

- $\mathbf{s}_t$: $(d)$, trung bình trượt của bình phương gradient. Bình phương, căn và chia đều tính **từng phần tử**.
- $\rho$: vô hướng, ở đây dùng $0.9$. $\epsilon$: hằng số nhỏ để không chia cho 0, thường là $10^{-8}$.

Tham số có gradient lớn thì bị chia cho số lớn, gradient nhỏ thì chia cho số nhỏ. Kết quả là mọi tham số đi những bước có độ dài cỡ $\eta$, bất kể độ dốc.

### Adam: kết hợp cả hai

$$
\begin{aligned}
\mathbf{m}_t &= \beta_1 \mathbf{m}_{t-1} + (1 - \beta_1)\,\mathbf{g}_t \\
\mathbf{v}_t &= \beta_2 \mathbf{v}_{t-1} + (1 - \beta_2)\,\mathbf{g}_t^{2} \\
\hat{\mathbf{m}}_t &= \frac{\mathbf{m}_t}{1 - \beta_1^{t}},
\qquad
\hat{\mathbf{v}}_t = \frac{\mathbf{v}_t}{1 - \beta_2^{t}} \\
\boldsymbol{\theta}_{t} &= \boldsymbol{\theta}_{t-1} - \eta\,\frac{\hat{\mathbf{m}}_t}{\sqrt{\hat{\mathbf{v}}_t} + \epsilon}
\end{aligned}
\tag{7}
$$

- $\mathbf{m}_t, \mathbf{v}_t, \hat{\mathbf{m}}_t, \hat{\mathbf{v}}_t$: $(d)$. Ở đây $\mathbf{g}_t$ là gradient tại $\boldsymbol{\theta}_{t-1}$, và $t$ đếm từ 1.
- Mặc định $\beta_1 = 0.9$, $\beta_2 = 0.999$, $\epsilon = 10^{-8}$.

Dòng thứ ba là **bias correction**. Vì $\mathbf{m}_0$ và $\mathbf{v}_0$ bằng 0, các trung bình trượt lúc đầu bị kéo về 0. Ở $t = 1$, $\mathbf{m}_1$ chỉ bằng $0.1\,\mathbf{g}_1$ và $\mathbf{v}_1$ chỉ bằng $0.001\,\mathbf{g}_1^2$. Không sửa thì bước đầu tiên dài gấp $0.1 / \sqrt{0.001} \approx 3.2$ lần dự kiến. Sửa xong, bước đầu có độ dài đúng cỡ $\eta$ cho mỗi tham số.

## Trực quan hóa và video

```visualizer
optimizer-arena
```

**Thử làm gì với visualizer này?**

1. Chọn **Learning rate quá lớn**. Bát có độ cong 1 theo trục x và 10 theo trục y, nên giới hạn của SGD là $2/10 = 0.2$. Với $\eta = 0.21$, SGD phân kỳ dù chỉ vượt ngưỡng 5%. Hạ $\eta$ xuống $0.19$ và chạy lại.
2. Chọn **Đứng yên tại saddle**: gradient bằng đúng 0 nên không ai nhúc nhích. Sau đó chọn **Nhiễu giúp thoát saddle**, cùng điểm xuất phát nhưng có thêm nhiễu mini-batch.
3. Chọn **Rosenbrock valley** với $\eta = 0.01$. Momentum xuống dưới 0,001 sau khoảng 90 bước, SGD cần hơn 700, còn Adam hơn 1.300. Đừng vội kết luận Adam kém: tăng $\eta$ lên $0.1$, Adam chỉ cần khoảng 210 bước, trong khi SGD và Momentum phân kỳ ngay. Mỗi optimizer có một khoảng learning rate riêng.

### Video tham khảo

```video
{
  "title": "Gradient descent, how neural networks learn",
  "source": "3Blue1Brown",
  "youtubeId": "IHZwWFHWa-w",
  "searchQuery": "3Blue1Brown gradient descent how neural networks learn"
}
```

```video
{
  "title": "Stochastic Gradient Descent, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "vMh0zPT0tLI",
  "searchQuery": "StatQuest Stochastic Gradient Descent Clearly Explained"
}
```

```video
{
  "title": "CS231n Lecture 7: Training Neural Networks II",
  "source": "Stanford University",
  "youtubeId": "_JB0AO7QxSA",
  "searchQuery": "Stanford CS231n training neural networks optimization momentum RMSProp Adam lecture"
}
```

## Code thực hành

### Ngưỡng ổn định của learning rate

```python title="Kiểm chứng công thức (2) trên bát lồi"
import numpy as np

CURVATURE = np.array([1.0, 10.0])  # eigenvalue của Hessian, shape: (2,)


def loss(theta: np.ndarray) -> float:
    """0.5 * (x^2 + 10 y^2)."""
    return float(0.5 * np.sum(CURVATURE * theta**2))


def descend(eta: float, steps: int) -> float:
    """Chạy gradient descent, trả về loss cuối cùng."""
    theta = np.array([-2.6, 1.0])  # điểm xuất phát
    for _ in range(steps):
        gradient = CURVATURE * theta  # shape: (2,)
        theta = theta - eta * gradient  # công thức (1)
    return loss(theta)


print("ngưỡng 2 / lambda_max =", 2 / CURVATURE.max())
for eta in (0.01, 0.1, 0.19, 0.21):
    factors = 1 - eta * CURVATURE  # thừa số co của từng trục
    print(f"eta = {eta:.2f}: thừa số {factors.round(2)}, "
          f"loss sau 60 bước = {descend(eta, 60):.1e}")
```

```output
ngưỡng 2 / lambda_max = 0.2
eta = 0.01: thừa số [0.99 0.9 ], loss sau 60 bước = 1.0e+00
eta = 0.10: thừa số [0.9 0. ], loss sau 60 bước = 1.1e-05
eta = 0.19: thừa số [ 0.81 -0.9 ], loss sau 60 bước = 1.6e-05
eta = 0.21: thừa số [ 0.79 -1.1 ], loss sau 60 bước = 4.6e+05
```

Với $\eta = 0.21$, thừa số theo trục y là $-1.1$. Trị tuyệt đối vượt 1 nên loss tăng theo cấp số nhân. Từ $0.19$ sang $0.21$ là ranh giới giữa hội tụ và phân kỳ.

### Bốn optimizer từ đầu

```python title="Công thức (1), (5), (6), (7) trên hai bề mặt"
from collections.abc import Callable

import numpy as np

# Nhận tham số, trả về loss và gradient
Surface = Callable[[np.ndarray], tuple[float, np.ndarray]]


class Optimizer:
    """Giữ trạng thái của một optimizer và thực hiện từng bước."""

    def __init__(self, name: str, eta: float) -> None:
        self.name, self.eta = name, eta
        self.m: np.ndarray | float = 0.0  # trung bình trượt của g
        self.v: np.ndarray | float = 0.0  # trung bình trượt của g^2
        self.t = 0  # số bước đã đi

    def step(self, theta: np.ndarray, g: np.ndarray) -> np.ndarray:
        """theta và g cùng shape. Trả về tham số mới."""
        self.t += 1
        if self.name == "sgd":
            return theta - self.eta * g
        if self.name == "momentum":
            self.m = 0.9 * self.m + g
            return theta - self.eta * self.m
        if self.name == "rmsprop":
            self.v = 0.9 * self.v + 0.1 * g**2
            return theta - self.eta * g / (np.sqrt(self.v) + 1e-8)
        self.m = 0.9 * self.m + 0.1 * g  # adam
        self.v = 0.999 * self.v + 0.001 * g**2
        m_hat = self.m / (1 - 0.9**self.t)  # bias correction
        v_hat = self.v / (1 - 0.999**self.t)
        return theta - self.eta * m_hat / (np.sqrt(v_hat) + 1e-8)


def bowl(p: np.ndarray) -> tuple[float, np.ndarray]:
    """Loss và gradient của bát lồi."""
    x, y = p
    return 0.5 * (x**2 + 10 * y**2), np.array([x, 10 * y])


def rosenbrock(p: np.ndarray) -> tuple[float, np.ndarray]:
    """Thung lũng cong và hẹp, cực tiểu tại (1, 1)."""
    x, y = p
    gap = y - x**2
    gradient = np.array([-2 * (1 - x) - 40 * x * gap, 20 * gap])
    return (1 - x) ** 2 + 10 * gap**2, gradient


def steps_to_solve(
    name: str, surface: Surface, start: tuple[float, float], eta: float
) -> str:
    """Số bước cho tới khi loss dưới 0.001."""
    optimizer, theta = Optimizer(name, eta), np.array(start)
    for t in range(1501):
        loss, g = surface(theta)
        if loss < 1e-3:
            return str(t)
        if np.abs(theta).max() > 50:  # đi quá xa
            return "phân kỳ"
        theta = optimizer.step(theta, g)
    return "chưa tới"


races = [
    ("bát lồi, eta = 0.05", bowl, (-2.6, 1.6), 0.05),
    ("Rosenbrock, eta = 0.01", rosenbrock, (-1.6, 2.0), 0.01),
    ("Rosenbrock, eta = 0.1", rosenbrock, (-1.6, 2.0), 0.1),
]
for title, surface, start, eta in races:
    print(title)
    for name in ("sgd", "momentum", "rmsprop", "adam"):
        print(f"  {name:9s}{steps_to_solve(name, surface, start, eta)}")
```

```output
bát lồi, eta = 0.05
  sgd      80
  momentum 74
  rmsprop  67
  adam     83
Rosenbrock, eta = 0.01
  sgd      722
  momentum 89
  rmsprop  chưa tới
  adam     1354
Rosenbrock, eta = 0.1
  sgd      phân kỳ
  momentum phân kỳ
  rmsprop  chưa tới
  adam     212
```

Đây là cùng bài toán với mô phỏng ở trên, nên các con số phải khớp với cột "Tới đáy ở bước". RMSProp không xuống được dưới 0,001 trên Rosenbrock vì bước của nó luôn dài cỡ $\eta$, nên cứ dao động quanh lòng thung lũng. Muốn dừng hẳn, phải giảm dần $\eta$.

### Đối chiếu với PyTorch

```python no-run title="Tự viết và torch.optim cho cùng quỹ đạo"
import torch

start = [-1.6, 2.0]


def rosenbrock(p: torch.Tensor) -> torch.Tensor:
    return (1 - p[0]) ** 2 + 10 * (p[1] - p[0] ** 2) ** 2


p = torch.tensor(start, dtype=torch.float64, requires_grad=True)
optimizer = torch.optim.Adam([p], lr=0.1)  # beta và epsilon mặc định
q = torch.tensor(start, dtype=torch.float64)  # bản tự viết
m = v = torch.zeros(2, dtype=torch.float64)

for t in range(1, 101):
    optimizer.zero_grad()  # xóa gradient của bước trước
    rosenbrock(p).backward()  # tính gradient tại p
    optimizer.step()  # cập nhật p tại chỗ

    g = torch.func.grad(rosenbrock)(q)  # gradient tại q, shape: (2,)
    m = 0.9 * m + 0.1 * g
    v = 0.999 * v + 0.001 * g**2
    m_hat, v_hat = m / (1 - 0.9**t), v / (1 - 0.999**t)
    q = q - 0.1 * m_hat / (v_hat.sqrt() + 1e-8)

print("torch.optim:", [round(value, 4) for value in p.tolist()])
print("khớp bản tự viết:", torch.allclose(p.detach(), q))
```

```output
torch.optim: [0.4254, 0.1598]
khớp bản tự viết: True
```

### Mini-batch SGD và learning rate giảm dần

```python title="Hồi quy tuyến tính, so với nghiệm chính xác"
import numpy as np


def sgd(
    X: np.ndarray, y: np.ndarray, eta: float, decay: bool
) -> np.ndarray:
    """30 epoch, batch 32. decay=True thì eta giảm tuyến tính về 0."""
    rng = np.random.default_rng(1)
    n, d = X.shape
    w = np.zeros(d)
    total, t = 30 * (n // 32), 0
    for _ in range(30):
        order = rng.permutation(n)  # xáo trộn lại ở mỗi epoch
        for start in range(0, n - 31, 32):
            rows = order[start : start + 32]  # chỉ số của batch
            residual = X[rows] @ w - y[rows]  # shape: (32,)
            g = 2 / 32 * X[rows].T @ residual  # công thức (4)
            w = w - (eta * (1 - t / total) if decay else eta) * g
            t += 1
    return w


rng = np.random.default_rng(0)
X = rng.normal(size=(2048, 5))
y = X @ np.array([1.0, -2.0, 0.5, 3.0, 0.0]) + rng.normal(size=2048)
best = np.linalg.lstsq(X, y)[0]  # cực tiểu chính xác của loss

for eta, decay in ((0.1, False), (0.01, False), (0.1, True)):
    distance = np.linalg.norm(sgd(X, y, eta, decay) - best)
    label = "giảm dần" if decay else "cố định"
    print(f"eta = {eta} {label}: cách nghiệm {distance:.4f}")
```

```output
eta = 0.1 cố định: cách nghiệm 0.0985
eta = 0.01 cố định: cách nghiệm 0.0051
eta = 0.1 giảm dần: cách nghiệm 0.0026
```

Với learning rate cố định, SGD không dừng ở cực tiểu mà dao động quanh nó, và biên độ tăng theo $\eta$. Learning rate lớn lúc đầu để đi nhanh, nhỏ dần về cuối để đậu chính xác, là lý do hầu như mọi công thức huấn luyện đều có **learning rate schedule**.

## Bẫy thường gặp trong production

### Quên chuẩn hóa đặc trưng

```python title="Condition number trước và sau khi chuẩn hóa"
import numpy as np

rng = np.random.default_rng(0)
area = rng.normal(80, 20, size=500)  # m2
rooms = rng.normal(3, 1, size=500)  # số phòng
X = np.stack([area, rooms], axis=1)  # shape: (500, 2)
X = X - X.mean(axis=0)  # đã trừ trung bình ở cả hai trường hợp

for name, data in (("gốc", X), ("chuẩn hóa", X / X.std(axis=0))):
    hessian = 2 / len(data) * data.T @ data  # Hessian của MSE, (2, 2)
    low, high = np.linalg.eigvalsh(hessian)  # sắp xếp tăng dần
    print(f"{name}: kappa = {high / low:.1f}, eta tối đa = {2 / high:.4f}")
```

```output
gốc: kappa = 467.1, eta tối đa = 0.0024
chuẩn hóa: kappa = 1.0, eta tối đa = 0.9947
```

Chỉ hai đặc trưng lệch thang đo 20 lần đã cho $\kappa$ hơn 400, và learning rate phải nhỏ đi hàng trăm lần. Triệu chứng: loss giảm rất chậm nhưng cứ tăng $\eta$ là phân kỳ.

### Dùng L2 với Adam mà tưởng là weight decay

Với SGD, cộng $\lambda\boldsymbol{\theta}$ vào gradient tương đương với co trọng số lại một chút ở mỗi bước. Với Adam thì không: phần $\lambda\boldsymbol{\theta}$ bị chia cho $\sqrt{\hat{\mathbf{v}}_t}$, nên tham số nào có gradient lớn lại được phạt **ít** hơn. **AdamW** tách việc co trọng số ra khỏi gradient. Trong PyTorch, dùng `torch.optim.AdamW` thay vì `torch.optim.Adam(weight_decay=...)`, và đừng chép giá trị `weight_decay` từ cái này sang cái kia.

### Lưu checkpoint mà không lưu optimizer

Adam giữ $\mathbf{m}$, $\mathbf{v}$ và bộ đếm $t$. Nếu chỉ lưu trọng số, khi huấn luyện tiếp thì các trung bình trượt về 0 và loss thường vọt lên trong vài trăm bước đầu. Lưu cả `optimizer.state_dict()` lẫn trạng thái của scheduler. Adam cần thêm hai mảng bằng kích thước mô hình, nên hãy tính trước khoản bộ nhớ và đĩa này.

### Đổi batch size mà giữ nguyên learning rate

Chuyển từ 1 GPU sang 8 GPU thường làm batch tăng 8 lần, và số bước mỗi epoch giảm 8 lần. Giữ nguyên $\eta$ thì mô hình đi được quãng đường ngắn hơn nhiều sau cùng số epoch. Quy tắc kinh nghiệm: với SGD, tăng $\eta$ tỉ lệ với batch. Với Adam, nhiều người dùng hệ số căn bậc hai. Cả hai chỉ là điểm bắt đầu, nên cần warmup và quét lại vài giá trị $\eta$ quanh đó.

### Một batch xấu phá hỏng cả lần chạy

Một batch có dữ liệu bất thường cho gradient lớn gấp nghìn lần bình thường, và một bước là đủ để đưa mô hình tới vùng loss rất cao hoặc `nan`. **Gradient clipping** co gradient về norm tối đa $c$ mà giữ nguyên hướng: $\mathbf{g} \leftarrow \mathbf{g} \cdot \min(1,\; c / \lVert \mathbf{g} \rVert_2)$. Hãy ghi log norm của gradient **trước khi** cắt. Nếu gần như bước nào cũng bị cắt, vấn đề nằm ở learning rate chứ không phải ở vài batch lẻ.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "loss-tang-luy-thua",
    "prompt": "Loss của bạn qua các bước là 2,1; 2,6; 3,9; 7,8; 21; `nan`. Bước đầu tiên nên làm là gì?",
    "options": [
      { "text": "Giảm learning rate khoảng 10 lần rồi chạy lại", "explanation": "Đúng. Loss tăng ngày càng nhanh ngay từ đầu là dấu hiệu $\\eta$ vượt ngưỡng $2/\\lambda_{\\max}$. Giảm mạnh để xác nhận, rồi mới tăng dần để tìm giá trị tốt.", "correct": true },
      { "text": "Tăng số epoch để mô hình kịp hội tụ", "explanation": "Khi mỗi bước đều đi xa đáy hơn, chạy lâu hơn chỉ làm loss lớn hơn." },
      { "text": "Đổi sang mô hình lớn hơn", "explanation": "Mô hình lớn hơn thường có độ cong lớn hơn, khiến ngưỡng ổn định còn thấp hơn." },
      { "text": "Thêm dropout để chống overfitting", "explanation": "Overfitting thể hiện ở loss validation tăng trong khi loss train giảm. Ở đây chính loss train phân kỳ." }
    ]
  },
  {
    "id": "adam-lr-sgd",
    "prompt": "Mô hình chạy tốt với SGD ở $\\eta = 0.1$. Bạn đổi sang Adam, giữ nguyên $\\eta = 0.1$, và loss dao động mạnh ngay từ đầu. Vì sao?",
    "options": [
      { "text": "Adam có lỗi khi dùng với mini-batch", "explanation": "Adam được thiết kế cho gradient nhiễu từ mini-batch và là lựa chọn phổ biến nhất cho Transformer." },
      { "text": "Adam chuẩn hóa gradient nên mỗi tham số đi bước cỡ $\\eta$, bất kể gradient nhỏ tới đâu", "explanation": "Đúng. Với SGD, gradient cỡ 0,001 cho bước 0,0001. Với Adam, cùng tham số đó đi bước tới gần 0,1. Vì vậy Adam thường bắt đầu quanh $10^{-3}$ hoặc nhỏ hơn.", "correct": true },
      { "text": "Cần tắt bias correction", "explanation": "Tắt đi còn làm các bước đầu dài hơn khoảng 3 lần, dao động sẽ nặng thêm." }
    ]
  },
  {
    "id": "loss-phang",
    "prompt": "Loss đứng yên ở mức cao suốt 2.000 bước, norm của gradient rất nhỏ, rồi đột nhiên giảm mạnh. Giải thích nào hợp lý nhất?",
    "options": [
      { "text": "Mô hình đã tới cực tiểu toàn cục, sau đó tìm được cực tiểu tốt hơn", "explanation": "Không có gì tốt hơn cực tiểu toàn cục, nên hai vế mâu thuẫn nhau." },
      { "text": "Learning rate quá lớn", "explanation": "Learning rate quá lớn gây dao động hoặc phân kỳ, và norm của gradient thường lớn chứ không nhỏ." },
      { "text": "Mô hình đi qua vùng phẳng quanh một saddle point rồi thoát ra", "explanation": "Đúng. Quanh saddle, gradient gần 0 theo mọi hướng. Thành phần theo hướng đi xuống lớn dần theo cấp số nhân, nên mất nhiều bước mới lộ ra rồi giảm rất nhanh.", "correct": true },
      { "text": "Dữ liệu bị xáo trộn sai thứ tự", "explanation": "Thứ tự dữ liệu có thể gây dao động theo chu kỳ epoch, nhưng không giải thích việc norm của gradient rất nhỏ trong hàng nghìn bước." }
    ]
  },
  {
    "id": "resume-checkpoint",
    "prompt": "Mỗi lần huấn luyện tiếp từ checkpoint, loss vọt lên rồi mất khoảng 500 bước mới về mức cũ. Trọng số đã được nạp đúng. Kiểm tra gì trước?",
    "options": [
      { "text": "Trạng thái của optimizer và learning rate schedule có được lưu và nạp lại không", "explanation": "Đúng. Mất $\\mathbf{m}$, $\\mathbf{v}$ và $t$ khiến Adam khởi động lại từ đầu. Nếu mất cả schedule, learning rate còn quay về giá trị lớn ban đầu.", "correct": true },
      { "text": "Mô hình có đang ở chế độ `eval()` không", "explanation": "Chế độ sai làm loss lệch suốt quá trình, chứ không tự hồi phục sau 500 bước." },
      { "text": "Batch size có quá nhỏ không", "explanation": "Batch nhỏ gây nhiễu đều ở mọi lúc, không chỉ ngay sau khi nạp checkpoint." }
    ]
  }
]
```

### Bài tập

Schedule phổ biến nhất khi huấn luyện Transformer là **warmup rồi cosine decay**. Learning rate tăng tuyến tính từ gần 0 lên $\eta_{\mathrm{max}}$ trong $W$ bước đầu, sau đó giảm theo nửa chu kỳ cosine về $\eta_{\mathrm{min}}$ ở bước cuối cùng:

$$
\eta_t = \eta_{\mathrm{min}} + \frac{1}{2}(\eta_{\mathrm{max}} - \eta_{\mathrm{min}})\left(1 + \cos\!\left(\pi\, \frac{t - W}{T - 1 - W}\right)\right),
\qquad t \ge W
$$

- $T$: tổng số bước, đánh số $t = 0, \dots, T - 1$. Mọi đại lượng đều là vô hướng.

Viết hàm `learning_rate(t, total, warmup, peak, floor)`. Yêu cầu: ở bước $t = 0$ learning rate phải **lớn hơn 0** (nếu không thì phí mất một bước), đạt đúng `peak` tại $t = W$, và đúng `floor` tại bước cuối.

````solution title="Lời giải"
Trong giai đoạn warmup, dùng $\eta_t = \eta_{\mathrm{max}}\,(t + 1)/(W + 1)$. Bước đầu bằng $\eta_{\mathrm{max}}/(W + 1) > 0$, và nếu kéo dài tới $t = W$ thì đúng bằng $\eta_{\mathrm{max}}$, nối liền với giai đoạn cosine.

```python title="Warmup và cosine decay"
import math


def learning_rate(
    t: int, total: int, warmup: int, peak: float, floor: float = 0.0
) -> float:
    """Learning rate ở bước t, với t chạy từ 0 tới total - 1."""
    if not 0 <= warmup < total - 1:
        raise ValueError("cần 0 <= warmup < total - 1")
    if t < warmup:  # tăng tuyến tính, không bắt đầu từ 0
        return peak * (t + 1) / (warmup + 1)
    progress = (t - warmup) / (total - 1 - warmup)  # chạy từ 0 tới 1
    return floor + 0.5 * (peak - floor) * (1 + math.cos(math.pi * progress))


settings = {"total": 101, "warmup": 10, "peak": 1e-3, "floor": 1e-5}
for t in (0, 5, 10, 55, 100):
    value = learning_rate(t, **settings)
    bar = "#" * round(value / settings["peak"] * 30)  # vẽ nhanh bằng chữ
    print(f"t = {t:3d}  eta = {value:.2e}  {bar}")
```

```output
t =   0  eta = 9.09e-05  ###
t =   5  eta = 5.45e-04  ################
t =  10  eta = 1.00e-03  ##############################
t =  55  eta = 5.05e-04  ###############
t = 100  eta = 1.00e-05
```

Warmup cần thiết vì ở những bước đầu, $\mathbf{v}_t$ của Adam mới dựa trên vài gradient nên cỡ bước chưa đáng tin, trong khi trọng số ngẫu nhiên cho gradient lớn và thay đổi nhanh. Bước nhỏ ở giai đoạn này giúp tránh bị đẩy tới một vùng xấu.
````

### Mang theo sang module sau

- Learning rate bị chặn bởi hướng cong nhất, còn tốc độ hội tụ bị quyết định bởi hướng phẳng nhất.
- Momentum cộng dồn hướng ổn định. RMSProp và Adam cân bằng cỡ bước giữa các tham số.
- Khi huấn luyện trục trặc, xem lần lượt: learning rate, chuẩn hóa dữ liệu, norm của gradient.

Bạn đã có đủ đại số tuyến tính, giải tích, xác suất và tối ưu. Module 2 ghép cả bốn lại, bắt đầu với [Hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh).
