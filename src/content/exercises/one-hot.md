---
title: Đổi nhãn thành one-hot
level: dễ
track: numpy
lesson: numpy-va-vectorization
minutes: 8
---

Nhãn là các số nguyên từ 0 tới `k - 1`. Viết `one_hot(nhan, k)` trả về ma trận `(n, k)`, mỗi hàng có đúng một số 1 ở cột của nhãn.

`one_hot(np.array([2, 0]), 3)` cho ra `[[0, 0, 1], [1, 0, 0]]`.

```starter
import numpy as np


def one_hot(nhan: np.ndarray, k: int) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(one_hot, np.array([2, 0]), 3, expected=np.array([[0, 0, 1], [1, 0, 0]]))
case(one_hot, np.array([1, 1, 0]), 2, expected=np.array([[0, 1], [0, 1], [1, 0]]))
case(one_hot, np.array([0]), 4, expected=np.array([[1, 0, 0, 0]]))
case(one_hot, np.arange(50) % 7, 7, check=lambda M: bool(M.shape == (50, 7) and (M.sum(1) == 1).all() and (M.argmax(1) == np.arange(50) % 7).all()), hidden=True)
```

```hint
Tạo ma trận toàn 0, rồi gán 1 bằng hai mảng chỉ số cùng lúc: `M[np.arange(n), nhan] = 1`.
```

````solution
```python
import numpy as np


def one_hot(nhan: np.ndarray, k: int) -> np.ndarray:
    M = np.zeros((len(nhan), k))
    M[np.arange(len(nhan)), nhan] = 1           # hàng i, cột nhan[i]
    return M
```

Cách ngắn hơn: `np.eye(k)[nhan]`, lấy các hàng của ma trận đơn vị theo nhãn.
````
