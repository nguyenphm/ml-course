---
title: Ma trận nhầm lẫn
level: vừa
track: numpy
lesson: numpy-va-vectorization
minutes: 12
---

Cho nhãn thật và nhãn đoán (số nguyên từ 0 tới `k - 1`). Trả về ma trận `(k, k)`, ô `(i, j)` là số mẫu thật thuộc lớp `i` mà bị đoán là `j`. Không dùng vòng lặp Python.

```starter
import numpy as np


def ma_tran_nham_lan(that: np.ndarray, doan: np.ndarray,
                     k: int) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(ma_tran_nham_lan, np.array([0, 0, 1, 1, 1]), np.array([0, 1, 1, 1, 0]), 2, expected=np.array([[1, 1], [1, 2]]))
case(ma_tran_nham_lan, np.array([2, 2]), np.array([0, 0]), 3, expected=np.array([[0, 0, 0], [0, 0, 0], [2, 0, 0]]))
_r = np.random.default_rng(0); _t, _p = _r.integers(0, 4, 300), _r.integers(0, 4, 300)
case(ma_tran_nham_lan, _t, _p, 4, expected=np.array([[int(((_t == i) & (_p == j)).sum()) for j in range(4)] for i in range(4)]), label="300 mẫu, 4 lớp", hidden=True)
```

```hint
Viết `M[that, doan] += 1` nhìn đúng nhưng sai: khi một cặp chỉ số lặp lại, NumPy chỉ cộng một lần.
```

```hint
Đổi mỗi cặp thành một số duy nhất `that * k + doan`, rồi đếm bằng `np.bincount(..., minlength=k * k)`.
```

````solution
```python
import numpy as np


def ma_tran_nham_lan(that: np.ndarray, doan: np.ndarray,
                     k: int) -> np.ndarray:
    ma = that * k + doan                        # mỗi ô một mã riêng
    return np.bincount(ma, minlength=k * k).reshape(k, k)
```

Cách khác: `np.add.at(M, (that, doan), 1)`, cộng đủ cả những chỉ số bị lặp.
````
