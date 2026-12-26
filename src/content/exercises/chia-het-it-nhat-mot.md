---
title: Bao nhiêu phút có việc chạy?
level: khó
track: toan-ung-dung
lesson: dem-va-xac-suat-co-ban
minutes: 25
---

Máy chủ có vài tác vụ nền. Tác vụ `i` chạy vào mọi phút chia hết cho `chu_ky[i]`. Đếm xem từ phút 1 tới phút `n` có bao nhiêu phút mà **ít nhất một** tác vụ chạy.

Danh sách có tối đa 12 chu kỳ, nhưng `n` có thể lên tới $10^{18}$, nên không thể duyệt từng phút.

```example
dem_phut_co_viec(600, [4, 6, 10])
# → 220
```

```starter
def dem_phut_co_viec(n: int, chu_ky: list[int]) -> int:
    ...
```

```tests
case(dem_phut_co_viec, 100, [2, 3, 5], expected=74)
case(dem_phut_co_viec, 600, [4, 6, 10], expected=220)
case(dem_phut_co_viec, 20, [2, 4], expected=10, label="dem_phut_co_viec(20, [2, 4]): chu kỳ 4 không thêm phút nào")
case(dem_phut_co_viec, 10, [11], expected=0)
case(dem_phut_co_viec, 10, [], expected=0, label="không có tác vụ nào")
case(dem_phut_co_viec, 1000, [6, 10, 15], expected=266)
case(dem_phut_co_viec, 10**18, [2, 3, 5, 7, 11, 13], expected=808191808191808192, label="n = 10¹⁸", hidden=True)
case(dem_phut_co_viec, 10**6, [7, 7, 14, 21], expected=142857, label="chu kỳ bị lặp", hidden=True)
```

```hint
Số phút chia hết cho **cả** một nhóm chu kỳ là `n // bcnn`, với `bcnn` là bội chung nhỏ nhất của nhóm đó. Python có sẵn `math.lcm`.
```

```hint
Nguyên lý bù trừ: cộng mọi nhóm có số phần tử lẻ, trừ mọi nhóm có số phần tử chẵn. `itertools.combinations(chu_ky, k)` cho mọi nhóm `k` phần tử.
```

````solution
```python
import math
from itertools import combinations


def dem_phut_co_viec(n: int, chu_ky: list[int]) -> int:
    tong = 0
    for k in range(1, len(chu_ky) + 1):
        dau = 1 if k % 2 else -1       # nhóm lẻ thì cộng, chẵn thì trừ
        for nhom in combinations(chu_ky, k):
            tong += dau * (n // math.lcm(*nhom))
    return tong
```

Có $2^{12} - 1 = 4.095$ nhóm, nên thời gian không phụ thuộc vào `n`. Bẫy hay gặp là nhân các chu kỳ với nhau thay vì lấy bội chung nhỏ nhất: chu kỳ 4 và 6 gặp nhau sau mỗi 12 phút, không phải 24.
````
