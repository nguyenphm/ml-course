---
title: Hai đống ảnh lệch nhau bao xa?
level: khó
track: deep-learning
lesson: autoencoder-vae-gan
minutes: 30
---

FID so hai đống vector đặc trưng bằng trung bình và ma trận hiệp phương sai:

$$
\lVert \boldsymbol{\mu}_a - \boldsymbol{\mu}_b \rVert^2 + \operatorname{tr}(\boldsymbol{\Sigma}_a) + \operatorname{tr}(\boldsymbol{\Sigma}_b) - 2 \operatorname{tr}\!\left( (\boldsymbol{\Sigma}_a \boldsymbol{\Sigma}_b)^{1/2} \right)
$$

Viết `frechet(A, B)` với `A` $(n_a \times m)$ và `B` $(n_b \times m)$. Dùng `np.cov` (chia cho $n - 1$).

Không cần tính căn bậc hai của cả ma trận: vết của $(\boldsymbol{\Sigma}_a \boldsymbol{\Sigma}_b)^{1/2}$ bằng **tổng căn bậc hai các trị riêng** của $\boldsymbol{\Sigma}_a \boldsymbol{\Sigma}_b$. Trị riêng có thể mang phần ảo rất nhỏ hoặc âm rất nhỏ do làm tròn: lấy phần thực và chặn dưới ở 0.

```example
A = np.array([[0.0, 0.0], [2.0, 0.0], [0.0, 2.0], [2.0, 2.0]])
round(frechet(A, A + 3), 4)
# → 18.0
```

```starter
import numpy as np


def frechet(A: np.ndarray, B: np.ndarray) -> float:
    ...
```

```tests
import numpy as np

_A = np.array([[0.0, 0.0], [2.0, 0.0], [0.0, 2.0], [2.0, 2.0]])
case(frechet, _A, _A + 3, expected=18.0, tol=1e-6, label="chỉ dời đi, không đổi hình")
case(frechet, _A, _A * 2, expected=4.6666667, tol=1e-6, label="phóng to gấp đôi")
case(frechet, _A, _A, expected=0.0, tol=1e-6, label="hai đống giống hệt nhau")
def _hai_dong():
    r = np.random.default_rng(0)
    P = r.normal(size=(200, 4))
    return P, r.normal(size=(150, 4)) @ r.normal(size=(4, 4)) + 0.5
case(frechet, *_hai_dong(), expected=8.0440120, tol=1e-5, label="bốn đặc trưng, hai đám mây khác hình")
_P = _hai_dong()[0]
case(frechet, _P, np.tile(_P[:1], (50, 1)), expected=4.6422789, tol=1e-5, label="mô hình chỉ vẽ mãi một ảnh", hidden=True)
```

```hint
`np.cov` coi mỗi **hàng** là một biến, nên phải đưa vào `A.T`. Trị riêng của ma trận không đối xứng thì dùng `np.linalg.eigvals`, không dùng `eigvalsh`.
```

````solution
```python
import numpy as np


def frechet(A: np.ndarray, B: np.ndarray) -> float:
    lech = ((A.mean(axis=0) - B.mean(axis=0)) ** 2).sum()
    Sa, Sb = np.cov(A.T), np.cov(B.T)
    tri_rieng = np.linalg.eigvals(Sa @ Sb).real.clip(0)
    chung = np.sqrt(tri_rieng).sum()
    return float(lech + np.trace(Sa) + np.trace(Sb) - 2 * chung)
```

Test cuối là một mô hình bị mode collapse nặng: 50 lần vẽ ra đúng một ảnh. Hiệp phương sai của nó bằng 0, nên công thức chỉ còn độ lệch trung bình cộng với toàn bộ độ đa dạng của ảnh thật mà nó đã đánh mất. Điểm vẫn xấu dù từng ảnh một thì hoàn hảo.
````
