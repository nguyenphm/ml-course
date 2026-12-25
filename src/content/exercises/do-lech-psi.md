---
title: Dữ liệu đã thay đổi chưa?
level: vừa
track: mle
lesson: giam-sat-va-drift
minutes: 15
---

Viết `psi(goc, moi, so_khoang)`:

1. Lấy các mốc chia là phân vị của `goc` (`np.quantile` tại `1/so_khoang, 2/so_khoang, ...`, không gồm hai đầu).
2. Đếm tỉ lệ mẫu rơi vào từng khoảng cho cả hai tập (dùng `np.searchsorted(moc, x, side="right")`).
3. Tỉ lệ nhỏ hơn `1e-4` thì thay bằng `1e-4`.
4. Trả về $\sum_i (a_i - e_i)\log\dfrac{a_i}{e_i}$ với $e$ của tập gốc, $a$ của tập mới.

```starter
import numpy as np


def psi(goc: np.ndarray, moi: np.ndarray, so_khoang: int = 10) -> float:
    ...
```

```tests
import numpy as np
_g = np.random.default_rng(0).normal(0, 1, 20_000)
case(psi, _g, _g, expected=0.0, label="không đổi gì")
case(psi, np.array([1.0, 2.0, 3.0, 4.0]), np.array([1.0, 1.0, 1.0, 4.0]), 2, expected=0.25 * np.log(1.5) - 0.25 * np.log(0.5))
case(psi, _g, _g + 0.05, check=lambda v: v < 0.1 or f"PSI = {v:.3f}", label="lệch rất ít: PSI dưới 0,1")
case(psi, _g, _g + 0.6, check=lambda v: v > 0.25 or f"PSI = {v:.3f}", label="lệch nhiều: PSI trên 0,25")
case(psi, _g, np.full(100, 50.0), check=lambda v: bool(np.isfinite(v)) and v > 5, label="mọi giá trị mới nằm ngoài phạm vi cũ", hidden=True)
```

```hint
`np.bincount(chi_so, minlength=so_khoang)` đếm số mẫu trong từng khoảng, kể cả khoảng rỗng.
```

````solution
```python
import numpy as np


def psi(goc: np.ndarray, moi: np.ndarray, so_khoang: int = 10) -> float:
    moc = np.quantile(goc, np.arange(1, so_khoang) / so_khoang)

    def ti_le(x: np.ndarray) -> np.ndarray:
        dem = np.bincount(
            np.searchsorted(moc, x, side="right"), minlength=so_khoang
        )
        return np.maximum(dem / len(x), 1e-4)

    e, a = ti_le(goc), ti_le(moi)
    return float(((a - e) * np.log(a / e)).sum())
```

Các mốc phải lấy từ tập gốc và giữ cố định. Tính lại mốc trên dữ liệu mới thì mọi khoảng lại chia đều, và PSI luôn gần 0 dù dữ liệu đã đổi.
````
