---
title: Lượt đi xuôi của mạng nhiều lớp
level: dễ
track: deep-learning
lesson: mang-neural-va-backpropagation
minutes: 10
---

`lop` là list các cặp `(W, b)` với `W` shape `(d_vào, d_ra)`. Viết `di_xuoi(X, lop)`: mỗi lớp tính `X @ W + b`, sau mọi lớp **trừ lớp cuối** thì áp dụng ReLU.

```example
lop_1 = (np.array([[1.0, 0.0], [-1.0, 2.0]]), np.array([0.0, 1.0]))
lop_2 = (np.array([[1.0], [-1.0]]), np.array([0.5]))
X = np.array([[1.0, 2.0]])
di_xuoi(X, [lop_1])     # đây cũng là lớp cuối nên không có ReLU
# → np.array([[-1.0, 5.0]])

di_xuoi(X, [lop_1, lop_2])
# → np.array([[-4.5]])
```

```starter
import numpy as np


def di_xuoi(X: np.ndarray, lop: list) -> np.ndarray:
    ...
```

```tests
import numpy as np
_l1 = (np.array([[1.0, 0.0], [-1.0, 2.0]]), np.array([0.0, 1.0])); _l2 = (np.array([[1.0], [-1.0]]), np.array([0.5]))
case(di_xuoi, np.array([[1.0, 2.0]]), [_l1], expected=np.array([[-1.0, 5.0]]), label="một lớp: không có ReLU")
case(di_xuoi, np.array([[1.0, 2.0]]), [_l1, _l2], expected=np.array([[-4.5]]), label="hai lớp")
case(di_xuoi, np.array([[1.0, 2.0], [0.0, 0.0]]), [_l1, _l2], expected=np.array([[-4.5], [-0.5]]), label="hai mẫu cùng lúc", hidden=True)
```

```hint
`enumerate(lop)` cho biết đang ở lớp thứ mấy, hoặc xử lý `lop[:-1]` và `lop[-1]` riêng.
```

````solution
```python
import numpy as np


def di_xuoi(X: np.ndarray, lop: list) -> np.ndarray:
    for W, b in lop[:-1]:
        X = np.maximum(0, X @ W + b)
    W, b = lop[-1]
    return X @ W + b
```

Lớp cuối không có ReLU vì logit phải nhận được cả giá trị âm.
````
