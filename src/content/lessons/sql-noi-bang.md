Sếp hỏi món nào bán chạy nhất. Bạn đem bảng `chi_tiet_don` ra gom theo `ma_mon` như bài trước, và câu trả lời là "món số 2". Không ai báo cáo với sếp như vậy được. Tên món nằm ở bảng `mon`, số lượng bán nằm ở bảng `chi_tiet_don`, và việc của bài này là ghép hai bên lại.

Nối bảng là chỗ người mới sai nhiều nhất, vì sai mà vẫn chạy, vẫn ra số, chỉ là số đó lớn hơn thật. Đọc chậm phần "Cái bẫy nhân hàng" nhé.

## Vì sao không để hết vào một bảng?

Thử gộp mọi thứ vào một bảng to: mỗi dòng ghi luôn tên khách, thành phố, tên món, giá, tên quán. Khách Hà đặt 80 đơn thì tên Hà được chép 80 lần. Hà đổi số điện thoại, bạn phải sửa cả 80 chỗ, sót một chỗ là có hai số khác nhau mà không biết số nào đúng. Khách mới đăng ký mà chưa mua gì thì không có chỗ để ghi.

Nên người ta tách ra: **mỗi loại thứ một bảng, mỗi chuyện chỉ ghi ở một nơi**. Đơn hàng không chép tên khách mà chỉ ghi mã khách. Cột `ma_khach` trong bảng `don_hang` gọi là **khóa ngoại** (foreign key): nó chứa khóa chính của một bảng khác.

![Sáu bảng của chuỗi quán cà phê. Bảng don_hang ở giữa, trỏ tới khach_hang và cua_hang. Bảng chi_tiet_don trỏ tới don_hang và mon. Bảng danh_gia trỏ tới don_hang.](/images/sql-so-do-bang.svg)

```schema
don_hang, chi_tiet_don, khach_hang, mon, cua_hang, danh_gia
```

Mũi tên đi từ khóa ngoại tới khóa chính. Đọc sơ đồ này theo chiều "một, nhiều": **một** khách có **nhiều** đơn, một đơn có nhiều dòng chi tiết, một món nằm trong nhiều dòng chi tiết. Hãy tập nhìn ra bên "nhiều", vì lát nữa cái bẫy nằm ở đó.

## JOIN: ghép hai hàng có cùng mã

```sql title="Đơn 5807 gồm những món gì?"
SELECT
    m.ten,
    c.so_luong,
    c.don_gia,
    c.so_luong * c.don_gia AS thanh_tien
FROM chi_tiet_don AS c
JOIN mon AS m ON m.ma_mon = c.ma_mon
WHERE c.ma_don = 5807;
```

```output
ten             | so_luong | don_gia | thanh_tien
----------------+----------+---------+-----------
Bạc xỉu         |        1 |   35000 |      35000
Cà phê muối     |        2 |   35000 |      70000
Matcha đá xay   |        3 |   59000 |     177000
Sô cô la đá xay |        2 |   59000 |     118000
(4 hàng)
```

Đọc từ `FROM`: lấy bảng chi tiết, gọi tắt là `c`. Với mỗi hàng của nó, tìm hàng bên bảng món, gọi tắt là `m`, mà **mã món bằng nhau**. Tìm thấy thì dán hai hàng cạnh nhau thành một hàng dài. Sau `ON` là điều kiện để hai hàng được coi là một cặp.

- **Tên tắt** (alias) đặt sau `AS` giúp câu ngắn lại. Đặt theo chữ đầu của bảng cho dễ nhớ, đừng đặt `a`, `b`, `c` theo thứ tự.
- Cột có mặt ở cả hai bảng thì phải viết rõ `c.ma_mon` hay `m.ma_mon`. Quên thì SQLite báo `ambiguous column name`, nghĩa là "tên này mập mờ, không biết lấy ở bảng nào".
- `JOIN` viết đầy đủ là `INNER JOIN`, hai cách như nhau.

Giờ trả lời được câu của sếp. Nối xong thì dùng `GROUP BY` như thường:

```sql title="Năm món mang về nhiều tiền nhất"
SELECT m.ten, SUM(c.so_luong * c.don_gia) AS doanh_thu
FROM chi_tiet_don AS c
JOIN mon AS m ON m.ma_mon = c.ma_mon
GROUP BY m.ma_mon
ORDER BY doanh_thu DESC
LIMIT 5;
```

```output
ten            | doanh_thu
---------------+----------
Cà phê sữa đá  |  54641000
Trà đào cam sả |  54363000
Bạc xỉu        |  41575000
Cà phê muối    |  34650000
Matcha đá xay  |  33368000
(5 hàng)
```

Mình gom theo `m.ma_mon` chứ không theo `m.ten`, vì mã không bao giờ trùng còn tên thì có thể. Với món thì không sao, nhưng với khách hàng mà gom theo tên thì hai người trùng tên thành một người mua gấp đôi.

Nối thêm bảng nữa thì viết thêm một dòng `JOIN`. Doanh thu của từng quán cần ba bảng, vì bảng chi tiết không biết đơn thuộc quán nào, phải đi vòng qua bảng đơn hàng:

```sql title="Doanh thu từng quán, không tính đơn hủy"
SELECT q.ten, SUM(c.so_luong * c.don_gia) AS doanh_thu
FROM cua_hang AS q
JOIN don_hang AS d ON d.ma_cua_hang = q.ma_cua_hang
JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don
WHERE d.trang_thai = 'hoàn thành'
GROUP BY q.ma_cua_hang
ORDER BY doanh_thu DESC;
```

```output
ten      | doanh_thu
---------+----------
Hiên Nhà | 119007000
Vườn Sau | 116457000
Cầu Gỗ   |  73676000
Gốc Đa   |  68804000
Bến Nước |  68183000
(5 hàng)
```

```video
{
  "title": "Giải Thích DỄ HIỂU SQL JOIN / Pandas Merge / Power BI Merge Query - Phần 1",
  "source": "Vịt làm Data",
  "youtubeId": "AY5-EDuOFtQ",
  "searchQuery": "Vịt làm Data Giải Thích DỄ HIỂU SQL JOIN Pandas Merge Phần 1",
  "length": "6:19",
  "lang": "vi",
  "note": "Sáu phút về ý tưởng nối bảng, dùng chung cho SQL lẫn pandas. Xem trước khi sang phần LEFT JOIN."
}
```

## LEFT JOIN: giữ cả hàng không tìm được cặp

`JOIN` bỏ mọi hàng không có cặp. Bảng quán có sáu quán mà kết quả trên chỉ có năm, vì Đồi Chè chưa có đơn nào. Nhiều khi thứ bạn cần lại chính là hàng bị bỏ: quán chưa bán được gì, món không ai mua, khách đăng ký rồi biến mất.

`LEFT JOIN` giữ **mọi hàng của bảng bên trái**, tức là bảng viết trước. Hàng nào không có cặp thì các cột của bảng bên phải được điền `NULL`.

![Bảng đơn hàng có bốn đơn, bảng khách có An, Bình, Chi. INNER JOIN ra ba hàng, bỏ đơn không có mã khách. LEFT JOIN ra bốn hàng, đơn không có mã khách nhận NULL ở cột tên.](/images/sql-cac-kieu-join.svg)

```sql title="Đủ sáu quán, kể cả quán chưa mở"
SELECT
    q.ten,
    COUNT(d.ma_don) AS so_don,
    COUNT(*) AS dem_sai
FROM cua_hang AS q
LEFT JOIN don_hang AS d ON d.ma_cua_hang = q.ma_cua_hang
GROUP BY q.ma_cua_hang
ORDER BY so_don DESC;
```

```output
ten      | so_don | dem_sai
---------+--------+--------
Hiên Nhà |   1589 |    1589
Vườn Sau |   1529 |    1529
Cầu Gỗ   |    986 |     986
Bến Nước |    945 |     945
Gốc Đa   |    897 |     897
Đồi Chè  |      0 |       1
(6 hàng)
```

Nhìn dòng cuối. Đồi Chè vẫn có **một hàng** sau khi nối, chỉ là các cột của đơn hàng đều `NULL`. `COUNT(*)` đếm hàng nên ra 1, sai. `COUNT(d.ma_don)` bỏ qua `NULL` nên ra 0, đúng. Sau `LEFT JOIN`, luôn đếm một cột của bảng bên phải.

### Tìm người chưa từng làm gì

Giữ lại đúng những hàng không có cặp bằng `IS NULL`. Mẹo này gọi là **anti join**, và nó trả lời một loại câu hỏi rất hay gặp:

```sql title="Khách đăng ký rồi mà chưa mua lần nào"
SELECT k.ma_khach, k.ten, k.ngay_dang_ky
FROM khach_hang AS k
LEFT JOIN don_hang AS d ON d.ma_khach = k.ma_khach
WHERE d.ma_don IS NULL
ORDER BY k.ngay_dang_ky
LIMIT 5;
```

```output
ma_khach | ten              | ngay_dang_ky
---------+------------------+-------------
       1 | Dương Gia Nga    | 2022-07-16
      24 | Nguyễn Anh Quỳnh | 2022-12-24
      33 | Hồ Hoài Hải      | 2023-01-20
      39 | Lê Thu Bình      | 2023-02-14
      42 | Nguyễn Gia Trang | 2023-02-20
(5 hàng)
```

### Điều kiện để ở ON hay ở WHERE?

Với `JOIN` thường thì để đâu cũng như nhau. Với `LEFT JOIN` thì khác hẳn. Đếm đơn giao hàng của từng quán, viết hai cách:

```sql title="Để ở WHERE: mất quán Đồi Chè"
SELECT q.ten, COUNT(d.ma_don) AS don_giao
FROM cua_hang AS q
LEFT JOIN don_hang AS d ON d.ma_cua_hang = q.ma_cua_hang
WHERE d.kenh = 'giao hàng'
GROUP BY q.ma_cua_hang;
```

```output
ten      | don_giao
---------+---------
Hiên Nhà |      285
Gốc Đa   |      157
Bến Nước |      143
Vườn Sau |      282
Cầu Gỗ   |      159
(5 hàng)
```

```sql title="Để ở ON: đủ sáu quán"
SELECT q.ten, COUNT(d.ma_don) AS don_giao
FROM cua_hang AS q
LEFT JOIN don_hang AS d
    ON d.ma_cua_hang = q.ma_cua_hang
    AND d.kenh = 'giao hàng'
GROUP BY q.ma_cua_hang;
```

```output
ten      | don_giao
---------+---------
Hiên Nhà |      285
Gốc Đa   |      157
Bến Nước |      143
Vườn Sau |      282
Cầu Gỗ   |      159
Đồi Chè  |        0
(6 hàng)
```

`WHERE` chạy **sau khi nối xong**. Lúc đó hàng của Đồi Chè có `d.kenh` là `NULL`, mà `NULL = 'giao hàng'` không đúng, nên bị bỏ. Công giữ hàng của `LEFT JOIN` coi như đổ sông đổ bể. Còn đặt ở `ON` thì điều kiện chỉ dùng để tìm cặp, tìm không ra vẫn giữ hàng bên trái. Quy tắc: điều kiện về bảng **bên phải** của `LEFT JOIN` thì để ở `ON`.

```video
{
  "title": "SQL LEFT JOIN Nhiều Bảng - Tự Học SQL cùng Vịt Khóa Cơ Bản Phần 6",
  "source": "Vịt làm Data",
  "youtubeId": "k7UI0E-n198",
  "searchQuery": "Vịt làm Data SQL LEFT JOIN Nhiều Bảng",
  "length": "9:30",
  "lang": "vi",
  "note": "Nối liên tiếp nhiều bảng bằng LEFT JOIN. Trong lúc xem, tự hỏi ở mỗi bước số hàng tăng lên hay giữ nguyên."
}
```

## Cái bẫy nhân hàng

Kế toán hỏi tổng phí giao hàng cả năm. Câu này chỉ cần một bảng:

```sql title="Con số đúng"
SELECT SUM(phi_giao) AS tong_phi_giao
FROM don_hang;
```

```output
tong_phi_giao
-------------
     15585000
(1 hàng)
```

Giờ có người muốn thêm doanh thu vào cùng báo cáo, nên nối với bảng chi tiết:

```sql title="Phí giao tự nhiên gần gấp đôi"
SELECT
    SUM(c.so_luong * c.don_gia) AS doanh_thu,
    SUM(d.phi_giao) AS tong_phi_giao
FROM don_hang AS d
JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don;
```

```output
doanh_thu | tong_phi_giao
----------+--------------
471955000 |      28035000
(1 hàng)
```

15,6 triệu thành 28 triệu, không có lỗi nào được báo. Chuyện gì đã xảy ra? Một đơn có ba món thì sau khi nối nó biến thành **ba hàng**, và phí giao của nó bị chép ra ba lần.

![Một đơn hàng có phí giao 20.000 đồng nối với ba dòng chi tiết thành ba hàng, hàng nào cũng ghi 20.000. Cộng lại thành 60.000.](/images/sql-nhan-hang.svg)

Người trong nghề gọi chuyện này là **fan-out**. Nối từ bên "một" sang bên "nhiều" thì hàng bên "một" bị nhân lên. Bản thân việc nhân hàng không sai, sai là ở chỗ đem **cột của bên "một"** ra cộng.

Cách chữa là đưa bên "nhiều" về đúng một hàng cho mỗi đơn **trước**, rồi mới nối:

```sql title="Gom trước, nối sau"
SELECT
    SUM(t.tien_mon) AS doanh_thu,
    SUM(d.phi_giao) AS tong_phi_giao
FROM don_hang AS d
JOIN (
    SELECT ma_don, SUM(so_luong * don_gia) AS tien_mon
    FROM chi_tiet_don
    GROUP BY ma_don
) AS t ON t.ma_don = d.ma_don;
```

```output
doanh_thu | tong_phi_giao
----------+--------------
471955000 |      15585000
(1 hàng)
```

Trong ngoặc là một câu `SELECT` hoàn chỉnh, và kết quả của nó được dùng như một bảng tên `t`. Bài sau sẽ có cách viết dễ đọc hơn.

**Thói quen giữ mạng:** trước và sau mỗi lần nối, đếm số hàng.

```sql title="Đếm trước, đếm sau"
SELECT COUNT(*) AS truoc_khi_noi FROM don_hang;

SELECT COUNT(*) AS sau_khi_noi
FROM don_hang AS d
JOIN chi_tiet_don AS c ON c.ma_don = d.ma_don;
```

```output
truoc_khi_noi
-------------
         5946
(1 hàng)

sau_khi_noi
-----------
      10477
(1 hàng)
```

Từ 5.946 lên 10.477: vậy mỗi hàng bây giờ là một **dòng món**, không còn là một đơn nữa. Biết rõ "một hàng của bảng này nghĩa là gì" thì không bao giờ cộng nhầm.

Hai kiểu nhân hàng nữa hay gặp:

- **Nối bằng cột không phải khóa.** Nối khách với quán theo `thanh_pho`: Hà Nội có hai quán nên mỗi khách Hà Nội thành hai hàng.
- **Quên hẳn `ON`.** Mỗi hàng bên này ghép với mọi hàng bên kia: 5.946 đơn nhân 17 món ra 101.082 hàng. Với hai bảng một triệu hàng, máy sẽ treo. Đôi khi người ta cố ý làm vậy, khi đó hãy viết rõ là `CROSS JOIN`.

```video
{
  "title": "6 SQL Joins you MUST know! (Animated + Practice)",
  "source": "Anton Putra",
  "youtubeId": "Yh4CrPHVBdE",
  "searchQuery": "Anton Putra 6 SQL Joins you MUST know Animated Practice",
  "length": "9:47",
  "lang": "en",
  "note": "Các kiểu join có hình động. Dừng ở mỗi kiểu và đoán trước số hàng của kết quả."
}
```

## Nối một bảng với chính nó

Bảng khách có cột `ma_gioi_thieu`, chứa mã của người đã giới thiệu khách đó. Người giới thiệu cũng là một khách, nằm ngay trong bảng này. Muốn thấy cả hai tên thì nối bảng với chính nó, chỉ cần đặt hai tên tắt khác nhau:

```sql title="Ai giới thiệu được nhiều bạn nhất?"
SELECT g.ten AS nguoi_gioi_thieu, COUNT(*) AS so_ban
FROM khach_hang AS k
JOIN khach_hang AS g ON g.ma_khach = k.ma_gioi_thieu
GROUP BY g.ma_khach
ORDER BY so_ban DESC, g.ten
LIMIT 5;
```

```output
nguoi_gioi_thieu | so_ban
-----------------+-------
Lê Gia Bình      |      3
Lê Khánh Vy      |      3
Nguyễn Hoài Hùng |      3
Vũ Minh Dung     |      3
Dương Minh Hoa   |      2
(5 hàng)
```

Cứ tưởng tượng có hai bản photo của cùng một bảng: bản `k` là người được giới thiệu, bản `g` là người giới thiệu. Cách này còn dùng để so nhân viên với quản lý, hay so một ngày với ngày hôm trước.

## Các kiểu còn lại

| Kiểu nối | Giữ lại | Hay dùng khi |
|---|---|---|
| `INNER JOIN` | hàng có cặp ở cả hai bên | hai bên chắc chắn đều có |
| `LEFT JOIN` | mọi hàng bên trái | bên trái là danh sách gốc, không được mất ai |
| `RIGHT JOIN` | mọi hàng bên phải | hiếm, đổi chỗ hai bảng rồi dùng `LEFT JOIN` cho dễ đọc |
| `FULL JOIN` | mọi hàng của cả hai bên | đối chiếu hai danh sách xem lệch ở đâu |
| `CROSS JOIN` | mọi cách ghép cặp | tạo bảng mọi quán × mọi ngày, để ngày trống cũng có hàng |

`JOIN` dán hai bảng **cạnh nhau**, theo chiều ngang. Muốn xếp hai kết quả **chồng lên nhau** theo chiều dọc thì dùng `UNION ALL`, với điều kiện hai bên cùng số cột. Bớt chữ `ALL` thì các hàng trùng nhau được gộp lại. Cùng họ còn có `EXCEPT` (có ở bên này mà không có ở bên kia) và `INTERSECT` (có ở cả hai):

```sql title="Thành phố có quán mà chưa có khách nào"
SELECT thanh_pho FROM cua_hang
EXCEPT
SELECT thanh_pho FROM khach_hang;
```

```output
thanh_pho
---------
Đà Lạt
(1 hàng)
```

Nếu đã học pandas thì bạn gặp người quen: `df.merge(..., how="left")` chính là `LEFT JOIN`, và cái bẫy nhân hàng cũng y hệt. Pandas có sẵn đồ bảo hộ là `validate="many_to_one"`, báo lỗi ngay khi bên phải có mã trùng. SQL thì không, nên bạn phải tự đếm.

```video
{
  "title": "Tất Tần Tật Về JOIN Trong SQL",
  "source": "Học Giải Thuật Cùng HPN",
  "youtubeId": "sXiCay707Ak",
  "searchQuery": "Học Giải Thuật Cùng HPN Tất Tần Tật Về JOIN Trong SQL",
  "length": "11:29",
  "lang": "vi",
  "note": "Ôn lại mọi kiểu join trong một video. Xem sau khi đã tự chạy hết các khối phía trên."
}
```

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "fan-out",
    "prompt": "Bảng `don_hang` có cột `giam_gia` ghi số tiền giảm của cả đơn. Bạn nối nó với `chi_tiet_don` rồi tính `SUM(giam_gia)`. Kết quả sẽ thế nào?",
    "options": [
      { "text": "Đúng, vì SUM tự bỏ qua các giá trị lặp lại", "explanation": "SUM cộng mọi hàng, không biết hàng nào là bản chép. Dùng SUM(DISTINCT) cũng sai, vì hai đơn khác nhau có thể giảm cùng số tiền." },
      { "text": "Nhỏ hơn thật, vì những đơn nhiều món bị bỏ bớt", "explanation": "JOIN không bỏ đơn nào có chi tiết. Nó làm ngược lại: chép đơn ra nhiều hàng." },
      { "text": "Lớn hơn thật, vì đơn nhiều món bị cộng nhiều lần", "explanation": "Đúng. Đơn có bốn món thì giam_gia bị chép bốn lần. Gom chi tiết về một hàng cho mỗi đơn rồi hãy nối.", "correct": true },
      { "text": "Báo lỗi, vì giam_gia không nằm trong GROUP BY", "explanation": "Không có GROUP BY và mọi cột đều nằm trong hàm gom thì câu lệnh hoàn toàn hợp lệ. Nó chạy và ra số sai." }
    ]
  },
  {
    "id": "left-where",
    "prompt": "`FROM mon AS m LEFT JOIN chi_tiet_don AS c ON c.ma_mon = m.ma_mon WHERE c.so_luong >= 2`. Món chưa bán được lần nào có hiện ra không?",
    "options": [
      { "text": "Không, vì `c.so_luong` của nó là NULL nên WHERE loại nó đi", "explanation": "Đúng. Điều kiện về bảng bên phải mà đặt ở WHERE thì LEFT JOIN thành JOIN thường. Đưa nó vào ON.", "correct": true },
      { "text": "Có, vì LEFT JOIN luôn giữ mọi hàng của bảng bên trái", "explanation": "Chỉ giữ ở bước nối. WHERE chạy sau đó và vẫn loại được hàng." },
      { "text": "Có, và số lượng của nó được tính là 0", "explanation": "Không tìm được cặp thì cột bên phải là NULL chứ không phải 0. Muốn 0 thì phải dùng COALESCE." },
      { "text": "Không, vì món đó không có trong bảng `mon`", "explanation": "Món vẫn có trong thực đơn, nó chỉ không có trong bảng chi tiết đơn." }
    ]
  },
  {
    "id": "dem-sau-left",
    "prompt": "Đếm số lần mỗi khách mua hàng, kể cả khách chưa mua lần nào phải ra 0. Sau `khach_hang AS k LEFT JOIN don_hang AS d ON ...` thì viết gì?",
    "options": [
      { "text": "`COUNT(*)`", "explanation": "Khách chưa mua vẫn có một hàng sau LEFT JOIN, nên COUNT(*) ra 1." },
      { "text": "`COUNT(k.ma_khach)`", "explanation": "Mã khách lấy từ bảng bên trái nên không bao giờ NULL, kết quả vẫn là 1." },
      { "text": "`SUM(d.ma_don)`", "explanation": "Cộng các mã đơn lại thì ra một con số vô nghĩa." },
      { "text": "`COUNT(d.ma_don)`", "explanation": "Đúng. Khách chưa mua có d.ma_don là NULL, và COUNT của một cột bỏ qua NULL.", "correct": true }
    ]
  },
  {
    "id": "chon-kieu-noi",
    "prompt": "Bạn dựng dữ liệu huấn luyện: mỗi khách một hàng, kèm số sao trung bình họ từng cho. Nhiều khách chưa đánh giá bao giờ. Nối kiểu nào?",
    "options": [
      { "text": "INNER JOIN, để dữ liệu không có ô trống nào", "explanation": "Khách chưa đánh giá biến mất khỏi dữ liệu. Mô hình chỉ được học về những khách chịu khó đánh giá, một nhóm rất khác số đông." },
      { "text": "LEFT JOIN từ bảng khách, chấp nhận ô trống ở số sao", "explanation": "Đúng. Danh sách khách là gốc và không được mất ai. Ô trống tự nó cũng là thông tin: khách này chưa từng đánh giá.", "correct": true },
      { "text": "CROSS JOIN, để khách nào cũng có đủ mọi đánh giá", "explanation": "Khi đó mỗi khách bị gán đánh giá của tất cả mọi người." },
      { "text": "UNION ALL hai bảng, rồi gom nhóm theo mã khách", "explanation": "UNION ALL xếp chồng các hàng lên nhau và cần cùng số cột. Ở đây cần thêm một cột chứ không thêm hàng." }
    ]
  }
]
```

**Bài tập nhỏ.** Liệt kê đủ 17 món cùng số phần đã bán được trong năm, món chưa bán được phần nào phải ghi 0. Xếp món bán ít nhất lên đầu và lấy 5 món.

````solution title="Lời giải bài tập nhỏ"
```sql title="Năm món ế nhất"
SELECT m.ten, COALESCE(SUM(c.so_luong), 0) AS da_ban
FROM mon AS m
LEFT JOIN chi_tiet_don AS c ON c.ma_mon = m.ma_mon
GROUP BY m.ma_mon
ORDER BY da_ban, m.ten
LIMIT 5;
```

```output
ten              | da_ban
-----------------+-------
Trà ô long sữa   |      0
Sô cô la đá xay  |    396
Trà sen vàng     |    466
Bánh chuối nướng |    473
Cold brew cam    |    473
(5 hàng)
```

Danh sách gốc là thực đơn nên `mon` đứng bên trái. `SUM` trên toàn `NULL` ra `NULL`, vì vậy cần `COALESCE`. Trà ô long sữa có trong thực đơn mà cả năm không bán được phần nào: dùng `JOIN` thường thì bạn sẽ không bao giờ biết chuyện đó.
````
