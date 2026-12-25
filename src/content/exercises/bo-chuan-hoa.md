---
title: Bộ chuẩn hóa không rò rỉ
level: vừa
track: ml-tu-dau
lesson: overfitting-va-danh-gia-mo-hinh
minutes: 12
---

Viết class `BoChuanHoa` có hai phương thức. `fit(X)` ghi nhớ trung bình và độ lệch chuẩn của từng cột rồi trả về chính đối tượng. `transform(X)` dùng các con số đã nhớ để chuẩn hóa. Cột không thay đổi thì chỉ trừ trung bình. Gọi `transform` trước `fit` phải ném `RuntimeError`.

```example
bo = BoChuanHoa().fit(np.array([[0.0], [10.0]]))
bo.transform(np.array([[5.0], [20.0]]))
# → np.array([[0.0], [3.0]])
```

```starter
import numpy as np


class BoChuanHoa:
    def fit(self, X: np.ndarray) -> "BoChuanHoa":
        ...

    def transform(self, X: np.ndarray) -> np.ndarray:
        ...
```

```tests
import numpy as np
def dung_train_cho_test(train, test):
    return BoChuanHoa().fit(train).transform(test)
case(dung_train_cho_test, np.array([[0.0], [10.0]]), np.array([[5.0], [20.0]]), expected=np.array([[0.0], [3.0]]))
case(dung_train_cho_test, np.array([[2.0, 1.0], [2.0, 3.0]]), np.array([[5.0, 2.0]]), expected=np.array([[3.0, 0.0]]))
case(lambda: BoChuanHoa().transform(np.eye(2)), raises=RuntimeError, label="transform trước khi fit")
def _mot_dong(train):
    bo = BoChuanHoa().fit(train)
    return np.vstack([bo.transform(train[i:i + 1]) for i in range(len(train))])
_X = np.random.default_rng(0).normal(3, 2, (20, 2))
case(_mot_dong, _X, expected=(_X - _X.mean(0)) / _X.std(0), label="từng dòng một cho cùng kết quả", hidden=True)
```

```hint
Tạo `self.mean = None` trong `__init__` để biết đã `fit` hay chưa.
```

````solution
```python
import numpy as np


class BoChuanHoa:
    def __init__(self):
        self.mean = None
        self.std = None

    def fit(self, X: np.ndarray) -> "BoChuanHoa":
        self.mean = X.mean(axis=0)
        std = X.std(axis=0)
        self.std = np.where(std == 0, 1.0, std)
        return self

    def transform(self, X: np.ndarray) -> np.ndarray:
        if self.mean is None:
            raise RuntimeError("Phải gọi fit trước")
        return (X - self.mean) / self.std
```

Tách `fit` khỏi `transform` là để không lỡ tính trung bình trên tập test. scikit-learn thiết kế mọi bộ biến đổi theo khuôn này.
````
