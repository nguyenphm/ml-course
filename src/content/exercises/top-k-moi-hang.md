---
title: Top k gợi ý cho mỗi người dùng
level: vừa
track: numpy
lesson: numpy-va-vectorization
minutes: 12
---

Ma trận `diem` shape `(người, sản phẩm)`. Trả về chỉ số của `k` sản phẩm điểm cao nhất cho từng người, xếp từ cao xuống thấp, shape `(người, k)`. Không có hai điểm bằng nhau trong một hàng.

```starter
import numpy as np


def top_k(diem: np.ndarray, k: int) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(top_k, np.array([[0.1, 0.9, 0.5], [0.7, 0.2, 0.3]]), 2, expected=np.array([[1, 2], [0, 2]]))
case(top_k, np.array([[5.0, 1.0, 4.0, 2.0]]), 1, expected=np.array([[0]]))
case(top_k, np.array([[3.0, 1.0, 2.0]]), 3, expected=np.array([[0, 2, 1]]))
_s = np.random.default_rng(3).permutation(6000).reshape(20, 300).astype(float)
case(top_k, _s, 10, expected=np.argsort(-_s, axis=1)[:, :10], label="20 người, 300 sản phẩm, k = 10", hidden=True)
```

```hint
`np.argsort` xếp tăng dần. Đổi dấu điểm thì thành giảm dần.
```

````solution
```python
import numpy as np


def top_k(diem: np.ndarray, k: int) -> np.ndarray:
    return np.argsort(-diem, axis=1)[:, :k]
```

Khi có hàng triệu sản phẩm, xếp hết cả hàng là phí. `np.argpartition` chỉ tách `k` phần tử lớn nhất ra trước, rồi xếp riêng nhóm nhỏ đó:

```python
def top_k_nhanh(diem, k):
    ung_vien = np.argpartition(-diem, k - 1, axis=1)[:, :k]
    hang = np.arange(len(diem))[:, None]
    thu_tu = np.argsort(-diem[hang, ung_vien], axis=1)
    return ung_vien[hang, thu_tu]
```
````
