---
title: Khách này từng hủy mấy đơn?
level: khó
track: sql
language: sql
tables: don_hang
lesson: sql-cho-ml
minutes: 22
---

Bạn muốn đoán một đơn **vừa đặt** có bị hủy không. Đặc trưng hiển nhiên nhất: trước đơn này, khách đã đặt mấy đơn và hủy mấy lần.

Với mỗi đơn của **thành viên** đặt trong ngày **31 tháng 12 năm 2025**, lấy:

- `ma_don`, `ma_khach`
- `don_truoc`: số đơn khách đó đã đặt **trước** đơn này, tính từ đầu năm
- `huy_truoc`: trong số đó, bao nhiêu đơn bị hủy. Chưa có đơn nào trước thì ghi 0

Hai đơn của cùng một khách thì so theo `thoi_gian`, cùng phút thì theo `ma_don`. Xếp theo `ma_don`.

```output
ma_don | ma_khach | don_truoc | huy_truoc
-------+----------+-----------+----------
  5928 |      279 |        29 |         2
  5929 |      308 |        14 |         1
  5931 |      205 |        49 |         3
  5932 |        9 |        26 |         1
  5933 |      301 |         2 |         0
  5934 |      328 |         8 |         0
  5935 |       69 |        26 |         5
  5936 |      341 |        11 |         0
(15 hàng, đang hiện 8 hàng đầu)
```

```starter
SELECT ma_don, ma_khach, trang_thai
FROM don_hang
WHERE ma_khach IS NOT NULL
  AND DATE(thoi_gian) = '2025-12-31'
ORDER BY ma_don;
```

```tests
-- test: dữ liệu của quán
-- test: ba đơn trong ngày cuối năm bị hủy
UPDATE don_hang SET trang_thai = 'đã hủy' WHERE ma_don IN (5929, 5935, 5944);
-- test ẩn: khách số 55 đặt liền hai đơn, và có một người mua lần đầu
UPDATE don_hang SET ma_khach = 55 WHERE ma_don = 5943;
UPDATE don_hang SET ma_khach = NULL
WHERE ma_khach = (SELECT ma_khach FROM don_hang WHERE ma_don = 5937) AND ma_don <> 5937;
```

```mistake note="Đang tính cả chính đơn cần đoán. Nhìn huy_truoc là biết luôn đơn này có bị hủy không, tức là đáp án đã lọt vào đặc trưng."
WITH x AS (
    SELECT ma_don, ma_khach, thoi_gian,
        COUNT(*) OVER w AS don_truoc, SUM(trang_thai = 'đã hủy') OVER w AS huy_truoc
    FROM don_hang WHERE ma_khach IS NOT NULL
    WINDOW w AS (PARTITION BY ma_khach ORDER BY thoi_gian, ma_don)
)
SELECT ma_don, ma_khach, don_truoc, huy_truoc FROM x WHERE DATE(thoi_gian) = '2025-12-31' ORDER BY ma_don;
```

```mistake note="Lọc ngày 31 quá sớm nên cả lịch sử trước đó biến mất. Tính trên mọi đơn, rồi mới giữ lại ngày cần."
SELECT ma_don, ma_khach,
    COUNT(*) OVER w AS don_truoc, COALESCE(SUM(trang_thai = 'đã hủy') OVER w, 0) AS huy_truoc
FROM don_hang WHERE ma_khach IS NOT NULL AND DATE(thoi_gian) = '2025-12-31'
WINDOW w AS (PARTITION BY ma_khach ORDER BY thoi_gian, ma_don ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) ORDER BY ma_don;
```

```mistake note="Khách mua lần đầu thì khung cửa sổ không có hàng nào, SUM ra NULL. Đề cần số 0."
WITH x AS (
    SELECT ma_don, ma_khach, thoi_gian,
        COUNT(*) OVER w AS don_truoc, SUM(trang_thai = 'đã hủy') OVER w AS huy_truoc
    FROM don_hang WHERE ma_khach IS NOT NULL
    WINDOW w AS (PARTITION BY ma_khach ORDER BY thoi_gian, ma_don ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING)
)
SELECT ma_don, ma_khach, don_truoc, huy_truoc FROM x WHERE DATE(thoi_gian) = '2025-12-31' ORDER BY ma_don;
```

```hint
Khung cửa sổ có thể dừng lại **trước** hàng hiện tại: `ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING`.
```

```hint
Tính trên toàn bộ `don_hang` trong một CTE, rồi câu bên ngoài mới lọc lấy ngày 31.
```

````solution
```sql
WITH lich_su AS (
    SELECT
        ma_don,
        ma_khach,
        thoi_gian,
        COUNT(*) OVER truoc_do AS don_truoc,
        COALESCE(
            SUM(CASE WHEN trang_thai = 'đã hủy' THEN 1 ELSE 0 END)
                OVER truoc_do,
            0
        ) AS huy_truoc
    FROM don_hang
    WHERE ma_khach IS NOT NULL
    WINDOW truoc_do AS (
        PARTITION BY ma_khach
        ORDER BY thoi_gian, ma_don
        ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
    )
)
SELECT ma_don, ma_khach, don_truoc, huy_truoc
FROM lich_su
WHERE DATE(thoi_gian) = '2025-12-31'
ORDER BY ma_don;
```

`1 PRECEDING` là hai chữ đáng giá nhất bài này. Khung mặc định dừng ở hàng **hiện tại**, nên đơn đang cần đoán cũng góp phần vào đặc trưng của chính nó. Lúc huấn luyện điểm sẽ rất đẹp, lúc chạy thật thì mô hình mù, vì đơn vừa đặt chưa biết có bị hủy không.

Còn một chỗ tinh tế nữa: đơn trước đó đặt lúc 9 giờ mà tới 11 giờ mới hủy, thì lúc 10 giờ bạn đã biết chưa? Bảng này không ghi giờ hủy nên không trả lời được. Hệ thống thật nên lưu cả thời điểm **đổi trạng thái**.
````
