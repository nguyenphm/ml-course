---
title: Scaled dot-product attention
level: vừa
track: deep-learning
lesson: self-attention
minutes: 15
---

Viết `attention(Q, K, V, mat_na=None)`: `Q` `(m, d)`, `K` `(n, d)`, `V` `(n, k)`. Trả về `(đầu ra, trọng số)`. `mat_na` là mảng đúng/sai `(m, n)`, chỗ `False` thì không được nhìn.

```starter
import numpy as np


def attention(Q, K, V, mat_na=None) -> tuple:
    ...
```

```tests
import numpy as np
case(attention, np.array([[1.0, 0.0]]), np.eye(2), np.array([[1.0, 2.0], [3.0, 4.0]]), expected=(np.array([[1.660477, 2.660477]]), np.array([[0.669762, 0.330238]])), tol=1e-5)
case(attention, np.zeros((1, 4)), np.ones((3, 4)), np.array([[3.0], [6.0], [9.0]]), expected=(np.array([[6.0]]), np.full((1, 3), 1 / 3)), label="điểm bằng nhau: lấy trung bình")
case(attention, np.zeros((1, 2)), np.ones((3, 2)), np.array([[3.0], [6.0], [900.0]]), np.array([[True, True, False]]), expected=(np.array([[4.5]]), np.array([[0.5, 0.5, 0.0]])), label="che vị trí thứ ba")
_r = np.random.default_rng(0); _X = _r.normal(size=(6, 8))
case(attention, _X, _X, _X, np.tril(np.ones((6, 6), bool)), check=lambda k: bool(np.allclose(k[1].sum(1), 1) and np.allclose(np.triu(k[1], 1), 0) and np.allclose(k[0][0], _X[0])), label="causal mask trên 6 token", hidden=True)
```

```hint
Che trước khi softmax: thay điểm ở chỗ bị che bằng `-np.inf`. Nhân trọng số với 0 sau softmax thì tổng không còn bằng 1.
```

````solution
```python
import numpy as np


def attention(Q, K, V, mat_na=None) -> tuple:
    S = Q @ K.T / np.sqrt(K.shape[1])           # (m, n)
    if mat_na is not None:
        S = np.where(mat_na, S, -np.inf)
    A = np.exp(S - S.max(axis=1, keepdims=True))
    A /= A.sum(axis=1, keepdims=True)
    return A @ V, A
```

Mười dòng này xuất hiện trong mọi mô hình từ BERT tới GPT. Khó khăn còn lại nằm ở việc chạy nó thật nhanh.
````
