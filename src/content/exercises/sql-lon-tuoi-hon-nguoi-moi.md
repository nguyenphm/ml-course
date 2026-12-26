---
title: Lớn tuổi hơn người rủ mình
level: vừa
track: sql
language: sql
tables: khach_hang
lesson: sql-noi-bang
minutes: 10
source: Employees Earning More Than Their Managers <https://leetcode.com/problems/employees-earning-more-than-their-managers/>
---

Quán đoán rằng khách trẻ hay rủ người lớn tuổi hơn đi cùng, như con rủ ba mẹ. Tìm những khách **lớn tuổi hơn** người đã giới thiệu mình. Ai chưa rõ năm sinh, ở phía nào cũng vậy, thì bỏ qua.

Lấy `ma_khach`, `ten`, `nam_sinh`, `nguoi_gioi_thieu` (tên người giới thiệu) và `nam_sinh_nguoi_do`, xếp theo `ma_khach`.

```output
ma_khach | ten              | nam_sinh | nguoi_gioi_thieu  | nam_sinh_nguoi_do
---------+------------------+----------+-------------------+------------------
      41 | Nguyễn Văn Phong |     1987 | Đỗ Văn Long       |              2009
      42 | Nguyễn Gia Trang |     1985 | Dương Ngọc An     |              1998
      44 | Nguyễn Hoài Lan  |     1988 | Nguyễn Thanh Châu |              2002
      47 | Nguyễn Hoài Hùng |     1992 | Hoàng Thanh Trung |              2009
      59 | Nguyễn Khánh Hải |     2007 | Trần Đức Long     |              2009
      71 | Hồ Thanh Nam     |     1994 | Hoàng Thanh Trung |              2009
      84 | Hoàng Đức Hương  |     1984 | Phan Đức Ngân     |              2001
     112 | Trần Ngọc Yến    |     2000 | Trần Đức Long     |              2009
(28 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT ma_khach, ten, nam_sinh, ma_gioi_thieu
FROM khach_hang
WHERE ma_gioi_thieu IS NOT NULL
ORDER BY ma_khach;
```

```tests
-- test: dữ liệu của quán
-- test: thêm một cặp mẹ con
UPDATE khach_hang SET nam_sinh = 1970, ma_gioi_thieu = 5 WHERE ma_khach = 10;
UPDATE khach_hang SET nam_sinh = 2003 WHERE ma_khach = 5;
-- test ẩn: mất năm sinh của một số người
UPDATE khach_hang SET nam_sinh = NULL WHERE ma_khach BETWEEN 40 AND 80;
```

```mistake note="Lớn tuổi hơn nghĩa là năm sinh NHỎ hơn."
SELECT k.ma_khach, k.ten, k.nam_sinh, g.ten AS nguoi_gioi_thieu, g.nam_sinh AS nam_sinh_nguoi_do
FROM khach_hang AS k JOIN khach_hang AS g ON g.ma_khach = k.ma_gioi_thieu
WHERE k.nam_sinh > g.nam_sinh ORDER BY k.ma_khach;
```

```mistake note="Nối ngược: ON đang ghép mỗi khách với người mà họ rủ tới, chứ không phải người đã rủ họ."
SELECT k.ma_khach, k.ten, k.nam_sinh, g.ten AS nguoi_gioi_thieu, g.nam_sinh AS nam_sinh_nguoi_do
FROM khach_hang AS k JOIN khach_hang AS g ON g.ma_gioi_thieu = k.ma_khach
WHERE k.nam_sinh < g.nam_sinh ORDER BY k.ma_khach;
```

```hint
Dùng bảng `khach_hang` hai lần với hai tên tắt: `k` là khách, `g` là người giới thiệu.
```

```hint
`k.ma_gioi_thieu` chứa mã của người giới thiệu, nên nó phải bằng `g.ma_khach`.
```

````solution
```sql
SELECT
    k.ma_khach,
    k.ten,
    k.nam_sinh,
    g.ten AS nguoi_gioi_thieu,
    g.nam_sinh AS nam_sinh_nguoi_do
FROM khach_hang AS k
JOIN khach_hang AS g ON g.ma_khach = k.ma_gioi_thieu
WHERE k.nam_sinh < g.nam_sinh
ORDER BY k.ma_khach;
```

Lần này không cần `IS NOT NULL`: năm sinh để trống thì phép so sánh ra `NULL` và `WHERE` tự bỏ hàng đó.

Muốn biết lời đoán đúng không thì phải đếm cả chiều ngược lại. Ở đây 28 người lớn tuổi hơn người rủ mình, 33 người nhỏ tuổi hơn, một cặp bằng tuổi. Vậy lời đoán không đúng, và nếu chỉ nhìn bảng 28 hàng này thì rất dễ tin là đúng.
````
