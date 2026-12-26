---
title: Xấp xỉ hạng thấp
level: vừa
track: toan-ung-dung
lesson: ma-tran-doi-xung-va-svd
minutes: 12
---

Viết `nen(A, k)` trả về cặp `(A_k, ti_le)`: `A_k` là ma trận hạng `k` gần `A` nhất, `ti_le` là phần năng lượng giữ lại $\sum_{i \le k}\sigma_i^2 / \sum_i \sigma_i^2$. Được dùng `np.linalg.svd`.

```starter
import numpy as np


def nen(A: np.ndarray, k: int) -> tuple:
    ...
```

```tests
import numpy as np
case(nen, np.diag([3.0, 1.0]), 1, expected=(np.diag([3.0, 0.0]), 0.9))
case(nen, np.outer([1.0, 2.0], [3.0, 4.0, 5.0]), 1, expected=(np.outer([1.0, 2.0], [3.0, 4.0, 5.0]), 1.0), label="ma trận vốn đã hạng 1")
_A = np.random.default_rng(0).normal(size=(8, 5))
case(nen, _A, 5, check=lambda r: bool(np.allclose(r[0], _A) and np.isclose(r[1], 1)), label="giữ đủ mọi lớp thì ra lại A")
case(nen, _A, 2, check=lambda r: int(np.linalg.matrix_rank(r[0])) == 2, label="8 × 5, k = 2: hạng bằng 2", hidden=True)
```

```hint
`U, s, Vt = np.linalg.svd(A, full_matrices=False)`. `U[:, :k] * s[:k]` nhân từng cột với giá trị suy biến của nó.
```

````solution
```python
import numpy as np


def nen(A: np.ndarray, k: int) -> tuple:
    U, s, Vt = np.linalg.svd(A, full_matrices=False)
    A_k = (U[:, :k] * s[:k]) @ Vt[:k]
    return A_k, float((s[:k] ** 2).sum() / (s**2).sum())
```

Giữ `k` giá trị suy biến lớn nhất cho ra ma trận hạng `k` gần `A` **nhất** có thể, tính theo tổng bình phương sai số (định lý Eckart–Young). NumPy đã xếp chúng giảm dần, nên chỉ cần lấy `k` cái đầu.

`U[:, :k] * s[:k]` nhân mỗi cột với một số, khỏi phải dựng ma trận chéo. Lỗi hay gặp: `np.linalg.svd` trả về `Vt` đã chuyển vị sẵn, nên phải lấy `k` **hàng** đầu của nó, không phải `k` cột.
````
