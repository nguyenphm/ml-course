---
title: Phân rã Cholesky
level: vừa
track: toan-ung-dung
lesson: ma-tran-doi-xung-va-svd
minutes: 30
---

Ma trận đối xứng xác định dương $\mathbf{A}$ luôn viết được thành $\mathbf{L}\mathbf{L}^\top$ với $\mathbf{L}$ là ma trận tam giác dưới, đường chéo dương. Nó giống như lấy căn bậc hai của một ma trận.

Viết `cholesky(A)` trả về `L`. Nếu `A` không xác định dương thì ném `ValueError`. Không dùng `np.linalg`.

```example
cholesky([[4, 2], [2, 5]])
# → np.array([[2.0, 0.0], [1.0, 2.0]])
```

```starter
import numpy as np


def cholesky(A) -> np.ndarray:
    ...
```

```tests
import numpy as np

case(cholesky, [[4, 2], [2, 5]], expected=[[2.0, 0.0], [1.0, 2.0]], tol=1e-9)
case(cholesky, [[9]], expected=[[3.0]], tol=1e-9)
case(cholesky, [[4, 12, -16], [12, 37, -43], [-16, -43, 98]], expected=[[2, 0, 0], [6, 1, 0], [-8, 5, 3]], tol=1e-9)
case(cholesky, [[1, 2], [2, 1]], raises=ValueError, label="có trị riêng âm")
case(cholesky, [[0, 0], [0, 1]], raises=ValueError, label="chỉ nửa xác định dương")
M = np.random.default_rng(0).normal(size=(80, 80))
S = M @ M.T + np.eye(80)
case(cholesky, S, check=lambda L: np.allclose(L @ L.T, S) and np.allclose(L, np.tril(L)) and (np.diag(L) > 0).all(), label="80 × 80", hidden=True)
```

```hint
Viết phép nhân ra cho ma trận 2 × 2: $a_{11} = l_{11}^2$, $a_{21} = l_{21} l_{11}$, $a_{22} = l_{21}^2 + l_{22}^2$. Giải lần lượt từ trên xuống là được từng ô.
```

```hint
Tổng quát, đi từng cột $j$: $l_{jj} = \sqrt{a_{jj} - \sum_{k<j} l_{jk}^2}$, rồi với $i > j$ thì $l_{ij} = \dfrac{a_{ij} - \sum_{k<j} l_{ik} l_{jk}}{l_{jj}}$. Số dưới dấu căn mà không dương thì ma trận không xác định dương.
```

````solution
```python
import numpy as np


def cholesky(A) -> np.ndarray:
    A = np.asarray(A, dtype=float)
    n = len(A)
    L = np.zeros((n, n))
    for j in range(n):
        con = A[j:, j] - L[j:, :j] @ L[j, :j]   # phần còn lại của cột j
        if con[0] <= 0:
            raise ValueError("ma trận không xác định dương")
        L[j:, j] = con / np.sqrt(con[0])
    return L
```

Hai chỗ dùng ngay được:

- **Sinh số ngẫu nhiên có tương quan.** Lấy $\mathbf{z}$ gồm các số chuẩn độc lập, thì $\mathbf{L}\mathbf{z}$ có đúng ma trận hiệp phương sai $\mathbf{A}$.
- **Kiểm tra xác định dương.** Chạy thử Cholesky, không lỗi thì là xác định dương. Nhanh hơn tính trị riêng nhiều.
````
