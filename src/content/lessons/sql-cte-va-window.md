Tới đây bạn đã trả lời được những câu hỏi một bước. Câu hỏi khó hơn thường có hai, ba bước: "món nào đắt hơn giá trung bình?" (phải tính trung bình trước), "hai món bán chạy nhất của **mỗi** quán?", "khách này bao lâu mới quay lại một lần?".

Bài này có hai món đồ nghề. **CTE** giúp chia câu hỏi thành từng bước có tên. **Window function** cho phép mỗi hàng nhìn sang các hàng khác. Đây cũng là hai thứ mà phỏng vấn SQL hỏi nhiều nhất.

## Câu hỏi trong câu hỏi

Món nào đắt hơn giá trung bình? Bạn cần giá trung bình trước đã. Đặt hẳn một câu `SELECT` trong ngoặc, máy tính nó ra một con số rồi dùng con số đó:

```sql title="Đắt hơn mức trung bình"
SELECT ten, gia
FROM mon
WHERE gia > (SELECT AVG(gia) FROM mon)
ORDER BY gia, ten;
```

```output
ten             |   gia
----------------+------
Tiramisu        | 42000
Trà sen vàng    | 45000
Trà vải         | 45000
Trà đào cam sả  | 45000
Trà ô long sữa  | 48000
Cold brew cam   | 49000
Latte nóng      | 49000
Matcha đá xay   | 59000
Sô cô la đá xay | 59000
(9 hàng)
```

Câu trong ngoặc gọi là **truy vấn con** (subquery). Nó có thể trả về:

- **một giá trị**, như ở trên, dùng được ở chỗ nào đặt được một con số;
- **một danh sách**, dùng với `IN`;
- **cả một bảng**, đặt ở `FROM`, như đã làm ở phần nhân hàng của [bài trước](/lesson/sql-noi-bang?muc=cai-bay-nhan-hang).

### NOT IN và ô trống: mất sạch kết quả

Bài trước dùng `LEFT JOIN` để tìm những khách chưa mua lần nào. Viết bằng `NOT IN` nghe còn dễ hiểu hơn: khách có mã **không nằm trong** danh sách mã đã mua.

```sql title="Nghe rất đúng, mà ra 0"
SELECT COUNT(*) AS chua_mua
FROM khach_hang
WHERE ma_khach NOT IN (SELECT ma_khach FROM don_hang);
```

```output
chua_mua
--------
       0
(1 hàng)
```

Bằng 0? Danh sách mã khách trong `don_hang` có lẫn `NULL`, là các đơn của khách vãng lai. Máy hỏi: "khách số 1 có khác mọi mã trong danh sách không?". Tới ô `NULL` thì câu trả lời là "không biết", nên cả câu thành "không biết", và `WHERE` bỏ hàng đó đi. Chỉ một ô `NULL` lọt vào là mất sạch kết quả.

Cách chắc chắn là `NOT EXISTS`, đọc là "không tồn tại hàng nào thỏa điều kiện":

```sql title="NOT EXISTS không sợ NULL"
SELECT COUNT(*) AS chua_mua
FROM khach_hang AS k
WHERE NOT EXISTS (
    SELECT 1
    FROM don_hang AS d
    WHERE d.ma_khach = k.ma_khach
);
```

```output
chua_mua
--------
      27
(1 hàng)
```

Câu bên trong nhắc tới `k.ma_khach` của câu bên ngoài, nên nó được hỏi lại cho từng khách. `SELECT 1` là vì ta chỉ cần biết có hàng hay không, chẳng cần cột nào.

## CTE: đặt tên cho từng bước

Khách của quán mua nhiều hay ít? Muốn biết thì phải đếm **hai lần**: đếm số đơn của mỗi khách, rồi đếm số khách theo từng mức. Lồng truy vấn vào nhau cũng được, nhưng phải đọc từ trong ra ngoài, rất mệt. `WITH` cho phép viết từ trên xuống:

```sql title="Đếm hai tầng"
WITH moi_khach AS (
    SELECT ma_khach, COUNT(*) AS so_don
    FROM don_hang
    WHERE ma_khach IS NOT NULL
      AND trang_thai = 'hoàn thành'
    GROUP BY ma_khach
)
SELECT
    CASE
        WHEN so_don = 1 THEN 'chỉ 1 đơn'
        WHEN so_don <= 5 THEN '2 đến 5 đơn'
        WHEN so_don <= 20 THEN '6 đến 20 đơn'
        ELSE 'trên 20 đơn'
    END AS muc,
    COUNT(*) AS so_khach,
    SUM(so_don) AS tong_don
FROM moi_khach
GROUP BY muc
ORDER BY MIN(so_don);
```

```output
muc          | so_khach | tong_don
-------------+----------+---------
chỉ 1 đơn    |       29 |       29
2 đến 5 đơn  |      107 |      345
6 đến 20 đơn |      156 |     1781
trên 20 đơn  |       78 |     2520
(4 hàng)
```

Phần `WITH moi_khach AS (...)` tạo một bảng tạm tên `moi_khach`, chỉ sống trong câu lệnh này. Người ta gọi nó là **CTE** (common table expression). Phía sau dùng nó như một bảng bình thường.

Và nhìn kết quả: 78 khách mua trên 20 đơn mang về nhiều đơn hơn cả 292 khách còn lại cộng lại. Mất một khách nhóm này đau hơn mất cả chục khách chỉ mua một lần. Bài 0.19 sẽ dựng mô hình đoán xem ai sắp bỏ đi, chính vì lý do đó.

Cần nhiều bước thì nối tiếp bằng dấu phẩy, bước sau dùng được bước trước. Cách viết này có một lợi ích lớn: khi kết quả sai, bạn đổi câu cuối thành `SELECT * FROM moi_khach LIMIT 10` để soi riêng từng bước. Hãy thử ngay ở khối trên.

```video
{
  "title": "SQL WITH CTE Xử Lý Phức Tạp - Tự Học SQL cùng Vịt Khóa Cơ Bản Phần 4",
  "source": "Vịt làm Data",
  "youtubeId": "yXtOdRDl8GQ",
  "searchQuery": "Vịt làm Data SQL WITH CTE Xử Lý Phức Tạp",
  "length": "5:09",
  "lang": "vi",
  "note": "Năm phút về WITH. Nếu ngại viết CTE vì thấy dài, xem video này để thấy nó cứu mình ở những câu phức tạp."
}
```

## Window function: nhìn hàng khác mà không mất hàng nào

Mỗi món đắt hay rẻ so với các món cùng loại? Dùng `GROUP BY loai` thì có giá trung bình của từng loại, nhưng tên món biến mất, vì mỗi nhóm chỉ còn một hàng. Bạn muốn giữ đủ từng món, và **bên cạnh** nó là con số của cả nhóm.

![GROUP BY biến bốn hàng thành hai hàng, mỗi loại một hàng. AVG kèm OVER giữ nguyên bốn hàng và thêm một cột ghi giá trung bình của loại.](/images/sql-window.svg)

```sql title="Chênh bao nhiêu so với trung bình của loại?"
SELECT
    ten,
    loai,
    gia,
    AVG(gia) OVER (PARTITION BY loai) AS trung_binh_loai,
    gia - AVG(gia) OVER (PARTITION BY loai) AS chenh
FROM mon
WHERE loai IN ('bánh', 'đá xay');
```

```output
ten              | loai   |   gia | trung_binh_loai |    chenh
-----------------+--------+-------+-----------------+---------
Croissant bơ     | bánh   | 30000 |         28750.0 |   1250.0
Bánh mì que      | bánh   | 18000 |         28750.0 | -10750.0
Tiramisu         | bánh   | 42000 |         28750.0 |  13250.0
Bánh chuối nướng | bánh   | 25000 |         28750.0 |  -3750.0
Matcha đá xay    | đá xay | 59000 |         59000.0 |      0.0
Sô cô la đá xay  | đá xay | 59000 |         59000.0 |      0.0
(6 hàng)
```

Chữ `OVER` biến một hàm gom thành **window function**: vẫn tính trên nhiều hàng, nhưng kết quả được ghi vào từng hàng chứ không gộp hàng lại. Phần trong ngoặc nói "nhiều hàng" đó là những hàng nào:

- `PARTITION BY loai`: chỉ nhìn các hàng cùng loại với mình.
- `ORDER BY ...`: xếp các hàng đó theo thứ tự, dùng khi cần xếp hạng hay so trước sau.
- Để trống `OVER ()`: nhìn mọi hàng.

Cách hay dùng nhất của `OVER ()` là tính phần trăm trên tổng:

```sql title="Mỗi kênh chiếm bao nhiêu phần trăm?"
WITH theo_kenh AS (
    SELECT kenh, COUNT(*) AS so_don
    FROM don_hang
    GROUP BY kenh
)
SELECT
    kenh,
    so_don,
    ROUND(100.0 * so_don / SUM(so_don) OVER (), 1) AS phan_tram
FROM theo_kenh
ORDER BY so_don DESC;
```

```output
kenh      | so_don | phan_tram
----------+--------+----------
tại quán  |   2875 |      48.4
mang đi   |   2045 |      34.4
giao hàng |   1026 |      17.3
(3 hàng)
```

```video
{
  "title": "SQL Window Function (SQL OVER PARTITION BY)",
  "source": "Vịt làm Data",
  "youtubeId": "nc1BQUb64ek",
  "searchQuery": "Vịt làm Data SQL Window Function SQL OVER PARTITION BY",
  "length": "18:14",
  "lang": "vi",
  "note": "Phần khó nhất của nhóm bài SQL. Nên xem hết, rồi quay lại tự gõ khối so sánh giá phía trên mà không nhìn."
}
```

## Xếp hạng, và lấy top của mỗi nhóm

Có ba hàm xếp hạng, chỉ khác nhau khi có hai hàng **bằng nhau**:

```sql title="Ba cách đánh số"
SELECT
    ten,
    gia,
    ROW_NUMBER() OVER (ORDER BY gia DESC, ten) AS so_thu_tu,
    RANK() OVER (ORDER BY gia DESC) AS hang,
    DENSE_RANK() OVER (ORDER BY gia DESC) AS hang_lien
FROM mon
ORDER BY gia DESC, ten
LIMIT 6;
```

```output
ten             |   gia | so_thu_tu | hang | hang_lien
----------------+-------+-----------+------+----------
Matcha đá xay   | 59000 |         1 |    1 |         1
Sô cô la đá xay | 59000 |         2 |    1 |         1
Cold brew cam   | 49000 |         3 |    3 |         2
Latte nóng      | 49000 |         4 |    3 |         2
Trà ô long sữa  | 48000 |         5 |    5 |         3
Trà sen vàng    | 45000 |         6 |    6 |         4
(6 hàng)
```

- `ROW_NUMBER`: đánh số 1, 2, 3, không bao giờ trùng.
- `RANK`: bằng nhau thì cùng hạng, hạng sau nhảy cóc. Giống thi đấu: hai người đồng giải nhất thì không có giải nhì.
- `DENSE_RANK`: bằng nhau thì cùng hạng, hạng sau không nhảy.

Bài toán kinh điển là **top N của mỗi nhóm**: hai món bán chạy nhất ở mỗi quán. `LIMIT 2` không làm được, vì nó cắt cả bảng còn 2 hàng. Cách làm là đánh số lại từ đầu trong từng quán, rồi giữ các số 1 và 2:

```sql title="Hai món bán chạy nhất ở mỗi quán"
WITH da_ban AS (
    SELECT d.ma_cua_hang, m.ten AS mon, SUM(c.so_luong) AS so_phan
    FROM chi_tiet_don AS c
    JOIN don_hang AS d ON d.ma_don = c.ma_don
    JOIN mon AS m ON m.ma_mon = c.ma_mon
    GROUP BY d.ma_cua_hang, m.ma_mon
),
xep_hang AS (
    SELECT
        *,
        ROW_NUMBER() OVER (
            PARTITION BY ma_cua_hang
            ORDER BY so_phan DESC, mon
        ) AS thu
    FROM da_ban
)
SELECT q.ten AS quan, x.thu, x.mon, x.so_phan
FROM xep_hang AS x
JOIN cua_hang AS q ON q.ma_cua_hang = x.ma_cua_hang
WHERE x.thu <= 2
ORDER BY q.ma_cua_hang, x.thu;
```

```output
quan     | thu | mon            | so_phan
---------+-----+----------------+--------
Hiên Nhà |   1 | Cà phê sữa đá  |     470
Hiên Nhà |   2 | Trà đào cam sả |     344
Gốc Đa   |   1 | Cà phê sữa đá  |     268
Gốc Đa   |   2 | Trà đào cam sả |     203
Bến Nước |   1 | Cà phê sữa đá  |     276
Bến Nước |   2 | Trà đào cam sả |     205
Vườn Sau |   1 | Cà phê sữa đá  |     481
Vườn Sau |   2 | Bạc xỉu        |     331
Cầu Gỗ   |   1 | Cà phê sữa đá  |     288
Cầu Gỗ   |   2 | Bạc xỉu        |     195
(10 hàng)
```

Vì sao phải thêm CTE `xep_hang` mà không viết thẳng `WHERE ROW_NUMBER() ... <= 2`? Nhớ lại [thứ tự máy làm](/lesson/sql-gom-nhom?muc=may-doc-cau-lenh-theo-thu-tu-nao): window function được tính ở bước `SELECT`, sau `WHERE`. Lúc `WHERE` chạy thì chưa có số thứ tự nào cả. Nên phải tính ở bước trước, lọc ở bước sau.

Mẫu này còn dùng để **bỏ bản ghi trùng**, chỉ giữ dòng mới nhất của mỗi khách: `PARTITION BY ma_khach ORDER BY thoi_gian DESC`, rồi giữ số 1. Dân làm dữ liệu viết câu này gần như hằng ngày.

## So với hàng ngay trước

`LAG(cột)` lấy giá trị của hàng **đứng trước**, `LEAD(cột)` lấy của hàng **đứng sau**. Có nó thì tính được tăng trưởng từng tháng:

```sql title="Tháng này so với tháng trước"
WITH theo_thang AS (
    SELECT
        STRFTIME('%Y-%m', thoi_gian) AS thang,
        COUNT(*) AS so_don
    FROM don_hang
    GROUP BY thang
)
SELECT
    thang,
    so_don,
    LAG(so_don) OVER (ORDER BY thang) AS thang_truoc,
    so_don - LAG(so_don) OVER (ORDER BY thang) AS chenh
FROM theo_thang
LIMIT 6;
```

```output
thang   | so_don | thang_truoc | chenh
--------+--------+-------------+------
2025-01 |    443 |        NULL |  NULL
2025-02 |    377 |         443 |   -66
2025-03 |    411 |         377 |    34
2025-04 |    452 |         411 |    41
2025-05 |    489 |         452 |    37
2025-06 |    446 |         489 |   -43
(6 hàng)
```

Hàng đầu tiên không có ai đứng trước nên nhận `NULL`.

Với ML, `LAG` là cách lấy ra **nhịp mua hàng** của từng người: hai lần mua cách nhau bao nhiêu ngày.

```sql title="Khách số 2 bao lâu mới quay lại?"
SELECT
    DATE(thoi_gian) AS ngay,
    ROW_NUMBER() OVER (ORDER BY thoi_gian) AS lan_thu,
    JULIANDAY(DATE(thoi_gian))
        - JULIANDAY(DATE(LAG(thoi_gian) OVER (ORDER BY thoi_gian)))
        AS cach_lan_truoc
FROM don_hang
WHERE ma_khach = 2
LIMIT 6;
```

```output
ngay       | lan_thu | cach_lan_truoc
-----------+---------+---------------
2025-01-01 |       1 |           NULL
2025-03-14 |       2 |           72.0
2025-04-16 |       3 |           33.0
2025-04-20 |       4 |            4.0
2025-05-25 |       5 |           35.0
2025-06-18 |       6 |           24.0
(6 hàng)
```

Một khách bình thường 5 ngày mua một lần mà 30 ngày nay chưa thấy đâu thì đáng lo. Khách quen 60 ngày mới ghé một lần mà 30 ngày chưa tới thì chẳng sao. Nhịp riêng của từng người là đặc trưng tốt hơn nhiều so với chỉ đếm ngày.

```video
{
  "title": "SQL Window Functions | Clearly Explained",
  "source": "Maven Analytics",
  "youtubeId": "rIcB4zMYMas",
  "searchQuery": "Maven Analytics SQL Window Functions Clearly Explained",
  "length": "7:52",
  "lang": "en",
  "note": "Ôn lại window function bằng tiếng Anh trong tám phút. Hợp để nghe các từ window, partition, rank được dùng thế nào."
}
```

## Cộng dồn và trung bình trượt

Thêm `ORDER BY` vào trong `OVER` của một hàm gom thì hàm chỉ nhìn **từ đầu tới hàng hiện tại**. Đó là cộng dồn. Muốn nhìn đúng một đoạn, ví dụ 7 ngày gần nhất, thì ghi rõ khung bằng `ROWS BETWEEN`:

```sql title="Lũy kế và trung bình 7 ngày"
WITH theo_ngay AS (
    SELECT DATE(thoi_gian) AS ngay, COUNT(*) AS so_don
    FROM don_hang
    GROUP BY ngay
)
SELECT
    ngay,
    so_don,
    SUM(so_don) OVER (ORDER BY ngay) AS luy_ke,
    ROUND(AVG(so_don) OVER (
        ORDER BY ngay
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ), 1) AS trung_binh_7_ngay
FROM theo_ngay
LIMIT 9;
```

```output
ngay       | so_don | luy_ke | trung_binh_7_ngay
-----------+--------+--------+------------------
2025-01-01 |     37 |     37 |              37.0
2025-01-02 |     25 |     62 |              31.0
2025-01-03 |     24 |     86 |              28.7
2025-01-04 |     22 |    108 |              27.0
2025-01-05 |     21 |    129 |              25.8
2025-01-06 |     13 |    142 |              23.7
2025-01-07 |     17 |    159 |              22.7
2025-01-08 |     11 |    170 |              19.0
2025-01-09 |     14 |    184 |              17.4
(9 hàng)
```

`6 PRECEDING AND CURRENT ROW` là sáu hàng trước cộng hàng hiện tại, tổng cộng bảy hàng. Số đơn từng ngày nhảy lên nhảy xuống, còn trung bình trượt thì mượt hơn nên dễ thấy xu hướng.

**Để ý khi làm đặc trưng cho mô hình.** Nếu bạn đang dự đoán số đơn của hôm nay thì cột trung bình ở trên đã nhìn trộm đáp án, vì nó tính cả hôm nay. Phải dừng ở hôm qua: `ROWS BETWEEN 7 PRECEDING AND 1 PRECEDING`. Chỉ khác vài chữ mà mô hình từ dùng được thành vô dụng.

## CTE đệ quy: tự tạo ra dãy ngày

Vẽ số đơn từng ngày của quán Bến Nước, bạn sẽ thấy đồ thị liền mạch. Nhưng ngày 26 tháng 12 quán không có đơn nào, và `GROUP BY` không hiện ngày đó ra. Trung bình trượt "7 hàng" lúc này không còn là 7 ngày nữa.

Cách chữa là có một bảng lịch đủ mọi ngày rồi `LEFT JOIN` với nó. Chưa có bảng lịch thì tạo bằng **CTE đệ quy**: bắt đầu từ một hàng, rồi lặp lại việc "lấy hàng vừa có, cộng một ngày" cho tới khi điều kiện hết đúng.

```sql title="Ngày không có đơn cũng phải hiện ra"
WITH RECURSIVE lich(ngay) AS (
    SELECT '2025-12-22'
    UNION ALL
    SELECT DATE(ngay, '+1 day')
    FROM lich
    WHERE ngay < '2025-12-28'
)
SELECT l.ngay, COUNT(d.ma_don) AS so_don
FROM lich AS l
LEFT JOIN don_hang AS d
    ON DATE(d.thoi_gian) = l.ngay
    AND d.ma_cua_hang = 3
GROUP BY l.ngay;
```

```output
ngay       | so_don
-----------+-------
2025-12-22 |      1
2025-12-23 |      5
2025-12-24 |      1
2025-12-25 |      6
2025-12-26 |      0
2025-12-27 |      7
2025-12-28 |      4
(7 hàng)
```

Quên điều kiện dừng thì nó chạy mãi. Trên trang này bạn cứ bấm Dừng, còn ở công ty thì luôn thêm một `LIMIT` cho chắc. CTE đệ quy cũng là cách đi hết một cây: từ một khách, lần ra mọi người họ giới thiệu, rồi người mà những người đó giới thiệu.

```video
{
  "title": "SQL WITH Clause | Clearly Explained | CTEs vs Subqueries vs Temp Tables | Recursive CTEs",
  "source": "Maven Analytics",
  "youtubeId": "LJC8277LONg",
  "searchQuery": "Maven Analytics SQL WITH Clause Clearly Explained",
  "length": "13:15",
  "lang": "en",
  "note": "Bản tiếng Anh dài hơn, so CTE với truy vấn con và bảng tạm, có cả CTE đệ quy. Xem nếu bạn muốn thêm ví dụ trước khi làm bài tập."
}
```

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "not-in",
    "prompt": "`SELECT * FROM mon WHERE ma_mon NOT IN (1, 2, NULL)` trả về gì?",
    "options": [
      { "text": "Mọi món trừ món 1 và món 2", "explanation": "Đó là điều người viết muốn. Nhưng so với NULL ra không biết, nên không món nào chắc chắn nằm ngoài danh sách." },
      { "text": "Không hàng nào cả", "explanation": "Đúng. Với món 5, máy cần 5 khác 1, khác 2 và khác NULL. Điều cuối cùng là không biết, nên cả điều kiện không đúng.", "correct": true },
      { "text": "Chỉ những món có mã là NULL", "explanation": "Mã món là khóa chính nên không bao giờ NULL, và phép so với NULL cũng không tìm ra chúng." },
      { "text": "Báo lỗi vì NULL không được nằm trong IN", "explanation": "Hoàn toàn hợp lệ, không có lỗi nào. Đó là lý do cái bẫy này nguy hiểm." }
    ]
  },
  {
    "id": "group-hay-window",
    "prompt": "Cần bảng gồm **từng đơn hàng**, kèm tổng số đơn của khách đó. Dùng gì?",
    "options": [
      { "text": "`COUNT(*) OVER (PARTITION BY ma_khach)`", "explanation": "Đúng. Mỗi đơn vẫn là một hàng, bên cạnh có thêm số đơn của cả khách.", "correct": true },
      { "text": "`COUNT(*)` kèm `GROUP BY ma_khach`", "explanation": "Khi đó mỗi khách chỉ còn một hàng, từng đơn hàng biến mất." },
      { "text": "`COUNT(*) OVER (ORDER BY ma_khach)`", "explanation": "Thiếu PARTITION BY nên phép đếm cộng dồn qua nhiều khách, không tách riêng từng người." },
      { "text": "`COUNT(DISTINCT ma_khach)` không cần gom", "explanation": "Nó cho ra một con số duy nhất: có bao nhiêu khách trong cả bảng." }
    ]
  },
  {
    "id": "rank",
    "prompt": "Bốn món có giá 59, 59, 49, 48. `RANK()` xếp theo giá giảm dần cho ra dãy nào?",
    "options": [
      { "text": "1, 2, 3, 4", "explanation": "Đó là ROW_NUMBER, luôn đánh số khác nhau kể cả khi bằng giá." },
      { "text": "1, 1, 2, 3", "explanation": "Đó là DENSE_RANK, không nhảy cóc sau khi có hai món cùng hạng." },
      { "text": "2, 2, 3, 4", "explanation": "Không hàm nào cho ra dãy này. Hai món đầu bảng phải cùng hạng 1." },
      { "text": "1, 1, 3, 4", "explanation": "Đúng. Hai món đồng hạng nhất chiếm mất chỗ của hạng nhì.", "correct": true }
    ]
  },
  {
    "id": "khung-ro-ri",
    "prompt": "Bạn dự đoán doanh thu ngày mai, dùng đặc trưng trung bình 7 ngày. Dữ liệu huấn luyện có mỗi hàng là một ngày và nhãn là doanh thu của **chính ngày đó**. Khung nào an toàn?",
    "options": [
      { "text": "`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`", "explanation": "Tính cả ngày hiện tại, tức là đưa một phần nhãn vào đặc trưng. Lúc chạy thật thì con số đó chưa có." },
      { "text": "`ROWS BETWEEN 3 PRECEDING AND 3 FOLLOWING`", "explanation": "Nhìn cả ba ngày sau. Đẹp khi vẽ đồ thị, nhưng là nhìn trộm tương lai khi huấn luyện." },
      { "text": "`ROWS BETWEEN 7 PRECEDING AND 1 PRECEDING`", "explanation": "Đúng. Chỉ dùng những ngày đã qua, đúng như lúc mô hình chạy thật.", "correct": true },
      { "text": "Khung nào cũng được, miễn là dùng đủ bảy ngày", "explanation": "Vị trí của khung quan trọng hơn độ dài. Lệch một hàng là thành nhìn trộm." }
    ]
  }
]
```

**Bài tập nhỏ.** Với mỗi thành phố, tìm khách thành viên đăng ký sớm nhất. Trả về thành phố, tên khách, ngày đăng ký. Bỏ qua khách chưa khai thành phố. Nếu có hai người cùng ngày thì lấy người có mã nhỏ hơn.

````solution title="Lời giải bài tập nhỏ"
```sql title="Khách đầu tiên của mỗi thành phố"
WITH danh_so AS (
    SELECT
        thanh_pho,
        ten,
        ngay_dang_ky,
        ROW_NUMBER() OVER (
            PARTITION BY thanh_pho
            ORDER BY ngay_dang_ky, ma_khach
        ) AS thu
    FROM khach_hang
    WHERE thanh_pho IS NOT NULL
)
SELECT thanh_pho, ten, ngay_dang_ky
FROM danh_so
WHERE thu = 1
ORDER BY ngay_dang_ky;
```

```output
thanh_pho | ten              | ngay_dang_ky
----------+------------------+-------------
TP.HCM    | Dương Gia Nga    | 2022-07-16
Hà Nội    | Nguyễn Đức An    | 2022-08-10
Đà Nẵng   | Dương Ngọc An    | 2022-09-01
Hải Phòng | Nguyễn Quang Hoa | 2023-01-15
(4 hàng)
```

Thử viết `SELECT thanh_pho, ten, MIN(ngay_dang_ky) ... GROUP BY thanh_pho` xem sao. Trên SQLite nó ra đúng, vì SQLite có một luật riêng: khi chỉ có một `MIN` hoặc `MAX`, các cột trần được lấy từ đúng hàng đó. PostgreSQL thì từ chối. Dùng `ROW_NUMBER` thì chạy được ở mọi nơi, và khi cần hai, ba người đầu tiên cũng chỉ phải sửa một con số.
````
