---
title: Nút mới có hơn thật không?
level: vừa
track: mle
lesson: thiet-ke-he-thong-ml
minutes: 12
---

Thí nghiệm A/B: phiên bản A có `ka` lượt mua trên `na` khách, B có `kb` trên `nb`. Viết `so_sanh(ka, na, kb, nb)` trả về `(chênh lệch, z, p_value)` của kiểm định hai phía, dùng tỉ lệ gộp. Chênh lệch là tỉ lệ của B trừ A.

```starter
import math


def so_sanh(ka: int, na: int, kb: int, nb: int) -> tuple:
    ...
```

```tests
case(so_sanh, 200, 2000, 250, 2000, expected=(0.025, 2.501955, 0.012351), tol=1e-4)
case(so_sanh, 100, 1000, 100, 1000, expected=(0.0, 0.0, 1.0))
case(so_sanh, 250, 2000, 200, 2000, expected=(-0.025, -2.501955, 0.012351), tol=1e-4, label="B kém hơn A")
case(so_sanh, 20, 200, 25, 200, expected=(0.025, 0.791188, 0.428834), tol=1e-4, label="cùng tỉ lệ nhưng ít khách hơn 10 lần", hidden=True)
```

```hint
$\text{SE} = \sqrt{\hat{p}(1 - \hat{p})(1/n_A + 1/n_B)}$ với $\hat{p}$ là tỉ lệ chung của hai nhóm.
```

```hint
$P(\lvert Z \rvert \ge z)$ tính được bằng `math.erfc(abs(z) / math.sqrt(2))`.
```

````solution
```python
import math


def so_sanh(ka: int, na: int, kb: int, nb: int) -> tuple:
    chung = (ka + kb) / (na + nb)
    se = math.sqrt(chung * (1 - chung) * (1 / na + 1 / nb))
    lech = kb / nb - ka / na
    z = lech / se
    return lech, z, math.erfc(abs(z) / math.sqrt(2))
```

Hai test dùng cùng tỉ lệ 10% và 12,5% nhưng một cái có bằng chứng, một cái không. Cỡ mẫu quyết định điều đó.
````
