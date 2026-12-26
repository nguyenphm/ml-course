---
title: Khách mới có ở lại không?
level: khó
track: sql
language: sql
tables: don_hang
lesson: sql-cte-va-window
minutes: 25
---

Chia thành viên thành từng đợt theo **tháng mua hàng đầu tiên**. Với mỗi đợt, bao nhiêu người mua tiếp trong **tháng liền sau**?

Lấy:

- `thang`: tháng mua đầu tiên, dạng `2025-01`
- `khach_moi`: số người của đợt đó
- `quay_lai`: số người có mua trong tháng liền sau
- `phan_tram`: phần trăm quay lại, làm tròn 1 chữ số thập phân

Bỏ đợt tháng 12 vì chưa có dữ liệu tháng sau. Tính cả đơn bị hủy. Xếp theo `thang`.

```output
thang   | khach_moi | quay_lai | phan_tram
--------+-----------+----------+----------
2025-01 |       165 |      118 |      71.5
2025-02 |        15 |       12 |      80.0
2025-03 |        19 |       11 |      57.9
2025-04 |        21 |       16 |      76.2
2025-05 |        21 |       16 |      76.2
2025-06 |        15 |       11 |      73.3
2025-07 |        25 |       16 |      64.0
2025-08 |        22 |       16 |      72.7
(11 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT ma_khach, MIN(thoi_gian) AS lan_dau
FROM don_hang
WHERE ma_khach IS NOT NULL
GROUP BY ma_khach
LIMIT 5;
```

```tests
-- test: dữ liệu của quán
-- test: mọi đơn tháng 3 chuyển sang khách vãng lai
UPDATE don_hang SET ma_khach = NULL
WHERE thoi_gian >= '2025-03-01' AND thoi_gian < '2025-04-01';
-- test ẩn: mười khách đầu tiên chưa từng mua gì
UPDATE don_hang SET ma_khach = NULL WHERE ma_khach <= 10;
```

```mistake note="JOIN thường bỏ mất người không quay lại, nên đợt nào cũng 100%. Dùng LEFT JOIN để giữ đủ người."
WITH dau AS (SELECT ma_khach, STRFTIME('%Y-%m', MIN(thoi_gian)) AS thang FROM don_hang WHERE ma_khach IS NOT NULL GROUP BY ma_khach),
hd AS (SELECT DISTINCT ma_khach, STRFTIME('%Y-%m', thoi_gian) AS thang FROM don_hang WHERE ma_khach IS NOT NULL)
SELECT dau.thang, COUNT(*) AS khach_moi, COUNT(hd.ma_khach) AS quay_lai, ROUND(100.0 * COUNT(hd.ma_khach) / COUNT(*), 1) AS phan_tram
FROM dau JOIN hd ON hd.ma_khach = dau.ma_khach AND hd.thang = STRFTIME('%Y-%m', dau.thang || '-01', '+1 month')
WHERE dau.thang < '2025-12' GROUP BY dau.thang ORDER BY dau.thang;
```

```mistake note="Người mua năm lần trong tháng sau bị đếm năm lần, nên có đợt vượt cả 100%. Rút mỗi khách mỗi tháng về một hàng bằng DISTINCT trước khi nối."
WITH dau AS (SELECT ma_khach, STRFTIME('%Y-%m', MIN(thoi_gian)) AS thang FROM don_hang WHERE ma_khach IS NOT NULL GROUP BY ma_khach)
SELECT dau.thang, COUNT(DISTINCT dau.ma_khach) AS khach_moi, COUNT(o.ma_khach) AS quay_lai,
    ROUND(100.0 * COUNT(o.ma_khach) / COUNT(DISTINCT dau.ma_khach), 1) AS phan_tram
FROM dau LEFT JOIN don_hang AS o ON o.ma_khach = dau.ma_khach
    AND STRFTIME('%Y-%m', o.thoi_gian) = STRFTIME('%Y-%m', dau.thang || '-01', '+1 month')
WHERE dau.thang < '2025-12' GROUP BY dau.thang ORDER BY dau.thang;
```

```mistake note="Đang tính ai mua vào bất cứ tháng nào về sau. Đề chỉ hỏi tháng liền sau."
WITH dau AS (SELECT ma_khach, STRFTIME('%Y-%m', MIN(thoi_gian)) AS thang FROM don_hang WHERE ma_khach IS NOT NULL GROUP BY ma_khach)
SELECT dau.thang, COUNT(DISTINCT dau.ma_khach) AS khach_moi, COUNT(DISTINCT o.ma_khach) AS quay_lai,
    ROUND(100.0 * COUNT(DISTINCT o.ma_khach) / COUNT(DISTINCT dau.ma_khach), 1) AS phan_tram
FROM dau LEFT JOIN don_hang AS o ON o.ma_khach = dau.ma_khach AND STRFTIME('%Y-%m', o.thoi_gian) > dau.thang
WHERE dau.thang < '2025-12' GROUP BY dau.thang ORDER BY dau.thang;
```

```hint
Hai CTE: `dot` có mỗi khách một hàng kèm tháng đầu tiên, `hoat_dong` có mỗi khách mỗi tháng một hàng.
```

```hint
Tháng liền sau của `'2025-01'` là `STRFTIME('%Y-%m', '2025-01' || '-01', '+1 month')`.
```

````solution
```sql
WITH dot AS (
    SELECT ma_khach, STRFTIME('%Y-%m', MIN(thoi_gian)) AS thang
    FROM don_hang
    WHERE ma_khach IS NOT NULL
    GROUP BY ma_khach
),
hoat_dong AS (
    SELECT DISTINCT ma_khach, STRFTIME('%Y-%m', thoi_gian) AS thang
    FROM don_hang
    WHERE ma_khach IS NOT NULL
)
SELECT
    d.thang,
    COUNT(*) AS khach_moi,
    COUNT(h.ma_khach) AS quay_lai,
    ROUND(100.0 * COUNT(h.ma_khach) / COUNT(*), 1) AS phan_tram
FROM dot AS d
LEFT JOIN hoat_dong AS h
    ON h.ma_khach = d.ma_khach
   AND h.thang = STRFTIME('%Y-%m', d.thang || '-01', '+1 month')
WHERE d.thang < '2025-12'
GROUP BY d.thang
ORDER BY d.thang;
```

Chia người dùng theo lúc họ bắt đầu rồi theo dõi từng đợt gọi là **phân tích cohort**.

Nhìn hàng tháng 1 mà xem: 165 "khách mới", gấp mấy lần các tháng khác. Quán không hề có đợt quảng cáo nào. Dữ liệu chỉ bắt đầu từ tháng 1, nên khách cũ của các năm trước cũng bị coi là mới. Hàng đầu tiên của bảng cohort gần như lúc nào cũng dính chuyện này, đọc báo cáo thì bỏ nó ra.

Làm lại bằng pandas: bài [Khách có quay lại không](/practice/giu-chan).
````
