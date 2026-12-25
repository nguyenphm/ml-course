---
title: Đạo hàm bằng số
level: dễ
track: toan-ung-dung
lesson: gioi-han-dao-ham-tich-phan
minutes: 8
---

Viết `dao_ham(f, x, h)` tính gần đúng đạo hàm của hàm `f` tại `x` bằng sai phân trung tâm:

$$
f'(x) \approx \frac{f(x + h) - f(x - h)}{2h}
$$

```starter
def dao_ham(f, x: float, h: float = 1e-5) -> float:
    ...
```

```tests
import math
case(dao_ham, lambda x: x**2, 3.0, expected=6.0, tol=1e-4, label="x² tại 3")
case(dao_ham, math.sin, 0.0, expected=1.0, tol=1e-4, label="sin tại 0")
case(dao_ham, lambda x: x**3, 1.0, kwargs={"h": 0.1}, expected=3.01, label="x³ tại 1 với h = 0,1")
case(dao_ham, math.exp, 1.0, expected=math.e, tol=1e-4, label="e^x tại 1", hidden=True)
```

```hint
Chỉ một dòng. Để ý cặp ngoặc ở mẫu số: `/ (2 * h)`.
```

````solution
```python
def dao_ham(f, x: float, h: float = 1e-5) -> float:
    return (f(x + h) - f(x - h)) / (2 * h)
```

Chọn `h` quá nhỏ, ví dụ `1e-15`, thì kết quả tệ đi vì máy phải trừ hai số gần như bằng nhau. `1e-5` là mức dung hòa tốt cho `float64`.
````
