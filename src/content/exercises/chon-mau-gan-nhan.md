---
title: Chọn mẫu để hỏi nhãn
level: dễ
track: ml-tu-dau
lesson: hoc-khi-it-nhan
minutes: 12
---

Mô hình đã đoán xác suất cho các mẫu chưa có nhãn. Viết `chon_mau(P, k, cach)` trả về list vị trí của `k` mẫu mô hình **phân vân nhất**, từ phân vân nhiều tới ít.

- `P` có shape `(n, C)`, mỗi hàng là xác suất của `C` lớp, cộng lại bằng 1.
- `cach="margin"`: xác suất lớn nhất trừ xác suất lớn nhì. Càng nhỏ càng phân vân.
- `cach="it_chac"`: xác suất lớn nhất. Càng nhỏ càng phân vân.
- `cach="entropy"`: $-\sum_c p_c \log p_c$. Càng lớn càng phân vân. Quy ước $0 \log 0 = 0$.
- Bằng nhau thì mẫu có vị trí nhỏ hơn đứng trước.

```example
P = np.array([[0.90, 0.05, 0.05], [0.50, 0.45, 0.05], [0.40, 0.30, 0.30]])
chon_mau(P, 2, "margin")
# → [1, 2]
```

```starter
import numpy as np


def chon_mau(P: np.ndarray, k: int, cach: str = "margin") -> list[int]:
    ...
```

```tests
import numpy as np
P = np.array([[0.90, 0.05, 0.05], [0.50, 0.45, 0.05], [0.40, 0.30, 0.30]])
case(chon_mau, P, 2, "margin", expected=[1, 2])
case(chon_mau, P, 2, "it_chac", expected=[2, 1], label="thước đo khác thì thứ tự khác")
case(chon_mau, P, 3, "entropy", expected=[2, 1, 0])
case(chon_mau, np.array([[1.0, 0.0], [0.5, 0.5], [0.0, 1.0]]), 3, "entropy", expected=[1, 0, 2], label="xác suất bằng 0 không được sinh ra nan")
case(chon_mau, np.array([[0.5, 0.5], [0.8, 0.2], [0.5, 0.5]]), 2, "margin", expected=[0, 2], label="bằng nhau thì vị trí nhỏ đứng trước")
rng = np.random.default_rng(0)
R = rng.dirichlet(np.ones(4), 50)
S = np.sort(R, axis=1)
case(chon_mau, R, 10, "margin", expected=np.argsort(S[:, 3] - S[:, 2], kind="stable")[:10].tolist(), label="50 mẫu, 4 lớp", hidden=True)
```

```hint
Quy cả ba cách về một mảng `diem` mà "càng nhỏ càng phân vân", rồi chỉ cần sắp xếp một lần.
```

```hint
`np.argsort(diem, kind="stable")` giữ nguyên thứ tự ban đầu của các phần tử bằng nhau.
```

````solution
```python
import numpy as np


def chon_mau(P: np.ndarray, k: int, cach: str = "margin") -> list[int]:
    xep = np.sort(P, axis=1)
    if cach == "margin":
        diem = xep[:, -1] - xep[:, -2]
    elif cach == "it_chac":
        diem = xep[:, -1]
    else:
        # Thay 0 bằng 1 trước khi lấy log: 0 * log(1) = 0
        diem = (P * np.log(np.where(P > 0, P, 1))).sum(axis=1)
    return np.argsort(diem, kind="stable")[:k].tolist()
```

Với hai lớp thì cả ba cách cho cùng một thứ tự. Từ ba lớp trở lên chúng mới khác nhau.
````
