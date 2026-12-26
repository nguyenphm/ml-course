---
title: Trọng số nghịch đảo của điểm xu hướng
level: khó
track: mle
lesson: ab-test-va-nhan-qua
minutes: 25
---

Mã giảm giá được gửi ưu tiên cho khách quen, nên trừ thẳng hai trung bình là sai. Viết `ipw(nhom_khach, duoc_gui, chi)`:

- `nhom_khach`: mảng `(n,)` các số nguyên, khách thuộc nhóm nào. `duoc_gui`: mảng `(n,)` gồm 0 và 1. `chi`: mảng `(n,)`, số tiền chi.
- Điểm xu hướng của một khách là tỉ lệ người được gửi mã **trong nhóm khách của người đó**.
- Bỏ hẳn những nhóm khách mà ai cũng được gửi hoặc không ai được gửi, vì không có gì để so.
- Trả về hiệu của hai trung bình có trọng số: người được gửi mang trọng số $1/e$, người không được gửi mang $1/(1 - e)$. Mỗi trung bình chia cho **tổng trọng số** của bên đó.
- Không còn nhóm nào thì trả về `nan`.

```example
ipw(np.array([0, 0, 0, 1, 1, 1]), np.array([1, 1, 0, 1, 0, 0]), np.array([33.0, 33, 30, 13, 10, 10]))
# → 3.0
```

```starter
import numpy as np


def ipw(nhom_khach: np.ndarray, duoc_gui: np.ndarray,
        chi: np.ndarray) -> float:
    ...
```

```tests
import numpy as np

case(ipw, np.array([0, 0, 0, 1, 1, 1]), np.array([1, 1, 0, 1, 0, 0]), np.array([33.0, 33, 30, 13, 10, 10]), expected=3.0, tol=1e-9)
case(ipw, np.array([5, 5, 5, 5]), np.array([1, 0, 1, 0]), np.array([10.0, 4, 20, 6]), expected=10.0, tol=1e-9, label="một nhóm: giống trừ thẳng")
case(ipw, np.array([0, 0, 1, 1, 2]), np.array([1, 0, 1, 1, 0]), np.array([9.0, 5, 100, 100, 1]), expected=4.0, tol=1e-9, label="bỏ nhóm không có ai để so")
case(ipw, np.array([0, 1]), np.array([1, 0]), np.array([9.0, 5]), check=lambda v: np.isnan(v), label="không còn nhóm nào")
_k = np.repeat([0, 0, 1, 1], [800, 200, 200, 800])
_t = np.repeat([1, 0, 1, 0], [800, 200, 200, 800])
_y = np.repeat([330.0, 300, 130, 100], [800, 200, 200, 800])
case(ipw, _k, _t, _y, expected=30.0, tol=1e-8, label="bảng trong bài học: sự thật là 30, trừ thẳng ra 150", hidden=True)
```

```hint
`_, ma = np.unique(nhom_khach, return_inverse=True)` rồi `np.bincount(ma, duoc_gui) / np.bincount(ma)` cho điểm xu hướng của từng nhóm. Lấy `[ma]` để trải về từng khách.
```

```hint
Lọc trước: `giu = (e > 0) & (e < 1)`. Sau đó `np.average(chi[g], weights=w[g])` tự chia cho tổng trọng số.
```

````solution
```python
import numpy as np


def ipw(nhom_khach: np.ndarray, duoc_gui: np.ndarray,
        chi: np.ndarray) -> float:
    _, ma = np.unique(nhom_khach, return_inverse=True)
    e = (np.bincount(ma, duoc_gui) / np.bincount(ma))[ma]
    giu = (e > 0) & (e < 1)
    if not giu.any():
        return float("nan")
    e, y, co = e[giu], chi[giu], duoc_gui[giu] == 1
    ben_co = np.average(y[co], weights=1 / e[co])
    ben_khong = np.average(y[~co], weights=1 / (1 - e[~co]))
    return float(ben_co - ben_khong)
```

Bỏ nhóm không có ai để so nghĩa là câu trả lời chỉ còn đúng cho những nhóm được giữ lại. Khi báo cáo phải nói ra điều này.
````
