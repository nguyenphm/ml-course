---
title: Mời khách chi nhiều nhất từng thành phố
level: vừa
track: sql
language: sql
tables: khach_hang, don_hang, chi_tiet_don
lesson: sql-cte-va-window
minutes: 16
source: Department Highest Salary <https://leetcode.com/problems/department-highest-salary/>
---

Mỗi thành phố, quán mời một vị khách chi nhiều nhất tới dự tiệc cuối năm. Chỉ tính tiền món trong các đơn `hoàn thành`. Khách chưa rõ thành phố thì bỏ qua. Nếu có nhiều người cùng chi nhiều nhất thì mời hết.

Lấy `thanh_pho`, `ma_khach`, `ten`, `tong_chi`, xếp theo `thanh_pho`, rồi `ma_khach`.

```output
thanh_pho | ma_khach | ten               | tong_chi
----------+----------+-------------------+---------
Hà Nội    |      122 | Nguyễn Anh Hùng   |  6124000
Hải Phòng |       86 | Nguyễn Khánh Hà   |  3585000
TP.HCM    |      108 | Phạm Văn Tâm      |  5016000
Đà Nẵng   |      178 | Nguyễn Quang Hùng |  3455000
(4 hàng)
```

```starter
SELECT k.thanh_pho, k.ma_khach, k.ten
FROM khach_hang AS k
WHERE k.thanh_pho IS NOT NULL;
```

```tests
-- test: dữ liệu của quán
-- test: hủy hết đơn của khách số 122
UPDATE don_hang SET trang_thai = 'đã hủy' WHERE ma_khach = 122;
-- test ẩn: hai người Hải Phòng cùng chi nhiều nhất
INSERT INTO don_hang (ma_don, ma_khach, ma_cua_hang, thoi_gian, kenh, phi_giao, trang_thai)
VALUES (5947, 30, 1, '2025-12-31 21:00', 'mang đi', NULL, 'hoàn thành'),
       (5948, 59, 1, '2025-12-31 21:05', 'mang đi', NULL, 'hoàn thành');
INSERT INTO chi_tiet_don (ma_don, ma_mon, so_luong, don_gia)
SELECT x.ma_don, 3, 1, 20000000 - COALESCE((
    SELECT SUM(c.so_luong * c.don_gia)
    FROM don_hang AS d JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
    WHERE d.ma_khach = x.ma_khach AND d.trang_thai = 'hoàn thành'), 0)
FROM (SELECT 5947 AS ma_don, 30 AS ma_khach UNION ALL SELECT 5948, 59) AS x;
```

```mistake note="Đang tính cả đơn bị hủy."
WITH chi AS (
    SELECT d.ma_khach, SUM(c.so_luong * c.don_gia) AS tong_chi
    FROM don_hang AS d JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don GROUP BY d.ma_khach
), hang AS (
    SELECT k.thanh_pho, k.ma_khach, k.ten, chi.tong_chi, RANK() OVER (PARTITION BY k.thanh_pho ORDER BY chi.tong_chi DESC) AS h
    FROM chi JOIN khach_hang AS k ON k.ma_khach = chi.ma_khach WHERE k.thanh_pho IS NOT NULL
)
SELECT thanh_pho, ma_khach, ten, tong_chi FROM hang WHERE h = 1 ORDER BY thanh_pho, ma_khach;
```

```mistake note="Bằng nhau thì phải mời hết, mà ROW_NUMBER chỉ giữ một người. Dùng RANK."
WITH chi AS (
    SELECT d.ma_khach, SUM(c.so_luong * c.don_gia) AS tong_chi
    FROM don_hang AS d JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don WHERE d.trang_thai = 'hoàn thành' GROUP BY d.ma_khach
), hang AS (
    SELECT k.thanh_pho, k.ma_khach, k.ten, chi.tong_chi, ROW_NUMBER() OVER (PARTITION BY k.thanh_pho ORDER BY chi.tong_chi DESC, k.ma_khach) AS h
    FROM chi JOIN khach_hang AS k ON k.ma_khach = chi.ma_khach WHERE k.thanh_pho IS NOT NULL
)
SELECT thanh_pho, ma_khach, ten, tong_chi FROM hang WHERE h = 1 ORDER BY thanh_pho, ma_khach;
```

```hint
Làm hai bước, mỗi bước một CTE. Bước một: mỗi khách một hàng, kèm tổng tiền đã chi. Bước hai: xếp hạng trong từng thành phố.
```

````solution
```sql
WITH chi_tieu AS (
    SELECT d.ma_khach, SUM(c.so_luong * c.don_gia) AS tong_chi
    FROM don_hang AS d
    JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
    WHERE d.trang_thai = 'hoàn thành'
    GROUP BY d.ma_khach
),
xep_hang AS (
    SELECT
        k.thanh_pho,
        k.ma_khach,
        k.ten,
        t.tong_chi,
        RANK() OVER (
            PARTITION BY k.thanh_pho
            ORDER BY t.tong_chi DESC
        ) AS hang
    FROM chi_tieu AS t
    JOIN khach_hang AS k ON k.ma_khach = t.ma_khach
    WHERE k.thanh_pho IS NOT NULL
)
SELECT thanh_pho, ma_khach, ten, tong_chi
FROM xep_hang
WHERE hang = 1
ORDER BY thanh_pho, ma_khach;
```

Cùng câu hỏi này, bạn có thể làm lại bằng pandas ở bài [Khách chi nhiều nhất từng thành phố](/practice/chi-nhieu-nhat). Viết được cả hai kiểu thì đọc code của ai cũng không ngại.
````
