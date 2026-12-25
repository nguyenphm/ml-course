---
title: Ma trận độ giống nhau
level: vừa
track: numpy
lesson: numpy-va-vectorization
minutes: 10
---

`E` shape `(n, d)` chứa embedding của `n` văn bản. Trả về ma trận `(n, n)` cosine similarity giữa mọi cặp. Vector toàn số 0 không có hướng, nên quy ước cosine của nó với mọi vector là 0.

```starter
import numpy as np


def ma_tran_cosine(E: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(ma_tran_cosine, np.array([[1.0, 0.0], [1.0, 1.0], [0.0, 2.0]]), expected=np.array([[1, 0.707107, 0], [0.707107, 1, 0.707107], [0, 0.707107, 1]]), tol=1e-5)
case(ma_tran_cosine, np.array([[1.0, 2.0], [10.0, 20.0]]), expected=np.ones((2, 2)))
case(ma_tran_cosine, np.array([[0.0, 0.0], [3.0, 4.0]]), expected=np.array([[0.0, 0.0], [0.0, 1.0]]))
```

```hint
Chia mỗi hàng cho độ dài của nó, rồi nhân ma trận với chuyển vị của chính nó.
```

````solution
```python
import numpy as np


def ma_tran_cosine(E: np.ndarray) -> np.ndarray:
    do_dai = np.linalg.norm(E, axis=1, keepdims=True)   # (n, 1)
    U = E / np.where(do_dai == 0, 1.0, do_dai)
    return U @ U.T
```

Cơ sở dữ liệu vector thường lưu sẵn embedding đã chuẩn hóa, nên lúc tìm chỉ còn một phép nhân ma trận.
````
