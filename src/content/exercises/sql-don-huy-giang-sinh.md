---
title: Đơn hủy tuần Giáng sinh
level: vừa
track: sql
language: sql
tables: don_hang
lesson: sql-loc-va-null
minutes: 12
source: Not Boring Movies <https://leetcode.com/problems/not-boring-movies/>
---

Tuần Giáng sinh, từ ngày 22 tới **hết** ngày 28 tháng 12 năm 2025, có mấy đơn **giao hàng hoặc mang đi** bị hủy. Quản lý muốn xem lại từng đơn.

Lấy `ma_don`, `thoi_gian`, `kenh`, xếp theo `thoi_gian`, cùng phút thì theo `ma_don`.

```output
ma_don | thoi_gian        | kenh
-------+------------------+----------
  5811 | 2025-12-25 07:00 | mang đi
  5815 | 2025-12-25 07:33 | giao hàng
  5816 | 2025-12-25 08:26 | giao hàng
  5819 | 2025-12-25 09:12 | giao hàng
  5845 | 2025-12-26 18:47 | giao hàng
  5848 | 2025-12-27 07:32 | giao hàng
  5881 | 2025-12-28 09:27 | giao hàng
(7 hàng)
```

```starter
SELECT ma_don, thoi_gian, kenh
FROM don_hang
WHERE trang_thai = 'đã hủy';
```

```tests
-- test: dữ liệu của quán
-- test: hủy thêm hai đơn sát ranh giới
UPDATE don_hang SET kenh = 'mang đi', phi_giao = NULL, trang_thai = 'đã hủy'
WHERE ma_don IN (
    (SELECT MAX(ma_don) FROM don_hang WHERE thoi_gian < '2025-12-29'),
    (SELECT MIN(ma_don) FROM don_hang WHERE thoi_gian >= '2025-12-29')
);
-- test ẩn: đơn đúng nửa đêm
INSERT INTO don_hang (ma_don, ma_khach, ma_cua_hang, thoi_gian, kenh, phi_giao, trang_thai)
VALUES (5947, NULL, 1, '2025-12-22 00:00', 'giao hàng', 15000, 'đã hủy'),
       (5948, NULL, 1, '2025-12-29 00:00', 'giao hàng', 15000, 'đã hủy');
```

```mistake note="Mất trọn ngày 28. Chuỗi 2025-12-28 09:27 lớn hơn 2025-12-28, nên BETWEEN dừng ngay lúc ngày 28 vừa bắt đầu."
SELECT ma_don, thoi_gian, kenh FROM don_hang
WHERE trang_thai = 'đã hủy' AND kenh IN ('giao hàng', 'mang đi')
  AND thoi_gian BETWEEN '2025-12-22' AND '2025-12-28' ORDER BY thoi_gian, ma_don;
```

```mistake note="Thiếu ngoặc quanh hai kênh: AND được xét trước OR, nên mọi điều kiện còn lại chỉ dính vào một kênh."
SELECT ma_don, thoi_gian, kenh FROM don_hang
WHERE kenh = 'mang đi' OR kenh = 'giao hàng' AND trang_thai = 'đã hủy'
  AND thoi_gian >= '2025-12-22' AND thoi_gian < '2025-12-29' ORDER BY thoi_gian, ma_don;
```

```mistake note="Đề chỉ hỏi đơn giao hàng và mang đi, chưa cần đơn tại quán."
SELECT ma_don, thoi_gian, kenh FROM don_hang
WHERE trang_thai = 'đã hủy'
  AND thoi_gian >= '2025-12-22' AND thoi_gian < '2025-12-29' ORDER BY thoi_gian, ma_don;
```

```hint
"Tới hết ngày 28" viết gọn nhất là **trước** ngày 29.
```

```hint
Cột bằng một trong nhiều giá trị thì dùng `IN ('a', 'b')`, khỏi lo thiếu ngoặc.
```

````solution
```sql
SELECT ma_don, thoi_gian, kenh
FROM don_hang
WHERE trang_thai = 'đã hủy'
  AND kenh IN ('giao hàng', 'mang đi')
  AND thoi_gian >= '2025-12-22'
  AND thoi_gian < '2025-12-29'
ORDER BY thoi_gian, ma_don;
```

Khoảng thời gian nào cũng nên viết theo kiểu này: **tính điểm đầu, không tính điểm cuối**. Hai khoảng liền nhau ghép lại thì vừa khít, không đơn nào bị đếm hai lần, cũng không đơn nào lọt qua khe. Cách viết `<= '2025-12-28 23:59'` trông cũng được, cho tới hôm có người đổi cột sang ghi cả giây.
````
