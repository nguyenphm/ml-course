---
title: Hai món hay đi cùng nhau
level: vừa
track: sql
language: sql
tables: chi_tiet_don, mon
lesson: sql-noi-bang
minutes: 16
source: Actors and Directors Who Cooperated At Least Three Times <https://leetcode.com/problems/actors-and-directors-who-cooperated-at-least-three-times/>
---

Quán định bán combo hai món. Tìm **10 cặp món** xuất hiện chung trong nhiều đơn nhất.

Lấy `mon_1`, `mon_2` (tên hai món, món có `ma_mon` nhỏ hơn đứng trước) và `so_don` (số đơn có cả hai món). Cặp hay gặp nhất đứng đầu, bằng nhau thì xếp theo `mon_1`, rồi `mon_2`.

```output
mon_1          | mon_2          | so_don
---------------+----------------+-------
Cà phê sữa đá  | Bạc xỉu        |    200
Cà phê sữa đá  | Trà đào cam sả |    190
Cà phê sữa đá  | Bánh mì que    |    178
Cà phê sữa đá  | Cà phê muối    |    160
Cà phê đen     | Cà phê sữa đá  |    137
Bạc xỉu        | Trà đào cam sả |    135
Cà phê sữa đá  | Croissant bơ   |    123
Trà đào cam sả | Bánh mì que    |    111
(10 hàng, đang hiện 8 hàng đầu)
```

```starter
-- Đơn số 1 có 4 món. Vậy đơn đó góp bao nhiêu cặp?
SELECT *
FROM chi_tiet_don
WHERE ma_don = 1;
```

```tests
-- test: dữ liệu của quán
-- test: khuyến mãi matcha kèm tiramisu
INSERT INTO chi_tiet_don (ma_don, ma_mon, so_luong, don_gia)
SELECT ma_don, 15, 1, 42000 FROM chi_tiet_don AS c
WHERE ma_mon = 11
  AND NOT EXISTS (SELECT 1 FROM chi_tiet_don AS x WHERE x.ma_don = c.ma_don AND x.ma_mon = 15);
-- test ẩn: chỉ còn các đơn từ tháng 11
DELETE FROM chi_tiet_don
WHERE ma_don IN (SELECT ma_don FROM don_hang WHERE thoi_gian < '2025-11-01');
```

```mistake note="Mỗi cặp bị đếm hai lần, một lần xuôi một lần ngược. Dùng dấu < thay cho <> để chỉ giữ một chiều."
SELECT a.ten AS mon_1, b.ten AS mon_2, COUNT(*) AS so_don
FROM chi_tiet_don AS x JOIN chi_tiet_don AS y ON y.ma_don = x.ma_don AND y.ma_mon <> x.ma_mon
JOIN mon AS a ON a.ma_mon = x.ma_mon JOIN mon AS b ON b.ma_mon = y.ma_mon
GROUP BY x.ma_mon, y.ma_mon ORDER BY so_don DESC, mon_1, mon_2 LIMIT 10;
```

```mistake note="Món đang được ghép với chính nó. Hai món trong cặp phải khác nhau."
SELECT a.ten AS mon_1, b.ten AS mon_2, COUNT(*) AS so_don
FROM chi_tiet_don AS x JOIN chi_tiet_don AS y ON y.ma_don = x.ma_don AND y.ma_mon >= x.ma_mon
JOIN mon AS a ON a.ma_mon = x.ma_mon JOIN mon AS b ON b.ma_mon = y.ma_mon
GROUP BY x.ma_mon, y.ma_mon ORDER BY so_don DESC, mon_1, mon_2 LIMIT 10;
```

```hint
Nối `chi_tiet_don` với chính nó theo `ma_don`: mỗi đơn cho ra mọi cách ghép hai món của nó.
```

```hint
Thêm điều kiện `x.ma_mon < y.ma_mon` để mỗi cặp chỉ xuất hiện một lần và không món nào ghép với chính nó.
```

````solution
```sql
SELECT a.ten AS mon_1, b.ten AS mon_2, COUNT(*) AS so_don
FROM chi_tiet_don AS x
JOIN chi_tiet_don AS y
    ON y.ma_don = x.ma_don
   AND y.ma_mon > x.ma_mon
JOIN mon AS a ON a.ma_mon = x.ma_mon
JOIN mon AS b ON b.ma_mon = y.ma_mon
GROUP BY x.ma_mon, y.ma_mon
ORDER BY so_don DESC, mon_1, mon_2
LIMIT 10;
```

"Người mua món này cũng mua món kia" trên các trang bán hàng bắt đầu đúng từ câu này.

Nhưng khoan làm combo cà phê sữa đá với bạc xỉu. Cặp đó đứng đầu vì **món nào cũng bán chạy sẵn**, ghép với gì cũng nhiều. Muốn biết hai món có thật sự kéo nhau không thì chia số đơn chung cho số đơn chung mà ta chờ đợi nếu khách chọn hai món độc lập với nhau. Tỉ số đó gọi là **lift**. Ở đây lift bằng 0,83, nhỏ hơn 1: hai món gặp nhau còn ít hơn cả tình cờ.
````
