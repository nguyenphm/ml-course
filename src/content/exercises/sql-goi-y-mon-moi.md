---
title: Gợi ý món khách chưa thử
level: khó
track: sql
language: sql
tables: khach_hang, don_hang, chi_tiet_don, mon
lesson: sql-cho-ml
minutes: 28
---

Hệ gợi ý đơn giản nhất mà vẫn dùng được: mời khách **món bán chạy nhất trong số những món họ chưa từng mua**.

Độ bán chạy của một món là số đơn có món đó, tính trên mọi đơn của cả chuỗi. Bằng nhau thì món có `ma_mon` nhỏ hơn được xếp trước. Với mỗi khách ở **Hải Phòng**, kể cả người chưa mua gì, lấy `ma_khach`, `ten` và `goi_y` (tên món), xếp theo `ma_khach`. Ai đã thử hết thực đơn thì không cần có mặt.

```output
ma_khach | ten              | goi_y
---------+------------------+---------------
      30 | Nguyễn Quang Hoa | Trà ô long sữa
      59 | Nguyễn Khánh Hải | Trà vải
      61 | Dương Gia Lan    | Trà đào cam sả
      86 | Nguyễn Khánh Hà  | Trà sen vàng
     123 | Trần Thị Long    | Tiramisu
     208 | Nguyễn Thanh Tâm | Cà phê sữa đá
     237 | Nguyễn Minh Hà   | Trà ô long sữa
     280 | Vũ Khánh Trang   | Cà phê sữa đá
(19 hàng, đang hiện 8 hàng đầu)
```

```starter
-- Món nào bán chạy nhất?
SELECT ma_mon, COUNT(*) AS so_don
FROM chi_tiet_don
GROUP BY ma_mon
ORDER BY so_don DESC, ma_mon
LIMIT 5;
```

```tests
-- test: dữ liệu của quán
-- test: thực đơn có món mới bán chạy hơn tất cả
INSERT INTO mon (ma_mon, ten, loai, gia, calo) VALUES (18, 'Cà phê dừa', 'cà phê', 45000, 230);
INSERT INTO chi_tiet_don (ma_don, ma_mon, so_luong, don_gia)
SELECT ma_don, 18, 1, 45000 FROM don_hang WHERE ma_don % 3 = 0;
-- test ẩn: khách Hải Phòng nào từng mua hàng cũng đã thử trà đào cam sả
INSERT INTO chi_tiet_don (ma_don, ma_mon, so_luong, don_gia)
SELECT MIN(d.ma_don), 7, 1, 45000
FROM don_hang AS d JOIN khach_hang AS k ON k.ma_khach = d.ma_khach
WHERE k.thanh_pho = 'Hải Phòng'
  AND NOT EXISTS (SELECT 1 FROM chi_tiet_don AS c WHERE c.ma_don = d.ma_don AND c.ma_mon = 7)
GROUP BY d.ma_khach;
```

```mistake note="Ai cũng được gợi ý cùng một món, kể cả người đã mua món đó rồi."
WITH hot AS (SELECT ma_mon, COUNT(*) AS n FROM chi_tiet_don GROUP BY ma_mon ORDER BY n DESC, ma_mon LIMIT 1)
SELECT k.ma_khach, k.ten, m.ten AS goi_y FROM khach_hang AS k CROSS JOIN hot JOIN mon AS m ON m.ma_mon = hot.ma_mon
WHERE k.thanh_pho = 'Hải Phòng' ORDER BY k.ma_khach;
```

```mistake note="Đang gợi ý món khách mua nhiều nhất. Đề cần món họ CHƯA từng mua."
WITH x AS (
    SELECT d.ma_khach, c.ma_mon, ROW_NUMBER() OVER (PARTITION BY d.ma_khach ORDER BY COUNT(*) DESC, c.ma_mon) AS thu
    FROM don_hang AS d JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don GROUP BY d.ma_khach, c.ma_mon
)
SELECT k.ma_khach, k.ten, m.ten AS goi_y FROM khach_hang AS k JOIN x ON x.ma_khach = k.ma_khach AND x.thu = 1 JOIN mon AS m ON m.ma_mon = x.ma_mon
WHERE k.thanh_pho = 'Hải Phòng' ORDER BY k.ma_khach;
```

```hint
Bốn bước: đếm độ bán chạy của từng món, ghép mỗi khách với **mọi** món, bỏ những cặp đã từng mua, rồi lấy món đứng đầu của mỗi khách.
```

```hint
Bước ghép là `CROSS JOIN`. Bước bỏ là `NOT EXISTS` với câu con tìm đơn của đúng khách đó có đúng món đó.
```

```hint
Món chưa bán được lần nào vẫn có thể là gợi ý cho người đã thử hết các món khác, nên khi đếm độ bán chạy hãy dùng `LEFT JOIN` từ bảng `mon`.
```

````solution
```sql
WITH ban_chay AS (
    SELECT m.ma_mon, m.ten, COUNT(c.ma_don) AS so_don
    FROM mon AS m
    LEFT JOIN chi_tiet_don AS c ON c.ma_mon = m.ma_mon
    GROUP BY m.ma_mon
),
chua_thu AS (
    SELECT
        k.ma_khach,
        k.ten,
        b.ten AS goi_y,
        ROW_NUMBER() OVER (
            PARTITION BY k.ma_khach
            ORDER BY b.so_don DESC, b.ma_mon
        ) AS thu
    FROM khach_hang AS k
    CROSS JOIN ban_chay AS b
    WHERE k.thanh_pho = 'Hải Phòng'
      AND NOT EXISTS (
          SELECT 1
          FROM don_hang AS d
          JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
          WHERE d.ma_khach = k.ma_khach
            AND c.ma_mon = b.ma_mon
      )
)
SELECT ma_khach, ten, goi_y
FROM chua_thu
WHERE thu = 1
ORDER BY ma_khach;
```

Đừng coi thường cách này. "Mời món đang bán chạy mà khách chưa thử" là mốc so sánh bắt buộc của mọi hệ gợi ý, và không ít mô hình phức tạp chỉ hơn được nó một chút. Nó còn trả lời được cho khách mới tinh chưa mua gì, chuyện mà mô hình học từ lịch sử mua hàng phải bó tay.
````
