---
title: Doanh thu 7 ngày gần nhất
level: khó
track: sql
language: sql
tables: don_hang, chi_tiet_don
lesson: sql-cte-va-window
minutes: 20
source: Restaurant Growth <https://leetcode.com/problems/restaurant-growth/>
---

Doanh thu mỗi ngày nhảy lên xuống, nhìn từng ngày thì không thấy gì. Với **mỗi ngày của tháng 12 năm 2025**, lấy:

- `ngay`
- `doanh_thu`: tiền món của các đơn `hoàn thành` trong ngày
- `tong_7_ngay`: tổng của ngày đó và 6 ngày liền trước
- `tb_7_ngay`: trung bình mỗi ngày của 7 ngày đó, làm tròn tới đồng

Xếp theo `ngay`. Ngày nào cả chuỗi cũng có đơn, nên không phải lo ngày trống.

```output
ngay       | doanh_thu | tong_7_ngay | tb_7_ngay
-----------+-----------+-------------+----------
2025-12-01 |   1340000 |    11192000 | 1598857.0
2025-12-02 |   1252000 |    10613000 | 1516143.0
2025-12-03 |    975000 |    10159000 | 1451286.0
2025-12-04 |   1845000 |    10365000 | 1480714.0
2025-12-05 |   1333000 |    10207000 | 1458143.0
2025-12-06 |   1079000 |    10166000 | 1452286.0
2025-12-07 |   1751000 |     9575000 | 1367857.0
2025-12-08 |   1290000 |     9525000 | 1360714.0
(31 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT DATE(d.thoi_gian) AS ngay, SUM(c.so_luong * c.don_gia) AS doanh_thu
FROM don_hang AS d
JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
WHERE d.trang_thai = 'hoàn thành'
GROUP BY ngay
LIMIT 5;
```

```tests
-- test: dữ liệu của quán
-- test: đơn sỉ ngày 28 tháng 11
INSERT INTO don_hang (ma_don, ma_khach, ma_cua_hang, thoi_gian, kenh, phi_giao, trang_thai)
VALUES (5947, 1, 1, '2025-11-28 10:00', 'mang đi', NULL, 'hoàn thành');
INSERT INTO chi_tiet_don (ma_don, ma_mon, so_luong, don_gia) VALUES (5947, 1, 300, 20000);
-- test ẩn: hủy vài đơn giữa tháng
UPDATE don_hang SET trang_thai = 'đã hủy' WHERE ma_don % 7 = 0 AND thoi_gian >= '2025-12-10';
```

```mistake note="Lọc tháng 12 trước khi tính cửa sổ thì sáu ngày đầu tháng mất phần của tháng 11. Tính trên mọi ngày trước, lọc sau cùng."
WITH n AS (
    SELECT DATE(d.thoi_gian) AS ngay, SUM(c.so_luong * c.don_gia) AS doanh_thu
    FROM don_hang AS d JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
    WHERE d.trang_thai = 'hoàn thành' AND d.thoi_gian >= '2025-12-01' GROUP BY ngay
)
SELECT ngay, doanh_thu, SUM(doanh_thu) OVER w AS tong_7_ngay, ROUND(AVG(doanh_thu) OVER w) AS tb_7_ngay
FROM n WINDOW w AS (ORDER BY ngay ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) ORDER BY ngay;
```

```mistake note="7 PRECEDING cộng thêm hàng hiện tại là 8 ngày."
WITH n AS (
    SELECT DATE(d.thoi_gian) AS ngay, SUM(c.so_luong * c.don_gia) AS doanh_thu
    FROM don_hang AS d JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don WHERE d.trang_thai = 'hoàn thành' GROUP BY ngay
), t AS (
    SELECT ngay, doanh_thu, SUM(doanh_thu) OVER w AS tong_7_ngay, ROUND(AVG(doanh_thu) OVER w) AS tb_7_ngay
    FROM n WINDOW w AS (ORDER BY ngay ROWS BETWEEN 7 PRECEDING AND CURRENT ROW)
)
SELECT * FROM t WHERE ngay >= '2025-12-01' ORDER BY ngay;
```

```mistake note="Chưa giới hạn khung cửa sổ nên đang cộng dồn từ đầu năm. Thêm ROWS BETWEEN 6 PRECEDING AND CURRENT ROW."
WITH n AS (
    SELECT DATE(d.thoi_gian) AS ngay, SUM(c.so_luong * c.don_gia) AS doanh_thu
    FROM don_hang AS d JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don WHERE d.trang_thai = 'hoàn thành' GROUP BY ngay
), t AS (
    SELECT ngay, doanh_thu, SUM(doanh_thu) OVER (ORDER BY ngay) AS tong_7_ngay, ROUND(AVG(doanh_thu) OVER (ORDER BY ngay)) AS tb_7_ngay
    FROM n
)
SELECT * FROM t WHERE ngay >= '2025-12-01' ORDER BY ngay;
```

```hint
Ba bước: gom doanh thu từng ngày, tính cửa sổ 7 ngày, rồi mới giữ lại tháng 12.
```

```hint
Khung cửa sổ 7 ngày: `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`.
```

````solution
```sql
WITH theo_ngay AS (
    SELECT
        DATE(d.thoi_gian) AS ngay,
        SUM(c.so_luong * c.don_gia) AS doanh_thu
    FROM don_hang AS d
    JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
    WHERE d.trang_thai = 'hoàn thành'
    GROUP BY ngay
),
truot AS (
    SELECT
        ngay,
        doanh_thu,
        SUM(doanh_thu) OVER bay_ngay AS tong_7_ngay,
        ROUND(AVG(doanh_thu) OVER bay_ngay) AS tb_7_ngay
    FROM theo_ngay
    WINDOW bay_ngay AS (
        ORDER BY ngay ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    )
)
SELECT ngay, doanh_thu, tong_7_ngay, tb_7_ngay
FROM truot
WHERE ngay >= '2025-12-01'
  AND ngay < '2026-01-01'
ORDER BY ngay;
```

Mệnh đề `WINDOW` đặt tên cho một khung để dùng nhiều lần, khỏi chép lại.

Vì sao là 7 ngày? Vì cuối tuần đông hơn ngày thường. Khung 7 ngày lúc nào cũng chứa đúng một tuần, nên cái nhịp đó tự triệt tiêu, và bạn thấy được doanh thu đang đi lên hay đi xuống.
````
