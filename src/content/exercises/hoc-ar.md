---
title: Học hệ số AR(p)
level: vừa
track: ml-tu-dau
lesson: arima-va-du-bao-bang-ml
minutes: 20
---

Viết `hoc_ar(y, p)` ước lượng mô hình tự hồi quy bằng bình phương tối thiểu:

$$
y_t = c + \phi_1 y_{t-1} + \phi_2 y_{t-2} + \dots + \phi_p y_{t-p} + \varepsilon_t
$$

Trả về mảng `(p + 1,)` theo thứ tự $(c, \phi_1, \dots, \phi_p)$. Dùng mọi thời điểm $t$ có đủ $p$ giá trị trước nó.

```example
hoc_ar(np.array([1.0, 3.0, 7.0, 15.0, 31.0]), 1)
# → [1, 2]
```

Chuỗi trên tuân theo đúng luật $y_t = 1 + 2 y_{t-1}$.

```starter
import numpy as np


def hoc_ar(y: np.ndarray, p: int) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(hoc_ar, np.array([1.0, 3.0, 7.0, 15.0, 31.0]), 1, expected=np.array([1.0, 2.0]), tol=1e-6)
F = [1.0, 1.0]
for _ in range(12):
    F.append(F[-1] + F[-2])
case(hoc_ar, np.array(F), 2, expected=np.array([0.0, 1.0, 1.0]), tol=1e-6, label="dãy Fibonacci: phi1 = phi2 = 1")
G = [2.0, -1.0, 3.0]
for _ in range(30):
    G.append(1.0 + 0.5 * G[-1] - 0.3 * G[-3])
case(hoc_ar, np.array(G), 3, expected=np.array([1.0, 0.5, 0.0, -0.3]), tol=1e-6, label="hệ số thứ hai bằng 0")
rng = np.random.default_rng(3)
N = [0.0]
for e in rng.normal(size=5000):
    N.append(0.6 * N[-1] + e)
case(hoc_ar, np.array(N), 1, check=lambda w: abs(w[1] - 0.6) < 0.03 and abs(w[0]) < 0.05, label="chuỗi có nhiễu, phi khoảng 0,6", hidden=True)
```

```hint
Cột ứng với độ trễ `k` là `y[p - k : len(y) - k]`, dài đúng `len(y) - p`.
```

```hint
Ghép cột toàn số 1 với `p` cột trễ bằng `np.column_stack`, rồi `np.linalg.lstsq(X, y[p:], rcond=None)[0]`.
```

````solution
```python
import numpy as np


def hoc_ar(y: np.ndarray, p: int) -> np.ndarray:
    tre = [y[p - k : len(y) - k] for k in range(1, p + 1)]
    X = np.column_stack([np.ones(len(y) - p), *tre])
    return np.linalg.lstsq(X, y[p:], rcond=None)[0]
```

Cả mô hình chỉ là hồi quy tuyến tính trên một cái bảng dựng từ chính chuỗi đó.
````
