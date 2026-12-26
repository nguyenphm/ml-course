---
title: Ngày cuối năm, món nào không ai gọi?
level: vừa
track: sql
language: sql
tables: mon, chi_tiet_don, don_hang
lesson: sql-noi-bang
minutes: 14
source: Customers Who Never Order <https://leetcode.com/problems/customers-who-never-order/>
---

Tìm những món **không có mặt trong đơn nào** của ngày 31 tháng 12 năm 2025. Lấy cột `ten`, xếp theo `ten`.

Để ý: món đó có thể đã bán rất nhiều vào những ngày khác.

```output
ten
--------------
Cold brew cam
Trà ô long sữa
(2 hàng)
```

```starter
SELECT m.ten
FROM mon AS m
LEFT JOIN chi_tiet_don AS c ON c.ma_mon = m.ma_mon
WHERE c.ma_mon IS NULL;
```

```tests
-- test: dữ liệu của quán
-- test: hôm đó hết matcha và tiramisu
DELETE FROM chi_tiet_don
WHERE ma_mon IN (11, 15)
  AND ma_don IN (SELECT ma_don FROM don_hang WHERE thoi_gian >= '2025-12-31');
-- test ẩn: thực đơn vừa thêm món mới
INSERT INTO mon (ma_mon, ten, loai, gia, calo)
VALUES (18, 'Nước chanh', 'trà', 27000, 90);
```

```mistake note="Câu này tìm món chưa bán được lần nào từ trước tới nay. Đề chỉ hỏi riêng ngày 31."
SELECT m.ten FROM mon AS m LEFT JOIN chi_tiet_don AS c ON c.ma_mon = m.ma_mon
WHERE c.ma_mon IS NULL ORDER BY m.ten;
```

```mistake note="Lọc ngày ở WHERE thì món nào không bán trong ngày đã bị bỏ trước khi kịp đếm. Chuyển điều kiện ngày vào ON."
SELECT m.ten FROM mon AS m
LEFT JOIN chi_tiet_don AS c ON c.ma_mon = m.ma_mon
LEFT JOIN don_hang AS d ON d.ma_don = c.ma_don
WHERE d.thoi_gian >= '2025-12-31'
GROUP BY m.ma_mon HAVING COUNT(d.ma_don) = 0 ORDER BY m.ten;
```

```hint
Nối thêm bảng `don_hang` bằng `LEFT JOIN`, và đặt điều kiện ngày ngay trong `ON`. Dòng nào không thuộc ngày 31 thì cột của `d` sẽ trống.
```

```hint
Gom theo món rồi đếm `d.ma_don`. Món cần tìm là món đếm ra 0.
```

````solution
```sql
SELECT m.ten
FROM mon AS m
LEFT JOIN chi_tiet_don AS c ON c.ma_mon = m.ma_mon
LEFT JOIN don_hang AS d
    ON d.ma_don = c.ma_don
   AND d.thoi_gian >= '2025-12-31'
   AND d.thoi_gian < '2026-01-01'
GROUP BY m.ma_mon
HAVING COUNT(d.ma_don) = 0
ORDER BY m.ten;
```

Tìm thứ **không có** khó hơn tìm thứ có, vì chẳng hàng nào ghi "hôm nay không ai gọi cold brew". Bạn phải bắt đầu từ danh sách đầy đủ (thực đơn) rồi gạch đi những gì đã xuất hiện.

Học tới [bài 0.17](/lesson/sql-cte-va-window?muc=not-in-va-o-trong-mat-sach-ket-qua) bạn sẽ viết được bằng `NOT EXISTS`, đọc giống lời nói hơn.
````
