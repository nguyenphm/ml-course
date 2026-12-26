---
title: Tìm số lạ bằng trung vị
level: dễ
track: ml-tu-dau
lesson: phat-hien-bat-thuong
minutes: 12
---

Viết `chi_so_la(x, nguong=3.5)` trả về list vị trí của các giá trị lạ trong `x`, theo thứ tự tăng dần. Một giá trị là lạ khi z-score bền của nó vượt ngưỡng:

$$
\lvert z \rvert = \frac{0{,}6745\,\lvert x - m \rvert}{\mathrm{MAD}} > \text{nguong}
$$

- $m$ là trung vị của `x`. $\mathrm{MAD}$ là trung vị của các độ lệch $\lvert x - m \rvert$.
- Khi $\mathrm{MAD} = 0$ (quá nửa dữ liệu bằng nhau), mọi giá trị khác trung vị đều là lạ.

```example
chi_so_la([10, 11, 9, 10, 12, 10, 95])
# → [6]
```

```starter
import numpy as np


def chi_so_la(x: list[float], nguong: float = 3.5) -> list[int]:
    ...
```

```tests
import numpy as np
case(chi_so_la, [10, 11, 9, 10, 12, 10, 95], expected=[6])
case(chi_so_la, [-100, 1, 2, 3, 2, 1], expected=[0], label="lạ về phía nhỏ")
case(chi_so_la, [1, 2, 3, 4, 5], expected=[], label="không có gì lạ")
case(chi_so_la, [5, 5, 5, 5, 7], expected=[4], label="MAD bằng 0")
case(chi_so_la, [10, 11, 9, 10, 12, 10, 95], 1.0, expected=[4, 6], label="hạ ngưỡng thì bắt thêm")
rng = np.random.default_rng(1)
nhiet = np.append(rng.normal(50, 1, 80), rng.normal(500, 3, 20)).tolist()
case(chi_so_la, nhiet, 6, expected=list(range(80, 100)), label="20% là lỗi, z-score thường bỏ sót hết", hidden=True)
```

```hint
Tính `lech = np.abs(x - np.median(x))` một lần rồi lấy trung vị của nó để có MAD.
```

```hint
`np.flatnonzero(dieu_kien).tolist()` trả về vị trí của các phần tử thỏa điều kiện, dạng số nguyên Python.
```

````solution
```python
import numpy as np


def chi_so_la(x: list[float], nguong: float = 3.5) -> list[int]:
    x = np.asarray(x, dtype=float)
    lech = np.abs(x - np.median(x))
    mad = np.median(lech)
    # Nhân chéo thay cho chia, nên MAD = 0 không cần xử lý riêng
    return np.flatnonzero(0.6745 * lech > nguong * mad).tolist()
```

Viết điều kiện dạng nhân chéo là một mẹo đáng nhớ: khi MAD bằng 0, vế phải bằng 0 và mọi giá trị khác trung vị đều vượt.
````
