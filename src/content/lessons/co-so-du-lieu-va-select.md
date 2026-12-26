## Dữ liệu thật nằm ở đâu?

Các bài trước đều bắt đầu bằng một file CSV có sẵn. Đi làm thì không ai đưa bạn file đó. Bạn ngồi vào bàn ngày đầu tiên, sếp bảo: "Thử đoán xem khách nào sắp bỏ quán mình đi". Bạn hỏi dữ liệu ở đâu, và câu trả lời gần như luôn là: "Trong database ấy, em tự lấy nhé".

Để hiểu database là gì, thử tưởng tượng bạn mở một quán cà phê.

- **Tháng đầu**, bạn ghi đơn vào sổ. Một ngày hai chục đơn, lật lại là thấy.
- **Tháng thứ ba**, bạn chuyển sang Excel. Có tổng tiền, có lọc, quá ổn.
- **Năm thứ hai**, bạn có năm quán. Năm người cùng mở một file, người này lưu đè lên người kia. Có người gõ "Cà phê sữa đá", có người gõ "cf sữa đá", nên cộng doanh thu theo món ra sai. File nặng tới mức mở mất hai phút, và một hôm máy tắt đột ngột lúc đang lưu thì mất luôn cả buổi sáng.

**Cơ sở dữ liệu** (database) sinh ra để lo mấy chuyện đó. Nó là nơi cất dữ liệu có tổ chức, nhiều người đọc và ghi cùng lúc được, từ chối dữ liệu sai kiểu, tìm một dòng giữa hàng trăm triệu dòng trong chớp mắt, và mất điện giữa chừng thì dữ liệu vẫn nguyên.

Phần mềm trông coi cơ sở dữ liệu gọi là **hệ quản trị cơ sở dữ liệu**. Bạn sẽ gặp các tên như PostgreSQL, MySQL, SQL Server, Oracle, SQLite. Chúng khác nhau ở nhiều chi tiết, nhưng đều nói chung một thứ tiếng: **SQL** (đọc từng chữ ét-kiu-eo, hoặc đọc là "xi-kồ" đều được).

| | File Excel, CSV | Cơ sở dữ liệu |
|---|---|---|
| Số hàng dùng thoải mái | vài trăm nghìn | hàng trăm triệu |
| Nhiều người sửa cùng lúc | dễ đè lên nhau | được |
| Gõ chữ vào cột số tiền | vẫn cho | từ chối, nếu bạn đã đặt luật |
| Lấy ra đúng phần cần | mở cả file rồi lọc | hỏi một câu, chỉ nhận phần đó |
| Mất điện giữa chừng | có thể hỏng file | dữ liệu đã lưu vẫn còn |

Với người làm ML, SQL là việc của mỗi ngày chứ không phải kiến thức phụ. Dữ liệu huấn luyện được lấy ra bằng SQL, đặc trưng thường được tính bằng SQL, kết quả thử nghiệm cũng được đếm bằng SQL. Trong [khảo sát năm 2025 của Stack Overflow](https://survey.stackoverflow.co/2025/technology/), hơn một nửa số người trả lời (58,6%) có dùng SQL. Phỏng vấn vị trí dữ liệu hay ML cũng hầu như luôn có một vòng viết SQL.

```video
{
  "title": "Tự học Database và SQL Cơ Bản siêu nhanh trong 10 phút",
  "source": "Phạm Huy Hoàng",
  "youtubeId": "GDVNkenmIHU",
  "searchQuery": "Phạm Huy Hoàng Tự học Database và SQL Cơ Bản siêu nhanh trong 10 phút",
  "length": "12:37",
  "lang": "vi",
  "note": "Nghe qua một lượt để biết database và SQL dùng vào việc gì. Chưa hiểu hết câu lệnh cũng không sao, các phần dưới đi lại từng bước."
}
```

## Một bảng có gì?

Cơ sở dữ liệu chứa nhiều **bảng** (table). Mỗi bảng nói về một loại thứ: bảng món, bảng khách, bảng đơn hàng. Trông y như một trang tính, nhưng có luật chặt hơn:

- **Hàng** (row): một thứ cụ thể. Trong bảng món, mỗi hàng là một món.
- **Cột** (column): một thông tin về thứ đó, ví dụ tên hay giá. Cột nào cũng có tên và **kiểu dữ liệu**: `INTEGER` là số nguyên, `REAL` là số thực, `TEXT` là chữ.
- **Khóa chính** (primary key): cột dùng để chỉ đích danh một hàng, không hàng nào trùng hàng nào.

Vì sao cần khóa chính, sao không gọi bằng tên? Vì trong dữ liệu bên dưới có hai khách cùng tên là Nguyễn Gia Trang, một người ở Hà Nội, một người ở Hải Phòng. Cộng điểm thưởng theo tên thì người này nhận điểm của người kia. Mỗi người có một `ma_khach` riêng thì hết nhầm, giống như số căn cước vậy.

Cả nhóm bài SQL dùng chung một cơ sở dữ liệu: chuỗi quán cà phê với sáu quán, 400 khách thành viên và gần 6.000 đơn hàng trong năm 2025. Dữ liệu này là **mô phỏng**, do máy sinh ra, không có khách nào là người thật. Bài này chỉ cần hai bảng:

```schema
mon, cua_hang
```

Tên bảng và tên cột viết không dấu, các từ nối nhau bằng gạch dưới. SQL cho viết tên có dấu, nhưng khi đó phải bọc tên trong dấu nháy ở mọi câu lệnh, nên hầu như không ai làm vậy.

## Câu hỏi đầu tiên: SELECT và FROM

Hỏi cơ sở dữ liệu một câu gọi là **truy vấn** (query). Câu ngắn nhất có hai phần: **lấy cột nào** và **từ bảng nào**. Bấm Chạy thử:

```sql title="Xem cả bảng"
SELECT *
FROM cua_hang;
```

```output
ma_cua_hang | ten      | thanh_pho | so_ghe | ngay_khai_truong
------------+----------+-----------+--------+-----------------
          1 | Hiên Nhà | Hà Nội    |     42 | 2022-03-12
          2 | Gốc Đa   | Hà Nội    |     28 | 2023-08-05
          3 | Bến Nước | Đà Nẵng   |     36 | 2023-04-29
          4 | Vườn Sau | TP.HCM    |     60 | 2022-11-18
          5 | Cầu Gỗ   | TP.HCM    |     34 | 2024-06-01
          6 | Đồi Chè  | Đà Lạt    |     50 | 2026-01-10
(6 hàng)
```

Dấu `*` nghĩa là "mọi cột". Đọc thành tiếng: "Lấy mọi cột từ bảng cửa hàng". Kết quả của một câu truy vấn luôn là một bảng, và bảng này chỉ được hiện ra cho bạn xem chứ không lưu lại ở đâu.

Muốn vài cột thì liệt kê tên, ngăn nhau bằng dấu phẩy:

```sql title="Chỉ lấy hai cột"
SELECT ten, gia
FROM mon
LIMIT 5;
```

```output
ten           |   gia
--------------+------
Cà phê đen    | 27000
Cà phê sữa đá | 32000
Bạc xỉu       | 35000
Cà phê muối   | 35000
Cold brew cam | 49000
(5 hàng)
```

`LIMIT 5` là chỉ đưa ra tối đa 5 hàng. Gặp một bảng lạ, hãy tập thói quen gõ `LIMIT` ngay từ câu đầu tiên, vì bạn chưa biết nó có 17 hàng hay 17 triệu hàng.

Vài điều cần biết trước khi gõ nhiều hơn:

- **Chữ hoa hay chữ thường đều được** với từ khóa: `select` và `SELECT` như nhau. Người ta hay viết hoa từ khóa để dễ phân biệt với tên bảng, tên cột.
- **Xuống dòng và thụt lề tùy ý.** Mỗi phần một dòng thì dễ đọc, nên cả khóa viết kiểu đó.
- **Dấu chấm phẩy** kết thúc một câu lệnh. Chỉ có một câu thì bỏ cũng được.
- **Ghi chú** bắt đầu bằng hai dấu gạch `--`, từ đó tới cuối dòng máy bỏ qua.

Có một điểm khác hẳn Python: SQL là ngôn ngữ **khai báo** (declarative). Trong Python bạn viết từng bước: mở vòng lặp, xét từng món, cất vào danh sách. Trong SQL bạn chỉ nói kết quả mình muốn trông ra sao, còn lấy bằng cách nào là việc của cơ sở dữ liệu. Giống gọi món ở quán: bạn nói "một bạc xỉu ít đá", chứ không đứng chỉ từng động tác pha.

```video
{
  "title": "SQL Explained in 100 Seconds",
  "source": "Fireship",
  "youtubeId": "zsjvFFKOm3c",
  "searchQuery": "Fireship SQL Explained in 100 Seconds",
  "length": "2:23",
  "lang": "en",
  "note": "Hơn hai phút, nói rất nhanh. Xem để nghe lại ý chính vừa đọc bằng tiếng Anh, bật phụ đề và giảm tốc độ nếu cần."
}
```

## Tính toán ngay trong SELECT

Sau `SELECT` không chỉ có tên cột mà còn viết được phép tính. Quán muốn in bảng giá cho nhóm gọi hai ly, giảm 10%:

```sql title="Cột tính ra, đặt tên bằng AS"
SELECT
    ten,
    gia,
    gia * 2 AS hai_ly,
    gia * 2 * 0.9 AS sau_khi_giam
FROM mon
LIMIT 4;
```

```output
ten           |   gia | hai_ly | sau_khi_giam
--------------+-------+--------+-------------
Cà phê đen    | 27000 |  54000 |      48600.0
Cà phê sữa đá | 32000 |  64000 |      57600.0
Bạc xỉu       | 35000 |  70000 |      63000.0
Cà phê muối   | 35000 |  70000 |      63000.0
(4 hàng)
```

`AS` đặt tên cho cột mới. Không có nó thì cột sẽ mang cái tên xấu xí `gia * 2 * 0.9`. Phép tính được làm trên **từng hàng một**, và bảng `mon` gốc không hề đổi.

Để ý cột cuối: `64000` thành `57600.0`, có thêm `.0`. Vì `0.9` là số thực nên kết quả cũng thành số thực. Chuyện này dẫn tới một cái bẫy kinh điển. Đổi giá sang đô la với tỉ giá 26.000 đồng:

```sql title="Chia hai số nguyên thì mất phần lẻ"
SELECT
    ten,
    gia / 26000 AS sai,
    gia / 26000.0 AS dung,
    ROUND(gia / 26000.0, 2) AS lam_tron
FROM mon
LIMIT 3;
```

```output
ten           | sai |             dung | lam_tron
--------------+-----+------------------+---------
Cà phê đen    |   1 | 1.03846153846154 |     1.04
Cà phê sữa đá |   1 | 1.23076923076923 |     1.23
Bạc xỉu       |   1 | 1.34615384615385 |     1.35
(3 hàng)
```

Số nguyên chia số nguyên thì SQLite trả về số nguyên, phần lẻ bị cắt bỏ mà không báo gì. PostgreSQL và SQL Server cũng vậy, còn MySQL thì trả về số lẻ. Cách tránh là cho một bên thành số thực: viết `26000.0`, hoặc nhân với `1.0` trước. `ROUND(x, 2)` làm tròn tới hai chữ số.

Muốn thử nhanh một phép tính thì không cần `FROM`: bấm Sửa ở khối trên, xóa hết, gõ `SELECT 7 / 2;` rồi chạy.

Nối chữ thì dùng hai dấu sổ đứng `||`, còn chữ viết thẳng trong câu lệnh phải nằm trong **dấu nháy đơn**:

```sql title="Nối chữ lại với nhau"
SELECT ten || ' (' || loai || ')' AS nhan_tren_ke
FROM mon
LIMIT 3;
```

```output
nhan_tren_ke
----------------------
Cà phê đen (cà phê)
Cà phê sữa đá (cà phê)
Bạc xỉu (cà phê)
(3 hàng)
```

## Xếp thứ tự và bỏ hàng trùng

`ORDER BY` xếp các hàng của kết quả. Mặc định là tăng dần, thêm `DESC` (descending) thì giảm dần. Có thể xếp theo nhiều cột: hàng nào bằng nhau ở cột đầu thì mới so tiếp cột sau.

```sql title="Năm món đắt nhất"
SELECT ten, loai, gia
FROM mon
ORDER BY gia DESC, ten
LIMIT 5;
```

```output
ten             | loai   |   gia
----------------+--------+------
Matcha đá xay   | đá xay | 59000
Sô cô la đá xay | đá xay | 59000
Cold brew cam   | cà phê | 49000
Latte nóng      | cà phê | 49000
Trà ô long sữa  | trà    | 48000
(5 hàng)
```

Matcha và sô cô la cùng giá 59.000, nên chúng được xếp với nhau theo tên.

**Không có `ORDER BY` thì không có thứ tự.** Cơ sở dữ liệu được quyền trả hàng theo thứ tự nào tiện cho nó. Nhìn hai câu này, cùng một bảng, chỉ khác số cột:

```sql title="Cùng một bảng mà ba hàng đầu khác nhau"
SELECT ten FROM mon LIMIT 3;
SELECT ten, gia FROM mon LIMIT 3;
```

```output
ten
----------------
Bánh chuối nướng
Bánh mì que
Bạc xỉu
(3 hàng)

ten           |   gia
--------------+------
Cà phê đen    | 27000
Cà phê sữa đá | 32000
Bạc xỉu       | 35000
(3 hàng)
```

Câu đầu chỉ cần tên món. SQLite đang có sẵn một danh sách tên đã xếp thứ tự, giống mục lục của cuốn sách, nên nó đọc luôn danh sách đó cho nhanh. Câu sau cần thêm giá nên nó phải mở bảng ra đọc từ trên xuống. Bạn không điều khiển được chuyện này. Vậy nên `LIMIT 3` mà không có `ORDER BY` nghĩa là "ba hàng nào cũng được", chứ không phải "ba hàng đầu tiên".

Muốn biết một cột có những giá trị nào thì dùng `DISTINCT`, nó bỏ các hàng giống hệt nhau:

```sql title="Quán bán những loại gì?"
SELECT DISTINCT loai
FROM mon;
```

```output
loai
------
cà phê
trà
đá xay
bánh
(4 hàng)
```

`DISTINCT` xét **cả hàng** của kết quả, không phải riêng cột đứng ngay sau nó. `SELECT DISTINCT loai, gia` giữ lại mọi cặp loại và giá khác nhau, nên một loại vẫn xuất hiện nhiều lần.

### Vì sao "Cold brew" đứng trước "Cà phê"?

Thử xếp thực đơn theo tên, bạn sẽ thấy một chuyện lạ:

```sql title="Xếp tên tiếng Việt"
SELECT ten
FROM mon
ORDER BY ten
LIMIT 8;
```

```output
ten
----------------
Bánh chuối nướng
Bánh mì que
Bạc xỉu
Cold brew cam
Croissant bơ
Cà phê muối
Cà phê sữa đá
Cà phê đen
(8 hàng)
```

"Cold brew cam" và "Croissant bơ" đứng trước mọi món "Cà phê". Máy không biết bảng chữ cái tiếng Việt, nó so **mã số** của từng ký tự, mà chữ `à` có mã lớn hơn cả `o` lẫn `r`. Đây là cách so mặc định của SQLite. Các hệ khác cho chọn **collation**, tức là bộ quy tắc so chữ, và có bộ dành cho tiếng Việt. Cứ nhớ một điều: danh sách tên khách mà bạn thấy xếp lạ thì nguyên nhân thường là chỗ này, không phải dữ liệu hỏng.

## Đọc thông báo lỗi

Ai viết SQL cũng gõ sai, kể cả người làm mười năm. Khác nhau ở chỗ đọc lỗi nhanh hay chậm. Mấy khối dưới đây **cố ý viết sai**, bấm Chạy để xem máy nói gì, rồi bấm Sửa và chữa lại.

```sql title="Gõ nhầm tên cột" loi
SELECT ten, gai
FROM mon;
```

```output
Lỗi ở dòng 1: no such column: gai
```

`no such column` là "không có cột này". Thông báo gốc của SQLite bằng tiếng Anh, và trang này thêm lời giải thích ở dưới. Khi đi làm bạn chỉ có phần tiếng Anh, nên hãy tập đọc nó trước.

```sql title="Thừa một dấu phẩy" loi
SELECT ten, gia,
FROM mon;
```

```output
Lỗi ở dòng 2: near "FROM": syntax error
```

`syntax error` là sai ngữ pháp. SQLite chỉ ra chữ mà nó **đọc tới thì không hiểu nữa**, còn chỗ sai thật thường nằm ngay trước chữ đó. Ở đây là dấu phẩy thừa sau `gia`.

Ngược lại, thiếu dấu phẩy mới nguy hiểm, vì không có lỗi nào hết:

```sql title="Thiếu dấu phẩy: chạy được mà ra sai"
SELECT ten gia
FROM mon
LIMIT 3;
```

```output
gia
----------------
Bánh chuối nướng
Bánh mì que
Bạc xỉu
(3 hàng)
```

Bạn định lấy hai cột mà chỉ nhận một, và cột tên món lại mang tên `gia`. Lý do là chữ `AS` được phép bỏ, nên `ten gia` nghĩa là "lấy cột ten, đặt tên mới là gia". Lần tới, thấy bảng kết quả thiếu một cột thì hãy tìm dấu phẩy.

| SQLite nói | Nghĩa là | Xem lại |
|---|---|---|
| `no such table: ...` | không có bảng này | chính tả, số ít hay số nhiều |
| `no such column: ...` | không có cột này | chính tả, hoặc quên nháy đơn quanh giá trị chữ |
| `near "...": syntax error` | sai ngữ pháp ở gần chữ đó | dấu phẩy, ngoặc, thứ tự các phần |
| `incomplete input` | câu chưa viết hết | thiếu dấu đóng ngoặc |
| `unrecognized token` | có ký tự lạ | thiếu dấu nháy đóng |

```video
{
  "title": "Tổng Quan Về Cơ Sở Dữ Liệu Trong 22 Phút",
  "source": "Học Giải Thuật Cùng HPN",
  "youtubeId": "V7ZU0RKtSoQ",
  "searchQuery": "Học Giải Thuật Cùng HPN Tổng Quan Về Cơ Sở Dữ Liệu Trong 22 Phút",
  "length": "22:05",
  "lang": "vi",
  "note": "Bức tranh rộng hơn về cơ sở dữ liệu. Gặp chỗ nào chưa học thì cứ lướt qua, các bài sau sẽ quay lại."
}
```

```video
{
  "title": "Database Tutorial for Beginners",
  "source": "Lucid Software",
  "youtubeId": "wR0jg0eQsZA",
  "searchQuery": "Lucid Software Database Tutorial for Beginners",
  "length": "5:32",
  "lang": "en",
  "note": "Hơn năm phút nhập môn cơ sở dữ liệu bằng tiếng Anh. Hợp để nghe quen các từ vừa gặp trong bài."
}
```

## Tự tay thử

Bấm **Sửa** ở bất cứ khối nào phía trên rồi viết đè lên, bao nhiêu lần cũng được: mỗi lần chạy là một bản sao mới của dữ liệu, không hỏng gì cả. Ba việc để làm quen tay:

1. Liệt kê tên quán và số ghế, quán nhiều ghế nhất đứng trên.
2. Lấy ba món rẻ nhất trong thực đơn.
3. Tính giá mỗi món nếu tăng thêm 5.000 đồng, đặt tên cột là `gia_moi`.

Bài sau sẽ thêm phần còn thiếu: chỉ lấy những hàng mình cần, ví dụ các món dưới 30.000 đồng, hay khách ở Đà Nẵng chưa khai năm sinh.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "khoa-chinh",
    "prompt": "Bảng khách hàng có cột tên, năm sinh, số điện thoại. Vì sao người ta vẫn thêm cột `ma_khach` làm khóa chính?",
    "options": [
      { "text": "Để cơ sở dữ liệu luôn trả khách ra đúng thứ tự đăng ký", "explanation": "Khóa chính không quyết định thứ tự của kết quả. Muốn có thứ tự thì phải viết ORDER BY." },
      { "text": "Để mỗi khách có một mã riêng, không ai trùng ai", "explanation": "Đúng. Hai người có thể trùng tên, một người có thể đổi số điện thoại. Mã thì chỉ thuộc về một hàng và không cần đổi.", "correct": true },
      { "text": "Vì SQL chỉ cho phép tìm hàng theo cột kiểu số", "explanation": "SQL tìm theo cột kiểu nào cũng được, chữ hay số đều như nhau." },
      { "text": "Vì bảng nào cũng phải có ít nhất bốn cột", "explanation": "Không có quy định nào như vậy, bảng một cột vẫn hợp lệ." }
    ]
  },
  {
    "id": "thieu-phay",
    "prompt": "Bạn chạy `SELECT ten loai FROM mon` và nhận về một cột duy nhất tên là `loai`, bên trong toàn tên món. Chuyện gì đã xảy ra?",
    "options": [
      { "text": "Dữ liệu trong bảng bị nhập lộn cột", "explanation": "Dữ liệu vẫn đúng. Chạy lại với dấu phẩy là thấy ngay hai cột bình thường." },
      { "text": "SQLite tự bỏ cột loai vì nó có nhiều giá trị trùng nhau", "explanation": "SELECT không tự bỏ cột hay bỏ giá trị trùng. Muốn bỏ hàng trùng phải viết DISTINCT." },
      { "text": "Thiếu dấu phẩy nên `loai` bị hiểu là tên mới của cột `ten`", "explanation": "Đúng. Chữ AS được phép bỏ, nên câu này đồng nghĩa với SELECT ten AS loai. Không có lỗi nào được báo ra, đó mới là phần khó chịu.", "correct": true },
      { "text": "Một câu SELECT chỉ lấy được một cột kiểu chữ", "explanation": "Lấy bao nhiêu cột cũng được, miễn là ngăn nhau bằng dấu phẩy." }
    ]
  },
  {
    "id": "limit-khong-order",
    "prompt": "Đồng nghiệp viết `SELECT ten, gia FROM mon LIMIT 3` rồi báo cáo đó là ba món đắt nhất. Nhận xét nào đúng?",
    "options": [
      { "text": "Ba hàng này là ba hàng bất kỳ, muốn món đắt nhất phải có `ORDER BY gia DESC`", "explanation": "Đúng. LIMIT chỉ cắt bớt số hàng. Thiếu ORDER BY thì cơ sở dữ liệu trả hàng nào trước cũng được.", "correct": true },
      { "text": "Đúng rồi, vì LIMIT luôn giữ lại các giá trị lớn nhất của cột cuối", "explanation": "LIMIT không nhìn vào giá trị nào cả, nó chỉ đếm số hàng." },
      { "text": "Phải thêm DISTINCT thì ba món đó mới là ba món đắt nhất", "explanation": "DISTINCT bỏ hàng trùng, không liên quan gì tới đắt hay rẻ." },
      { "text": "Chỉ sai khi bảng có nhiều hơn 1.000 hàng", "explanation": "Kích thước bảng không đổi được ý nghĩa của câu lệnh. Bảng 17 hàng này đã ra sai rồi." }
    ]
  },
  {
    "id": "chia-nguyen",
    "prompt": "Trong SQLite, `SELECT 7 / 2` cho ra bao nhiêu, và muốn ra 3.5 thì làm thế nào?",
    "options": [
      { "text": "Ra 3.5, vì phép chia luôn cho số thực", "explanation": "Đó là cách của Python 3. SQLite và PostgreSQL chia hai số nguyên thì ra số nguyên." },
      { "text": "Ra 4 vì được làm tròn; dùng ROUND để ra 3.5", "explanation": "Phần lẻ bị cắt bỏ chứ không làm tròn. Bọc ROUND ở ngoài cũng vô ích vì lúc đó phần lẻ đã mất rồi." },
      { "text": "Báo lỗi vì 7 không chia hết cho 2", "explanation": "Không có lỗi nào cả, đó là lý do cái bẫy này khó phát hiện." },
      { "text": "Ra 3, viết `7 / 2.0` để ra 3.5", "explanation": "Đúng. Chỉ cần một bên là số thực thì cả phép chia thành số thực.", "correct": true }
    ]
  }
]
```

**Bài tập nhỏ.** Phòng marketing cần nhãn dán cho các món, mỗi nhãn một dòng dạng `Bạc xỉu - 35 nghìn`. Viết một câu lấy ra cột `nhan` như vậy cho năm món rẻ nhất, món rẻ nhất đứng đầu. Nhớ rằng giá đang tính bằng đồng.

````solution title="Lời giải bài tập nhỏ"
```sql title="Nhãn cho năm món rẻ nhất"
SELECT ten || ' - ' || (gia / 1000) || ' nghìn' AS nhan
FROM mon
ORDER BY gia
LIMIT 5;
```

```output
nhan
---------------------------
Bánh mì que - 18 nghìn
Bánh chuối nướng - 25 nghìn
Cà phê đen - 27 nghìn
Croissant bơ - 30 nghìn
Cà phê sữa đá - 32 nghìn
(5 hàng)
```

Hai dấu ngoặc quanh phép chia là bắt buộc. SQLite nối chữ trước rồi mới chia, nên thiếu ngoặc thì nó đem cả đoạn chữ đi chia, và cột `nhan` toàn số 0. Bỏ ngoặc rồi chạy thử cho biết. Mỗi cơ sở dữ liệu xếp thứ tự ưu tiên một kiểu, nên không chắc thì cứ đóng ngoặc.

Chia nguyên ở đây lại đúng ý: `35000 / 1000` ra `35`, còn viết `1000.0` thì nhãn sẽ thành `35.0 nghìn`. Để ý thêm là `ORDER BY` xếp được theo cột `gia` dù cột đó không có mặt trong kết quả.

Nếu quán có món giá 32.500 đồng thì nhãn sẽ ghi 32 nghìn, thiếu mất 500 đồng. Trước khi dùng một mẹo như vậy, nhìn lại dữ liệu xem nó có luôn đúng không.
````
