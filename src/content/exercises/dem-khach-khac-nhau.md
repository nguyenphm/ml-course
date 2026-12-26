---
title: Đếm khách khác nhau bằng HyperLogLog
level: khó
track: mle
lesson: du-lieu-lon
minutes: 30
---

Đếm chính xác số khách khác nhau thì phải nhớ mọi mã khách. HyperLogLog chỉ nhớ vài nghìn con số nhỏ. Mã băm đã được tính sẵn cho bạn. Viết hai hàm:

`ghi(o, h)`: cập nhật mảng `o` **ngay tại chỗ** với một mã băm `h` dài 32 bit.

- `o`: mảng số nguyên có $m = 2^p$ ô. $p$ bit đầu (bên trái) của `h` chọn ô.
- Trong $32 - p$ bit còn lại, kỷ lục là vị trí của bit 1 đầu tiên tính từ bên trái, bắt đầu từ 1. Không có bit 1 nào thì là $32 - p + 1$.
- Ô giữ số lớn nhất từng thấy.

`doan(cac_may)`: nhận danh sách các mảng `o` của nhiều máy, ghép lại rồi trả về ước lượng $\alpha m^2 / \sum_j 2^{-M_j}$ với $\alpha = 0{,}7213 / (1 + 1{,}079 / m)$. Không cần sửa cho trường hợp ít khách.

```example
round(doan([np.array([1, 2, 3, 4]), np.array([4, 3, 2, 1])]), 3)
# → 24.237
```

```starter
import numpy as np


def ghi(o: np.ndarray, h: int) -> None:
    ...


def doan(cac_may: list[np.ndarray]) -> float:
    ...
```

```tests
import numpy as np


def _ghi(cac_h, m):
    o = np.zeros(m, dtype=int)
    for h in cac_h:
        ghi(o, h)
    return o


case(_ghi, [0b0100_0000_0000_0000_0000_0000_0000_0000], 4, expected=np.array([0, 31, 0, 0]), label="ghi: ô 1, còn lại toàn bit 0")
case(_ghi, [0b1110_0000_0000_0000_0000_0000_0000_0000, 0b1100_1000_0000_0000_0000_0000_0000_0000], 4, expected=np.array([0, 0, 0, 3]), label="ghi: giữ kỷ lục lớn hơn")
case(_ghi, [0b1100_1000_0000_0000_0000_0000_0000_0000, 0b1110_0000_0000_0000_0000_0000_0000_0000], 4, expected=np.array([0, 0, 0, 3]), label="ghi: thứ tự không quan trọng")
case(doan, [np.array([1, 2, 3, 4]), np.array([4, 3, 2, 1])], expected=24.237422, tol=1e-4, label="doan: ghép hai máy")


def _thu(a, b):
    r = np.random.default_rng(0)
    ma = r.integers(0, 2**32, 60000).tolist()
    return doan([_ghi(ma[:a], 1024), _ghi(ma[b:], 1024)])


case(_thu, 40000, 20000, check=lambda v: abs(v / 60000 - 1) < 0.1, label="60.000 khách, trùng 20.000 giữa hai máy", hidden=True)
```

```hint
Với `p = len(o).bit_length() - 1`: ô là `h >> (32 - p)`, phần còn lại là `h & ((1 << (32 - p)) - 1)`. `so.bit_length()` cho biết bit 1 đầu tiên nằm ở đâu.
```

```hint
Ghép nhiều máy: `np.max(cac_may, axis=0)`. Nhớ đổi sang số thực trước khi tính `0.5 ** M`.
```

````solution
```python
import numpy as np


def ghi(o: np.ndarray, h: int) -> None:
    p = len(o).bit_length() - 1
    cho = 32 - p
    con = h & ((1 << cho) - 1)
    ky_luc = cho - con.bit_length() + 1
    o[h >> cho] = max(o[h >> cho], ky_luc)


def doan(cac_may: list[np.ndarray]) -> float:
    M = np.max(cac_may, axis=0).astype(float)
    m = len(M)
    alpha = 0.7213 / (1 + 1.079 / m)
    return float(alpha * m**2 / np.sum(0.5**M))
```

Khi `con` bằng 0 thì `bit_length()` là 0 nên kỷ lục tự ra $32 - p + 1$. Một khách ghi một nghìn lần vẫn cho cùng một mã băm nên ô không đổi. Đó là lý do hai máy có khách trùng nhau vẫn ghép đúng.
````
