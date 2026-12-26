---
title: Bao nhiêu cột thật sự khác nhau?
level: vừa
track: toan-ung-dung
lesson: he-phuong-trinh-va-hang
minutes: 25
---

Bảng dữ liệu có cột `tong` bằng `sang + chieu` thì cột đó không mang thêm thông tin gì. Số cột thật sự độc lập chính là **hạng** của ma trận.

Viết `hang(A, sai_so)` tính hạng bằng cách khử Gauss: một trụ (pivot) có trị tuyệt đối không quá `sai_so` thì coi như bằng 0. Không dùng `np.linalg`.

```example
hang([[1, 2, 3], [4, 5, 9], [7, 8, 15]], 1e-9)
# → 2
```

Cột thứ ba bằng tổng hai cột đầu.

```starter
import numpy as np


def hang(A, sai_so: float) -> int:
    ...
```

```tests
import numpy as np

case(hang, [[1, 2, 3], [4, 5, 9], [7, 8, 15]], 1e-9, expected=2)
case(hang, [[1, 0], [0, 1]], 1e-9, expected=2)
case(hang, [[0, 0], [0, 0]], 1e-9, expected=0, label="ma trận toàn 0")
case(hang, [[0, 1], [0, 2], [0, 3]], 1e-9, expected=1, label="cột đầu toàn 0")
case(hang, [[1, 2], [3, 4], [5, 6], [7, 8]], 1e-9, expected=2, label="nhiều hàng hơn cột")
case(hang, [[0.1, 0.2, 0.3], [1.1, 2.2, 3.3], [0.7, 0.1, 0.8]], 1e-9, expected=2, label="số lẻ, phần dư cỡ 1e-17")
rng = np.random.default_rng(0)
case(hang, rng.normal(size=(60, 7)) @ rng.normal(size=(7, 40)), 1e-8, expected=7, label="60 × 40 nhưng chỉ có hạng 7", hidden=True)
```

```hint
Đi từng cột. Trong những hàng chưa dùng làm trụ, chọn hàng có số lớn nhất ở cột đó. Nếu số lớn nhất vẫn quá nhỏ thì bỏ qua cột, không tăng hạng.
```

```hint
Có trụ rồi thì đổi nó lên trên, trừ các hàng bên dưới để cột đó thành 0, tăng hạng thêm 1. Dừng khi hết hàng hoặc hết cột.
```

````solution
```python
import numpy as np


def hang(A, sai_so: float) -> int:
    A = np.array(A, dtype=float)
    n, d = A.shape
    r = 0                                   # số trụ đã tìm được
    for j in range(d):
        if r == n:
            break
        i = r + np.abs(A[r:, j]).argmax()   # trụ lớn nhất trong cột
        if abs(A[i, j]) <= sai_so:
            continue                        # cột này không thêm gì mới
        A[[r, i]] = A[[i, r]]
        A[r + 1:] -= np.outer(A[r + 1:, j] / A[r, j], A[r])
        r += 1
    return r
```

`sai_so` không phải chi tiết phụ. Với số thực, `0.1 + 0.2 - 0.3` ra khoảng `5.6e-17` chứ không phải 0, nên so thẳng với 0 thì ma trận nào cũng "đủ hạng". Thư viện dùng SVD cho chắc hơn: đếm số giá trị kỳ dị lớn hơn một ngưỡng tỉ lệ với giá trị lớn nhất.

Trong ML, hạng thiếu là lý do [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh) có vô số nghiệm khi bạn one-hot mà quên bỏ một cột.
````
