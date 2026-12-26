---
title: Chia ngân sách quảng cáo
level: vừa
track: toan-ung-dung
lesson: ham-loi-va-lagrange
minutes: 25
---

Đổ `x` triệu vào kênh `i` thì thu được `a[i] * log(1 + x)` khách, càng đổ nhiều càng loãng. Tổng ngân sách là `tong` triệu, phải tiêu hết, mỗi kênh không được âm.

Viết `chia(a, tong)` trả về số tiền cho từng kênh để tổng số khách lớn nhất.

```example
chia([3, 1], 6)
# → np.array([5.0, 1.0])
```

Ở điểm tối ưu, thêm một đồng vào kênh nào cũng thu về như nhau: $3 / (1 + 5) = 1 / (1 + 1) = 0{,}5$.

```starter
import numpy as np


def chia(a, tong: float) -> np.ndarray:
    ...
```

```tests
import numpy as np

case(chia, [3, 1], 6, expected=[5.0, 1.0], tol=1e-6)
case(chia, [2, 2], 10, expected=[5.0, 5.0], tol=1e-6, label="hai kênh như nhau")
case(chia, [10, 1], 2, expected=[2.0, 0.0], tol=1e-6, label="kênh yếu không được đồng nào")
case(chia, [4], 3, expected=[3.0], tol=1e-6)
case(chia, [6, 3, 1], 8, expected=[5.6, 2.3, 0.1], tol=1e-6)
case(chia, [6, 3, 0.5], 8, expected=[17 / 3, 7 / 3, 0.0], tol=1e-6, label="ba kênh, một kênh bị loại")
a = np.random.default_rng(1).uniform(0.1, 5, 2000)
case(chia, a, 500.0, check=lambda x: abs(x.sum() - 500) < 1e-4 and x.min() >= 0 and np.ptp((a / (1 + x))[x > 1e-6]) < 1e-4, label="2.000 kênh", hidden=True)
```

```hint
Lagrange cho $\dfrac{a_i}{1 + x_i} = \lambda$ ở mọi kênh được chia tiền, tức là $x_i = \max\left(\dfrac{a_i}{\lambda} - 1,\ 0\right)$. Chỉ còn phải tìm $\lambda$.
```

```hint
$\lambda$ càng nhỏ thì tổng tiền chia ra càng lớn. Hàm chỉ đi một chiều, vậy tìm $\lambda$ bằng cách [chia đôi](/practice/chia-doi-tim-nghiem) cho tới khi tổng đúng bằng ngân sách.
```

````solution
```python
import numpy as np


def chia(a, tong: float) -> np.ndarray:
    a = np.asarray(a, dtype=float)

    def tien(lam: float) -> np.ndarray:
        return np.maximum(a / lam - 1, 0)

    thap, cao = a.max() / (1 + tong), a.max()   # tổng >= tong, tổng = 0
    for _ in range(200):
        giua = (thap + cao) / 2
        if tien(giua).sum() > tong:
            thap = giua
        else:
            cao = giua
    return tien((thap + cao) / 2)
```

Con số $\lambda$ có nghĩa rất đời thường: **giá trị của một đồng cuối cùng**. Kênh nào mà ngay đồng đầu tiên, $a_i / (1 + 0)$, đã không đạt mức đó thì bị loại hẳn.

Vì sao cận dưới của $\lambda$ là `a.max() / (1 + tong)`? Ở mức đó, riêng kênh mạnh nhất đã xài hết ngân sách, nên tổng chắc chắn đủ hoặc dư.
````
