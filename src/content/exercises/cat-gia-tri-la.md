---
title: Chặn giá trị quá lớn
level: dễ
track: numpy
lesson: numpy-va-vectorization
minutes: 8
---

Một người dùng gõ tuổi là 999. Viết `chan(X, thap, cao)`: với mỗi cột, tính phân vị thứ `thap` và thứ `cao` (đơn vị phần trăm), rồi ép mọi giá trị nằm ngoài về đúng hai mốc đó.

```starter
import numpy as np


def chan(X: np.ndarray, thap: float, cao: float) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(chan, np.array([[1.0], [2.0], [3.0], [4.0], [999.0]]), 0, 75, expected=np.array([[1.0], [2.0], [3.0], [4.0], [4.0]]))
case(chan, np.array([[0.0, 0.0], [10.0, 100.0], [20.0, 200.0]]), 25, 75, expected=np.array([[5.0, 50.0], [10.0, 100.0], [15.0, 150.0]]))
case(chan, np.arange(12.0).reshape(4, 3), 0, 100, expected=np.arange(12.0).reshape(4, 3))
```

```hint
`np.percentile(X, thap, axis=0)` và `np.clip` đều hiểu broadcasting.
```

````solution
```python
import numpy as np


def chan(X: np.ndarray, thap: float, cao: float) -> np.ndarray:
    duoi, tren = np.percentile(X, [thap, cao], axis=0)
    return np.clip(X, duoi, tren)
```

Kỹ thuật này gọi là winsorize. Hai mốc phải tính từ tập train rồi dùng lại cho tập test.
````
