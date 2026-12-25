---
title: Tìm trị riêng lớn nhất
level: vừa
track: toan-ung-dung
lesson: bien-doi-tuyen-tinh-va-eigenvector
minutes: 15
---

Nhân lặp lại một ma trận với một vector rồi chuẩn hóa, vector sẽ dần quay về hướng của vector riêng ứng với trị riêng lớn nhất. Viết `tri_rieng_lon_nhat(A, so_buoc)` cho ma trận đối xứng `A`, bắt đầu từ vector toàn số 1. Trả về trị riêng, tính bằng $\mathbf{v}^\top\mathbf{A}\mathbf{v}$ ở bước cuối.

```starter
import numpy as np


def tri_rieng_lon_nhat(A: np.ndarray, so_buoc: int = 200) -> float:
    ...
```

```tests
import numpy as np
case(tri_rieng_lon_nhat, np.array([[2.0, 1.0], [1.0, 2.0]]), expected=3.0)
case(tri_rieng_lon_nhat, np.array([[4.0, 1.0], [1.0, 3.0]]), expected=4.618034, tol=1e-5)
case(tri_rieng_lon_nhat, np.diag([1.0, 5.0, 2.0]), expected=5.0, tol=1e-5)
_B = np.random.default_rng(0).normal(size=(6, 6)); _S = _B @ _B.T
case(tri_rieng_lon_nhat, _S, 2000, expected=float(np.linalg.eigvalsh(_S)[-1]), tol=1e-5, label="ma trận đối xứng 6 × 6", hidden=True)
```

```hint
Sau mỗi lần nhân phải chia cho độ dài, nếu không các số sẽ phình ra tới vô cực.
```

````solution
```python
import numpy as np


def tri_rieng_lon_nhat(A: np.ndarray, so_buoc: int = 200) -> float:
    v = np.ones(len(A))
    v /= np.linalg.norm(v)
    for _ in range(so_buoc):
        v = A @ v
        v /= np.linalg.norm(v)
    return float(v @ A @ v)
```

Thuật toán hội tụ khi trị riêng lớn nhất (theo trị tuyệt đối) đứng tách hẳn các trị riêng khác, và vector xuất phát không vuông góc với hướng cần tìm. PageRank ban đầu của Google chạy đúng theo cách này.
````
