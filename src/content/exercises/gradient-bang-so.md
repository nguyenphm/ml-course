---
title: Kiểm tra gradient
level: vừa
track: toan-ung-dung
lesson: dao-ham-gradient-chain-rule
minutes: 12
---

Viết `gradient_so(f, w)` với `f` nhận một vector và trả về một số. Kết quả là vector cùng shape với `w`: thành phần thứ `i` là đạo hàm riêng theo `w[i]`. Dùng sai phân trung tâm với `h = 1e-5`. Không được làm thay đổi `w`.

```starter
import numpy as np


def gradient_so(f, w: np.ndarray, h: float = 1e-5) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(gradient_so, lambda w: w[0] ** 2 + 3 * w[1], np.array([2.0, 5.0]), expected=np.array([4.0, 3.0]), tol=1e-4, label="w0² + 3·w1 tại (2, 5)")
case(gradient_so, lambda w: w[0] * w[1] * w[2], np.array([1.0, 2.0, 3.0]), expected=np.array([6.0, 3.0, 2.0]), tol=1e-4, label="w0·w1·w2 tại (1, 2, 3)")
def _giu_nguyen(w):
    goc = w.copy(); gradient_so(lambda v: (v**2).sum(), w); return bool((w == goc).all())
case(_giu_nguyen, np.array([1.0, 2.0]), expected=True, label="w không bị thay đổi", hidden=True)
```

```hint
Với mỗi `i`, tạo vector `e` toàn 0, chỉ có `e[i] = h`, rồi tính `f(w + e)` và `f(w - e)`.
```

````solution
```python
import numpy as np


def gradient_so(f, w: np.ndarray, h: float = 1e-5) -> np.ndarray:
    g = np.zeros_like(w, dtype=float)
    for i in range(len(w)):
        e = np.zeros_like(g)
        e[i] = h
        g[i] = (f(w + e) - f(w - e)) / (2 * h)
    return g
```

Mỗi tham số phải gọi `f` hai lần, nên chỉ dùng để kiểm tra. Backpropagation tính được hết mọi đạo hàm chỉ với một lần đi xuôi và một lần đi ngược.
````
