---
title: Dữ liệu này đã đủ ẩn danh chưa?
level: vừa
track: thuat-toan
lesson: ai-co-trach-nhiem
minutes: 25
---

Một bảng đạt **k-ẩn danh** theo các cột đã chọn nếu mỗi tổ hợp giá trị của các cột đó xuất hiện ở **ít nhất `k` dòng**. Muốn đạt thì có thể làm mờ cột tuổi: thay tuổi bằng nhóm tuổi rộng `r` năm, tức là `tuoi // r`.

Viết `rong_nho_nhat(bang, k, cac_r)`:

- `bang`: danh sách các bộ `(phuong, gioi, tuoi)`.
- `cac_r`: các độ rộng được phép dùng, **chưa chắc đã sắp xếp**.
- Trả về độ rộng **nhỏ nhất** trong `cac_r` làm cho bảng đạt k-ẩn danh theo cả ba cột, hoặc `None` nếu không có.
- Bảng rỗng thì độ rộng nào cũng đạt.

```example
rong_nho_nhat([("P1", "nữ", 31), ("P1", "nữ", 34), ("P1", "nam", 42), ("P1", "nam", 47)], 2, [1, 5, 10])
# → 10
rong_nho_nhat([("P1", "nữ", 31), ("P2", "nữ", 31)], 2, [1, 10, 100])
# → None
```

```starter
def rong_nho_nhat(bang: list[tuple], k: int,
                  cac_r: list[int]) -> int | None:
    ...
```

```tests
_b = [("P1", "nữ", 31), ("P1", "nữ", 34), ("P1", "nam", 42), ("P1", "nam", 47)]
case(rong_nho_nhat, _b, 2, [1, 5, 10], expected=10)
case(rong_nho_nhat, [("P1", "nữ", 31), ("P2", "nữ", 31)], 2, [1, 10, 100], expected=None, label="hai phường khác nhau, làm mờ tuổi cũng vô ích")
case(rong_nho_nhat, _b, 1, [10, 5, 1], expected=1, label="k = 1 thì lúc nào cũng đạt, chọn độ rộng nhỏ nhất")
case(rong_nho_nhat, [("P", "nữ", 18), ("P", "nữ", 19), ("P", "nữ", 20), ("P", "nữ", 21)], 2, [10, 3, 2], expected=2, label="độ rộng 3 hỏng, trong khi 2 và 10 đều đạt")
case(rong_nho_nhat, [], 5, [10, 5], expected=5, label="bảng rỗng", hidden=True)
case(rong_nho_nhat, _b, 3, [10, 100], expected=None, label="mỗi nhóm chỉ có hai người", hidden=True)
```

```hint
Với mỗi độ rộng, đếm bằng `Counter` xem mỗi tổ hợp `(phuong, gioi, tuoi // r)` có mấy dòng, rồi xem số nhỏ nhất.
```

```hint
Đừng dùng tìm kiếm nhị phân: rộng hơn chưa chắc đã kín hơn, vì ranh giới các nhóm tuổi cũng dời đi. Test thứ tư là một ví dụ.
```

````solution
```python
from collections import Counter


def rong_nho_nhat(bang: list[tuple], k: int,
                  cac_r: list[int]) -> int | None:
    for r in sorted(cac_r):
        dem = Counter((phuong, gioi, tuoi // r)
                      for phuong, gioi, tuoi in bang)
        if min(dem.values(), default=k) >= k:
            return r
    return None
```

k-ẩn danh vẫn chưa đủ. Nếu cả năm người trong một nhóm đều "đang nợ quá hạn" thì chỉ cần biết bạn thuộc nhóm đó là biết bạn nợ, dù không biết dòng nào là của bạn.
````
