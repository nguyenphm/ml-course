---
title: Mẫu câu SQL
description: Những câu SQL dùng đi dùng lại, viết sẵn trên dữ liệu quán cà phê của nhóm bài SQL. Bấm Chạy để xem kết quả, bấm Sửa để đổi thành câu hỏi của bạn.
---

## Hỏi một bảng

### Khung của một câu hỏi

```sql
SELECT ten, gia
FROM mon
WHERE loai = 'cà phê'
ORDER BY gia DESC
LIMIT 2;
```

Cột nào, từ bảng nào, giữ hàng nào, xếp ra sao, lấy mấy hàng. Phần nào không cần thì bỏ, nhưng thứ tự viết luôn cố định.

### Thứ tự máy thực hiện

1. `FROM` và `JOIN`: gom đủ các bảng.
2. `WHERE`: bỏ bớt hàng.
3. `GROUP BY`: chia nhóm, rồi tính `COUNT`, `SUM`.
4. `HAVING`: bỏ bớt nhóm.
5. `SELECT`: tính các cột, kể cả window function.
6. `ORDER BY` rồi `LIMIT`: xếp và cắt.

Câu nào báo "không có cột này" hay "không được dùng hàm gom ở đây" thì so lại với thứ tự này. Bước trước không nhìn thấy thứ mà bước sau mới tạo ra.

### Xem có những bảng và cột nào

```sql
SELECT name FROM sqlite_master WHERE type = 'table';
PRAGMA table_info(don_hang);
```

Nhận một cơ sở dữ liệu lạ thì xem hai thứ này trước. PostgreSQL, MySQL và BigQuery để danh sách đó trong `information_schema`.

### Các phép lọc hay dùng

```sql
SELECT ten, loai, gia
FROM mon
WHERE loai IN ('trà', 'bánh')
  AND gia BETWEEN 30000 AND 45000
  AND ten LIKE 'Trà%';
```

`IN` là thuộc một danh sách, `BETWEEN` lấy cả hai đầu, `LIKE 'Trà%'` là bắt đầu bằng chữ Trà. Có cả `AND` lẫn `OR` thì đóng ngoặc.

### Lọc một khoảng thời gian

```sql
SELECT COUNT(*) AS so_don
FROM don_hang
WHERE thoi_gian >= '2025-12-01'
  AND thoi_gian < '2026-01-01';
```

Từ mốc này, tới *trước* mốc kia. Viết `BETWEEN … AND '2025-12-31'` thì mất gần trọn ngày cuối, vì thời gian còn có cả giờ.

### Tìm và thay ô trống

```sql
SELECT ten, COALESCE(thanh_pho, 'chưa rõ') AS thanh_pho
FROM khach_hang
WHERE thanh_pho IS NULL
LIMIT 3;
```

`NULL` không bằng gì cả, kể cả chính nó, nên phải hỏi bằng `IS NULL`. `COALESCE` lấy giá trị đầu tiên không trống.

### Tránh chia cho 0

```sql
SELECT 10.0 / NULLIF(0, 0) AS ti_le;
```

`NULLIF(a, b)` trả về `NULL` khi `a = b`, nên mẫu số bằng 0 thì cả phép chia ra ô trống. SQLite tự làm vậy, còn PostgreSQL và BigQuery thì dừng lại báo lỗi nếu bạn không viết `NULLIF`.

### Xếp giá trị vào nhóm

```sql
SELECT ten, gia,
       CASE
         WHEN gia < 30000 THEN 'rẻ'
         WHEN gia < 45000 THEN 'vừa'
         ELSE 'đắt'
       END AS muc_gia
FROM mon
ORDER BY gia
LIMIT 6;
```

Xét từ trên xuống, gặp điều kiện đúng đầu tiên thì dừng. Quên `ELSE` thì phần còn lại thành ô trống.

### Những giá trị khác nhau

```sql
SELECT DISTINCT kenh
FROM don_hang;
```

Bỏ các hàng giống hệt nhau. Đây là câu nên chạy đầu tiên khi gặp một cột lạ, để biết trong đó có những gì.

## Đếm và gom nhóm

### Ba kiểu đếm

```sql
SELECT COUNT(*)                 AS so_don,
       COUNT(ma_khach)          AS don_co_ma_khach,
       COUNT(DISTINCT ma_khach) AS so_khach
FROM don_hang;
```

Đếm hàng, đếm ô không trống, đếm giá trị khác nhau. Nhầm giữa ba kiểu này là lỗi hay gặp nhất trong báo cáo.

### Gom nhóm

```sql
SELECT loai,
       COUNT(*)        AS so_mon,
       ROUND(AVG(gia)) AS gia_trung_binh
FROM mon
GROUP BY loai
ORDER BY so_mon DESC;
```

Mỗi nhóm ra một hàng. Cột nào trong `SELECT` không nằm trong hàm gom thì phải có mặt ở `GROUP BY`.

### Lọc sau khi gom

```sql
SELECT ma_khach, COUNT(*) AS so_don
FROM don_hang
WHERE trang_thai = 'hoàn thành' AND ma_khach IS NOT NULL
GROUP BY ma_khach
HAVING COUNT(*) >= 60
ORDER BY so_don DESC;
```

`WHERE` lọc từng hàng trước khi gom, `HAVING` lọc từng nhóm sau khi gom.

### Tìm giá trị bị trùng

```sql
SELECT ten, COUNT(*) AS so_nguoi
FROM khach_hang
GROUP BY ten
HAVING COUNT(*) > 1;
```

Gom theo cột đáng lẽ không được trùng rồi giữ nhóm có hơn một hàng. Nên chạy câu này cho mọi cột bạn định dùng làm khóa để nối bảng.

### Đếm có điều kiện và tỉ lệ

```sql
SELECT kenh,
       COUNT(*) AS so_don,
       SUM(CASE WHEN trang_thai = 'đã hủy' THEN 1 ELSE 0 END) AS bi_huy,
       ROUND(100.0 * AVG(trang_thai = 'đã hủy'), 1) AS phan_tram_huy
FROM don_hang
GROUP BY kenh;
```

Trong SQLite và MySQL, một điều kiện là số 1 hoặc 0, nên trung bình của nó chính là tỉ lệ. Ở PostgreSQL thì viết `AVG(CASE WHEN … THEN 1.0 ELSE 0 END)`.

### Gom theo tháng

```sql
SELECT strftime('%Y-%m', thoi_gian) AS thang,
       COUNT(*) AS so_don
FROM don_hang
GROUP BY thang
ORDER BY thang DESC
LIMIT 6;
```

Cắt thời gian còn năm và tháng rồi gom. `'%w'` là thứ trong tuần (0 là chủ nhật), `'%H'` là giờ.

## Nối bảng

### Nối hai bảng

```sql
SELECT d.ma_don, d.thoi_gian, c.ten AS quan
FROM don_hang AS d
JOIN cua_hang AS c ON c.ma_cua_hang = d.ma_cua_hang
ORDER BY d.thoi_gian DESC
LIMIT 5;
```

Chỉ giữ những hàng tìm được cặp ở cả hai bên. Điều kiện sau `ON` gần như luôn là khóa ngoại bằng khóa chính.

### Đếm hàng trước và sau khi nối

```sql
SELECT (SELECT COUNT(*) FROM don_hang) AS truoc_khi_noi,
       (SELECT COUNT(*)
        FROM don_hang AS d
        JOIN chi_tiet_don AS ct ON ct.ma_don = d.ma_don) AS sau_khi_noi;
```

Số hàng tăng lên nghĩa là mỗi đơn bị chép ra nhiều lần, cộng cột nào của đơn cũng sẽ dư. Tập thói quen kiểm tra câu này sau mỗi lần nối.

### Giữ trọn bảng bên trái

```sql
SELECT c.ten, COUNT(d.ma_don) AS so_don
FROM cua_hang AS c
LEFT JOIN don_hang AS d
  ON d.ma_cua_hang = c.ma_cua_hang
 AND d.thoi_gian >= '2025-12-01'
GROUP BY c.ma_cua_hang, c.ten
ORDER BY so_don DESC;
```

Quán chưa có đơn vẫn hiện ra với số 0. Điều kiện của bảng bên phải phải nằm ở `ON`: để xuống `WHERE` là những hàng đó biến mất. Đếm một cột của bảng bên phải, đừng dùng `COUNT(*)`.

### Tìm hàng không có cặp

```sql
SELECT k.ma_khach, k.ten
FROM khach_hang AS k
WHERE NOT EXISTS (
    SELECT 1 FROM don_hang AS d WHERE d.ma_khach = k.ma_khach
)
LIMIT 5;
```

Khách chưa từng mua. `NOT IN` cũng viết được, nhưng danh sách có một ô trống là kết quả rỗng hết, nên `NOT EXISTS` an toàn hơn.

### Gom trước khi nối

```sql
WITH tien_mon AS (
    SELECT ma_don, SUM(so_luong * don_gia) AS tien
    FROM chi_tiet_don
    GROUP BY ma_don
)
SELECT SUM(d.phi_giao) AS tong_phi_giao,
       SUM(t.tien)     AS tong_tien_mon
FROM don_hang AS d
JOIN tien_mon AS t ON t.ma_don = d.ma_don;
```

Nối thẳng hai bảng rồi cộng `phi_giao` thì đơn có ba món bị tính phí ba lần. Đưa bảng "nhiều" về một hàng cho mỗi khóa rồi mới nối.

### Xếp chồng hai kết quả

```sql
SELECT 'món' AS bang, COUNT(*) AS so_hang FROM mon
UNION ALL
SELECT 'khách', COUNT(*) FROM khach_hang
UNION ALL
SELECT 'đơn', COUNT(*) FROM don_hang;
```

Các câu phải có cùng số cột. `UNION` không có `ALL` thì bỏ luôn các hàng trùng nhau, vừa chậm hơn vừa dễ mất dữ liệu.

## Truy vấn con và CTE

### So với một con số tính từ cả bảng

```sql
SELECT ten, gia
FROM mon
WHERE gia > (SELECT AVG(gia) FROM mon)
ORDER BY gia DESC;
```

Câu trong ngoặc chạy trước và ra đúng một số. Thay nó bằng con số gõ tay thì mai giá đổi là sai.

### Chia câu dài thành từng bước

```sql
WITH don AS (
    SELECT ma_don, SUM(so_luong * don_gia) AS tien
    FROM chi_tiet_don
    GROUP BY ma_don
),
nhom AS (
    SELECT CASE WHEN tien >= 100000 THEN 'từ 100 nghìn'
                ELSE 'dưới 100 nghìn' END AS muc
    FROM don
)
SELECT muc, COUNT(*) AS so_don
FROM nhom
GROUP BY muc;
```

Mỗi bước một cái tên, bước sau dùng bước trước. Muốn kiểm tra bước nào thì sửa câu cuối thành `SELECT * FROM` bước đó.

### Dãy ngày không thiếu ngày nào

```sql
WITH RECURSIVE lich(ngay) AS (
    SELECT '2025-12-29'
    UNION ALL
    SELECT date(ngay, '+1 day') FROM lich WHERE ngay < '2026-01-02'
)
SELECT l.ngay, COUNT(d.ma_don) AS so_don
FROM lich AS l
LEFT JOIN don_hang AS d ON date(d.thoi_gian) = l.ngay
GROUP BY l.ngay;
```

Ngày không có đơn thì bảng đơn hàng không có hàng nào để gom. Tạo sẵn lịch rồi nối vào thì ngày đó mới hiện số 0.

## Window function

### Khung của window function

```sql
SELECT ten, loai, gia,
       ROUND(AVG(gia) OVER (PARTITION BY loai)) AS trung_binh_loai
FROM mon
ORDER BY loai, gia
LIMIT 8;
```

`PARTITION BY` là nhìn sang những hàng nào, `ORDER BY` bên trong `OVER` là nhìn theo thứ tự nào. Hàng nào cũng còn nguyên.

### Lấy top của mỗi nhóm

```sql
WITH xep AS (
    SELECT ten, loai, gia,
           ROW_NUMBER() OVER (
               PARTITION BY loai ORDER BY gia DESC, ma_mon
           ) AS thu_tu
    FROM mon
)
SELECT loai, ten, gia
FROM xep
WHERE thu_tu <= 2
ORDER BY loai, thu_tu;
```

Đánh số trong từng nhóm rồi lọc ở câu ngoài, vì `WHERE` chạy trước window function. Muốn giữ cả những hàng bằng nhau thì đổi thành `RANK`.

### Bản ghi mới nhất của mỗi người

```sql
WITH xep AS (
    SELECT ma_khach, thoi_gian, kenh,
           ROW_NUMBER() OVER (
               PARTITION BY ma_khach ORDER BY thoi_gian DESC, ma_don DESC
           ) AS thu_tu
    FROM don_hang
    WHERE ma_khach IS NOT NULL
)
SELECT ma_khach, thoi_gian AS lan_cuoi, kenh
FROM xep
WHERE thu_tu = 1
ORDER BY ma_khach
LIMIT 5;
```

Cùng một khuôn dùng để bỏ bản ghi trùng: chia nhóm theo khóa, xếp mới nhất lên đầu, giữ hàng số 1.

### Cộng dồn

```sql
WITH thang AS (
    SELECT strftime('%Y-%m', thoi_gian) AS thang, COUNT(*) AS so_don
    FROM don_hang
    WHERE thoi_gian >= '2025-07-01'
    GROUP BY 1
)
SELECT thang, so_don,
       SUM(so_don) OVER (ORDER BY thang) AS cong_don
FROM thang;
```

Có `ORDER BY` trong `OVER` thì tổng chạy từ đầu tới hàng đang đứng, không phải tổng của cả nhóm.

### Trung bình trượt 7 ngày

```sql
WITH ngay AS (
    SELECT date(thoi_gian) AS ngay, COUNT(*) AS so_don
    FROM don_hang
    GROUP BY 1
)
SELECT ngay, so_don,
       ROUND(AVG(so_don) OVER (
           ORDER BY ngay ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
       ), 1) AS trung_binh_7_ngay
FROM ngay
ORDER BY ngay DESC
LIMIT 7;
```

`ROWS` đếm hàng chứ không đếm ngày, nên chỉ đúng khi ngày nào cũng có một hàng. Làm đặc trưng cho mô hình thì dừng ở `1 PRECEDING`, để hôm nay không lọt vào.

### So với lần trước

```sql
SELECT ma_don, date(thoi_gian) AS ngay,
       ROUND(julianday(thoi_gian) - julianday(LAG(thoi_gian) OVER (
           PARTITION BY ma_khach ORDER BY thoi_gian
       )), 1) AS cach_lan_truoc
FROM don_hang
WHERE ma_khach = 7
ORDER BY thoi_gian
LIMIT 6;
```

`LAG` lấy giá trị của hàng ngay trước, `LEAD` lấy hàng ngay sau. Hàng đầu tiên không có hàng trước nên ra ô trống.

### Phần trăm trong tổng

```sql
SELECT kenh, COUNT(*) AS so_don,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS phan_tram
FROM don_hang
GROUP BY kenh
ORDER BY so_don DESC;
```

`GROUP BY` chạy trước, rồi `OVER ()` cộng các nhóm lại làm mẫu số. Không cần truy vấn con.

## Ghi dữ liệu và thiết kế bảng

### Tạo bảng có luật

```sql
CREATE TABLE phieu_giam_gia (
    ma_phieu   TEXT PRIMARY KEY,
    ma_khach   INTEGER NOT NULL REFERENCES khach_hang (ma_khach),
    phan_tram  INTEGER NOT NULL CHECK (phan_tram BETWEEN 1 AND 50),
    da_dung    INTEGER NOT NULL DEFAULT 0
);
INSERT INTO phieu_giam_gia (ma_phieu, ma_khach, phan_tram)
VALUES ('TET10', 7, 10), ('TET20', 8, 20);
SELECT * FROM phieu_giam_gia;
```

Luật viết trong bảng thì chương trình nào ghi vào cũng phải theo. Dữ liệu sai bị chặn ngay ở cửa, không phải dọn về sau.

### Sửa và xóa

```sql
UPDATE mon SET gia = gia + 2000 WHERE loai = 'bánh';
DELETE FROM danh_gia WHERE so_sao = 1;
```

Viết `SELECT` với cùng điều kiện trước để xem sẽ đụng tới hàng nào. Quên `WHERE` là sửa hoặc xóa cả bảng.

### Thêm hoặc ghi đè

```sql
CREATE TABLE diem (ma_khach INTEGER PRIMARY KEY, diem REAL);
INSERT INTO diem VALUES (7, 0.42);
INSERT INTO diem VALUES (7, 0.81), (8, 0.15)
ON CONFLICT (ma_khach) DO UPDATE SET diem = excluded.diem;
SELECT * FROM diem;
```

`excluded` là hàng vừa định thêm. Việc chạy hằng đêm viết kiểu này thì lỡ chạy hai lần cũng ra kết quả như chạy một lần.

### Tất cả hoặc không gì cả

```sql
BEGIN;
UPDATE mon SET gia = 1000;
ROLLBACK;
SELECT MIN(gia) AS gia_re_nhat FROM mon;
```

Mọi lệnh từ `BEGIN` tới `COMMIT` cùng thành công hoặc cùng bị bỏ. Ở đây dùng `ROLLBACK`, nên giá trở về như chưa có chuyện gì.

### Chỉ mục và kế hoạch truy vấn

```sql
CREATE INDEX idx_don_khach ON don_hang (ma_khach, thoi_gian);
EXPLAIN QUERY PLAN
SELECT * FROM don_hang
WHERE ma_khach = 7 AND thoi_gian >= '2025-12-01';
```

`SEARCH … USING INDEX` là tra mục lục, `SCAN` là đọc cả bảng. Cột so bằng dấu `=` đứng trước, cột so khoảng đứng sau.

## Lấy dữ liệu huấn luyện

### Đặc trưng tính tới ngày chốt

```sql
SELECT ma_khach,
       julianday('2025-08-31') - julianday(MAX(date(thoi_gian)))
           AS ngay_vang,
       SUM(date(thoi_gian) > date('2025-08-31', '-30 days'))
           AS don_30_ngay,
       COUNT(*) AS don_90_ngay
FROM don_hang
WHERE ma_khach IS NOT NULL
  AND trang_thai = 'hoàn thành'
  AND date(thoi_gian) <= '2025-08-31'
  AND date(thoi_gian) > date('2025-08-31', '-90 days')
GROUP BY ma_khach
LIMIT 5;
```

Vắng bao lâu rồi, gần đây mua mấy đơn, cả quý mua mấy đơn. Quên dòng `<= '2025-08-31'` thì mô hình nhìn thấy tương lai và điểm đẹp giả.

### Đáp án lấy từ sau ngày chốt

```sql
WITH khach AS (
    SELECT DISTINCT ma_khach
    FROM don_hang
    WHERE ma_khach IS NOT NULL
      AND trang_thai = 'hoàn thành'
      AND date(thoi_gian) <= '2025-08-31'
      AND date(thoi_gian) > date('2025-08-31', '-90 days')
)
SELECT ma_khach,
       NOT EXISTS (
           SELECT 1
           FROM don_hang AS d
           WHERE d.ma_khach = khach.ma_khach
             AND d.trang_thai = 'hoàn thành'
             AND date(d.thoi_gian) > '2025-08-31'
             AND date(d.thoi_gian) <= date('2025-08-31', '+60 days')
       ) AS bo_quan
FROM khach
ORDER BY ma_khach
LIMIT 5;
```

Bỏ quán nghĩa là không có đơn hoàn thành nào trong 60 ngày sau ngày chốt. Ngày chốt phải cách hôm nay ít nhất 60 ngày, nếu không thì chưa ai có đáp án.

### Giá trị mới nhất tính tới lúc đó

```sql
SELECT d.ma_don, d.thoi_gian,
       (SELECT g.so_sao
        FROM danh_gia AS g
        JOIN don_hang AS cu ON cu.ma_don = g.ma_don
        WHERE cu.ma_khach = d.ma_khach
          AND cu.thoi_gian < d.thoi_gian
        ORDER BY cu.thoi_gian DESC
        LIMIT 1) AS so_sao_gan_nhat
FROM don_hang AS d
WHERE d.ma_khach = 38
ORDER BY d.thoi_gian
LIMIT 8;
```

Với mỗi đơn, lấy số sao gần nhất mà khách đã cho *trước* đơn đó. Dữ liệu huấn luyện chỉ được dùng thứ mà lúc ấy người ta đã biết.

### Gọi SQL từ Python

```python
import sqlite3
import pandas as pd

conn = sqlite3.connect("data/quan-ca-phe.db")
don = pd.read_sql_query(
    "SELECT * FROM don_hang WHERE ma_khach = ? AND thoi_gian < ?",
    conn,
    params=(7, "2025-10-01"),
)
print(don.shape)
```

Dấu `?` là chỗ trống, giá trị gửi riêng qua `params`. Đừng dùng f-string để ghép giá trị vào câu SQL, vì như thế ai gõ gì cũng thành lệnh.

## Cơ sở dữ liệu khác viết khác chỗ nào

### Cùng một ý, bốn cách viết

| Muốn | SQLite | PostgreSQL | MySQL | BigQuery |
|---|---|---|---|---|
| Năm và tháng | `strftime('%Y-%m', t)` | `to_char(t, 'YYYY-MM')` | `DATE_FORMAT(t, '%Y-%m')` | `FORMAT_TIMESTAMP('%Y-%m', t)` |
| Bảy ngày sau | `date(t, '+7 days')` | `t + INTERVAL '7 days'` | `DATE_ADD(t, INTERVAL 7 DAY)` | `TIMESTAMP_ADD(t, INTERVAL 7 DAY)` |
| `5 / 2` ra | 2 | 2 | 2.5000 | 2.5 |
| Đếm có điều kiện | `SUM(dk)` | `COUNT(*) FILTER (WHERE dk)` | `SUM(dk)` | `COUNTIF(dk)` |
| Ghép chữ | `a \|\| b` | `a \|\| b` | `CONCAT(a, b)` | `a \|\| b` |
| Thêm hoặc ghi đè | `ON CONFLICT` | `ON CONFLICT` | `ON DUPLICATE KEY` | `MERGE` |

Phần `SELECT`, `JOIN`, `GROUP BY`, `OVER` thì ở đâu cũng gần như nhau. Chỗ hay khác nhất là ngày tháng, nên đổi cơ sở dữ liệu thì tra lại phần này trước.
