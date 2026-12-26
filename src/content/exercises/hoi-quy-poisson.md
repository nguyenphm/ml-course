---
title: Hồi quy Poisson
level: vừa
track: ml-tu-dau
lesson: hoi-quy-mo-rong
minutes: 20
---

Nhãn là số đếm: số khách, số đơn, số lỗi mỗi ngày. Mô hình đoán trung bình $\mu_i = e^{b + \mathbf{x}_i^\top \mathbf{w}}$.

Viết `hoi_quy_poisson(X, y, so_buoc)` tìm $(b, w_1, \dots, w_d)$ bằng phương pháp Newton. Mỗi bước:

$$
\mathbf{w} \leftarrow \mathbf{w} - \bigl(\mathbf{A}^\top \mathrm{diag}(\boldsymbol{\mu}) \mathbf{A}\bigr)^{-1} \mathbf{A}^\top(\boldsymbol{\mu} - \mathbf{y})
$$

với $\mathbf{A}$: $(n \times (d + 1))$ là $\mathbf{X}$ thêm một cột 1 ở đầu. Xuất phát từ $b = \log(\bar{y})$, các trọng số còn lại bằng 0.

Ví dụ khi `X` chỉ có một cột 0/1 thì $e^b$ đúng bằng trung bình của nhóm 0, còn $e^{w_1}$ là nhóm 1 đông gấp mấy lần nhóm 0.

```starter
import numpy as np


def hoi_quy_poisson(X: np.ndarray, y: np.ndarray,
                    so_buoc: int = 20) -> np.ndarray:
    ...
```

```tests
import numpy as np
nhom = np.array([[0.0], [0.0], [1.0], [1.0]])
case(hoi_quy_poisson, nhom, np.array([1.0, 3.0, 5.0, 7.0]), expected=np.log([2.0, 3.0]), label="hai nhóm, trung bình 2 và 6")
rng = np.random.default_rng(0)
Z = rng.normal(size=(60, 2))
dem = np.exp(0.5 + Z @ np.array([0.3, -0.7]))
case(hoi_quy_poisson, Z, dem, expected=np.array([0.5, 0.3, -0.7]), label="nhãn không nhiễu thì tìm lại đúng hệ số")
case(hoi_quy_poisson, np.zeros((3, 0)), np.array([2.0, 4.0, 6.0]), expected=np.log([4.0]), label="không có cột nào", hidden=True)
```

```hint
Nhân `mu[:, None] * A` để khỏi phải tạo ma trận đường chéo $(n \times n)$.
```

```hint
Đừng tính ma trận nghịch đảo. Dùng `np.linalg.solve(hessian, gradient)`.
```

````solution
```python
import numpy as np


def hoi_quy_poisson(X: np.ndarray, y: np.ndarray,
                    so_buoc: int = 20) -> np.ndarray:
    A = np.column_stack([np.ones(len(y)), X])
    w = np.zeros(A.shape[1])
    w[0] = np.log(y.mean())
    for _ in range(so_buoc):
        mu = np.exp(A @ w)
        gradient = A.T @ (mu - y)
        hessian = A.T @ (mu[:, None] * A)
        w -= np.linalg.solve(hessian, gradient)
    return w
```

Loss này là hàm lồi nên chỉ có một đáy, và Newton tới đó sau vài bước.
````
