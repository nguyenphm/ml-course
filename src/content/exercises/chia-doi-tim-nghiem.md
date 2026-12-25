---
title: Tìm nghiệm bằng cách chia đôi
level: dễ
track: toan-ung-dung
lesson: gioi-han-dao-ham-tich-phan
minutes: 10
---

Hàm `f` liên tục, `f(a)` và `f(b)` trái dấu, nên chắc chắn có nghiệm ở giữa. Viết `tim_nghiem(f, a, b)` bằng cách liên tục chia đôi khoảng, trả về nghiệm sai không quá $10^{-9}$.

```starter
def tim_nghiem(f, a: float, b: float) -> float:
    ...
```

```tests
import math
case(tim_nghiem, lambda x: x**2 - 2, 0, 2, expected=1.4142135624, tol=1e-8, label="x² = 2 trên [0, 2]")
case(tim_nghiem, lambda x: 10 - 4 * x, 0, 5, expected=2.5, tol=1e-8, label="hàm giảm: 10 − 4x = 0")
case(tim_nghiem, lambda x: math.cos(x) - x, 0, 1, expected=0.7390851332, tol=1e-8, label="cos x = x", hidden=True)
```

```hint
Tính `f` ở điểm giữa. Nghiệm nằm ở nửa nào mà hai đầu vẫn trái dấu.
```

````solution
```python
def tim_nghiem(f, a: float, b: float) -> float:
    fa = f(a)
    while b - a > 1e-10:
        giua = (a + b) / 2
        fg = f(giua)
        if fa * fg <= 0:                         # đổi dấu ở nửa trái
            b = giua
        else:
            a, fa = giua, fg
    return (a + b) / 2
```

Mỗi bước loại một nửa khoảng, y hệt tìm kiếm nhị phân. Chậm hơn Newton nhưng không bao giờ chạy lạc.
````
