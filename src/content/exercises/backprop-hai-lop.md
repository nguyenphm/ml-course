---
title: Backprop cho mạng hai lớp
level: khó
track: deep-learning
lesson: mang-neural-va-backpropagation
minutes: 25
---

Mạng: $\mathbf{Z}_1 = \mathbf{X}\mathbf{W}_1 + \mathbf{b}_1$, $\mathbf{H} = \operatorname{ReLU}(\mathbf{Z}_1)$, $\hat{\mathbf{Y}} = \mathbf{H}\mathbf{W}_2 + \mathbf{b}_2$, $\mathcal{L} = \frac{1}{n}\sum_{i,k} (\hat{y}_{ik} - y_{ik})^2$.

Viết `backprop(X, Y, W1, b1, W2, b2)` trả về `(loss, dW1, db1, dW2, db2)`.

```example
X, Y = np.array([[1.0]]), np.array([[4.0]])
W1, b1 = np.array([[2.0]]), np.array([0.0])
W2, b2 = np.array([[3.0]]), np.array([0.0])
loss, dW1, db1, dW2, db2 = backprop(X, Y, W1, b1, W2, b2)
(loss, dW1, dW2)
# → (4.0, np.array([[12.0]]), np.array([[8.0]]))
```

```starter
import numpy as np


def backprop(X, Y, W1, b1, W2, b2) -> tuple:
    ...
```

```tests
import numpy as np
_r = np.random.default_rng(0)
def _doi_chieu(n, d, h, k):
    X, Y = _r.normal(size=(n, d)), _r.normal(size=(n, k))
    P = [_r.normal(size=(d, h)), _r.normal(size=h), _r.normal(size=(h, k)), _r.normal(size=k)]
    kq = backprop(X, Y, *P)
    f = lambda: ((np.maximum(0, X @ P[0] + P[1]) @ P[2] + P[3] - Y) ** 2).sum() / n
    if not np.isclose(kq[0], f()): return f"loss phải là {f():.6f}, nhận được {kq[0]:.6f}"
    for ten, p, g in zip(("dW1", "db1", "dW2", "db2"), P, kq[1:]):
        so = np.zeros_like(p)
        for i in np.ndindex(p.shape):
            cu = p[i]; p[i] = cu + 1e-5; tren = f(); p[i] = cu - 1e-5; duoi = f(); p[i] = cu
            so[i] = (tren - duoi) / 2e-5
        if np.shape(g) != p.shape: return f"{ten} phải có shape {p.shape}, nhận được {np.shape(g)}"
        if not np.allclose(g, so, atol=1e-4): return f"{ten} chưa khớp với gradient tính bằng số"
    return True
case(backprop, np.array([[1.0]]), np.array([[4.0]]), np.array([[2.0]]), np.array([0.0]), np.array([[3.0]]), np.array([0.0]), expected=(4.0, np.array([[12.0]]), np.array([12.0]), np.array([[8.0]]), np.array([4.0])), label="mạng một nơ-ron, tính tay được")
case(_doi_chieu, 5, 3, 4, 2, check=lambda k: k, label="so với gradient tính bằng số: 5 mẫu, 3 → 4 → 2")
case(_doi_chieu, 1, 6, 3, 1, check=lambda k: k, label="so với gradient tính bằng số: 1 mẫu, 6 → 3 → 1", hidden=True)
```

```hint
Bắt đầu từ `G2 = 2 * (Y_doan - Y) / n`, shape `(n, k)`. Mọi gradient khác đi ra từ đây.
```

```hint
`dW2 = H.T @ G2`. Đi lùi qua lớp 2: `G2 @ W2.T`. Qua ReLU: nhân với `(Z1 > 0)`.
```

````solution
```python
import numpy as np


def backprop(X, Y, W1, b1, W2, b2) -> tuple:
    n = len(X)
    Z1 = X @ W1 + b1                            # (n, h)
    H = np.maximum(0, Z1)
    E = H @ W2 + b2 - Y                         # (n, k)

    G2 = 2 * E / n                              # gradient theo đầu ra
    G1 = (G2 @ W2.T) * (Z1 > 0)                 # gradient theo Z1
    return (
        float((E**2).sum() / n),
        X.T @ G1, G1.sum(axis=0),
        H.T @ G2, G2.sum(axis=0),
    )
```

Gradient theo bias là tổng theo các mẫu, vì cùng một `b` được cộng vào mọi hàng. Hễ một giá trị được broadcast lúc đi xuôi thì phải cộng dồn lúc đi lùi.
````
