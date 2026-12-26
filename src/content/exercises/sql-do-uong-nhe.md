---
title: Đồ uống dưới 180 calo
level: dễ
track: sql
language: sql
tables: mon
lesson: sql-loc-va-null
minutes: 6
source: Recyclable and Low Fat Products <https://leetcode.com/problems/recyclable-and-low-fat-products/>
---

Khách đang giữ dáng hỏi có đồ uống nào nhẹ không. Lấy `ten`, `loai`, `calo` của những món **không phải bánh** và có **dưới 180 calo**. Xếp theo `calo` từ ít tới nhiều, bằng nhau thì theo `ten`. Món chưa rõ số calo thì bỏ qua, không đoán bừa.

```output
ten              | loai   | calo
-----------------+--------+-----
Cà phê đen       | cà phê |   15
Cold brew cam    | cà phê |   95
Trà gừng mật ong | trà    |  110
Trà đào cam sả   | trà    |  160
Trà vải          | trà    |  170
(5 hàng)
```

```starter
SELECT ten, loai, calo
FROM mon;
```

```tests
-- test: dữ liệu của quán
-- test: vừa đo xong trà sen vàng, chỉ có 5 calo
UPDATE mon SET calo = 5 WHERE ten = 'Trà sen vàng';
-- test ẩn: bánh mì que làm nhỏ lại
UPDATE mon SET calo = 120 WHERE ten = 'Bánh mì que';
UPDATE mon SET calo = 179 WHERE ten = 'Latte nóng';
```

```mistake note="Đang lẫn cả bánh vào. Khách hỏi đồ uống."
SELECT ten, loai, calo FROM mon WHERE calo < 180 ORDER BY calo, ten;
```

```mistake note="Dưới 180 nghĩa là không tính món đúng 180 calo."
SELECT ten, loai, calo FROM mon WHERE loai <> 'bánh' AND calo <= 180 ORDER BY calo, ten;
```

```mistake note="Món chưa rõ calo đang bị coi là 0 calo nên lọt vào danh sách."
SELECT ten, loai, calo FROM mon WHERE loai <> 'bánh' AND COALESCE(calo, 0) < 180 ORDER BY calo, ten;
```

```hint
"Khác" trong SQL viết là `<>`. Cần cả hai điều kiện cùng đúng thì nối bằng `AND`.
```

````solution
```sql
SELECT ten, loai, calo
FROM mon
WHERE loai <> 'bánh'
  AND calo < 180
ORDER BY calo, ten;
```

Không cần viết riêng điều kiện cho món chưa rõ calo. `NULL < 180` không ra đúng cũng không ra sai mà ra `NULL`, và `WHERE` chỉ giữ hàng nào ra đúng. Ở bài này điều đó tiện, ở bài sau nó sẽ là cái bẫy.
````
