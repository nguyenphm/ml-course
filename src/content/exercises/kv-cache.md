---
title: Sinh từng token với KV cache
level: khó
track: deep-learning
lesson: llm-va-fine-tuning
minutes: 22
---

Khi sinh token thứ `t`, khóa và giá trị của các token trước không đổi, nên tính lại là phí. Viết class `BoNho` với `them(self, q, k, v)` nhận ba vector `(d,)` của token mới, lưu `k`, `v`, rồi trả về đầu ra attention của token đó trên mọi token đã có (kể cả chính nó).

```example
bo = BoNho()
bo.them(np.array([1.0, 0.0]), np.array([1.0, 0.0]), np.array([3.0, 4.0]))
# → np.array([3.0, 4.0])

# q toàn số 0 nên hai token được chú ý ngang nhau
bo.them(np.array([0.0, 0.0]), np.array([0.0, 1.0]), np.array([5.0, 0.0]))
# → np.array([4.0, 2.0])
```

```starter
import numpy as np


class BoNho:
    def __init__(self):
        ...

    def them(self, q, k, v) -> np.ndarray:
        ...
```

```tests
import numpy as np
def tung_token(Q, K, V):
    bo = BoNho(); return np.array([bo.them(q, k, v) for q, k, v in zip(Q, K, V)])
def ca_cau(Q, K, V):
    S = Q @ K.T / np.sqrt(K.shape[1]); S = np.where(np.tril(np.ones_like(S)) > 0, S, -np.inf)
    A = np.exp(S - S.max(1, keepdims=True)); return A / A.sum(1, keepdims=True) @ V
case(tung_token, np.array([[1.0, 0.0]]), np.array([[1.0, 0.0]]), np.array([[3.0, 4.0]]), expected=np.array([[3.0, 4.0]]), label="token đầu chỉ thấy chính nó")
_r = np.random.default_rng(0); _Q, _K, _V = _r.normal(size=(3, 10, 8))
case(tung_token, _Q, _K, _V, expected=ca_cau(_Q, _K, _V), label="10 token: giống hệt attention có causal mask")
def _hai_bo_nho():
    a, b = BoNho(), BoNho(); a.them(_Q[0], _K[0], _V[0]); return b.them(_Q[1], _K[1], _V[1])
case(_hai_bo_nho, expected=_V[1], label="hai cuộc trò chuyện không dùng chung bộ nhớ", hidden=True)
```

```hint
Giữ hai list `self.K`, `self.V` tạo trong `__init__`. Đặt `K = []` ở thân class thì mọi đối tượng dùng chung một list.
```

````solution
```python
import numpy as np


class BoNho:
    def __init__(self):
        self.K, self.V = [], []

    def them(self, q, k, v) -> np.ndarray:
        self.K.append(k)
        self.V.append(v)
        s = np.array(self.K) @ q / np.sqrt(len(q))      # (t,)
        a = np.exp(s - s.max())
        return a / a.sum() @ np.array(self.V)
```

Có cache, token thứ `t` chỉ tốn `t` phép so thay vì `t²`. Đổi lại là bộ nhớ tăng dần theo độ dài cuộc trò chuyện.
````
