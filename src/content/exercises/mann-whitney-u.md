---
title: U của Mann–Whitney, và AUC
level: khó
track: toan-ung-dung
lesson: chon-kiem-dinh-thong-ke
minutes: 30
---

Ghép mỗi số của `a` với mỗi số của `b`. Cặp nào số của `a` lớn hơn thì được 1 điểm, bằng nhau thì được nửa điểm. Viết `dem_u(a, b)` trả về tổng điểm:

$$
U = \sum_i \sum_k \Bigl( [a_i > b_k] + \tfrac{1}{2} [a_i = b_k] \Bigr)
$$

Phép thử cuối có hai danh sách **20.000 số**, tức 400 triệu cặp. Hai vòng lặp lồng nhau sẽ hết giờ.

```example
dem_u([3, 5, 8], [1, 4, 5])
# → 6.5
```

```starter
def dem_u(a: list[float], b: list[float]) -> float:
    ...
```

```tests
case(dem_u, [3, 5, 8], [1, 4, 5], expected=6.5, tol=1e-9)
case(dem_u, [1], [2], expected=0.0, tol=1e-9, label="thua hết")
case(dem_u, [7, 9], [1, 2, 3], expected=6.0, tol=1e-9, label="thắng hết")
case(dem_u, [2, 2], [2, 2, 2], expected=3.0, tol=1e-9, label="mọi cặp đều hòa")
case(dem_u, [(i * 7919) % 10007 for i in range(20000)], [(i * 104729) % 10007 + 50 for i in range(20000)], expected=198010519.0, tol=1e-3, label="hai mươi nghìn số mỗi bên", hidden=True)
```

```hint
Sắp xếp `b`. Với mỗi số trong `a`, tìm nhị phân sẽ cho biết ngay có bao nhiêu số của `b` nhỏ hơn nó và bao nhiêu số bằng nó. Thư viện `bisect` có sẵn `bisect_left` và `bisect_right`.
```

````solution
```python
from bisect import bisect_left, bisect_right


def dem_u(a: list[float], b: list[float]) -> float:
    b = sorted(b)
    tong = 0.0
    for x in a:
        nho_hon = bisect_left(b, x)  # số phần tử nhỏ hơn x
        khong_lon_hon = bisect_right(b, x)  # nhỏ hơn hoặc bằng x
        # hòa được nửa điểm nên lấy trung bình cộng của hai con số
        tong += (nho_hon + khong_lon_hon) / 2
    return tong
```

Chia kết quả cho `len(a) * len(b)` là ra xác suất một người nhóm `a` lớn hơn một người nhóm `b`. Cho `a` là điểm mô hình chấm cho các ca dương tính và `b` là điểm của các ca âm tính, bạn vừa tính xong **AUC** mà không cần vẽ đường ROC.
````
