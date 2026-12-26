---
title: Khách đã nếm đủ mọi loại món
level: vừa
track: sql
language: sql
tables: khach_hang, don_hang, chi_tiet_don, mon
lesson: sql-cte-va-window
minutes: 14
source: Customers Who Bought All Products <https://leetcode.com/problems/customers-who-bought-all-products/>
---

Tìm những khách ở **Hải Phòng** đã từng mua **đủ mọi loại món** có trong thực đơn. Hiện thực đơn có 4 loại, nhưng mai mốt có thêm loại mới thì câu của bạn vẫn phải đúng. Tính cả đơn bị hủy.

Lấy `ma_khach`, `ten`, xếp theo `ma_khach`.

```output
ma_khach | ten
---------+------------------
      30 | Nguyễn Quang Hoa
      59 | Nguyễn Khánh Hải
      61 | Dương Gia Lan
      86 | Nguyễn Khánh Hà
     123 | Trần Thị Long
     237 | Nguyễn Minh Hà
     287 | Nguyễn Quang Linh
     318 | Nguyễn Gia Trang
(9 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT k.ma_khach, k.ten, COUNT(*) AS so_dong_mon
FROM khach_hang AS k
JOIN don_hang AS d ON d.ma_khach = k.ma_khach
JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
WHERE k.thanh_pho = 'Hải Phòng'
GROUP BY k.ma_khach;
```

```tests
-- test: dữ liệu của quán
-- test: khách số 86 mua thử nước ép, loại món mới
INSERT INTO mon (ma_mon, ten, loai, gia, calo) VALUES (18, 'Nước cam', 'nước ép', 35000, 110);
INSERT INTO don_hang (ma_don, ma_khach, ma_cua_hang, thoi_gian, kenh, phi_giao, trang_thai)
VALUES (5947, 86, 1, '2025-12-31 21:00', 'tại quán', NULL, 'hoàn thành');
INSERT INTO chi_tiet_don (ma_don, ma_mon, so_luong, don_gia) VALUES (5947, 18, 1, 35000);
-- test ẩn: bỏ hẳn loại đá xay
DELETE FROM chi_tiet_don WHERE ma_mon IN (SELECT ma_mon FROM mon WHERE loai = 'đá xay');
DELETE FROM mon WHERE loai = 'đá xay';
```

```mistake note="Đang đếm số dòng món, mua bốn ly trà cũng ra 4. Phải đếm số loại KHÁC NHAU."
SELECT k.ma_khach, k.ten FROM khach_hang AS k
JOIN don_hang AS d ON d.ma_khach = k.ma_khach JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don JOIN mon AS m ON m.ma_mon = c.ma_mon
WHERE k.thanh_pho = 'Hải Phòng' GROUP BY k.ma_khach
HAVING COUNT(m.loai) >= (SELECT COUNT(DISTINCT loai) FROM mon) ORDER BY k.ma_khach;
```

```mistake note="Số 4 viết cứng sẽ sai khi thực đơn thêm hoặc bớt loại món. Hãy để máy tự đếm số loại bằng một truy vấn con."
SELECT k.ma_khach, k.ten FROM khach_hang AS k
JOIN don_hang AS d ON d.ma_khach = k.ma_khach JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don JOIN mon AS m ON m.ma_mon = c.ma_mon
WHERE k.thanh_pho = 'Hải Phòng' GROUP BY k.ma_khach
HAVING COUNT(DISTINCT m.loai) = 4 ORDER BY k.ma_khach;
```

```hint
"Mua đủ mọi loại" nghĩa là số loại khác nhau khách đã mua **bằng** số loại có trong thực đơn.
```

```hint
Truy vấn con đặt được cả trong `HAVING`: `HAVING COUNT(DISTINCT m.loai) = (SELECT ...)`.
```

````solution
```sql
SELECT k.ma_khach, k.ten
FROM khach_hang AS k
JOIN don_hang AS d ON d.ma_khach = k.ma_khach
JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
JOIN mon AS m ON m.ma_mon = c.ma_mon
WHERE k.thanh_pho = 'Hải Phòng'
GROUP BY k.ma_khach
HAVING COUNT(DISTINCT m.loai) = (SELECT COUNT(DISTINCT loai) FROM mon)
ORDER BY k.ma_khach;
```

Đếm rồi so số đếm là mẹo chung cho mọi câu hỏi có chữ "đủ": ứng viên biết đủ mọi kỹ năng cần tuyển, máy chủ đã cài đủ mọi bản vá, học viên học đủ mọi bài.
````
