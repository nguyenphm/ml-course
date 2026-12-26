---
title: Hôm nay đông hơn hôm qua
level: vừa
track: sql
language: sql
tables: don_hang
lesson: sql-cte-va-window
minutes: 16
source: Rising Temperature <https://leetcode.com/problems/rising-temperature/>
---

Quán Gốc Đa (`ma_cua_hang = 2`) có những ngày không bán được đơn nào. Trong **tháng 12 năm 2025**, tìm những ngày có nhiều đơn hơn **hôm liền trước trên lịch**. Hôm trước không có đơn nào thì không so được, bỏ qua ngày đó. Ngày 1 tháng 12 thì so với 30 tháng 11.

Lấy `ngay`, `so_don`, `hom_truoc` (số đơn hôm trước), xếp theo `ngay`.

```output
ngay       | so_don | hom_truoc
-----------+--------+----------
2025-12-06 |      4 |         2
2025-12-07 |      6 |         4
2025-12-10 |      2 |         1
2025-12-11 |      3 |         2
2025-12-13 |      4 |         3
2025-12-15 |      6 |         2
2025-12-18 |      3 |         2
2025-12-21 |      3 |         1
(11 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT DATE(thoi_gian) AS ngay, COUNT(*) AS so_don
FROM don_hang
WHERE ma_cua_hang = 2
  AND thoi_gian >= '2025-12-01'
GROUP BY ngay;
```

```tests
-- test: dữ liệu của quán
-- test: quán nghỉ thêm hai hôm, ngày 10 và ngày 20
UPDATE don_hang SET ma_cua_hang = 1
WHERE ma_cua_hang = 2 AND DATE(thoi_gian) IN ('2025-12-10', '2025-12-20');
-- test ẩn: quán số 3 đóng cửa ngày 30 tháng 11 và ngày 1 tháng 12, khách dồn sang Gốc Đa
UPDATE don_hang SET ma_cua_hang = 2
WHERE ma_cua_hang = 3 AND thoi_gian >= '2025-11-30' AND thoi_gian < '2025-12-02';
```

```mistake note="LAG lấy hàng liền trước, chứ không phải ngày liền trước. Quán nghỉ một hôm là hàng trước đã cách hai ngày. Kiểm tra thêm khoảng cách ngày."
WITH n AS (SELECT DATE(thoi_gian) AS ngay, COUNT(*) AS so_don FROM don_hang WHERE ma_cua_hang = 2 GROUP BY ngay),
s AS (SELECT ngay, so_don, LAG(so_don) OVER (ORDER BY ngay) AS hom_truoc FROM n)
SELECT ngay, so_don, hom_truoc FROM s WHERE ngay >= '2025-12-01' AND so_don > hom_truoc ORDER BY ngay;
```

```mistake note="Lọc tháng 12 quá sớm thì ngày 1 không còn hôm trước để so. Lọc ở bước cuối."
WITH n AS (SELECT DATE(thoi_gian) AS ngay, COUNT(*) AS so_don FROM don_hang WHERE ma_cua_hang = 2 AND thoi_gian >= '2025-12-01' GROUP BY ngay)
SELECT a.ngay, a.so_don, b.so_don AS hom_truoc FROM n AS a JOIN n AS b ON b.ngay = DATE(a.ngay, '-1 day')
WHERE a.so_don > b.so_don ORDER BY a.ngay;
```

```hint
Bước một: một CTE đếm số đơn từng ngày. Bước hai: nối CTE đó với chính nó, ghép mỗi ngày với ngày `DATE(ngay, '-1 day')`.
```

```hint
Dùng `LAG` cũng được, nhưng phải lấy thêm cả `LAG(ngay)` để chắc rằng hàng trước đúng là hôm qua.
```

````solution
```sql
WITH theo_ngay AS (
    SELECT DATE(thoi_gian) AS ngay, COUNT(*) AS so_don
    FROM don_hang
    WHERE ma_cua_hang = 2
    GROUP BY ngay
)
SELECT n.ngay, n.so_don, t.so_don AS hom_truoc
FROM theo_ngay AS n
JOIN theo_ngay AS t ON t.ngay = DATE(n.ngay, '-1 day')
WHERE n.so_don > t.so_don
  AND n.ngay >= '2025-12-01'
  AND n.ngay < '2026-01-01'
ORDER BY n.ngay;
```

"Hàng trước" và "hôm trước" chỉ là một khi không ngày nào bị thiếu. Dữ liệu thật thì hay thiếu: quán nghỉ, máy hỏng, cảm biến mất sóng. Mô hình dự báo mà học "doanh thu hôm qua" bằng `LAG` trần là âm thầm học nhầm số của hôm kia.
````
