---
title: Đường partial dependence
level: vừa
track: ml-tu-dau
lesson: giai-thich-mo-hinh
minutes: 12
---

Viết `duong_phu_thuoc(du_doan, X, j, cac_v)` trả về mảng cùng độ dài với `cac_v`. Phần tử thứ `k` là dự đoán trung bình khi ép cột `j` của **mọi** dòng bằng `cac_v[k]`, các cột khác giữ nguyên. Không được sửa `X` của người gọi.

```example
X = np.array([[1.0, 0.0], [1.0, 2.0]])
duong_phu_thuoc(lambda A: A[:, 0] * A[:, 1], X, 0, np.array([0.0, 3.0]))
# → [0.0, 3.0]
```

```starter
from collections.abc import Callable

import numpy as np


def duong_phu_thuoc(du_doan: Callable[[np.ndarray], np.ndarray],
                    X: np.ndarray, j: int,
                    cac_v: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np
A = np.array([[1.0, 0.0], [1.0, 2.0]])
case(duong_phu_thuoc, lambda Z: Z[:, 0] * Z[:, 1], A, 0, np.array([0.0, 3.0]), expected=np.array([0.0, 3.0]), label="mô hình nhân hai cột")
B = np.array([[1.0, 1.0], [2.0, -1.0], [3.0, 1.0], [4.0, -1.0]])
case(duong_phu_thuoc, lambda Z: Z[:, 0] * Z[:, 1], B, 0, np.array([1.0, 5.0, 9.0]), expected=np.array([0.0, 0.0, 0.0]), label="hai chiều ngược nhau triệt tiêu")
case(duong_phu_thuoc, lambda Z: Z[:, 0] ** 2 + Z[:, 1], B, 1, np.array([0.0, 10.0]), expected=np.array([7.5, 17.5]), label="kéo cột 1")
def giu_nguyen(f, X, j, v):
    truoc = X.copy()
    duong_phu_thuoc(f, X, j, v)
    return bool(np.array_equal(truoc, X))
case(giu_nguyen, lambda Z: Z[:, 0], B.copy(), 0, np.array([7.0]), expected=True, label="không sửa X của người gọi", hidden=True)
```

```hint
Mỗi giá trị `v`: chép `X`, gán cả cột `j` bằng `v`, gọi `du_doan` rồi lấy `.mean()`.
```

````solution
```python
from collections.abc import Callable

import numpy as np


def duong_phu_thuoc(du_doan: Callable[[np.ndarray], np.ndarray],
                    X: np.ndarray, j: int,
                    cac_v: np.ndarray) -> np.ndarray:
    ket_qua = []
    for v in cac_v:
        X_doi = X.copy()
        X_doi[:, j] = v
        ket_qua.append(du_doan(X_doi).mean())
    return np.array(ket_qua)
```

Test thứ hai cho thấy điểm yếu của cách này: mô hình phụ thuộc mạnh vào cột 0, nhưng hai nhóm ngược chiều nên đường trung bình nằm ngang.
````
