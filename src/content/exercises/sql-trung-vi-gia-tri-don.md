---
title: Một đơn bình thường đáng giá bao nhiêu?
level: khó
track: sql
language: sql
tables: cua_hang, don_hang, chi_tiet_don
lesson: sql-cte-va-window
minutes: 22
---

Phần lớn đơn chỉ có một hai món, nhưng thỉnh thoảng có đơn sáu bảy món mua cho cả nhóm, kéo số trung bình lên cao. Muốn biết một đơn **bình thường** đáng giá bao nhiêu thì xem **trung vị**: xếp mọi đơn theo giá trị, lấy đơn đứng chính giữa. Số đơn chẵn thì lấy trung bình của hai đơn ở giữa. SQLite trên trang này không có sẵn hàm trung vị, bạn phải tự tính.

Giá trị một đơn là tổng tiền món của nó. Chỉ tính đơn `hoàn thành`. Với mỗi quán đã có đơn, lấy `quan`, `so_don`, `trung_vi` và `trung_binh` (làm tròn tới đồng), xếp theo `quan`.

```output
quan     | so_don | trung_vi | trung_binh
---------+--------+----------+-----------
Bến Nước |    890 |  63000.0 |    76610.0
Cầu Gỗ   |    933 |  67000.0 |    78967.0
Gốc Đa   |    851 |  67000.0 |    80851.0
Hiên Nhà |   1504 |  66000.0 |    79127.0
Vườn Sau |   1443 |  70000.0 |    80705.0
(5 hàng)
```

```starter
SELECT d.ma_cua_hang, d.ma_don, SUM(c.so_luong * c.don_gia) AS gia_tri
FROM don_hang AS d
JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
WHERE d.trang_thai = 'hoàn thành'
GROUP BY d.ma_don
LIMIT 5;
```

```tests
-- test: dữ liệu của quán
-- test: một đơn khổng lồ ở Gốc Đa
INSERT INTO don_hang (ma_don, ma_khach, ma_cua_hang, thoi_gian, kenh, phi_giao, trang_thai)
VALUES (5947, 1, 2, '2025-12-31 21:00', 'mang đi', NULL, 'hoàn thành');
INSERT INTO chi_tiet_don (ma_don, ma_mon, so_luong, don_gia) VALUES (5947, 11, 900, 59000);
-- test ẩn: chỉ còn đơn của hai ngày cuối năm
DELETE FROM danh_gia WHERE ma_don IN (SELECT ma_don FROM don_hang WHERE thoi_gian < '2025-12-30');
DELETE FROM chi_tiet_don WHERE ma_don IN (SELECT ma_don FROM don_hang WHERE thoi_gian < '2025-12-30');
DELETE FROM don_hang WHERE thoi_gian < '2025-12-30';
```

```mistake note="Trung vị đang tính trên từng dòng món, chưa phải từng đơn. Cộng các dòng của một đơn lại trước."
WITH v AS (
    SELECT d.ma_cua_hang, c.so_luong * c.don_gia AS gia_tri,
        ROW_NUMBER() OVER (PARTITION BY d.ma_cua_hang ORDER BY c.so_luong * c.don_gia) AS stt,
        COUNT(*) OVER (PARTITION BY d.ma_cua_hang) AS n
    FROM don_hang AS d JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don WHERE d.trang_thai = 'hoàn thành'
)
SELECT q.ten AS quan, MAX(n) AS so_don, AVG(CASE WHEN stt IN ((n + 1) / 2, (n + 2) / 2) THEN gia_tri END) AS trung_vi, ROUND(AVG(gia_tri)) AS trung_binh
FROM v JOIN cua_hang AS q ON q.ma_cua_hang = v.ma_cua_hang GROUP BY v.ma_cua_hang ORDER BY quan;
```

```mistake note="Quán có số đơn chẵn thì phải lấy trung bình của HAI đơn ở giữa."
WITH g AS (
    SELECT d.ma_cua_hang, d.ma_don, SUM(c.so_luong * c.don_gia) AS gia_tri
    FROM don_hang AS d JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don WHERE d.trang_thai = 'hoàn thành' GROUP BY d.ma_don
), v AS (
    SELECT *, ROW_NUMBER() OVER (PARTITION BY ma_cua_hang ORDER BY gia_tri) AS stt, COUNT(*) OVER (PARTITION BY ma_cua_hang) AS n FROM g
)
SELECT q.ten AS quan, MAX(n) AS so_don, MAX(CASE WHEN stt = (n + 1) / 2 THEN gia_tri END) AS trung_vi, ROUND(AVG(gia_tri)) AS trung_binh
FROM v JOIN cua_hang AS q ON q.ma_cua_hang = v.ma_cua_hang GROUP BY v.ma_cua_hang ORDER BY quan;
```

```hint
Ba bước: giá trị từng đơn, rồi đánh số thứ tự đơn trong mỗi quán kèm tổng số đơn của quán, rồi gom lại.
```

```hint
Với `n` đơn, vị trí giữa là `(n + 1) / 2` và `(n + 2) / 2`, chia lấy phần nguyên. `n = 5` cho 3 và 3, `n = 6` cho 3 và 4. Lấy trung bình hai vị trí đó là đúng cho cả chẵn lẫn lẻ.
```

````solution
```sql
WITH don AS (
    SELECT
        d.ma_cua_hang,
        d.ma_don,
        SUM(c.so_luong * c.don_gia) AS gia_tri
    FROM don_hang AS d
    JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
    WHERE d.trang_thai = 'hoàn thành'
    GROUP BY d.ma_don
),
xep AS (
    SELECT
        ma_cua_hang,
        gia_tri,
        ROW_NUMBER() OVER (
            PARTITION BY ma_cua_hang ORDER BY gia_tri
        ) AS stt,
        COUNT(*) OVER (PARTITION BY ma_cua_hang) AS n
    FROM don
)
SELECT
    q.ten AS quan,
    COUNT(*) AS so_don,
    AVG(
        CASE WHEN x.stt IN ((x.n + 1) / 2, (x.n + 2) / 2)
             THEN x.gia_tri END
    ) AS trung_vi,
    ROUND(AVG(x.gia_tri)) AS trung_binh
FROM xep AS x
JOIN cua_hang AS q ON q.ma_cua_hang = x.ma_cua_hang
GROUP BY x.ma_cua_hang
ORDER BY quan;
```

`CASE` không có `ELSE` cho ra `NULL` ở mọi hàng không nằm giữa, và `AVG` bỏ qua `NULL`. Vậy là chỉ còn một hoặc hai hàng ở giữa được tính.

Quán nào cũng có trung vị thấp hơn trung bình chừng mười mấy nghìn: dữ liệu **lệch phải**, gần như mọi dữ liệu về tiền đều thế. PostgreSQL có sẵn `PERCENTILE_CONT(0.5)`, còn DuckDB và Snowflake có luôn hàm `MEDIAN`.
````
