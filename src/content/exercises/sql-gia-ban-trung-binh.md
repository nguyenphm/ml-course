---
title: Mỗi món bán được giá trung bình bao nhiêu?
level: vừa
track: sql
language: sql
tables: mon, chi_tiet_don
lesson: sql-noi-bang
minutes: 14
source: Average Selling Price <https://leetcode.com/problems/average-selling-price/>
---

Ngày 1 tháng 7 quán tăng giá vài món, nên cùng một ly bạc xỉu có lúc bán giá cũ, có lúc bán giá mới. Với **mọi** món trong thực đơn, lấy:

- `ten`
- `so_ly`: tổng số ly (hoặc cái) đã bán, chưa bán được lần nào thì ghi 0
- `gia_trung_binh`: trung bình **mỗi ly** bán được bao nhiêu tiền, làm tròn tới đồng. Món chưa bán được thì để trống

Xếp theo `ten`. Tính trên mọi dòng của `chi_tiet_don`.

```output
ten              | so_ly | gia_trung_binh
-----------------+-------+---------------
Bánh chuối nướng |   473 |        25000.0
Bánh mì que      |  1107 |        16661.0
Bạc xỉu          |  1235 |        33664.0
Cold brew cam    |   473 |        47300.0
Croissant bơ     |   939 |        29137.0
Cà phê muối      |   990 |        35000.0
Cà phê sữa đá    |  1783 |        30646.0
Cà phê đen       |   940 |        26162.0
(17 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT m.ten, c.so_luong, c.don_gia
FROM mon AS m
JOIN chi_tiet_don AS c ON c.ma_mon = m.ma_mon
LIMIT 5;
```

```tests
-- test: dữ liệu của quán
-- test: một đơn đặt 200 ly bạc xỉu giá sỉ
INSERT INTO don_hang (ma_don, ma_khach, ma_cua_hang, thoi_gian, kenh, phi_giao, trang_thai)
VALUES (5947, 1, 1, '2025-12-31 21:00', 'mang đi', NULL, 'hoàn thành');
INSERT INTO chi_tiet_don (ma_don, ma_mon, so_luong, don_gia) VALUES (5947, 3, 200, 20000);
-- test ẩn: hai món mới chưa ai mua
INSERT INTO mon (ma_mon, ten, loai, gia, calo)
VALUES (18, 'Nước chanh', 'trà', 27000, 90), (19, 'Bánh flan', 'bánh', 22000, 150);
```

```mistake note="AVG(don_gia) coi một dòng 200 ly ngang với một dòng 1 ly. Phải lấy tổng tiền chia cho tổng số ly."
SELECT m.ten, COALESCE(SUM(c.so_luong), 0) AS so_ly, ROUND(AVG(c.don_gia)) AS gia_trung_binh
FROM mon AS m LEFT JOIN chi_tiet_don AS c ON c.ma_mon = m.ma_mon
GROUP BY m.ma_mon ORDER BY m.ten;
```

```mistake note="Thiếu món chưa bán được lần nào. Giữ trọn thực đơn bằng LEFT JOIN."
SELECT m.ten, SUM(c.so_luong) AS so_ly, ROUND(1.0 * SUM(c.so_luong * c.don_gia) / SUM(c.so_luong)) AS gia_trung_binh
FROM mon AS m JOIN chi_tiet_don AS c ON c.ma_mon = m.ma_mon
GROUP BY m.ma_mon ORDER BY m.ten;
```

```mistake note="Món chưa bán thì so_ly phải là 0. SUM trên một nhóm không có số nào sẽ ra NULL chứ không ra 0."
SELECT m.ten, SUM(c.so_luong) AS so_ly, ROUND(1.0 * SUM(c.so_luong * c.don_gia) / SUM(c.so_luong)) AS gia_trung_binh
FROM mon AS m LEFT JOIN chi_tiet_don AS c ON c.ma_mon = m.ma_mon
GROUP BY m.ma_mon ORDER BY m.ten;
```

```hint
Trung bình mỗi ly bằng tổng tiền chia tổng số ly. Tiền của một dòng là `so_luong * don_gia`.
```

```hint
`COALESCE(SUM(...), 0)` đổi `NULL` thành 0. Chỉ cần làm vậy với `so_ly`.
```

````solution
```sql
SELECT
    m.ten,
    COALESCE(SUM(c.so_luong), 0) AS so_ly,
    ROUND(
        1.0 * SUM(c.so_luong * c.don_gia) / SUM(c.so_luong)
    ) AS gia_trung_binh
FROM mon AS m
LEFT JOIN chi_tiet_don AS c ON c.ma_mon = m.ma_mon
GROUP BY m.ma_mon
ORDER BY m.ten;
```

Đây là **trung bình có trọng số**: dòng nào bán nhiều ly thì nặng ký hơn. Nó giống hệt cách tính điểm trung bình môn, bài thi hệ số 3 phải nặng hơn bài miệng hệ số 1.

Món chưa bán được thì `so_ly` là 0, còn giá trung bình để trống. Hai ô trông như cùng một chuyện nhưng khác nhau: "bán được 0 ly" là điều mình biết chắc, còn "giá trung bình" thì chưa hề có.
````
