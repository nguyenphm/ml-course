---
title: Hồi quy ridge
level: vừa
track: ml-tu-dau
lesson: overfitting-va-danh-gia-mo-hinh
minutes: 12
---

Viết `ridge(X, y, lam)` tìm $\mathbf{w}$ làm nhỏ nhất $\lVert \mathbf{y} - \mathbf{X}\mathbf{w} \rVert^2 + \lambda\lVert \mathbf{w} \rVert^2$ (dữ liệu đã trừ trung bình nên không có bias).

```starter
import numpy as np


def ridge(X: np.ndarray, y: np.ndarray, lam: float) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(ridge, np.array([[1.0], [2.0], [3.0]]), np.array([2.0, 3.0, 7.0]), 2.0, expected=np.array([29 / 16]))
case(ridge, np.array([[1.0], [2.0], [3.0]]), np.array([2.0, 3.0, 7.0]), 0.0, expected=np.array([29 / 14]))
case(ridge, np.array([[1.0, 1.0], [2.0, 2.0]]), np.array([2.0, 4.0]), 0.1, expected=np.array([0.990099, 0.990099]), tol=1e-4, label="hai cột trùng nhau: chia đều trọng số")
_r = np.random.default_rng(0); _X, _y = _r.normal(size=(30, 4)), _r.normal(size=30)
case(lambda: [float(np.linalg.norm(ridge(_X, _y, l))) for l in (0, 1, 10, 100)], check=lambda v: v == sorted(v, reverse=True) or "phạt mạnh hơn thì trọng số phải ngắn hơn", label="phạt càng mạnh, trọng số càng nhỏ", hidden=True)
```

```hint
Nghiệm: $(\mathbf{X}^\top\mathbf{X} + \lambda\mathbf{I})\mathbf{w} = \mathbf{X}^\top\mathbf{y}$.
```

````solution
```python
import numpy as np


def ridge(X: np.ndarray, y: np.ndarray, lam: float) -> np.ndarray:
    d = X.shape[1]
    return np.linalg.solve(X.T @ X + lam * np.eye(d), X.T @ y)
```

Test thứ ba cho thấy lợi ích của ridge: hai cột giống hệt nhau, bài toán gốc có vô số nghiệm, còn ridge chọn nghiệm chia đều.
````
