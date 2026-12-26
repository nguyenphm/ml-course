---
title: Quán nào bán qua kênh nào?
level: dễ
track: sql
language: sql
tables: don_hang
lesson: co-so-du-lieu-va-select
minutes: 5
---

Quản lý muốn biết mỗi quán **đã từng** nhận đơn qua những kênh nào. Từ bảng `don_hang`, lấy mỗi cặp `ma_cua_hang`, `kenh` đúng một hàng. Xếp theo `ma_cua_hang`, rồi theo `kenh`.

```output
ma_cua_hang | kenh
------------+----------
          1 | giao hàng
          1 | mang đi
          1 | tại quán
          2 | giao hàng
          2 | mang đi
          2 | tại quán
          3 | giao hàng
          3 | mang đi
(15 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT ma_cua_hang, kenh
FROM don_hang
LIMIT 10;
```

```tests
-- test: dữ liệu của quán
-- test: quán số 2 chưa từng giao hàng
UPDATE don_hang SET kenh = 'mang đi', phi_giao = NULL
WHERE ma_cua_hang = 2 AND kenh = 'giao hàng';
-- test ẩn: có thêm kênh đặt qua ứng dụng
UPDATE don_hang SET kenh = 'ứng dụng', phi_giao = NULL
WHERE ma_don IN (10, 11, 12, 13);
```

```mistake note="Mỗi đơn vẫn là một hàng, nên một cặp bị lặp lại rất nhiều lần. Từ khóa DISTINCT bỏ các hàng trùng nhau."
SELECT ma_cua_hang, kenh FROM don_hang ORDER BY ma_cua_hang, kenh;
```

```hint
`DISTINCT` viết một lần ngay sau `SELECT`, và nó xét cả hàng chứ không xét riêng cột đầu.
```

````solution
```sql
SELECT DISTINCT ma_cua_hang, kenh
FROM don_hang
ORDER BY ma_cua_hang, kenh;
```

`DISTINCT` so nguyên cả hàng: hai hàng chỉ bị coi là trùng khi **mọi** cột đều giống nhau. Vì vậy quán số 1 vẫn có ba hàng, mỗi kênh một hàng.

Quán số 6 không xuất hiện vì chưa có đơn nào. Bảng `don_hang` chỉ biết những chuyện đã xảy ra, muốn thấy cả quán chưa bán được gì thì phải hỏi thêm bảng `cua_hang`, bằng `LEFT JOIN` ở bài 0.16.
````
