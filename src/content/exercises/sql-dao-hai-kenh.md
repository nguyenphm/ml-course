---
title: Bấm nhầm hai nút
level: dễ
track: sql
language: sql
tables: don_hang
lesson: sql-tao-bang-va-chi-muc
minutes: 10
source: Swap Sex of Employees <https://leetcode.com/problems/swap-sex-of-employees/>
---

Ngày 20 tháng 12 năm 2025, quán Hiên Nhà (`ma_cua_hang = 1`) có nhân viên mới và bạn ấy bấm nhầm: đơn `tại quán` thì ghi thành `mang đi`, đơn `mang đi` thì ghi thành `tại quán`.

Dùng **một câu `UPDATE`** đổi lại cho đúng. Đơn giao hàng, quán khác và ngày khác phải giữ nguyên.

Máy chấm xem lại cột `kenh` của hai quán đầu tiên trong hai ngày 20 và 21, sau khi chạy bài làm của bạn.

```output
ma_don | ma_cua_hang | ngay       | kenh
-------+-------------+------------+----------
  5716 |           2 | 2025-12-20 | tại quán
  5717 |           1 | 2025-12-20 | tại quán
  5719 |           1 | 2025-12-20 | giao hàng
  5722 |           1 | 2025-12-20 | giao hàng
  5727 |           1 | 2025-12-20 | tại quán
  5731 |           1 | 2025-12-20 | mang đi
  5737 |           1 | 2025-12-21 | tại quán
  5742 |           1 | 2025-12-21 | tại quán
(13 hàng, đang hiện 8 hàng đầu)
```

```starter
-- Nhìn trước các đơn sẽ bị đổi
SELECT ma_don, kenh
FROM don_hang
WHERE ma_cua_hang = 1
  AND DATE(thoi_gian) = '2025-12-20';
```

```tests
-- test: dữ liệu của quán
-- test: hôm đó quán nhận thêm nhiều đơn
UPDATE don_hang SET ma_cua_hang = 1 WHERE DATE(thoi_gian) = '2025-12-20' AND ma_cua_hang = 4;
-- test ẩn: hôm đó mọi đơn đều ghi là tại quán
UPDATE don_hang SET kenh = 'tại quán', phi_giao = NULL
WHERE DATE(thoi_gian) = '2025-12-20' AND ma_cua_hang = 1;
```

```check
SELECT ma_don, ma_cua_hang, DATE(thoi_gian) AS ngay, kenh
FROM don_hang
WHERE ma_cua_hang IN (1, 2)
  AND DATE(thoi_gian) BETWEEN '2025-12-20' AND '2025-12-21'
ORDER BY ma_don;
```

```mistake note="Hai câu UPDATE chạy lần lượt: câu đầu biến mọi đơn thành mang đi, câu sau biến tất cả thành tại quán. Phải đổi cả hai chiều trong cùng một câu."
UPDATE don_hang SET kenh = 'mang đi' WHERE kenh = 'tại quán' AND ma_cua_hang = 1 AND DATE(thoi_gian) = '2025-12-20';
UPDATE don_hang SET kenh = 'tại quán' WHERE kenh = 'mang đi' AND ma_cua_hang = 1 AND DATE(thoi_gian) = '2025-12-20';
```

```mistake note="Đổi lan sang ngày khác hoặc quán khác. Xem lại WHERE."
UPDATE don_hang SET kenh = CASE kenh WHEN 'tại quán' THEN 'mang đi' WHEN 'mang đi' THEN 'tại quán' ELSE kenh END;
```

```mistake note="Đơn giao hàng cũng bị đổi. Trong CASE cần một nhánh giữ nguyên kênh này."
UPDATE don_hang SET kenh = CASE WHEN kenh = 'tại quán' THEN 'mang đi' ELSE 'tại quán' END
WHERE ma_cua_hang = 1 AND DATE(thoi_gian) = '2025-12-20';
```

```hint
`SET kenh = CASE ... END`: giá trị mới tính từ giá trị **cũ** của chính hàng đó, nên đổi hai chiều một lúc được.
```

```hint
Nhớ nhánh `ELSE kenh`. Thiếu nó thì đơn giao hàng nhận `NULL`, và cột này không cho để trống.
```

````solution
```sql
UPDATE don_hang
SET kenh = CASE kenh
    WHEN 'tại quán' THEN 'mang đi'
    WHEN 'mang đi' THEN 'tại quán'
    ELSE kenh
END
WHERE ma_cua_hang = 1
  AND DATE(thoi_gian) = '2025-12-20';
```

Trong một câu `UPDATE`, vế phải luôn đọc giá trị cũ của hàng. Vì vậy ở chuẩn SQL, viết `SET a = b, b = a` là đổi chỗ hai cột được ngay, không cần biến tạm. (MySQL là ngoại lệ: nó tính lần lượt từ trái sang.)

Khi sửa dữ liệu thật, hãy ghi lại danh sách `ma_don` đã sửa ở đâu đó. Chạy câu này hai lần là mọi thứ lại sai như cũ.
````
