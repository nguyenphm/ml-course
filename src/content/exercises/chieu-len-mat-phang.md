---
title: Khoảng cách tới ranh giới
level: dễ
track: toan-ung-dung
lesson: truc-giao-va-hinh-chieu
minutes: 15
---

Một bộ phân loại tuyến tính chia không gian bằng ranh giới $\mathbf{w}^\top\mathbf{x} + b = 0$. Với cả bảng điểm `X` có shape `(n, d)`, viết `toi_ranh_gioi(X, w, b)` trả về hai thứ:

1. Khoảng cách **có dấu** của từng điểm, shape `(n,)`: dương nếu điểm ở phía `w` chỉ tới, âm nếu ở phía bên kia.
2. Điểm gần nhất trên ranh giới của từng điểm, shape `(n, d)`.

Không dùng vòng lặp.

```example
toi_ranh_gioi(np.array([[6.0, 3.0]]), np.array([3.0, 4.0]), -10.0)
# → (np.array([4.0]), np.array([[3.6, -0.2]]))
```

```starter
import numpy as np


def toi_ranh_gioi(
    X: np.ndarray, w: np.ndarray, b: float
) -> tuple[np.ndarray, np.ndarray]:
    ...
```

```tests
import numpy as np
case(toi_ranh_gioi, np.array([[6.0, 3.0]]), np.array([3.0, 4.0]), -10.0, expected=(np.array([4.0]), np.array([[3.6, -0.2]])))
case(toi_ranh_gioi, np.array([[1.0, -2.0, 4.0], [0.0, 0.0, 0.0]]), np.array([2.0, -1.0, 2.0]), -3.0, expected=(np.array([3.0, -1.0]), np.array([[-1.0, -1.0, 2.0], [2 / 3, -1 / 3, 2 / 3]])), label="hai điểm ở hai phía")
case(toi_ranh_gioi, np.array([[2.0, 1.0], [2.0, -5.0]]), np.array([4.0, 0.0]), -8.0, expected=(np.array([0.0, 0.0]), np.array([[2.0, 1.0], [2.0, -5.0]])), label="điểm nằm sẵn trên ranh giới")
_rng = np.random.default_rng(0)
_X, _w = _rng.normal(size=(500, 20)), _rng.normal(size=20)
case(toi_ranh_gioi, _X, _w, 0.7, check=lambda r: r[0].shape == (500,) and bool(np.allclose(r[1] @ _w + 0.7, 0)) and bool(np.allclose(np.linalg.norm(_X - r[1], axis=1), np.abs(r[0]))), label="500 điểm trong 20 chiều: có nằm trên ranh giới và đúng khoảng cách không?", hidden=True)
```

```hint
`X @ w + b` cho shape `(n,)`. Chia cho độ dài của `w` thì được khoảng cách có dấu.
```

```hint
Từ mỗi điểm, đi ngược theo hướng đơn vị `w / ||w||` một đoạn bằng khoảng cách có dấu. Muốn mỗi hàng nhân với một số khác nhau, đổi khoảng cách sang shape `(n, 1)`.
```

````solution
```python
import numpy as np


def toi_ranh_gioi(
    X: np.ndarray, w: np.ndarray, b: float
) -> tuple[np.ndarray, np.ndarray]:
    do_dai = np.linalg.norm(w)
    cach = (X @ w + b) / do_dai                    # (n,)
    gan_nhat = X - cach[:, None] * w / do_dai      # (n, 1) nhân (d,)
    return cach, gan_nhat
```

Điểm có khoảng cách gần 0 là điểm mà mô hình lưỡng lự nhất. Muốn dán thêm nhãn mà ngân sách có hạn, người ta hay chọn đúng những điểm đó.
````
