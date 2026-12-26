---
title: Cột này nói được bao nhiêu về nhãn?
level: vừa
track: toan-ung-dung
lesson: ly-thuyet-thong-tin
minutes: 20
---

**Thông tin tương hỗ** đo xem biết cột này thì bớt mù mờ về cột kia bao nhiêu:

$$
I(X; Y) = \sum_{x, y} p(x, y) \log_2 \frac{p(x, y)}{p(x)\, p(y)}
$$

Viết `thong_tin(bang)`: `bang[i][j]` là số lần gặp $X = i$ cùng với $Y = j$. Trả về $I(X; Y)$, đơn vị bit. Ô bằng 0 thì đóng góp 0.

```example
thong_tin([[50, 0], [0, 50]])
# → 1.0
```

Biết $X$ là biết luôn $Y$, vốn là một câu hỏi có hay không, đúng 1 bit.

```starter
import numpy as np


def thong_tin(bang) -> float:
    ...
```

```tests
case(thong_tin, [[50, 0], [0, 50]], expected=1.0, tol=1e-9)
case(thong_tin, [[25, 25], [25, 25]], expected=0.0, tol=1e-9, label="hai cột không liên quan")
case(thong_tin, [[10, 20, 30], [20, 40, 60]], expected=0.0, tol=1e-9, label="hàng này gấp đôi hàng kia, vẫn độc lập")
case(thong_tin, [[30, 10], [10, 50]], expected=0.2564, tol=1e-3)
case(thong_tin, [[7, 0, 0, 0], [0, 7, 0, 0], [0, 0, 7, 0], [0, 0, 0, 7]], expected=2.0, tol=1e-9, label="bốn loại, trùng khít")
case(thong_tin, [[1, 1], [1, 1], [0, 0]], expected=0.0, tol=1e-9, label="có một hàng toàn 0")
```

```hint
Chia cả bảng cho tổng để ra $p(x, y)$. Cộng theo hàng ra $p(x)$, cộng theo cột ra $p(y)$. Tích ngoài của hai dãy đó là bảng "nếu độc lập thì sẽ thế này".
```

```hint
Chỉ tính ở những ô có $p(x, y) > 0$, để khỏi gặp $\log 0$ và chia cho 0.
```

````solution
```python
import numpy as np


def thong_tin(bang) -> float:
    p = np.asarray(bang, dtype=float)
    p = p / p.sum()
    doc_lap = np.outer(p.sum(1), p.sum(0))   # nếu X và Y độc lập
    co = p > 0
    return float((p[co] * np.log2(p[co] / doc_lap[co])).sum())
```

Đây chính là KL từ bảng thật tới bảng "nếu độc lập", và cũng đúng bằng *information gain* mà [cây quyết định](/lesson/cay-quyet-dinh-va-ensemble) dùng để chọn câu hỏi.

So với hệ số tương quan, nó bắt được cả quan hệ không thẳng. Đổi lại, nó luôn hơi dương trên dữ liệu thật, dù hai cột chẳng liên quan. Cột có càng nhiều giá trị khác nhau thì phần dương giả càng lớn, mã khách hàng là ví dụ cực đoan nhất.
````
