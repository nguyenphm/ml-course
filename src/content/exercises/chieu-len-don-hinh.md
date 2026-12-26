---
title: Kéo về thành xác suất
level: khó
track: toan-ung-dung
lesson: ham-loi-va-lagrange
minutes: 35
---

Bạn có một dãy số bất kỳ `v`, và cần dãy **gần nó nhất** (theo khoảng cách Euclid) mà là một phân phối xác suất: không số nào âm, cộng lại bằng 1.

Đây là bài toán tối ưu có ràng buộc

$$
\min_{\mathbf{x}} \ \tfrac{1}{2}\lVert \mathbf{x} - \mathbf{v} \rVert^2
\quad \text{s.t.} \quad x_i \ge 0, \quad \textstyle\sum_i x_i = 1
$$

Viết `ve_xac_suat(v)` trả về mảng NumPy là nghiệm.

```example
ve_xac_suat([0.8, 0.6, -0.5])
# → np.array([0.6, 0.4, 0.0])
```

```starter
import numpy as np


def ve_xac_suat(v) -> np.ndarray:
    ...
```

```tests
import numpy as np

case(ve_xac_suat, [0.8, 0.6, -0.5], expected=[0.6, 0.4, 0.0], tol=1e-9)
case(ve_xac_suat, [0.2, 0.3, 0.5], expected=[0.2, 0.3, 0.5], tol=1e-9, label="đã là xác suất thì giữ nguyên")
case(ve_xac_suat, [5.0, 1.0, 1.0], expected=[1.0, 0.0, 0.0], tol=1e-9, label="một số áp đảo")
case(ve_xac_suat, [-3.0, -3.0], expected=[0.5, 0.5], tol=1e-9, label="toàn số âm")
case(ve_xac_suat, [7.0], expected=[1.0], tol=1e-9)
v = np.random.default_rng(0).normal(size=100_000)
case(ve_xac_suat, v, check=lambda x: abs(x.sum() - 1) < 1e-9 and x.min() >= 0 and np.ptp((v - x)[x > 0]) < 1e-9 and v[x == 0].max() <= (v - x)[x > 0].max() + 1e-9, label="100.000 số, kiểm tra điều kiện tối ưu", hidden=True)
```

```hint
Viết Lagrange với nhân tử $\lambda$ cho ràng buộc tổng. Ở những chỗ $x_i > 0$, đạo hàm cho $x_i = v_i - \lambda$. Những chỗ còn lại bằng 0. Gộp lại: $x_i = \max(v_i - \lambda, 0)$.
```

```hint
Chỉ còn một ẩn là $\lambda$. Những số được giữ lại luôn là các số lớn nhất của `v`. Sắp xếp giảm dần, giả sử giữ $k$ số đầu thì $\lambda = \dfrac{v_{(1)} + \dots + v_{(k)} - 1}{k}$.
```

```hint
Chọn $k$ lớn nhất sao cho số thứ $k$ vẫn còn dương sau khi trừ $\lambda$.
```

````solution
```python
import numpy as np


def ve_xac_suat(v) -> np.ndarray:
    v = np.asarray(v, dtype=float)
    giam = np.sort(v)[::-1]
    k = np.arange(1, len(v) + 1)
    lam = (np.cumsum(giam) - 1) / k          # lambda nếu giữ k số lớn nhất
    giu = np.flatnonzero(giam > lam)[-1]     # k lớn nhất còn hợp lệ
    return np.maximum(v - lam[giu], 0)
```

Hình dung mực nước: $\lambda$ là mặt nước, số nào chìm dưới nước thì thành 0, số nào nhô lên thì lấy phần nhô. Hạ mặt nước cho tới khi tổng phần nhô đúng bằng 1.

So với softmax, cách này cho ra những số 0 **thật sự**, còn softmax thì lúc nào cũng chừa lại một chút cho mọi lựa chọn. Lớp attention tên là *sparsemax* dùng đúng phép chiếu này. Điều kiện "hoặc $x_i = 0$, hoặc nhân tử bằng 0" ở đây chính là phần bù của KKT trong bài học.
````
