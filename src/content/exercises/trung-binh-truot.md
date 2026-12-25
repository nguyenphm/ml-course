---
title: Trung bình trượt
level: vừa
track: numpy
lesson: numpy-va-vectorization
minutes: 12
---

Doanh số mỗi ngày nhảy lên nhảy xuống. Để thấy xu hướng, người ta lấy trung bình của `k` ngày liên tiếp. Viết `trung_binh_truot(x, k)` trả về mảng dài `n - k + 1`. Hãy làm sao để thời gian chạy không phụ thuộc vào `k`.

`trung_binh_truot([1, 2, 3, 4], 2)` cho ra `[1.5, 2.5, 3.5]`.

```starter
import numpy as np


def trung_binh_truot(x: np.ndarray, k: int) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(trung_binh_truot, np.array([1.0, 2.0, 3.0, 4.0]), 2, expected=np.array([1.5, 2.5, 3.5]))
case(trung_binh_truot, np.array([5.0, 5.0, 8.0]), 3, expected=np.array([6.0]))
case(trung_binh_truot, np.array([4.0, 1.0]), 1, expected=np.array([4.0, 1.0]))
_x = np.random.default_rng(0).normal(size=500)
case(trung_binh_truot, _x, 30, expected=np.convolve(_x, np.ones(30) / 30, mode="valid"), label="500 số, k = 30", hidden=True)
```

```hint
Gọi `S` là tổng cộng dồn có thêm số 0 ở đầu. Tổng của đoạn từ `i` tới `i + k - 1` bằng `S[i + k] - S[i]`.
```

````solution
```python
import numpy as np


def trung_binh_truot(x: np.ndarray, k: int) -> np.ndarray:
    S = np.concatenate([[0.0], np.cumsum(x)])   # S[i] = tổng i số đầu
    return (S[k:] - S[:-k]) / k
```

Mẹo tổng cộng dồn này cũng là lời giải của nhiều bài LeetCode về tổng đoạn con.
````
