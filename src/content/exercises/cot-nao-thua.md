---
title: Cột nào thừa?
level: vừa
track: ml-tu-dau
lesson: hoi-quy-tuyen-tinh
minutes: 20
---

Hai cột na ná nhau khiến hệ số hồi quy nhảy lung tung. **Hệ số phóng đại phương sai** của cột $j$ là $\mathrm{VIF}_j = \dfrac{1}{1 - R_j^2}$, với $R_j^2$ đo việc đoán cột $j$ từ **các cột còn lại** (có hệ số chặn).

Viết `vif(X)` nhận mảng shape `(n, d)` với $d \ge 2$, trả về mảng `(d,)`. Không có cột nào là tổ hợp *chính xác* của các cột khác.

```example
vif(np.array([[1., 1.], [2., 1.], [3., 2.], [4., 3.], [5., 3.]]))
# → np.array([10.0, 10.0])
vif(np.array([[1., 1.], [1., -1.], [-1., 1.], [-1., -1.]]))
# → np.array([1.0, 1.0])
```

```starter
import numpy as np


def vif(X: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np

rng = np.random.default_rng(0)
a, b, c, d = rng.normal(size=(4, 50))
T = np.column_stack([a, b, a + b + 0.1 * c, d])


def dem_lon(f, X):
    v = np.asarray(f(X), float)
    return [bool(x) for x in v > 10]


def doi_don_vi(f):
    lech = T * [1000, 0.01, 1, 5] + [7, 8, 9, 1e4]
    return bool(np.allclose(f(T), f(lech), rtol=1e-4))


case(vif, np.array([[1., 1.], [2., 1.], [3., 2.], [4., 3.], [5., 3.]]), expected=np.array([10.0, 10.0]), tol=1e-6)
case(vif, np.array([[1., 1.], [1., -1.], [-1., 1.], [-1., -1.]]), expected=np.array([1.0, 1.0]), tol=1e-9, label="hai cột vuông góc")
case(dem_lon, vif, T, expected=[True, True, True, False], label="cột ba gần bằng tổng hai cột đầu")
case(doi_don_vi, vif, expected=True, label="đổi đơn vị, dời gốc thì VIF không đổi", hidden=True)
```

```hint
Với mỗi cột `j`: `y = X[:, j]`, `A` là cột toàn số 1 ghép với các cột còn lại (`np.delete(X, j, axis=1)`). Giải bằng `np.linalg.lstsq`.
```

```hint
$\dfrac{1}{1 - R^2}$ bằng tổng bình phương độ lệch so với trung bình chia cho tổng bình phương phần dư, nên không cần tính $R^2$ trước.
```

````solution
```python
import numpy as np


def vif(X: np.ndarray) -> np.ndarray:
    n, d = X.shape
    ket_qua = np.empty(d)
    for j in range(d):
        y = X[:, j]
        A = np.column_stack([np.ones(n), np.delete(X, j, axis=1)])
        phan_du = y - A @ np.linalg.lstsq(A, y)[0]
        ket_qua[j] = ((y - y.mean()) ** 2).sum() / (phan_du**2).sum()
    return ket_qua
```

Ở phép thử thứ ba, từng *cặp* cột chỉ tương quan vừa phải, nhìn bảng tương quan thì không thấy gì đáng ngờ. VIF nhìn cả nhóm nên bắt được ngay: cột thứ ba gần như bằng tổng hai cột đầu.
````
