---
title: Đếm trong cửa sổ trượt
level: vừa
track: mle
lesson: thiet-ke-he-thong-tinh-huong
minutes: 25
---

"Thẻ này đã quẹt mấy lần trong 10 phút qua?" là đặc trưng quý nhất của hệ thống chống gian lận. Con số phải có ngay khi khách quẹt thẻ, nên không thể đếm lại từ đầu mỗi lần.

Viết `dem_trong_cua_so(luot, giay)`:

- `luot`: danh sách các cặp `(thời điểm, mã thẻ)`, thời điểm tính bằng giây và **không giảm dần**.
- Với mỗi lượt quẹt, đếm số lượt của **cùng thẻ đó** trong khoảng từ sau `t - giay` tới hết `t`, tính cả lượt đang xét. Lượt xảy ra đúng lúc `t - giay` thì **không** tính.
- Trả về danh sách số đếm, dài bằng `luot`.

```example
dem_trong_cua_so([(0, "A"), (30, "A"), (40, "B"), (60, "A")], 60)
# → [1, 2, 1, 2]
```

Ở lượt cuối, thời điểm 60, lượt đầu tiên của thẻ A đã tròn 60 giây nên không còn được tính.

```starter
def dem_trong_cua_so(luot: list[tuple[int, str]],
                     giay: int) -> list[int]:
    ...
```

```tests
case(dem_trong_cua_so, [(0, "A"), (30, "A"), (40, "B"), (60, "A")], 60, expected=[1, 2, 1, 2])
case(dem_trong_cua_so, [(5, "A"), (5, "A"), (5, "A")], 10, expected=[1, 2, 3], label="ba lượt cùng một giây")
case(dem_trong_cua_so, [(0, "A"), (100, "A"), (101, "A"), (300, "A")], 50, expected=[1, 1, 2, 1], label="lâu quá thì đếm lại từ đầu")
case(dem_trong_cua_so, [], 60, expected=[], label="không có lượt nào", hidden=True)
case(lambda: dem_trong_cua_so([(i, "A") for i in range(200_000)], 100_000)[-1], expected=100000, label="200.000 lượt của một thẻ, phải nhanh", hidden=True)
```

```hint
Mỗi thẻ giữ một hàng đợi `deque` các thời điểm còn trong cửa sổ. Lượt mới tới thì bỏ bớt ở đầu hàng rồi thêm vào cuối hàng.
```

```hint
Dùng `defaultdict(deque)`. Vòng `while hang[0] <= t - giay: hang.popleft()` bỏ những lượt đã hết hạn. Mỗi lượt chỉ vào một lần và ra một lần, nên tổng cộng vẫn là $O(n)$.
```

````solution
```python
from collections import defaultdict, deque


def dem_trong_cua_so(luot: list[tuple[int, str]],
                     giay: int) -> list[int]:
    hang, dem = defaultdict(deque), []
    for t, the in luot:
        h = hang[the]
        h.append(t)
        while h[0] <= t - giay:
            h.popleft()
        dem.append(len(h))
    return dem
```

Khi chạy thật, hệ thống có hàng triệu thẻ. Thẻ không quẹt nữa vẫn chiếm chỗ, nên phải dọn định kỳ. Nếu chấp nhận sai chút ít, người ta chia cửa sổ thành các ô một phút rồi cộng các ô lại, tốn ít bộ nhớ hơn nhiều.
````
