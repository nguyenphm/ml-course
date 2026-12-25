---
title: Chia dữ liệu thành từng lô
level: dễ
track: numpy
lesson: numpy-va-vectorization
minutes: 10
---

Viết `chia_lo(X, y, kich_thuoc, rng)`: xáo trộn ngẫu nhiên rồi chia thành các lô. Trả về list các cặp `(X_lo, y_lo)`. Lô cuối có thể nhỏ hơn. `X` và `y` phải luôn khớp với nhau sau khi xáo.

`rng` là bộ sinh số ngẫu nhiên của NumPy, dùng `rng.permutation(n)` để lấy thứ tự mới.

```example
X, y = np.arange(20).reshape(10, 2), np.arange(10)
cac_lo = chia_lo(X, y, 4, np.random.default_rng(0))
[X_lo.shape for X_lo, y_lo in cac_lo]
# → [(4, 2), (4, 2), (2, 2)]
```

```starter
import numpy as np


def chia_lo(X, y, kich_thuoc: int, rng) -> list:
    ...
```

```tests
import numpy as np
_X = np.arange(20).reshape(10, 2); _y = np.arange(10)
case(chia_lo, _X, _y, 4, np.random.default_rng(0), check=lambda L: [len(b) for _, b in L] == [4, 4, 2] or f"độ dài các lô: {[len(b) for _, b in L]}", label="10 mẫu, lô 4: độ dài 4, 4, 2")
case(chia_lo, _X, _y, 4, np.random.default_rng(0), check=lambda L: all((a[:, 0] == 2 * b).all() for a, b in L) or "X và y không còn khớp nhau", label="X và y vẫn khớp nhau")
case(chia_lo, _X, _y, 3, np.random.default_rng(1), check=lambda L: sorted(int(v) for _, b in L for v in b) == list(range(10)) or "thiếu hoặc trùng mẫu", label="mỗi mẫu xuất hiện đúng một lần")
case(chia_lo, _X, _y, 10, np.random.default_rng(2), check=lambda L: [int(v) for v in L[0][1]] != list(range(10)) or "chưa xáo trộn", label="thứ tự đã được xáo", hidden=True)
```

```hint
Lấy một thứ tự duy nhất rồi áp cho cả hai: `X[thu_tu]`, `y[thu_tu]`. Xáo riêng từng mảng là hỏng dữ liệu.
```

````solution
```python
import numpy as np


def chia_lo(X, y, kich_thuoc: int, rng) -> list:
    thu_tu = rng.permutation(len(X))
    ket_qua = []
    for dau in range(0, len(X), kich_thuoc):
        chon = thu_tu[dau : dau + kich_thuoc]
        ket_qua.append((X[chon], y[chon]))
    return ket_qua
```

`DataLoader` của PyTorch làm đúng việc này, thêm phần đọc dữ liệu song song.
````
