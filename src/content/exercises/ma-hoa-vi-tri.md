---
title: Mã hóa vị trí sin–cos
level: vừa
track: deep-learning
lesson: kien-truc-transformer
minutes: 12
---

Viết `vi_tri(T, d)` với `d` chẵn, trả về ma trận `(T, d)`: cột chẵn $2i$ là $\sin(pos / 10000^{2i/d})$, cột lẻ $2i + 1$ là $\cos(pos / 10000^{2i/d})$.

```starter
import numpy as np


def vi_tri(T: int, d: int) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(vi_tri, 2, 4, expected=np.array([[0, 1, 0, 1], [0.841471, 0.540302, 0.01, 0.99995]]), tol=1e-4)
case(vi_tri, 1, 6, expected=np.array([[0, 1, 0, 1, 0, 1]]))
case(vi_tri, 50, 32, check=lambda P: bool(P.shape == (50, 32) and np.allclose((P**2).sum(1), 16)), label="mọi vị trí có cùng độ dài", hidden=True)
```

```hint
Góc là một ma trận `(T, d/2)`: `np.arange(T)[:, None] / 10000 ** (np.arange(0, d, 2) / d)`.
```

````solution
```python
import numpy as np


def vi_tri(T: int, d: int) -> np.ndarray:
    tan_so = 10000.0 ** (-np.arange(0, d, 2) / d)     # (d/2,)
    goc = np.arange(T)[:, None] * tan_so              # (T, d/2)
    P = np.empty((T, d))
    P[:, 0::2], P[:, 1::2] = np.sin(goc), np.cos(goc)
    return P
```

Mỗi cặp cột là sin và cos của cùng một góc, nên bình phương rồi cộng lại luôn được 1. Mỗi hàng có $d/2$ cặp, vì vậy vị trí nào cũng có độ dài $\sqrt{d/2}$, và không vị trí nào lấn át vị trí nào.

Lỗi hay gặp là dùng `np.arange(d)` trong số mũ. Số mũ phải chạy 0, 2, 4, … và dùng chung cho cả cặp, nếu không sin và cos của một cặp quay với hai tốc độ khác nhau.
````
