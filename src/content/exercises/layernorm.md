---
title: LayerNorm
level: dễ
track: deep-learning
lesson: kien-truc-transformer
minutes: 8
---

Viết `layer_norm(X, gamma, beta, eps)` với `X` có shape bất kỳ `(..., d)`. Chuẩn hóa theo chiều cuối cùng, rồi nhân `gamma` và cộng `beta` (đều shape `(d,)`).

```starter
import numpy as np


def layer_norm(X, gamma, beta, eps: float = 1e-5) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(layer_norm, np.array([[1.0, 3.0]]), np.ones(2), np.zeros(2), 0.0, expected=np.array([[-1.0, 1.0]]))
case(layer_norm, np.array([[1.0, 3.0]]), np.array([2.0, 2.0]), np.array([10.0, 0.0]), 0.0, expected=np.array([[8.0, 2.0]]))
_X = np.random.default_rng(0).normal(4, 9, (2, 5, 16))
case(layer_norm, _X, np.ones(16), np.zeros(16), check=lambda Y: bool(Y.shape == _X.shape and np.allclose(Y.mean(-1), 0, atol=1e-6) and np.allclose(Y.std(-1), 1, atol=1e-3)), label="2 câu, 5 token, 16 chiều", hidden=True)
```

```hint
`axis=-1` và `keepdims=True` để chạy được với mọi số chiều.
```

````solution
```python
import numpy as np


def layer_norm(X, gamma, beta, eps: float = 1e-5) -> np.ndarray:
    mean = X.mean(axis=-1, keepdims=True)
    var = X.var(axis=-1, keepdims=True)
    return gamma * (X - mean) / np.sqrt(var + eps) + beta
```

Mỗi token tự chuẩn hóa bằng chính các chiều của nó, không cần biết các câu khác trong batch. Vì vậy lúc huấn luyện và lúc dự đoán giống hệt nhau.
````
