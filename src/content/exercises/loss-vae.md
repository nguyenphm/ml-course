---
title: Hai lực kéo trong loss của VAE
level: vừa
track: deep-learning
lesson: autoencoder-vae-gan
minutes: 20
---

Bộ mã hóa của VAE đưa ra `mu` và `log_var` (log của phương sai), bộ giải mã đưa ra ảnh dựng lại `x_hat` với mỗi điểm từ 0 tới 1. Viết `loss_vae(x, x_hat, mu, log_var, beta)` trả về bộ ba `(dựng lại, KL, tổng)`:

- **Dựng lại**: cross-entropy từng điểm ảnh, **cộng** theo các điểm của một ảnh rồi **lấy trung bình** qua các ảnh. Trước khi lấy log, chặn `x_hat` vào khoảng từ `1e-7` tới `1 - 1e-7`.
- **KL**: với mỗi ảnh là $\frac{1}{2} \sum_j (\mu_j^2 + \sigma_j^2 - \log \sigma_j^2 - 1)$, rồi lấy trung bình qua các ảnh.
- **Tổng**: dựng lại cộng `beta` lần KL.

`x`, `x_hat` có shape $(n \times d)$, còn `mu`, `log_var` có shape $(n \times k)$.

```example
r = loss_vae(np.array([[1.0, 0.0]]), np.array([[0.5, 0.5]]), np.zeros((1, 1)), np.zeros((1, 1)), 1.0)
tuple(round(v, 4) for v in r)
# → (1.3863, 0.0, 1.3863)
```

```starter
import numpy as np


def loss_vae(x: np.ndarray, x_hat: np.ndarray, mu: np.ndarray,
             log_var: np.ndarray,
             beta: float) -> tuple[float, float, float]:
    ...
```

```tests
import numpy as np

case(loss_vae, np.array([[1.0, 0.0]]), np.array([[0.5, 0.5]]), np.zeros((1, 1)), np.zeros((1, 1)), 1.0, expected=(1.3862943, 0.0, 1.3862943), tol=1e-6)
case(loss_vae, np.array([[1.0, 0.0], [0.0, 1.0]]), np.array([[0.9, 0.2], [0.4, 0.7]]), np.array([[2.0, 0.0], [0.0, 0.0]]), np.array([[0.0, 0.0], [0.0, np.log(9.0)]]), 0.5, expected=(0.5980023, 2.4506939, 1.8233492), tol=1e-6, label="hai ảnh, hai chiều ẩn")
case(loss_vae, np.array([[1.0, 0.0]]), np.array([[1.0, 0.0]]), np.array([[1.0]]), np.array([[-1.0]]), 1.0, expected=(0.0000002, 0.6839397, 0.6839399), tol=1e-6, label="dựng lại hoàn hảo thì không được ra nan")
def _lo():
    r = np.random.default_rng(3)
    return r.random((5, 8)), r.random((5, 8)), r.normal(size=(5, 3)), r.normal(size=(5, 3))
case(loss_vae, *_lo(), 4.0, expected=(7.5319997, 1.8682474, 15.0049894), tol=1e-6, label="lô 5 ảnh, beta = 4", hidden=True)
```

```hint
Cộng theo `axis=1` trước, `.mean()` sau. Nếu bạn lấy trung bình cả ma trận ngay từ đầu, phần dựng lại sẽ nhỏ đi `d` lần còn KL thì không, và cán cân giữa hai lực bị lệch.
```

````solution
```python
import numpy as np


def loss_vae(x: np.ndarray, x_hat: np.ndarray, mu: np.ndarray,
             log_var: np.ndarray,
             beta: float) -> tuple[float, float, float]:
    p = np.clip(x_hat, 1e-7, 1 - 1e-7)
    ce = -(x * np.log(p) + (1 - x) * np.log(1 - p))
    dung_lai = ce.sum(axis=1).mean()
    tung_chieu = mu**2 + np.exp(log_var) - log_var - 1
    kl = 0.5 * tung_chieu.sum(axis=1).mean()
    return float(dung_lai), float(kl), float(dung_lai + beta * kl)
```

Bộ mã hóa đưa ra log của phương sai, không đưa thẳng phương sai, vì log nhận giá trị nào cũng được, còn phương sai thì không được âm.

Lỗi hay gặp nhất là lấy trung bình theo điểm ảnh ở phần dựng lại. Khi đó, đặt `beta = 1` thật ra là đang dùng beta lớn gấp `d` lần, và KL bị ép về 0 mà bạn không hiểu vì sao.
````
