---
title: Max pooling
level: dễ
track: deep-learning
lesson: mang-tich-chap-cnn
minutes: 8
---

Viết `max_pool(X, k)`: chia ảnh `(H, W)` thành các ô vuông `k × k` không chồng nhau, giữ giá trị lớn nhất của mỗi ô. `H`, `W` chia hết cho `k`. Thử làm không dùng vòng lặp.

```starter
import numpy as np


def max_pool(X: np.ndarray, k: int) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(max_pool, np.array([[1.0, 2.0, 5.0, 0.0], [3.0, 4.0, 1.0, 1.0]]), 2, expected=np.array([[4.0, 5.0]]))
case(max_pool, np.array([[-3.0, -1.0], [-2.0, -4.0]]), 2, expected=np.array([[-1.0]]), label="toàn số âm")
case(max_pool, np.arange(36.0).reshape(6, 6), 3, expected=np.array([[14.0, 17.0], [32.0, 35.0]]), hidden=True)
```

```hint
`X.reshape(H // k, k, W // k, k)` rồi lấy max theo chiều 1 và 3.
```

````solution
```python
import numpy as np


def max_pool(X: np.ndarray, k: int) -> np.ndarray:
    H, W = X.shape
    return X.reshape(H // k, k, W // k, k).max(axis=(1, 3))
```
````
