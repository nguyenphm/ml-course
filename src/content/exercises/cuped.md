---
title: Bớt ồn bằng dữ liệu cũ (CUPED)
level: vừa
track: mle
lesson: ab-test-va-nhan-qua
minutes: 20
---

Khách quen chi nhiều, khách lạ chi ít, và sự khác nhau ấy che mất tác dụng của thí nghiệm. Dữ liệu trước thí nghiệm giúp bớt phần đó đi. Viết `cuped(truoc, sau, nhom)`:

- `truoc`, `sau`: mảng `(n,)`, chi tiêu của mỗi khách trước và trong thí nghiệm. `nhom`: mảng `(n,)` gồm 0 và 1, nhóm 1 được thử cái mới.
- $\theta = \mathrm{Cov}(X, Y) / \mathrm{Var}(X)$ tính trên **cả hai nhóm gộp lại**, với $X$ là `truoc` và $Y$ là `sau`.
- Trả về hai số `(hieu, se)`: hiệu trung bình của $\tilde{Y} = Y - \theta (X - \bar{X})$ giữa nhóm 1 và nhóm 0, và sai số chuẩn $\sqrt{s_1^2/n_1 + s_0^2/n_0}$, phương sai chia cho $n - 1$.
- Mọi khách có `truoc` giống hệt nhau thì $\theta = 0$.

```example
cuped(np.array([1.0, 2, 3, 4]), np.array([3.0, 3, 5, 6]), np.array([1, 0, 1, 0]))[0]
# → 0.6
```

```starter
import numpy as np


def cuped(truoc: np.ndarray, sau: np.ndarray, nhom: np.ndarray
          ) -> tuple[float, float]:
    ...
```

```tests
import numpy as np

_r = np.random.default_rng(0)
_quen = _r.gamma(3, 100, 4000)
_x = _quen + _r.normal(0, 60, 4000)
_g = (_r.random(4000) < 0.5).astype(int)
_y = _quen + _r.normal(0, 60, 4000) + 15 * _g
case(cuped, np.array([1.0, 2, 3, 4]), np.array([3.0, 3, 5, 6]), np.array([1, 0, 1, 0]), expected=(0.6, 0.412311), tol=1e-5)
case(cuped, np.array([5.0, 5, 5, 5]), np.array([1.0, 2, 3, 6]), np.array([0, 0, 1, 1]), expected=(3.0, 1.581139), tol=1e-5, label="dữ liệu cũ giống hệt nhau")
case(cuped, np.array([10.0, 20, 30, 40, 50, 60]), np.array([10.0, 20, 30, 40, 50, 60]), np.array([0, 1, 0, 1, 0, 1]), expected=(0.0, 0.0), tol=1e-9, label="cũ đoán trúng hết thì không còn gì để so")
case(cuped, _x, _y, _g, check=lambda v: abs(v[0] - 15) < 6 and v[1] < 2.9, label="4.000 khách, tác dụng thật là 15", hidden=True)
```

```hint
`np.cov(x, y)[0, 1]` chia cho n − 1, nên chia nó cho `x.var(ddof=1)` là vừa khớp.
```

```hint
Sau khi có `y_moi`, tách `y_moi[nhom == 1]` và `y_moi[nhom == 0]` rồi tính như kiểm định t của Welch.
```

````solution
```python
import numpy as np


def cuped(truoc: np.ndarray, sau: np.ndarray, nhom: np.ndarray
          ) -> tuple[float, float]:
    v = truoc.var(ddof=1)
    theta = np.cov(truoc, sau)[0, 1] / v if v > 0 else 0.0
    y = sau - theta * (truoc - truoc.mean())
    a, b = y[nhom == 1], y[nhom == 0]
    se = np.sqrt(a.var(ddof=1) / len(a) + b.var(ddof=1) / len(b))
    return float(a.mean() - b.mean()), float(se)
```

$\theta$ được tính chung cho hai nhóm. Tính riêng từng nhóm thì mỗi nhóm bị trừ một kiểu và phép so không còn công bằng. Dữ liệu cũ phải có từ **trước** khi chia nhóm.
````
