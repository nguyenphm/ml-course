---
title: Ai tên An được tặng một ly
level: vừa
track: sql
language: sql
tables: khach_hang
lesson: sql-loc-va-null
minutes: 10
source: Patients With a Condition <https://leetcode.com/problems/patients-with-a-condition/>
---

Hôm nay ai tên **An** được tặng một ly. Tên gọi là chữ **cuối cùng** trong họ tên: Nguyễn Đức An được tặng, còn Hồ Anh Tú, Dương Gia Lan hay Trần An Bình thì không. Có người lúc đăng ký chỉ ghi mỗi chữ `An`, vẫn được tặng.

Lấy `ma_khach` và `ten`, xếp theo `ma_khach`.

```output
ma_khach | ten
---------+----------------
       2 | Nguyễn Đức An
       4 | Đặng Đức An
       5 | Dương Ngọc An
      26 | Đỗ Anh An
      72 | Nguyễn Khánh An
      73 | Đặng Ngọc An
      87 | Đỗ Quang An
     154 | Đỗ Gia An
(14 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT ma_khach, ten
FROM khach_hang
WHERE ten LIKE '%An%';
```

```tests
-- test: dữ liệu của quán
-- test: có người chỉ ghi mỗi chữ An
UPDATE khach_hang SET ten = 'An' WHERE ma_khach IN (1, 9);
UPDATE khach_hang SET ten = 'Trần An Bình' WHERE ma_khach = 5;
-- test ẩn: mấy cái tên dễ nhầm
UPDATE khach_hang SET ten = 'Lê Thị Hoan' WHERE ma_khach = 2;
UPDATE khach_hang SET ten = 'An Khánh Ngân' WHERE ma_khach = 3;
UPDATE khach_hang SET ten = 'Võ An' WHERE ma_khach = 4;
```

```mistake note="Câu này bắt cả Anh, Lan, Quang, vì chữ an nằm bên trong những tên đó."
SELECT ma_khach, ten FROM khach_hang WHERE ten LIKE '%An%' ORDER BY ma_khach;
```

```mistake note="Câu này bắt cả Lan và Hoan. Trước chữ An phải có dấu cách."
SELECT ma_khach, ten FROM khach_hang WHERE ten LIKE '%An' ORDER BY ma_khach;
```

```mistake note="Còn sót người chỉ ghi mỗi chữ An: tên đó không có dấu cách nào."
SELECT ma_khach, ten FROM khach_hang WHERE ten LIKE '% An' ORDER BY ma_khach;
```

```hint
Dấu `%` thay cho bao nhiêu ký tự cũng được, kể cả không ký tự nào. Dấu cách thì phải đúng là dấu cách.
```

```hint
Có hai trường hợp: chữ An đứng sau một dấu cách ở cuối tên, hoặc cả cái tên chỉ có chữ An. Viết hai điều kiện rồi nối bằng `OR`.
```

````solution
```sql
SELECT ma_khach, ten
FROM khach_hang
WHERE ten LIKE '% An'
   OR ten = 'An'
ORDER BY ma_khach;
```

Chuyện tìm chữ mà dính nhầm chữ khác gặp suốt khi làm việc với văn bản: lọc bình luận có từ "đá" thì vướng "đám", "đáng". Cách chữa luôn giống nhau: nói rõ **ranh giới** của từ. Bằng `LIKE` thì viết dấu cách như ở đây. Cần luật phức tạp hơn thì dùng biểu thức chính quy (regular expression), mỗi cơ sở dữ liệu viết một kiểu.
````
