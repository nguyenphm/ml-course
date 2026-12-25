---
title: k láng giềng gần nhất
level: vừa
track: ml-tu-dau
lesson: knn-naive-bayes-svm
minutes: 15
---

Viết `knn(X, y, moi, k)`: với mỗi hàng của `moi`, tìm `k` điểm gần nhất trong `X` (khoảng cách Euclid) rồi lấy nhãn xuất hiện nhiều nhất. Hòa phiếu thì chọn nhãn nhỏ hơn. Nhãn là số nguyên không âm.

```starter
import numpy as np


def knn(X: np.ndarray, y: np.ndarray,
        moi: np.ndarray, k: int) -> np.ndarray:
    ...
```

```tests
import numpy as np
_X = np.array([[0.0, 0.0], [0.0, 1.0], [5.0, 5.0], [6.0, 5.0], [5.0, 6.0]]); _y = np.array([0, 0, 1, 1, 1])
case(knn, _X, _y, np.array([[0.0, 0.5], [5.0, 5.5]]), 3, expected=np.array([0, 1]))
case(knn, _X, _y, np.array([[1.0, 1.0]]), 1, expected=np.array([0]))
case(knn, np.array([[0.0], [2.0]]), np.array([1, 0]), np.array([[1.0]]), 2, expected=np.array([0]), label="hòa phiếu thì chọn nhãn nhỏ")
case(knn, _X, _y, np.array([[0.0, 0.0]]), 5, expected=np.array([1]), label="k bằng cả tập dữ liệu", hidden=True)
```

```hint
`np.bincount(nhan).argmax()` trả về nhãn có nhiều phiếu nhất, và trả về nhãn nhỏ nhất khi hòa.
```

````solution
```python
import numpy as np


def knn(X: np.ndarray, y: np.ndarray,
        moi: np.ndarray, k: int) -> np.ndarray:
    ket_qua = []
    for q in moi:
        gan = np.argsort(((X - q) ** 2).sum(axis=1))[:k]
        ket_qua.append(np.bincount(y[gan]).argmax())
    return np.array(ket_qua)
```

Không cần lấy căn bậc hai, vì thứ tự xa gần không đổi. Đừng quên chuẩn hóa đặc trưng trước, nếu không cột có đơn vị lớn sẽ quyết định hết.
````
