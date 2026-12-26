---
title: Gợi ý kiểu item-item
level: vừa
track: ml-tu-dau
lesson: he-goi-y
minutes: 25
---

`C` là ma trận `(số khách, số món)` gồm 0 và 1, `C[u, i] = 1` nếu khách `u` từng chọn món `i`. Viết `goi_y(C, u, k)` trả về list `k` món nên gợi ý cho khách `u`:

1. Độ giống của hai món là cosine giữa hai cột của `C`. Món chưa ai chọn thì giống mọi món bằng 0. Một món không được tính là giống chính nó.
2. Điểm của món `i` với khách `u` là tổng độ giống giữa `i` và các món khách `u` đã chọn.
3. Bỏ các món khách đã chọn. Lấy `k` món điểm cao nhất, bằng nhau thì món có số nhỏ hơn đứng trước.

```example
C = np.array([[1, 1, 0, 0], [1, 1, 1, 0], [0, 0, 1, 1], [1, 0, 0, 0]])
goi_y(C, 3, 2)
# → [1, 2]
```

```starter
import numpy as np


def goi_y(C: np.ndarray, u: int, k: int) -> list[int]:
    ...
```

```tests
import numpy as np
C = np.array([[1, 1, 0, 0], [1, 1, 1, 0], [0, 0, 1, 1], [1, 0, 0, 0]])
case(goi_y, C, 3, 2, expected=[1, 2])
case(goi_y, C, 0, 1, expected=[2], label="không gợi ý lại món đã chọn")
case(goi_y, np.array([[1, 1, 0, 0], [1, 1, 0, 0], [0, 0, 1, 0]]), 2, 2, expected=[0, 1], label="không có gì chung thì theo số thứ tự")
case(goi_y, np.array([[1, 0, 1, 0], [1, 0, 1, 0], [1, 1, 0, 0], [1, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [1, 0, 0, 0]]), 6, 3, expected=[2, 1, 3], label="món quá phổ biến bị chia bớt điểm")
rng = np.random.default_rng(0)
R = (rng.random((60, 12)) < 0.3).astype(int)
d = np.sqrt(R.sum(axis=0))
S = (R.T @ R) / np.outer(d, d)
np.fill_diagonal(S, 0)
D = np.where(R[5] > 0, -1, S @ R[5])
case(goi_y, R, 5, 4, expected=np.argsort(-D, kind="stable")[:4].tolist(), label="60 khách, 12 món", hidden=True)
```

```hint
`C.T @ C` cho số khách chung của từng cặp món. Chia cho tích hai căn bậc hai của số khách là ra cosine, vì ma trận chỉ có 0 và 1.
```

```hint
Để loại các món đã chọn, đặt điểm của chúng bằng `-np.inf` trước khi sắp xếp.
```

````solution
```python
import numpy as np


def goi_y(C: np.ndarray, u: int, k: int) -> list[int]:
    dai = np.sqrt(C.sum(axis=0))
    dai = np.where(dai == 0, 1, dai)
    giong = (C.T @ C) / np.outer(dai, dai)
    np.fill_diagonal(giong, 0)
    diem = np.where(C[u] > 0, -np.inf, giong @ C[u])
    return np.argsort(-diem, kind="stable")[:k].tolist()
```

Ma trận độ giống giữa các món tính sẵn mỗi đêm một lần, nên lúc phục vụ chỉ còn một phép cộng. Đó là lý do cách này sống rất lâu trong các hệ thống thật.
````
