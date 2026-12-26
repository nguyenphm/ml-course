---
title: Còn bánh cho những ai?
level: vừa
track: sql
language: sql
tables: don_hang, chi_tiet_don, mon
lesson: sql-cte-va-window
minutes: 15
source: Last Person to Fit in the Bus <https://leetcode.com/problems/last-person-to-fit-in-the-bus/>
---

Sáng 31 tháng 12, lò chỉ ra được **5 chiếc** `Croissant bơ` cho cả chuỗi. Ai đặt trước được trước, đặt cùng một phút thì đơn có `ma_don` nhỏ hơn được trước. Cộng dồn số bánh theo thứ tự đó: đơn nào làm tổng vượt quá 5 thì đơn đó và mọi đơn sau đều hết bánh.

Lấy những đơn **còn bánh**: `ma_don`, `thoi_gian`, `so_luong` và `cong_don` (tổng số bánh đã phát, tính cả đơn này), theo đúng thứ tự phát bánh.

```output
ma_don | thoi_gian        | so_luong | cong_don
-------+------------------+----------+---------
  5928 | 2025-12-31 06:58 |        1 |        1
  5929 | 2025-12-31 07:25 |        2 |        3
  5930 | 2025-12-31 07:31 |        1 |        4
  5933 | 2025-12-31 07:56 |        1 |        5
(4 hàng)
```

```starter
SELECT d.ma_don, d.thoi_gian, c.so_luong
FROM don_hang AS d
JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
JOIN mon AS m ON m.ma_mon = c.ma_mon
WHERE m.ten = 'Croissant bơ'
  AND DATE(d.thoi_gian) = '2025-12-31'
ORDER BY d.thoi_gian, d.ma_don;
```

```tests
-- test: dữ liệu của quán
-- test: đơn thứ hai đặt tới 4 chiếc
UPDATE chi_tiet_don SET so_luong = 4
WHERE ma_don = 5929 AND ma_mon = (SELECT ma_mon FROM mon WHERE ten = 'Croissant bơ');
-- test ẩn: ba đơn đầu tiên đặt cùng một phút
UPDATE don_hang SET thoi_gian = '2025-12-31 06:58' WHERE ma_don IN (5929, 5930);
```

```mistake note="Hai đơn cùng một phút bị cộng chung một lần. Chỉ ghi ORDER BY thoi_gian thì SQL coi chúng là ngang hàng và cộng cả nhóm. Thêm ma_don vào ORDER BY của cửa sổ."
WITH x AS (
    SELECT d.ma_don, d.thoi_gian, c.so_luong, SUM(c.so_luong) OVER (ORDER BY d.thoi_gian) AS cong_don
    FROM don_hang AS d JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don JOIN mon AS m ON m.ma_mon = c.ma_mon
    WHERE m.ten = 'Croissant bơ' AND DATE(d.thoi_gian) = '2025-12-31'
)
SELECT * FROM x WHERE cong_don <= 5 ORDER BY thoi_gian, ma_don;
```

```mistake note="LIMIT đếm số đơn, còn đề giới hạn số bánh. Có đơn đặt nhiều chiếc."
SELECT d.ma_don, d.thoi_gian, c.so_luong, SUM(c.so_luong) OVER (ORDER BY d.thoi_gian, d.ma_don) AS cong_don
FROM don_hang AS d JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don JOIN mon AS m ON m.ma_mon = c.ma_mon
WHERE m.ten = 'Croissant bơ' AND DATE(d.thoi_gian) = '2025-12-31'
ORDER BY d.thoi_gian, d.ma_don LIMIT 5;
```

```hint
Cộng dồn là `SUM(so_luong) OVER (ORDER BY ...)`. Tính nó trong một CTE rồi mới lọc.
```

```hint
Có hai đơn cùng lúc 07:56. Thứ tự trong cửa sổ phải tách được hai đơn đó ra.
```

````solution
```sql
WITH phat_banh AS (
    SELECT
        d.ma_don,
        d.thoi_gian,
        c.so_luong,
        SUM(c.so_luong) OVER (
            ORDER BY d.thoi_gian, d.ma_don
        ) AS cong_don
    FROM don_hang AS d
    JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
    JOIN mon AS m ON m.ma_mon = c.ma_mon
    WHERE m.ten = 'Croissant bơ'
      AND DATE(d.thoi_gian) = '2025-12-31'
)
SELECT ma_don, thoi_gian, so_luong, cong_don
FROM phat_banh
WHERE cong_don <= 5
ORDER BY thoi_gian, ma_don;
```

Chỗ khó nằm ở hai đơn 07:56. Khi cửa sổ có `ORDER BY` mà không ghi khung, SQL dùng khung `RANGE`: mọi hàng **bằng nhau** theo cột xếp được cộng vào cùng lúc. Cả hai đơn nhảy thẳng lên 6 và đơn 5933 mất bánh oan. Thêm `ma_don` thì không còn hàng nào bằng nhau. Ghi rõ `ROWS UNBOUNDED PRECEDING` cũng chữa được, nhưng thứ tự giữa hai đơn vẫn phải do bạn quyết.
````
