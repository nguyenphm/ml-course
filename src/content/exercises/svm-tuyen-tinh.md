---
title: SVM tuyến tính bằng subgradient
level: vừa
track: ml-tu-dau
lesson: knn-naive-bayes-svm
minutes: 30
---

SVM tuyến tính làm nhỏ nhất

$$
\frac{\lambda}{2} \lVert \mathbf{w} \rVert^2 + \frac{1}{n} \sum_{i=1}^{n} \max\bigl(0,\ 1 - y_i (\mathbf{w}^\top \mathbf{x}_i + b)\bigr)
$$

với $y_i$ là $-1$ hoặc $1$. Hàm $\max$ có góc nhọn, nên ở đó ta dùng **subgradient**: mẫu nào có $y_i(\mathbf{w}^\top \mathbf{x}_i + b) < 1$ thì góp gradient, còn lại góp 0.

Viết `svm(X, y, lam, lr, vong)` chạy gradient descent trên toàn bộ dữ liệu, bắt đầu từ $\mathbf{w} = \mathbf{0}$, $b = 0$. Trả về `(w, b)`.

```example
w, b = svm([[2.0], [-2.0]], [1, -1], 0.0, 0.1, 1)
w
# → np.array([0.2])

b
# → 0.0
```

```starter
import numpy as np


def svm(X, y, lam: float, lr: float, vong: int) -> tuple[np.ndarray, float]:
    ...
```

```tests
import numpy as np

case(svm, [[2.0], [-2.0]], [1, -1], 0.0, 0.1, 1, expected=(np.array([0.2]), 0.0), tol=1e-9)
case(svm, [[2.0], [-2.0]], [1, -1], 0.0, 0.1, 50, expected=(np.array([0.6]), 0.0), tol=1e-9, label="ai cũng ngoài lề rồi thì thôi học")
case(svm, [[1.0, 0.0], [3.0, 0.0]], [-1, 1], 0.0, 0.5, 1, expected=(np.array([0.5, 0.0]), 0.0), tol=1e-9)
case(svm, [[1.0]], [1], 1.0, 0.1, 2, expected=(np.array([0.19]), 0.2), tol=1e-9, label="phần phạt kéo w lại, không kéo b")
rng = np.random.default_rng(0)
X = np.r_[rng.normal([2, 2], 1, (150, 2)), rng.normal([-2, -2], 1, (150, 2))]
y = np.r_[np.ones(150), -np.ones(150)]
case(svm, X, y, 0.01, 0.1, 500, check=lambda kq: np.mean(np.sign(X @ kq[0] + kq[1]) == y) > 0.98, label="hai đám điểm", hidden=True)
```

```hint
Tính `le = y * (X @ w + b)`. Những mẫu có `le < 1` là mẫu còn đang "đòi sửa".
```

```hint
Gradient theo $\mathbf{w}$ là $\lambda \mathbf{w} - \frac{1}{n} \sum y_i \mathbf{x}_i$, theo $b$ là $-\frac{1}{n} \sum y_i$, tổng chỉ lấy trên các mẫu đang đòi sửa.
```

````solution
```python
import numpy as np


def svm(X, y, lam: float, lr: float, vong: int) -> tuple[np.ndarray, float]:
    X, y = np.asarray(X, float), np.asarray(y, float)
    n, d = X.shape
    w, b = np.zeros(d), 0.0
    for _ in range(vong):
        doi = y * (X @ w + b) < 1          # sai, hoặc đúng mà quá sát
        gw = lam * w - y[doi] @ X[doi] / n
        gb = -y[doi].sum() / n
        w, b = w - lr * gw, b - lr * gb
    return w, b
```

So với hồi quy logistic, chỉ khác đúng một chỗ: logistic để *mọi* mẫu góp gradient, mẫu đã đúng rất chắc thì góp chút xíu. SVM thì cắt hẳn: đã đúng và đứng ngoài lề thì không có tiếng nói nữa. Những mẫu còn lại, đứng sát ranh giới hoặc sai, chính là các *vector hỗ trợ*.
````
