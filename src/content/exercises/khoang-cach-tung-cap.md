---
title: Khoảng cách giữa mọi cặp điểm
level: vừa
track: numpy
lesson: numpy-va-vectorization
minutes: 15
---

Cho `A` shape `(m, d)` và `B` shape `(n, d)`. Trả về ma trận `(m, n)` mà ô `(i, j)` là khoảng cách Euclid giữa `A[i]` và `B[j]`. Không dùng vòng lặp.

Đây là bước nặng nhất của k-NN và k-means.

```starter
import numpy as np


def khoang_cach(A: np.ndarray, B: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(khoang_cach, np.array([[0.0, 0.0], [3.0, 4.0]]), np.array([[0.0, 0.0], [3.0, 0.0], [0.0, 4.0]]), expected=np.array([[0, 3, 4], [5, 4, 3]]))
case(khoang_cach, np.array([[1.0, 2.0, 2.0]]), np.array([[0.0, 0.0, 0.0]]), expected=np.array([[3.0]]))
_r = np.random.default_rng(1)
_a, _b = _r.normal(size=(30, 5)), _r.normal(size=(40, 5))
case(khoang_cach, _a, _b, expected=np.array([[np.linalg.norm(x - y) for y in _b] for x in _a]), label="30 điểm với 40 điểm, 5 chiều", hidden=True)
case(khoang_cach, _a, _a, check=lambda D: bool(np.isfinite(D).all() and np.allclose(np.diag(D), 0, atol=1e-6)), label="khoảng cách tới chính mình bằng 0, không có nan", hidden=True)
```

```hint
Thêm một chiều để broadcasting tạo mọi cặp: `A[:, None, :] - B[None, :, :]` có shape `(m, n, d)`.
```

```hint
Muốn tiết kiệm bộ nhớ thì dùng $\lVert a - b \rVert^2 = \lVert a \rVert^2 - 2a^\top b + \lVert b \rVert^2$.
```

````solution
```python
import numpy as np


def khoang_cach(A: np.ndarray, B: np.ndarray) -> np.ndarray:
    binh_phuong = (
        (A**2).sum(axis=1)[:, None]             # (m, 1)
        - 2 * A @ B.T                           # (m, n)
        + (B**2).sum(axis=1)                    # (n,)
    )
    return np.sqrt(np.maximum(binh_phuong, 0))  # làm tròn có thể ra -1e-16
```

Cách dùng `A[:, None] - B` dễ đọc hơn nhưng tạo mảng `(m, n, d)`. Với 10.000 × 10.000 điểm 100 chiều là 80 GB, còn cách trên chỉ cần 0,8 GB.
````
