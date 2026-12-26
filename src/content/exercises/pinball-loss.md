---
title: Pinball loss
level: dễ
track: ml-tu-dau
lesson: hoi-quy-mo-rong
minutes: 8
---

Bạn cần đoán mốc thời gian mà 90% đơn hàng không vượt quá. Hàm mất mát cho việc này phạt đoán thiếu và đoán thừa với hai mức khác nhau:

$$
\rho_\tau(y, \hat{y}) = \begin{cases} \tau\,(y - \hat{y}) & y \ge \hat{y} \\ (1 - \tau)\,(\hat{y} - y) & y < \hat{y} \end{cases}
$$

Viết `pinball(y, y_hat, tau)` trả về trung bình của $\rho_\tau$ trên mọi mẫu. Không dùng vòng lặp.

```example
pinball(np.array([10.0, 20.0]), np.array([12.0, 15.0]), 0.9)
# → 2.35
```

```starter
import numpy as np


def pinball(y: np.ndarray, y_hat: np.ndarray, tau: float) -> float:
    ...
```

```tests
import numpy as np
case(pinball, np.array([10.0, 20.0]), np.array([12.0, 15.0]), 0.9, expected=2.35)
case(pinball, np.array([1.0, 2.0, 3.0]), np.array([2.0, 2.0, 2.0]), 0.5, expected=1 / 3, label="tau = 0,5 là một nửa MAE")
case(pinball, np.array([5.0]), np.array([5.0]), 0.1, expected=0.0, label="đoán đúng")
case(pinball, np.array([0.0, 0.0, 9.0]), np.array([3.0, 3.0, 3.0]), 0.2, expected=2.0, hidden=True)
```

```hint
Với `r = y - y_hat`, cả hai nhánh gộp thành `max(tau * r, (tau - 1) * r)`.
```

````solution
```python
import numpy as np


def pinball(y: np.ndarray, y_hat: np.ndarray, tau: float) -> float:
    r = y - y_hat
    return float(np.maximum(tau * r, (tau - 1) * r).mean())
```

Khi `r` dương thì nhánh đầu lớn hơn, khi `r` âm thì nhánh sau lớn hơn, nên `np.maximum` tự chọn đúng nhánh.
````
