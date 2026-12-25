---
title: Đường thẳng khớp nhất
level: dễ
track: ml-tu-dau
lesson: hoi-quy-tuyen-tinh
minutes: 12
---

Viết `khop(x, y)` trả về `(w, b)` của đường thẳng $\hat{y} = wx + b$ có MSE nhỏ nhất. Không dùng `np.polyfit` hay `np.linalg`.

```starter
import numpy as np


def khop(x: np.ndarray, y: np.ndarray) -> tuple[float, float]:
    ...
```

```tests
import numpy as np
case(khop, np.array([0.0, 1.0, 2.0]), np.array([1.0, 3.0, 4.0]), expected=(1.5, 7 / 6))
case(khop, np.array([1.0, 2.0, 3.0]), np.array([5.0, 7.0, 9.0]), expected=(2.0, 3.0))
_x = np.random.default_rng(0).uniform(20, 100, 80); _y = 0.12 * _x + 1.5 + np.random.default_rng(1).normal(0, 1, 80)
case(khop, _x, _y, expected=tuple(np.polyfit(_x, _y, 1)), label="80 căn nhà", hidden=True)
```

```hint
$w = \dfrac{\sum (x_i - \bar{x})(y_i - \bar{y})}{\sum (x_i - \bar{x})^2}$, rồi $b = \bar{y} - w\bar{x}$.
```

````solution
```python
import numpy as np


def khop(x: np.ndarray, y: np.ndarray) -> tuple[float, float]:
    dx = x - x.mean()
    w = (dx * (y - y.mean())).sum() / (dx**2).sum()
    return float(w), float(y.mean() - w * x.mean())
```

Đường thẳng tốt nhất luôn đi qua điểm trung bình $(\bar{x}, \bar{y})$.
````
