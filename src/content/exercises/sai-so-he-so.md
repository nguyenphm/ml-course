---
title: Hệ số này đáng tin tới đâu?
level: vừa
track: ml-tu-dau
lesson: hoi-quy-tuyen-tinh
minutes: 25
---

Hồi quy tuyến tính cho ra hệ số 3,2 cho cột diện tích. Lấy bộ dữ liệu khác thì nó sẽ dao động trong khoảng nào?

Viết `he_so(X, y)`: `X` là ma trận $(n \times d)$ chưa có cột 1, bạn tự thêm hệ số chặn vào **đầu**. Trả về hai mảng dài $d + 1$: các hệ số, và **sai số chuẩn** của chúng:

$$
\hat\sigma^2 = \frac{\lVert \mathbf{y} - \mathbf{X}\hat{\mathbf{w}} \rVert^2}{n - d - 1}, \qquad
\operatorname{se}(\hat w_j) = \hat\sigma \sqrt{\bigl[(\mathbf{X}^\top\mathbf{X})^{-1}\bigr]_{jj}}
$$

```example
w, se = he_so([[0], [1], [2], [3]], [1, 3, 4, 8])
w
# → np.array([0.7, 2.2])

se
# → np.array([0.7937, 0.4243])
```

```starter
import numpy as np


def he_so(X, y) -> tuple[np.ndarray, np.ndarray]:
    ...
```

```tests
import numpy as np

case(he_so, [[0], [1], [2], [3]], [1, 3, 4, 8], expected=(np.array([0.7, 2.2]), np.array([0.7937254, 0.42426407])), tol=1e-6)
case(he_so, [[0], [1], [2]], [1, 3, 5], expected=(np.array([1.0, 2.0]), np.array([0.0, 0.0])), tol=1e-6, label="nằm đúng trên đường thẳng")
rng = np.random.default_rng(0)
X = rng.normal(size=(100, 2))
sach = 1 + X @ [2.0, -1.0]
nhieu = rng.normal(size=100)


def ti_so():
    return he_so(X, sach + 2 * nhieu)[1] / he_so(X, sach + nhieu)[1]


case(ti_so, expected=np.full(3, 2.0), tol=1e-6, label="nhiễu gấp đôi thì sai số chuẩn gấp đôi")


def bao_phu():
    r, trung = np.random.default_rng(1), 0
    X = r.normal(size=(60, 1))
    for _ in range(1000):
        w, se = he_so(X, 3 * X[:, 0] + r.normal(size=60))
        trung += abs(w[1] - 3) < 2.0 * se[1]
    return trung / 1000


case(bao_phu, check=lambda t: 0.93 < t < 0.97, label="khoảng hai sai số chuẩn chứa hệ số thật khoảng 95% số lần", hidden=True)
```

```hint
Tính `nghich = np.linalg.inv(X.T @ X)` một lần, dùng nó cho cả hệ số lẫn sai số chuẩn. `np.diag(nghich)` lấy đường chéo.
```

```hint
Chia cho $n - d - 1$ chứ không phải $n$: đã tốn $d + 1$ con số để khớp đường thẳng, phần dư nhỏ hơn nhiễu thật một chút.
```

````solution
```python
import numpy as np


def he_so(X, y) -> tuple[np.ndarray, np.ndarray]:
    X = np.column_stack([np.ones(len(X)), np.asarray(X, float)])
    y = np.asarray(y, float)
    n, cot = X.shape
    nghich = np.linalg.inv(X.T @ X)
    w = nghich @ X.T @ y
    phuong_sai = ((y - X @ w) ** 2).sum() / (n - cot)
    return w, np.sqrt(phuong_sai * np.diag(nghich))
```

Lấy hệ số chia cho sai số chuẩn ra **thống kê t**. Quá 2 thì hệ số khá chắc là khác 0. Khoảng tin cậy 95% xấp xỉ là hệ số cộng trừ hai lần sai số chuẩn.

Hai cột gần giống nhau làm $(\mathbf{X}^\top\mathbf{X})^{-1}$ phình to, sai số chuẩn phình theo: mô hình biết *tổng* ảnh hưởng của hai cột, nhưng không biết chia cho ai. scikit-learn không cho con số này, muốn có thì dùng `statsmodels`.
````
