---
title: Loss khi chưng cất
level: vừa
track: deep-learning
lesson: nen-mo-hinh
minutes: 20
---

Viết `loss_chung_cat(z_tro, z_thay, y, T, lam)` tính loss khi một mô hình nhỏ học theo mô hình lớn, lấy trung bình trên cả lô:

$$
\mathcal{L} = (1 - \lambda)\, \mathrm{CE} + \lambda\, T^2\, \mathrm{KL}
$$

- `z_tro`, `z_thay`: mảng $(n \times C)$, logit của trò và của thầy. `y`: mảng $n$ số nguyên, nhãn thật.
- CE: cross-entropy giữa nhãn thật và softmax của trò ở nhiệt độ **1**.
- KL: $\sum_c p_c \log (p_c / q_c)$ với $p$ là softmax của **thầy** và $q$ là softmax của **trò**, cả hai ở nhiệt độ $T$.
- Dùng logarit tự nhiên. Logit có thể tới hàng nghìn, kết quả vẫn phải là một số hữu hạn.

```example
round(loss_chung_cat(np.array([[2.0, 0.0]]), np.array([[2.0, 0.0]]), np.array([0]), 4.0, 0.5), 4)
# → 0.0635
```

```starter
import numpy as np


def loss_chung_cat(z_tro: np.ndarray, z_thay: np.ndarray, y: np.ndarray,
                   T: float, lam: float) -> float:
    ...
```

```tests
import numpy as np

_a = np.array([[2.0, 0.0]])
_t = np.array([[1.0, 2.0, 0.5], [0.0, -1.0, 3.0]])
_g = np.array([[4.0, 6.0, -1.0], [2.0, 0.0, 9.0]])
_y = np.array([1, 2])
case(loss_chung_cat, _a, _a, np.array([0]), 4.0, 0.5, expected=0.5 * float(np.log1p(np.exp(-2.0))), tol=1e-9, label="trò giống hệt thầy thì KL bằng 0")
case(loss_chung_cat, _t, _g, _y, 1.0, 0.0, expected=0.265126343933, tol=1e-9, label="lam = 0, chỉ còn cross-entropy")
case(loss_chung_cat, _t, _g, _y, 3.0, 1.0, expected=1.427306396172, tol=1e-9, label="lam = 1, T = 3, chỉ còn KL nhân T bình phương")
case(loss_chung_cat, _t, _g, _y, 3.0, 0.7, expected=1.0786523805, tol=1e-9)
case(loss_chung_cat, _g, _t, _y, 3.0, 1.0, expected=1.946067130125, tol=1e-9, label="đổi vai thầy trò thì KL khác", hidden=True)
case(loss_chung_cat, np.array([[3000.0, 0.0]]), np.array([[3000.0, 0.0]]), np.array([1]), 1.0, 0.5, expected=1500.0, tol=1e-6, label="logit rất lớn", hidden=True)
```

```hint
Viết hàm `log_softmax(z, T)`: chia cho `T`, trừ đi số lớn nhất của mỗi hàng, rồi trừ `log` của tổng `exp`. Có logarit sẵn thì không bao giờ phải tính `log(0)`.
```

```hint
Với `lp` và `lq` là log-softmax của thầy và của trò, KL mỗi hàng là `(np.exp(lp) * (lp - lq)).sum(axis=1)`.
```

````solution
```python
import numpy as np


def loss_chung_cat(z_tro: np.ndarray, z_thay: np.ndarray, y: np.ndarray,
                   T: float, lam: float) -> float:
    def log_softmax(z: np.ndarray, T: float) -> np.ndarray:
        z = (z - z.max(axis=1, keepdims=True)) / T
        return z - np.log(np.exp(z).sum(axis=1, keepdims=True))

    ce = -log_softmax(z_tro, 1.0)[np.arange(len(y)), y].mean()
    lp, lq = log_softmax(z_thay, T), log_softmax(z_tro, T)
    kl = (np.exp(lp) * (lp - lq)).sum(axis=1).mean()
    return float((1 - lam) * ce + lam * T**2 * kl)
```

Trong PyTorch, `F.kl_div(log_q, log_p, log_target=True, reduction="batchmean")` nhận **log của trò trước, thầy sau**. Đảo thứ tự thì code vẫn chạy và vẫn ra số, nên đây là lỗi rất hay gặp.
````
