---
title: Định thức không cần khai triển
level: vừa
track: toan-ung-dung
lesson: bien-doi-tuyen-tinh-va-eigenvector
minutes: 18
---

Khai triển định thức theo hàng cho ma trận $20 \times 20$ cần cỡ $20! \approx 2{,}4 \cdot 10^{18}$ phép tính. Khử Gauss thì chỉ vài nghìn.

Viết `dinh_thuc(A)` không dùng `np.linalg`. Ba quy tắc cần nhớ:

- Trừ một bội của hàng này khỏi hàng kia: định thức giữ nguyên.
- Đổi chỗ hai hàng: định thức đổi dấu.
- Ma trận tam giác: định thức là tích đường chéo.

```example
dinh_thuc(np.array([[1.0, 2.0, 0.0], [3.0, 1.0, 4.0], [0.0, 2.0, 1.0]]))
# → -13.0
```

```starter
import numpy as np


def dinh_thuc(A: np.ndarray) -> float:
    ...
```

```tests
import numpy as np
_r = np.random.default_rng(1); _M = _r.normal(size=(8, 8))
case(dinh_thuc, np.array([[1.0, 2.0, 0.0], [3.0, 1.0, 4.0], [0.0, 2.0, 1.0]]), expected=-13.0, tol=1e-9)
case(dinh_thuc, np.array([[0.0, 1.0], [1.0, 0.0]]), expected=-1.0, tol=1e-9, label="đổi chỗ hai trục")
case(dinh_thuc, np.array([[2, 4], [1, 2]]), expected=0.0, tol=1e-9, label="hai hàng cùng hướng, số nguyên")
case(dinh_thuc, np.eye(5) * 2, expected=32.0, tol=1e-9, label="phóng to 2 lần trong 5 chiều")
case(dinh_thuc, _M, expected=float(np.linalg.det(_M)), tol=1e-8, label="ma trận 8 × 8 ngẫu nhiên", hidden=True)
case(dinh_thuc, np.array([[0.0, 0.0, 1.0], [1.0, 0.0, 0.0], [0.0, 1.0, 0.0]]), expected=1.0, tol=1e-9, label="đổi chỗ hai lần", hidden=True)
```

```hint
Giữ một biến `dau = 1.0`. Mỗi lần thật sự đổi chỗ hai hàng khác nhau thì nhân nó với `-1`.
```

```hint
Trụ lớn nhất của một cột bằng 0 thì cả cột còn lại bằng 0, trả về `0.0` luôn để khỏi chia cho 0.
```

````solution
```python
import numpy as np


def dinh_thuc(A: np.ndarray) -> float:
    U = A.astype(float)                          # bản sao kiểu số thực
    kq = 1.0
    for c in range(len(U)):
        tru = c + np.abs(U[c:, c]).argmax()
        if U[tru, c] == 0:
            return 0.0
        if tru != c:
            U[[c, tru]] = U[[tru, c]]
            kq = -kq                             # đổi hàng thì đổi dấu
        kq *= U[c, c]
        he_so = U[c + 1:, c] / U[c, c]
        U[c + 1:] -= np.outer(he_so, U[c])
    return float(kq)
```

Với ma trận lớn, tích của hàng trăm con số rất dễ tràn lên vô cùng hoặc tụt về 0. Khi đó hãy cộng logarit thay vì nhân, như `np.linalg.slogdet` làm. Công thức mật độ chuẩn nhiều chiều cần đúng $\log\det$ của ma trận hiệp phương sai.
````
