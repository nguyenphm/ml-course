---
title: Đọc một câu bằng RNN
level: vừa
track: deep-learning
lesson: mo-hinh-chuoi-rnn-lstm
minutes: 12
---

Viết `rnn(X, Wxh, Whh, b)`: `X` shape `(T, d)` là một câu, `Wxh`: `(d, h)`, `Whh`: `(h, h)`, `b`: `(h,)`. Trạng thái đầu là vector 0. Trả về mọi trạng thái, shape `(T, h)`:

$$
\mathbf{h}_t = \tanh(\mathbf{x}_t\mathbf{W}_{xh} + \mathbf{h}_{t-1}\mathbf{W}_{hh} + \mathbf{b})
$$

```starter
import numpy as np


def rnn(X, Wxh, Whh, b) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(rnn, np.array([[1.0], [0.0]]), np.array([[1.0]]), np.array([[2.0]]), np.array([0.0]), expected=np.array([[0.761594], [0.909252]]), tol=1e-5)
case(rnn, np.zeros((3, 2)), np.ones((2, 2)), np.eye(2), np.zeros(2), expected=np.zeros((3, 2)))
_r = np.random.default_rng(0); _W, _U, _b = _r.normal(size=(3, 4)), _r.normal(size=(4, 4)), _r.normal(size=4)
_X = _r.normal(size=(6, 3))
case(rnn, _X, _W, _U, _b, check=lambda H: bool(H.shape == (6, 4) and np.allclose(H[1:], np.tanh(_X[1:] @ _W + H[:-1] @ _U + _b))), label="mỗi trạng thái tính đúng từ trạng thái trước", hidden=True)
case(lambda X: bool(np.allclose(rnn(X, _W, _U, _b)[:3], rnn(X[:3], _W, _U, _b))), _X, expected=True, label="từ phía sau không ảnh hưởng tới trạng thái phía trước", hidden=True)
```

```hint
Cần vòng lặp theo thời gian, vì bước sau phải chờ bước trước.
```

````solution
```python
import numpy as np


def rnn(X, Wxh, Whh, b) -> np.ndarray:
    h, H = np.zeros(len(b)), []
    for x in X:
        h = np.tanh(x @ Wxh + h @ Whh + b)
        H.append(h)
    return np.array(H)
```

Vòng lặp này không chạy song song được, và đó là lý do lớn nhất khiến Transformer thay thế RNN.
````
