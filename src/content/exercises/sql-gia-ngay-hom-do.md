---
title: Hôm đó món này giá bao nhiêu?
level: vừa
track: sql
language: sql
tables: mon
lesson: sql-cho-ml
minutes: 16
source: Product Price at a Given Date <https://leetcode.com/problems/product-price-at-a-given-date/>
---

Bảng `mon` chỉ có giá hôm nay. Muốn biết giá cũ thì phải tra bảng `lich_su_gia`, mỗi lần đổi giá ghi một hàng: `ma_mon`, `gia`, `tu_ngay` (giá này áp dụng **từ** ngày đó, tính cả ngày đó).

| ma_mon | gia | tu_ngay |
|---|---|---|
| 1 | 25000 | 2025-01-01 |
| 1 | 27000 | 2025-07-01 |
| 2 | 30000 | 2025-01-01 |
| 2 | 34000 | 2025-07-01 |
| 2 | 32000 | 2025-08-16 |
| 4 | 35000 | 2025-03-10 |
| 4 | 39000 | 2025-10-01 |
| 5 | 49000 | 2025-09-20 |

Tìm giá của các món **cà phê** vào đúng ngày **16 tháng 8 năm 2025**. Lấy `ten` và `gia_hom_do`, xếp theo `ten`. Món nào tới hôm đó chưa có giá thì để trống.

```output
ten           | gia_hom_do
--------------+-----------
Bạc xỉu       |       NULL
Cold brew cam |       NULL
Cà phê muối   |      35000
Cà phê sữa đá |      32000
Cà phê đen    |      27000
Latte nóng    |       NULL
(6 hàng)
```

```setup
CREATE TABLE lich_su_gia (ma_mon INTEGER NOT NULL, gia INTEGER NOT NULL, tu_ngay TEXT NOT NULL, PRIMARY KEY (ma_mon, tu_ngay));
INSERT INTO lich_su_gia VALUES
    (1, 25000, '2025-01-01'), (1, 27000, '2025-07-01'),
    (2, 30000, '2025-01-01'), (2, 34000, '2025-07-01'), (2, 32000, '2025-08-16'),
    (4, 35000, '2025-03-10'), (4, 39000, '2025-10-01'),
    (5, 49000, '2025-09-20');
```

```starter
SELECT m.ten, l.gia, l.tu_ngay
FROM mon AS m
LEFT JOIN lich_su_gia AS l ON l.ma_mon = m.ma_mon
WHERE m.loai = 'cà phê'
ORDER BY m.ten, l.tu_ngay;
```

```tests
-- test: bảng trong đề
-- test: bạc xỉu và latte cũng có lịch sử giá
INSERT INTO lich_su_gia VALUES (3, 33000, '2025-02-01'), (3, 31000, '2025-08-01'), (3, 35000, '2025-08-17'), (6, 49000, '2025-08-15');
-- test ẩn: cà phê đen đổi giá liên tục
INSERT INTO lich_su_gia VALUES (1, 29000, '2025-08-10'), (1, 26000, '2025-08-14'), (1, 30000, '2025-08-20');
```

```mistake note="Đây là giá mới nhất tới bây giờ. Đứng ở ngày 16 tháng 8 thì chưa ai biết giá của tháng 10."
WITH x AS (SELECT ma_mon, gia, ROW_NUMBER() OVER (PARTITION BY ma_mon ORDER BY tu_ngay DESC) AS thu FROM lich_su_gia)
SELECT m.ten, x.gia AS gia_hom_do FROM mon AS m LEFT JOIN x ON x.ma_mon = m.ma_mon AND x.thu = 1 WHERE m.loai = 'cà phê' ORDER BY m.ten;
```

```mistake note="Giá áp dụng từ ngày 16 thì đúng ngày 16 đã phải tính. Dùng <= thay cho <."
WITH x AS (SELECT ma_mon, gia, ROW_NUMBER() OVER (PARTITION BY ma_mon ORDER BY tu_ngay DESC) AS thu FROM lich_su_gia WHERE tu_ngay < '2025-08-16')
SELECT m.ten, x.gia AS gia_hom_do FROM mon AS m LEFT JOIN x ON x.ma_mon = m.ma_mon AND x.thu = 1 WHERE m.loai = 'cà phê' ORDER BY m.ten;
```

```mistake note="Giá có lúc tăng lúc giảm, nên giá cao nhất chưa chắc là giá mới nhất."
SELECT m.ten, MAX(l.gia) AS gia_hom_do FROM mon AS m
LEFT JOIN lich_su_gia AS l ON l.ma_mon = m.ma_mon AND l.tu_ngay <= '2025-08-16'
WHERE m.loai = 'cà phê' GROUP BY m.ma_mon ORDER BY m.ten;
```

```mistake note="Mất những món chưa có giá vào hôm đó. Điều kiện của bảng bên phải mà đặt ở WHERE thì LEFT JOIN thành JOIN thường."
WITH x AS (SELECT ma_mon, gia, ROW_NUMBER() OVER (PARTITION BY ma_mon ORDER BY tu_ngay DESC) AS thu FROM lich_su_gia WHERE tu_ngay <= '2025-08-16')
SELECT m.ten, x.gia AS gia_hom_do FROM mon AS m LEFT JOIN x ON x.ma_mon = m.ma_mon WHERE m.loai = 'cà phê' AND x.thu = 1 ORDER BY m.ten;
```

```hint
Trong những lần đổi giá xảy ra **không muộn hơn** ngày 16 tháng 8, lấy lần gần nhất của mỗi món.
```

```hint
"Hàng gần nhất của mỗi nhóm" là `ROW_NUMBER() OVER (PARTITION BY ma_mon ORDER BY tu_ngay DESC)` rồi giữ hàng số 1.
```

````solution
```sql
WITH da_biet AS (
    SELECT
        ma_mon,
        gia,
        ROW_NUMBER() OVER (
            PARTITION BY ma_mon ORDER BY tu_ngay DESC
        ) AS thu
    FROM lich_su_gia
    WHERE tu_ngay <= '2025-08-16'
)
SELECT m.ten, b.gia AS gia_hom_do
FROM mon AS m
LEFT JOIN da_biet AS b
    ON b.ma_mon = m.ma_mon
   AND b.thu = 1
WHERE m.loai = 'cà phê'
ORDER BY m.ten;
```

Câu hỏi "vào ngày đó, ta **biết** gì" là xương sống của mọi bảng huấn luyện có yếu tố thời gian. Các feature store như Feast làm sẵn đúng việc này cho hàng trăm đặc trưng một lúc, và gọi nó là **point-in-time join**.
````
