---
title: Tính ROC-AUC
level: khó
track: ml-tu-dau
lesson: overfitting-va-danh-gia-mo-hinh
minutes: 20
---

AUC là xác suất một mẫu dương ngẫu nhiên có điểm cao hơn một mẫu âm ngẫu nhiên, bằng nhau thì tính nửa. Viết `auc(that, diem)`. So từng cặp thì đúng nhưng chậm, hãy thử tìm cách chỉ cần xếp hạng một lần.

```starter
import numpy as np


def auc(that: np.ndarray, diem: np.ndarray) -> float:
    ...
```

```tests
import numpy as np
case(auc, np.array([1, 1, 1, 0, 0, 0]), np.array([0.9, 0.6, 0.4, 0.7, 0.3, 0.2]), expected=7 / 9)
case(auc, np.array([0, 1]), np.array([0.5, 0.5]), expected=0.5, label="hai điểm bằng nhau")
case(auc, np.array([1, 0, 1, 0]), np.array([0.1, 0.8, 0.2, 0.9]), expected=0.0, label="xếp ngược hoàn toàn")
_r = np.random.default_rng(0); _t = _r.integers(0, 2, 400); _s = np.round(_r.normal(size=400) + _t, 1)
_ch = _s[_t == 1][:, None] - _s[_t == 0]
case(auc, _t, _s, expected=float((_ch > 0).mean() + 0.5 * (_ch == 0).mean()), label="400 mẫu, nhiều điểm trùng nhau", hidden=True)
```

```hint
Cách so từng cặp: `diem[duong][:, None] - diem[am]` rồi đếm số ô lớn hơn 0 và bằng 0.
```

```hint
Cách nhanh: xếp hạng mọi điểm từ 1 tới n, điểm trùng nhau thì lấy hạng trung bình. Tổng hạng của các mẫu dương trừ $\frac{n^+(n^+ + 1)}{2}$ là số cặp thắng.
```

````solution
```python
import numpy as np


def auc(that: np.ndarray, diem: np.ndarray) -> float:
    _, nhom, so = np.unique(diem, return_inverse=True, return_counts=True)
    cuoi = np.cumsum(so)                        # hạng lớn nhất của nhóm
    hang = (cuoi - (so - 1) / 2)[nhom]          # hạng trung bình
    n1 = int((that == 1).sum())
    n0 = len(that) - n1
    thang = hang[that == 1].sum() - n1 * (n1 + 1) / 2
    return float(thang / (n1 * n0))
```

Cách này chạy $O(n \log n)$. Với một triệu mẫu, so từng cặp cần hàng trăm tỉ phép so sánh.
````
