---
title: Tên món không vừa nhãn
level: dễ
track: sql
language: sql
tables: mon
lesson: sql-loc-va-null
minutes: 5
source: Invalid Tweets <https://leetcode.com/problems/invalid-tweets/>
---

Nhãn dán trên ly chỉ in được **tối đa 13 ký tự**, tính cả dấu cách. Tìm những món có tên không vừa nhãn. Lấy `ten` và `so_ky_tu`, tên dài nhất đứng đầu, dài bằng nhau thì xếp theo `ten`.

```output
ten              | so_ky_tu
-----------------+---------
Bánh chuối nướng |       16
Trà gừng mật ong |       16
Sô cô la đá xay  |       15
Trà ô long sữa   |       14
Trà đào cam sả   |       14
(5 hàng)
```

```starter
SELECT ten
FROM mon;
```

```tests
-- test: dữ liệu của quán
-- test: vài món đổi tên
UPDATE mon SET ten = 'Cà phê sữa đá Sài Gòn' WHERE ma_mon = 2;
UPDATE mon SET ten = 'Trà gừng' WHERE ma_mon = 10;
-- test ẩn: chỉ còn một món quá dài
DELETE FROM mon WHERE ma_mon = 17;
UPDATE mon SET ten = 'Trà cam sả' WHERE ma_mon = 7;
UPDATE mon SET ten = 'Trà gừng' WHERE ma_mon = 10;
UPDATE mon SET ten = 'Sô cô la' WHERE ma_mon = 12;
```

```mistake note="Tên dài đúng 13 ký tự vẫn in vừa, nên không tính."
SELECT ten, LENGTH(ten) AS so_ky_tu FROM mon WHERE LENGTH(ten) >= 13 ORDER BY so_ky_tu DESC, ten;
```

```hint
Hàm `LENGTH(ten)` đếm số ký tự của một chuỗi.
```

````solution
```sql
SELECT ten, LENGTH(ten) AS so_ky_tu
FROM mon
WHERE LENGTH(ten) > 13
ORDER BY so_ky_tu DESC, ten;
```

Trong `WHERE` mình viết lại `LENGTH(ten)` thay vì dùng tên `so_ky_tu`. SQLite cho dùng tên mới ở đó, nhưng PostgreSQL và SQL Server báo lỗi, vì `WHERE` chạy trước `SELECT`.

Đi làm nhớ cẩn thận với tiếng Việt: `LENGTH` của MySQL đếm **byte**, nên `LENGTH('Trà')` ra 4. Muốn đếm ký tự ở MySQL thì dùng `CHAR_LENGTH`.
````
