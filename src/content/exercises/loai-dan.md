---
title: Loại dần một nửa
level: vừa
track: ml-tu-dau
lesson: chon-mo-hinh-va-do-sieu-tham-so
minutes: 20
---

Viết `loai_dan(so_bo, loi, r0, eta)` chạy successive halving:

- Có `so_bo` bộ siêu tham số, đánh số từ `0`. Hàm `loi(i, r)` trả về lỗi của bộ `i` khi được cấp tài nguyên `r`. Lỗi nhỏ là tốt.
- Vòng đầu cấp `r0` cho mọi bộ. Sau mỗi vòng, giữ `len(con_lai) // eta` bộ có lỗi nhỏ nhất (ít nhất một bộ), và nhân tài nguyên với `eta`.
- Dừng ngay khi chỉ còn một bộ, không chấm thêm bộ đó nữa.

Trả về `(bộ thắng, tổng tài nguyên đã dùng)`. Hai bộ bằng lỗi thì bộ có số nhỏ hơn được ưu tiên.

```example
loai_dan(4, lambda i, r: abs(i - 2), 1, 2)
# → (2, 8)
```

```starter
from collections.abc import Callable


def loai_dan(so_bo: int, loi: Callable[[int, int], float],
             r0: int, eta: int) -> tuple[int, int]:
    ...
```

```tests
case(loai_dan, 4, lambda i, r: abs(i - 2), 1, 2, expected=(2, 8), label="4 bộ, bộ 2 tốt nhất")
case(loai_dan, 9, lambda i, r: (i * 7 + 3) % 9, 10, 3, expected=(6, 180), label="9 bộ, eta = 3")
case(loai_dan, 1, lambda i, r: 0.0, 5, 2, expected=(0, 0), label="chỉ có một bộ")
case(loai_dan, 4, lambda i, r: (0.1 * i if r < 2 else -i), 1, 2, expected=(1, 8), label="bộ chậm mà chắc bị loại oan", hidden=True)
case(loai_dan, 5, lambda i, r: 1.0, 2, 4, expected=(0, 10), label="mọi bộ bằng nhau", hidden=True)
```

```hint
Giữ một danh sách số thứ tự các bộ còn lại. Mỗi vòng: tính lỗi, cộng tài nguyên, sắp xếp theo lỗi rồi cắt.
```

```hint
Hàm `sorted` của Python giữ nguyên thứ tự khi hai phần tử bằng nhau, nên số nhỏ tự đứng trước.
```

````solution
```python
from collections.abc import Callable


def loai_dan(so_bo: int, loi: Callable[[int, int], float],
             r0: int, eta: int) -> tuple[int, int]:
    con_lai, r, tong = list(range(so_bo)), r0, 0
    while len(con_lai) > 1:
        diem = {i: loi(i, r) for i in con_lai}
        tong += r * len(con_lai)
        giu = max(1, len(con_lai) // eta)
        con_lai = sorted(con_lai, key=diem.get)[:giu]
        r *= eta
    return con_lai[0], tong
```

Trong test ẩn "chậm mà chắc", bộ 3 tốt nhất khi được cấp đủ tài nguyên nhưng xếp cuối ở vòng đầu, nên bị loại. Đó là điểm yếu có thật của cách này.
````
