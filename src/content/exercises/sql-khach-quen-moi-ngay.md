---
title: Mỗi ngày có bao nhiêu khách quen ghé?
level: vừa
track: sql
language: sql
tables: don_hang
lesson: sql-gom-nhom
minutes: 10
source: User Activity for the Past 30 Days I <https://leetcode.com/problems/user-activity-for-the-past-30-days-i/>
---

Trong **7 ngày cuối năm**, từ 25 tới hết 31 tháng 12 năm 2025, mỗi ngày có bao nhiêu **thành viên khác nhau** đặt đơn? Một người mua hai lần trong ngày chỉ tính một. Khách vãng lai không tính vào số thành viên, nhưng đơn của họ vẫn nằm trong tổng số đơn.

Lấy `ngay`, `so_don` (mọi đơn trong ngày) và `so_thanh_vien`, xếp theo `ngay`.

```output
ngay       | so_don | so_thanh_vien
-----------+--------+--------------
2025-12-25 |     20 |            14
2025-12-26 |     18 |            13
2025-12-27 |     25 |            22
2025-12-28 |     22 |            15
2025-12-29 |     19 |            15
2025-12-30 |     16 |            11
2025-12-31 |     19 |            15
(7 hàng)
```

```starter
SELECT DATE(thoi_gian) AS ngay, COUNT(*) AS so_don
FROM don_hang
GROUP BY ngay
LIMIT 5;
```

```tests
-- test: dữ liệu của quán
-- test: một người mua cả ngày cuối năm
UPDATE don_hang SET ma_khach = 55 WHERE thoi_gian >= '2025-12-31';
-- test ẩn: ngày 27 chỉ có khách vãng lai
UPDATE don_hang SET ma_khach = NULL
WHERE thoi_gian >= '2025-12-27' AND thoi_gian < '2025-12-28';
```

```mistake note="COUNT(ma_khach) đếm số đơn của thành viên, nên ai mua hai lần bị tính hai. Thêm DISTINCT vào trong COUNT."
SELECT DATE(thoi_gian) AS ngay, COUNT(*) AS so_don, COUNT(ma_khach) AS so_thanh_vien
FROM don_hang WHERE thoi_gian >= '2025-12-25' GROUP BY ngay ORDER BY ngay;
```

```mistake note="Bỏ khách vãng lai ở WHERE thì so_don cũng mất đơn của họ."
SELECT DATE(thoi_gian) AS ngay, COUNT(*) AS so_don, COUNT(DISTINCT ma_khach) AS so_thanh_vien
FROM don_hang WHERE thoi_gian >= '2025-12-25' AND ma_khach IS NOT NULL GROUP BY ngay ORDER BY ngay;
```

```hint
`COUNT(DISTINCT cột)` đếm số giá trị khác nhau, và bỏ qua ô trống.
```

````solution
```sql
SELECT
    DATE(thoi_gian) AS ngay,
    COUNT(*) AS so_don,
    COUNT(DISTINCT ma_khach) AS so_thanh_vien
FROM don_hang
WHERE thoi_gian >= '2025-12-25'
  AND thoi_gian < '2026-01-01'
GROUP BY ngay
ORDER BY ngay;
```

Con số này các công ty công nghệ gọi là **DAU** (daily active users, số người dùng hoạt động mỗi ngày). Đếm theo tháng thì thành MAU.

Cẩn thận: cộng DAU của 7 ngày **không** ra số người của cả tuần, vì ai tới ba ngày thì bị cộng ba lần. Muốn số người của cả tuần thì phải đếm lại từ đầu.
````
