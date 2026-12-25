---
title: Hồi quy nhiều biến
level: vừa
track: ml-tu-dau
lesson: hoi-quy-tuyen-tinh
minutes: 12
---

Viết `hoi_quy(X, y)` với `X` shape `(n, d)`, trả về `(w, b)` với `w` shape `(d,)`. Tự thêm cột toàn số 1 cho `b` rồi giải bằng `np.linalg.lstsq`.

```starter
import numpy as np


def hoi_quy(X: np.ndarray, y: np.ndarray) -> tuple:
    ...
```

```tests
import numpy as np
_X = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0], [2.0, 1.0]])
case(hoi_quy, _X, _X @ np.array([2.0, -1.0]) + 3, expected=(np.array([2.0, -1.0]), 3.0))
case(hoi_quy, np.array([[0.0], [1.0], [2.0]]), np.array([1.0, 3.0, 4.0]), expected=(np.array([1.5]), 7 / 6))
_r = np.random.default_rng(0); _Z = _r.normal(size=(100, 4)); _t = _r.normal(size=100)
def _toi_uu(kq):
    w, b = kq
    du = _t - _Z @ w - b
    return bool(abs(du.sum()) < 1e-6 and np.allclose(_Z.T @ du, 0, atol=1e-6)) or "phần dư chưa vuông góc với các cột"
case(hoi_quy, _Z, _t, check=_toi_uu, label="100 mẫu, 4 đặc trưng: phần dư vuông góc với mọi cột", hidden=True)
```

```hint
`np.column_stack([X, np.ones(len(X))])` thêm cột toàn số 1 vào cuối.
```

````solution
```python
import numpy as np


def hoi_quy(X: np.ndarray, y: np.ndarray) -> tuple:
    A = np.column_stack([X, np.ones(len(X))])            # (n, d + 1)
    nghiem = np.linalg.lstsq(A, y, rcond=None)[0]
    return nghiem[:-1], float(nghiem[-1])
```

`lstsq` dùng SVD nên vẫn cho kết quả khi hai cột trùng nhau. Tự tính $(\mathbf{X}^\top\mathbf{X})^{-1}$ thì lúc đó sẽ báo lỗi hoặc cho ra số vô nghĩa.
````
