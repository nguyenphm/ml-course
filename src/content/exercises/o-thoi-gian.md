---
title: Ô thời gian có mốc nước
level: khó
track: mle
lesson: du-lieu-lon
minutes: 25
---

Sự kiện tới máy chủ lộn xộn, có cái trễ, có cái lặp. Viết `dem_theo_o(su_kien, rong, cho)`:

- `su_kien`: danh sách các bộ `(ma, gio)` theo thứ tự **tới máy chủ**, `gio` là giờ xảy ra, tính bằng phút (số nguyên không âm). `rong`: độ rộng của ô. Ô thứ `i` chứa các giờ từ `i * rong` tới trước `(i + 1) * rong`.
- Trước khi xử lý mỗi sự kiện, mốc nước bằng giờ xảy ra lớn nhất **trong những sự kiện đã tới trước nó** trừ đi `cho`. Sự kiện đầu tiên thì chưa có mốc nào.
- Ô có điểm cuối `(i + 1) * rong` **nhỏ hơn hoặc bằng** mốc nước thì đã đóng. Sự kiện rơi vào ô đã đóng bị bỏ.
- Mã nào đã được **đếm** rồi mà gặp lại thì bỏ qua, không tính là trễ.
- Mọi sự kiện, kể cả bị bỏ, đều góp vào mốc nước.
- Trả về `(dem, tre)`: `dem` là `dict` từ số thứ tự ô sang số sự kiện, xếp theo số thứ tự tăng dần, và `tre` là số sự kiện bị bỏ vì ô đã đóng.

```example
dem_theo_o([("a", 1), ("b", 6), ("a", 1), ("c", 3), ("d", 12), ("e", 4)], 5, 2)
# → ({0: 2, 1: 1, 2: 1}, 1)
```

```starter
def dem_theo_o(su_kien: list[tuple[str, int]], rong: int, cho: int
               ) -> tuple[dict[int, int], int]:
    ...
```

```tests
case(dem_theo_o, [("a", 1), ("b", 6), ("a", 1), ("c", 3), ("d", 12), ("e", 4)], 5, 2, expected=({0: 2, 1: 1, 2: 1}, 1))
case(dem_theo_o, [("a", 9), ("b", 1)], 5, 0, expected=({1: 1}, 1), label="không chờ ai")
case(dem_theo_o, [("a", 9), ("b", 1)], 5, 5, expected=({0: 1, 1: 1}, 0), label="chờ đủ lâu")
case(dem_theo_o, [("a", 7), ("b", 1)], 5, 2, expected=({1: 1}, 1), label="mốc nước đúng bằng điểm cuối là đã đóng")
case(dem_theo_o, [], 5, 1, expected=({}, 0), label="không có sự kiện")
case(dem_theo_o, [("a", 20), ("b", 2), ("b", 2), ("a", 20)], 5, 3, expected=({4: 1}, 2), label="tin trễ gửi lại thì vẫn trễ", hidden=True)
case(dem_theo_o, [("x", 3), ("y", 30), ("x", 3), ("z", 31)], 10, 0, expected=({0: 1, 3: 2}, 0), label="mã đã đếm thì không tính là trễ", hidden=True)
```

```hint
Giữ ba thứ: `lon_nhat` (giờ xảy ra lớn nhất đã thấy), `da_dem` (tập mã đã đếm) và `dem`. Kiểm tra trùng trước, rồi mới kiểm tra ô đã đóng chưa.
```

````solution
```python
def dem_theo_o(su_kien: list[tuple[str, int]], rong: int, cho: int
               ) -> tuple[dict[int, int], int]:
    dem, da_dem, tre = {}, set(), 0
    lon_nhat = float("-inf")
    for ma, gio in su_kien:
        moc = lon_nhat - cho
        lon_nhat = max(lon_nhat, gio)
        if ma in da_dem:
            continue
        o = gio // rong
        if (o + 1) * rong <= moc:
            tre += 1
            continue
        da_dem.add(ma)
        dem[o] = dem.get(o, 0) + 1
    return dict(sorted(dem.items())), tre
```

Con số `tre` phải được theo dõi như một chỉ số sức khỏe. Nó tăng vọt nghĩa là đường truyền có chuyện, hoặc bạn đang chờ quá ít. Hệ thống thật còn phải xóa bớt `da_dem` cũ, nếu không bộ nhớ đầy dần, và mốc nước cho biết xóa tới đâu là an toàn.
````
