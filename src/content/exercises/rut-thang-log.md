---
title: Rút siêu tham số trên thang log
level: dễ
track: ml-tu-dau
lesson: chon-mo-hinh-va-do-sieu-tham-so
minutes: 8
---

Viết `rut_log(u, thap, cao)` đổi một số `u` từ 0 tới 1 thành giá trị nằm giữa `thap` và `cao`, sao cho `u` rải đều thì **logarit** của kết quả cũng rải đều.

`u = 0` cho `thap`, `u = 1` cho `cao`, còn `u = 0.5` cho trung bình nhân của hai đầu.

```example
rut_log(0.5, 0.001, 0.1)
# → 0.01
```

```starter
import math


def rut_log(u: float, thap: float, cao: float) -> float:
    ...
```

```tests
case(rut_log, 0.5, 0.001, 0.1, expected=0.01)
case(rut_log, 0.0, 0.0001, 1.0, expected=0.0001)
case(rut_log, 1.0, 0.0001, 1.0, expected=1.0)
case(rut_log, 0.25, 1, 10000, expected=10.0, label="một phần tư đường, tính theo log")
case(rut_log, 0.75, 2, 32, expected=16.0, hidden=True)
```

```hint
Lấy log của hai đầu, đi một đoạn `u` giữa hai số đó, rồi đổi ngược lại bằng hàm mũ. Cơ số nào cũng được, miễn là lấy log và mũ cùng cơ số.
```

````solution
```python
import math


def rut_log(u: float, thap: float, cao: float) -> float:
    a, b = math.log(thap), math.log(cao)
    return math.exp(a + (b - a) * u)
```

Viết cách khác cho gọn: `thap * (cao / thap) ** u`. Đi hết một nửa đường thì giá trị nhân lên $\sqrt{\text{cao} / \text{thap}}$ lần.
````
