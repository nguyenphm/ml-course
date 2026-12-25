---
title: Xác suất có đáng tin không?
level: vừa
track: ml-tu-dau
lesson: overfitting-va-danh-gia-mo-hinh
minutes: 15
---

Khi mô hình nói "80% có mưa" thì trong những ngày như vậy có đúng khoảng 80% ngày mưa không? Viết `ece(p, y, so_khoang)`: chia $[0, 1]$ thành các khoảng đều nhau, `p` rơi vào khoảng `min(int(p * so_khoang), so_khoang - 1)`. Trong mỗi khoảng, lấy $\lvert \bar{y} - \bar{p} \rvert$: chênh lệch giữa tỉ lệ xảy ra thật và xác suất trung bình mô hình đưa ra. ECE là trung bình của các chênh lệch đó, trọng số là số mẫu trong khoảng.

```starter
import numpy as np


def ece(p: np.ndarray, y: np.ndarray, so_khoang: int = 10) -> float:
    ...
```

```tests
import numpy as np
case(ece, np.array([0.8] * 5), np.array([1, 1, 1, 1, 0]), expected=0.0, label="nói 80%, đúng 80%")
case(ece, np.array([0.95] * 4), np.array([1, 1, 0, 0]), expected=0.45, label="nói 95%, đúng 50%")
case(ece, np.array([0.05, 0.15, 0.95, 1.0]), np.array([0, 1, 1, 1]), 10, expected=(0.05 + 0.85 + 2 * 0.025) / 4)
case(ece, np.array([0.2, 0.4, 0.6]), np.array([0, 1, 1]), 1, expected=abs(2 / 3 - 0.4), hidden=True)
```

```hint
Lặp qua từng khoảng, bỏ qua khoảng không có mẫu nào.
```

````solution
```python
import numpy as np


def ece(p: np.ndarray, y: np.ndarray, so_khoang: int = 10) -> float:
    khoang = np.minimum((p * so_khoang).astype(int), so_khoang - 1)
    tong = 0.0
    for k in np.unique(khoang):
        chon = khoang == k
        tong += chon.mean() * abs(y[chon].mean() - p[chon].mean())
    return float(tong)
```

Accuracy cao không có nghĩa là xác suất đáng tin. Nếu quyết định phía sau dựa vào con số xác suất, ví dụ đặt ngưỡng theo chi phí, thì phải đo cả cái này.
````
