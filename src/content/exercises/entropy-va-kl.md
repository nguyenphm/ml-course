---
title: Entropy và KL
level: vừa
track: toan-ung-dung
lesson: ly-thuyet-thong-tin
minutes: 12
---

Viết `entropy(p)` tính bằng **bit** và `kl(p, q)` tính bằng **nat**. Quy ước $0 \log 0 = 0$. Khi có `q[i] = 0` mà `p[i] > 0` thì KL là vô cực (`float("inf")`), và không được in cảnh báo.

```starter
import numpy as np


def entropy(p: np.ndarray) -> float:
    ...


def kl(p: np.ndarray, q: np.ndarray) -> float:
    ...
```

```tests
import numpy as np
case(entropy, np.array([0.5, 0.25, 0.125, 0.125]), expected=1.75)
case(entropy, np.array([1.0, 0.0]), expected=0.0)
case(kl, np.array([0.9, 0.1]), np.array([0.5, 0.5]), expected=0.368064, tol=1e-5)
case(kl, np.array([0.5, 0.5]), np.array([0.9, 0.1]), expected=0.510826, tol=1e-5)
case(kl, np.array([0.5, 0.5]), np.array([1.0, 0.0]), expected=float("inf"))
case(kl, np.array([1.0, 0.0]), np.array([0.5, 0.5]), expected=0.693147, tol=1e-5, hidden=True)
```

```hint
Lọc trước những vị trí có `p > 0` rồi mới tính logarit.
```

````solution
```python
import numpy as np


def entropy(p: np.ndarray) -> float:
    p = p[p > 0]
    return float((p * np.log2(1 / p)).sum())


def kl(p: np.ndarray, q: np.ndarray) -> float:
    co = p > 0
    if (q[co] == 0).any():
        return float("inf")
    return float((p[co] * np.log(p[co] / q[co])).sum())
```

Cả hai hàm lọc `p > 0` trước, vì máy tính $0 \cdot \log 0$ ra `nan` chứ không ra 0. KL cũng chỉ cần xét những chỗ `p > 0`: nơi `p` bằng 0 không đóng góp gì, dù `q` bằng bao nhiêu.

Đổi chỗ `p` và `q` thì ra số khác (0,368 và 0,511 trong test), nên KL không phải là khoảng cách. KL bằng vô cực khi `q` nói "không thể" về một việc vẫn xảy ra. Đó là lý do mô hình ngôn ngữ không được phép cho từ nào xác suất đúng bằng 0.
````
