---
title: Bảng quán × loại món, không được thiếu ô nào
level: khó
track: sql
language: sql
tables: cua_hang, mon, don_hang, chi_tiet_don
lesson: sql-noi-bang
minutes: 22
source: Students and Examinations <https://leetcode.com/problems/students-and-examinations/>
---

Quản lý muốn một bảng đủ **mọi quán ghép với mọi loại món**, kể cả quán Đồi Chè chưa mở. Quán nào chưa bán được loại nào thì ghi 0, không được bỏ trống và không được thiếu hàng.

Chỉ tính đơn `hoàn thành`. Lấy `quan`, `loai`, `so_ly` (tổng `so_luong`), xếp theo `quan`, rồi `loai`.

```output
quan     | loai   | so_ly
---------+--------+------
Bến Nước | bánh   |   434
Bến Nước | cà phê |   907
Bến Nước | trà    |   445
Bến Nước | đá xay |   123
Cầu Gỗ   | bánh   |   508
Cầu Gỗ   | cà phê |   917
Cầu Gỗ   | trà    |   428
Cầu Gỗ   | đá xay |   172
(24 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT q.ten AS quan, m.loai, SUM(c.so_luong) AS so_ly
FROM cua_hang AS q
JOIN don_hang AS d ON d.ma_cua_hang = q.ma_cua_hang
JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
JOIN mon AS m ON m.ma_mon = c.ma_mon
GROUP BY q.ma_cua_hang, m.loai
ORDER BY quan, m.loai;
```

```tests
-- test: dữ liệu của quán
-- test: Gốc Đa chưa bán được ly đá xay nào
DELETE FROM chi_tiet_don
WHERE ma_mon IN (SELECT ma_mon FROM mon WHERE loai = 'đá xay')
  AND ma_don IN (SELECT ma_don FROM don_hang WHERE ma_cua_hang = (SELECT ma_cua_hang FROM cua_hang WHERE ten = 'Gốc Đa'));
-- test ẩn: thêm loại món mới, chưa quán nào bán
INSERT INTO mon (ma_mon, ten, loai, gia, calo) VALUES (18, 'Nước cam', 'nước ép', 35000, 110);
```

```mistake note="Thiếu quán Đồi Chè, và thiếu cả những cặp chưa bán được. Bảng chỉ có các cặp đã từng xảy ra."
SELECT q.ten AS quan, m.loai, SUM(c.so_luong) AS so_ly
FROM cua_hang AS q
JOIN don_hang AS d ON d.ma_cua_hang = q.ma_cua_hang AND d.trang_thai = 'hoàn thành'
JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
JOIN mon AS m ON m.ma_mon = c.ma_mon
GROUP BY q.ma_cua_hang, m.loai ORDER BY quan, m.loai;
```

```mistake note="Đang tính cả đơn bị hủy."
SELECT q.ten AS quan, l.loai, COALESCE(b.so_ly, 0) AS so_ly
FROM cua_hang AS q CROSS JOIN (SELECT DISTINCT loai FROM mon) AS l
LEFT JOIN (
    SELECT d.ma_cua_hang, m.loai, SUM(c.so_luong) AS so_ly
    FROM don_hang AS d JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don JOIN mon AS m ON m.ma_mon = c.ma_mon
    GROUP BY d.ma_cua_hang, m.loai
) AS b ON b.ma_cua_hang = q.ma_cua_hang AND b.loai = l.loai
ORDER BY quan, l.loai;
```

```hint
Dựng cái khung đủ mọi cặp trước: `cua_hang` ghép `CROSS JOIN` với danh sách các loại món.
```

```hint
Viết riêng một câu con đếm số ly theo `(ma_cua_hang, loai)`, rồi `LEFT JOIN` nó vào khung theo cả hai cột. Ô nào không có số thì `COALESCE` về 0.
```

````solution
```sql
SELECT q.ten AS quan, l.loai, COALESCE(b.so_ly, 0) AS so_ly
FROM cua_hang AS q
CROSS JOIN (SELECT DISTINCT loai FROM mon) AS l
LEFT JOIN (
    SELECT d.ma_cua_hang, m.loai, SUM(c.so_luong) AS so_ly
    FROM don_hang AS d
    JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
    JOIN mon AS m ON m.ma_mon = c.ma_mon
    WHERE d.trang_thai = 'hoàn thành'
    GROUP BY d.ma_cua_hang, m.loai
) AS b
    ON b.ma_cua_hang = q.ma_cua_hang
   AND b.loai = l.loai
ORDER BY quan, l.loai;
```

Hai bước này dùng được cho mọi báo cáo dạng lưới: **dựng khung trước, đắp số vào sau**. Dữ liệu huấn luyện cũng vậy. Muốn mô hình đoán "ngày mai quán này bán bao nhiêu trà" thì phải có cả những ngày bán được 0 ly, thiếu chúng là mô hình tưởng ngày nào cũng có khách.
````
