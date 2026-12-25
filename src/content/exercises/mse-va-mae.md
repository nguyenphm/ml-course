---
title: Hai cách đo sai số
level: dễ
track: ml-tu-dau
lesson: hoi-quy-tuyen-tinh
minutes: 6
---

Viết `mse(y, y_doan)` (trung bình của bình phương sai số) và `mae(y, y_doan)` (trung bình của trị tuyệt đối sai số).

```starter
import numpy as np


def mse(y: np.ndarray, y_doan: np.ndarray) -> float:
    ...


def mae(y: np.ndarray, y_doan: np.ndarray) -> float:
    ...
```

```tests
import numpy as np
case(mse, np.array([3.0, 5.0, 10.0]), np.array([2.0, 5.0, 14.0]), expected=17 / 3)
case(mae, np.array([3.0, 5.0, 10.0]), np.array([2.0, 5.0, 14.0]), expected=5 / 3)
case(mse, np.array([1.0]), np.array([1.0]), expected=0.0)
case(mae, np.array([0.0, 0.0]), np.array([-2.0, 2.0]), expected=2.0, hidden=True)
```

```hint
Phép trừ hai mảng làm trên từng phần tử. Sau đó bình phương (hoặc `np.abs`) rồi `.mean()`.
```

````solution
```python
import numpy as np


def mse(y: np.ndarray, y_doan: np.ndarray) -> float:
    return float(((y - y_doan) ** 2).mean())


def mae(y: np.ndarray, y_doan: np.ndarray) -> float:
    return float(np.abs(y - y_doan).mean())
```

Nếu `y` có shape `(n,)` còn `y_doan` là `(n, 1)`, phép trừ sẽ ra ma trận `(n, n)` và MSE sai mà không có lỗi nào. Hãy kiểm tra shape trước.
````
