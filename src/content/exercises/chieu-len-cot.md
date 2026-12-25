---
title: Hình chiếu lên không gian cột
level: vừa
track: toan-ung-dung
lesson: truc-giao-va-hinh-chieu
minutes: 12
---

Viết `hinh_chieu(A, b)` trả về cặp `(p, e)`: `p` là hình chiếu của `b` lên không gian sinh bởi các cột của `A` (các cột độc lập), `e = b - p` là phần dư. Được dùng `np.linalg.solve`.

```starter
import numpy as np


def hinh_chieu(A: np.ndarray, b: np.ndarray) -> tuple:
    ...
```

```tests
import numpy as np
case(hinh_chieu, np.array([[1.0], [1.0]]), np.array([3.0, 4.0]), expected=(np.array([3.5, 3.5]), np.array([-0.5, 0.5])))
case(hinh_chieu, np.array([[1.0, 0.0], [0.0, 1.0], [0.0, 0.0]]), np.array([1.0, 2.0, 3.0]), expected=(np.array([1.0, 2.0, 0.0]), np.array([0.0, 0.0, 3.0])))
_r = np.random.default_rng(0); _A, _b = _r.normal(size=(20, 3)), _r.normal(size=20)
case(hinh_chieu, _A, _b, check=lambda pe: bool(np.allclose(_A.T @ pe[1], 0) and np.allclose(pe[0] + pe[1], _b)) or "phần dư chưa vuông góc với các cột của A", label="20 chiều: phần dư vuông góc với mọi cột", hidden=True)
```

```hint
Giải phương trình chuẩn $\mathbf{A}^\top\mathbf{A}\hat{\mathbf{x}} = \mathbf{A}^\top\mathbf{b}$, rồi $\mathbf{p} = \mathbf{A}\hat{\mathbf{x}}$.
```

````solution
```python
import numpy as np


def hinh_chieu(A: np.ndarray, b: np.ndarray) -> tuple:
    x = np.linalg.solve(A.T @ A, A.T @ b)
    p = A @ x
    return p, b - p
```

Đây là hồi quy tuyến tính, chỉ gọi bằng tên khác: `p` là các dự đoán, `e` là phần dư.
````
