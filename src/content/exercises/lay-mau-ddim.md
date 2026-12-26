---
title: Phủi nhiễu bằng DDIM
level: vừa
track: deep-learning
lesson: diffusion
minutes: 25
---

Bạn có sẵn một mạng khử nhiễu `mang(x, t)` trả về nhiễu nó đoán, cùng shape với `x`. Viết `ddim(x, mang, a_bar, moc)` để vẽ:

- `x`: nhiễu thuần ban đầu.
- `a_bar`: danh sách $\bar{\alpha}$ của mọi bước, `a_bar[t]` là mức ở bước `t`.
- `moc`: các bước sẽ ghé qua, xếp giảm dần, ví dụ `[4, 2, 0]`.

Ở mỗi mốc `t`: gọi `mang` để lấy $\boldsymbol{\epsilon}$, tính ảnh đoán $\hat{\mathbf{x}}_0 = (\mathbf{x} - \sqrt{1 - \bar{\alpha}_t}\, \boldsymbol{\epsilon}) / \sqrt{\bar{\alpha}_t}$, rồi rắc lại tới mốc kế tiếp $s$: $\mathbf{x} = \sqrt{\bar{\alpha}_s}\, \hat{\mathbf{x}}_0 + \sqrt{1 - \bar{\alpha}_s}\, \boldsymbol{\epsilon}$. Ở mốc cuối cùng thì trả về luôn $\hat{\mathbf{x}}_0$.

```example
a_bar = [0.99, 0.8, 0.5, 0.1, 0.01]
ddim(np.array([1.0, -2.0]), lambda x, t: 0.0 * x, a_bar, [4, 2, 0]).round(4).tolist()
# → [10.0, -20.0]
```

```starter
from collections.abc import Callable

import numpy as np


def ddim(x: np.ndarray, mang: Callable, a_bar: list[float],
         moc: list[int]) -> np.ndarray:
    ...
```

```tests
import numpy as np

_a = [0.99, 0.8, 0.5, 0.1, 0.01]
case(ddim, np.array([1.0, -2.0]), lambda x, t: 0.0 * x, _a, [4, 2, 0], expected=np.array([10.0, -20.0]), tol=1e-6, label="mạng luôn nói không có nhiễu")
case(ddim, np.array([1.0, -2.0]), lambda x, t: 0.5 * x, _a, [4, 2, 0], expected=np.array([3.5795836, -7.1591671]), tol=1e-6, label="mạng đoán nửa x là nhiễu")
case(ddim, np.array([1.0, -2.0]), lambda x, t: 0.5 * x, _a, [3], expected=np.array([1.6622777, -3.3245553]), tol=1e-6, label="chỉ đi một bước")
def _ly_tuong():
    a = np.cumprod(1 - np.linspace(1e-4, 0.02, 1000))
    def mang(x, t):
        return np.sqrt(1 - a[t]) * (x - np.sqrt(a[t]) * 2.0) / (a[t] * 0.25 + 1 - a[t])
    return np.array([0.0, 1.0, -1.0]), mang, a, np.linspace(999, 0, 50).round().astype(int).tolist()
case(ddim, *_ly_tuong(), expected=np.array([1.994004, 2.4659191, 1.5220889]), tol=1e-5, label="mạng lý tưởng cho dữ liệu quanh 2, lệch chuẩn 0,5", hidden=True)
```

```hint
Mỗi vòng cần cả mốc hiện tại lẫn mốc kế tiếp. `for i, t in enumerate(moc)` rồi nhìn `moc[i + 1]`, nhưng nhớ dừng trước khi tràn danh sách.
```

````solution
```python
from collections.abc import Callable

import numpy as np


def ddim(x: np.ndarray, mang: Callable, a_bar: list[float],
         moc: list[int]) -> np.ndarray:
    for i, t in enumerate(moc):
        eps = mang(x, t)
        goc = (x - np.sqrt(1 - a_bar[t]) * eps) / np.sqrt(a_bar[t])
        if i + 1 == len(moc):
            return goc
        a = a_bar[moc[i + 1]]
        x = np.sqrt(a) * goc + np.sqrt(1 - a) * eps
    return x
```

Test ẩn dùng một mạng lý tưởng cho dữ liệu có trung bình 2 và độ lệch chuẩn 0,5. Đưa vào nhiễu 0, 1 và −1 thì ra khoảng 1,99, 2,47 và 1,52. Nói cách khác, 50 bước DDIM vừa biến phân phối chuẩn thành đúng phân phối của dữ liệu, và làm vậy một cách trơn tru: nhiễu gần nhau thì ảnh ra gần nhau.
````
