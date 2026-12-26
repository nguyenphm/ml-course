---
title: Chấm mấy sao thì hay viết nhận xét?
level: dễ
track: sql
language: sql
tables: danh_gia
lesson: sql-gom-nhom
minutes: 8
source: Queries Quality and Percentage <https://leetcode.com/problems/queries-quality-and-percentage/>
---

Nhiều người đoán rằng khách bực mình thì mới chịu viết nhận xét. Kiểm tra bằng bảng `danh_gia`. Với mỗi mức `so_sao`, lấy:

- `so_danh_gia`: số lượt đánh giá
- `co_nhan_xet`: số lượt có viết nhận xét
- `phan_tram`: phần trăm lượt có viết nhận xét, làm tròn 1 chữ số thập phân

Xếp theo `so_sao`.

```output
so_sao | so_danh_gia | co_nhan_xet | phan_tram
-------+-------------+-------------+----------
     1 |          98 |          53 |      54.1
     2 |          87 |          52 |      59.8
     3 |         135 |          78 |      57.8
     4 |         236 |         124 |      52.5
     5 |         299 |         168 |      56.2
(5 hàng)
```

```starter
SELECT so_sao, COUNT(*) AS so_danh_gia
FROM danh_gia
GROUP BY so_sao;
```

```tests
-- test: dữ liệu của quán
-- test: những ai chấm 1 sao đều có viết
UPDATE danh_gia SET nhan_xet = 'Chờ lâu quá' WHERE so_sao = 1 AND nhan_xet IS NULL;
-- test ẩn: chấm 5 sao thì không viết gì
UPDATE danh_gia SET nhan_xet = NULL WHERE so_sao = 5;
```

```mistake note="COUNT(*) đếm mọi hàng, kể cả hàng để trống nhận xét. Đưa tên cột vào COUNT thì ô trống mới bị bỏ qua."
SELECT so_sao, COUNT(*) AS so_danh_gia, COUNT(*) AS co_nhan_xet, ROUND(100.0 * COUNT(*) / COUNT(*), 1) AS phan_tram
FROM danh_gia GROUP BY so_sao ORDER BY so_sao;
```

```mistake note="Phần trăm mất phần lẻ vì chia hai số nguyên. Viết 100.0 thay cho 100."
SELECT so_sao, COUNT(*) AS so_danh_gia, COUNT(nhan_xet) AS co_nhan_xet, ROUND(100 * COUNT(nhan_xet) / COUNT(*), 1) AS phan_tram
FROM danh_gia GROUP BY so_sao ORDER BY so_sao;
```

```hint
`COUNT(*)` đếm hàng, `COUNT(cột)` đếm ô **có giá trị** trong cột đó.
```

```hint
Để có phần lẻ, một trong hai số phải là số thập phân: `100.0 * ... / ...`.
```

````solution
```sql
SELECT
    so_sao,
    COUNT(*) AS so_danh_gia,
    COUNT(nhan_xet) AS co_nhan_xet,
    ROUND(100.0 * COUNT(nhan_xet) / COUNT(*), 1) AS phan_tram
FROM danh_gia
GROUP BY so_sao
ORDER BY so_sao;
```

Các mức chỉ chênh nhau vài phần trăm, từ 52,5 tới 59,8. Với chừng một, hai trăm lượt mỗi mức thì chênh cỡ đó rất có thể là ngẫu nhiên, nên lời đoán kia chưa có bằng chứng. Muốn chắc hơn thì dùng [kiểm định hai tỉ lệ](/practice/kiem-dinh-hai-ti-le).
````
