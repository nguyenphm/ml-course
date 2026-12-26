---
title: Hai mức giá cao nhất của mỗi loại
level: vừa
track: sql
language: sql
tables: mon
lesson: sql-cte-va-window
minutes: 15
source: Department Top Three Salaries <https://leetcode.com/problems/department-top-three-salaries/>
---

Trang đầu thực đơn sẽ in các món đắt nhất. Với mỗi `loai`, lấy **mọi món** có giá nằm trong **hai mức giá cao nhất** của loại đó. Loại cà phê có hai món 49.000 đồng và hai món 35.000 đồng thì in cả bốn.

Lấy `loai`, `ten`, `gia`, xếp theo `loai`, rồi giá từ cao xuống thấp, rồi `ten`.

```output
loai   | ten            |   gia
-------+----------------+------
bánh   | Tiramisu       | 42000
bánh   | Croissant bơ   | 30000
cà phê | Cold brew cam  | 49000
cà phê | Latte nóng     | 49000
cà phê | Bạc xỉu        | 35000
cà phê | Cà phê muối    | 35000
trà    | Trà ô long sữa | 48000
trà    | Trà sen vàng   | 45000
(12 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT loai, ten, gia
FROM mon
ORDER BY loai, gia DESC, ten;
```

```tests
-- test: dữ liệu của quán
-- test: trà vải lên 52.000 đồng
UPDATE mon SET gia = 52000 WHERE ten = 'Trà vải';
-- test ẩn: mọi món bánh cùng một giá
UPDATE mon SET gia = 28000 WHERE loai = 'bánh';
```

```mistake note="ROW_NUMBER lấy đúng hai món mỗi loại, kể cả khi món thứ ba có cùng giá. Cần một hàm cho các món bằng giá cùng một hạng."
WITH x AS (SELECT loai, ten, gia, ROW_NUMBER() OVER (PARTITION BY loai ORDER BY gia DESC, ten) AS hang FROM mon)
SELECT loai, ten, gia FROM x WHERE hang <= 2 ORDER BY loai, gia DESC, ten;
```

```mistake note="RANK nhảy cóc sau khi đồng hạng: hai món hạng 1 thì mức giá tiếp theo thành hạng 3, nên bị loại. DENSE_RANK thì đếm liền nhau."
WITH x AS (SELECT loai, ten, gia, RANK() OVER (PARTITION BY loai ORDER BY gia DESC) AS hang FROM mon)
SELECT loai, ten, gia FROM x WHERE hang <= 2 ORDER BY loai, gia DESC, ten;
```

```hint
Có ba hàm đánh số: `ROW_NUMBER`, `RANK` và `DENSE_RANK`. Hàm nào đếm **mức** chứ không đếm **món**?
```

```hint
Không lọc theo window function ở `WHERE` được. Tính hạng trong một CTE, lọc ở câu bên ngoài.
```

````solution
```sql
WITH xep_hang AS (
    SELECT
        loai,
        ten,
        gia,
        DENSE_RANK() OVER (PARTITION BY loai ORDER BY gia DESC) AS hang
    FROM mon
)
SELECT loai, ten, gia
FROM xep_hang
WHERE hang <= 2
ORDER BY loai, gia DESC, ten;
```

Cứ gặp chữ "top N của mỗi nhóm" là nghĩ tới bộ khung này. Việc còn lại là hỏi cho rõ: bằng nhau thì sao?

- Chỉ lấy đúng N hàng: `ROW_NUMBER`, và phải có tiêu chí phụ để kết quả không đổi mỗi lần chạy.
- Lấy cả những hàng bằng nhau, theo thứ hạng: `RANK`.
- Lấy N **mức** khác nhau: `DENSE_RANK`.
````
