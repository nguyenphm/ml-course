---
title: Phân phối dừng của chuỗi Markov
level: vừa
track: toan-ung-dung
lesson: monte-carlo-va-chuoi-markov
minutes: 20
---

Cho ma trận chuyển `P` dạng list các hàng, `P[i][j]` là xác suất đi từ trạng thái `i` sang `j`, mỗi hàng cộng lại bằng 1. Viết `phan_phoi_dung(P)` trả về list tỉ lệ thời gian ở mỗi trạng thái về lâu dài, tức vector $\boldsymbol{\pi}$ thỏa:

$$
\boldsymbol{\pi}^\top = \boldsymbol{\pi}^\top \mathbf{P}, \qquad \sum_i \pi_i = 1
$$

Đảm bảo từ trạng thái nào cũng có đường tới mọi trạng thái khác, nhưng chuỗi **có thể chạy vòng tròn**, ví dụ cứ đổi qua đổi lại giữa hai trạng thái. Kết quả được phép lệch $10^{-6}$.

```example
[round(x, 3) for x in phan_phoi_dung([[0.9, 0.1], [0.4, 0.6]])]
# → [0.8, 0.2]
```

```starter
def phan_phoi_dung(P: list[list[float]]) -> list[float]:
    ...
```

```tests
case(phan_phoi_dung, [[0.9, 0.1], [0.4, 0.6]], expected=[0.8, 0.2], tol=1e-6)
case(phan_phoi_dung, [[0.8, 0.15, 0.05], [0.3, 0.5, 0.2], [0.05, 0.1, 0.85]], expected=[0.4, 0.2, 0.4], tol=1e-6, label="ba nhóm khách trong bài học")
case(phan_phoi_dung, [[1.0]], expected=[1.0], tol=1e-6, label="chỉ có một trạng thái")
case(phan_phoi_dung, [[0.0, 1.0], [1.0, 0.0]], expected=[0.5, 0.5], tol=1e-6, label="đổi qua đổi lại mãi")
case(phan_phoi_dung, [[0.99, 0.01], [0.001, 0.999]], expected=[0.0909091, 0.9090909], tol=1e-6, label="chuỗi đi rất chậm", hidden=True)
case(phan_phoi_dung, [[0.5, 0.5, 0.0, 0.0], [0.25, 0.5, 0.25, 0.0], [0.0, 0.25, 0.5, 0.25], [0.0, 0.0, 0.5, 0.5]], expected=[1/6, 1/3, 1/3, 1/6], tol=1e-6, label="bốn trạng thái nối thành hàng", hidden=True)
```

```hint
Cứ nhân mãi $\boldsymbol{\pi}^\top \mathbf{P}$ là tới nơi, trừ khi chuỗi chạy vòng tròn. Mẹo: mỗi bước lấy trung bình của chỗ cũ và chỗ mới. Cách khác là giải thẳng hệ phương trình bằng `np.linalg.lstsq`.
```

````solution
```python
import numpy as np


def phan_phoi_dung(P: list[list[float]]) -> list[float]:
    P = np.array(P, dtype=float)
    m = len(P)
    # (P^T - I) pi = 0, thêm một dòng: tổng các pi bằng 1
    A = np.vstack([P.T - np.eye(m), np.ones(m)])
    b = np.append(np.zeros(m), 1.0)
    return np.linalg.lstsq(A, b)[0].tolist()
```

Giải hệ thì không sợ chuỗi đi chậm hay chạy vòng tròn. Với hàng triệu trạng thái, ví dụ mỗi trang web là một trạng thái, ma trận không cất nổi trong bộ nhớ, lúc đó người ta quay lại cách nhân lặp vì mỗi bước chỉ cần đi qua các đường nối có thật.
````
