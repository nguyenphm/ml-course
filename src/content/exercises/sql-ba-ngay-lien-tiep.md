---
title: Ghé quán ba ngày liền
level: khó
track: sql
language: sql
tables: don_hang
lesson: sql-cte-va-window
minutes: 28
source: Human Traffic of Stadium <https://leetcode.com/problems/human-traffic-of-stadium/>
---

Tìm mọi đợt mà một thành viên ghé quán **từ ba ngày liên tiếp trở lên**. Một ngày mua mấy đơn cũng chỉ tính là một ngày. Tính cả đơn bị hủy.

Mỗi đợt lấy một hàng: `ma_khach`, `tu_ngay`, `den_ngay`, `so_ngay`. Một người có hai đợt thì ra hai hàng. Xếp theo `ma_khach`, rồi `tu_ngay`.

```output
ma_khach | tu_ngay    | den_ngay   | so_ngay
---------+------------+------------+--------
      13 | 2025-03-04 | 2025-03-07 |       4
      55 | 2025-05-10 | 2025-05-12 |       3
     140 | 2025-08-21 | 2025-08-23 |       3
     140 | 2025-09-30 | 2025-10-02 |       3
     216 | 2025-12-03 | 2025-12-05 |       3
     233 | 2025-09-25 | 2025-09-27 |       3
     237 | 2025-05-11 | 2025-05-13 |       3
(7 hàng)
```

```starter
SELECT DISTINCT ma_khach, DATE(thoi_gian) AS ngay
FROM don_hang
WHERE ma_khach = 13
  AND thoi_gian >= '2025-03-01'
ORDER BY ngay
LIMIT 8;
```

```tests
-- test: dữ liệu của quán
-- test: khách số 2 ghé hai đợt trong tháng 12
INSERT INTO don_hang (ma_don, ma_khach, ma_cua_hang, thoi_gian, kenh, phi_giao, trang_thai)
VALUES (6001, 2, 1, '2025-12-01 08:00', 'tại quán', NULL, 'hoàn thành'),
       (6002, 2, 1, '2025-12-02 08:00', 'tại quán', NULL, 'hoàn thành'),
       (6003, 2, 1, '2025-12-02 15:00', 'mang đi', NULL, 'hoàn thành'),
       (6004, 2, 1, '2025-12-03 08:00', 'tại quán', NULL, 'hoàn thành'),
       (6005, 2, 1, '2025-12-21 08:00', 'tại quán', NULL, 'hoàn thành'),
       (6006, 2, 1, '2025-12-22 08:00', 'tại quán', NULL, 'hoàn thành'),
       (6007, 2, 1, '2025-12-23 08:00', 'tại quán', NULL, 'hoàn thành'),
       (6008, 2, 1, '2025-12-24 08:00', 'tại quán', NULL, 'hoàn thành');
-- test ẩn: vắt qua cuối tháng
INSERT INTO don_hang (ma_don, ma_khach, ma_cua_hang, thoi_gian, kenh, phi_giao, trang_thai)
VALUES (6001, 5, 1, '2025-02-27 08:00', 'tại quán', NULL, 'hoàn thành'),
       (6002, 5, 1, '2025-02-28 08:00', 'tại quán', NULL, 'hoàn thành'),
       (6003, 5, 1, '2025-03-01 08:00', 'tại quán', NULL, 'hoàn thành');
```

```mistake note="Người mua hai đơn trong một ngày bị đánh số hai lần, làm gãy đợt của họ. Rút mỗi khách mỗi ngày về một hàng trước."
WITH x AS (
    SELECT ma_khach, DATE(thoi_gian) AS ngay,
        DATE(thoi_gian, '-' || ROW_NUMBER() OVER (PARTITION BY ma_khach ORDER BY thoi_gian) || ' days') AS moc
    FROM don_hang WHERE ma_khach IS NOT NULL
)
SELECT ma_khach, MIN(ngay) AS tu_ngay, MAX(ngay) AS den_ngay, COUNT(DISTINCT ngay) AS so_ngay
FROM x GROUP BY ma_khach, moc HAVING COUNT(DISTINCT ngay) >= 3 ORDER BY ma_khach, tu_ngay;
```

```hint
Trước hết, mỗi khách mỗi ngày chỉ giữ một hàng.
```

```hint
Đánh số các ngày của từng khách: 1, 2, 3... Với những ngày liền nhau, ngày tăng 1 thì số thứ tự cũng tăng 1. Vậy hiệu của chúng có gì đặc biệt?
```

```hint
Hiệu `ngày trừ số thứ tự` không đổi trong suốt một đợt liền nhau, và nhảy sang giá trị khác khi có ngày bị ngắt. Gom nhóm theo chính cái hiệu đó.
```

````solution
```sql
WITH ngay_ghe AS (
    SELECT DISTINCT ma_khach, DATE(thoi_gian) AS ngay
    FROM don_hang
    WHERE ma_khach IS NOT NULL
),
danh_so AS (
    SELECT
        ma_khach,
        ngay,
        JULIANDAY(ngay) - ROW_NUMBER() OVER (
            PARTITION BY ma_khach ORDER BY ngay
        ) AS moc
    FROM ngay_ghe
)
SELECT
    ma_khach,
    MIN(ngay) AS tu_ngay,
    MAX(ngay) AS den_ngay,
    COUNT(*) AS so_ngay
FROM danh_so
GROUP BY ma_khach, moc
HAVING COUNT(*) >= 3
ORDER BY ma_khach, tu_ngay;
```

Mẹo này có tên riêng là **gaps and islands** (khoảng trống và hòn đảo). Lấy khách số 13 làm ví dụ, ngày 4, 5, 6, 7 tháng 3 mang số thứ tự liền nhau, nên ngày trừ số thứ tự luôn ra cùng một con số. Cả bốn ngày rơi vào một nhóm.

Nhớ được mẹo này là bạn làm được cả loạt câu hỏi: chuỗi ngày học liên tục trên một ứng dụng, máy chủ lỗi liên tiếp mấy phút, cảm biến đứng yên bao lâu.
````
