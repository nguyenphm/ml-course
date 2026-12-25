---
title: Huấn luyện hồi quy logistic
level: vừa
track: ml-tu-dau
lesson: hoi-quy-logistic-va-cross-entropy
minutes: 18
---

Viết `huan_luyen(X, y, lr, so_buoc)` cho phân loại hai lớp, bắt đầu từ 0, gradient descent trên toàn bộ dữ liệu. Trả về `(w, b)`. Rồi viết `doan(X, w, b)` trả về nhãn 0/1 với ngưỡng 0,5.

```starter
import numpy as np


def huan_luyen(X, y, lr: float, so_buoc: int) -> tuple:
    ...


def doan(X, w, b) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(huan_luyen, np.array([[1.0], [-1.0]]), np.array([1.0, 0.0]), 1.0, 1, expected=(np.array([0.5]), 0.0), label="một bước, tính tay được")
case(doan, np.array([[2.0], [-3.0], [0.5]]), np.array([1.0]), -1.0, expected=np.array([1, 0, 0]))
_r = np.random.default_rng(0)
_X = np.vstack([_r.normal(-1.5, 1, (100, 2)), _r.normal(1.5, 1, (100, 2))]); _y = np.repeat([0.0, 1.0], 100)
def _do_chinh_xac(X, y):
    w, b = huan_luyen(X, y, 0.5, 300); return float((doan(X, w, b) == y).mean())
case(_do_chinh_xac, _X, _y, check=lambda a: a > 0.95 or f"accuracy chỉ {a:.0%}", label="hai đám điểm: accuracy trên 95%")
case(_do_chinh_xac, _X + 5, _y, check=lambda a: a > 0.9 or f"accuracy chỉ {a:.0%}, có thể bạn quên cập nhật b", label="hai đám điểm lệch khỏi gốc", hidden=True)
```

```hint
Gradient giống hệt hồi quy tuyến tính, bỏ số 2: $\frac{1}{n}\mathbf{X}^\top(\mathbf{p} - \mathbf{y})$ với $\mathbf{p} = \sigma(\mathbf{X}\mathbf{w} + b)$.
```

````solution
```python
import numpy as np


def huan_luyen(X, y, lr: float, so_buoc: int) -> tuple:
    w, b = np.zeros(X.shape[1]), 0.0
    for _ in range(so_buoc):
        p = 1 / (1 + np.exp(-(X @ w + b)))
        e = p - y                               # dự đoán trừ sự thật
        w = w - lr * X.T @ e / len(y)
        b = b - lr * float(e.mean())
    return w, b


def doan(X, w, b) -> np.ndarray:
    return (X @ w + b > 0).astype(int)
```

Lúc đoán không cần tính sigmoid: xác suất lớn hơn 0,5 đúng khi logit lớn hơn 0.
````
