---
title: Giải hệ phương trình
level: khó
track: toan-ung-dung
lesson: he-phuong-trinh-va-hang
minutes: 25
---

Viết `giai_he(A, b)` giải $\mathbf{A}\mathbf{x} = \mathbf{b}$ bằng phép khử Gauss, không dùng `np.linalg`. Ở mỗi cột, chọn hàng có trị tuyệt đối lớn nhất làm trụ rồi đổi chỗ. Nếu trụ lớn nhất vẫn nhỏ hơn $10^{-12}$ thì ném `ValueError`.

```starter
import numpy as np


def giai_he(A: np.ndarray, b: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(giai_he, np.array([[2.0, 1.0], [1.0, 3.0]]), np.array([70.0, 85.0]), expected=np.array([25.0, 20.0]))
case(giai_he, np.array([[0.0, 1.0], [1.0, 0.0]]), np.array([3.0, 4.0]), expected=np.array([4.0, 3.0]), label="trụ đầu tiên bằng 0, phải đổi hàng")
case(giai_he, np.array([[1.0, 2.0], [2.0, 4.0]]), np.array([3.0, 6.0]), raises=ValueError, label="ma trận suy biến")
_r = np.random.default_rng(0); _A, _x = _r.normal(size=(6, 6)), _r.normal(size=6)
case(giai_he, _A, _A @ _x, expected=_x, tol=1e-8, label="hệ 6 ẩn", hidden=True)
```

```hint
Ghép `b` thành cột cuối của `A` để mọi phép biến đổi hàng áp dụng cho cả hai.
```

```hint
Khử xuống dưới xong thì ma trận thành tam giác trên. Tính `x` từ hàng cuối ngược lên.
```

````solution
```python
import numpy as np


def giai_he(A: np.ndarray, b: np.ndarray) -> np.ndarray:
    n = len(b)
    M = np.column_stack([A, b]).astype(float)    # (n, n + 1), bản sao
    for c in range(n):
        tru = c + np.abs(M[c:, c]).argmax()
        if abs(M[tru, c]) < 1e-12:
            raise ValueError("Ma trận suy biến")
        M[[c, tru]] = M[[tru, c]]                # đổi chỗ hai hàng
        for r in range(c + 1, n):
            M[r] -= M[r, c] / M[c, c] * M[c]
    x = np.zeros(n)
    for r in range(n - 1, -1, -1):
        x[r] = (M[r, n] - M[r, r + 1:n] @ x[r + 1:]) / M[r, r]
    return x
```

Bước chọn trụ lớn nhất không chỉ để tránh chia cho 0. Chia cho một số rất nhỏ sẽ phóng to sai số làm tròn, nên thư viện nào cũng làm bước này.
````
