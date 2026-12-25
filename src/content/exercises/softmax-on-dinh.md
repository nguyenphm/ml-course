---
title: Softmax không tràn số
level: vừa
track: numpy
lesson: numpy-va-vectorization
minutes: 12
---

Viết `softmax(Z)` nhận `(n, k)` và trả về xác suất theo từng hàng. Hàm phải chạy đúng cả khi có giá trị như 1000, lúc mà `np.exp(1000)` ra vô cực.

```starter
import numpy as np


def softmax(Z: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(softmax, np.array([[2.0, 1.0, 0.0]]), expected=np.array([[0.665241, 0.244728, 0.090031]]), tol=1e-5)
case(softmax, np.array([[0.0, 0.0], [1.0, 3.0]]), expected=np.array([[0.5, 0.5], [0.119203, 0.880797]]), tol=1e-5)
case(softmax, np.array([[1000.0, 1000.0], [-1000.0, 0.0]]), expected=np.array([[0.5, 0.5], [0.0, 1.0]]))
case(softmax, np.random.default_rng(0).normal(0, 300, (20, 9)), check=lambda P: bool(np.isfinite(P).all() and np.allclose(P.sum(1), 1)), hidden=True)
```

```hint
Trừ cùng một số khỏi cả hàng thì softmax không đổi. Trừ số nào để lũy thừa lớn nhất là $e^0 = 1$?
```

```hint
`Z.max(axis=1, keepdims=True)` giữ shape `(n, 1)` nên trừ được cho từng hàng.
```

````solution
```python
import numpy as np


def softmax(Z: np.ndarray) -> np.ndarray:
    e = np.exp(Z - Z.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)
```

Quên `keepdims=True` thì phép chia bị broadcast theo cột. Với ma trận vuông sẽ không có lỗi nào hiện ra, chỉ có xác suất sai.
````
