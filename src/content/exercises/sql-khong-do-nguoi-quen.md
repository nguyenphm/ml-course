---
title: Khảo sát, trừ người quen của sếp
level: dễ
track: sql
language: sql
tables: khach_hang
lesson: sql-loc-va-null
minutes: 8
source: Find Customer Referee <https://leetcode.com/problems/find-customer-referee/>
---

Quán khảo sát khách ở **Hải Phòng**. Khách số 37 là em họ của quản lý, nên những ai **do người này giới thiệu** sẽ bị loại khỏi khảo sát cho khách quan. Khách tự tìm tới quán, không ai giới thiệu, thì vẫn được khảo sát.

Lấy `ma_khach`, `ten`, `ma_gioi_thieu` của những khách được khảo sát, xếp theo `ma_khach`.

```output
ma_khach | ten              | ma_gioi_thieu
---------+------------------+--------------
      30 | Nguyễn Quang Hoa |          NULL
      61 | Dương Gia Lan    |          NULL
      86 | Nguyễn Khánh Hà  |          NULL
     123 | Trần Thị Long    |          NULL
     208 | Nguyễn Thanh Tâm |          NULL
     237 | Nguyễn Minh Hà   |           227
     280 | Vũ Khánh Trang   |          NULL
     286 | Võ Anh Vy        |          NULL
(18 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT ma_khach, ten, ma_gioi_thieu
FROM khach_hang
WHERE thanh_pho = 'Hải Phòng'
ORDER BY ma_khach;
```

```tests
-- test: dữ liệu của quán
-- test: em họ giới thiệu thêm hai người
UPDATE khach_hang SET ma_gioi_thieu = 37 WHERE ma_khach IN (61, 123);
-- test ẩn: không còn ai ở Hải Phòng do người khác giới thiệu
UPDATE khach_hang SET ma_gioi_thieu = NULL
WHERE thanh_pho = 'Hải Phòng' AND ma_gioi_thieu <> 37;
```

```mistake note="Mất sạch những khách không ai giới thiệu. Ô đó là NULL, mà NULL <> 37 không ra đúng nên WHERE bỏ luôn hàng ấy."
SELECT ma_khach, ten, ma_gioi_thieu FROM khach_hang
WHERE thanh_pho = 'Hải Phòng' AND ma_gioi_thieu <> 37 ORDER BY ma_khach;
```

```mistake note="AND được xét trước OR, nên điều kiện Hải Phòng chỉ dính với vế đầu. Đặt ngoặc quanh hai điều kiện về người giới thiệu."
SELECT ma_khach, ten, ma_gioi_thieu FROM khach_hang
WHERE thanh_pho = 'Hải Phòng' AND ma_gioi_thieu <> 37 OR ma_gioi_thieu IS NULL ORDER BY ma_khach;
```

```hint
Thử chạy với `ma_gioi_thieu <> 37` rồi đếm hàng: quán có 19 khách ở Hải Phòng, mà kết quả chỉ còn 2. Những người kia đi đâu?
```

```hint
Cần một điều kiện riêng cho ô trống: `ma_gioi_thieu IS NULL`. Nhớ đặt ngoặc khi trộn `AND` với `OR`.
```

````solution
```sql
SELECT ma_khach, ten, ma_gioi_thieu
FROM khach_hang
WHERE thanh_pho = 'Hải Phòng'
  AND (ma_gioi_thieu <> 37 OR ma_gioi_thieu IS NULL)
ORDER BY ma_khach;
```

Đây là cái bẫy `NULL` nổi tiếng nhất của SQL. Người viết nghĩ "khác 37" thì tất nhiên gồm cả "không có ai". Máy thì nghĩ: ô trống là **chưa biết**, chưa biết thì sao dám nói là khác 37.

Có cách viết gọn hơn: `COALESCE(ma_gioi_thieu, 0) <> 37`. Trong PostgreSQL và SQLite bản mới còn có `ma_gioi_thieu IS DISTINCT FROM 37`, nghĩa là "khác, và tính cả ô trống".
````
