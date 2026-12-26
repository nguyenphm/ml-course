---
title: Một chỉ mục cho báo cáo chạy mỗi phút
level: vừa
track: sql
language: sql
tables: don_hang
lesson: sql-tao-bang-va-chi-muc
minutes: 12
---

Màn hình ở mỗi quán cứ một phút lại hỏi cơ sở dữ liệu câu này, chỉ khác mã quán và ngày:

```sql
SELECT COUNT(*)
FROM don_hang
WHERE ma_cua_hang = 4
  AND thoi_gian >= '2025-12-01';
```

Tạo **đúng một** chỉ mục trên `don_hang` giúp được câu đó nhiều nhất. Tên chỉ mục đặt gì cũng được.

Máy chấm nhìn xem chỉ mục của bạn gồm những cột nào, theo thứ tự nào, kèm kết quả của câu trên.

```output
cot_trong_chi_muc      | so_don
-----------------------+-------
ma_cua_hang, thoi_gian |    142
(1 hàng)
```

```starter
EXPLAIN QUERY PLAN
SELECT COUNT(*)
FROM don_hang
WHERE ma_cua_hang = 4
  AND thoi_gian >= '2025-12-01';
```

```tests
-- test: dữ liệu của quán
-- test: có thêm một đơn
INSERT INTO don_hang (ma_don, ma_khach, ma_cua_hang, thoi_gian, kenh, phi_giao, trang_thai)
VALUES (5947, NULL, 4, '2025-12-31 21:30', 'tại quán', NULL, 'hoàn thành');
```

```check
SELECT
    (SELECT GROUP_CONCAT(cot.name, ', ') FROM pragma_index_info(ds.name) AS cot) AS cot_trong_chi_muc,
    (SELECT COUNT(*) FROM don_hang WHERE ma_cua_hang = 4 AND thoi_gian >= '2025-12-01') AS so_don
FROM pragma_index_list('don_hang') AS ds;
```

```mistake note="Đúng hai cột nhưng ngược thứ tự. Xếp theo thời gian trước thì đơn của quán 4 nằm rải rác giữa đơn của các quán khác, máy phải lật qua đơn tháng 12 của mọi quán."
CREATE INDEX a ON don_hang (thoi_gian, ma_cua_hang);
```

```mistake note="Mới giúp được một nửa: máy nhảy tới đúng quán, rồi vẫn phải lật hết đơn cả năm của quán đó để lọc ngày."
CREATE INDEX a ON don_hang (ma_cua_hang);
```

```mistake note="Mới giúp được một nửa: máy nhảy tới tháng 12, rồi vẫn phải lật đơn của mọi quán."
CREATE INDEX a ON don_hang (thoi_gian);
```

```mistake note="Hai chỉ mục rời nhau. Mỗi lần đọc một bảng, máy thường chỉ dùng được một trong hai."
CREATE INDEX a ON don_hang (ma_cua_hang); CREATE INDEX b ON don_hang (thoi_gian);
```

```hint
Danh bạ điện thoại xếp theo họ, rồi mới theo tên. Tìm "họ Nguyễn, tên từ M trở đi" rất nhanh. Còn "mọi họ, tên từ M trở đi" thì phải lật cả cuốn.
```

```hint
Cột so sánh bằng `=` đứng trước, cột so sánh kiểu khoảng (`>=`, `<`) đứng sau.
```

````solution
```sql
CREATE INDEX don_theo_quan_va_gio
ON don_hang (ma_cua_hang, thoi_gian);
```

Trong chỉ mục này, mọi đơn của quán 4 nằm liền nhau và đã xếp sẵn theo giờ. Máy nhảy tới "quán 4, ngày 1 tháng 12" rồi đọc một mạch tới hết quán 4, không thừa hàng nào.

Chạy lại `EXPLAIN QUERY PLAN` sau khi tạo, bạn sẽ thấy `SEARCH ... USING COVERING INDEX ... (ma_cua_hang=? AND thoi_gian>?)`. Chữ `COVERING` là phần thưởng thêm: mọi cột mà câu hỏi cần đều có trong chỉ mục, nên máy khỏi phải mở bảng.
````
