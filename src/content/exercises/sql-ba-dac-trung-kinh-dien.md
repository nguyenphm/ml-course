---
title: Ba đặc trưng kinh điển của khách hàng
level: khó
track: sql
language: sql
tables: don_hang, chi_tiet_don
lesson: sql-cho-ml
minutes: 22
---

Muốn đoán khách sắp làm gì, người ta gần như luôn bắt đầu từ ba câu hỏi: mua gần đây nhất khi nào, mua bao nhiêu lần, chi bao nhiêu tiền. Đứng ở **ngày chốt 30 tháng 9 năm 2025**, nhìn lại **90 ngày** (từ 3 tháng 7 tới hết 30 tháng 9), với mỗi thành viên có ít nhất một đơn `hoàn thành` trong khoảng đó, lấy:

- `ma_khach`
- `ngay_vang`: từ đơn cuối cùng tới ngày chốt là mấy ngày
- `so_don`: số đơn
- `tong_chi`: tổng tiền món

Chỉ tính đơn `hoàn thành`. Xếp theo `ma_khach`.

```output
ma_khach | ngay_vang | so_don | tong_chi
---------+-----------+--------+---------
       2 |      21.0 |      3 |   352000
       3 |      42.0 |      3 |   148000
       4 |      18.0 |      9 |   736000
       6 |      26.0 |      3 |   151000
       7 |       1.0 |      6 |   624000
       8 |      51.0 |      3 |   176000
       9 |       0.0 |      7 |   508000
      10 |      34.0 |      7 |   819000
(259 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT ma_khach, DATE(thoi_gian) AS ngay
FROM don_hang
WHERE ma_khach IS NOT NULL
  AND trang_thai = 'hoàn thành'
  AND DATE(thoi_gian) <= '2025-09-30'
  AND DATE(thoi_gian) > DATE('2025-09-30', '-90 days')
LIMIT 5;
```

```tests
-- test: dữ liệu của quán
-- test: khách số 2 mua thêm đúng ngày chốt
INSERT INTO don_hang (ma_don, ma_khach, ma_cua_hang, thoi_gian, kenh, phi_giao, trang_thai)
VALUES (5947, 2, 1, '2025-09-30 20:45', 'mang đi', NULL, 'hoàn thành');
INSERT INTO chi_tiet_don (ma_don, ma_mon, so_luong, don_gia)
VALUES (5947, 1, 2, 27000), (5947, 13, 1, 30000), (5947, 15, 1, 42000);
-- test ẩn: hủy vài đơn rải rác
UPDATE don_hang SET trang_thai = 'đã hủy' WHERE ma_don % 5 = 0;
```

```mistake note="so_don đang đếm số dòng món: đơn có ba món bị tính thành ba đơn. Dùng COUNT(DISTINCT ma_don), hoặc gom mỗi đơn về một hàng trước."
SELECT d.ma_khach, CAST(JULIANDAY('2025-09-30') - JULIANDAY(MAX(DATE(d.thoi_gian))) AS INTEGER) AS ngay_vang,
    COUNT(*) AS so_don, SUM(c.so_luong * c.don_gia) AS tong_chi
FROM don_hang AS d JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
WHERE d.ma_khach IS NOT NULL AND d.trang_thai = 'hoàn thành'
  AND DATE(d.thoi_gian) <= '2025-09-30' AND DATE(d.thoi_gian) > DATE('2025-09-30', '-90 days')
GROUP BY d.ma_khach ORDER BY d.ma_khach;
```

```mistake note="Đang nhìn trộm tương lai: chưa chặn các đơn sau ngày chốt, nên có người vắng số ngày âm."
SELECT d.ma_khach, CAST(JULIANDAY('2025-09-30') - JULIANDAY(MAX(DATE(d.thoi_gian))) AS INTEGER) AS ngay_vang,
    COUNT(DISTINCT d.ma_don) AS so_don, SUM(c.so_luong * c.don_gia) AS tong_chi
FROM don_hang AS d JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
WHERE d.ma_khach IS NOT NULL AND d.trang_thai = 'hoàn thành' AND DATE(d.thoi_gian) > DATE('2025-09-30', '-90 days')
GROUP BY d.ma_khach ORDER BY d.ma_khach;
```

```mistake note="Mất các đơn của chính ngày chốt: chuỗi 2025-09-30 20:45 lớn hơn 2025-09-30. So bằng DATE(thoi_gian)."
SELECT d.ma_khach, CAST(JULIANDAY('2025-09-30') - JULIANDAY(MAX(DATE(d.thoi_gian))) AS INTEGER) AS ngay_vang,
    COUNT(DISTINCT d.ma_don) AS so_don, SUM(c.so_luong * c.don_gia) AS tong_chi
FROM don_hang AS d JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
WHERE d.ma_khach IS NOT NULL AND d.trang_thai = 'hoàn thành'
  AND d.thoi_gian <= '2025-09-30' AND DATE(d.thoi_gian) > DATE('2025-09-30', '-90 days')
GROUP BY d.ma_khach ORDER BY d.ma_khach;
```

```hint
Số ngày giữa hai mốc: `JULIANDAY(sau) - JULIANDAY(trước)`. Lấy `DATE(...)` trước để bỏ phần giờ.
```

```hint
Nối với `chi_tiet_don` thì mỗi đơn thành nhiều hàng. `SUM` tiền vẫn đúng, còn đếm đơn thì phải dùng `COUNT(DISTINCT ...)`.
```

````solution
```sql
SELECT
    d.ma_khach,
    JULIANDAY('2025-09-30')
        - JULIANDAY(MAX(DATE(d.thoi_gian))) AS ngay_vang,
    COUNT(DISTINCT d.ma_don) AS so_don,
    SUM(c.so_luong * c.don_gia) AS tong_chi
FROM don_hang AS d
JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
WHERE d.ma_khach IS NOT NULL
  AND d.trang_thai = 'hoàn thành'
  AND DATE(d.thoi_gian) <= '2025-09-30'
  AND DATE(d.thoi_gian) > DATE('2025-09-30', '-90 days')
GROUP BY d.ma_khach
ORDER BY d.ma_khach;
```

Bộ ba này có tên là **RFM**: recency (gần đây), frequency (thường xuyên), monetary (tiền). Dân tiếp thị đã dùng nó từ thời còn gửi thư quảng cáo qua bưu điện, và tới giờ nó vẫn là mốc so sánh đáng nể cho mọi mô hình về khách hàng.

Dấu hiệu nhìn trộm tương lai dễ thấy nhất là số ngày vắng bị **âm**. Dựng xong bảng đặc trưng nào, hãy xem giá trị nhỏ nhất và lớn nhất của từng cột trước khi đem đi huấn luyện.
````
