---
title: Cắt ảnh thành các mảnh vuông
level: khó
track: numpy
lesson: numpy-va-vectorization
minutes: 18
---

Vision Transformer nhìn ảnh như một câu, mỗi "từ" là một mảnh vuông. Cho ảnh xám `(H, W)` với `H`, `W` chia hết cho `p`, trả về mảng `(H/p · W/p, p, p)`, các mảnh xếp từ trái sang phải rồi từ trên xuống. Không dùng vòng lặp.

```starter
import numpy as np


def cat_manh(anh: np.ndarray, p: int) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(cat_manh, np.arange(16).reshape(4, 4), 2, expected=np.array([[[0, 1], [4, 5]], [[2, 3], [6, 7]], [[8, 9], [12, 13]], [[10, 11], [14, 15]]]))
case(cat_manh, np.arange(6).reshape(2, 3), 1, expected=np.arange(6).reshape(6, 1, 1))
_a = np.arange(6 * 9).reshape(6, 9)
case(cat_manh, _a, 3, expected=np.array([_a[i:i + 3, j:j + 3] for i in (0, 3) for j in (0, 3, 6)]), hidden=True)
```

```hint
`reshape` thành `(H/p, p, W/p, p)`: chiều đầu là mảnh thứ mấy theo chiều dọc, chiều thứ hai là hàng bên trong mảnh.
```

```hint
Đổi chỗ chiều 1 và 2 bằng `transpose(0, 2, 1, 3)` trước khi gộp hai chiều đầu.
```

````solution
```python
import numpy as np


def cat_manh(anh: np.ndarray, p: int) -> np.ndarray:
    H, W = anh.shape
    khoi = anh.reshape(H // p, p, W // p, p)
    return khoi.transpose(0, 2, 1, 3).reshape(-1, p, p)
```

Gọi thẳng `anh.reshape(-1, p, p)` cũng ra đúng shape, nhưng mỗi mảnh lại là một dải pixel nằm ngang nối nhau. Đây là loại lỗi không báo gì, chỉ làm mô hình học kém.
````
