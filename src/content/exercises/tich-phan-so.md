---
title: Diện tích dưới các điểm đo
level: dễ
track: toan-ung-dung
lesson: gioi-han-dao-ham-tich-phan
minutes: 8
---

Cảm biến ghi tốc độ (m/s) tại các thời điểm không đều nhau. Quãng đường là diện tích dưới đường tốc độ. Viết `dien_tich(x, y)` theo quy tắc hình thang, không dùng hàm có sẵn của NumPy.

```starter
import numpy as np


def dien_tich(x: np.ndarray, y: np.ndarray) -> float:
    ...
```

```tests
import numpy as np
case(dien_tich, np.array([0.0, 1.0, 3.0]), np.array([0.0, 2.0, 2.0]), expected=5.0)
case(dien_tich, np.array([0.0, 0.2, 0.5, 1.0]), np.array([0.0, 0.6, 0.9, 1.0]), expected=0.76)
case(dien_tich, np.linspace(0, np.pi, 1001), np.sin(np.linspace(0, np.pi, 1001)), expected=2.0, tol=1e-5, label="sin x từ 0 tới π", hidden=True)
```

```hint
Chiều rộng mỗi đoạn: `np.diff(x)`. Chiều cao trung bình: `(y[1:] + y[:-1]) / 2`.
```

````solution
```python
import numpy as np


def dien_tich(x: np.ndarray, y: np.ndarray) -> float:
    return float((np.diff(x) * (y[1:] + y[:-1]) / 2).sum())
```

Test thứ hai chính là AUC của một đường ROC.
````
