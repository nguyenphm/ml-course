---
title: Hệ số tương quan
level: dễ
track: toan-ung-dung
lesson: thong-ke-suy-luan
minutes: 8
---

Viết `tuong_quan(x, y)` tính hệ số tương quan Pearson mà không dùng `np.corrcoef`. Nếu một trong hai dãy không thay đổi thì trả về `0.0`.

```starter
import numpy as np


def tuong_quan(x: np.ndarray, y: np.ndarray) -> float:
    ...
```

```tests
import numpy as np
case(tuong_quan, np.array([1.0, 2.0, 3.0]), np.array([2.0, 4.0, 5.0]), expected=0.981981, tol=1e-5)
case(tuong_quan, np.array([1.0, 2.0, 3.0]), np.array([6.0, 4.0, 2.0]), expected=-1.0)
case(tuong_quan, np.array([-1.0, 0.0, 1.0]), np.array([1.0, 0.0, 1.0]), expected=0.0, label="y = x²: có quan hệ mà tương quan bằng 0")
case(tuong_quan, np.array([1.0, 1.0]), np.array([1.0, 5.0]), expected=0.0, hidden=True)
```

```hint
Trừ trung bình của mỗi dãy, rồi tính cosine của hai vector còn lại.
```

````solution
```python
import numpy as np


def tuong_quan(x: np.ndarray, y: np.ndarray) -> float:
    a, b = x - x.mean(), y - y.mean()
    mau = np.linalg.norm(a) * np.linalg.norm(b)
    return float(a @ b / mau) if mau > 0 else 0.0
```

Test thứ ba đáng nhớ: $y$ hoàn toàn do $x$ quyết định, vậy mà tương quan bằng 0. Hệ số này chỉ thấy đường thẳng.
````
