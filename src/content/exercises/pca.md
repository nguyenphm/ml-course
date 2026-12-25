---
title: PCA bằng SVD
level: vừa
track: ml-tu-dau
lesson: kmeans-va-pca
minutes: 15
---

Viết `pca(X, k)` trả về `(Z, ti_le)`: `Z` là dữ liệu chiếu xuống `k` thành phần chính, shape `(n, k)`; `ti_le` là phần phương sai mà `k` thành phần giữ được. Nhớ trừ trung bình từng cột. Dấu của mỗi cột trong `Z` không quan trọng.

```example
X = np.array([[1.0, 1.0], [2.0, 2.0], [3.0, 3.0]])     # ba điểm thẳng hàng
Z, ti_le = pca(X, 1)
np.abs(Z)
# → np.array([[1.4142], [0.0], [1.4142]])

ti_le
# → 1.0
```

```starter
import numpy as np


def pca(X: np.ndarray, k: int) -> tuple:
    ...
```

```tests
import numpy as np
case(pca, np.array([[1.0, 1.0], [2.0, 2.0], [3.0, 3.0]]), 1, check=lambda r: bool(np.allclose(np.abs(r[0]), [[2**0.5], [0], [2**0.5]]) and np.isclose(r[1], 1)), label="ba điểm thẳng hàng: một chiều là đủ")
case(pca, np.array([[10.0, 0.0], [12.0, 0.0], [11.0, 1.0], [11.0, -1.0], [14.0, 0.0], [8.0, 0.0]]), 1, check=lambda r: np.isclose(r[1], 20 / 22) or f"tỉ lệ đang là {r[1]:.4f}, cần 0.9091", label="tỉ lệ phương sai giữ lại")
_X = np.random.default_rng(0).normal(size=(50, 4)) @ np.diag([5.0, 2.0, 1.0, 0.1]) + 7
_c = _X - _X.mean(0); _l = np.sort(np.linalg.eigvalsh(_c.T @ _c))[::-1]
case(pca, _X, 2, check=lambda r: bool(r[0].shape == (50, 2) and np.allclose((r[0] ** 2).sum(0), _l[:2]) and np.isclose(r[1], _l[:2].sum() / _l.sum())), label="50 điểm, 4 chiều", hidden=True)
```

```hint
Với `U, s, Vt = np.linalg.svd(X đã trừ trung bình, full_matrices=False)`, các hàng của `Vt` là hướng của các thành phần chính.
```

````solution
```python
import numpy as np


def pca(X: np.ndarray, k: int) -> tuple:
    X_c = X - X.mean(axis=0)
    _, s, Vt = np.linalg.svd(X_c, full_matrices=False)
    Z = X_c @ Vt[:k].T                          # (n, d) @ (d, k)
    return Z, float((s[:k] ** 2).sum() / (s**2).sum())
```

Quên trừ trung bình thì thành phần đầu tiên chỉ về phía đám mây dữ liệu, chứ không phải hướng dữ liệu trải rộng nhất.
````
