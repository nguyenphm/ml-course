---
title: Lấy mẫu với temperature và top-p
level: khó
track: deep-learning
lesson: llm-va-fine-tuning
minutes: 20
---

Viết `phan_phoi(z, T, top_k, top_p)` nhận logit `z` `(V,)` và trả về xác suất cuối cùng để lấy mẫu:

1. `T == 0`: dồn hết xác suất vào token có logit lớn nhất, bỏ qua các bước sau.
2. Chia logit cho `T` rồi softmax.
3. `top_k` khác `None`: chỉ giữ `top_k` token có xác suất cao nhất, rồi chuẩn hóa lại.
4. `top_p` khác `None`: xếp giảm dần, giữ nhóm ngắn nhất có tổng xác suất **từ `top_p` trở lên**, rồi chuẩn hóa lại.

```starter
import numpy as np


def phan_phoi(z: np.ndarray, T: float = 1.0,
              top_k=None, top_p=None) -> np.ndarray:
    ...
```

```tests
import numpy as np
_p = np.log(np.array([0.15, 0.5, 0.05, 0.3]))
case(phan_phoi, np.array([2.0, 1.0]), 0.5, expected=np.array([0.880797, 0.119203]), tol=1e-5)
case(phan_phoi, _p, 1.0, None, 0.9, expected=np.array([0.15, 0.5, 0.0, 0.3]) / 0.95, tol=1e-5, label="top-p = 0,9")
case(phan_phoi, _p, 1.0, 2, expected=np.array([0.0, 0.625, 0.0, 0.375]), tol=1e-5, label="top-k = 2")
case(phan_phoi, np.array([1.0, 7.0, 3.0]), 0, 2, 0.5, expected=np.array([0.0, 1.0, 0.0]), label="temperature 0")
case(phan_phoi, _p, 1.0, None, 0.4, expected=np.array([0.0, 1.0, 0.0, 0.0]), label="top-p nhỏ vẫn giữ ít nhất một token", hidden=True)
case(phan_phoi, _p, 1.0, 3, 0.8, expected=np.array([0.0, 0.625, 0.0, 0.375]), tol=1e-5, label="top-k rồi top-p", hidden=True)
```

```hint
Với top-p: một token được giữ khi tổng xác suất của những token **đứng trước nó** còn nhỏ hơn `top_p`.
```

````solution
```python
import numpy as np


def phan_phoi(z: np.ndarray, T: float = 1.0,
              top_k=None, top_p=None) -> np.ndarray:
    if T == 0:
        return (np.arange(len(z)) == z.argmax()).astype(float)
    p = np.exp((z - z.max()) / T)
    p /= p.sum()
    thu_tu = np.argsort(-p, kind="stable")
    if top_k is not None:
        p[thu_tu[top_k:]] = 0
        p /= p.sum()
    if top_p is not None:
        xep = p[thu_tu]
        truoc = np.cumsum(xep) - xep        # tổng của các token đứng trước
        p[thu_tu[truoc >= top_p - 1e-12]] = 0
        p /= p.sum()
    return p
```

Không đổi chỗ các bước được: top-p cộng dồn trên những xác suất **đã** chia temperature và đã qua top-k.

Lỗi hay gặp là giữ các token có `np.cumsum(xep) <= top_p`. Cách đó vứt mất token làm tổng vượt ngưỡng, và khi token đầu tiên đã lớn hơn `top_p` thì vứt sạch, không còn gì để chọn. So tổng của những token đứng **trước** thì token đầu luôn được giữ, vì trước nó là 0. Con số `1e-12` để sai số làm tròn không giữ thừa một token.
````
