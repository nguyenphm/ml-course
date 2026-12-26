---
title: Ảnh đối kháng cho mô hình tuyến tính
level: vừa
track: deep-learning
lesson: ai-co-trach-nhiem
minutes: 20
---

Mô hình hồi quy logistic nói $P(y = 1) = \sigma(\mathbf{w}^\top \mathbf{x} + b)$. Viết `pha(w, b, x, y, eps)` tạo ra ảnh bị phá từ ảnh `x` có nhãn thật `y` (0 hoặc 1):

- Tính gradient của cross-entropy theo **đầu vào**: $(p - y)\,\mathbf{w}$.
- Nhích mỗi điểm ảnh `eps` theo dấu của gradient, rồi kẹp về đoạn từ 0 tới 1.
- Trả về bộ `(x_moi, p_moi)`: ảnh mới và xác suất lớp 1 của nó.

```example
pha(np.array([2.0, -1.0, 0.0]), 0.0, np.array([0.5, 0.5, 0.5]), 1, 0.1)[0].round(2).tolist()
# → [0.4, 0.6, 0.5]
```

```starter
import numpy as np


def pha(w: np.ndarray, b: float, x: np.ndarray, y: int,
        eps: float) -> tuple[np.ndarray, float]:
    ...
```

```tests
import numpy as np

_w, _x = np.array([2.0, -1.0, 0.0]), np.array([0.5, 0.5, 0.5])
case(lambda: pha(_w, 0.0, _x, 1, 0.1)[0], expected=np.array([0.4, 0.6, 0.5]), tol=1e-9, label="nhãn 1 thì đẩy điểm số xuống")
case(lambda: pha(_w, 0.0, _x, 0, 0.1)[0], expected=np.array([0.6, 0.4, 0.5]), tol=1e-9, label="nhãn 0 thì đẩy điểm số lên")
case(lambda: pha(_w, 0.0, _x, 1, 0.1)[1], expected=float(1 / (1 + np.exp(-0.2))), tol=1e-9, label="xác suất của ảnh mới")
case(lambda: pha(_w, 0.0, np.array([0.02, 0.97, 1.0]), 1, 0.1)[0], expected=np.array([0.0, 1.0, 1.0]), tol=1e-9, label="không được ra ngoài đoạn từ 0 tới 1")
case(lambda: pha(_w, 0.0, _x, 1, 0.0)[0], expected=_x, tol=1e-12, label="eps = 0", hidden=True)
_r = np.random.default_rng(0)
_wt, _xt = _r.normal(0, 0.1, 1000), np.full(1000, 0.5)
case(lambda: bool(pha(_wt, 3.0 - float(_wt @ _xt), _xt, 1, 0.05)[1] < 0.5), expected=True, label="1.000 điểm ảnh, mỗi điểm đổi 0,05 là đủ lật kết quả", hidden=True)
case(lambda: bool(np.array_equal(_xt, np.full(1000, 0.5))), expected=True, label="không sửa ảnh gốc", hidden=True)
```

```hint
Dấu của gradient là `np.sign((p - y) * w)`. Trọng số bằng 0 thì `np.sign` cho 0, điểm ảnh đó đứng yên.
```

````solution
```python
import numpy as np


def pha(w: np.ndarray, b: float, x: np.ndarray, y: int,
        eps: float) -> tuple[np.ndarray, float]:
    def p(x: np.ndarray) -> float:
        return float(1 / (1 + np.exp(-(w @ x + b))))

    moi = np.clip(x + eps * np.sign((p(x) - y) * w), 0, 1)
    return moi, p(moi)
```

Với 1.000 điểm ảnh, mỗi điểm chỉ đổi 0,05 mà xác suất rơi từ 95% xuống dưới 50%. Số chiều càng nhiều thì mỗi chiều càng chỉ cần đổi ít, đó là lý do ảnh lớn dễ bị phá đến vậy.
````
