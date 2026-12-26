---
title: Khách ruột
level: dễ
track: sql
language: sql
tables: don_hang
lesson: sql-gom-nhom
minutes: 8
source: Classes With at Least 5 Students <https://leetcode.com/problems/classes-with-at-least-5-students/>
---

Cuối năm quán tặng quà cho khách ruột: thành viên có **từ 45 đơn hoàn thành trở lên**. Lấy `ma_khach` và `so_don` (số đơn hoàn thành), ai mua nhiều nhất đứng đầu, bằng nhau thì theo `ma_khach`.

```output
ma_khach | so_don
---------+-------
     122 |     77
     108 |     72
      55 |     66
      16 |     57
     138 |     54
      54 |     52
     140 |     48
     205 |     47
(10 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT ma_khach, COUNT(*) AS so_don
FROM don_hang
GROUP BY ma_khach;
```

```tests
-- test: dữ liệu của quán
-- test: khách số 122 bị hủy cả loạt đơn
UPDATE don_hang SET trang_thai = 'đã hủy'
WHERE ma_khach = 122 AND thoi_gian >= '2025-06-01';
-- test ẩn: khách số 217 có đúng 45 đơn, rồi một đơn bị hủy
UPDATE don_hang SET trang_thai = 'đã hủy'
WHERE ma_don = (SELECT MAX(ma_don) FROM don_hang WHERE ma_khach = 217 AND trang_thai = 'hoàn thành');
```

```mistake note="Hàng có gần một nghìn đơn không phải một người. Đó là mọi khách vãng lai gộp lại, vì GROUP BY dồn các ô trống vào chung một nhóm."
SELECT ma_khach, COUNT(*) AS so_don FROM don_hang WHERE trang_thai = 'hoàn thành'
GROUP BY ma_khach HAVING COUNT(*) >= 45 ORDER BY so_don DESC, ma_khach;
```

```mistake note="Đang đếm cả đơn bị hủy."
SELECT ma_khach, COUNT(*) AS so_don FROM don_hang WHERE ma_khach IS NOT NULL
GROUP BY ma_khach HAVING COUNT(*) >= 45 ORDER BY so_don DESC, ma_khach;
```

```mistake note="Từ 45 trở lên thì tính cả người có đúng 45 đơn."
SELECT ma_khach, COUNT(*) AS so_don FROM don_hang WHERE ma_khach IS NOT NULL AND trang_thai = 'hoàn thành'
GROUP BY ma_khach HAVING COUNT(*) > 45 ORDER BY so_don DESC, ma_khach;
```

```hint
Điều kiện về từng đơn thì để ở `WHERE`. Điều kiện về cả nhóm, như số đơn của một khách, thì để ở `HAVING`.
```

```hint
Khách vãng lai có `ma_khach` là `NULL`. Bỏ họ ra trước khi gom nhóm.
```

````solution
```sql
SELECT ma_khach, COUNT(*) AS so_don
FROM don_hang
WHERE trang_thai = 'hoàn thành'
  AND ma_khach IS NOT NULL
GROUP BY ma_khach
HAVING COUNT(*) >= 45
ORDER BY so_don DESC, ma_khach;
```

Quên `ma_khach IS NOT NULL` thì "khách" đứng đầu bảng có 946 đơn, và quán đem quà đi tặng cho một người không tồn tại. Trong dữ liệu người dùng thật cũng vậy: tài khoản mua nhiều bất thường thường là ô trống, mã thử nghiệm hoặc bot, chứ hiếm khi là khách sộp.
````
