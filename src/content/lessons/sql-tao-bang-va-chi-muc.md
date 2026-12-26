Năm bài vừa rồi bạn chỉ **đọc** dữ liệu do người khác bày sẵn. Bài này bước sang phía bên kia: tự tạo bảng, thêm, sửa, xóa, và làm cho câu truy vấn chạy nhanh. Người làm ML cần phần này hơn bạn nghĩ. Kết quả dự đoán phải ghi vào một bảng, đặc trưng tính sẵn cũng nằm trong một bảng, và câu lấy dữ liệu huấn luyện chạy ba tiếng hay ba giây thường chỉ khác nhau ở một dòng lệnh.

Cứ xóa sửa thoải mái: mỗi khối trên trang chạy trên một bản sao riêng của dữ liệu.

## Tạo bảng và đặt luật

Quán muốn theo dõi hàng nhập kho. `CREATE TABLE` khai báo tên bảng, tên cột, kiểu dữ liệu, và các **ràng buộc** (constraint) tức là luật mà mọi hàng phải theo:

```sql title="Tạo bảng rồi thêm hai hàng"
CREATE TABLE phieu_nhap (
    ma_phieu INTEGER PRIMARY KEY,
    ten_hang TEXT NOT NULL,
    so_luong INTEGER NOT NULL CHECK (so_luong > 0),
    don_vi TEXT NOT NULL DEFAULT 'kg',
    ma_cua_hang INTEGER NOT NULL
        REFERENCES cua_hang (ma_cua_hang)
);

INSERT INTO phieu_nhap (ten_hang, so_luong, ma_cua_hang)
VALUES
    ('Hạt robusta', 20, 1),
    ('Sữa đặc', 12, 1);

SELECT * FROM phieu_nhap;
```

```output
Đã tạo bảng phieu_nhap.
Đã thêm 2 hàng.

ma_phieu | ten_hang    | so_luong | don_vi | ma_cua_hang
---------+-------------+----------+--------+------------
       1 | Hạt robusta |       20 | kg     |           1
       2 | Sữa đặc     |       12 | kg     |           1
(2 hàng)
```

Mình không đưa `ma_phieu` mà nó vẫn có 1, 2: cột `INTEGER PRIMARY KEY` của SQLite tự đánh số. Cột `don_vi` cũng tự nhận `kg` nhờ `DEFAULT`.

| Luật | Nghĩa là |
|---|---|
| `PRIMARY KEY` | không trùng, dùng để chỉ đích danh một hàng |
| `NOT NULL` | bắt buộc phải có giá trị |
| `UNIQUE` | không được trùng, ví dụ số điện thoại |
| `CHECK (...)` | giá trị phải thỏa điều kiện |
| `DEFAULT` | không ghi thì lấy giá trị này |
| `REFERENCES` | khóa ngoại, phải trỏ tới một hàng có thật ở bảng kia |

Luật được cơ sở dữ liệu canh giữ, nên phần mềm nào ghi vào cũng phải theo. Thử nhập số lượng âm:

```sql title="Nhập âm 5 kg" tiep loi
INSERT INTO phieu_nhap (ten_hang, so_luong, ma_cua_hang)
VALUES ('Đường', -5, 1);
```

```output
Lỗi ở dòng 1: CHECK constraint failed: so_luong > 0
```

Và nhập cho một quán không tồn tại:

```sql title="Quán số 99 là quán nào?" tiep loi
INSERT INTO phieu_nhap (ten_hang, so_luong, ma_cua_hang)
VALUES ('Đường', 5, 99);
```

```output
Lỗi ở dòng 1: FOREIGN KEY constraint failed
```

Bị từ chối ngay lúc nhập thì còn sửa được. Dữ liệu rác lọt vào rồi, ba tháng sau mô hình học theo nó, thì tìm ra nguyên nhân mất cả tuần.

**Riêng SQLite: kiểu dữ liệu chỉ là lời khuyên.** Ghi chữ vào cột `INTEGER`, SQLite vẫn nhận. Hầu hết hệ khác thì từ chối. Muốn nó chặt chẽ như vậy, thêm chữ `STRICT` sau dấu ngoặc cuối:

```sql title="Có STRICT thì chữ không lọt vào cột số" loi
CREATE TABLE phieu_chat (
    ten_hang TEXT NOT NULL,
    so_luong INTEGER NOT NULL
) STRICT;

INSERT INTO phieu_chat VALUES ('Hạt robusta', 'hai chục');
```

```output
Đã tạo bảng phieu_chat.

Lỗi ở dòng 6: cannot store TEXT value in INTEGER column phieu_chat.so_luong
```

Xóa chữ `STRICT` rồi chạy lại: máy báo đã thêm 1 hàng, và "hai chục" nằm trong cột số mà không ai kêu ca gì.

## Thiết kế bảng cho gọn

Đây là bảng của một người mới, ghi đơn hàng theo kiểu Excel:

| ma_don | khach | sdt | thanh_pho | mon_1 | mon_2 | mon_3 |
|---|---|---|---|---|---|---|
| 1 | Hà | 0901 | Hà Nội | Bạc xỉu | Trà vải | |
| 2 | Hà | 0901 | Hà Nội | Bạc xỉu | | |
| 3 | Nam | 0902 | Đà Nẵng | Tiramisu | Bạc xỉu | Trà vải |

Trông gọn, nhưng thử dùng xem:

- Đơn có bốn món thì ghi vào đâu? Lại thêm cột `mon_4`?
- Đếm bạc xỉu đã bán thì phải tìm ở cả ba cột.
- Hà chuyển vào TP.HCM thì sửa mọi đơn cũ của Hà, sót một đơn là dữ liệu tự mâu thuẫn.
- Xóa đơn số 3 thì mất luôn thông tin của Nam.

**Chuẩn hóa** (normalization) là tách bảng để mấy chuyện đó không xảy ra. Sách chia thành nhiều mức, gọi là 1NF, 2NF, 3NF, nhưng khi làm chỉ cần tự hỏi ba câu:

1. **Mỗi ô có đúng một giá trị, và không có cột đánh số không?** Có `mon_1`, `mon_2` thì tách ra thành bảng `chi_tiet_don`, mỗi món một hàng. (Đó là 1NF.)
2. **Cột này nói về thứ mà bảng đang kể không?** Bảng kể về đơn hàng, còn `sdt` với `thanh_pho` nói về khách, nên chuyển sang bảng `khach_hang`. (2NF và 3NF.)
3. **Nếu chuyện này thay đổi, phải sửa mấy chỗ?** Nhiều hơn một là chưa ổn.

Tách xong thì ra đúng sáu bảng mà bạn đã dùng mấy bài nay.

Nhưng có một chỗ trông như lặp lại mà thật ra là cố ý: `don_gia` trong `chi_tiet_don`, trong khi `mon` đã có `gia`. Giá món là giá **hôm nay**, còn đơn giá là giá **lúc bán**. Quán tăng giá từ tháng 7, nếu lúc nào cũng tra sang bảng `mon` thì doanh thu của tháng 1 tự nhiên tăng theo:

```sql title="Doanh thu tháng 1, tính bằng giá nào?"
SELECT
    SUM(c.so_luong * c.don_gia) AS gia_luc_ban,
    SUM(c.so_luong * m.gia) AS gia_hom_nay
FROM don_hang AS d
JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
JOIN mon AS m ON m.ma_mon = c.ma_mon
WHERE d.thoi_gian < '2025-02-01';
```

```output
gia_luc_ban | gia_hom_nay
------------+------------
   32477000 |    34137000
(1 hàng)
```

Nhớ lấy ví dụ này. Hỏi "giá trị đó **vào thời điểm ấy** là bao nhiêu" chính là câu hỏi sống còn khi dựng dữ liệu huấn luyện, sẽ gặp lại ở bài sau.

```video
{
  "title": "Học SQL 08. Phân biệt Khóa Chính và Khóa Ngoại, Ràng buộc toàn vẹn Dữ liệu",
  "source": "TITV",
  "youtubeId": "nPEHQz3EDt4",
  "searchQuery": "TITV Học SQL 08 Phân biệt Khóa Chính và Khóa Ngoại",
  "length": "44:34",
  "lang": "vi",
  "note": "Video dài, đi kỹ về hai loại khóa và các ràng buộc. Xem khi bạn sắp tự thiết kế bảng cho dự án của mình."
}
```

```video
{
  "title": "CSDL PTIT | 3 DẠNG CHUẨN HÓA 1NF, 2NF, 3NF",
  "source": "Cô gái IT",
  "youtubeId": "TKYd6gKF2Cc",
  "searchQuery": "Cô gái IT CSDL PTIT 3 DẠNG CHUẨN HÓA 1NF 2NF 3NF",
  "length": "7:44",
  "lang": "vi",
  "note": "Ba dạng chuẩn theo đúng kiểu dạy ở đại học. Xem nếu bạn cần các định nghĩa chính thức để đi thi."
}
```

## Sửa và xóa mà không hối hận

`UPDATE` sửa các hàng thỏa điều kiện, `DELETE` xóa chúng:

```sql title="Tăng giá các món trà thêm 2.000 đồng"
UPDATE mon
SET gia = gia + 2000
WHERE loai = 'trà';

SELECT ten, gia FROM mon WHERE loai = 'trà';
```

```output
Đã sửa 5 hàng.

ten              |   gia
-----------------+------
Trà đào cam sả   | 47000
Trà vải          | 47000
Trà sen vàng     | 47000
Trà gừng mật ong | 40000
Trà ô long sữa   | 50000
(5 hàng)
```

Quên dòng `WHERE` thì sao? Không có câu hỏi "bạn có chắc không", không có nút hoàn tác. Cả thực đơn đổi giá, hoặc cả bảng bay sạch. Chuyện này xảy ra với người thật ở công ty thật, nên hãy tập ba thói quen:

1. **Viết `SELECT` trước.** Chạy `SELECT * FROM mon WHERE loai = 'trà'`, nhìn đúng các hàng cần sửa rồi mới đổi dòng đầu thành `UPDATE` hoặc `DELETE`.
2. **Đọc số hàng bị ảnh hưởng.** Định sửa 5 hàng mà máy báo 5.000 thì dừng lại ngay.
3. **Bọc trong transaction**, để còn đường lùi. Phần dưới nói tiếp.

Còn một lệnh nữa rất hay dùng khi ghi kết quả của mô hình. Mỗi đêm bạn chạy lại và ghi điểm cho từng khách. Hôm nay khách này đã có điểm thì **ghi đè**, chưa có thì **thêm mới**. Việc đó gọi là **upsert**:

```sql title="Chạy lại bao nhiêu lần cũng chỉ một hàng mỗi khách"
CREATE TABLE diem_roi_bo (
    ma_khach INTEGER PRIMARY KEY REFERENCES khach_hang,
    diem REAL NOT NULL,
    ngay_tinh TEXT NOT NULL
);

INSERT INTO diem_roi_bo VALUES
    (2, 0.31, '2025-12-30'), (3, 0.72, '2025-12-30');

INSERT INTO diem_roi_bo VALUES
    (3, 0.55, '2025-12-31'), (4, 0.12, '2025-12-31')
ON CONFLICT (ma_khach) DO UPDATE
SET diem = excluded.diem, ngay_tinh = excluded.ngay_tinh;

SELECT * FROM diem_roi_bo;
```

```output
Đã tạo bảng diem_roi_bo.
Đã thêm 2 hàng.
Đã thêm 2 hàng.

ma_khach | diem | ngay_tinh
---------+------+-----------
       2 | 0.31 | 2025-12-30
       3 | 0.55 | 2025-12-31
       4 | 0.12 | 2025-12-31
(3 hàng)
```

`excluded` là hàng mới vừa bị từ chối vì trùng khóa. Khách 3 được cập nhật, khách 4 được thêm, khách 2 giữ nguyên. Việc chạy hai lần mà kết quả vẫn như chạy một lần có tên là **idempotent**, và nó cứu bạn mỗi khi công việc ban đêm bị lỗi giữa chừng phải chạy lại.

## Transaction: được cả, hoặc không gì cả

An chuyển cho Bình 30 điểm thưởng. Việc này gồm hai câu lệnh: trừ của An, cộng cho Bình. Nếu máy tắt đúng lúc giữa hai câu thì 30 điểm bốc hơi. **Transaction** gói nhiều câu lệnh lại thành một khối: hoặc cả khối thành công, hoặc coi như chưa có gì xảy ra.

```sql title="Chuyển điểm"
CREATE TABLE vi_diem (
    ten TEXT PRIMARY KEY,
    diem INTEGER NOT NULL CHECK (diem >= 0)
);
INSERT INTO vi_diem VALUES ('An', 100), ('Bình', 50);

BEGIN;
UPDATE vi_diem SET diem = diem - 30 WHERE ten = 'An';
UPDATE vi_diem SET diem = diem + 30 WHERE ten = 'Bình';
COMMIT;

SELECT * FROM vi_diem;
```

```output
Đã tạo bảng vi_diem.
Đã thêm 2 hàng.
Đã mở transaction.
Đã sửa 1 hàng.
Đã sửa 1 hàng.
Đã lưu transaction.

ten  | diem
-----+-----
An   |   70
Bình |   80
(2 hàng)
```

`BEGIN` mở khối, `COMMIT` chốt lại. Trước khi `COMMIT`, bạn đổi ý được bằng `ROLLBACK`:

```sql title="Lỡ tay xóa, rồi quay lại" tiep
BEGIN;
DELETE FROM vi_diem;
SELECT COUNT(*) AS con_lai FROM vi_diem;
ROLLBACK;

SELECT * FROM vi_diem;
```

```output
Đã mở transaction.
Đã xóa 2 hàng.

con_lai
-------
      0
(1 hàng)

Đã hủy transaction, dữ liệu trở lại như lúc BEGIN.

ten  | diem
-----+-----
An   |   70
Bình |   80
(2 hàng)
```

Bốn lời hứa của transaction hay được gọi tắt là **ACID**:

- **Atomicity** (trọn gói): được cả hoặc không gì cả.
- **Consistency** (đúng luật): sau transaction, mọi ràng buộc vẫn được giữ. Trừ quá tay thành số âm thì lệnh bị từ chối, và bạn hủy cả khối.
- **Isolation** (không giẫm chân): hai người cùng sửa thì không ai thấy phần dang dở của ai.
- **Durability** (đã ghi là còn): báo thành công rồi thì mất điện cũng không mất.

```video
{
  "title": "ACID database - câu chuyện quán phở Quận 3 (không phải bank transfer)",
  "source": "VDEV",
  "youtubeId": "HoodACw2Fv8",
  "searchQuery": "VDEV ACID database câu chuyện quán phở Quận 3",
  "length": "22:13",
  "lang": "vi",
  "note": "ACID kể qua chuyện một quán phở. Xem xong, thử tự kể lại bốn chữ đó bằng chuyện quán cà phê."
}
```

```video
{
  "title": "ACID Properties in Databases With Examples",
  "source": "ByteByteGo",
  "youtubeId": "GAe5oB742dw",
  "searchQuery": "ByteByteGo ACID Properties in Databases With Examples",
  "length": "4:57",
  "lang": "en",
  "note": "Bản tiếng Anh ngắn gọn trong năm phút, hợp để ôn trước phỏng vấn."
}
```

## Chỉ mục: mục lục của bảng

Tìm một từ trong cuốn sách 600 trang không có mục lục thì phải lật từng trang. Có mục lục xếp theo bảng chữ cái thì mở vài lần là tới. **Chỉ mục** (index) đúng là như vậy: một danh sách phụ, đã xếp thứ tự, ghi giá trị nào nằm ở hàng nào.

![Bên trái: không có chỉ mục, máy đọc cả 5.946 hàng để tìm khách số 2. Bên phải: chỉ mục xếp thành cây, đi từ gốc xuống ba bước là tới đúng các hàng cần tìm.](/images/sql-chi-muc.svg)

Muốn biết máy định tìm bằng cách nào, đặt `EXPLAIN QUERY PLAN` lên trước câu truy vấn. Nó không chạy câu đó mà chỉ kể kế hoạch. Bạn chỉ cần nhìn cột `detail`:

```sql title="Trước khi có chỉ mục"
EXPLAIN QUERY PLAN
SELECT * FROM don_hang WHERE ma_khach = 2;
```

```output
id | parent | notused | detail
---+--------+---------+--------------
 2 |      0 |     216 | SCAN don_hang
(1 hàng)
```

`SCAN` là đọc cả bảng, từ hàng đầu tới hàng cuối. Giờ tạo chỉ mục rồi hỏi lại:

```sql title="Sau khi có chỉ mục"
CREATE INDEX don_theo_khach ON don_hang (ma_khach);

EXPLAIN QUERY PLAN
SELECT * FROM don_hang WHERE ma_khach = 2;
```

```output
Đã tạo chỉ mục don_theo_khach.

id | parent | notused | detail
---+--------+---------+--------------------------------------------------------
 3 |      0 |      61 | SEARCH don_hang USING INDEX don_theo_khach (ma_khach=?)
(1 hàng)
```

`SEARCH ... USING INDEX` là nhảy thẳng tới chỗ cần. Ý tưởng giống [tìm kiếm nhị phân](/lesson/tu-duy-thuat-toan): dữ liệu đã xếp thứ tự thì mỗi bước bỏ được phần lớn những gì còn lại. Mình đo thử trên một bảng có số hàng tăng dần, mỗi khách khoảng 10 hàng:

| Số hàng | Đọc cả bảng | Dùng chỉ mục |
|---|---|---|
| 10.000 | 0,3 mili giây | 0,002 mili giây |
| 1.000.000 | 28 mili giây | 0,003 mili giây |
| 5.000.000 | 122 mili giây | 0,003 mili giây |

Máy của bạn sẽ ra số khác, nhưng hình dạng thì vậy: đọc cả bảng tăng đều theo dữ liệu, dùng chỉ mục thì gần như đứng yên. Khóa chính luôn có sẵn chỉ mục, còn **khóa ngoại thì không**: ở SQLite hay PostgreSQL bạn phải tự tạo. Đây là nguyên nhân rất hay gặp khiến câu `JOIN` chậm.

### Có chỉ mục mà vẫn chậm

Bọc cột vào trong một hàm là chỉ mục hết tác dụng. Mục lục xếp theo `thoi_gian`, chứ đâu có xếp theo `DATE(thoi_gian)`:

```sql title="Hai cách hỏi cùng một ngày"
CREATE INDEX don_theo_gio ON don_hang (thoi_gian);

EXPLAIN QUERY PLAN
SELECT * FROM don_hang
WHERE DATE(thoi_gian) = '2025-12-24';

EXPLAIN QUERY PLAN
SELECT * FROM don_hang
WHERE thoi_gian >= '2025-12-24' AND thoi_gian < '2025-12-25';
```

```output
Đã tạo chỉ mục don_theo_gio.

id | parent | notused | detail
---+--------+---------+--------------
 2 |      0 |     216 | SCAN don_hang
(1 hàng)

id | parent | notused | detail
---+--------+---------+-----------------------------------------------------------------------
 3 |      0 |     164 | SEARCH don_hang USING INDEX don_theo_gio (thoi_gian>? AND thoi_gian<?)
(1 hàng)
```

Câu trên đọc cả bảng, câu dưới dùng được chỉ mục, dù kết quả như nhau. Vài trường hợp khác:

- `LIKE '%đá'` bắt đầu bằng `%` thì mục lục vô dụng, giống như tìm trong từ điển mọi từ **kết thúc** bằng "đá".
- Chỉ mục trên hai cột `(ma_khach, thoi_gian)` giống danh bạ xếp theo họ rồi tới tên: tìm theo họ thì nhanh, chỉ biết tên thì phải lật cả cuốn. Cột nào hay dùng để so bằng thì đặt trước.
- Cột chỉ có hai, ba giá trị, ví dụ `trang_thai`, thì chỉ mục ít ích, vì tìm xong vẫn phải đọc nửa bảng.

Vậy sao không đánh chỉ mục mọi cột? Vì mỗi lần thêm hay sửa một hàng, mọi chỉ mục đều phải cập nhật theo, và chúng chiếm chỗ. Chỉ tạo khi có câu truy vấn thật đang chậm, và dùng `EXPLAIN` để chắc rằng nó được dùng.

```video
{
  "title": "12 phút hiểu tất cả về INDEX trong Database",
  "source": "sydexa",
  "youtubeId": "CcfEjMISKoQ",
  "searchQuery": "sydexa 12 phút hiểu tất cả về INDEX trong Database",
  "length": "12:42",
  "lang": "vi",
  "note": "Xem để hiểu sâu hơn về chỉ mục. Trước khi xem, tự trả lời: vì sao có chỉ mục thì đọc nhanh mà ghi chậm đi?"
}
```

```video
{
  "title": "Database Indexing for Dumb Developers",
  "source": "Laiture",
  "youtubeId": "lYh6LrSIDvY",
  "searchQuery": "Laiture Database Indexing for Dumb Developers",
  "length": "15:59",
  "lang": "en",
  "note": "Chỉ mục giải thích cho người mới bằng tiếng Anh. Bật phụ đề và dừng lại ở mỗi hình vẽ."
}
```

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "chuan-hoa",
    "prompt": "Bảng `don_hang` có thêm cột `ten_quan` chép từ bảng `cua_hang`. Rủi ro lớn nhất là gì?",
    "options": [
      { "text": "Quán đổi tên thì đơn cũ và đơn mới ghi hai tên khác nhau", "explanation": "Đúng. Một chuyện ghi ở nhiều nơi thì sớm muộn các nơi cũng lệch nhau. Chỉ giữ ma_cua_hang rồi JOIN khi cần tên.", "correct": true },
      { "text": "Cơ sở dữ liệu từ chối vì hai bảng có cột giống nhau", "explanation": "Hai bảng được phép có cột cùng tên và cùng nội dung, không hệ nào cấm." },
      { "text": "Không JOIN được hai bảng nữa vì bị trùng tên cột", "explanation": "Vẫn JOIN được, chỉ cần viết rõ tên bảng ở phía trước cột." },
      { "text": "Không rủi ro gì, vì tên quán không bao giờ thay đổi", "explanation": "Quán đổi tên, tách quán, sửa lỗi chính tả là chuyện thường. Thiết kế không nên dựa vào điều đó." }
    ]
  },
  {
    "id": "update-where",
    "prompt": "Trước khi chạy một câu `DELETE` trên dữ liệu thật, việc nào nên làm **đầu tiên**?",
    "options": [
      { "text": "Tạo chỉ mục cho cột trong WHERE để xóa nhanh hơn", "explanation": "Xóa nhanh không giúp gì nếu xóa nhầm. Tốc độ là chuyện sau." },
      { "text": "Thêm LIMIT 1 để mỗi lần chỉ xóa một hàng", "explanation": "Nhiều hệ không cho LIMIT trong DELETE, và nếu điều kiện sai thì hàng bị xóa vẫn là hàng sai." },
      { "text": "Chạy SELECT với đúng điều kiện đó và nhìn các hàng", "explanation": "Đúng. Cùng một WHERE, bạn thấy tận mắt những hàng sắp biến mất và đếm được có bao nhiêu.", "correct": true },
      { "text": "Đổi DELETE thành DROP TABLE rồi tạo lại bảng", "explanation": "DROP TABLE xóa cả bảng lẫn cấu trúc, nguy hiểm hơn nhiều." }
    ]
  },
  {
    "id": "index-ham",
    "prompt": "Bảng khách có chỉ mục trên `ngay_dang_ky`. Câu nào **không** dùng được chỉ mục đó?",
    "options": [
      { "text": "`WHERE ngay_dang_ky = '2025-03-08'`", "explanation": "So bằng trực tiếp với cột thì dùng được chỉ mục." },
      { "text": "`WHERE STRFTIME('%Y', ngay_dang_ky) = '2025'`", "explanation": "Đúng. Cột bị bọc trong hàm nên thứ tự của mục lục không còn dùng được. Viết lại thành khoảng từ '2025-01-01' tới trước '2026-01-01'.", "correct": true },
      { "text": "`WHERE ngay_dang_ky >= '2025-12-01'`", "explanation": "Khoảng giá trị cũng dùng được, vì mục lục đã xếp theo thứ tự." },
      { "text": "`ORDER BY ngay_dang_ky LIMIT 10`", "explanation": "Dùng được, và rất nhanh: mục lục đã xếp sẵn nên chỉ việc lấy 10 dòng đầu." }
    ]
  },
  {
    "id": "transaction",
    "prompt": "Trong một transaction có ba câu `UPDATE`. Câu thứ ba vi phạm ràng buộc `CHECK` và chương trình gọi `ROLLBACK`. Hai câu đầu ra sao?",
    "options": [
      { "text": "Vẫn được giữ, vì chúng đã chạy thành công", "explanation": "Chưa COMMIT thì chưa có gì là chính thức. Đó là chữ A trong ACID." },
      { "text": "Được giữ lại câu đầu tiên, câu thứ hai bị hủy", "explanation": "Transaction không chia đôi được, hoặc cả khối hoặc không gì cả." },
      { "text": "Được giữ tạm, và chờ người quản trị quyết định", "explanation": "Không có trạng thái chờ duyệt nào. ROLLBACK là hủy ngay." },
      { "text": "Bị hủy hết, dữ liệu trở lại như lúc BEGIN", "explanation": "Đúng. Nhờ vậy không bao giờ có cảnh trừ tiền người này mà chưa cộng cho người kia.", "correct": true }
    ]
  }
]
```

**Bài tập nhỏ.** Tạo bảng `khuyen_mai` gồm mã khuyến mãi (khóa chính, là chữ như `'TET26'`), phần trăm giảm từ 1 tới 50, ngày bắt đầu và ngày kết thúc. Đặt luật để ngày kết thúc không được trước ngày bắt đầu. Thêm một khuyến mãi hợp lệ rồi xem bảng.

````solution title="Lời giải bài tập nhỏ"
```sql title="Bảng khuyến mãi"
CREATE TABLE khuyen_mai (
    ma TEXT PRIMARY KEY,
    phan_tram INTEGER NOT NULL
        CHECK (phan_tram BETWEEN 1 AND 50),
    tu_ngay TEXT NOT NULL,
    den_ngay TEXT NOT NULL,
    CHECK (den_ngay >= tu_ngay)
) STRICT;

INSERT INTO khuyen_mai
VALUES ('TET26', 20, '2026-02-10', '2026-02-20');

SELECT * FROM khuyen_mai;
```

```output
Đã tạo bảng khuyen_mai.
Đã thêm 1 hàng.

ma    | phan_tram | tu_ngay    | den_ngay
------+-----------+------------+-----------
TET26 |        20 | 2026-02-10 | 2026-02-20
(1 hàng)
```

Luật nhìn vào một cột thì viết ngay sau cột đó. Luật so hai cột với nhau thì viết thành một dòng riêng ở cuối. So ngày bằng `>=` được là nhờ ngày viết theo dạng năm-tháng-ngày.

Giờ tự phá thử: thêm một khuyến mãi giảm 80%, một khuyến mãi kết thúc trước khi bắt đầu, và xem câu nào bị từ chối.
````
