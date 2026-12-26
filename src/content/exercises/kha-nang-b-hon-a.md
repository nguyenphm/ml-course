---
title: Khả năng B hơn A
level: khó
track: toan-ung-dung
lesson: suy-luan-bayes
minutes: 30
---

Hai nút đặt hàng, nút A được bấm $k_A$ lần trong $n_A$ lượt xem, nút B được bấm $k_B$ lần trong $n_B$ lượt. Prior của cả hai tỉ lệ là phẳng, tức $\mathrm{Beta}(1, 1)$. Viết `kha_nang(k_a, n_a, k_b, n_b)` trả về xác suất tỉ lệ thật của B lớn hơn của A.

Đừng rút số ngẫu nhiên, vì kết quả sẽ đổi theo mỗi lần chạy. Hãy chia đoạn từ 0 tới 1 thành lưới, tính hai posterior trên lưới, rồi cộng:

$$
P(\theta_B > \theta_A) \approx \sum_{j} p_B(\theta_j) \, P(\theta_A < \theta_j)
$$

Kết quả được phép lệch 0,002.

```example
round(kha_nang(8, 10, 9, 10), 2)
# → 0.71
```

```starter
import numpy as np


def kha_nang(k_a: int, n_a: int, k_b: int, n_b: int) -> float:
    ...
```

```tests
case(kha_nang, 8, 10, 9, 10, expected=0.70677, tol=2e-3)
case(kha_nang, 50, 100, 50, 100, expected=0.5, tol=2e-3, label="hai bên như nhau")
case(kha_nang, 0, 0, 0, 0, expected=0.5, tol=2e-3, label="chưa có dữ liệu gì")
case(kha_nang, 3, 3, 190, 200, expected=0.80069, tol=2e-3, label="3 trên 3 chưa chắc hơn 190 trên 200")
case(kha_nang, 200, 4000, 232, 4000, expected=0.94313, tol=2e-3, label="hai nút trong bài học")
case(kha_nang, 12000, 100000, 12400, 100000, expected=0.99686, tol=2e-3, label="rất nhiều dữ liệu, lũy thừa sẽ tràn", hidden=True)
```

```hint
Với trăm nghìn lượt xem, $\theta^{k}$ nhỏ tới mức máy làm tròn thành 0. Hãy tính trên thang log: $k \log\theta + (n - k)\log(1 - \theta)$, trừ đi giá trị lớn nhất rồi mới lấy `np.exp`. Lấy điểm giữa của mỗi ô để tránh `log(0)`.
```

````solution
```python
import numpy as np


def kha_nang(k_a: int, n_a: int, k_b: int, n_b: int) -> float:
    o = 4000
    t = (np.arange(o) + 0.5) / o  # điểm giữa của mỗi ô

    def posterior(k: int, n: int) -> np.ndarray:
        log_p = k * np.log(t) + (n - k) * np.log(1 - t)
        p = np.exp(log_p - log_p.max())
        return p / p.sum()

    a, b = posterior(k_a, n_a), posterior(k_b, n_b)
    # A nằm dưới ô j: mọi ô bên trái, cộng nửa ô j
    duoi = np.cumsum(a) - a / 2
    return float(b @ duoi)
```

Vì sao chỉ lấy nửa ô $j$? Khi cả hai cùng rơi vào một ô, khả năng bên nào hơn là năm mươi năm mươi. Bỏ chi tiết này thì hai nút giống hệt nhau sẽ cho kết quả hơi lệch khỏi 0,5.
````
