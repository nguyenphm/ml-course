---
title: Hai người trùng tên
level: dễ
track: sql
language: sql
tables: khach_hang
lesson: sql-gom-nhom
minutes: 6
source: Duplicate Emails <https://leetcode.com/problems/duplicate-emails/>
---

Nhân viên gọi "mời chị Trang nhận nước" thì hai người cùng đứng lên. Tìm những họ tên có **từ hai khách trở lên**. Lấy `ten` và `so_nguoi`, đông nhất đứng đầu, bằng nhau thì theo `ten`.

```output
ten              | so_nguoi
-----------------+---------
Nguyễn Gia Trang |        2
(1 hàng)
```

```starter
SELECT ten
FROM khach_hang;
```

```tests
-- test: dữ liệu của quán
-- test: có thêm vài người trùng tên
INSERT INTO khach_hang (ma_khach, ten, ngay_dang_ky)
VALUES (401, 'Nguyễn Gia Trang', '2025-12-30'),
       (402, 'Lê Khánh An', '2025-12-30'),
       (403, 'Bạch Tuyết', '2025-12-31');
-- test ẩn: hai người tên An
UPDATE khach_hang SET ten = 'An' WHERE ma_khach IN (10, 42);
```

```mistake note="Đây là mọi cái tên. Chỉ giữ những tên có từ hai người."
SELECT ten, COUNT(*) AS so_nguoi FROM khach_hang GROUP BY ten ORDER BY so_nguoi DESC, ten;
```

```hint
Gom theo `ten`, đếm mỗi nhóm, rồi lọc nhóm bằng `HAVING`.
```

````solution
```sql
SELECT ten, COUNT(*) AS so_nguoi
FROM khach_hang
GROUP BY ten
HAVING COUNT(*) > 1
ORDER BY so_nguoi DESC, ten;
```

Hãy nhớ câu này như một phản xạ. Nhận một bảng lạ, việc đầu tiên nên làm là thay `ten` bằng cột bạn **tưởng** là không trùng rồi chạy thử. Ra 0 hàng thì yên tâm. Ra vài nghìn hàng thì bạn vừa tránh được một lần nối bảng nhân đôi dữ liệu.

Nó cũng cho thấy vì sao không lấy tên người làm khóa chính.
````
