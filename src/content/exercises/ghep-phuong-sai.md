---
title: Ghép phương sai từ nhiều máy
level: vừa
track: mle
lesson: du-lieu-lon
minutes: 20
---

Mỗi máy giữ một phần dữ liệu và chỉ gửi về ba con số: số dòng $n$, trung bình $\bar{x}$ và phương sai mẫu $s^2$ (chia cho $n - 1$). Viết `ghep(tom_tat)`:

- `tom_tat`: danh sách các bộ `(n, trung_binh, phuong_sai)`. Máy nào có $n = 0$ thì bỏ qua. Máy có $n = 1$ gửi phương sai bằng `0.0`.
- Trả về bộ `(n, trung_binh, phuong_sai)` của **toàn bộ dữ liệu gộp lại**. Tổng cộng 0 dòng thì trả về `(0, 0.0, 0.0)`, 1 dòng thì phương sai là `0.0`.
- Không được dựng lại dữ liệu gốc.

```example
ghep([(2, 1.0, 2.0), (2, 5.0, 2.0)])
# → (4, 3.0, 6.666666666666667)
```

```starter
def ghep(tom_tat: list[tuple[int, float, float]]
         ) -> tuple[int, float, float]:
    ...
```

```tests
import numpy as np

case(ghep, [(2, 1.0, 2.0), (2, 5.0, 2.0)], expected=(4, 3.0, 6.666667), tol=1e-5)
case(ghep, [(3, 10.0, 4.0)], expected=(3, 10.0, 4.0), tol=1e-9, label="chỉ một máy")
case(ghep, [(1, 4.0, 0.0), (0, 0.0, 0.0), (1, 8.0, 0.0)], expected=(2, 6.0, 8.0), tol=1e-9, label="máy trống và máy có một dòng")
case(ghep, [], expected=(0, 0.0, 0.0), tol=1e-12, label="không có máy nào")
_r = np.random.default_rng(0)
_k = [_r.gamma(a, 5, m) for a, m in ((2, 5000), (6, 37), (3, 1), (9, 800))]
_ca = np.concatenate(_k)
case(ghep, [(len(x), float(x.mean()), float(x.var(ddof=1)) if len(x) > 1 else 0.0) for x in _k], expected=(5838, float(_ca.mean()), float(_ca.var(ddof=1))), tol=1e-7, label="bốn máy to nhỏ khác nhau", hidden=True)
```

```hint
Đổi phương sai về tổng bình phương độ lệch trước: $M = (n - 1) s^2$. Ghép xong hai phần thì chia lại cho $n - 1$.
```

```hint
Với $\delta = \bar{x}_b - \bar{x}_a$: $M = M_a + M_b + \delta^2 n_a n_b / n$. Trung bình mới là $\bar{x}_a + \delta\, n_b / n$.
```

````solution
```python
def ghep(tom_tat: list[tuple[int, float, float]]
         ) -> tuple[int, float, float]:
    n, tb, M = 0, 0.0, 0.0
    for nb, tbb, ps in tom_tat:
        if nb == 0:
            continue
        lech = tbb - tb
        moi = n + nb
        M += (nb - 1) * ps + lech**2 * n * nb / moi
        tb += lech * nb / moi
        n = moi
    return n, tb, M / (n - 1) if n > 1 else 0.0
```

Số hạng $\delta^2 n_a n_b / n$ là phần người ta hay quên: hai máy có thể đều rất ổn định mà cả công ty vẫn dao động lớn, vì *giữa* hai máy khác nhau. Batch norm trên nhiều GPU cũng gộp thống kê theo cách này.
````
