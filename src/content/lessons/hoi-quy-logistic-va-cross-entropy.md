## Trực giác

Một ứng dụng học trực tuyến muốn biết học viên nào sắp bỏ khóa học để nhắn tin động viên kịp thời. Nhãn chỉ có hai giá trị: 1 là hoàn thành, 0 là bỏ. Bạn có số giờ học mỗi tuần và muốn dự đoán.

Ý đầu tiên thường là dùng luôn [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh) trên nhãn 0 và 1, rồi coi kết quả trên 0,5 là "hoàn thành". Cách này hỏng ở hai chỗ:

1. **Kết quả không phải xác suất.** Đường thẳng đi mãi về hai phía, nên người học 20 giờ được dự đoán 2,3, người học 0 giờ được dự đoán âm. Không ai hiểu "xác suất 230%" là gì.
2. **Mẫu dễ lại làm hỏng ranh giới.** Thêm vài học viên cực chăm, học 30 tới 40 giờ và đương nhiên hoàn thành. Chúng không mang thông tin gì mới về ranh giới, nhưng MSE phạt đường thẳng vì "đoán quá cao" ở đó và kéo cả đường nằm xuống. Ranh giới vì thế bị dời đi.

Ta muốn một mô hình vẫn cộng điểm từ các đặc trưng như cũ, nhưng cuối cùng **nén** điểm số vào khoảng từ 0 tới 1. Và ta muốn một loss biết rằng đoán 0,99 cho một mẫu dương là rất tốt, còn đoán 0,01 là sai lầm nghiêm trọng. Hai mảnh ghép đó là **sigmoid** và **cross-entropy**. Chúng không chỉ nằm trong bài này: lớp cuối của ResNet, BERT hay GPT đều là phiên bản nhiều lớp của đúng cặp công thức này.

## Nền tảng toán học

### Từ điểm số tới xác suất

Giữ nguyên phần tuyến tính và gọi kết quả là **logit**. Sau đó đưa qua hàm **sigmoid**:

$$
z = \mathbf{w}^\top\mathbf{x} + b,
\qquad
p = \sigma(z) = \frac{1}{1 + e^{-z}}
\tag{1}
$$

- $\mathbf{x}, \mathbf{w}$: $(d)$. $z, b, p$: vô hướng. Với cả bộ dữ liệu, $\mathbf{z} = \mathbf{X}\mathbf{w} + b$ có shape $(n)$.
- $p$ là ước lượng của $P(y = 1 \mid \mathbf{x})$, luôn nằm giữa 0 và 1.

Vì sao là sigmoid mà không phải hàm hình chữ S nào khác? Giải ngược (1) theo $z$:

$$
z = \ln\frac{p}{1 - p}
\tag{2}
$$

Vế phải là log của **odds** (tỉ lệ cược) đã gặp trong [bài Bayes](/lesson/xac-suat-va-bayes). Vậy hồi quy logistic giả định rằng **log-odds là hàm tuyến tính của đặc trưng**. Mỗi đặc trưng góp thêm hoặc bớt một lượng bằng chứng, và các bằng chứng cộng lại. Đọc hệ số cũng theo cách đó: tăng $x_j$ một đơn vị thì odds được **nhân** với $e^{w_j}$. Với $w_j = 0.7$, odds tăng khoảng gấp đôi.

### Decision boundary

Chọn ngưỡng 0,5 thì dự đoán lớp 1 khi $p > 0.5$, tức khi $z > 0$. **Decision boundary** (ranh giới quyết định) là tập các điểm có $\mathbf{w}^\top\mathbf{x} + b = 0$: một đường thẳng khi $d = 2$, một siêu phẳng khi $d$ lớn hơn.

- $\mathbf{w}$ vuông góc với ranh giới và chỉ về phía lớp 1.
- Khoảng cách có dấu từ $\mathbf{x}$ tới ranh giới là $z / \lVert \mathbf{w} \rVert_2$. Càng xa ranh giới, mô hình càng tự tin.
- Đổi ngưỡng từ 0,5 sang giá trị khác chỉ dời ranh giới song song, không xoay nó.

Dù có sigmoid cong, ranh giới vẫn thẳng. Muốn ranh giới cong phải thêm đặc trưng, ví dụ các lũy thừa như ở [bài sau](/lesson/overfitting-va-danh-gia-mo-hinh).

### Suy ra cross-entropy từ likelihood

Với nhãn $y_i \in \{0, 1\}$, mô hình gán cho nhãn thật xác suất $p_i$ nếu $y_i = 1$ và $1 - p_i$ nếu $y_i = 0$. Viết gộp thành $p_i^{y_i}(1 - p_i)^{1 - y_i}$. Nhân các mẫu độc lập, lấy log, đổi dấu rồi chia cho $n$:

$$
\mathcal{L}(\mathbf{w}, b) = -\frac{1}{n}\sum_{i=1}^{n} \bigl[\, y_i \ln p_i + (1 - y_i)\ln(1 - p_i) \,\bigr]
\tag{3}
$$

Đây là **binary cross-entropy** (BCE), và cực tiểu hóa nó chính là làm [MLE](/lesson/uoc-luong-mle-va-map) với nhãn Bernoulli. Với một mẫu dương, loss là $-\ln p$:

| Dự đoán $p$ cho mẫu dương | 0,99 | 0,9 | 0,5 | 0,1 | 0,01 |
|---|---|---|---|---|---|
| Loss | 0,01 | 0,11 | 0,69 | 2,30 | 4,61 |

Loss tăng không giới hạn khi mô hình vừa sai vừa tự tin. Con số $\ln 2 \approx 0.693$ ở giữa đáng nhớ: đó là loss của một mô hình hai lớp chưa biết gì.

### Gradient gọn bất ngờ

Bài tập của [bài chain rule](/lesson/dao-ham-gradient-chain-rule) đã suy ra rằng đạo hàm của sigmoid triệt tiêu với mẫu số của log, chỉ còn lại sai số:

$$
\frac{\partial \mathcal{L}}{\partial \mathbf{w}} = \frac{1}{n}\,\mathbf{X}^\top(\mathbf{p} - \mathbf{y}),
\qquad
\frac{\partial \mathcal{L}}{\partial b} = \frac{1}{n}\sum_{i=1}^{n}(p_i - y_i)
\tag{4}
$$

- $\mathbf{X}$: $(n \times d)$; $\mathbf{p}, \mathbf{y}$: $(n)$; gradient theo $\mathbf{w}$: $(d)$.

Công thức giống hệt hồi quy tuyến tính, chỉ thay dự đoán bằng $\mathbf{p}$. Khác biệt là không còn nghiệm viết sẵn, vì $\mathbf{p}$ phụ thuộc phi tuyến vào $\mathbf{w}$. Bù lại loss vẫn **lồi**: Hessian theo $\mathbf{w}$ là $\frac{1}{n}\mathbf{X}^\top\mathbf{S}\mathbf{X}$ với $\mathbf{S}$: $(n \times n)$ là ma trận chéo chứa $p_i(1 - p_i) > 0$, nên không có cực tiểu địa phương nào khác để mắc kẹt.

### Nhiều lớp: softmax

Với $K$ lớp, mỗi lớp có một vector trọng số và một điểm số riêng. **Softmax** biến $K$ điểm số thành $K$ xác suất có tổng bằng 1:

$$
\mathbf{Z} = \mathbf{X}\mathbf{W} + \mathbf{b}^\top,
\qquad
P_{ik} = \frac{e^{Z_{ik}}}{\sum_{j=1}^{K} e^{Z_{ij}}}
\tag{5}
$$

- $\mathbf{W}$: $(d \times K)$, $\mathbf{b}$: $(K)$, $\mathbf{Z}$ và $\mathbf{P}$: $(n \times K)$. Mỗi hàng của $\mathbf{P}$ có tổng bằng 1.

Ví dụ điểm số $(2, 1, 0)$ cho xác suất khoảng $(0.665,\ 0.245,\ 0.090)$. Hai tính chất cần nhớ:

- **Cộng cùng một số vào mọi logit không đổi kết quả**, vì thừa số $e^c$ có ở cả tử và mẫu. Chỉ hiệu giữa các logit mới có nghĩa.
- Với $K = 2$, chia cả tử và mẫu cho $e^{Z_{i1}}$ ta được $P_{i2} = \sigma(Z_{i2} - Z_{i1})$. Sigmoid là softmax của hai lớp.

Gọi $c_i$ là lớp đúng của mẫu $i$ và $\mathbf{Y}$: $(n \times K)$ là ma trận **one-hot**, mỗi hàng có một số 1 tại cột $c_i$. Loss và gradient là

$$
\begin{aligned}
\mathcal{L} &= -\frac{1}{n}\sum_{i=1}^{n} \ln P_{i c_i} \\
\frac{\partial \mathcal{L}}{\partial \mathbf{Z}} &= \frac{1}{n}(\mathbf{P} - \mathbf{Y}),
\qquad
\frac{\partial \mathcal{L}}{\partial \mathbf{W}} = \frac{1}{n}\,\mathbf{X}^\top(\mathbf{P} - \mathbf{Y})
\end{aligned}
\tag{6}
$$

Shape của gradient cuối: $(d \times n)(n \times K) = (d \times K)$, khớp với $\mathbf{W}$. Mô hình chưa biết gì có loss $\ln K$, ví dụ $\ln 10 \approx 2.30$ với 10 lớp. Nếu bước đầu tiên của bạn cho loss khác xa con số này, hãy nghi ngờ code.

### Log-sum-exp: tính mà không tràn số

Float64 biểu diễn được tới khoảng $e^{709}$. Logit bằng 1000 khiến $e^{1000}$ thành vô hạn, và vô hạn chia vô hạn là `nan`. Điều ta thật sự cần là $\ln P_{ik}$, nên hãy tính thẳng nó:

$$
\begin{aligned}
\ln P_{ik} &= Z_{ik} - \operatorname{LSE}(\mathbf{z}_i) \\
\operatorname{LSE}(\mathbf{z}) &= \ln\sum_{j=1}^{K} e^{z_j} = m + \ln\sum_{j=1}^{K} e^{z_j - m},
\quad m = \max_j z_j
\end{aligned}
\tag{7}
$$

- $\mathbf{z}_i$: $(K)$, hàng $i$ của $\mathbf{Z}$. $\operatorname{LSE}$ và $m$: vô hướng.

Đẳng thức cuối đúng với mọi $m$, vì chỉ là rút $e^m$ ra ngoài. Chọn $m$ là giá trị lớn nhất thì mọi số mũ đều không dương, nên không gì tràn trên được. Đây là **log-sum-exp trick**. Phiên bản cho hai lớp, tính thẳng từ logit:

$$
\mathcal{L}_i = \max(z_i, 0) - z_i y_i + \ln\bigl(1 + e^{-\lvert z_i \rvert}\bigr)
\tag{8}
$$

## Trực quan hóa và video

![Hai biểu đồ theo logit z. Trái: đường sigmoid hình chữ S, đi qua 0,5 tại z = 0, vùng z âm dự đoán lớp 0 và vùng z dương dự đoán lớp 1. Phải: loss của một mẫu dương; cross-entropy tăng gần như đường thẳng khi z âm dần, còn bình phương sai số phẳng lại quanh 1.](/images/sigmoid-va-cross-entropy.svg)

Biểu đồ bên phải giải thích vì sao không dùng MSE sau sigmoid. Tại $z = -6$, mô hình sai rất nặng. Cross-entropy vẫn dốc với độ dốc gần $-1$, nên gradient đẩy mạnh về phía đúng. Bình phương sai số lại gần như phẳng, nên mẫu sai nặng nhất hầu như không được sửa.

**Tự thử:** ước lượng bằng hình hoặc bằng tay, rồi kiểm tra bằng code.

1. Logit phải bằng bao nhiêu để $p = 0.9$? Còn $p = 0.99$? Dùng (2). Vì sao mỗi lần giảm tỉ lệ sai 10 lần, logit chỉ tăng thêm khoảng 2,3?
2. Tính softmax của $(3, 1)$ và $(103, 101)$. So sánh hai kết quả.
3. Mở [Playground](/playground?id=decision-boundary), chọn bộ dữ liệu **Linear** và đặt **Bậc đa thức d** bằng 1. Đó chính là mô hình của bài này. Rồi chuyển sang **XOR** với cùng bậc 1: vì sao độ chính xác tụt về gần mức đoán bừa?

### Video tham khảo

```video
{
  "title": "StatQuest: Logistic Regression",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "yIYKR4sgzI8",
  "searchQuery": "StatQuest Logistic Regression"
}
```

```video
{
  "title": "Neural Networks Part 6: Cross Entropy",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "6ArSys5qHAU",
  "searchQuery": "StatQuest Neural Networks Cross Entropy softmax"
}
```

```video
{
  "title": "CS229 Lecture 3: Weighted Least Squares, Logistic Regression, Newton's Method",
  "source": "Stanford University, Andrew Ng",
  "searchQuery": "Stanford CS229 Andrew Ng Lecture 3 locally weighted logistic regression Newton's method"
}
```

## Code thực hành

### Vì sao không dùng hồi quy tuyến tính trên nhãn 0 và 1

```python title="Ba mẫu dễ làm dời ranh giới"
import numpy as np


def linear_boundary(x: np.ndarray, y: np.ndarray) -> float:
    """Điểm mà đường bình phương tối thiểu cắt mức 0,5."""
    design = np.column_stack([np.ones(len(x)), x])
    b, w = np.linalg.lstsq(design, y)[0]
    return float((0.5 - b) / w)


def logistic_boundary(x: np.ndarray, y: np.ndarray) -> float:
    """Gradient descent trên BCE kèm L2 nhỏ, trả về điểm có p = 0,5."""
    center, scale = x.mean(), x.std()
    z = (x - center) / scale  # chuẩn hóa để hội tụ nhanh
    w = b = 0.0
    for _ in range(20_000):
        error = 1 / (1 + np.exp(-(w * z + b))) - y  # p - y, shape: (n,)
        w -= 1.0 * (np.mean(error * z) + 1e-3 * w)
        b -= 1.0 * np.mean(error)
    return float(center - b / w * scale)


hours = np.array([1, 2, 3, 4, 5, 6, 7, 8], dtype=float)  # giờ học
done = np.array([0, 0, 0, 1, 0, 1, 1, 1], dtype=float)  # hoàn thành?
more_hours = np.append(hours, [30, 35, 40])  # thêm ba người rất chăm
more_done = np.append(done, [1, 1, 1])

for name, find in (("tuyến tính", linear_boundary),
                   ("logistic", logistic_boundary)):
    before, after = find(hours, done), find(more_hours, more_done)
    print(f"{name:10s} ranh giới: {before:.2f} giờ -> {after:.2f} giờ")
```

```output
tuyến tính ranh giới: 4.50 giờ -> 5.63 giờ
logistic   ranh giới: 4.50 giờ -> 4.50 giờ
```

Ba mẫu hoàn toàn dễ đoán kéo ranh giới của hồi quy tuyến tính đi khá xa. Với hồi quy logistic, chúng đã nằm sâu trong vùng đúng nên sai số $p - y$ gần bằng 0 và hầu như không đóng góp vào gradient.

### Hồi quy logistic từ đầu

```python title="Phân loại khối u, đối chiếu với scikit-learn"
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split


def sigmoid(z: np.ndarray) -> np.ndarray:
    return 1 / (1 + np.exp(-z))


def bce_from_logits(z: np.ndarray, y: np.ndarray) -> float:
    """Công thức (8), không cần tính p. z, y: (n,)."""
    loss = np.maximum(z, 0) - z * y + np.log1p(np.exp(-np.abs(z)))
    return float(loss.mean())


def fit(
    X: np.ndarray, y: np.ndarray, lam: float, eta: float, steps: int
) -> tuple[np.ndarray, float]:
    """Cực tiểu BCE + (lam / 2) * ||w||^2, không phạt bias."""
    n, d = X.shape
    w, b = np.zeros(d), 0.0
    for t in range(steps):
        z = X @ w + b  # logit, shape: (n,)
        if t in (0, 10, 100, steps - 1):
            print(f"  bước {t:5d}: BCE = {bce_from_logits(z, y):.4f}")
        error = sigmoid(z) - y  # shape: (n,)
        w = w - eta * (X.T @ error / n + lam * w)  # công thức (4)
        b = b - eta * error.mean()
    return w, float(b)


X, y = load_breast_cancer(return_X_y=True)  # X: (569, 30), 1 = lành tính
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=0, stratify=y
)
mean, std = X_train.mean(axis=0), X_train.std(axis=0)  # chỉ từ tập train
Z_train, Z_test = (X_train - mean) / std, (X_test - mean) / std

# sklearn cực tiểu ||w||^2 / 2 + C * tổng BCE, nên lam = 1 / (C * n)
C = 1.0
lam = 1 / (C * len(y_train))
w, b = fit(Z_train, y_train, lam, eta=0.5, steps=20_000)
reference = LogisticRegression(C=C, tol=1e-8, max_iter=5000)
reference.fit(Z_train, y_train)
print("khớp sklearn:", np.allclose(w, reference.coef_[0], atol=1e-3))

predicted = (Z_test @ w + b > 0).astype(int)  # z > 0 tương đương p > 0,5
print(f"accuracy trên test: {np.mean(predicted == y_test):.3f}")
```

```output
  bước     0: BCE = 0.6931
  bước    10: BCE = 0.1177
  bước   100: BCE = 0.0636
  bước 19999: BCE = 0.0483
khớp sklearn: True
accuracy trên test: 0.958
```

Loss ở bước 0 đúng bằng $\ln 2$ vì mọi trọng số bằng 0. Dòng tính `lam` đáng chú ý: `C` của scikit-learn là **nghịch đảo** độ mạnh regularization, và nó nhân với **tổng** chứ không phải trung bình.

### Softmax regression cho mười chữ số

```python title="Công thức (5), (6), (7) trên ảnh 8x8"
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split


def log_softmax(Z: np.ndarray) -> np.ndarray:
    """Công thức (7) cho từng hàng. Z: (n, K), trả về (n, K)."""
    top = Z.max(axis=1, keepdims=True)  # shape: (n, 1)
    log_sum = top + np.log(np.exp(Z - top).sum(axis=1, keepdims=True))
    return Z - log_sum


def loss_and_grad(
    W: np.ndarray, b: np.ndarray, X: np.ndarray, labels: np.ndarray
) -> tuple[float, np.ndarray, np.ndarray]:
    """W: (d, K), b: (K,), X: (n, d), labels: (n,) chứa số lớp."""
    n = len(X)
    log_p = log_softmax(X @ W + b)  # shape: (n, K)
    loss = -log_p[np.arange(n), labels].mean()  # lấy đúng cột của nhãn
    error = np.exp(log_p)  # P
    error[np.arange(n), labels] -= 1  # P - Y mà không cần tạo Y
    return float(loss), X.T @ error / n, error.mean(axis=0)


X, labels = load_digits(return_X_y=True)  # X: (1797, 64), giá trị 0..16
X_train, X_test, y_train, y_test = train_test_split(
    X / 16, labels, test_size=0.25, random_state=0, stratify=labels
)
W, b = np.zeros((64, 10)), np.zeros(10)

# Gradient check tại một phần tử của W
rng = np.random.default_rng(0)
W0, h = rng.normal(size=W.shape), 1e-5
step = np.zeros_like(W)
step[20, 3] = h
numeric = (loss_and_grad(W0 + step, b, X_train, y_train)[0]
           - loss_and_grad(W0 - step, b, X_train, y_train)[0]) / (2 * h)
exact = loss_and_grad(W0, b, X_train, y_train)[1][20, 3]
print("gradient check:", np.isclose(numeric, exact, atol=1e-8))

for t in range(1001):
    loss, grad_W, grad_b = loss_and_grad(W, b, X_train, y_train)
    if t in (0, 100, 1000):
        accuracy = np.mean((X_test @ W + b).argmax(axis=1) == y_test)
        print(f"bước {t:4d}: loss = {loss:.4f}, test = {accuracy:.3f}")
    W, b = W - 0.5 * grad_W, b - 0.5 * grad_b
```

```output
gradient check: True
bước    0: loss = 2.3026, test = 0.100
bước  100: loss = 0.4042, test = 0.933
bước 1000: loss = 0.1206, test = 0.964
```

Loss ban đầu đúng bằng $\ln 10$. Khi dự đoán, ta lấy `argmax` thẳng trên logit, vì softmax giữ nguyên thứ tự nên không cần tính.

### Đối chiếu với PyTorch

```python no-run title="cross_entropy nhận logit, không nhận xác suất"
import numpy as np
import torch
import torch.nn.functional as F


def cross_entropy(Z: np.ndarray, labels: np.ndarray) -> float:
    """Công thức (6) và (7). Z: (n, K), labels: (n,)."""
    top = Z.max(axis=1, keepdims=True)
    log_sum = top + np.log(np.exp(Z - top).sum(axis=1, keepdims=True))
    return float(-(Z - log_sum)[np.arange(len(Z)), labels].mean())


Z = np.array([[2.0, 1.0, 0.0], [0.5, 3.0, -1.0], [900.0, 0.0, -900.0]])
labels = np.array([0, 2, 0])
logits = torch.tensor(Z, requires_grad=True)  # float64
loss = F.cross_entropy(logits, torch.tensor(labels))
loss.backward()
print(f"tự viết: {cross_entropy(Z, labels):.6f}")
print(f"PyTorch: {loss.item():.6f}")
print("gradient hàng đầu, (P - Y) / n:", logits.grad[0].numpy().round(4))

# Lỗi phổ biến: đưa xác suất vào hàm đã có sẵn softmax bên trong
perfect = torch.eye(10)[:1] * 100  # logit rất tự tin và đúng lớp 0
target = torch.tensor([0])
print(f"đưa logit:    {F.cross_entropy(perfect, target).item():.4f}")
twice = F.cross_entropy(perfect.softmax(dim=1), target)
print(f"đưa xác suất: {twice.item():.4f}")
```

```output
tự viết: 1.501093
PyTorch: 1.501093
gradient hàng đầu, (P - Y) / n: [-0.1116  0.0816  0.03  ]
đưa logit:    0.0000
đưa xác suất: 1.4612
```

## Bẫy thường gặp trong production

### Tính sigmoid rồi mới lấy log

```python title="Cùng một loss, hai cách tính"
import numpy as np

z = np.array([-800.0, -40.0, 2.0, 40.0])  # logit
y = np.array([1.0, 1.0, 1.0, 0.0])  # nhãn

with np.errstate(over="ignore", divide="ignore", invalid="ignore"):
    p = 1 / (1 + np.exp(-z))
    naive = -(y * np.log(p) + (1 - y) * np.log(1 - p))  # công thức (3)
stable = np.maximum(z, 0) - z * y + np.log1p(np.exp(-np.abs(z)))  # (8)
print("tính qua p:   ", naive.round(4).tolist())
print("tính từ logit:", stable.round(4).tolist())
```

```output
tính qua p:    [inf, 40.0, 0.1269, inf]
tính từ logit: [800.0, 40.0, 0.1269, 40.0]
```

Ở mẫu cuối, $p$ bị làm tròn thành đúng 1 nên $\ln(1 - p)$ là $-\infty$, dù loss thật chỉ là 40. Chỉ một mẫu như vậy là loss của cả batch thành vô hạn. Cắt $p$ vào $[\varepsilon, 1 - \varepsilon]$ giấu được triệu chứng nhưng gradient tại đó bằng 0. Cách đúng là dùng hàm nhận logit: `BCEWithLogitsLoss`, `CrossEntropyLoss`, `log_softmax`.

### Softmax hai lần

Đây là lỗi ở cuối khối PyTorch phía trên. Mô hình kết thúc bằng một lớp softmax, trong khi `CrossEntropyLoss` lại tự làm softmax thêm lần nữa. Không có thông báo lỗi nào, mô hình vẫn học được chút ít, nhưng với 10 lớp thì loss không bao giờ xuống dưới 1,46 và gradient rất yếu. Hãy để mô hình trả về logit, và chỉ gọi softmax khi cần hiển thị xác suất.

### Dữ liệu tách được hoàn toàn thì trọng số tăng mãi

Nếu có một mặt phẳng chia đúng 100% tập train, nhân đôi $\mathbf{w}$ luôn làm loss nhỏ hơn. Loss không có cực tiểu, chỉ tiến dần về 0 khi trọng số tiến ra vô hạn.

```python title="Loss giảm mãi, trọng số không dừng"
import numpy as np

x = np.array([-2.0, -1.0, 1.0, 2.0])  # tách được bằng ranh giới x = 0
y = np.array([0.0, 0.0, 1.0, 1.0])

for lam in (0.0, 0.01):
    w, report = 0.0, []
    for t in range(1, 100_001):
        p = 1 / (1 + np.exp(-w * x))
        w -= np.mean((p - y) * x) + lam * w  # learning rate bằng 1
        if t in (100, 10_000, 100_000):
            report.append(round(float(w), 2))
    print(f"lambda = {lam}: w sau 100, 10.000, 100.000 bước = {report}")
```

```output
lambda = 0.0: w sau 100, 10.000, 100.000 bước = [4.02, 8.52, 10.82]
lambda = 0.01: w sau 100, 10.000, 100.000 bước = [2.89, 2.9, 2.9]
```

Trên thực tế, chuyện này xảy ra khi số đặc trưng nhiều hơn số mẫu, hoặc khi có một cột vô tình chứa đáp án. Dấu hiệu là cảnh báo không hội tụ, hệ số rất lớn và mọi xác suất đều sát 0 hoặc 1. Regularization L2 làm nghiệm hữu hạn và duy nhất. Nhưng trước tiên hãy tìm xem có cột nào làm lộ nhãn không.

### Coi 0,5 là ngưỡng mặc nhiên

Mô hình cho ra xác suất, còn quyết định phụ thuộc vào chi phí. Nếu bỏ sót một ca gian lận tốn gấp 50 lần kiểm tra nhầm một giao dịch thật, và xác suất đáng tin, thì nên kiểm tra ngay khi $p > 1/(1 + 50) \approx 0.02$. Ngưỡng 0,5 chỉ tối ưu khi hai loại sai lầm có giá như nhau. Hãy lưu ngưỡng như một phần của cấu hình, và chọn nó trên tập validation.

### Regularization mặc định của scikit-learn

`LogisticRegression()` không phải là hồi quy logistic thuần: mặc định `C=1.0` tức là có phạt L2. Nếu quên chuẩn hóa, mức phạt tác động không đều giữa các đặc trưng. Cột đo bằng milimét cần hệ số rất nhỏ nên hầu như không bị phạt, còn cột đo bằng kilômét thì bị ép mạnh. Đổi đơn vị là đổi mô hình. Hãy chuẩn hóa trước, rồi chọn `C` bằng cross-validation.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "loss-ban-dau",
    "prompt": "Bạn huấn luyện bộ phân loại 1.000 lớp với trọng số khởi tạo rất nhỏ. Loss ở bước đầu tiên là 42. Nhận định nào hợp lý nhất?",
    "options": [
      { "text": "Bình thường, vì nhiều lớp thì loss ban đầu phải lớn", "explanation": "Loss ban đầu có tăng theo số lớp, nhưng chỉ theo log: $\\ln 1000 \\approx 6.9$." },
      { "text": "Đáng ngờ, vì mô hình chưa biết gì phải có loss khoảng $\\ln 1000 \\approx 6.9$", "explanation": "Đúng. Loss 42 nghĩa là mô hình rất tự tin vào đáp án sai ngay từ đầu. Hãy kiểm tra thang của logit, dữ liệu chưa chuẩn hóa, hoặc cách khởi tạo.", "correct": true },
      { "text": "Learning rate quá lớn", "explanation": "Ở bước đầu tiên chưa có cập nhật nào, nên learning rate chưa ảnh hưởng gì tới con số này." }
    ]
  },
  {
    "id": "loss-ket-1-46",
    "prompt": "Bộ phân loại 10 lớp trong PyTorch đạt accuracy train 100% nhưng loss không xuống dưới 1,46. Mô hình kết thúc bằng `nn.Softmax(dim=1)`, loss là `nn.CrossEntropyLoss()`. Sửa thế nào?",
    "options": [
      { "text": "Huấn luyện lâu hơn vì loss sẽ còn giảm", "explanation": "Đầu vào của softmax thứ hai bị kẹt trong khoảng từ 0 tới 1, nên loss nhỏ nhất có thể là $-\\ln\\frac{e}{e + 9} \\approx 1.46$. Đây là giới hạn cứng." },
      { "text": "Thêm lớp ẩn để tăng sức mạnh mô hình", "explanation": "Accuracy train đã là 100%. Giới hạn đến từ cách tính loss, không từ mô hình." },
      { "text": "Bỏ lớp `nn.Softmax`, để mô hình trả về logit", "explanation": "Đúng. `CrossEntropyLoss` đã gồm log-softmax bên trong. Khi bỏ lớp thừa, logit lớn tùy ý nên loss có thể tiến về 0.", "correct": true },
      { "text": "Đổi sang `MSELoss`", "explanation": "MSE sau softmax cho gradient gần bằng 0 với các mẫu sai nặng, nên còn học chậm hơn." }
    ]
  },
  {
    "id": "accuracy-khong-doi-loss-tang",
    "prompt": "Trên tập validation, accuracy giữ nguyên 91% qua 10 epoch, nhưng cross-entropy tăng từ 0,28 lên 0,55. Chuyện gì đang xảy ra?",
    "options": [
      { "text": "Mô hình ngày càng tự tin, kể cả trên những mẫu nó đoán sai", "explanation": "Đúng. Accuracy chỉ nhìn phía nào của ranh giới, còn cross-entropy phạt theo mức tự tin. Đây là dấu hiệu overfitting, và xác suất trả ra không còn đáng tin.", "correct": true },
      { "text": "Có lỗi, vì accuracy không đổi thì loss cũng phải không đổi", "explanation": "Hai chỉ số đo hai thứ khác nhau. Một mẫu sai đi từ $p = 0.4$ xuống $p = 0.01$ vẫn chỉ là một mẫu sai, nhưng loss tăng từ 0,92 lên 4,61." },
      { "text": "Mô hình đang underfitting", "explanation": "Underfitting cho loss cao ngay từ đầu trên cả train lẫn validation. Ở đây validation loss từng thấp rồi mới tăng." }
    ]
  },
  {
    "id": "he-so-odds",
    "prompt": "Mô hình rời bỏ dịch vụ có hệ số $w = 1.1$ cho đặc trưng `so_lan_khieu_nai`. Khách A đang có $p = 0.02$, khách B có $p = 0.5$. Cả hai thêm một khiếu nại. Điều gì đúng?",
    "options": [
      { "text": "Xác suất của cả hai tăng thêm 1,1", "explanation": "Xác suất không thể vượt 1. Hệ số cộng vào logit, không cộng vào xác suất." },
      { "text": "Xác suất của cả hai nhân 3", "explanation": "Khách B sẽ thành 1,5, điều không thể xảy ra. Chính **odds** mới được nhân với $e^{1.1} \\approx 3$." },
      { "text": "Odds của cả hai nhân khoảng 3, nên A lên khoảng 0,06 còn B lên khoảng 0,75", "explanation": "Đúng. Odds của A từ $0.0204$ lên $0.0613$, tức $p \\approx 0.058$. Odds của B từ 1 lên 3, tức $p = 0.75$. Cùng hệ số nhưng mức tăng xác suất khác hẳn nhau.", "correct": true }
    ]
  }
]
```

### Bài tập

Nhãn one-hot yêu cầu mô hình đẩy xác suất lớp đúng lên đúng 1, tức logit phải ra vô hạn. **Label smoothing** nới yêu cầu đó: chia đều một phần nhỏ $\varepsilon$ cho mọi lớp.

$$
\mathbf{Y}^{\varepsilon} = (1 - \varepsilon)\,\mathbf{Y} + \frac{\varepsilon}{K},
\qquad
\mathcal{L} = -\frac{1}{n}\sum_{i=1}^{n}\sum_{k=1}^{K} Y^{\varepsilon}_{ik} \ln P_{ik}
$$

- $\mathbf{Y}, \mathbf{Y}^{\varepsilon}, \mathbf{P}$: $(n \times K)$. $\varepsilon \in [0, 1)$: vô hướng.

1. Viết hàm `smoothed_cross_entropy(Z, labels, eps)` không tạo ma trận $\mathbf{Y}$, ổn định với logit lớn.
2. Với một mẫu, tìm hiệu giữa logit lớp đúng và logit các lớp khác khiến loss nhỏ nhất. Tính với $K = 10$, $\varepsilon = 0.1$ và kiểm chứng bằng cách quét lưới.

````solution title="Lời giải"
Thay $\mathbf{Y}^{\varepsilon}$ vào và tách tổng: loss là $(1 - \varepsilon)$ lần cross-entropy thường, cộng $\varepsilon$ lần trung bình của $-\ln P_{ik}$ trên mọi lớp.

Loss nhỏ nhất khi $\mathbf{P} = \mathbf{Y}^{\varepsilon}$. Khi đó lớp đúng có xác suất $1 - \varepsilon + \varepsilon/K$, mỗi lớp khác có $\varepsilon/K$. Hiệu logit là log của tỉ số hai xác suất:

$$
\Delta = \ln\frac{1 - \varepsilon + \varepsilon/K}{\varepsilon/K}
= \ln\frac{0.91}{0.01} \approx 4.51
$$

```python title="Cross-entropy có label smoothing"
import numpy as np


def smoothed_cross_entropy(
    Z: np.ndarray, labels: np.ndarray, eps: float
) -> float:
    """Z: (n, K) là logit, labels: (n,) là chỉ số lớp đúng."""
    if not 0 <= eps < 1:
        raise ValueError("eps phải nằm trong [0, 1)")
    top = Z.max(axis=1, keepdims=True)  # log-sum-exp trick
    log_p = Z - top - np.log(np.exp(Z - top).sum(axis=1, keepdims=True))
    hard = -log_p[np.arange(len(Z)), labels]  # cross-entropy thường
    uniform = -log_p.mean(axis=1)  # trung bình trên K lớp
    return float(np.mean((1 - eps) * hard + eps * uniform))


K, eps = 10, 0.1
gaps = np.linspace(0, 20, 2001)  # logit lớp đúng, các lớp khác bằng 0
label = np.array([0])
for e in (0.0, eps):
    losses = [
        smoothed_cross_entropy(gap * np.eye(K)[:1], label, e)
        for gap in gaps
    ]
    best = gaps[np.argmin(losses)]
    print(f"eps = {e}: hiệu logit tốt nhất = {best:.2f}, "
          f"loss = {min(losses):.4f}")
print("công thức:", np.log((1 - eps + eps / K) / (eps / K)).round(2))
```

```output
eps = 0.0: hiệu logit tốt nhất = 20.00, loss = 0.0000
eps = 0.1: hiệu logit tốt nhất = 4.51, loss = 0.5003
công thức: 4.51
```

Không có smoothing, điểm tốt nhất luôn nằm ở mép phải của lưới: mô hình muốn logit lớn vô hạn. Có smoothing, mục tiêu trở nên hữu hạn. Đổi lại, loss nhỏ nhất không còn là 0, nên đừng so trực tiếp loss giữa hai lần chạy dùng $\varepsilon$ khác nhau. Trong PyTorch, tham số tương ứng là `label_smoothing` của `CrossEntropyLoss`.
````

### Mang theo sang bài sau

- Logit là log-odds và cộng tuyến tính. Sigmoid và softmax đổi logit thành xác suất.
- Cross-entropy là negative log-likelihood, và gradient theo logit chỉ là $\mathbf{p} - \mathbf{y}$.
- Luôn tính loss từ logit. Kiểm tra loss ban đầu có gần $\ln K$ không.

Accuracy và loss trên tập train giờ đã đẹp. Liệu chúng có giữ được trên dữ liệu mới không? Đó là câu hỏi của bài [Overfitting và đánh giá mô hình](/lesson/overfitting-va-danh-gia-mo-hinh).
