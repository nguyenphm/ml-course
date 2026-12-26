---
title: In phí giao bằng chữ
level: dễ
track: sql
language: sql
tables: don_hang
lesson: sql-loc-va-null
minutes: 8
source: Triangle Judgement <https://leetcode.com/problems/triangle-judgement/>
---

Báo cáo ngày cần một cột dễ đọc cho người không rành máy tính. Với các đơn trong ngày **24 tháng 12 năm 2025**, lấy `ma_don`, `phi_giao` và `ghi_chu`:

- `phi_giao` để trống: `không giao`
- `phi_giao` bằng 0: `miễn phí`
- còn lại: `thu phí`

Xếp theo `ma_don`.

```output
ma_don | phi_giao | ghi_chu
-------+----------+-----------
  5792 |     NULL | không giao
  5793 |     NULL | không giao
  5794 |     NULL | không giao
  5795 |     NULL | không giao
  5796 |     NULL | không giao
  5797 |    15000 | thu phí
  5798 |     NULL | không giao
  5799 |     NULL | không giao
(16 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT ma_don, phi_giao
FROM don_hang
WHERE DATE(thoi_gian) = '2025-12-24'
ORDER BY ma_don;
```

```tests
-- test: dữ liệu của quán
-- test: thêm hai đơn được miễn phí
UPDATE don_hang SET kenh = 'giao hàng', phi_giao = 0 WHERE ma_don IN (5792, 5800);
-- test ẩn: cả ngày không giao đơn nào
UPDATE don_hang SET kenh = 'tại quán', phi_giao = NULL WHERE ma_don >= 5792;
```

```mistake note="phi_giao = NULL không bao giờ ra đúng, nên các đơn không giao rơi xuống nhánh ELSE. Hỏi ô trống bằng IS NULL."
SELECT ma_don, phi_giao,
    CASE WHEN phi_giao = NULL THEN 'không giao' WHEN phi_giao = 0 THEN 'miễn phí' ELSE 'thu phí' END AS ghi_chu
FROM don_hang WHERE DATE(thoi_gian) = '2025-12-24' ORDER BY ma_don;
```

```mistake note="Ô trống không phải số 0: khách uống tại quán thì làm gì có chuyện giao mà miễn phí."
SELECT ma_don, phi_giao,
    CASE WHEN COALESCE(phi_giao, 0) = 0 THEN 'miễn phí' ELSE 'thu phí' END AS ghi_chu
FROM don_hang WHERE DATE(thoi_gian) = '2025-12-24' ORDER BY ma_don;
```

```hint
`CASE WHEN điều kiện THEN giá trị ... ELSE giá trị END` dừng lại ở điều kiện đúng đầu tiên. Xét ô trống trước.
```

````solution
```sql
SELECT
    ma_don,
    phi_giao,
    CASE
        WHEN phi_giao IS NULL THEN 'không giao'
        WHEN phi_giao = 0 THEN 'miễn phí'
        ELSE 'thu phí'
    END AS ghi_chu
FROM don_hang
WHERE DATE(thoi_gian) = '2025-12-24'
ORDER BY ma_don;
```

Trống và số 0 là hai chuyện khác nhau, và khi dựng đặc trưng cho mô hình cũng phải giữ sự khác nhau đó. Điền 0 vào mọi ô trống là bạn vừa nói với mô hình rằng ai uống tại quán cũng được miễn phí giao hàng.
````
