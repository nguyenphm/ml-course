---
title: Bảng giá treo ở quầy
level: dễ
track: sql
language: sql
tables: mon
lesson: co-so-du-lieu-va-select
minutes: 5
---

Quán sắp in bảng giá mới. Lấy `ten` và `gia` của mọi món, xếp **từ rẻ tới đắt**. Các món cùng giá thì xếp theo `ten`.

```output
ten              |   gia
-----------------+------
Bánh mì que      | 18000
Bánh chuối nướng | 25000
Cà phê đen       | 27000
Croissant bơ     | 30000
Cà phê sữa đá    | 32000
Bạc xỉu          | 35000
Cà phê muối      | 35000
Trà gừng mật ong | 38000
(17 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT *
FROM mon;
```

```tests
-- test: dữ liệu của quán
-- test: trà vải lên 52.000 đồng
UPDATE mon SET gia = 52000 WHERE ten = 'Trà vải';
-- test ẩn: thêm một món mới
INSERT INTO mon (ma_mon, ten, loai, gia, calo)
VALUES (18, 'Nước chanh', 'trà', 27000, 90);
```

```mistake note="Đang xếp từ đắt tới rẻ. Đề cần chiều ngược lại, là chiều mặc định của ORDER BY."
SELECT ten, gia FROM mon ORDER BY gia DESC, ten;
```

```mistake note="Đã xếp theo giá, còn thiếu tiêu chí thứ hai cho các món cùng giá."
SELECT ten, gia FROM mon ORDER BY gia, ma_mon;
```

```hint
`ORDER BY` nhận nhiều cột, cách nhau bằng dấu phẩy. Cột đứng sau chỉ được dùng tới khi cột đứng trước bằng nhau.
```

````solution
```sql
SELECT ten, gia
FROM mon
ORDER BY gia, ten;
```

Không ghi gì sau tên cột thì máy hiểu là `ASC`, từ nhỏ tới lớn.

Hãy tập thói quen thêm tiêu chí phụ mỗi khi cột xếp có thể trùng. Ba món cùng 45.000 đồng mà chỉ viết `ORDER BY gia` thì thứ tự giữa chúng là do máy tự chọn, và có thể đổi sau một lần nâng cấp phần mềm.
````
