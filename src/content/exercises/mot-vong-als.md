---
title: Nửa vòng ALS
level: vừa
track: ml-tu-dau
lesson: he-goi-y
minutes: 25
---

Trong phân rã ma trận, khi giữ yên vector của các món `Q`, vector của từng khách là lời giải của một bài ridge nhỏ, chỉ tính trên các món khách đó **đã chấm**:

$$
\mathbf{p}_u = \Big(\sum_{i \in \Omega_u} \mathbf{q}_i \mathbf{q}_i^\top + \lambda \mathbf{I}\Big)^{-1} \sum_{i \in \Omega_u} r_{ui}\, \mathbf{q}_i
$$

Viết `cap_nhat_khach(R, Q, lam)` trả về ma trận `P` shape `(n, k)`:

- `R` có shape `(n, m)`, ô chưa chấm là `np.nan`. `Q` có shape `(m, k)`.
- $\Omega_u$ là các món khách $u$ đã chấm. Khách chưa chấm món nào thì vector là toàn số 0.

```example
R = np.array([[2.0, np.nan], [np.nan, 3.0]])
Q = np.array([[1.0, 0.0], [0.0, 1.0]])
cap_nhat_khach(R, Q, 1.0)
# → [[1, 0], [0, 1.5]]
```

```starter
import numpy as np


def cap_nhat_khach(R: np.ndarray, Q: np.ndarray, lam: float) -> np.ndarray:
    ...
```

```tests
import numpy as np
nan = np.nan
Q2 = np.array([[1.0, 0.0], [0.0, 1.0]])
case(cap_nhat_khach, np.array([[2.0, nan], [nan, 3.0]]), Q2, 1.0, expected=np.array([[1.0, 0.0], [0.0, 1.5]]))
case(cap_nhat_khach, np.array([[nan, nan], [4.0, 4.0]]), Q2, 1.0, expected=np.array([[0.0, 0.0], [2.0, 2.0]]), label="khách chưa chấm món nào")
case(cap_nhat_khach, np.array([[1.0, 2.0, 3.0]]), np.array([[1.0], [2.0], [3.0]]), 1e-9, expected=np.array([[1.0]]), tol=1e-6, label="gần như không phạt thì khớp hoàn toàn")
rng = np.random.default_rng(0)
P0, Q0 = rng.normal(size=(6, 2)), rng.normal(size=(15, 2))
R0 = P0 @ Q0.T
R0[rng.random(R0.shape) < 0.4] = nan
case(cap_nhat_khach, R0, Q0, 1e-8, expected=P0, tol=1e-4, label="tìm lại đúng vector đã sinh ra dữ liệu", hidden=True)
```

```hint
`co = ~np.isnan(R[u])` là mặt nạ các món đã chấm. `B = Q[co]` có shape `(số món đã chấm, k)`.
```

```hint
Với `B` rỗng, `B.T @ B` là ma trận 0 và `B.T @ R[u, co]` là vector 0, nên công thức tự cho ra vector 0 mà không cần viết `if`.
```

````solution
```python
import numpy as np


def cap_nhat_khach(R: np.ndarray, Q: np.ndarray, lam: float) -> np.ndarray:
    k = Q.shape[1]
    P = np.zeros((len(R), k))
    for u in range(len(R)):
        co = ~np.isnan(R[u])
        B = Q[co]
        P[u] = np.linalg.solve(B.T @ B + lam * np.eye(k), B.T @ R[u, co])
    return P
```

Cập nhật `Q` dùng đúng hàm này: `Q = cap_nhat_khach(R.T, P, lam)`. Lặp lại hai dòng đó chừng mười lần là xong toàn bộ thuật toán. Mỗi khách tính độc lập nên chia ra nhiều máy rất dễ.
````
