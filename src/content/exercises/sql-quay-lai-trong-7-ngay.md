---
title: Bao nhiêu khách quay lại trong 7 ngày?
level: vừa
track: sql
language: sql
tables: don_hang
lesson: sql-cte-va-window
minutes: 16
source: Game Play Analysis IV <https://leetcode.com/problems/game-play-analysis-iv/>
---

Quán tin rằng ai quay lại trong tuần đầu thì sẽ thành khách quen. Với mỗi thành viên từng mua hàng, xem ngày mua **đầu tiên**, rồi xem họ có mua tiếp vào một **ngày khác**, trong vòng 7 ngày sau đó không. Mua ngày 1 thì tính các ngày từ 2 tới hết 8.

Trả về **một hàng** gồm `so_khach` (số thành viên từng mua), `quay_lai` (số người quay lại trong 7 ngày) và `phan_tram` (làm tròn 1 chữ số thập phân). Tính cả đơn bị hủy.

```output
so_khach | quay_lai | phan_tram
---------+----------+----------
     373 |       79 |      21.2
(1 hàng)
```

```starter
SELECT ma_khach, MIN(DATE(thoi_gian)) AS ngay_dau
FROM don_hang
WHERE ma_khach IS NOT NULL
GROUP BY ma_khach
LIMIT 5;
```

```tests
-- test: dữ liệu của quán
-- test: ba khách mới, mỗi người mua hai lần trong ngày đầu rồi thôi
INSERT INTO don_hang (ma_don, ma_khach, ma_cua_hang, thoi_gian, kenh, phi_giao, trang_thai)
SELECT 7000 + 2 * k.ma_khach + l.n, k.ma_khach, 1, '2025-11-05 0' || (7 + l.n) || ':30', 'mang đi', NULL, 'hoàn thành'
FROM (
    SELECT ma_khach FROM khach_hang
    WHERE ma_khach NOT IN (SELECT ma_khach FROM don_hang WHERE ma_khach IS NOT NULL)
    ORDER BY ma_khach LIMIT 3
) AS k
CROSS JOIN (SELECT 0 AS n UNION ALL SELECT 1) AS l;
-- test: chỉ xét khách mua lần đầu từ tháng 2
UPDATE don_hang SET ma_khach = NULL
WHERE ma_khach IN (SELECT ma_khach FROM don_hang WHERE thoi_gian < '2025-02-01' AND ma_khach IS NOT NULL);
-- test ẩn: vài khách đầu tiên quay lại đúng ngày thứ 7
INSERT INTO don_hang (ma_don, ma_khach, ma_cua_hang, thoi_gian, kenh, phi_giao, trang_thai)
SELECT 6000 + ma_khach, ma_khach, 1, DATE(MIN(thoi_gian), '+7 days') || ' 21:30', 'mang đi', NULL, 'hoàn thành'
FROM don_hang WHERE ma_khach <= 40 GROUP BY ma_khach;
```

```mistake note="Khách mua hai lần trong ngày đầu tiên bị tính là quay lại. Phải là một ngày khác."
WITH dau AS (SELECT ma_khach, MIN(DATE(thoi_gian)) AS d FROM don_hang WHERE ma_khach IS NOT NULL GROUP BY ma_khach),
x AS (SELECT dau.ma_khach, MIN(o.ma_don) AS lan_sau FROM dau LEFT JOIN don_hang AS o ON o.ma_khach = dau.ma_khach
      AND o.ma_don <> (SELECT MIN(ma_don) FROM don_hang WHERE ma_khach = dau.ma_khach)
      AND DATE(o.thoi_gian) <= DATE(d, '+7 days') GROUP BY dau.ma_khach)
SELECT COUNT(*) AS so_khach, COUNT(lan_sau) AS quay_lai, ROUND(100.0 * COUNT(lan_sau) / COUNT(*), 1) AS phan_tram FROM x;
```

```mistake note="Khách quay lại hai lần trong tuần đầu bị đếm hai. Đếm người chứ không đếm đơn."
WITH dau AS (SELECT ma_khach, MIN(DATE(thoi_gian)) AS d FROM don_hang WHERE ma_khach IS NOT NULL GROUP BY ma_khach)
SELECT COUNT(DISTINCT dau.ma_khach) AS so_khach, COUNT(o.ma_don) AS quay_lai,
    ROUND(100.0 * COUNT(o.ma_don) / COUNT(DISTINCT dau.ma_khach), 1) AS phan_tram
FROM dau LEFT JOIN don_hang AS o ON o.ma_khach = dau.ma_khach
    AND DATE(o.thoi_gian) > d AND DATE(o.thoi_gian) <= DATE(d, '+7 days');
```

```mistake note="JOIN thường làm mất những ai không quay lại, nên tỉ lệ thành 100%. Giữ đủ mọi khách bằng LEFT JOIN."
WITH dau AS (SELECT ma_khach, MIN(DATE(thoi_gian)) AS d FROM don_hang WHERE ma_khach IS NOT NULL GROUP BY ma_khach)
SELECT COUNT(DISTINCT dau.ma_khach) AS so_khach, COUNT(DISTINCT o.ma_khach) AS quay_lai,
    ROUND(100.0 * COUNT(DISTINCT o.ma_khach) / COUNT(DISTINCT dau.ma_khach), 1) AS phan_tram
FROM dau JOIN don_hang AS o ON o.ma_khach = dau.ma_khach
    AND DATE(o.thoi_gian) > d AND DATE(o.thoi_gian) <= DATE(d, '+7 days');
```

```hint
CTE đầu tiên: mỗi khách một hàng, kèm ngày mua đầu tiên.
```

```hint
Nối CTE đó với `don_hang` bằng `LEFT JOIN`, điều kiện khoảng ngày đặt trong `ON`. Rồi đếm số người khác nhau ở mỗi bên.
```

````solution
```sql
WITH lan_dau AS (
    SELECT ma_khach, MIN(DATE(thoi_gian)) AS ngay_dau
    FROM don_hang
    WHERE ma_khach IS NOT NULL
    GROUP BY ma_khach
)
SELECT
    COUNT(DISTINCT l.ma_khach) AS so_khach,
    COUNT(DISTINCT d.ma_khach) AS quay_lai,
    ROUND(
        100.0 * COUNT(DISTINCT d.ma_khach) / COUNT(DISTINCT l.ma_khach),
        1
    ) AS phan_tram
FROM lan_dau AS l
LEFT JOIN don_hang AS d
    ON d.ma_khach = l.ma_khach
   AND DATE(d.thoi_gian) > l.ngay_dau
   AND DATE(d.thoi_gian) <= DATE(l.ngay_dau, '+7 days');
```

Các ứng dụng gọi con số này là **tỉ lệ giữ chân 7 ngày** (D7 retention).

Có một chỗ nên cảnh giác: ai mua lần đầu ngày 30 tháng 12 thì chưa đủ 7 ngày để quan sát, vậy mà câu này vẫn tính họ là "không quay lại". Báo cáo thật nên bỏ những khách chưa đủ 7 ngày ra khỏi mẫu số.
````
