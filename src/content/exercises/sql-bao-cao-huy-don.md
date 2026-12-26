---
title: Báo cáo hủy đơn từng tháng
level: vừa
track: sql
language: sql
tables: don_hang
lesson: sql-gom-nhom
minutes: 12
source: Monthly Transactions I <https://leetcode.com/problems/monthly-transactions-i/>
---

Đầu tháng nào quản lý cũng hỏi: tháng trước bao nhiêu đơn, hủy bao nhiêu? Với mỗi tháng của năm 2025, lấy:

- `thang`: dạng `2025-01`
- `so_don`: tổng số đơn
- `don_huy`: số đơn bị hủy
- `phan_tram_huy`: phần trăm đơn bị hủy, làm tròn 1 chữ số thập phân

Xếp theo `thang`.

```output
thang   | so_don | don_huy | phan_tram_huy
--------+--------+---------+--------------
2025-01 |    443 |      20 |           4.5
2025-02 |    377 |      27 |           7.2
2025-03 |    411 |      23 |           5.6
2025-04 |    452 |      22 |           4.9
2025-05 |    489 |      26 |           5.3
2025-06 |    446 |      20 |           4.5
2025-07 |    512 |      33 |           6.4
2025-08 |    553 |      30 |           5.4
(12 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT STRFTIME('%Y-%m', thoi_gian) AS thang
FROM don_hang
LIMIT 5;
```

```tests
-- test: dữ liệu của quán
-- test: tháng 3 mất điện, hủy sạch
UPDATE don_hang SET trang_thai = 'đã hủy'
WHERE thoi_gian >= '2025-03-01' AND thoi_gian < '2025-04-01';
-- test ẩn: tháng 6 không hủy đơn nào
UPDATE don_hang SET trang_thai = 'hoàn thành'
WHERE thoi_gian >= '2025-06-01' AND thoi_gian < '2025-07-01';
```

```mistake note="Lọc đơn hủy ở WHERE thì các đơn còn lại biến mất trước khi kịp đếm, nên tháng nào cũng hủy 100%."
SELECT STRFTIME('%Y-%m', thoi_gian) AS thang, COUNT(*) AS so_don, COUNT(*) AS don_huy, 100.0 AS phan_tram_huy
FROM don_hang WHERE trang_thai = 'đã hủy' GROUP BY thang ORDER BY thang;
```

```mistake note="COUNT đếm cả số 0: CASE ... ELSE 0 vẫn là một giá trị. Dùng SUM, hoặc bỏ ELSE 0."
SELECT STRFTIME('%Y-%m', thoi_gian) AS thang, COUNT(*) AS so_don,
    COUNT(CASE WHEN trang_thai = 'đã hủy' THEN 1 ELSE 0 END) AS don_huy,
    ROUND(100.0 * COUNT(CASE WHEN trang_thai = 'đã hủy' THEN 1 ELSE 0 END) / COUNT(*), 1) AS phan_tram_huy
FROM don_hang GROUP BY thang ORDER BY thang;
```

```mistake note="Phần trăm mất phần lẻ vì chia hai số nguyên. Viết 100.0 thay cho 100."
SELECT STRFTIME('%Y-%m', thoi_gian) AS thang, COUNT(*) AS so_don, SUM(trang_thai = 'đã hủy') AS don_huy,
    ROUND(100 * SUM(trang_thai = 'đã hủy') / COUNT(*), 1) AS phan_tram_huy
FROM don_hang GROUP BY thang ORDER BY thang;
```

```hint
Cần cả tổng số đơn lẫn số đơn hủy trong cùng một hàng, nên không lọc bằng `WHERE` được. Hãy đếm có điều kiện: mỗi đơn hủy góp 1, đơn khác góp 0, rồi cộng lại.
```

````solution
```sql
SELECT
    STRFTIME('%Y-%m', thoi_gian) AS thang,
    COUNT(*) AS so_don,
    SUM(CASE WHEN trang_thai = 'đã hủy' THEN 1 ELSE 0 END) AS don_huy,
    ROUND(
        100.0 * AVG(CASE WHEN trang_thai = 'đã hủy' THEN 1 ELSE 0 END),
        1
    ) AS phan_tram_huy
FROM don_hang
GROUP BY thang
ORDER BY thang;
```

Mỗi đơn biến thành số 1 hoặc số 0. **Cộng** chúng lại thì ra số đơn hủy, lấy **trung bình** thì ra tỉ lệ hủy, khỏi phải tự chia cho `COUNT(*)`. SQLite và MySQL còn coi phép so sánh là số 0 hoặc 1, nên viết `AVG(trang_thai = 'đã hủy')` là đủ. PostgreSQL thì phải giữ `CASE`.

`STRFTIME` là hàm của SQLite. PostgreSQL viết `TO_CHAR(thoi_gian, 'YYYY-MM')` hoặc `DATE_TRUNC('month', thoi_gian)`.
````
