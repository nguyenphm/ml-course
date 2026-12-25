---
title: BatchNorm có hai chế độ
level: khó
track: deep-learning
lesson: huan-luyen-mang-sau
minutes: 20
---

Viết class `BatchNorm` với `__init__(self, d, momentum=0.1, eps=1e-5)` và `__call__(self, X, huan_luyen)`. Bỏ qua $\gamma$, $\beta$.

- Huấn luyện: chuẩn hóa bằng trung bình và phương sai (chia `n`) của batch, rồi cập nhật `chay = (1 - momentum) * chay + momentum * batch` cho cả hai con số.
- Dự đoán: dùng các con số đã lưu.

Ban đầu trung bình lưu là 0 và phương sai lưu là 1.

```example
bn = BatchNorm(1)
bn(np.array([[2.0], [4.0], [6.0], [8.0]]), True)
# → np.array([[-1.3416], [-0.4472], [0.4472], [1.3416]])

bn(np.array([[2.0]]), False)     # một mẫu, dùng các con số đã lưu
# → np.array([[1.2677]])
```

```starter
import numpy as np


class BatchNorm:
    def __init__(self, d: int, momentum: float = 0.1, eps: float = 1e-5):
        ...

    def __call__(self, X: np.ndarray, huan_luyen: bool) -> np.ndarray:
        ...
```

```tests
import numpy as np
_X = np.array([[2.0], [4.0], [6.0], [8.0]])
def huan_luyen_mot_lan(X): return BatchNorm(X.shape[1])(X, True)
def du_doan_ngay(X): return BatchNorm(X.shape[1])(X, False)
def hoc_roi_doan(X, lan):
    bn = BatchNorm(X.shape[1])
    for _ in range(lan): bn(X, True)
    return bn(X[:1], False)
case(huan_luyen_mot_lan, _X, expected=(_X - 5) / np.sqrt(5 + 1e-5))
case(du_doan_ngay, _X, expected=_X / np.sqrt(1 + 1e-5), label="chưa học gì: trung bình 0, phương sai 1")
case(hoc_roi_doan, _X, 1, expected=np.array([[(2 - 0.5) / np.sqrt(1.4 + 1e-5)]]), label="sau 1 batch, dự đoán cho 1 mẫu")
case(hoc_roi_doan, _X, 300, expected=np.array([[-3 / np.sqrt(5)]]), tol=1e-4, label="sau 300 batch, số đã lưu hội tụ về số thật", hidden=True)
```

```hint
Lúc dự đoán có thể chỉ có một mẫu. Trung bình của một mẫu là chính nó, nên không thể tính từ batch.
```

````solution
```python
import numpy as np


class BatchNorm:
    def __init__(self, d: int, momentum: float = 0.1, eps: float = 1e-5):
        self.mean, self.var = np.zeros(d), np.ones(d)
        self.momentum, self.eps = momentum, eps

    def __call__(self, X: np.ndarray, huan_luyen: bool) -> np.ndarray:
        if huan_luyen:
            mean, var = X.mean(axis=0), X.var(axis=0)
            k = self.momentum
            self.mean = (1 - k) * self.mean + k * mean
            self.var = (1 - k) * self.var + k * var
        else:
            mean, var = self.mean, self.var
        return (X - mean) / np.sqrt(var + self.eps)
```

PyTorch dùng phương sai chia `n - 1` khi cập nhật số đã lưu, nên con số lệch một chút so với bài này.
````
