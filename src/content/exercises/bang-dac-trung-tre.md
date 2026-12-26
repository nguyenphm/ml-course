---
title: Bảng đặc trưng trễ không rò rỉ
level: vừa
track: ml-tu-dau
lesson: arima-va-du-bao-bang-ml
minutes: 20
---

Bạn cần dự báo trước `h` ngày. Viết `bang_tre(y, h, tre, cua_so)` trả về mảng `(n, len(tre) + 1)`, hàng `t` là đặc trưng để đoán `y[t]`:

- Các cột đầu: với mỗi `k` trong `tre`, giá trị `y[t - k]`.
- Cột cuối: trung bình của `cua_so` giá trị gần nhất **đã biết** vào lúc dự báo, tức là `y[t - h - cua_so + 1]` tới `y[t - h]`.
- Ô nào không đủ dữ liệu thì để `np.nan`.
- Nếu có `k < h` thì ném `ValueError`, vì lúc dự báo chưa có số đó.

Ví dụ với `y = [1, 2, 3, 4, 5]`, `h = 2`, `tre = [2, 3]`, `cua_so = 2`:

| Hàng | `y[t - 2]` | `y[t - 3]` | trung bình 2 giá trị đã biết |
|---|---|---|---|
| 0 | nan | nan | nan |
| 1 | nan | nan | nan |
| 2 | 1 | nan | nan |
| 3 | 2 | 1 | 1,5 |
| 4 | 3 | 2 | 2,5 |

```starter
import numpy as np


def bang_tre(y: np.ndarray, h: int, tre: list[int],
             cua_so: int) -> np.ndarray:
    ...
```

```tests
import numpy as np
nan = np.nan
case(bang_tre, np.array([1.0, 2.0, 3.0, 4.0, 5.0]), 2, [2, 3], 2, expected=np.array([[nan, nan, nan], [nan, nan, nan], [1, nan, nan], [2, 1, 1.5], [3, 2, 2.5]]))
case(bang_tre, np.array([5.0, 6.0, 7.0]), 1, [1], 1, expected=np.array([[nan, nan], [5, 5], [6, 6]]), label="đoán ngày mai")
case(bang_tre, np.arange(10.0), 7, [1, 7], 3, raises=ValueError, label="lag 1 mà đoán trước 7 ngày là rò rỉ")
case(bang_tre, np.array([1.0, 2.0]), 3, [3], 2, expected=np.full((2, 2), nan), label="chuỗi quá ngắn")
case(bang_tre, np.array([4.0, 8.0, 2.0, 6.0, 10.0, 0.0, 3.0]), 2, [2, 4], 3, expected=np.array([[nan, nan, nan], [nan, nan, nan], [4, nan, nan], [8, nan, nan], [2, 4, 14 / 3], [6, 8, 16 / 3], [10, 2, 6]]), hidden=True)
```

```hint
Tạo sẵn mảng toàn `np.nan`, rồi điền từng cột: `cot[k:] = y[:n - k]` khi `k < n`.
```

````solution
```python
import numpy as np


def bang_tre(y: np.ndarray, h: int, tre: list[int],
             cua_so: int) -> np.ndarray:
    if any(k < h for k in tre):
        raise ValueError("độ trễ phải ít nhất bằng tầm dự báo")
    n = len(y)
    X = np.full((n, len(tre) + 1), np.nan)
    for j, k in enumerate(tre):
        if k < n:
            X[k:, j] = y[: n - k]
    for t in range(h + cua_so - 1, n):
        X[t, -1] = y[t - h - cua_so + 1 : t - h + 1].mean()
    return X
```

Hàm tự từ chối độ trễ sai. Đặt luật chống rò rỉ vào trong code thì không ai phải nhớ nó nữa.
````
