---
title: Precision, recall và F1
level: dễ
track: ml-tu-dau
lesson: overfitting-va-danh-gia-mo-hinh
minutes: 10
---

Viết `do_do(that, doan)` với nhãn 0/1, trả về `(precision, recall, f1)`. Mẫu số bằng 0 thì độ đo đó bằng `0.0`.

```starter
import numpy as np


def do_do(that: np.ndarray, doan: np.ndarray) -> tuple:
    ...
```

```tests
import numpy as np
case(do_do, np.array([1, 1, 1, 0, 0]), np.array([1, 1, 0, 1, 0]), expected=(2 / 3, 2 / 3, 2 / 3))
case(do_do, np.array([1, 0, 0, 0]), np.array([1, 1, 1, 1]), expected=(0.25, 1.0, 0.4))
case(do_do, np.array([1, 1]), np.array([0, 0]), expected=(0.0, 0.0, 0.0), label="không báo cái nào")
case(do_do, np.array([0, 0]), np.array([0, 1]), expected=(0.0, 0.0, 0.0), hidden=True)
```

```hint
Đếm ba số: `TP` (thật 1, đoán 1), `FP` (thật 0, đoán 1), `FN` (thật 1, đoán 0).
```

````solution
```python
import numpy as np


def do_do(that: np.ndarray, doan: np.ndarray) -> tuple:
    tp = int(((that == 1) & (doan == 1)).sum())
    bao, co = int((doan == 1).sum()), int((that == 1).sum())
    precision = tp / bao if bao else 0.0
    recall = tp / co if co else 0.0
    f1 = 2 * tp / (bao + co) if bao + co else 0.0
    return precision, recall, f1
```

Công thức $F_1 = \frac{2TP}{2TP + FP + FN}$ gọn hơn (mẫu số chính là số cái đã báo cộng số cái có thật) và tránh được trường hợp chia cho 0 khi cả precision lẫn recall bằng 0.
````
