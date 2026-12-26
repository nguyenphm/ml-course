---
title: Ngó bốn chỗ trước khi bước
level: vừa
track: toan-ung-dung
lesson: giai-tich-2
minutes: 20
---

Euler chỉ nhìn độ dốc ở đầu bước. Runge–Kutta bậc bốn nhìn bốn chỗ:

$$
\begin{aligned}
k_1 &= f(t, \mathbf{y}) \\
k_2 &= f(t + h/2,\; \mathbf{y} + h\,k_1/2) \\
k_3 &= f(t + h/2,\; \mathbf{y} + h\,k_2/2) \\
k_4 &= f(t + h,\; \mathbf{y} + h\,k_3)
\end{aligned}
$$

rồi đi một bước theo trung bình có trọng số: $\mathbf{y} \leftarrow \mathbf{y} + \frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)$.

Viết `rk4(f, y0, h, n)` trả về $\mathbf{y}$ sau `n` bước, xuất phát từ $t = 0$. `y0` là một mảng NumPy, vì nhiều bài toán có vài đại lượng cùng thay đổi, chẳng hạn vị trí và vận tốc.

```example
rk4(lambda t, y: y, np.array([1.0]), 0.5, 2).round(4)
# → np.array([2.7173])
```

```starter
import numpy as np


def rk4(f, y0: np.ndarray, h: float, n: int) -> np.ndarray:
    ...
```

```tests
import numpy as np
_goc = np.array([1.0, 0.0])
case(lambda: rk4(lambda t, y: y, np.array([1.0]), 0.1, 10), expected=np.array([np.e]), tol=1e-5, label="y' = y tới t = 1")
case(lambda: rk4(lambda t, y: np.array([3 * t**2]), np.array([0.0]), 0.5, 4), expected=np.array([8.0]), tol=1e-9, label="độ dốc phụ thuộc thời gian")
case(lambda: rk4(lambda t, y: np.array([y[1], -y[0]]), np.array([1.0, 0.0]), 0.1, 31), expected=np.array([np.cos(3.1), -np.sin(3.1)]), tol=1e-4, label="lò xo: vị trí và vận tốc")
case(lambda: (rk4(lambda t, y: np.array([y[1], -y[0]]), _goc, 0.1, 5), _goc.tolist())[1], expected=[1.0, 0.0], label="không được sửa y0")
case(lambda: rk4(lambda t, y: y * (1 - y), np.array([0.01]), 0.1, 46), expected=np.array([0.5012196]), tol=1e-4, label="tin đồn lan", hidden=True)
```

```hint
Mỗi bước tính bốn độ dốc theo đúng thứ tự, vì cái sau cần cái trước.
```

```hint
Viết `y = y + ...` thay vì `y += ...` để không sửa mảng của người gọi.
```

````solution
```python
import numpy as np


def rk4(f, y0: np.ndarray, h: float, n: int) -> np.ndarray:
    y = np.asarray(y0, dtype=float)
    for i in range(n):
        t = i * h
        k1 = f(t, y)
        k2 = f(t + h / 2, y + h / 2 * k1)
        k3 = f(t + h / 2, y + h / 2 * k2)
        k4 = f(t + h, y + h * k3)
        y = y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
    return y
```

Mỗi bước tốn gấp 4 lần Euler, nhưng bước ngắn đi một nửa thì sai số giảm khoảng 16 lần. Các bộ lấy mẫu nhanh của diffusion cũng dùng đúng mẹo này: nhìn thêm vài chỗ trong mỗi bước để cần ít bước hơn.
````
