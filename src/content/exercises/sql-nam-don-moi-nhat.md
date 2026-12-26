---
title: Năm đơn mới nhất
level: dễ
track: sql
language: sql
tables: don_hang
lesson: co-so-du-lieu-va-select
minutes: 6
---

Màn hình của quản lý luôn hiện 5 đơn mới nhất của cả chuỗi. Lấy `ma_don`, `thoi_gian`, `kenh`, đơn mới nhất đứng đầu. Hai đơn cùng một phút thì đơn có `ma_don` lớn hơn đứng trước.

```output
ma_don | thoi_gian        | kenh
-------+------------------+----------
  5946 | 2025-12-31 20:24 | giao hàng
  5945 | 2025-12-31 20:00 | tại quán
  5944 | 2025-12-31 18:50 | mang đi
  5943 | 2025-12-31 18:16 | mang đi
  5942 | 2025-12-31 15:51 | mang đi
(5 hàng)
```

```starter
SELECT ma_don, thoi_gian, kenh
FROM don_hang
LIMIT 5;
```

```tests
-- test: dữ liệu của quán
-- test: có thêm hai đơn cùng một phút
INSERT INTO don_hang (ma_don, ma_khach, ma_cua_hang, thoi_gian, kenh, phi_giao, trang_thai)
VALUES (5947, 12, 1, '2025-12-31 21:10', 'tại quán', NULL, 'hoàn thành'),
       (5948, NULL, 4, '2025-12-31 21:10', 'mang đi', NULL, 'hoàn thành');
-- test ẩn: một đơn ghi giấy hôm trước, hôm nay mới nhập vào máy
INSERT INTO don_hang (ma_don, ma_khach, ma_cua_hang, thoi_gian, kenh, phi_giao, trang_thai)
VALUES (5947, NULL, 3, '2025-12-30 09:15', 'tại quán', NULL, 'hoàn thành');
```

```mistake note="Mã đơn lớn chưa chắc là đơn mới: có đơn ghi giấy hôm trước, hôm sau mới nhập vào máy. Hãy xếp theo thoi_gian."
SELECT ma_don, thoi_gian, kenh FROM don_hang ORDER BY ma_don DESC LIMIT 5;
```

```mistake note="Đây là 5 đơn cũ nhất."
SELECT ma_don, thoi_gian, kenh FROM don_hang ORDER BY thoi_gian, ma_don LIMIT 5;
```

```mistake note="Đúng đơn rồi, còn hai đơn cùng một phút đang đứng ngược. DESC chỉ có tác dụng với cột đứng ngay trước nó."
SELECT ma_don, thoi_gian, kenh FROM don_hang ORDER BY thoi_gian DESC, ma_don LIMIT 5;
```

```hint
Xếp giảm dần rồi mới cắt lấy 5 hàng. Mỗi cột trong `ORDER BY` có `DESC` của riêng nó.
```

````solution
```sql
SELECT ma_don, thoi_gian, kenh
FROM don_hang
ORDER BY thoi_gian DESC, ma_don DESC
LIMIT 5;
```

Cột `thoi_gian` là chữ, vậy mà xếp vẫn đúng theo thời gian. Đó là nhờ cách viết `năm-tháng-ngày giờ:phút`: phần lớn hơn đứng trước, số nào cũng đủ chữ số, nên so từng chữ cái cũng là so thời gian. Viết `31/12/2025` thì hỏng ngay, vì `31/01` sẽ đứng sau `05/12`.
````
