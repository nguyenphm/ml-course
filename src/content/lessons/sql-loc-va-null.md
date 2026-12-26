Bài trước lấy cả bảng, bảng dài thì cắt bớt bằng `LIMIT`. Nhưng câu hỏi thật hiếm khi là "cho xem cả bảng". Nó thường là: món nào dưới 30.000 đồng, khách nào ở Đà Nẵng mới đăng ký, đơn nào giao hàng mà bị hủy. Tức là chỉ lấy **một số hàng**. Bài này học cách nói ra "một số hàng nào".

## Chỉ lấy hàng thỏa điều kiện

`WHERE` đứng sau `FROM`, theo sau là một điều kiện. Cơ sở dữ liệu xét từng hàng: điều kiện đúng thì giữ, không thì bỏ.

```sql title="Món dưới 30.000 đồng"
SELECT ten, gia
FROM mon
WHERE gia < 30000
ORDER BY gia;
```

```output
ten              |   gia
-----------------+------
Bánh mì que      | 18000
Bánh chuối nướng | 25000
Cà phê đen       | 27000
(3 hàng)
```

Các phép so sánh giống Python, trừ hai chỗ hay nhầm:

| Muốn hỏi | SQL | Python |
|---|---|---|
| bằng | `=` (một dấu) | `==` |
| khác | `<>` hoặc `!=` | `!=` |
| lớn hơn, nhỏ hơn | `>`, `>=`, `<`, `<=` | y hệt |

Giá trị là chữ thì đặt trong nháy đơn, và phải khớp **từng ký tự**: `'trà'` khác `'Trà'`, khác cả `'trà '` có dấu cách ở cuối.

```sql title="Quán ở Hà Nội"
SELECT ten, so_ghe
FROM cua_hang
WHERE thanh_pho = 'Hà Nội';
```

```output
ten      | so_ghe
---------+-------
Hiên Nhà |     42
Gốc Đa   |     28
(2 hàng)
```

## Ghép nhiều điều kiện

Dùng `AND` khi cần mọi điều kiện cùng đúng, `OR` khi chỉ cần một điều kiện đúng, `NOT` để lật ngược. Giờ thử tìm "trà hoặc bánh, giá dưới 40.000 đồng":

```sql title="Viết theo miệng thì ra sai"
SELECT ten, loai, gia
FROM mon
WHERE loai = 'trà' OR loai = 'bánh' AND gia < 40000;
```

```output
ten              | loai |   gia
-----------------+------+------
Trà đào cam sả   | trà  | 45000
Trà vải          | trà  | 45000
Trà sen vàng     | trà  | 45000
Trà gừng mật ong | trà  | 38000
Croissant bơ     | bánh | 30000
Bánh mì que      | bánh | 18000
Bánh chuối nướng | bánh | 25000
Trà ô long sữa   | trà  | 48000
(8 hàng)
```

Trà 45.000, 48.000 vẫn lọt vào. Lý do là `AND` được làm trước `OR`, giống như nhân làm trước cộng. Máy hiểu câu trên là: "trà giá nào cũng được, hoặc bánh dưới 40.000". Thêm ngoặc là xong:

```sql title="Thêm ngoặc"
SELECT ten, loai, gia
FROM mon
WHERE (loai = 'trà' OR loai = 'bánh') AND gia < 40000;
```

```output
ten              | loai |   gia
-----------------+------+------
Trà gừng mật ong | trà  | 38000
Croissant bơ     | bánh | 30000
Bánh mì que      | bánh | 18000
Bánh chuối nướng | bánh | 25000
(4 hàng)
```

Quy tắc dễ nhớ: câu nào có cả `AND` lẫn `OR` thì luôn đặt ngoặc, kể cả khi không cần. Người đọc sau bạn sẽ cảm ơn.

Hai cách viết tắt hay dùng:

- `loai IN ('trà', 'bánh')` thay cho một chuỗi `OR`. Muốn ngược lại thì viết `NOT IN`.
- `gia BETWEEN 30000 AND 45000` thay cho `gia >= 30000 AND gia <= 45000`. Lấy **cả hai đầu**.

```sql title="Khách ở Đà Nẵng, Hải Phòng đăng ký ba tháng cuối năm"
SELECT ten, thanh_pho, ngay_dang_ky
FROM khach_hang
WHERE thanh_pho IN ('Đà Nẵng', 'Hải Phòng')
  AND ngay_dang_ky BETWEEN '2025-10-01' AND '2025-12-31'
ORDER BY ngay_dang_ky;
```

```output
ten              | thanh_pho | ngay_dang_ky
-----------------+-----------+-------------
Ngô Đức Sơn      | Đà Nẵng   | 2025-10-13
Lê Quang Giang   | Đà Nẵng   | 2025-10-17
Phạm Văn Phong   | Đà Nẵng   | 2025-10-18
Nguyễn Văn Khoa  | Đà Nẵng   | 2025-10-25
Nguyễn Văn Hương | Hải Phòng | 2025-11-11
Vũ Khánh Thảo    | Hải Phòng | 2025-11-14
Lê Khánh An      | Đà Nẵng   | 2025-11-20
Hoàng Minh Bình  | Hải Phòng | 2025-12-02
(8 hàng)
```

```video
{
  "title": "Tự Học SQL CSDL Cơ Bản cho Người Mới Bắt Đầu Phần 1 - SQL SELECT FROM WHERE",
  "source": "Vịt làm Data",
  "youtubeId": "FUotBX7zNs8",
  "searchQuery": "Vịt làm Data Tự Học SQL CSDL Cơ Bản Phần 1 SELECT FROM WHERE",
  "length": "15:38",
  "lang": "vi",
  "note": "Xem người khác gõ từng câu SELECT, FROM, WHERE từ đầu. Hợp để ôn lại cả bài trước lẫn phần vừa đọc."
}
```

## Tìm theo một phần của chữ

Không nhớ tên đầy đủ thì dùng `LIKE`, trong đó `%` nghĩa là "chữ gì cũng được, dài bao nhiêu cũng được, kể cả không có". Dấu `_` là đúng một ký tự bất kỳ.

```sql title="Món nào có chữ đá trong tên?"
SELECT ten
FROM mon
WHERE ten LIKE '%đá%';
```

```output
ten
---------------
Cà phê sữa đá
Matcha đá xay
Sô cô la đá xay
(3 hàng)
```

- `'Cà phê%'`: bắt đầu bằng "Cà phê".
- `'% Linh'`: kết thúc bằng " Linh", tức là người tên Linh.
- `'%sữa%'`: có chữ "sữa" ở bất cứ đâu.

### Hai cái bẫy với tiếng Việt

**Chữ hoa, chữ thường.** `LIKE` của SQLite không phân biệt hoa thường, nhưng chỉ với 26 chữ cái tiếng Anh. Gặp chữ có dấu thì nó vẫn phân biệt:

```sql title="Tìm Đá thay vì đá"
SELECT COUNT(*) AS so_mon FROM mon WHERE ten LIKE '%Đá%';
SELECT UPPER('đá xay') AS chu_hoa;
```

```output
so_mon
------
     0
(1 hàng)

chu_hoa
-------
đá XAY
(1 hàng)
```

(`COUNT(*)` là đếm số hàng, bài sau sẽ học kỹ.) Không món nào khớp, và `UPPER` cũng chỉ viết hoa được chữ "xay". Mỗi hệ xử lý một kiểu: ở PostgreSQL thì `LIKE` luôn phân biệt hoa thường, muốn bỏ qua phải viết `ILIKE`. Trước khi tin một câu tìm kiếm, hãy thử nó với một chữ có dấu.

**Hai cách lưu cùng một chữ.** Chữ "ê" có thể được lưu bằng một ký tự, hoặc bằng chữ "e" đi kèm một dấu mũ rời. Nhìn trên màn hình thì y hệt nhau, nhưng máy thấy khác:

```sql title="Nhìn giống nhau mà không bằng nhau"
SELECT
    'phê' = 'phe' || CHAR(770) AS co_bang_nhau,
    LENGTH('phê') AS cach_1,
    LENGTH('phe' || CHAR(770)) AS cach_2;
```

```output
co_bang_nhau | cach_1 | cach_2
-------------+--------+-------
           0 |      3 |      4
(1 hàng)
```

`CHAR(770)` là dấu mũ đứng riêng. SQL không có kiểu đúng sai riêng như Python, ở SQLite `0` là sai và `1` là đúng. Kiểu chữ tách rời này hay lọt vào khi chép từ file PDF hoặc lấy tên file từ máy Mac. Nếu một khách tên "Lê" tìm mãi không ra dù rõ ràng đang có trong bảng, hãy nghi chỗ này. Cách chữa là đưa mọi chữ về cùng một kiểu trước khi cất vào cơ sở dữ liệu, trong Python là `unicodedata.normalize("NFC", ten)`.

## NULL: ô trống không phải số 0

Trong bảng món, cột `calo` có vài ô ghi `NULL`. **NULL** nghĩa là "không biết" hoặc "không có". Nó không phải số 0, cũng không phải chuỗi rỗng. Món có 0 calo là nước lọc, còn món `NULL` calo là món chưa ai đo.

Vì NULL là "không biết", mọi phép so sánh với nó đều ra "không biết" chứ không ra đúng hay sai. Ngay cả hỏi hai cái không biết có bằng nhau không thì câu trả lời vẫn là không biết:

```sql title="So sánh với NULL"
SELECT
    NULL = NULL AS bang_nhau,
    NULL <> 1 AS khac_1,
    1 + NULL AS cong,
    'Bàn ' || NULL AS noi_chu,
    NULL IS NULL AS hoi_dung_cach;
```

```output
bang_nhau | khac_1 | cong | noi_chu | hoi_dung_cach
----------+--------+------+---------+--------------
NULL      | NULL   | NULL | NULL    |             1
(1 hàng)
```

Mà `WHERE` chỉ giữ những hàng có điều kiện **đúng**. "Không biết" thì bị bỏ, và bị bỏ trong im lặng. Đây là lỗi đắt giá nhất của người mới. Xem quán có bao nhiêu khách ở Hà Nội và bao nhiêu khách ở nơi khác:

```sql title="152 + 215 = 367, mà quán có 400 khách"
SELECT COUNT(*) AS o_ha_noi
FROM khach_hang WHERE thanh_pho = 'Hà Nội';

SELECT COUNT(*) AS o_noi_khac
FROM khach_hang WHERE thanh_pho <> 'Hà Nội';

SELECT COUNT(*) AS chua_khai
FROM khach_hang WHERE thanh_pho IS NULL;
```

```output
o_ha_noi
--------
     152
(1 hàng)

o_noi_khac
----------
       215
(1 hàng)

chua_khai
---------
       33
(1 hàng)
```

33 khách chưa khai thành phố biến mất khỏi cả hai phía. Nếu mình dừng ở hai câu đầu và báo cáo "215 khách ở ngoài Hà Nội", không ai biết con số đó còn thiếu.

Những điều cần nhớ:

- Hỏi ô trống thì viết `IS NULL`, `IS NOT NULL`. Viết `= NULL` không báo lỗi mà lúc nào cũng ra 0 hàng.
- Muốn "khác Hà Nội, kể cả người chưa khai" thì nói thẳng ra: `thanh_pho <> 'Hà Nội' OR thanh_pho IS NULL`.
- Một phép tính có NULL thì cả kết quả thành NULL.

Điểm cuối cùng gây lỗi rất hay. Phí giao hàng chỉ có ở đơn giao tận nơi, đơn uống tại quán để `NULL`. Cộng thẳng vào là mất luôn tổng tiền:

```sql title="COALESCE: thay ô trống bằng một giá trị"
SELECT
    ma_don,
    kenh,
    phi_giao,
    50000 + phi_giao AS cong_thang,
    50000 + COALESCE(phi_giao, 0) AS cong_dung
FROM don_hang
WHERE ma_don BETWEEN 19 AND 23;
```

```output
ma_don | kenh      | phi_giao | cong_thang | cong_dung
-------+-----------+----------+------------+----------
    19 | mang đi   |     NULL |       NULL |     50000
    20 | tại quán  |     NULL |       NULL |     50000
    21 | giao hàng |    20000 |      70000 |     70000
    22 | giao hàng |        0 |      50000 |     50000
    23 | tại quán  |     NULL |       NULL |     50000
(5 hàng)
```

`COALESCE(a, b, ...)` trả về giá trị **đầu tiên không phải NULL** trong danh sách. Ở đây "không có phí" đúng là 0 đồng nên thay bằng 0 là hợp lý.

Còn với cột calo thì sao? `COALESCE(calo, 0)` cũng chạy, nhưng khi đó tiramisu trở thành món 0 calo, và một mô hình học trên dữ liệu này sẽ tin như vậy. Trước khi điền vào ô trống, luôn tự hỏi: trống vì **không có**, hay trống vì **chưa biết**? Bài [Xử lý và khám phá dữ liệu](/lesson/du-lieu-voi-pandas) nói kỹ hơn về các cách điền.

```video
{
  "title": "SQL NULL Là Gì và Cách Xử Lý bằng Coalesce",
  "source": "Vịt làm Data",
  "youtubeId": "LllrDN7p1bU",
  "searchQuery": "Vịt làm Data SQL NULL Là Gì và Cách Xử Lý bằng Coalesce",
  "length": "8:03",
  "lang": "vi",
  "note": "Tám phút chỉ nói về NULL và COALESCE. Nên xem nếu phần vừa rồi còn thấy lạ, vì sau này gặp NULL suốt."
}
```

## Phân loại bằng CASE

`CASE` là câu if/elif/else của SQL. Nó xét lần lượt từng dòng `WHEN`, dòng nào đúng **trước tiên** thì lấy giá trị sau `THEN` của dòng đó rồi dừng.

```sql title="Xếp món vào ba nhóm giá"
SELECT
    ten,
    gia,
    CASE
        WHEN gia < 30000 THEN 'bình dân'
        WHEN gia < 45000 THEN 'vừa phải'
        ELSE 'cao cấp'
    END AS nhom_gia
FROM mon
ORDER BY gia
LIMIT 8;
```

```output
ten              |   gia | nhom_gia
-----------------+-------+---------
Bánh mì que      | 18000 | bình dân
Bánh chuối nướng | 25000 | bình dân
Cà phê đen       | 27000 | bình dân
Croissant bơ     | 30000 | vừa phải
Cà phê sữa đá    | 32000 | vừa phải
Bạc xỉu          | 35000 | vừa phải
Cà phê muối      | 35000 | vừa phải
Trà gừng mật ong | 38000 | vừa phải
(8 hàng)
```

Vì dừng ở dòng đúng đầu tiên nên dòng thứ hai không cần viết `gia >= 30000 AND gia < 45000`: món nào tới được đó thì chắc chắn đã từ 30.000 trở lên. Cũng vì vậy mà đảo hai dòng `WHEN` cho nhau là hỏng. Bỏ `ELSE` thì những hàng không khớp dòng nào sẽ nhận `NULL`.

`CASE` là một biểu thức, tức là nó cho ra một giá trị, nên đặt được ở bất cứ chỗ nào đặt được một cột. Ví dụ trong `ORDER BY`, để xếp theo thứ tự mình muốn thay vì theo bảng chữ cái:

```sql title="Thực đơn: cà phê trước, bánh sau cùng"
SELECT loai, ten
FROM mon
WHERE gia BETWEEN 30000 AND 45000
ORDER BY
    CASE loai
        WHEN 'cà phê' THEN 1
        WHEN 'trà' THEN 2
        WHEN 'đá xay' THEN 3
        ELSE 4
    END,
    gia;
```

```output
loai   | ten
-------+-----------------
cà phê | Cà phê sữa đá
cà phê | Bạc xỉu
cà phê | Cà phê muối
trà    | Trà gừng mật ong
trà    | Trà đào cam sả
trà    | Trà vải
trà    | Trà sen vàng
bánh   | Croissant bơ
bánh   | Tiramisu
(9 hàng)
```

Khi mọi dòng `WHEN` đều so cùng một cột thì viết gọn được như trên: tên cột đứng ngay sau `CASE`.

```video
{
  "title": "SQL CASE WHEN (If Else) - Tự Học SQL cùng Vịt Khóa Cơ Bản Phần 3",
  "source": "Vịt làm Data",
  "youtubeId": "inHTadgmMdY",
  "searchQuery": "Vịt làm Data SQL CASE WHEN If Else Khóa Cơ Bản Phần 3",
  "length": "7:21",
  "lang": "vi",
  "note": "Thêm ví dụ về CASE WHEN. Trước khi xem, thử tự đoán kết quả của hai khối phía trên nếu bỏ dòng ELSE."
}
```

## Ngày tháng

SQLite không có kiểu ngày riêng, người ta cất ngày dưới dạng chữ theo thứ tự năm-tháng-ngày, ví dụ `2025-12-24 08:05`. Thứ tự đó không phải cho đẹp. Đơn vị lớn đứng trước nên **so chữ cũng chính là so thời gian**. Nếu cất kiểu `24/12/2025` thì `02/01/2026` lại đứng trước `24/12/2025`, vì chữ `0` nhỏ hơn chữ `2`.

Giờ đếm số đơn trong hai ngày 24 và 25 tháng 12:

```sql title="BETWEEN làm rơi mất ngày cuối"
SELECT COUNT(*) AS viet_sai
FROM don_hang
WHERE thoi_gian BETWEEN '2025-12-24' AND '2025-12-25';

SELECT COUNT(*) AS viet_dung
FROM don_hang
WHERE thoi_gian >= '2025-12-24'
  AND thoi_gian < '2025-12-26';
```

```output
viet_sai
--------
      16
(1 hàng)

viet_dung
---------
       36
(1 hàng)
```

`'2025-12-25'` không có giờ, nên được hiểu là đúng 0 giờ sáng ngày 25. Mọi đơn trong ngày 25 đều muộn hơn mốc đó và bị loại. Hệ nào có cột vừa ngày vừa giờ cũng dính lỗi này, PostgreSQL và MySQL cũng thế. Hãy tập thói quen viết **từ mốc này, tới trước mốc kia**: `>=` ngày đầu và `<` ngày kế tiếp.

Vài hàm ngày tháng của SQLite:

```sql title="Tách và tính ngày"
SELECT
    ma_don,
    thoi_gian,
    DATE(thoi_gian) AS ngay,
    STRFTIME('%Y-%m', thoi_gian) AS thang,
    STRFTIME('%H', thoi_gian) AS gio,
    DATE(thoi_gian, '+7 days') AS mot_tuan_sau
FROM don_hang
WHERE thoi_gian >= '2025-12-24'
LIMIT 3;
```

```output
ma_don | thoi_gian        | ngay       | thang   | gio | mot_tuan_sau
-------+------------------+------------+---------+-----+-------------
  5792 | 2025-12-24 06:30 | 2025-12-24 | 2025-12 | 06  | 2025-12-31
  5793 | 2025-12-24 06:38 | 2025-12-24 | 2025-12 | 06  | 2025-12-31
  5794 | 2025-12-24 07:35 | 2025-12-24 | 2025-12 | 07  | 2025-12-31
(3 hàng)
```

| Việc cần làm | SQLite | PostgreSQL |
|---|---|---|
| Lấy tháng, dạng 2025-12 | `STRFTIME('%Y-%m', t)` | `TO_CHAR(t, 'YYYY-MM')` |
| Lấy giờ | `STRFTIME('%H', t)` | `EXTRACT(HOUR FROM t)` |
| Cộng 7 ngày | `DATE(t, '+7 days')` | `t + INTERVAL '7 days'` |
| Số ngày giữa hai ngày | `JULIANDAY(b) - JULIANDAY(a)` | `b - a` |

Đây là phần khác nhau nhiều nhất giữa các hệ. Không cần thuộc, chỉ cần biết là có, tới lúc dùng thì tra. Một chi tiết nhỏ: `STRFTIME` trả về **chữ**, nên giờ 8 sáng là `'08'` chứ không phải số 8. Muốn so như số thì đổi kiểu bằng `CAST(... AS INTEGER)`.

```video
{
  "title": "How to Filter with the WHERE clause in SQL",
  "source": "Becoming a Data Scientist",
  "youtubeId": "4Uv0o8IBqw0",
  "searchQuery": "Becoming a Data Scientist How to Filter with the WHERE clause in SQL",
  "length": "11:14",
  "lang": "en",
  "note": "Phần lọc dữ liệu giảng lại bằng tiếng Anh. Dừng hình trước mỗi kết quả và đoán xem sẽ ra bao nhiêu hàng."
}
```

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "and-or",
    "prompt": "Cần các đơn giao hàng hoặc mang đi, mà đã bị hủy. Câu nào đúng?",
    "options": [
      { "text": "`kenh = 'giao hàng' OR kenh = 'mang đi' AND trang_thai = 'đã hủy'`", "explanation": "AND làm trước OR, nên câu này lấy mọi đơn giao hàng, kể cả đơn đã giao xong." },
      { "text": "`kenh IN ('giao hàng', 'mang đi') AND trang_thai = 'đã hủy'`", "explanation": "Đúng. IN gói phần hoặc lại thành một điều kiện nên không sợ nhầm thứ tự với AND.", "correct": true },
      { "text": "`kenh = 'giao hàng' AND kenh = 'mang đi' AND trang_thai = 'đã hủy'`", "explanation": "Một đơn chỉ có một kênh, không thể vừa là giao hàng vừa là mang đi. Câu này luôn ra 0 hàng." },
      { "text": "`kenh = 'giao hàng' OR 'mang đi' AND trang_thai = 'đã hủy'`", "explanation": "Sau OR phải là một điều kiện đầy đủ. Viết như vậy SQLite không báo lỗi mà hiểu thành một thứ khác hẳn." }
    ]
  },
  {
    "id": "null-mat",
    "prompt": "Bảng có 100 khách. `WHERE nam_sinh < 1990` ra 30 hàng, `WHERE nam_sinh >= 1990` ra 50 hàng. 20 khách còn lại ở đâu?",
    "options": [
      { "text": "Họ sinh đúng năm 1990 nên không thuộc phía nào trong hai câu", "explanation": "Dấu >= đã bao gồm năm 1990 rồi." },
      { "text": "SQL chỉ trả về tối đa 80 hàng cho mỗi câu", "explanation": "SQL không tự giới hạn số hàng, chỉ khi bạn viết LIMIT." },
      { "text": "Cột năm sinh của họ là NULL nên cả hai điều kiện đều không đúng", "explanation": "Đúng. So với NULL ra không biết, mà WHERE chỉ giữ hàng có điều kiện đúng. Muốn đếm họ thì viết nam_sinh IS NULL.", "correct": true },
      { "text": "Họ bị trùng tên nên bị gộp lại với người khác", "explanation": "WHERE không gộp hàng. Muốn bỏ hàng trùng phải viết DISTINCT." }
    ]
  },
  {
    "id": "case-thu-tu",
    "prompt": "`CASE WHEN gia < 45000 THEN 'vừa' WHEN gia < 30000 THEN 'rẻ' ELSE 'cao' END`. Món giá 18.000 đồng được xếp vào đâu?",
    "options": [
      { "text": "'rẻ', vì 18.000 gần mốc 30.000 hơn", "explanation": "CASE không so mốc nào gần hơn, nó chỉ xét lần lượt từ trên xuống." },
      { "text": "Báo lỗi vì hai điều kiện chồng lên nhau", "explanation": "Các điều kiện được phép chồng nhau, không có lỗi nào cả. Vì vậy lỗi này rất khó thấy." },
      { "text": "Cả 'vừa' lẫn 'rẻ', thành hai hàng", "explanation": "CASE cho ra đúng một giá trị ở mỗi hàng, không bao giờ nhân hàng lên." },
      { "text": "'vừa', vì dòng WHEN đầu tiên đã đúng rồi", "explanation": "Đúng. Dòng thứ hai không bao giờ có cơ hội chạy. Phải viết mốc nhỏ trước.", "correct": true }
    ]
  },
  {
    "id": "between-ngay",
    "prompt": "Cột `thoi_gian` có cả giờ phút. Muốn lấy trọn tháng 3 năm 2025, cách nào đúng?",
    "options": [
      { "text": "`thoi_gian >= '2025-03-01' AND thoi_gian < '2025-04-01'`", "explanation": "Đúng. Không cần nhớ tháng có bao nhiêu ngày, và không rơi đơn nào của ngày 31.", "correct": true },
      { "text": "`thoi_gian BETWEEN '2025-03-01' AND '2025-03-31'`", "explanation": "Mất gần trọn ngày 31, vì '2025-03-31' được hiểu là đúng 0 giờ." },
      { "text": "`thoi_gian = '2025-03'`", "explanation": "So bằng thì phải khớp từng ký tự, mà không đơn nào có thời gian là đúng chuỗi '2025-03'." },
      { "text": "`thoi_gian BETWEEN '2025-03-01' AND '2025-04-01'`", "explanation": "Gần đúng, nhưng BETWEEN lấy cả đầu cuối nên có thể dính thêm đơn ngay lúc 0 giờ ngày 1 tháng 4." }
    ]
  }
]
```

**Bài tập nhỏ.** Bộ phận chăm sóc khách hàng cần danh sách khách để gọi điện, gồm tên và cột `ghi_chu`: khách chưa khai năm sinh thì ghi `hỏi năm sinh`, chưa khai thành phố thì ghi `hỏi thành phố`, thiếu cả hai thì ghi `hỏi cả hai`. Chỉ lấy những người thiếu ít nhất một thứ, đăng ký từ tháng 12 năm 2025.

````solution title="Lời giải bài tập nhỏ"
```sql title="Ai cần được gọi?"
SELECT
    ten,
    CASE
        WHEN nam_sinh IS NULL AND thanh_pho IS NULL THEN 'hỏi cả hai'
        WHEN nam_sinh IS NULL THEN 'hỏi năm sinh'
        ELSE 'hỏi thành phố'
    END AS ghi_chu
FROM khach_hang
WHERE (nam_sinh IS NULL OR thanh_pho IS NULL)
  AND ngay_dang_ky >= '2025-12-01'
ORDER BY ngay_dang_ky;
```

```output
ten             | ghi_chu
----------------+--------------
Hoàng Minh Bình | hỏi năm sinh
Phạm Thu Hải    | hỏi thành phố
Đỗ Thanh Châu   | hỏi thành phố
(3 hàng)
```

Hai chỗ dễ sai. Trường hợp thiếu cả hai phải đứng đầu `CASE`, nếu không nó rơi vào dòng `hỏi năm sinh`. Và phần `OR` phải nằm trong ngoặc, nếu không `AND` chỉ đi với `thanh_pho IS NULL`.
````
