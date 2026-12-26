---
title: Bỏ từng điểm mà không huấn luyện lại
level: vừa
track: ml-tu-dau
lesson: hoi-quy-tuyen-tinh
minutes: 25
---

Kiểm định chéo kiểu "bỏ ra một mẫu, học trên phần còn lại, chấm mẫu bị bỏ" tốn $n$ lần huấn luyện. Riêng hồi quy tuyến tính thì có đường tắt: chỉ cần huấn luyện **một lần**.

Viết `sai_so_bo_mot(X, y)`: `X` là ma trận $(n \times d)$ chưa có cột 1, bạn tự thêm hệ số chặn. Trả về mảng $n$ sai số $y_i - \hat{y}_{(i)}$, trong đó $\hat{y}_{(i)}$ là dự đoán cho mẫu $i$ của mô hình học trên $n - 1$ mẫu còn lại.

```example
sai_so_bo_mot([[1], [2], [3], [10]], [1, 2, 3, 0])
# → np.array([-1.9298, 0.1493, 1.7808, -10.0])
```

Ba điểm đầu nằm trên đường $y = x$. Bỏ điểm cuối ra thì đường thẳng đi qua ba điểm đó đoán 10, trong khi thật là 0.

```starter
import numpy as np


def sai_so_bo_mot(X, y) -> np.ndarray:
    ...
```

```tests
import numpy as np


def cham(X, y):
    """Làm thật: bỏ từng mẫu rồi học lại."""
    X1 = np.column_stack([np.ones(len(X)), X])
    kq = []
    for i in range(len(y)):
        giu = np.arange(len(y)) != i
        w = np.linalg.lstsq(X1[giu], np.asarray(y, float)[giu], rcond=None)[0]
        kq.append(y[i] - X1[i] @ w)
    return np.array(kq)


case(sai_so_bo_mot, [[1], [2], [3], [10]], [1, 2, 3, 0], expected=cham([[1], [2], [3], [10]], [1, 2, 3, 0]), tol=1e-8)
case(sai_so_bo_mot, [[0], [1], [2], [3]], [5, 7, 9, 11], expected=[0, 0, 0, 0], tol=1e-8, label="nằm đúng trên một đường thẳng")
rng = np.random.default_rng(0)
X, y = rng.normal(size=(60, 4)), rng.normal(size=60)
case(sai_so_bo_mot, X, y, expected=cham(X, y), tol=1e-8, label="60 mẫu, 4 đặc trưng")
X, y = rng.normal(size=(4000, 5)), rng.normal(size=4000)
case(sai_so_bo_mot, X, y, check=lambda e: e.shape == (4000,) and 0.9 < e.std() < 1.1, label="4.000 mẫu, phải xong ngay", hidden=True)
```

```hint
Mô hình học trên đủ mẫu cho phần dư $e_i$. Mẫu nào có đòn bẩy $h_i$ cao thì đã tự kéo đường thẳng về phía nó, nên phần dư của nó nhỏ giả tạo. Chỉnh lại bằng $\dfrac{e_i}{1 - h_i}$.
```

```hint
$h_i = \mathbf{x}_i^\top (\mathbf{X}^\top \mathbf{X})^{-1} \mathbf{x}_i$. Đừng dựng cả ma trận $n \times n$ chỉ để lấy đường chéo: tính $\mathbf{X} (\mathbf{X}^\top \mathbf{X})^{-1}$ rồi nhân từng ô với $\mathbf{X}$ và cộng theo hàng.
```

````solution
```python
import numpy as np


def sai_so_bo_mot(X, y) -> np.ndarray:
    X = np.column_stack([np.ones(len(X)), np.asarray(X, float)])
    y = np.asarray(y, float)
    nghich = np.linalg.inv(X.T @ X)             # (d + 1, d + 1)
    du = y - X @ (nghich @ (X.T @ y))           # phần dư khi học đủ mẫu
    don_bay = (X @ nghich * X).sum(1)           # đường chéo của ma trận mũ
    return du / (1 - don_bay)
```

Với 4.000 mẫu, bạn học một lần thay vì 4.000 lần. Công thức không phải xấp xỉ, nó đúng tuyệt đối, và cũng đúng cho ridge nếu thay $\mathbf{X}^\top\mathbf{X}$ bằng $\mathbf{X}^\top\mathbf{X} + \alpha\mathbf{I}$. `RidgeCV` của scikit-learn dùng chính nó.

Điểm có $h_i$ gần 1 thì mẫu số gần 0: bỏ nó đi là đường thẳng đổi hẳn. Đó là những điểm nên mở ra kiểm tra đầu tiên.
````
