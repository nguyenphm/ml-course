---
title: Mức giá cao thứ hai
level: vừa
track: sql
language: sql
tables: mon
lesson: sql-cte-va-window
minutes: 10
source: Second Highest Salary <https://leetcode.com/problems/second-highest-salary/>
---

Mức giá cao **thứ hai** trong thực đơn là bao nhiêu? Trả về đúng **một hàng**, một cột tên `gia_thu_hai`.

Có hai điều dễ quên. Nhiều món cùng giá cao nhất thì chúng chỉ tính là một mức. Còn khi cả thực đơn chỉ có một mức giá thì vẫn phải trả về một hàng, với ô để trống.

```output
gia_thu_hai
-----------
      49000
(1 hàng)
```

```starter
SELECT gia
FROM mon
ORDER BY gia DESC;
```

```tests
-- test: dữ liệu của quán
-- test: thêm một món 95.000 đồng
INSERT INTO mon (ma_mon, ten, loai, gia, calo) VALUES (18, 'Cà phê chồn', 'cà phê', 95000, 10);
-- test ẩn: ngày đồng giá, món nào cũng 29.000
UPDATE mon SET gia = 29000;
```

```mistake note="Đây là giá của món đứng thứ hai, chưa phải mức giá thứ hai: hai món đắt nhất đang cùng một giá."
SELECT gia AS gia_thu_hai FROM mon ORDER BY gia DESC LIMIT 1 OFFSET 1;
```

```mistake note="Khi chỉ có một mức giá, câu này không trả về hàng nào. Đề cần một hàng với ô trống."
SELECT DISTINCT gia AS gia_thu_hai FROM mon ORDER BY gia DESC LIMIT 1 OFFSET 1;
```

```hint
Mức cao thứ hai là mức lớn nhất trong số những giá **nhỏ hơn** giá lớn nhất.
```

```hint
Hàm gom mà không có `GROUP BY` thì luôn trả về đúng một hàng, kể cả khi `WHERE` không giữ lại hàng nào.
```

````solution
```sql
SELECT MAX(gia) AS gia_thu_hai
FROM mon
WHERE gia < (SELECT MAX(gia) FROM mon);
```

Ngày đồng giá, `WHERE` bỏ sạch mọi hàng, và `MAX` của không có gì ra `NULL`. Đúng ý đề.

Một cách khác: bọc câu có `DISTINCT ... LIMIT 1 OFFSET 1` vào trong `SELECT (...) AS gia_thu_hai`. Truy vấn con không ra hàng nào thì giá trị của nó là `NULL`. Cách này dễ đổi sang mức thứ ba, thứ mười.
````
