---
title: Khoảng cách Mahalanobis
level: vừa
track: ml-tu-dau
lesson: phat-hien-bat-thuong
minutes: 15
---

Viết `mahalanobis2(X, Z)` trả về mảng `(m,)` chứa **bình phương** khoảng cách Mahalanobis từ mỗi hàng của `Z` tới tâm của `X`:

$$
D^2(\mathbf{z}) = (\mathbf{z} - \boldsymbol{\mu})^\top \boldsymbol{\Sigma}^{-1} (\mathbf{z} - \boldsymbol{\mu})
$$

- `X` có shape `(n, d)`, `Z` có shape `(m, d)`.
- $\boldsymbol{\mu}$ là trung bình từng cột của `X`. $\boldsymbol{\Sigma}$ là ma trận hiệp phương sai của `X`, chia cho $n - 1$ (đúng như `np.cov` mặc định).

```example
X = np.array([[0.0, 0.0], [2.0, 0.0], [0.0, 2.0], [2.0, 2.0]])
mahalanobis2(X, np.array([[1.0, 1.0], [3.0, 1.0]]))
# → [0, 3]
```

Tâm là $(1, 1)$ và mỗi cột có phương sai $4/3$. Điểm thứ hai lệch 2 ở cột đầu nên $D^2 = 2^2 / (4/3) = 3$.

```starter
import numpy as np


def mahalanobis2(X: np.ndarray, Z: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np
V = np.array([[0.0, 0.0], [2.0, 0.0], [0.0, 2.0], [2.0, 2.0]])
case(mahalanobis2, V, np.array([[1.0, 1.0], [3.0, 1.0]]), expected=np.array([0.0, 3.0]))
C = np.array([[-2.0, -2.0], [2.0, 2.0], [-1.0, 1.0], [1.0, -1.0]])
case(mahalanobis2, C, np.array([[2.0, 2.0], [2.0, -2.0]]), expected=np.array([1.5, 6.0]), label="cùng xa tâm như nhau, một điểm xuôi theo đám mây, một điểm cắt ngang")
case(mahalanobis2, V * [1.0, 100.0], np.array([[3.0, 100.0], [1.0, 300.0]]), expected=np.array([3.0, 3.0]), label="đổi đơn vị một cột không đổi kết quả")
rng = np.random.default_rng(0)
A = rng.normal(size=(200, 5)) @ rng.normal(size=(5, 5))
lech = A[:7] - A.mean(axis=0)
case(mahalanobis2, A, A[:7], expected=np.diag(lech @ np.linalg.inv(np.cov(A.T)) @ lech.T), label="5 cột", hidden=True)
```

```hint
`np.cov` coi mỗi **hàng** là một biến, nên phải truyền `X.T`.
```

```hint
Với `lech` shape `(m, d)`: `lech @ nghich_dao` cũng là `(m, d)`. Nhân từng phần tử với `lech` rồi cộng theo hàng là đủ, không cần dựng ma trận `(m, m)`.
```

````solution
```python
import numpy as np


def mahalanobis2(X: np.ndarray, Z: np.ndarray) -> np.ndarray:
    lech = Z - X.mean(axis=0)
    sigma = np.cov(X.T)
    # Giải hệ thay cho nghịch đảo: bền hơn khi các cột gần trùng nhau
    return (lech * np.linalg.solve(sigma, lech.T).T).sum(axis=1)
```

Ca thứ hai là ý chính: điểm $(2, 2)$ và $(2, -2)$ cách tâm bằng nhau theo thước thường, nhưng điểm cắt ngang đám mây xa hơn 4 lần theo $D^2$.
````
