---
title: Lasso, từng hệ số một
level: khó
track: ml-tu-dau
lesson: overfitting-va-danh-gia-mo-hinh
minutes: 35
---

Lasso tìm $\mathbf{w}$ làm nhỏ nhất

$$
\frac{1}{2n} \lVert \mathbf{y} - \mathbf{X}\mathbf{w} \rVert^2 + \alpha \sum_j \lvert w_j \rvert
$$

Hàm này có góc nhọn tại 0 nên không giải thẳng được. Nhưng nếu giữ yên mọi hệ số trừ một, bài toán một ẩn còn lại có đáp án viết ra được. Lần lượt làm vậy cho từng hệ số, lặp nhiều vòng, là thuật toán **hạ theo tọa độ**.

Viết `lasso(X, y, alpha, vong)` trả về `w` sau `vong` vòng, bắt đầu từ $\mathbf{w} = \mathbf{0}$, mỗi vòng đi từ cột 0 tới cột cuối. Không có hệ số chặn.

```example
lasso([[1, 0], [0, 1]], [3.0, 0.5], 0.5, 10)
# → np.array([2.0, 0.0])
```

Hệ số thứ nhất bị rút bớt 1, hệ số thứ hai quá yếu nên thành 0 hẳn.

```starter
import numpy as np


def lasso(X, y, alpha: float, vong: int) -> np.ndarray:
    ...
```

```tests
import numpy as np

case(lasso, [[1, 0], [0, 1]], [3.0, 0.5], 0.5, 10, expected=[2.0, 0.0], tol=1e-9)
case(lasso, [[1, 0], [0, 1]], [3.0, 0.5], 0.0, 10, expected=[3.0, 0.5], tol=1e-9, label="alpha = 0 thì là hồi quy thường")
case(lasso, [[1, 0], [0, 1]], [-3.0, 0.5], 0.5, 10, expected=[-2.0, 0.0], tol=1e-9, label="hệ số âm")
case(lasso, [[1.0], [2.0], [3.0]], [2.0, 4.0, 6.0], 100.0, 5, expected=[0.0], tol=1e-9, label="alpha quá lớn")
rng = np.random.default_rng(0)
X = rng.normal(size=(200, 20))
that = np.zeros(20)
that[[2, 7, 11]] = [3, -2, 1.5]
y = X @ that + 0.1 * rng.normal(size=200)
case(lasso, X, y, 0.1, 100, check=lambda w: set(np.flatnonzero(np.abs(w) > 1e-9)) == {2, 7, 11}, label="20 cột, chỉ 3 cột có ích", hidden=True)
case(lasso, X, y, 0.1, 100, check=lambda w: np.abs(np.clip(X.T @ (y - X @ w) / 200, -0.1, 0.1) - X.T @ (y - X @ w) / 200).max() < 1e-8, label="điều kiện tối ưu", hidden=True)
```

```hint
Tách phần của cột $j$ ra: $\mathbf{r} = \mathbf{y} - \mathbf{X}\mathbf{w} + \mathbf{x}_j w_j$ là phần còn lại mà các cột khác chưa giải thích được. Đặt $\rho = \mathbf{x}_j^\top \mathbf{r} / n$ và $z = \mathbf{x}_j^\top \mathbf{x}_j / n$.
```

```hint
Nghiệm một ẩn là phép **ngưỡng mềm**: kéo $\rho$ về phía 0 một đoạn $\alpha$, chạm 0 thì dừng, rồi chia cho $z$. Tức là $w_j = \operatorname{sign}(\rho) \max(\lvert \rho \rvert - \alpha, 0) / z$.
```

```hint
Giữ sẵn phần dư `r = y - X @ w` và sửa nó mỗi khi một hệ số đổi, thay vì nhân lại cả ma trận.
```

````solution
```python
import numpy as np


def lasso(X, y, alpha: float, vong: int) -> np.ndarray:
    X, y = np.asarray(X, float), np.asarray(y, float)
    n, d = X.shape
    w, r = np.zeros(d), y.copy()            # r luôn bằng y - Xw
    z = (X**2).sum(0) / n
    for _ in range(vong):
        for j in range(d):
            rho = X[:, j] @ r / n + z[j] * w[j]
            moi = np.sign(rho) * max(abs(rho) - alpha, 0) / z[j]
            r += X[:, j] * (w[j] - moi)
            w[j] = moi
    return w
```

Phép ngưỡng mềm cho thấy tận mắt vì sao L1 cho ra số 0 thật sự: cột nào có $\lvert \rho \rvert \le \alpha$ thì bị cắt hẳn. Ridge chỉ *chia* hệ số cho một số lớn hơn, nên không bao giờ chạm 0.

Cũng thấy cái giá phải trả: hệ số nào sống sót cũng bị rút ngắn đi một đoạn, ở ví dụ đầu là từ 3 xuống 2. Vì vậy có người dùng Lasso để *chọn* cột, rồi học lại hồi quy thường trên những cột đã chọn.
````
