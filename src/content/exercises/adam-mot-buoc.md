---
title: Bộ tối ưu Adam
level: vừa
track: deep-learning
lesson: toi-uu-voi-gradient-descent
minutes: 15
---

Viết class `Adam` với `__init__(self, lr=0.001, b1=0.9, b2=0.999, eps=1e-8)` và `buoc(self, w, g)` trả về tham số mới. Đối tượng phải nhớ $m$, $v$ và số bước $t$ giữa các lần gọi. Dùng hiệu chỉnh bias.

```example
adam = Adam(lr=0.1)
adam.buoc(np.array([1.0, 1.0]), np.array([250.0, -0.0025]))
# → np.array([0.9, 1.1])
```

```starter
import numpy as np


class Adam:
    def __init__(self, lr=0.001, b1=0.9, b2=0.999, eps=1e-8):
        ...

    def buoc(self, w: np.ndarray, g: np.ndarray) -> np.ndarray:
        ...
```

```tests
import numpy as np
def chay(w, cac_g, **k):
    adam = Adam(**k)
    for g in cac_g: w = adam.buoc(w, np.array(g))
    return w
case(chay, np.array([1.0, 1.0]), [[250.0, -0.0025]], expected=np.array([0.999, 1.001]), tol=1e-5, label="bước đầu tiên luôn dài đúng lr")
case(chay, np.array([0.0]), [[1.0], [1.0], [1.0]], kwargs={"lr": 0.1}, expected=np.array([-0.3]), tol=1e-5, label="gradient không đổi")
case(chay, np.array([0.0]), [[1.0], [-1.0]], kwargs={"lr": 0.1}, expected=np.array([-0.0947368]), tol=1e-5, label="gradient đổi dấu")
def _day():
    adam, w = Adam(lr=0.1), np.array([5.0, -3.0])
    for _ in range(500): w = adam.buoc(w, 2 * w * np.array([1.0, 50.0]))
    return w
case(_day, check=lambda w: bool(np.abs(w).max() < 0.05) or f"còn cách đáy: {w}", label="tìm đáy của x² + 50y²", hidden=True)
```

```hint
Tăng `t` trước khi chia: $\hat{m} = m / (1 - \beta_1^t)$ với $t$ bắt đầu từ 1.
```

````solution
```python
import numpy as np


class Adam:
    def __init__(self, lr=0.001, b1=0.9, b2=0.999, eps=1e-8):
        self.lr, self.b1, self.b2, self.eps = lr, b1, b2, eps
        self.m = self.v = 0.0
        self.t = 0

    def buoc(self, w: np.ndarray, g: np.ndarray) -> np.ndarray:
        self.t += 1
        self.m = self.b1 * self.m + (1 - self.b1) * g
        self.v = self.b2 * self.v + (1 - self.b2) * g**2
        m_hat = self.m / (1 - self.b1**self.t)
        v_hat = self.v / (1 - self.b2**self.t)
        return w - self.lr * m_hat / (np.sqrt(v_hat) + self.eps)
```

Test đầu tiên cho thấy điểm đặc biệt của Adam: gradient 250 hay 0,0025 thì bước đi vẫn dài như nhau.
````
