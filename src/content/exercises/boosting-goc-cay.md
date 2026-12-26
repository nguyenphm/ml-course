---
title: Gradient boosting tí hon
level: khó
track: ml-tu-dau
lesson: cay-quyet-dinh-va-ensemble
minutes: 25
---

Dùng các "cây" chỉ có một câu hỏi. Mỗi cây chia trục `x` tại ngưỡng `t`, đoán trung bình phần dư ở mỗi bên. Viết `boosting(x, y, so_cay, lr)`:

1. Bắt đầu với dự đoán bằng trung bình của `y`.
2. Mỗi vòng: tính phần dư, tìm `t` (điểm giữa hai giá trị liền kề) làm tổng bình phương sai số nhỏ nhất, cộng `lr` lần dự đoán của cây vào.

Trả về dự đoán cuối cùng cho chính `x`.

```starter
import numpy as np


def boosting(x: np.ndarray, y: np.ndarray,
             so_cay: int, lr: float) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(boosting, np.array([1.0, 2.0, 3.0, 4.0]), np.array([0.0, 0.0, 10.0, 10.0]), 1, 1.0, expected=np.array([0.0, 0.0, 10.0, 10.0]))
case(boosting, np.array([1.0, 2.0, 3.0, 4.0]), np.array([0.0, 0.0, 10.0, 10.0]), 1, 0.1, expected=np.array([4.5, 4.5, 5.5, 5.5]))
case(boosting, np.array([1.0, 2.0]), np.array([3.0, 7.0]), 0, 0.1, expected=np.array([5.0, 5.0]), label="chưa có cây nào")
_x = np.linspace(0, 6, 60); _y = np.sin(_x)
case(boosting, _x, _y, 200, 0.3, check=lambda p: float(((p - _y) ** 2).mean()) < 0.002 or f"MSE còn {float(((p - _y) ** 2).mean()):.4f}", label="200 cây khớp được hàm sin", hidden=True)
```

```hint
Với một ngưỡng, phần dư bên trái và bên phải được đoán bằng trung bình của từng bên.
```

````solution
```python
import numpy as np


def goc_cay(x: np.ndarray, r: np.ndarray) -> np.ndarray:
    """Dự đoán của cây một câu hỏi khớp nhất với phần dư r."""
    tot, tot_sai = np.full(len(x), r.mean()), np.inf
    v = np.unique(x)
    for t in (v[1:] + v[:-1]) / 2:
        trai = x <= t
        p = np.where(trai, r[trai].mean(), r[~trai].mean())
        sai = ((r - p) ** 2).sum()
        if sai < tot_sai:
            tot, tot_sai = p, sai
    return tot


def boosting(x: np.ndarray, y: np.ndarray,
             so_cay: int, lr: float) -> np.ndarray:
    p = np.full(len(y), y.mean())
    for _ in range(so_cay):
        p = p + lr * goc_cay(x, y - p)
    return p
```

Ý chính: mỗi cây không học `y`, mà học **phần dư** `y - p`, tức là những gì các cây trước còn đoán thiếu. Cộng dần các phần đó lại thì `p` tiến tới `y`. Trong mỗi nửa, cây đoán bằng trung bình, vì đó là con số làm tổng bình phương sai số nhỏ nhất.

Lỗi hay gặp: tính phần dư một lần ở ngoài vòng lặp. Khi đó cây nào cũng học cùng một thứ, và 200 cây cộng lại thì dự đoán vọt đi rất xa.
````
