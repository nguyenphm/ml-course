---
title: Xoay vector theo vị trí
level: khó
track: deep-learning
lesson: kien-truc-transformer
minutes: 20
---

RoPE không cộng vị trí vào embedding mà **xoay** từng cặp chiều $(2i, 2i + 1)$ một góc $m \cdot 10000^{-2i/d}$ với $m$ là vị trí. Viết `rope(X)` cho `X` shape `(T, d)`:

$$
x_{2i}' = x_{2i}\cos\theta - x_{2i+1}\sin\theta, \qquad x_{2i+1}' = x_{2i}\sin\theta + x_{2i+1}\cos\theta
$$

```starter
import numpy as np


def rope(X: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(rope, np.array([[1.0, 0.0], [1.0, 0.0]]), expected=np.array([[1.0, 0.0], [0.540302, 0.841471]]), tol=1e-5)
_r = np.random.default_rng(0); _X = _r.normal(size=(12, 8))
case(rope, _X, check=lambda Y: bool(np.allclose(np.linalg.norm(Y, axis=1), np.linalg.norm(_X, axis=1))), label="xoay thì không đổi độ dài")
def _khoang_cach(m, n):
    q, k = _r.normal(size=8), _r.normal(size=8)
    Q, K = rope(np.tile(q, (30, 1))), rope(np.tile(k, (30, 1)))
    return bool(np.isclose(Q[m] @ K[n], Q[m + 11] @ K[n + 11]))
case(_khoang_cach, 3, 7, expected=True, label="tích vô hướng chỉ phụ thuộc khoảng cách giữa hai vị trí", hidden=True)
```

```hint
Tách `X[:, 0::2]` và `X[:, 1::2]`, tính ma trận góc `(T, d/2)` như mã hóa sin–cos.
```

````solution
```python
import numpy as np


def rope(X: np.ndarray) -> np.ndarray:
    T, d = X.shape
    goc = np.arange(T)[:, None] * 10000.0 ** (-np.arange(0, d, 2) / d)
    c, s = np.cos(goc), np.sin(goc)
    chan, le = X[:, 0::2], X[:, 1::2]
    Y = np.empty_like(X, dtype=float)
    Y[:, 0::2] = chan * c - le * s
    Y[:, 1::2] = chan * s + le * c
    return Y
```

Test cuối là lý do RoPE được dùng trong hầu hết LLM mới: mô hình thấy "cách nhau 4 token", không phải "vị trí 3 và vị trí 7".
````
