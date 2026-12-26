---
title: Một bước policy gradient
level: vừa
track: deep-learning
lesson: policy-gradient
minutes: 20
---

Có $K$ kiểu pha cà phê. Chính sách là softmax của một vector điểm $\boldsymbol{\theta}$ $(K)$. Bạn pha $n$ ly, ghi lại kiểu đã pha $a_i$ và điểm khách chấm $r_i$. Hãy cập nhật $\boldsymbol{\theta}$ đúng một bước, có mốc:

$$
\boldsymbol{\theta} \leftarrow \boldsymbol{\theta} + \eta \cdot \frac{1}{n} \sum_{i=1}^{n} (r_i - \bar{r})\, \nabla_{\boldsymbol{\theta}} \log \pi(a_i),
\qquad
\nabla_{\boldsymbol{\theta}} \log \pi(a) = \mathbf{e}_a - \boldsymbol{\pi}
$$

- $\boldsymbol{\pi} = \mathrm{softmax}(\boldsymbol{\theta})$: xác suất của từng kiểu, $(K)$. $\mathbf{e}_a$: vector có số 1 ở vị trí $a$, còn lại là 0, $(K)$. $\bar{r}$: điểm trung bình của $n$ ly. $\eta$: tốc độ học.

Viết `mot_buoc(theta, hanh_dong, diem, lr)`, trả về $\boldsymbol{\theta}$ mới. Không sửa mảng `theta` được đưa vào. Điểm trong $\boldsymbol{\theta}$ có thể lên tới 1.000, nên hãy tính softmax cho khỏi tràn số.

```example
mot_buoc(np.zeros(3), np.array([0, 1, 2]), np.array([1.0, 2.0, 3.0]), 1.0).round(3).tolist()
# → [-0.333, 0.0, 0.333]
# cộng 100 điểm cho mọi ly thì kết quả không đổi
mot_buoc(np.zeros(3), np.array([0, 1, 2]), np.array([101.0, 102.0, 103.0]), 1.0).round(3).tolist()
# → [-0.333, 0.0, 0.333]
```

```starter
import numpy as np


def mot_buoc(theta: np.ndarray, hanh_dong: np.ndarray, diem: np.ndarray,
             lr: float) -> np.ndarray:
    ...
```

```tests
import numpy as np

case(mot_buoc, np.zeros(3), np.array([0, 1, 2]), np.array([1.0, 2.0, 3.0]), 1.0, expected=np.array([-0.333333, 0.0, 0.333333]), tol=1e-5, label="mỗi kiểu pha một ly")
case(mot_buoc, np.zeros(3), np.array([0, 1, 2]), np.array([101.0, 102.0, 103.0]), 1.0, expected=np.array([-0.333333, 0.0, 0.333333]), tol=1e-5, label="cộng 100 điểm cho mọi ly")
case(mot_buoc, np.array([1.0, 0.0, -1.0]), np.array([0, 0, 2, 1]), np.array([2.0, 1.0, 5.0, 0.0]), 0.5, expected=np.array([0.875, -0.25, -0.625]), tol=1e-6)
case(mot_buoc, np.array([1000.0, 0.0]), np.array([0, 1]), np.array([1.0, 3.0]), 0.1, expected=np.array([999.95, 0.05]), tol=1e-6, label="điểm rất lớn, coi chừng tràn số")
case(mot_buoc, np.array([0.3, -0.2, 0.1, 0.9]), np.random.default_rng(0).integers(0, 4, 12), np.arange(12.0), 0.2, expected=np.array([0.366667, -0.266667, 0.041667, 0.958333]), tol=1e-5, label="12 ly, 4 kiểu", hidden=True)
```

```hint
`np.eye(K)[hanh_dong]` tạo ngay ma trận $(n \times K)$, mỗi hàng là một $\mathbf{e}_a$.
```

```hint
Trừ số lớn nhất của `theta` trước khi lấy `np.exp` thì không bao giờ tràn, mà xác suất không đổi.
```

````solution
```python
import numpy as np


def mot_buoc(theta: np.ndarray, hanh_dong: np.ndarray, diem: np.ndarray,
             lr: float) -> np.ndarray:
    pi = np.exp(theta - theta.max())
    pi /= pi.sum()
    loi_the = diem - diem.mean()
    log_pi = np.eye(len(theta))[hanh_dong] - pi  # (n, K)
    return theta + lr * (loi_the[:, None] * log_pi).mean(axis=0)
```

Khi mốc là trung bình của chính lô đó, phần $-\boldsymbol{\pi}$ tự triệt tiêu: $\sum_i (r_i - \bar{r}) = 0$, nên $\sum_i (r_i - \bar{r})\, \boldsymbol{\pi} = \mathbf{0}$. Vì vậy trong bài kiểm tra có điểm 1.000, kết quả không hề phụ thuộc vào softmax. Đổi sang mốc khác, ví dụ trung bình trượt của các lô trước, thì phần đó lại quan trọng.

Ví dụ thứ hai là lý do phải có mốc: cộng 100 điểm cho mọi ly không đổi kiểu nào ngon hơn, nên cũng không được làm đổi bước cập nhật.
````
