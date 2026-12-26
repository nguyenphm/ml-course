---
title: Thể tích dưới một mặt cong
level: vừa
track: toan-ung-dung
lesson: giai-tich-2
minutes: 15
---

Viết `tich_phan_kep(f, a, b, duoi, tren, m)` tính gần đúng

$$
\int_a^b \int_{g(x)}^{h(x)} f(x, y)\,dy\,dx
$$

với `duoi` là $g$ và `tren` là $h$. Dùng **quy tắc điểm giữa**: chia $[a, b]$ thành `m` đoạn, với mỗi điểm giữa $x$ lại chia $[g(x), h(x)]$ thành `m` đoạn, lấy $f$ tại điểm giữa mỗi ô rồi nhân với diện tích ô.

`f(x, y)` nhận cả số lẫn mảng NumPy. Đưa vào một số `x` và một mảng `y` thì nó trả về mảng dài bằng `y`.

```example
round(tich_phan_kep(lambda x, y: x * y**2, 0, 2, lambda x: 0, lambda x: 1, 200), 4)
# → 0.6667
```

```starter
import numpy as np


def tich_phan_kep(f, a: float, b: float, duoi, tren, m: int) -> float:
    ...
```

```tests
import numpy as np
case(tich_phan_kep, lambda x, y: x * y**2, 0, 2, lambda x: 0, lambda x: 1, 200, expected=2/3, tol=1e-4, label="hình chữ nhật")
case(tich_phan_kep, lambda x, y: x + y, 0, 1, lambda x: 0, lambda x: 1 - x, 300, expected=1/3, tol=1e-4, label="tam giác x + y ≤ 1")
case(tich_phan_kep, lambda x, y: np.exp(x**2) + 0 * y, 0, 1, lambda x: 0, lambda x: x, 400, expected=0.8591409142, tol=1e-4, label="bài đổi thứ tự")
case(tich_phan_kep, lambda x, y: x**2 + y**2, -2, 2, lambda x: -np.sqrt(4 - x**2), lambda x: np.sqrt(4 - x**2), 600, expected=8 * np.pi, tol=1e-2, label="hình tròn bán kính 2", hidden=True)
case(tich_phan_kep, lambda x, y: 0 * y + 1, 0, 3, lambda x: 1, lambda x: 5, 10, expected=12.0, tol=1e-9, label="diện tích hình chữ nhật", hidden=True)
```

```hint
Các điểm giữa của $[u, v]$ chia thành $m$ đoạn: `u + (np.arange(m) + 0.5) * (v - u) / m`.
```

```hint
Chiều cao của mỗi dải là `tren(x) - duoi(x)`, khác nhau theo $x$. Vì vậy phải nhân bề rộng của ô ngay trong vòng lặp.
```

````solution
```python
import numpy as np


def tich_phan_kep(f, a: float, b: float, duoi, tren, m: int) -> float:
    giua = (np.arange(m) + 0.5) / m              # điểm giữa trên [0, 1]
    dx, tong = (b - a) / m, 0.0
    for x in a + giua * (b - a):
        g, h = duoi(x), tren(x)
        dy = (h - g) / m
        tong += np.sum(f(x, g + giua * (h - g))) * dy
    return float(tong * dx)
```

Chia ô thì hai chiều cần $m^2$ điểm, mười chiều cần $m^{10}$ điểm. Vì vậy từ khoảng năm chiều trở lên người ta chuyển sang [Monte Carlo](/lesson/monte-carlo-va-chuoi-markov), nơi sai số không phụ thuộc số chiều.
````
