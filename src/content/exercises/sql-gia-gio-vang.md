---
title: Giá giờ vàng
level: dễ
track: sql
language: sql
tables: mon
lesson: co-so-du-lieu-va-select
minutes: 6
---

Từ 14 giờ tới 16 giờ, quán giảm **15%** mọi món. Lấy `ten`, `gia` (giá gốc) và `gia_gio_vang` (giá sau khi giảm). Xếp theo `gia_gio_vang` từ rẻ tới đắt, bằng nhau thì theo `ten`.

```output
ten              |   gia | gia_gio_vang
-----------------+-------+-------------
Bánh mì que      | 18000 |        15300
Bánh chuối nướng | 25000 |        21250
Cà phê đen       | 27000 |        22950
Croissant bơ     | 30000 |        25500
Cà phê sữa đá    | 32000 |        27200
Bạc xỉu          | 35000 |        29750
Cà phê muối      | 35000 |        29750
Trà gừng mật ong | 38000 |        32300
(17 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT ten, gia
FROM mon;
```

```tests
-- test: dữ liệu của quán
-- test: mọi món tăng 2.000 đồng
UPDATE mon SET gia = gia + 2000;
-- test ẩn: vài món đổi giá
UPDATE mon SET gia = 99000 WHERE loai = 'đá xay';
```

```mistake note="15 / 100 là chia hai số nguyên nên ra 0, thành ra không giảm đồng nào. Viết 0.85, hoặc nhân trước rồi chia sau."
SELECT ten, gia, gia * (1 - 15 / 100) AS gia_gio_vang FROM mon ORDER BY gia_gio_vang, ten;
```

```mistake note="Đây là số tiền được giảm. Đề cần giá mà khách phải trả."
SELECT ten, gia, gia * 15 / 100 AS gia_gio_vang FROM mon ORDER BY gia_gio_vang, ten;
```

```hint
Giảm 15% nghĩa là khách trả 85% giá gốc.
```

```hint
Chia hai số nguyên thì mất phần lẻ, nên `85 / 100` ra 0. Nhân với `gia` trước rồi mới chia 100.
```

````solution
```sql
SELECT
    ten,
    gia,
    gia * 85 / 100 AS gia_gio_vang
FROM mon
ORDER BY gia_gio_vang, ten;
```

`gia * 85 / 100` tính từ trái sang phải: 27.000 nhân 85 ra 2.295.000, chia 100 ra 22.950. Đổi thứ tự thành `85 / 100 * gia` thì ra 0. Viết `gia * 0.85` cũng đúng, chỉ là kết quả thành số thập phân.

`ORDER BY` dùng được tên mới đặt bằng `AS`, vì máy xếp hàng sau khi đã tính xong phần `SELECT`.
````
