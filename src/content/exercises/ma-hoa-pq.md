---
title: Nén vector bằng khúc mẫu
level: vừa
track: numpy
lesson: rag-nang-cao
minutes: 30
---

Product quantization cắt mỗi vector thành $m$ khúc rồi thay mỗi khúc bằng số thứ tự của khúc mẫu gần nhất. Viết hai hàm:

- `ma_hoa(X, mau)`: `X` có shape $(n, d)$, `mau` có shape $(m, K, d/m)$ là $K$ khúc mẫu cho từng vị trí. Trả về mảng `uint8` shape $(n, m)$: khúc mẫu gần nhất theo khoảng cách Euclid.
- `cham(q, ma, mau)`: `q` có shape $(d,)$. Trả về mảng $(n,)$: tích vô hướng **xấp xỉ** giữa `q` và từng vector đã nén, tính bằng cách cộng $m$ con số tra trong bảng.

```example
ma_hoa(np.array([[1.0, 0.0, 0.2, 0.9]]), np.array([[[0, 0], [1, 0]], [[0, 1], [1, 1]]], dtype=float)).tolist()
# → [[1, 0]]
```

```starter
import numpy as np


def ma_hoa(X: np.ndarray, mau: np.ndarray) -> np.ndarray:
    ...


def cham(q: np.ndarray, ma: np.ndarray, mau: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np

MAU = np.array([[[0, 0], [1, 0]], [[0, 1], [1, 1]]], dtype=float)
case(lambda: ma_hoa(np.array([[1.0, 0.0, 0.2, 0.9], [0.1, 0.1, 0.9, 1.2]]), MAU).tolist(), expected=[[1, 0], [0, 1]])
case(lambda: ma_hoa(np.array([[1.0, 0.0, 0.2, 0.9]]), MAU).dtype == np.uint8, expected=True, label="mỗi mã đúng một byte")
case(lambda: cham(np.array([2.0, 1.0, 3.0, 4.0]), np.array([[1, 0], [0, 1]], dtype=np.uint8), MAU), expected=np.array([6.0, 7.0]), tol=1e-12, label="cộng các con số trong bảng")
_r = np.random.default_rng(0)
_mau = _r.normal(size=(4, 16, 3)); _X = _r.normal(size=(50, 12)); _q = _r.normal(size=12)
def _gan(X):
    kh = X.reshape(len(X), 4, 3)
    return np.stack([((kh[:, j, None] - _mau[j][None]) ** 2).sum(-1).argmin(1) for j in range(4)], 1)
case(lambda: ma_hoa(_X, _mau).astype(int), expected=_gan(_X), label="50 vector ngẫu nhiên")
case(lambda: cham(_q, _gan(_X).astype(np.uint8), _mau), expected=np.concatenate([_mau[j][_gan(_X)[:, j]] for j in range(4)], 1) @ _q, tol=1e-9, label="khớp với tích vô hướng của vector đã khôi phục", hidden=True)
```

```hint
`X.reshape(n, m, -1)` cắt khúc. Với `cham`, tính trước bảng `(m, K)` bằng `np.einsum("jd,jkd->jk", ...)`, rồi lấy `bang[np.arange(m), ma]` và cộng theo trục cuối.
```

````solution
```python
import numpy as np


def ma_hoa(X: np.ndarray, mau: np.ndarray) -> np.ndarray:
    m, K, dai = mau.shape
    khuc = X.reshape(len(X), m, 1, dai)
    xa = ((khuc - mau[None]) ** 2).sum(axis=-1)  # (n, m, K)
    return xa.argmin(axis=-1).astype(np.uint8)


def cham(q: np.ndarray, ma: np.ndarray, mau: np.ndarray) -> np.ndarray:
    m, K, dai = mau.shape
    bang = np.einsum("jd,jkd->jk", q.reshape(m, dai), mau)
    return bang[np.arange(m), ma].sum(axis=1)
```

Với một triệu vector 1.024 số và $m = 64$, file gốc FP32 nặng 4 GB, còn mã chỉ 64 MB. Mỗi lần chấm là 64 phép cộng thay cho 1.024 phép nhân.
````
