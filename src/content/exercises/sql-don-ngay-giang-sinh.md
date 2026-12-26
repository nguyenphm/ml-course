---
title: Đơn ngày Giáng sinh là của ai?
level: dễ
track: sql
language: sql
tables: don_hang, khach_hang
lesson: sql-noi-bang
minutes: 8
source: Combine Two Tables <https://leetcode.com/problems/combine-two-tables/>
---

In danh sách **mọi** đơn trong ngày 25 tháng 12 năm 2025, kèm tên khách. Khách không phải thành viên thì ghi `khách vãng lai`.

Lấy `ma_don`, `khach`, `kenh`, xếp theo `ma_don`.

```output
ma_don | khach            | kenh
-------+------------------+----------
  5808 | Lê Khánh Bình    | mang đi
  5809 | Lê Quang Giang   | tại quán
  5810 | Phạm Khánh Giang | mang đi
  5811 | khách vãng lai   | mang đi
  5812 | Bùi Đức Yến      | tại quán
  5813 | khách vãng lai   | tại quán
  5814 | Bùi Đức Nam      | mang đi
  5815 | Phan Quang Phúc  | giao hàng
(20 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT ma_don, ma_khach, kenh
FROM don_hang
WHERE DATE(thoi_gian) = '2025-12-25'
ORDER BY ma_don;
```

```tests
-- test: dữ liệu của quán
-- test: hai khách vãng lai vừa mở thẻ thành viên
UPDATE don_hang SET ma_khach = 42 WHERE ma_don IN (5811, 5813);
-- test ẩn: cả ngày toàn khách vãng lai
UPDATE don_hang SET ma_khach = NULL WHERE DATE(thoi_gian) = '2025-12-25';
```

```mistake note="JOIN chỉ giữ đơn tìm được khách, nên mọi đơn của khách vãng lai biến mất. Danh sách gốc là đơn hàng, hãy giữ trọn nó bằng LEFT JOIN."
SELECT d.ma_don, COALESCE(k.ten, 'khách vãng lai') AS khach, d.kenh
FROM don_hang AS d JOIN khach_hang AS k ON k.ma_khach = d.ma_khach
WHERE DATE(d.thoi_gian) = '2025-12-25' ORDER BY d.ma_don;
```

```mistake note="Đúng số hàng rồi, còn ô trống chưa được thay bằng chữ. Dùng COALESCE."
SELECT d.ma_don, k.ten AS khach, d.kenh
FROM don_hang AS d LEFT JOIN khach_hang AS k ON k.ma_khach = d.ma_khach
WHERE DATE(d.thoi_gian) = '2025-12-25' ORDER BY d.ma_don;
```

```hint
Tự hỏi: bảng nào là danh sách gốc, không được mất hàng nào? Đặt bảng đó bên trái `LEFT JOIN`.
```

````solution
```sql
SELECT
    d.ma_don,
    COALESCE(k.ten, 'khách vãng lai') AS khach,
    d.kenh
FROM don_hang AS d
LEFT JOIN khach_hang AS k ON k.ma_khach = d.ma_khach
WHERE DATE(d.thoi_gian) = '2025-12-25'
ORDER BY d.ma_don;
```

Ngày hôm đó có 20 đơn, sáu đơn không có mã khách. Dùng `JOIN` thường thì báo cáo còn 14 đơn, mà nhìn vào không có gì báo cho bạn biết là thiếu. Vì vậy sau mỗi lần nối, hãy đếm lại số hàng.
````
