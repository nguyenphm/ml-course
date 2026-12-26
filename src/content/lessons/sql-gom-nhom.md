Sếp không hỏi "cho xem 5.946 đơn hàng". Sếp hỏi: tháng này bán được bao nhiêu, quán nào đông nhất, kênh nào hay bị hủy đơn. Câu trả lời là vài con số, còn dữ liệu là mấy nghìn hàng. Bài này học cách ép mấy nghìn hàng thành vài con số.

Người làm ML dùng phần này nhiều hơn mọi phần khác của SQL. Những đặc trưng (feature) như "số đơn trong 30 ngày qua" hay "số tiền trung bình mỗi lần mua" đều sinh ra từ đây.

## Ép cả bảng thành một con số

Năm **hàm gom** (aggregate function) dùng suốt đời: `COUNT` đếm, `SUM` cộng, `AVG` tính trung bình, `MIN` và `MAX` lấy nhỏ nhất và lớn nhất. Chúng nhận vào nhiều hàng, trả ra một giá trị.

```schema
chi_tiet_don, don_hang, danh_gia
```

```sql title="Cả năm bán được bao nhiêu?"
SELECT
    SUM(so_luong) AS so_phan,
    SUM(so_luong * don_gia) AS doanh_thu,
    MIN(don_gia) AS re_nhat,
    MAX(don_gia) AS dat_nhat
FROM chi_tiet_don;
```

```output
so_phan | doanh_thu | re_nhat | dat_nhat
--------+-----------+---------+---------
  13047 | 471955000 |   15000 |    59000
(1 hàng)
```

Gần 472 triệu đồng, từ hơn mười nghìn dòng chi tiết. Phép nhân `so_luong * don_gia` được làm trên từng hàng trước, rồi `SUM` mới cộng dồn. (Con số này còn tính cả đơn bị hủy, bài sau nối bảng rồi sẽ trừ ra.)

### COUNT có ba kiểu, đếm ba thứ khác nhau

```sql title="Đếm hàng, đếm ô có giá trị, đếm giá trị khác nhau"
SELECT
    COUNT(*) AS so_don,
    COUNT(ma_khach) AS don_cua_thanh_vien,
    COUNT(DISTINCT ma_khach) AS so_khach
FROM don_hang;
```

```output
so_don | don_cua_thanh_vien | so_khach
-------+--------------------+---------
  5946 |               4957 |      373
(1 hàng)
```

- `COUNT(*)` đếm **hàng**: có 5.946 đơn.
- `COUNT(ma_khach)` đếm hàng mà cột này **không NULL**: 4.957 đơn có mã khách, phần còn lại là khách vãng lai.
- `COUNT(DISTINCT ma_khach)` đếm số **giá trị khác nhau**: 373 người đã từng mua.

Báo cáo "có 4.957 khách mua hàng" là sai, vì một người mua nhiều lần. Mỗi khi viết `COUNT`, hãy tự nói thành lời: mình đang đếm đơn, hay đếm người?

### Hàm gom bỏ qua NULL

Ba món chưa đo calo thì trung bình tính trên mấy món?

```sql title="Hai số trung bình khác nhau"
SELECT
    ROUND(AVG(calo), 1) AS bo_qua_o_trong,
    ROUND(AVG(COALESCE(calo, 0)), 1) AS coi_o_trong_la_0
FROM mon;
```

```output
bo_qua_o_trong | coi_o_trong_la_0
---------------+-----------------
         204.3 |            168.2
(1 hàng)
```

`AVG` bỏ hẳn các ô `NULL`, cả ở tử số lẫn mẫu số: tổng calo của 14 món chia cho 14. Đây thường là điều bạn muốn. Còn thay ô trống bằng 0 thì kéo con số xuống hẳn, vì có ba món bỗng dưng thành 0 calo.

Một điểm nữa hay làm hỏng code phía sau: không có hàng nào để cộng thì `SUM` trả về `NULL` chứ không phải 0, còn `COUNT` thì trả về 0.

```sql title="Quán không bán nước ép"
SELECT COUNT(*) AS so_mon, SUM(gia) AS tong_gia
FROM mon
WHERE loai = 'nước ép';
```

```output
so_mon | tong_gia
-------+---------
     0 | NULL
(1 hàng)
```

## GROUP BY: mỗi nhóm một con số

Giờ muốn đếm đơn **theo từng kênh bán**. Bạn làm việc này ngoài đời rồi: đổ đống hóa đơn ra bàn, chia thành từng chồng theo kênh, rồi đếm từng chồng. `GROUP BY` làm đúng ba bước đó: chia chồng, tính trên từng chồng, mỗi chồng ghi ra một hàng.

![Sáu hóa đơn được chia thành ba chồng theo kênh bán: tại quán, mang đi, giao hàng. Mỗi chồng cho ra một hàng gồm tên kênh, số đơn và tổng tiền.](/images/sql-group-by.svg)

```sql title="Mỗi kênh có bao nhiêu đơn?"
SELECT kenh, COUNT(*) AS so_don
FROM don_hang
GROUP BY kenh
ORDER BY so_don DESC;
```

```output
kenh      | so_don
----------+-------
tại quán  |   2875
mang đi   |   2045
giao hàng |   1026
(3 hàng)
```

Gom theo một biểu thức cũng được, ví dụ theo tháng. Gom theo hai cột thì mỗi **cặp** giá trị là một nhóm.

```sql title="Số đơn từng tháng"
SELECT
    STRFTIME('%Y-%m', thoi_gian) AS thang,
    COUNT(*) AS so_don
FROM don_hang
GROUP BY thang
ORDER BY thang;
```

```output
thang   | so_don
--------+-------
2025-01 |    443
2025-02 |    377
2025-03 |    411
2025-04 |    452
2025-05 |    489
2025-06 |    446
2025-07 |    512
2025-08 |    553
2025-09 |    546
2025-10 |    547
2025-11 |    561
2025-12 |    609
(12 hàng)
```

Tháng 2 ít đơn nhất. Khoan kết luận là tháng 2 ế: nó chỉ có 28 ngày. Chia ra thì mỗi ngày bán được 13,5 đơn, còn tháng 3 chỉ 13,3 đơn. So hai nhóm với nhau thì nhớ hỏi: hai nhóm này có cùng cỡ không?

```video
{
  "title": "SQL SUM COUNT GROUP BY - Tự Học SQL cùng Vịt Khóa Cơ Bản Phần 2",
  "source": "Vịt làm Data",
  "youtubeId": "9mYjH5Gw3_k",
  "searchQuery": "Vịt làm Data SQL SUM COUNT GROUP BY Phần 2",
  "length": "7:13",
  "lang": "vi",
  "note": "SUM, COUNT và GROUP BY trong bảy phút. Xem xong quay lại sửa khối phía trên để đếm số đơn theo từng quán."
}
```

### Cột nào được đứng trong SELECT?

Sau khi gom, mỗi nhóm chỉ còn **một hàng**. Vậy cột nào muốn hiện ra phải có đúng một giá trị cho mỗi nhóm: hoặc là cột đã đem ra gom, hoặc nằm trong một hàm gom. Thử phạm luật xem:

```sql title="Cột ten là của món nào?"
SELECT loai, ten, ROUND(AVG(gia)) AS gia_trung_binh
FROM mon
GROUP BY loai;
```

```output
loai   | ten            | gia_trung_binh
-------+----------------+---------------
bánh   | Croissant bơ   |        28750.0
cà phê | Cà phê đen     |        37833.0
trà    | Trà đào cam sả |        44200.0
đá xay | Matcha đá xay  |        59000.0
(4 hàng)
```

Nhóm "bánh" có bốn món, mà chỉ có một ô để ghi tên. SQLite chọn đại một món trong nhóm và **không báo gì**. Nhìn vào bảng, ai cũng tưởng croissant có giá 28.750 đồng. PostgreSQL và SQL Server thì từ chối chạy câu này. Khi học trên SQLite bạn phải tự canh: mọi cột trong `SELECT` mà không nằm trong hàm gom thì phải có mặt ở `GROUP BY`.

Muốn liệt kê đủ tên thì dùng hàm gom dành cho chữ là `GROUP_CONCAT(ten, ', ')`, ở PostgreSQL là `STRING_AGG(ten, ', ')`. Còn "món đắt nhất của mỗi loại là món nào" thì cần window function, sẽ học ở bài 0.17.

## Lọc nhóm bằng HAVING

`WHERE` lọc **hàng**, trước khi gom. `HAVING` lọc **nhóm**, sau khi gom. Tìm khách quen, tức là người có từ 55 đơn đã hoàn thành trở lên:

```sql title="Khách quen"
SELECT ma_khach, COUNT(*) AS so_don
FROM don_hang
WHERE trang_thai = 'hoàn thành'
  AND ma_khach IS NOT NULL
GROUP BY ma_khach
HAVING COUNT(*) >= 55
ORDER BY so_don DESC;
```

```output
ma_khach | so_don
---------+-------
     122 |     77
     108 |     72
      55 |     66
      16 |     57
(4 hàng)
```

Điều kiện "đã hoàn thành" là chuyện của từng đơn, xét được ngay nên để ở `WHERE`. Điều kiện "từ 55 đơn" phải đếm xong mới biết nên để ở `HAVING`. Đưa `COUNT` vào `WHERE` thì bị báo lỗi:

```sql title="COUNT đứng nhầm chỗ" loi
SELECT ma_khach, COUNT(*) AS so_don
FROM don_hang
WHERE COUNT(*) >= 55
GROUP BY ma_khach;
```

```output
Lỗi ở dòng 3: misuse of aggregate: COUNT()
```

Bỏ dòng `ma_khach IS NOT NULL` rồi chạy lại, bạn sẽ thấy một "khách" có hơn 900 đơn. Đó là cả đám khách vãng lai: `GROUP BY` coi mọi ô `NULL` là **cùng một nhóm**, dù `NULL = NULL` không đúng. Quên chuyện này thì khách vãng lai thành khách trung thành nhất hệ thống.

```video
{
  "title": "Cú pháp HAVING (Học SQL cùng Vịt M04)",
  "source": "Vịt làm Data",
  "youtubeId": "Ujgg4DawFPc",
  "searchQuery": "Vịt làm Data Cú pháp HAVING Học SQL cùng Vịt",
  "length": "5:34",
  "lang": "vi",
  "note": "Năm phút riêng cho HAVING. Để ý xem điều kiện nào được đặt ở WHERE, điều kiện nào ở HAVING, và vì sao."
}
```

## Máy đọc câu lệnh theo thứ tự nào?

Bạn viết `SELECT` đầu tiên, nhưng máy làm nó gần cuối. Biết thứ tự thật thì mọi quy tắc ở trên tự nhiên thành hợp lý, khỏi phải học thuộc.

![Thứ tự viết là SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT. Thứ tự máy làm là FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.](/images/sql-thu-tu-thuc-hien.svg)

1. `FROM`: mở bảng ra.
2. `WHERE`: bỏ các hàng không cần.
3. `GROUP BY`: chia thành từng chồng.
4. `HAVING`: bỏ các chồng không cần.
5. `SELECT`: tính các cột muốn lấy, đặt tên bằng `AS`.
6. `ORDER BY`: xếp thứ tự.
7. `LIMIT`: cắt bớt.

Từ đây suy ra được:

- `WHERE` không dùng được `COUNT`, vì lúc đó đã chia chồng đâu mà đếm.
- `ORDER BY` dùng được tên đặt bằng `AS`, vì `SELECT` đã làm xong.
- `WHERE` đáng lẽ không dùng được tên đặt bằng `AS`, vì `SELECT` chưa làm. SQLite dễ tính nên vẫn cho, còn PostgreSQL báo lỗi `column does not exist`. Đây là lý do số một khiến một câu chạy ngon ở đây lại hỏng khi mang tới công ty.

```video
{
  "title": "Thứ tự thực hiện câu lệnh (SQL Order of Execution)",
  "source": "Vịt làm Data",
  "youtubeId": "7oo_5iX-V6Y",
  "searchQuery": "Vịt làm Data Thứ tự thực hiện câu lệnh SQL Order of Execution",
  "length": "10:53",
  "lang": "vi",
  "note": "Giảng riêng về thứ tự này. Vừa xem vừa thử giải thích lại từng lỗi trong bài bằng lời của bạn."
}
```

```video
{
  "title": "Secret To Optimizing SQL Queries - Understand The SQL Execution Order",
  "source": "ByteByteGo",
  "youtubeId": "BHwzDmr6d7s",
  "searchQuery": "ByteByteGo Secret To Optimizing SQL Queries Understand The SQL Execution Order",
  "length": "5:57",
  "lang": "en",
  "note": "Cùng chủ đề nhưng nhìn từ phía tốc độ: hiểu thứ tự thực hiện để câu truy vấn chạy nhanh hơn."
}
```

## Đếm có điều kiện

Kênh nào hay bị hủy đơn nhất? Đếm số đơn hủy thì chưa đủ, vì kênh đông khách tự nhiên có nhiều đơn hủy. Phải tính **tỉ lệ**, tức là cần hai số đếm trong cùng một nhóm: đơn bị hủy, và mọi đơn.

Mẹo là đổi mỗi hàng thành 1 hoặc 0 bằng `CASE`, rồi cộng lại:

```sql title="Tỉ lệ hủy đơn theo kênh"
SELECT
    kenh,
    COUNT(*) AS so_don,
    SUM(CASE WHEN trang_thai = 'đã hủy' THEN 1 ELSE 0 END) AS so_huy,
    ROUND(
        100.0 * SUM(CASE WHEN trang_thai = 'đã hủy' THEN 1 ELSE 0 END)
        / COUNT(*), 1) AS ti_le_huy
FROM don_hang
GROUP BY kenh
ORDER BY ti_le_huy DESC;
```

```output
kenh      | so_don | so_huy | ti_le_huy
----------+--------+--------+----------
giao hàng |   1026 |    178 |      17.3
tại quán  |   2875 |     88 |       3.1
mang đi   |   2045 |     59 |       2.9
(3 hàng)
```

Giao hàng bị hủy tới 17,3%, gấp gần sáu lần hai kênh kia. Để ý chữ `100.0`: viết `100` thì cả tử lẫn mẫu là số nguyên và phần lẻ biến mất, đúng cái bẫy ở [bài trước nữa](/lesson/co-so-du-lieu-va-select?muc=tinh-toan-ngay-trong-select).

Có hai cách viết ngắn hơn mà bạn sẽ gặp khi đọc code người khác:

```sql title="Cùng một kết quả, viết gọn"
SELECT
    kenh,
    COUNT(*) FILTER (WHERE trang_thai = 'đã hủy') AS so_huy,
    ROUND(100 * AVG(trang_thai = 'đã hủy'), 1) AS ti_le_huy
FROM don_hang
GROUP BY kenh
ORDER BY ti_le_huy DESC;
```

```output
kenh      | so_huy | ti_le_huy
----------+--------+----------
giao hàng |    178 |      17.3
tại quán  |     88 |       3.1
mang đi   |     59 |       2.9
(3 hàng)
```

`FILTER` nghĩa là chỉ đếm những hàng thỏa điều kiện, dùng được ở SQLite và PostgreSQL. Dòng dưới dựa vào chuyện SQLite coi đúng là 1, sai là 0: trung bình của các số 0 và 1 chính là tỉ lệ số 1. MySQL cũng làm vậy, còn PostgreSQL thì phải viết `CASE`.

```video
{
  "title": "Advanced Aggregate Functions in SQL (GROUP BY, HAVING vs. WHERE)",
  "source": "Becoming a Data Scientist",
  "youtubeId": "nNrgRVIzeHg",
  "searchQuery": "Becoming a Data Scientist Advanced Aggregate Functions in SQL GROUP BY HAVING vs WHERE",
  "length": "6:00",
  "lang": "en",
  "note": "Sáu phút tiếng Anh về GROUP BY và cặp HAVING, WHERE. Hợp để ôn lại cả bài."
}
```

## Nhìn phân phối ngay trong SQL

Điểm đánh giá trung bình của chuỗi quán là 3,64 sao, nghe như khách thấy "cũng được". Trước khi tin một số trung bình, hãy đếm xem có bao nhiêu người ở từng mức. Mượn thêm hàm `PRINTF` để vẽ luôn thành thanh, mỗi dấu `#` là 10 đánh giá:

```sql title="Biểu đồ cột bằng chữ"
SELECT
    so_sao,
    COUNT(*) AS so_luot,
    PRINTF('%.*c', COUNT(*) / 10, '#') AS bieu_do
FROM danh_gia
GROUP BY so_sao
ORDER BY so_sao;
```

```output
so_sao | so_luot | bieu_do
-------+---------+------------------------------
     1 |      98 | #########
     2 |      87 | ########
     3 |     135 | #############
     4 |     236 | #######################
     5 |     299 | #############################
(5 hàng)
```

Hóa ra có hai phe: phần đông rất hài lòng, và một nhóm bực hẳn, số người cho 1 sao còn nhiều hơn số người cho 2 sao. Con số 3,64 không tả đúng phe nào cả. Gom nhóm rồi đếm là cách nhanh nhất để thấy hình dạng của một cột, trước cả khi mở Python vẽ biểu đồ.

Cột có quá nhiều giá trị khác nhau, ví dụ giá tiền, thì chia thành khoảng trước rồi mới gom. Ở đây phép chia nguyên lại hóa ra có ích: `gia / 10000 * 10000` đưa 32.000 và 35.000 về cùng mức 30.000.

## Hai điều hay quên

**Nhóm không có hàng nào thì không hiện ra.** Đếm đơn theo quán, bạn sẽ thấy năm quán, trong khi chuỗi có sáu. Quán Đồi Chè chưa khai trương nên không có đơn nào, và bảng `don_hang` không biết có quán đó trên đời. Kết quả không ghi "0 đơn", nó im lặng. Muốn hiện cả số 0 thì phải xuất phát từ bảng `cua_hang`, là việc của bài sau.

**Trung bình của các trung bình không phải trung bình chung.** Một quán bán 10 ly giá trung bình 50.000, quán kia bán 1.000 ly giá trung bình 30.000. Lấy (50.000 + 30.000) / 2 = 40.000 là sai, vì quán nhỏ được tính ngang quán lớn. Cứ quay về tổng tiền chia tổng số ly.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "count-nao",
    "prompt": "Bảng `danh_gia` có 855 hàng, trong đó 380 hàng không có lời nhận xét. `COUNT(nhan_xet)` ra bao nhiêu?",
    "options": [
      { "text": "855, vì COUNT luôn đếm số hàng", "explanation": "Chỉ COUNT(*) mới đếm mọi hàng. Ghi tên cột vào thì ô NULL bị bỏ qua." },
      { "text": "475, vì ô NULL không được đếm", "explanation": "Đúng. 855 trừ 380 còn 475 hàng có lời nhận xét.", "correct": true },
      { "text": "380, vì nó đếm các ô trống", "explanation": "Ngược lại. Muốn đếm ô trống thì viết COUNT(*) kèm WHERE nhan_xet IS NULL." },
      { "text": "12, vì chỉ có 12 lời nhận xét khác nhau", "explanation": "Đó là COUNT(DISTINCT nhan_xet), đếm số giá trị khác nhau." }
    ]
  },
  {
    "id": "where-having",
    "prompt": "Cần các quán có trên 200 đơn giao hàng. Đặt hai điều kiện ở đâu?",
    "options": [
      { "text": "Cả hai ở HAVING, vì đều liên quan tới việc gom nhóm", "explanation": "Kênh bán là chuyện của từng đơn. Đưa vào HAVING thì mỗi nhóm quán có nhiều kênh lẫn lộn, không biết xét kênh nào." },
      { "text": "Cả hai ở WHERE, để lọc sớm cho nhanh", "explanation": "WHERE chạy trước khi gom nên chưa có số đơn để mà so với 200." },
      { "text": "Kênh giao hàng ở HAVING, trên 200 đơn ở WHERE", "explanation": "Ngược mất rồi. COUNT không dùng được ở WHERE." },
      { "text": "Kênh giao hàng ở WHERE, trên 200 đơn ở HAVING", "explanation": "Đúng. Điều kiện của từng hàng để ở WHERE, điều kiện phải đếm xong mới biết để ở HAVING.", "correct": true }
    ]
  },
  {
    "id": "cot-tran",
    "prompt": "`SELECT thanh_pho, ten, COUNT(*) FROM khach_hang GROUP BY thanh_pho` chạy được trên SQLite. Vấn đề ở đâu?",
    "options": [
      { "text": "Cột `ten` là tên của một khách bất kỳ trong thành phố đó", "explanation": "Đúng. Mỗi thành phố có nhiều khách mà chỉ có một ô để ghi. PostgreSQL sẽ từ chối câu này.", "correct": true },
      { "text": "COUNT(*) đếm sai vì có thêm cột `ten`", "explanation": "Số đếm vẫn đúng, vì số nhóm không đổi. Chỉ cột ten là vô nghĩa." },
      { "text": "Kết quả bị nhân lên, mỗi khách thành một hàng", "explanation": "GROUP BY thanh_pho nên mỗi thành phố đúng một hàng. Thêm ten vào GROUP BY mới thành nhiều hàng." },
      { "text": "Không có vấn đề gì, vì câu lệnh không báo lỗi", "explanation": "Không báo lỗi không có nghĩa là đúng. Đây là loại sai nguy hiểm nhất vì không ai nhắc." }
    ]
  },
  {
    "id": "thu-tu",
    "prompt": "Vì sao `ORDER BY gia_moi` chạy được trên mọi hệ, còn `WHERE gia_moi > 30000` thì không, khi `gia_moi` là tên đặt bằng `AS`?",
    "options": [
      { "text": "Vì ORDER BY được viết ở cuối câu nên máy đọc sau", "explanation": "Thứ tự viết không quyết định. SELECT được viết đầu tiên mà vẫn làm sau WHERE." },
      { "text": "Vì WHERE chỉ nhận cột kiểu chữ, còn gia_moi là số", "explanation": "WHERE so được mọi kiểu, ví dụ WHERE gia > 30000 vẫn dùng hằng ngày." },
      { "text": "Vì WHERE làm trước SELECT, còn ORDER BY làm sau SELECT", "explanation": "Đúng. Lúc WHERE chạy thì cái tên gia_moi chưa ra đời. SQLite châm chước cho, nhưng đừng quen tay.", "correct": true },
      { "text": "Vì tên đặt bằng AS chỉ dùng được đúng một lần", "explanation": "Dùng bao nhiêu lần cũng được, miễn là ở những bước chạy sau SELECT." }
    ]
  }
]
```

**Bài tập nhỏ.** Quản lý muốn biết khung giờ nào nên thêm người. Đếm số đơn theo từng giờ trong ngày, chỉ giữ những giờ có trên 600 đơn cả năm, giờ đông nhất đứng đầu.

````solution title="Lời giải bài tập nhỏ"
```sql title="Giờ cao điểm"
SELECT STRFTIME('%H', thoi_gian) AS gio, COUNT(*) AS so_don
FROM don_hang
GROUP BY gio
HAVING COUNT(*) > 600
ORDER BY so_don DESC, gio;
```

```output
gio | so_don
----+-------
07  |    911
08  |    911
15  |    664
14  |    620
(4 hàng)
```

Sáng 7 đến 9 giờ và chiều 14 đến 16 giờ. Hai giờ đầu bảng bằng nhau đúng 911 đơn, nên cần thêm `gio` vào `ORDER BY`, nếu không thứ tự của chúng là tùy máy.

Nếu quản lý hỏi tiếp "cuối tuần có khác không", bạn gom thêm theo thứ trong tuần: `STRFTIME('%w', thoi_gian)` cho ra `'0'` là chủ nhật tới `'6'` là thứ bảy.
````
