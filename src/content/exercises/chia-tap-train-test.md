---
title: Chia tập train và test
level: dễ
track: ml-tu-dau
lesson: overfitting-va-danh-gia-mo-hinh
minutes: 10
---

Viết `chia(n, ti_le_test, rng)` trả về hai mảng chỉ số `(train, test)`. Tập test có `round(n * ti_le_test)` phần tử lấy ngẫu nhiên, hai tập không chung phần tử nào.

```example
train, test = chia(10, 0.2, np.random.default_rng(0))
(len(train), len(test))
# → (8, 2)

sorted([*train, *test])
# → [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
```

```starter
import numpy as np


def chia(n: int, ti_le_test: float, rng) -> tuple:
    ...
```

```tests
import numpy as np
case(chia, 10, 0.2, np.random.default_rng(0), check=lambda k: (len(k[0]), len(k[1])) == (8, 2) or f"cỡ hai tập: {len(k[0])}, {len(k[1])}", label="10 mẫu, 20% test: 8 và 2")
case(chia, 100, 0.25, np.random.default_rng(1), check=lambda k: sorted([*k[0], *k[1]]) == list(range(100)) or "có mẫu bị trùng hoặc bị mất", label="mỗi mẫu nằm ở đúng một tập")
case(chia, 100, 0.25, np.random.default_rng(1), check=lambda k: sorted(k[1]) != list(range(75, 100)) and sorted(k[1]) != list(range(25)) or "tập test không được lấy ngẫu nhiên", label="tập test là ngẫu nhiên", hidden=True)
```

```hint
Xáo toàn bộ chỉ số một lần bằng `rng.permutation(n)` rồi cắt làm hai.
```

````solution
```python
import numpy as np


def chia(n: int, ti_le_test: float, rng) -> tuple:
    thu_tu = rng.permutation(n)
    so_test = round(n * ti_le_test)
    return thu_tu[so_test:], thu_tu[:so_test]
```

Với dữ liệu theo thời gian thì đừng xáo: phải train trên quá khứ và test trên tương lai.
````
