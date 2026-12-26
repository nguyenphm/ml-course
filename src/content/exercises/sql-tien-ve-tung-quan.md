---
title: Tiền về từng quán, cả món lẫn phí giao
level: khó
track: sql
language: sql
tables: cua_hang, don_hang, chi_tiet_don
lesson: sql-noi-bang
minutes: 20
---

Kế toán cần bảng tổng kết năm. Với mỗi quán **đã có đơn**, chỉ tính các đơn `hoàn thành`, lấy:

- `quan`: tên quán
- `tien_mon`: tổng tiền món (`so_luong * don_gia`)
- `tien_giao`: tổng phí giao
- `tong`: hai số trên cộng lại

Quán thu nhiều nhất đứng đầu.

```output
quan     |  tien_mon | tien_giao |      tong
---------+-----------+-----------+----------
Hiên Nhà | 119007000 |   3610000 | 122617000
Vườn Sau | 116457000 |   3475000 | 119932000
Cầu Gỗ   |  73676000 |   2150000 |  75826000
Gốc Đa   |  68804000 |   2025000 |  70829000
Bến Nước |  68183000 |   1690000 |  69873000
(5 hàng)
```

```starter
SELECT q.ten AS quan, SUM(d.phi_giao) AS tien_giao
FROM cua_hang AS q
JOIN don_hang AS d ON d.ma_cua_hang = q.ma_cua_hang
WHERE d.trang_thai = 'hoàn thành'
GROUP BY q.ma_cua_hang;
```

```tests
-- test: dữ liệu của quán
-- test: Cầu Gỗ miễn phí giao cả năm
UPDATE don_hang SET phi_giao = 0
WHERE ma_cua_hang = (SELECT ma_cua_hang FROM cua_hang WHERE ten = 'Cầu Gỗ') AND kenh = 'giao hàng';
-- test ẩn: tháng 12 hủy sạch đơn của Hiên Nhà
UPDATE don_hang SET trang_thai = 'đã hủy'
WHERE ma_cua_hang = (SELECT ma_cua_hang FROM cua_hang WHERE ten = 'Hiên Nhà')
  AND thoi_gian >= '2025-12-01';
```

```mistake note="Phí giao bị nhân lên: đơn có ba món thành ba hàng sau khi nối, và phí của nó bị cộng ba lần. Gom chi_tiet_don về mỗi đơn một hàng trước đã."
SELECT q.ten AS quan, SUM(c.so_luong * c.don_gia) AS tien_mon, SUM(d.phi_giao) AS tien_giao,
    SUM(c.so_luong * c.don_gia) + SUM(d.phi_giao) AS tong
FROM cua_hang AS q
JOIN don_hang AS d ON d.ma_cua_hang = q.ma_cua_hang
JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
WHERE d.trang_thai = 'hoàn thành' GROUP BY q.ma_cua_hang ORDER BY tong DESC;
```

```mistake note="SUM(DISTINCT phi_giao) chỉ cộng các mức phí khác nhau, 15.000 dù có 300 đơn cũng chỉ tính một lần."
SELECT q.ten AS quan, SUM(c.so_luong * c.don_gia) AS tien_mon, SUM(DISTINCT d.phi_giao) AS tien_giao,
    SUM(c.so_luong * c.don_gia) + SUM(DISTINCT d.phi_giao) AS tong
FROM cua_hang AS q
JOIN don_hang AS d ON d.ma_cua_hang = q.ma_cua_hang
JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
WHERE d.trang_thai = 'hoàn thành' GROUP BY q.ma_cua_hang ORDER BY tong DESC;
```

```mistake note="Cộng tong từng đơn thì mất đơn không giao: tiền món cộng NULL ra NULL, và SUM bỏ qua cả đơn đó."
SELECT q.ten AS quan, SUM(t.tien_mon) AS tien_mon, SUM(d.phi_giao) AS tien_giao, SUM(t.tien_mon + d.phi_giao) AS tong
FROM cua_hang AS q
JOIN don_hang AS d ON d.ma_cua_hang = q.ma_cua_hang
JOIN (SELECT ma_don, SUM(so_luong * don_gia) AS tien_mon FROM chi_tiet_don GROUP BY ma_don) AS t ON t.ma_don = d.ma_don
WHERE d.trang_thai = 'hoàn thành' GROUP BY q.ma_cua_hang ORDER BY tong DESC;
```

```hint
Kiểm tra nhanh: bỏ bảng `chi_tiet_don` ra, tổng phí giao có đổi không? Nếu đổi thì nó đang bị nhân lên.
```

```hint
Viết một câu con trong ngoặc: gom `chi_tiet_don` theo `ma_don` để mỗi đơn còn đúng một hàng, rồi nối câu con đó vào.
```

````solution
```sql
SELECT
    q.ten AS quan,
    SUM(t.tien_mon) AS tien_mon,
    SUM(d.phi_giao) AS tien_giao,
    SUM(t.tien_mon) + SUM(d.phi_giao) AS tong
FROM cua_hang AS q
JOIN don_hang AS d ON d.ma_cua_hang = q.ma_cua_hang
JOIN (
    SELECT ma_don, SUM(so_luong * don_gia) AS tien_mon
    FROM chi_tiet_don
    GROUP BY ma_don
) AS t ON t.ma_don = d.ma_don
WHERE d.trang_thai = 'hoàn thành'
GROUP BY q.ma_cua_hang
ORDER BY tong DESC;
```

Quy tắc chung: mỗi bảng con phải về đúng **một hàng cho mỗi khóa nối** trước khi nối. Lỗi này nguy hiểm vì con số vẫn trông hợp lý, tiền món vẫn đúng, chỉ có phí giao là cao gần gấp đôi.
````
