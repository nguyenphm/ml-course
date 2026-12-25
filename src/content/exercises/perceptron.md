---
title: Perceptron, nơ-ron đầu tiên
level: dễ
track: deep-learning
lesson: mang-neural-va-backpropagation
minutes: 12
---

Perceptron (1958) là tổ tiên của mạng nơ-ron. Nhãn là $-1$ hoặc $+1$. Duyệt lần lượt từng mẫu, nếu $y_i(\mathbf{w}^\top\mathbf{x}_i + b) \le 0$ (đoán sai) thì cập nhật $\mathbf{w} \leftarrow \mathbf{w} + y_i\mathbf{x}_i$ và $b \leftarrow b + y_i$.

Viết `perceptron(X, y, so_vong)`, bắt đầu từ 0, dừng sớm nếu cả một vòng không sai mẫu nào. Trả về `(w, b)`.

```starter
import numpy as np


def perceptron(X: np.ndarray, y: np.ndarray, so_vong: int = 100) -> tuple:
    ...
```

```tests
import numpy as np
_AND = np.array([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]])
def _dung_het(X, y):
    w, b = perceptron(X, y); return bool((np.sign(X @ w + b) == y).all())
case(perceptron, np.array([[2.0, 1.0]]), np.array([1.0]), 1, expected=(np.array([2.0, 1.0]), 1.0))
case(_dung_het, _AND, np.array([-1.0, -1.0, -1.0, 1.0]), expected=True, label="học được cổng AND")
case(_dung_het, _AND, np.array([-1.0, 1.0, 1.0, 1.0]), expected=True, label="học được cổng OR")
case(_dung_het, _AND, np.array([-1.0, 1.0, 1.0, -1.0]), expected=False, label="không bao giờ học được XOR", hidden=True)
```

```hint
Duyệt bằng `for x, t in zip(X, y)`, đếm số lần sai trong vòng.
```

````solution
```python
import numpy as np


def perceptron(X: np.ndarray, y: np.ndarray, so_vong: int = 100) -> tuple:
    w, b = np.zeros(X.shape[1]), 0.0
    for _ in range(so_vong):
        sai = 0
        for x, t in zip(X, y):
            if t * (w @ x + b) <= 0:
                w, b, sai = w + t * x, b + t, sai + 1
        if sai == 0:
            break
    return w, b
```

XOR không tách được bằng một đường thẳng nên perceptron chạy mãi không xong. Phải thêm lớp ẩn, và đó là lúc mạng nơ-ron nhiều lớp ra đời.
````
