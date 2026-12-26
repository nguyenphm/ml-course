---
title: Tích chập 2D
level: vừa
track: deep-learning
lesson: mang-tich-chap-cnn
minutes: 18
---

Viết `conv2d(anh, kernel, stride, padding)` cho ảnh một kênh `(H, W)` và kernel vuông `(k, k)`. Thêm viền số 0 rộng `padding`, rồi trượt kernel với bước `stride`. Không lật kernel. Được dùng vòng lặp cho vị trí.

```starter
import numpy as np


def conv2d(anh, kernel, stride: int = 1, padding: int = 0) -> np.ndarray:
    ...
```

```tests
import numpy as np
_a = np.arange(16.0).reshape(4, 4)
case(conv2d, _a, np.array([[1.0, 0.0], [0.0, -1.0]]), expected=np.full((3, 3), -5.0))
case(conv2d, _a, np.ones((2, 2)), 2, expected=np.array([[10.0, 18.0], [42.0, 50.0]]))
case(conv2d, np.array([[5.0]]), np.arange(9.0).reshape(3, 3), 1, 1, expected=np.array([[20.0]]), label="ảnh 1 × 1 có thêm viền")
case(conv2d, np.ones((32, 32)), np.ones((5, 5)), 2, 2, check=lambda Y: Y.shape == (16, 16) and Y[8, 8] == 25 and Y[0, 0] == 9, label="32 × 32, kernel 5, stride 2, padding 2", hidden=True)
```

```hint
Kích thước đầu ra: $\lfloor (n + 2p - k) / s \rfloor + 1$. `np.pad(anh, padding)` thêm viền số 0.
```

````solution
```python
import numpy as np


def conv2d(anh, kernel, stride: int = 1, padding: int = 0) -> np.ndarray:
    X, k = np.pad(anh, padding), len(kernel)
    cao = (X.shape[0] - k) // stride + 1
    rong = (X.shape[1] - k) // stride + 1
    Y = np.zeros((cao, rong))
    for i in range(cao):
        for j in range(rong):
            r, c = i * stride, j * stride
            Y[i, j] = (X[r : r + k, c : c + k] * kernel).sum()
    return Y
```

Viền được thêm trước khi tính kích thước, nên công thức trong code không còn $2p$: nó đã nằm sẵn trong `X.shape`. Lỗi hay gặp là lẫn hai loại chỉ số. Ở đầu ra là `i`, còn ở ảnh là `i * stride`.

Không lật kernel là đúng theo cách của PyTorch. Muốn đối chiếu bằng SciPy thì dùng `correlate2d`, vì `convolve2d` có lật.
````
