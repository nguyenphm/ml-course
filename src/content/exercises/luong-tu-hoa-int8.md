---
title: Nén trọng số xuống int8
level: vừa
track: mle
lesson: serving-va-toi-uu-inference
minutes: 15
---

Viết `luong_tu(x)` nén mảng số thực xuống số nguyên 8 bit, trả về `(q, scale)`: `scale = max|x| / 127`, `q` kiểu `np.int8` nằm trong $[-127, 127]$. Mảng toàn 0 thì `scale = 1.0`. Rồi viết `giai(q, scale)` trả về mảng `float32` xấp xỉ ban đầu.

```starter
import numpy as np


def luong_tu(x: np.ndarray) -> tuple:
    ...


def giai(q: np.ndarray, scale: float) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(luong_tu, np.array([-1.0, 0.5, 1.27]), expected=(np.array([-100, 50, 127], dtype=np.int8), 0.01))
case(luong_tu, np.zeros(3), expected=(np.zeros(3, dtype=np.int8), 1.0), label="mảng toàn số 0")
_x = np.random.default_rng(0).normal(0, 0.05, 5000).astype(np.float32)
def _kiem(x):
    q, s = luong_tu(x); y = giai(q, s)
    if q.dtype != np.int8: return f"q phải có kiểu int8, đang là {q.dtype}"
    if y.dtype != np.float32: return f"kết quả giải nén phải là float32, đang là {y.dtype}"
    return bool(np.abs(y - x).max() <= s / 2 * 1.001) or "sai số lớn hơn nửa bậc lượng tử"
case(_kiem, _x, check=lambda k: k, label="5.000 trọng số: sai số không quá nửa bậc")
case(_kiem, np.append(_x, 10.0).astype(np.float32), check=lambda k: k, label="có một giá trị ngoại lai", hidden=True)
```

```hint
`np.round(x / scale).astype(np.int8)`. Ép kiểu mà quên làm tròn thì Python cắt bỏ phần lẻ.
```

````solution
```python
import numpy as np


def luong_tu(x: np.ndarray) -> tuple:
    lon_nhat = float(np.abs(x).max())
    scale = lon_nhat / 127 if lon_nhat > 0 else 1.0
    return np.round(x / scale).astype(np.int8), scale


def giai(q: np.ndarray, scale: float) -> np.ndarray:
    return (q * scale).astype(np.float32)
```

Test cuối có một giá trị bằng 10 trong khi mọi số khác quanh 0,05. `scale` bị kéo lên và gần như cả mảng làm tròn về 0. Vì vậy người ta lượng tử hóa theo từng kênh hoặc cắt bớt ngoại lai.
````
