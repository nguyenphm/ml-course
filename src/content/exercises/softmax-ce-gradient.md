---
title: Loss và gradient của lớp cuối
level: vừa
track: deep-learning
lesson: mang-neural-va-backpropagation
minutes: 15
---

Viết `softmax_ce(Z, y)` với `Z` là logit `(n, k)`, `y` là nhãn nguyên `(n,)`. Trả về `(loss, dZ)`: loss trung bình và gradient theo `Z`, cùng shape với `Z`. Phải chạy đúng với logit lớn cỡ 1000.

```starter
import numpy as np


def softmax_ce(Z: np.ndarray, y: np.ndarray) -> tuple:
    ...
```

```tests
import numpy as np
case(softmax_ce, np.array([[2.0, 1.0, 0.0]]), np.array([1]), expected=(1.407606, np.array([[0.665241, -0.755272, 0.090031]])), tol=1e-5)
case(softmax_ce, np.zeros((4, 10)), np.array([0, 1, 2, 3]), check=lambda k: bool(np.isclose(k[0], np.log(10)) and np.allclose(k[1].sum(1), 0)), label="mô hình chưa học gì: loss = log 10")
case(softmax_ce, np.array([[1000.0, 0.0], [0.0, 1000.0]]), np.array([0, 0]), expected=(500.0, np.array([[0.0, 0.0], [-0.5, 0.5]])), label="logit rất lớn")
_r = np.random.default_rng(0); _Z = _r.normal(size=(6, 4)); _y = _r.integers(0, 4, 6)
def _so(k):
    g = np.zeros_like(_Z)
    for i in np.ndindex(_Z.shape):
        e = np.zeros_like(_Z); e[i] = 1e-5
        g[i] = (softmax_ce(_Z + e, _y)[0] - softmax_ce(_Z - e, _y)[0]) / 2e-5
    return bool(np.allclose(g, k[1], atol=1e-6)) or "gradient chưa khớp với cách tính bằng số"
case(softmax_ce, _Z, _y, check=_so, label="so gradient với cách tính bằng số", hidden=True)
```

```hint
Gradient là `(P - one_hot) / n`. Lấy `P` rồi trừ 1 ở đúng cột của nhãn.
```

````solution
```python
import numpy as np


def softmax_ce(Z: np.ndarray, y: np.ndarray) -> tuple:
    n = len(Z)
    M = Z - Z.max(axis=1, keepdims=True)
    log_p = M - np.log(np.exp(M).sum(axis=1, keepdims=True))
    loss = -log_p[np.arange(n), y].mean()
    G = np.exp(log_p)
    G[np.arange(n), y] -= 1
    return float(loss), G / n
```

Trừ số lớn nhất của mỗi hàng không làm đổi softmax, nhưng giữ cho `exp` không bị tràn. Loss được tính thẳng từ `log_p`. Nếu tính xác suất trước rồi mới lấy log thì logit 1000 sẽ cho `log(0)`.

Gradient gọn tới bất ngờ: dự đoán trừ sự thật, chia cho `n`. Quên chia cho `n` thì code vẫn chạy, chỉ là bước đi dài gấp `n` lần. Mỗi hàng của gradient luôn cộng lại bằng 0, một phép thử nhanh rất tiện.
````
