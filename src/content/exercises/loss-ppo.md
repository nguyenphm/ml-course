---
title: Loss có dây giữ của PPO
level: vừa
track: deep-learning
lesson: policy-gradient
minutes: 15
---

PPO cho học nhiều lượt trên cùng dữ liệu, nhưng thôi đẩy một mẫu khi xác suất của nó đã đổi quá tay:

$$
\mathcal{L} = - \frac{1}{n} \sum_{i=1}^{n} \min \Bigl( \rho_i \hat{A}_i,\; \mathrm{clip}(\rho_i,\, 1 - \varepsilon,\, 1 + \varepsilon)\, \hat{A}_i \Bigr),
\qquad
\rho_i = \frac{\pi_{\mathrm{new}}(a_i)}{\pi_{\mathrm{old}}(a_i)}
$$

- $\hat{A}_i$: lợi thế của mẫu $i$. $\rho_i$: xác suất mới chia xác suất cũ của hành động đã làm. $\varepsilon$: độ rộng cho phép, thường 0,2.

Viết `loss_ppo(log_moi, log_cu, loi_the, eps)`. Hai tham số đầu là **log** xác suất, mảng $(n)$. Trả về một số thực.

```example
# xác suất tăng từ 0.5 lên 0.6, đúng bằng mép cho phép
round(loss_ppo(np.log([0.6]), np.log([0.5]), np.array([2.0]), 0.2), 3)
# → -2.4
# tăng lên tận 0.9 cũng không được thêm điểm nào
round(loss_ppo(np.log([0.9]), np.log([0.5]), np.array([2.0]), 0.2), 3)
# → -2.4
```

```starter
import numpy as np


def loss_ppo(log_moi: np.ndarray, log_cu: np.ndarray, loi_the: np.ndarray,
             eps: float) -> float:
    ...
```

```tests
import numpy as np

case(loss_ppo, np.log([0.6]), np.log([0.5]), np.array([2.0]), 0.2, expected=-2.4, tol=1e-6, label="việc tốt, tăng đúng 20%")
case(loss_ppo, np.log([0.9]), np.log([0.5]), np.array([2.0]), 0.2, expected=-2.4, tol=1e-6, label="việc tốt, tăng quá tay")
case(loss_ppo, np.log([0.9]), np.log([0.5]), np.array([-2.0]), 0.2, expected=3.6, tol=1e-6, label="việc dở mà lại tăng: phạt đủ, không cắt")
case(loss_ppo, np.log([0.1]), np.log([0.5]), np.array([-2.0]), 0.2, expected=1.6, tol=1e-6, label="việc dở, giảm quá tay")
case(loss_ppo, np.log([0.1]), np.log([0.5]), np.array([2.0]), 0.2, expected=-0.4, tol=1e-6, label="việc tốt mà lại giảm: phải kéo lại")
case(loss_ppo, np.log([0.6, 0.9, 0.1, 0.5]), np.log([0.5, 0.5, 0.5, 0.5]), np.array([1.0, 2.0, -1.0, 0.5]), 0.2, expected=-0.825, tol=1e-6, label="lô bốn mẫu", hidden=True)
```

```hint
Tính tỉ số bằng `np.exp(log_moi - log_cu)`, đừng lấy `np.exp` từng cái rồi chia: với xác suất rất nhỏ thì cả hai thành 0.
```

```hint
Lấy `min` của hai tích, không phải tích với `min` của hai tỉ số. Hai cách khác nhau khi lợi thế âm.
```

````solution
```python
import numpy as np


def loss_ppo(log_moi: np.ndarray, log_cu: np.ndarray, loi_the: np.ndarray,
             eps: float) -> float:
    ti_so = np.exp(log_moi - log_cu)
    cat = np.clip(ti_so, 1 - eps, 1 + eps)
    return float(-np.minimum(ti_so * loi_the, cat * loi_the).mean())
```

Hàm này **không đối xứng**, và đó là chủ ý. Đi đúng hướng mà quá tay thì bị cắt, đạo hàm bằng 0. Đi **sai** hướng (việc dở lại tăng xác suất, việc tốt lại giảm) thì không cắt gì cả, để đạo hàm còn đủ sức kéo về. Hai bài kiểm tra "việc dở mà lại tăng" và "việc tốt mà lại giảm" bắt đúng lỗi viết `clip` mà quên `min`.
````
