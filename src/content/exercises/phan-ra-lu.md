---
title: Phân rã một lần, giải nhiều lần
level: khó
track: toan-ung-dung
lesson: he-phuong-trinh-va-hang
minutes: 30
---

Giải $\mathbf{A}\mathbf{x} = \mathbf{b}$ cho hàng nghìn $\mathbf{b}$ khác nhau mà lần nào cũng khử Gauss lại từ đầu thì phí. Phân rã một lần rồi dùng mãi.

Viết hai hàm, không dùng `np.linalg`:

- `lu(A)` trả về `(p, L, U)`. `p` là mảng thứ tự hàng sau khi đổi chỗ, sao cho `A[p]` bằng `L @ U`. `L` tam giác dưới có đường chéo toàn số 1, `U` tam giác trên. Ở mỗi cột, chọn hàng có trị tuyệt đối lớn nhất làm trụ.
- `giai(p, L, U, b)` thế xuôi rồi thế ngược, trả về $\mathbf{x}$.

```example
lu(np.array([[2.0, 1.0], [6.0, 8.0]]))[0]
# → np.array([1, 0])
```

```starter
import numpy as np


def lu(A: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    ...


def giai(p, L, U, b: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np

def _dung(kq, A):
    p, L, U = kq
    p, L, U = np.asarray(p), np.asarray(L), np.asarray(U)
    return bool(sorted(p.tolist()) == list(range(len(A)))
                and np.allclose(L @ U, A[p], atol=1e-9)
                and np.allclose(L, np.tril(L)) and np.allclose(np.diag(L), 1)
                and np.allclose(U, np.triu(U)) and np.abs(L).max() <= 1 + 1e-9)

_A = np.array([[2.0, 1.0], [6.0, 8.0]])
_B = np.array([[0.0, 2.0, 1.0], [1.0, 1.0, 0.0], [3.0, 0.0, 1.0]])
_r = np.random.default_rng(3); _C = _r.normal(size=(7, 7)); _x = _r.normal(size=7)

case(lu, _A, check=lambda kq: _dung(kq, _A), label="ma trận 2 × 2, phải đổi hàng")
case(lu, _B, check=lambda kq: _dung(kq, _B), label="trụ đầu tiên bằng 0")
case(lambda A, b: giai(*lu(A), b), _A, np.array([4.0, 22.0]), expected=np.array([1.0, 2.0]), tol=1e-9, label="giải hệ 2 ẩn")
case(lambda A, b: giai(*lu(A), b), _B, np.array([7.0, 3.0, 6.0]), expected=np.array([1.0, 2.0, 3.0]), tol=1e-9, label="giải hệ 3 ẩn")
case(lu, _C, check=lambda kq: _dung(kq, _C), label="ma trận 7 × 7 ngẫu nhiên", hidden=True)
case(lambda A, b: giai(*lu(A), b), _C, _C @ _x, expected=_x, tol=1e-8, label="giải hệ 7 ẩn", hidden=True)
```

```hint
Chạy khử Gauss như bài [giải hệ phương trình](/practice/khu-gauss), nhưng thay vì vứt đi thì cất mỗi hệ số `U[r, c] / U[c, c]` vào `L[r, c]`.
```

```hint
Khi đổi chỗ hai hàng của `U`, phải đổi chỗ cả `p` lẫn phần đã điền của `L`, tức các cột trước `c`.
```

```hint
`giai`: thế xuôi trên `b[p]` để được `z`, rồi thế ngược `U @ x = z`.
```

````solution
```python
import numpy as np


def lu(A: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    n = len(A)
    U, L, p = A.astype(float), np.eye(n), np.arange(n)
    for c in range(n):
        tru = c + np.abs(U[c:, c]).argmax()
        U[[c, tru]] = U[[tru, c]]
        p[[c, tru]] = p[[tru, c]]
        L[[c, tru], :c] = L[[tru, c], :c]        # chỉ phần đã điền
        for r in range(c + 1, n):
            L[r, c] = U[r, c] / U[c, c]
            U[r] -= L[r, c] * U[c]
    return p, L, U


def giai(p, L, U, b: np.ndarray) -> np.ndarray:
    n = len(b)
    z, x = np.zeros(n), np.zeros(n)
    for r in range(n):                           # thế xuôi
        z[r] = b[p[r]] - L[r, :r] @ z[:r]
    for r in range(n - 1, -1, -1):               # thế ngược
        x[r] = (z[r] - U[r, r + 1:] @ x[r + 1:]) / U[r, r]
    return x
```

Phân rã tốn khoảng $\frac{2}{3}n^3$ phép tính, còn mỗi lần `giai` chỉ tốn khoảng $2n^2$. Với $n = 1000$ thì mỗi vế phải mới rẻ hơn hơn 300 lần so với giải lại từ đầu. SciPy có đúng cặp hàm này: `lu_factor` và `lu_solve`.
````
