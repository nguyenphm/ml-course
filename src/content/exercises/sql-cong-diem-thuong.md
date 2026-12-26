---
title: Cộng điểm thưởng cuối ngày
level: vừa
track: sql
language: sql
lesson: sql-tao-bang-va-chi-muc
minutes: 15
---

Bảng `diem_thuong` giữ tổng điểm của từng khách. Cuối ngày, điểm mới kiếm được nằm ở bảng `hom_nay`. Hai bảng có cột giống hệt nhau là `ma_khach` (khóa chính) và `diem`:

| ma_khach | diem trong `diem_thuong` | diem trong `hom_nay` |
|---|---|---|
| 2 | 120 | không có hàng |
| 3 | 45 | 20 |
| 7 | không có hàng | 35 |
| 10 | 300 | 5 |

Bằng **một câu lệnh**, đưa điểm hôm nay vào `diem_thuong`: khách đã có tên thì **cộng thêm**, khách chưa có thì **thêm hàng mới**.

```output
ma_khach | diem
---------+-----
       2 |  120
       3 |   65
       7 |   35
      10 |  305
(4 hàng)
```

```setup
CREATE TABLE diem_thuong (ma_khach INTEGER PRIMARY KEY, diem INTEGER NOT NULL);
CREATE TABLE hom_nay (ma_khach INTEGER PRIMARY KEY, diem INTEGER NOT NULL);
INSERT INTO diem_thuong VALUES (2, 120), (3, 45), (10, 300);
INSERT INTO hom_nay VALUES (3, 20), (7, 35), (10, 5);
```

```starter
SELECT t.ma_khach, t.diem AS dang_co, h.diem AS hom_nay
FROM diem_thuong AS t
FULL JOIN hom_nay AS h ON h.ma_khach = t.ma_khach;
```

```tests
-- test: dữ liệu trong đề
-- test: hôm nay toàn khách mới
UPDATE hom_nay SET ma_khach = ma_khach + 100;
-- test ẩn: hôm nay không ai có điểm
DELETE FROM hom_nay;
```

```check
SELECT ma_khach, diem FROM diem_thuong ORDER BY ma_khach;
```

```mistake note="Điểm cũ bị ghi đè mất. Phải lấy điểm đang có cộng với điểm mới: diem_thuong.diem + excluded.diem."
INSERT INTO diem_thuong SELECT ma_khach, diem FROM hom_nay WHERE true
ON CONFLICT (ma_khach) DO UPDATE SET diem = excluded.diem;
```

```mistake note="Khách đã có tên thì không được cộng gì, vì hàng trùng khóa bị bỏ qua."
INSERT OR IGNORE INTO diem_thuong SELECT ma_khach, diem FROM hom_nay;
```

```mistake note="Mới cộng cho khách đã có tên. Khách mới chưa được thêm vào."
UPDATE diem_thuong SET diem = diem + (SELECT h.diem FROM hom_nay AS h WHERE h.ma_khach = diem_thuong.ma_khach)
WHERE ma_khach IN (SELECT ma_khach FROM hom_nay);
```

```hint
`INSERT INTO bảng SELECT ...` thêm mọi hàng mà câu `SELECT` trả về. Phần `ON CONFLICT (ma_khach) DO UPDATE SET ...` lo những hàng trùng khóa.
```

```hint
Riêng SQLite: khi `INSERT` lấy dữ liệu từ `SELECT`, phải kết thúc câu `SELECT` bằng `WHERE true`. Thiếu nó, máy tưởng chữ `ON` là điều kiện nối bảng.
```

````solution
```sql
INSERT INTO diem_thuong (ma_khach, diem)
SELECT ma_khach, diem
FROM hom_nay
WHERE true
ON CONFLICT (ma_khach) DO UPDATE
SET diem = diem_thuong.diem + excluded.diem;
```

Bên phải dấu bằng, `diem_thuong.diem` là điểm đang có trong bảng, `excluded.diem` là điểm của hàng vừa bị từ chối. SQLite cho viết gọn `diem + excluded.diem`, còn PostgreSQL thì báo lỗi vì không rõ `diem` nào.

Hãy nhìn kỹ một chuyện: chạy câu này hai lần thì điểm bị cộng hai lần. Nó **không idempotent**. Cách làm chắc tay hơn là lưu điểm của từng ngày, khóa chính là `(ma_khach, ngay)`, rồi mỗi lần cần tổng thì cộng lại. Khi đó việc ban đêm có phải chạy lại mấy lần cũng không ai được lợi.
````
