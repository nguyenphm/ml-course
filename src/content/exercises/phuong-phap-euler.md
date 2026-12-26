---
title: Đi từng bước theo độ dốc
level: dễ
track: toan-ung-dung
lesson: giai-tich-2
minutes: 10
---

Biết $y' = f(t, y)$ và $y(0) = y_0$. Viết `euler(f, y0, h, n)` đi `n` bước, mỗi bước dài `h`, và trả về mảng NumPy gồm `n + 1` giá trị, kể cả $y_0$.

```example
euler(lambda t, y: y, 1.0, 0.5, 2)
# → np.array([1.0, 1.5, 2.25])
```

```starter
import numpy as np


def euler(f, y0: float, h: float, n: int) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(euler, lambda t, y: y, 1.0, 0.5, 2, expected=np.array([1.0, 1.5, 2.25]), tol=1e-9)
case(euler, lambda t, y: 2 * t, 0.0, 0.1, 3, expected=np.array([0.0, 0.0, 0.02, 0.06]), tol=1e-9, label="độ dốc phụ thuộc thời gian")
case(euler, lambda t, y: -10 * y, 1.0, 0.25, 3, expected=np.array([1.0, -1.5, 2.25, -3.375]), tol=1e-9, label="bước quá dài thì nổ")
case(euler, lambda t, y: y, 5.0, 0.1, 0, expected=np.array([5.0]), tol=1e-9, label="không đi bước nào")
case(lambda: euler(lambda t, T: -0.0486 * (T - 25), 90.0, 0.01, 1000)[-1], expected=64.976, tol=2e-2, label="cà phê sau 10 phút", hidden=True)
```

```hint
Độ dốc ở bước thứ `i` là `f(i * h, y[i])`.
```

````solution
```python
import numpy as np


def euler(f, y0: float, h: float, n: int) -> np.ndarray:
    y = np.empty(n + 1)
    y[0] = y0
    for i in range(n):
        y[i + 1] = y[i] + h * f(i * h, y[i])
    return y
```

Test thứ ba là learning rate quá lớn dưới một cái tên khác. Đổi $f$ thành $-\nabla\mathcal{L}$ thì hàm này chính là gradient descent.
````
