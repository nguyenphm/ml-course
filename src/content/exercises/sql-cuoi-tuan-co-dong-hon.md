---
title: Cuối tuần có đông hơn không?
level: vừa
track: sql
language: sql
tables: don_hang
lesson: sql-gom-nhom
minutes: 15
---

Có người bảo: "Ngày thường bán được nhiều hơn cuối tuần, số đơn nhiều gấp đôi còn gì". Bạn thấy sai sai, vì một tuần có tới năm ngày thường mà chỉ có hai ngày cuối tuần.

Chia mọi đơn thành hai loại, `cuối tuần` (thứ bảy, chủ nhật) và `ngày thường`. Với mỗi `loai_ngay`, lấy:

- `so_don`: tổng số đơn
- `so_ngay`: số ngày khác nhau có đơn
- `don_moi_ngay`: trung bình mỗi ngày bao nhiêu đơn, làm tròn 1 chữ số thập phân

Xếp theo `loai_ngay`. Hàm `STRFTIME('%w', thoi_gian)` cho ra thứ trong tuần dưới dạng chữ, từ `'0'` là chủ nhật tới `'6'` là thứ bảy.

```output
loai_ngay   | so_don | so_ngay | don_moi_ngay
------------+--------+---------+-------------
cuối tuần   |   1780 |     104 |         17.1
ngày thường |   4166 |     261 |         16.0
(2 hàng)
```

```starter
SELECT STRFTIME('%w', thoi_gian) AS thu, COUNT(*) AS so_don
FROM don_hang
GROUP BY thu;
```

```tests
-- test: dữ liệu của quán
-- test: từ tháng 7 nghỉ chủ nhật
DELETE FROM danh_gia WHERE ma_don IN (SELECT ma_don FROM don_hang WHERE thoi_gian >= '2025-07-01' AND STRFTIME('%w', thoi_gian) = '0');
DELETE FROM chi_tiet_don WHERE ma_don IN (SELECT ma_don FROM don_hang WHERE thoi_gian >= '2025-07-01' AND STRFTIME('%w', thoi_gian) = '0');
DELETE FROM don_hang WHERE thoi_gian >= '2025-07-01' AND STRFTIME('%w', thoi_gian) = '0';
-- test ẩn: chỉ xét quán số 2
DELETE FROM danh_gia WHERE ma_don IN (SELECT ma_don FROM don_hang WHERE ma_cua_hang <> 2);
DELETE FROM chi_tiet_don WHERE ma_don IN (SELECT ma_don FROM don_hang WHERE ma_cua_hang <> 2);
DELETE FROM don_hang WHERE ma_cua_hang <> 2;
```

```mistake note="STRFTIME trả về chữ chứ không phải số. So với số 0 và 6 thì không hàng nào khớp, phải viết '0' và '6'."
SELECT CASE WHEN STRFTIME('%w', thoi_gian) IN (0, 6) THEN 'cuối tuần' ELSE 'ngày thường' END AS loai_ngay,
    COUNT(*) AS so_don, COUNT(DISTINCT DATE(thoi_gian)) AS so_ngay,
    ROUND(1.0 * COUNT(*) / COUNT(DISTINCT DATE(thoi_gian)), 1) AS don_moi_ngay
FROM don_hang GROUP BY loai_ngay ORDER BY loai_ngay;
```

```mistake note="so_ngay đang đếm số thứ khác nhau (2 và 5), chưa phải số ngày trên lịch."
SELECT CASE WHEN STRFTIME('%w', thoi_gian) IN ('0', '6') THEN 'cuối tuần' ELSE 'ngày thường' END AS loai_ngay,
    COUNT(*) AS so_don, COUNT(DISTINCT STRFTIME('%w', thoi_gian)) AS so_ngay,
    ROUND(1.0 * COUNT(*) / COUNT(DISTINCT STRFTIME('%w', thoi_gian)), 1) AS don_moi_ngay
FROM don_hang GROUP BY loai_ngay ORDER BY loai_ngay;
```

```hint
Tạo cột `loai_ngay` bằng `CASE`, rồi gom nhóm theo chính cột đó.
```

```hint
Số ngày là `COUNT(DISTINCT DATE(thoi_gian))`. Chia số đơn cho số ngày, nhớ biến một bên thành số thập phân.
```

````solution
```sql
SELECT
    CASE
        WHEN STRFTIME('%w', thoi_gian) IN ('0', '6') THEN 'cuối tuần'
        ELSE 'ngày thường'
    END AS loai_ngay,
    COUNT(*) AS so_don,
    COUNT(DISTINCT DATE(thoi_gian)) AS so_ngay,
    ROUND(
        1.0 * COUNT(*) / COUNT(DISTINCT DATE(thoi_gian)),
        1
    ) AS don_moi_ngay
FROM don_hang
GROUP BY loai_ngay
ORDER BY loai_ngay;
```

Tổng số đơn của ngày thường đúng là nhiều hơn, nhưng tính theo mỗi ngày thì cuối tuần mới đông hơn. So hai nhóm có độ lớn khác nhau thì phải đưa về cùng một đơn vị: đơn mỗi ngày, doanh thu mỗi khách, lỗi trên một nghìn lượt gọi.
````
