---
title: Gram–Schmidt
level: vừa
track: toan-ung-dung
lesson: truc-giao-va-hinh-chieu
minutes: 15
---

Viết `truc_giao(A)` nhận ma trận `(n, k)` có các cột độc lập, trả về `Q` cùng shape với các cột dài 1, vuông góc từng đôi, và cột đầu cùng hướng với cột đầu của `A`. Không dùng `np.linalg.qr`.

```starter
import numpy as np


def truc_giao(A: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(truc_giao, np.array([[3.0], [4.0]]), expected=np.array([[0.6], [0.8]]))
case(truc_giao, np.array([[1.0, 1.0], [0.0, 1.0]]), expected=np.eye(2))
case(truc_giao, np.array([[1.0, 1.0], [1.0, 0.0], [0.0, 1.0]]), expected=np.array([[0.707107, 0.408248], [0.707107, -0.408248], [0.0, 0.816497]]), tol=1e-5)
_A = np.random.default_rng(0).normal(size=(30, 8))
case(truc_giao, _A, check=lambda Q: bool(np.allclose(Q.T @ Q, np.eye(8))), label="30 × 8: Q chuyển vị nhân Q bằng ma trận đơn vị", hidden=True)
```

```hint
Với cột mới, trừ đi hình chiếu của nó lên từng cột đã làm xong, rồi chia cho độ dài.
```

````solution
```python
import numpy as np


def truc_giao(A: np.ndarray) -> np.ndarray:
    Q = A.astype(float).copy()
    for j in range(Q.shape[1]):
        for i in range(j):
            Q[:, j] -= (Q[:, i] @ Q[:, j]) * Q[:, i]
        Q[:, j] /= np.linalg.norm(Q[:, j])
    return Q
```

Trong vòng lặp ta dùng `Q[:, j]` đã trừ dần, không dùng cột gốc của `A`. Hai cách giống nhau trên giấy, nhưng cách này ít sai số hơn nhiều khi các cột gần như trùng hướng.
````
