---
title: Chuẩn hóa từng cột
level: dễ
track: numpy
lesson: numpy-va-vectorization
minutes: 10
---

Cột "diện tích" có giá trị cỡ 80, cột "giá" cỡ 3 tỉ. Trước khi đưa vào mô hình, ta chuẩn hóa mỗi cột: trừ trung bình rồi chia độ lệch chuẩn của chính cột đó.

Viết `chuan_hoa(X)` nhận mảng `(n, d)` và trả về mảng cùng shape. Nếu một cột có mọi giá trị giống nhau (độ lệch chuẩn bằng 0) thì cả cột đó trả về 0.

Không dùng vòng lặp.

```starter
import numpy as np


def chuan_hoa(X: np.ndarray) -> np.ndarray:
    # X: (n, d)
    ...
```

```tests
import numpy as np
X = np.array([[1.0, 10.0], [2.0, 20.0], [3.0, 60.0]])
case(chuan_hoa, X, expected=np.array([[-1.224745, -0.92582], [0, -0.46291], [1.224745, 1.38873]]), tol=1e-4)
case(chuan_hoa, np.array([[5.0, 1.0], [5.0, 3.0]]), expected=np.array([[0.0, -1.0], [0.0, 1.0]]))
case(chuan_hoa, np.random.default_rng(0).normal(50, 9, (200, 3)), check=lambda Z: bool(np.allclose(Z.mean(0), 0) and np.allclose(Z.std(0), 1)), label="200 mẫu ngẫu nhiên: trung bình 0, độ lệch chuẩn 1", hidden=True)
```

```hint
`X.mean(axis=0)` gộp theo hàng nên cho ra một số cho mỗi cột, shape `(d,)`. Broadcasting sẽ tự trừ cho từng hàng.
```

```hint
Tránh chia cho 0: `np.where(std == 0, 1, std)`.
```

````solution
```python
import numpy as np


def chuan_hoa(X: np.ndarray) -> np.ndarray:
    mean = X.mean(axis=0)                       # (d,)
    std = X.std(axis=0)                         # (d,)
    return (X - mean) / np.where(std == 0, 1.0, std)
```

Nhầm `axis=1` thì code vẫn chạy khi ma trận vuông, nhưng kết quả sai. Vì vậy hãy thử với ma trận không vuông.
````
