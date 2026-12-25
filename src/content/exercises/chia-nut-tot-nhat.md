---
title: Câu hỏi tốt nhất của cây quyết định
level: khó
track: ml-tu-dau
lesson: cay-quyet-dinh-va-ensemble
minutes: 20
---

Viết `chia_tot_nhat(X, y)` tìm đặc trưng `j` và ngưỡng `t` sao cho chia thành `X[:, j] <= t` và phần còn lại thì Gini trung bình có trọng số nhỏ nhất. Ngưỡng chỉ thử ở điểm giữa hai giá trị khác nhau đứng liền kề. Trả về `(j, t, gini)`. Bằng nhau thì chọn `j` nhỏ rồi tới `t` nhỏ. Nhãn là số nguyên không âm.

```starter
import numpy as np


def chia_tot_nhat(X: np.ndarray, y: np.ndarray) -> tuple:
    ...
```

```tests
import numpy as np
case(chia_tot_nhat, np.array([[1.0], [2.0], [8.0], [9.0]]), np.array([0, 0, 1, 1]), expected=(0, 5.0, 0.0))
case(chia_tot_nhat, np.array([[1.0, 5.0], [2.0, 1.0], [3.0, 6.0], [4.0, 2.0]]), np.array([1, 0, 1, 0]), expected=(1, 3.5, 0.0))
case(chia_tot_nhat, np.array([[1.0], [2.0], [3.0], [4.0]]), np.array([0, 1, 0, 1]), expected=(0, 1.5, 1 / 3), label="không chia sạch được", tol=1e-5)
case(chia_tot_nhat, np.array([[1.0], [1.0], [3.0]]), np.array([0, 1, 2]), expected=(0, 2.0, 1 / 3), label="có giá trị trùng nhau", hidden=True)
```

```hint
Viết hàm phụ `gini(nhan)`: $1 - \sum_k p_k^2$, với `p = np.bincount(nhan) / len(nhan)`.
```

```hint
`np.unique` trả về các giá trị đã xếp tăng dần. Điểm giữa: `(v[1:] + v[:-1]) / 2`.
```

````solution
```python
import numpy as np


def gini(nhan: np.ndarray) -> float:
    p = np.bincount(nhan) / len(nhan)
    return 1 - float((p**2).sum())


def chia_tot_nhat(X: np.ndarray, y: np.ndarray) -> tuple:
    tot = (0, 0.0, np.inf)
    for j in range(X.shape[1]):
        v = np.unique(X[:, j])
        for t in (v[1:] + v[:-1]) / 2:
            trai = X[:, j] <= t
            ti_le = trai.mean()
            g = ti_le * gini(y[trai]) + (1 - ti_le) * gini(y[~trai])
            if g < tot[2] - 1e-12:              # chỉ nhận khi tốt hơn hẳn
                tot = (j, float(t), g)
    return tot
```

Gọi hàm này đệ quy cho hai nửa là có cả cây. Thư viện thật xếp một lần rồi quét, cập nhật số đếm dần, nên nhanh hơn nhiều.
````
