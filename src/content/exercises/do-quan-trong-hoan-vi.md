---
title: Permutation importance
level: vừa
track: ml-tu-dau
lesson: giai-thich-mo-hinh
minutes: 15
---

Viết `do_quan_trong(du_doan, X, y, hoan_vi)`:

- `du_doan` là hàm nhận bảng `X` shape `(n, d)`, trả về mảng dự đoán `(n,)`.
- `hoan_vi` là mảng số nguyên `(n,)`, một cách xáo thứ tự các dòng. Dùng chính nó để xáo từng cột, như vậy kết quả không phụ thuộc may rủi.

Trả về mảng `(d,)`: sai số tuyệt đối trung bình tăng thêm bao nhiêu khi xáo riêng cột đó. Không được làm thay đổi `X` của người gọi.

```example
X = np.array([[1.0, 5.0], [2.0, 5.0], [3.0, 5.0]])
do_quan_trong(lambda A: A[:, 0], X, X[:, 0], np.array([1, 2, 0]))
# → [1.3333, 0.0]
```

```starter
from collections.abc import Callable

import numpy as np


def do_quan_trong(du_doan: Callable[[np.ndarray], np.ndarray],
                  X: np.ndarray, y: np.ndarray,
                  hoan_vi: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np
A = np.array([[1.0, 5.0], [2.0, 5.0], [3.0, 5.0]])
case(do_quan_trong, lambda Z: Z[:, 0], A, A[:, 0], np.array([1, 2, 0]), expected=np.array([4 / 3, 0.0]), label="mô hình chỉ dùng cột 0")
B = np.array([[0.0, 1.0], [1.0, 0.0], [2.0, 3.0], [4.0, 2.0]])
case(do_quan_trong, lambda Z: Z[:, 0] + 2 * Z[:, 1], B, B[:, 0] + 2 * B[:, 1], np.array([3, 2, 1, 0]), expected=np.array([2.5, 4.0]), label="mô hình dùng cả hai cột")
case(do_quan_trong, lambda Z: np.zeros(len(Z)), B, np.ones(4), np.array([3, 2, 1, 0]), expected=np.array([0.0, 0.0]), label="mô hình hằng số", hidden=True)
def giu_nguyen(f, X, y, h):
    truoc = X.copy()
    do_quan_trong(f, X, y, h)
    return bool(np.array_equal(truoc, X))
case(giu_nguyen, lambda Z: Z[:, 0], A.copy(), A[:, 0], np.array([1, 2, 0]), expected=True, label="không sửa X của người gọi", hidden=True)
```

```hint
Tính lỗi gốc một lần. Với mỗi cột: chép `X`, thay cột đó bằng `X[hoan_vi, j]`, dự đoán lại.
```

````solution
```python
from collections.abc import Callable

import numpy as np


def do_quan_trong(du_doan: Callable[[np.ndarray], np.ndarray],
                  X: np.ndarray, y: np.ndarray,
                  hoan_vi: np.ndarray) -> np.ndarray:
    goc = np.abs(y - du_doan(X)).mean()
    ket_qua = np.empty(X.shape[1])
    for j in range(X.shape[1]):
        X_xao = X.copy()
        X_xao[:, j] = X[hoan_vi, j]
        ket_qua[j] = np.abs(y - du_doan(X_xao)).mean() - goc
    return ket_qua
```

Trong thực tế nên lặp với nhiều hoán vị rồi lấy trung bình, và chạy trên dữ liệu mô hình chưa thấy.
````
