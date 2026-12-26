---
title: Học bằng gradient descent
level: vừa
track: ml-tu-dau
lesson: toi-uu-voi-gradient-descent
minutes: 15
---

Viết `huan_luyen(X, y, lr, so_buoc)` cho hồi quy tuyến tính, bắt đầu từ `w = 0`, `b = 0`, mỗi bước dùng toàn bộ dữ liệu. Trả về `(w, b, lich_su)`, trong đó `lich_su[t]` là MSE **trước** bước cập nhật thứ `t`.

```example
X, y = np.array([[1.0], [2.0], [3.0]]), np.array([2.0, 4.0, 6.0])
huan_luyen(X, y, lr=0.1, so_buoc=1)
# → (np.array([1.8667]), 0.8, [18.6667])
```

```starter
import numpy as np


def huan_luyen(X, y, lr: float, so_buoc: int) -> tuple:
    ...
```

```tests
import numpy as np
_X = np.array([[1.0], [2.0], [3.0]]); _y = np.array([2.0, 4.0, 6.0])
case(huan_luyen, _X, _y, 0.1, 1, expected=(np.array([28 / 15]), 0.8, [56 / 3]), label="một bước, tính tay được")
case(huan_luyen, _X, _y, 0.1, 2000, check=lambda k: bool(abs(k[0][0] - 2) < 1e-3 and abs(k[1]) < 1e-3) or f"w = {k[0]}, b = {k[1]}", label="2.000 bước: w về 2, b về 0")
case(huan_luyen, _X, _y, 0.05, 50, check=lambda k: (len(k[2]) == 50 and all(a > b for a, b in zip(k[2], k[2][1:]))) or "loss phải giảm sau mỗi bước", label="loss giảm đều", hidden=True)
```

```hint
Với $e = \mathbf{X}\mathbf{w} + b - \mathbf{y}$: $\nabla_{\mathbf{w}} = \frac{2}{n}\mathbf{X}^\top e$ và $\nabla_b = \frac{2}{n}\sum e_i$.
```

```hint
Tính cả hai gradient xong mới cập nhật `w` và `b`.
```

````solution
```python
import numpy as np


def huan_luyen(X, y, lr: float, so_buoc: int) -> tuple:
    n, d = X.shape
    w, b, lich_su = np.zeros(d), 0.0, []
    for _ in range(so_buoc):
        e = X @ w + b - y                       # (n,)
        lich_su.append(float((e**2).mean()))
        w = w - lr * 2 / n * X.T @ e
        b = b - lr * 2 * float(e.mean())
    return w, b, lich_su
```

Hai gradient dùng chung một `e`, tính xong rồi mới sửa tham số. Nếu sửa `w` trước, tính lại dự đoán, rồi mới sửa `b` thì đó là một thuật toán khác, và test đầu tiên sẽ lệch.

Chia cho `n` để độ dài bước không phụ thuộc số mẫu: dữ liệu gấp đôi thì vẫn dùng được `lr` cũ. Quên chia cho `n` là lý do hay gặp làm loss vọt lên thay vì giảm.
````
