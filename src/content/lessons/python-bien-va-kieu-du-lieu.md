## Dòng code đầu tiên

Bấm **Chạy** đi rồi đọc tiếp:

```python title="Chào thế giới"
print("Chào bạn, mình là Python")
print(2 + 3)
```

```output
Chào bạn, mình là Python
5
```

`print` là lệnh "in ra màn hình". Những gì trong ngoặc tròn là thứ bạn muốn in. Chữ thì phải nằm trong dấu ngoặc kép để Python biết đó là chữ, còn số thì để trần.

Giờ bấm **Sửa**, đổi câu chào thành tên bạn, đổi phép cộng thành phép khác, rồi chạy lại. Học lập trình là thế: đoán xem nó in ra gì, chạy thử, thấy khác thì tìm hiểu vì sao. Bạn không làm hỏng được máy đâu, cứ nghịch.

Từ giờ mỗi khi gặp một khối code, hãy làm đúng ba bước: **đọc và đoán kết quả, bấm Chạy, rồi sửa một chỗ và chạy lại**. Người chỉ đọc sẽ quên sau hai ngày.

```video
{
  "title": "Tự học Lập Trình Python trong 10 phút - Siêu Dễ Hiểu",
  "source": "Phạm Huy Hoàng",
  "youtubeId": "bl2m9eXfm_A",
  "searchQuery": "Phạm Huy Hoàng Tự học Lập Trình Python trong 10 phút - Siêu Dễ Hiểu",
  "length": "11:16",
  "lang": "vi",
  "note": "Vì sao Python là ngôn ngữ nên học đầu tiên, và học thế nào cho khỏi nản."
}
```

## Biến: đặt tên cho một giá trị

Tính tiền ba ly cà phê giá 25.000 đồng:

```python title="Có tên thì dễ hiểu hơn"
print(25000 * 3)      # đúng, nhưng tuần sau đọc lại không biết là gì

gia_mot_ly = 25000
so_ly = 3
tong_tien = gia_mot_ly * so_ly
print(tong_tien)
```

```output
75000
75000
```

`gia_mot_ly`, `so_ly`, `tong_tien` là các **biến** (variable). Hình dung biến là một tờ giấy ghi tên dán lên một giá trị. Muốn dùng giá trị đó thì gọi tên.

Phần sau dấu `#` là **chú thích** (comment). Python bỏ qua nó, chỉ người đọc.

### Dấu = không có nghĩa là bằng nhau

Đây là chỗ người mới vấp nhiều nhất. Trong toán, $x = x + 1$ là vô lý. Trong Python thì bình thường:

```python title="Dấu = nghĩa là gán"
so_khach = 10
so_khach = so_khach + 1   # tính vế phải trước: 10 + 1, rồi dán tên vào 11
print(so_khach)

so_khach += 5             # viết tắt của so_khach = so_khach + 5
print(so_khach)
```

```output
11
16
```

Hãy đọc `=` là **"gán cho"**, và luôn đọc từ phải sang trái: tính xong vế phải, rồi dán tên bên trái lên kết quả. Khi cần hỏi "có bằng nhau không", Python dùng hai dấu bằng `==`, bài sau bạn sẽ gặp.

Một điều nữa: Python chạy từ trên xuống, và biến giữ giá trị tại thời điểm gán. Đoán thử đoạn này in ra gì:

```python title="Đoán trước khi chạy"
gia = 20000
tong = gia * 2
gia = 30000
print(tong)
```

```output
40000
```

Ra 40000, vì `tong` đã được tính từ lúc `gia` còn là 20000. Biến không phải ô công thức trong Excel, nó không tự tính lại.

### Đặt tên thế nào cho đúng?

- Dùng chữ cái, chữ số và dấu gạch dưới. Không bắt đầu bằng số, không có dấu cách: `diem_toan`, không phải `diem toan` hay `2diem`.
- Chữ hoa khác chữ thường: `Gia` và `gia` là hai biến khác nhau.
- Thói quen chung của dân Python là viết thường, nối bằng gạch dưới. Kiểu này gọi là `snake_case`.
- Tên nên nói lên ý nghĩa: `so_ngay_nghi` tốt hơn `x` hay `a1`.
- Viết tiếng Việt có dấu vẫn chạy, nhưng đừng làm thế, đồng nghiệp gõ lại sẽ rất khổ.

## Các kiểu dữ liệu đầu tiên

Python cần biết giá trị thuộc loại nào để xử lý cho đúng. Có bốn kiểu bạn gặp mỗi ngày:

| Kiểu | Tên trong Python | Ví dụ | Dùng cho |
|---|---|---|---|
| Số nguyên | `int` | `7`, `-3`, `1_000_000` | đếm |
| Số thực | `float` | `3.14`, `0.5`, `2.0` | đo đạc, tiền có lẻ |
| Chuỗi ký tự | `str` | `"Hà Nội"`, `'a'` | chữ |
| Đúng, sai | `bool` | `True`, `False` | trả lời câu hỏi có hay không |

Hai điểm khác thói quen của ta: phần lẻ dùng dấu **chấm** chứ không phải dấu phẩy, và số lớn có thể chèn gạch dưới cho dễ đọc, `1_000_000` với `1000000` là một.

Không chắc một giá trị là kiểu gì thì hỏi bằng `type`:

```python title="Hỏi kiểu dữ liệu"
print(type(7))
print(type(7.0))
print(type("7"))
print(type(True))
```

```output
<class 'int'>
<class 'float'>
<class 'str'>
<class 'bool'>
```

`7`, `7.0` và `"7"` nhìn giống nhau nhưng là ba kiểu khác nhau. `7` là con số, `"7"` là hình dạng của chữ số bảy, giống số nhà: bạn không cộng hai số nhà với nhau.

## Tính toán

```python title="Các phép tính"
print(7 + 2, 7 - 2, 7 * 2)
print(7 / 2)        # chia ra số thực
print(7 // 2)       # chia lấy phần nguyên
print(7 % 2)        # phần dư khi chia
print(7 ** 2)       # lũy thừa: 7 mũ 2
print(2 + 3 * 4)    # nhân trước, cộng sau
print((2 + 3) * 4)  # có ngoặc thì làm trong ngoặc trước
```

```output
9 5 14
3.5
3
1
49
14
20
```

Hai phép `//` và `%` trông lạ nhưng rất hay dùng. Có 135 phút, đổi ra giờ và phút:

```python title="135 phút là mấy giờ mấy phút?"
tong_phut = 135
gio = tong_phut // 60
phut = tong_phut % 60
print(gio, "giờ", phut, "phút")
```

```output
2 giờ 15 phút
```

Dấu `%` còn để kiểm tra chia hết: số chẵn là số có `n % 2` bằng 0.

### Vì sao 0.1 + 0.2 không ra 0.3?

```python title="Số thực trong máy không tuyệt đối chính xác"
print(0.1 + 0.2)
print(round(0.1 + 0.2, 2))
```

```output
0.30000000000000004
0.3
```

Máy cất số bằng nhị phân, và 0,1 viết ra nhị phân thì dài vô tận, giống như 1/3 viết ra thập phân là 0,3333... Máy phải cắt bớt nên lệch một chút xíu ở chữ số thứ 17. Python không sai, mọi ngôn ngữ đều vậy.

Rút ra hai thói quen: **đừng so sánh hai số thực bằng `==`**, và khi in ra cho người đọc thì làm tròn. Với tiền Việt Nam, cứ dùng số nguyên là khỏi lo.

## Chuỗi: làm việc với chữ

```python title="Những việc hay làm với chuỗi"
ten = "  nguyễn văn an "
ten = ten.strip()                 # bỏ khoảng trắng ở hai đầu
print(ten.title())                # viết hoa chữ đầu mỗi từ
print(ten.upper())                # viết hoa hết
print(len(ten))                   # đếm số ký tự
print(ten.replace("an", "bình"))  # thay chữ
print("văn" in ten)               # có chứa không?
print("ha" * 3 + "!")             # lặp và nối
```

```output
Nguyễn Văn An
NGUYỄN VĂN AN
13
nguyễn văn bình
True
hahaha!
```

Những thứ như `.strip()` hay `.upper()` gọi là **phương thức** (method): hàm đi kèm với một kiểu dữ liệu, gọi bằng dấu chấm. Để ý là chúng trả về chuỗi mới chứ không sửa chuỗi cũ. Muốn giữ kết quả thì phải gán lại, như dòng thứ hai.

### f-string: trộn chữ với số

Cách gọn nhất để in một câu có số bên trong là đặt chữ `f` trước dấu ngoặc kép, rồi bọc biến trong ngoặc nhọn:

```python title="f-string"
mon = "phở bò"
gia = 45000
so_luong = 2
ti_le_giam = 0.153

print(f"{so_luong} tô {mon} hết {gia * so_luong} đồng")
print(f"Có dấu phân cách: {gia * so_luong:,} đồng")
print(f"Làm tròn 2 chữ số: {ti_le_giam:.2f}")
print(f"Dạng phần trăm: {ti_le_giam:.1%}")
```

```output
2 tô phở bò hết 90000 đồng
Có dấu phân cách: 90,000 đồng
Làm tròn 2 chữ số: 0.15
Dạng phần trăm: 15.3%
```

Phần sau dấu hai chấm là cách trình bày: `,` để ngăn hàng nghìn, `.2f` để giữ 2 chữ số lẻ, `.1%` để đổi ra phần trăm. Bạn sẽ dùng ba cái này suốt khi in kết quả của mô hình.

## Đổi kiểu và nhận dữ liệu từ người dùng

Cộng số với chữ thì Python không biết bạn muốn gì, nên nó báo lỗi thay vì đoán. Bạn phải đổi kiểu cho rõ:

```python title="Đổi qua lại giữa các kiểu"
print(int("25") + 1)       # chữ thành số nguyên
print(float("3.5") * 2)    # chữ thành số thực
print(str(25) + "1")       # số thành chữ, rồi nối
print(int(3.99))           # cắt bỏ phần lẻ, không làm tròn
print(round(3.99))         # đây mới là làm tròn
```

```output
26
7.0
251
3
4
```

Lệnh `input` hỏi người dùng và chờ họ gõ. Thứ nhận về **luôn là chuỗi**, kể cả khi họ gõ số, nên gần như lúc nào cũng phải đổi kiểu:

```python stdin="An|2003" title="Hỏi người dùng"
ten = input("Bạn tên gì? ")
nam_sinh = int(input("Bạn sinh năm nào? "))
print(f"Chào {ten}, năm 2026 bạn {2026 - nam_sinh} tuổi")
```

```output
Bạn tên gì? An
Bạn sinh năm nào? 2003
Chào An, năm 2026 bạn 23 tuổi
```

Khung code trong bài này đã điền sẵn câu trả lời là An và 2003. Bạn bấm Sửa thì đổi được phần nhập ở ô bên dưới.

## Đọc thông báo lỗi mà không hoảng

Lập trình viên giỏi cũng gặp lỗi cả ngày. Khác nhau ở chỗ họ đọc nó. Thông báo lỗi của Python đọc **từ dưới lên**: dòng cuối nói lỗi gì, dòng ngay trên chỉ ra chỗ sai.

| Bạn thấy | Nghĩa là | Thường do |
|---|---|---|
| `SyntaxError` | sai ngữ pháp | quên đóng ngoặc, quên dấu hai chấm |
| `NameError: name 'gia' is not defined` | chưa có biến tên này | gõ sai tên, hoặc dùng trước khi gán |
| `TypeError` | dùng sai kiểu | cộng số với chuỗi |
| `ValueError` | đúng kiểu nhưng giá trị vô lý | `int("ba mươi")` |
| `ZeroDivisionError` | chia cho 0 | quên kiểm tra mẫu số |
| `IndentationError` | thụt đầu dòng sai | lẫn dấu cách ở đầu dòng |

Hãy cố tình gây lỗi để làm quen. Trong khung dưới, bỏ dấu `#` ở từng dòng một rồi chạy, đọc dòng cuối của thông báo:

```python title="Phòng tập gây lỗi"
gia = 25000
# print(gja)
# print("Giá là " + gia)
# print(int("hai lăm nghìn"))
# print(gia / 0)
print("Chưa có lỗi nào")
```

```output
Chưa có lỗi nào
```

## Ghép lại: chia tiền ăn nhóm

```python title="Ai góp bao nhiêu?"
tien_mon = 742_000
phi_phuc_vu = 0.05            # 5%
so_nguoi = 6

tong = tien_mon * (1 + phi_phuc_vu)
moi_nguoi = tong / so_nguoi
# Làm tròn lên tới 1000 đồng cho dễ chuyển khoản
lam_tron = -(-moi_nguoi // 1000) * 1000

print(f"Tổng cộng:   {tong:>10,.0f} đồng")
print(f"Mỗi người:   {moi_nguoi:>10,.0f} đồng")
print(f"Chuyển khoản:{lam_tron:>10,.0f} đồng")
```

```output
Tổng cộng:      779,100 đồng
Mỗi người:      129,850 đồng
Chuyển khoản:   130,000 đồng
```

Dòng làm tròn dùng một mẹo: `//` luôn làm tròn xuống, nên đổi dấu, chia, rồi đổi dấu lại thì thành làm tròn lên. Không cần nhớ mẹo này. Cái đáng nhớ là cách chia nhỏ: mỗi dòng làm một việc, mỗi kết quả có một cái tên.

Thử thêm: nhà hàng giảm 10% trên tiền món trước khi tính phí phục vụ. Bạn sửa ở dòng nào?

## Đọc đề bài tập code

Cuối mỗi bài học có mục **Luyện tập cho bài này**. Mở bài tập code nào bạn cũng thấy một khung viết sẵn như thế này:

```python title="Khung có sẵn của một bài tập" no-run
def doi_ra_phut(gio: float) -> float:
    # Viết code của bạn ở đây
    ...
```

Trông lạ, nhưng bạn đã biết đủ để điền vào nó. Đây là một **hàm**: một đoạn code có tên, giống cái máy ép nước. Cho cam vào đầu này, lấy nước cam ở đầu kia. [Bài 0.7](/lesson/python-ham-file-va-class) nói kỹ về hàm, còn giờ chỉ cần đọc được từng mảnh:

| Mảnh | Nghĩa là |
|---|---|
| `def doi_ra_phut` | Định nghĩa một hàm tên `doi_ra_phut`. Giữ nguyên tên này, vì lúc chấm, máy tìm hàm theo tên. |
| `(gio: float)` | Thứ được đưa vào, gọi là **tham số**. Bên trong hàm, `gio` đã có sẵn giá trị. Bạn dùng nó như một biến, không cần gán, cũng không cần hỏi bằng `input`. |
| `: float` và `-> float` | Ghi chú cho người đọc: `gio` là số thực, kết quả trả về cũng là số thực. Xóa đi thì code vẫn chạy như cũ. |
| `...` | Chỗ trống chờ bạn. Xóa dòng này rồi viết code vào. |

Điền xong thì trông như sau:

```python title="Khung đã điền xong"
def doi_ra_phut(gio: float) -> float:
    phut = gio * 60
    return phut               # đưa kết quả ra ngoài


print(doi_ra_phut(2))         # tự gọi thử với vài số
print(doi_ra_phut(1.5))
```

```output
120
90.0
```

Ba điều người mới hay vướng:

1. **Code trong hàm phải thụt vào 4 dấu cách**, thẳng hàng với dòng `...` lúc trước. Nhờ khoảng thụt mà Python biết dòng nào thuộc về hàm.
2. **Kết thúc bằng `return`, đừng dùng `print`.** `return` đưa kết quả ra ngoài để máy chấm lấy được. `print` chỉ hiện chữ lên màn hình, nên máy chấm coi như hàm chưa trả về gì.
3. **Viết hàm xong thì chưa có gì chạy.** Phải gọi tên nó kèm một giá trị cụ thể, như hai dòng cuối ở trên. Nút **Chạy thử** chỉ chạy đúng những gì bạn viết. Nút **Chấm bài** thì tự gọi hàm với nhiều giá trị khác nhau rồi so với đáp án.

Trước khi gõ code, hãy lấy một ví dụ trong đề và tính tay cho ra đúng kết quả. Tính tay chưa được nghĩa là chưa hiểu đề. Sẵn sàng rồi thì mở bài [Tính tiền xăng](/practice/tien-xang), bài dễ nhất, chỉ có nhân và chia.

## Xem thêm bằng video

```video
{
  "title": "Python variables for beginners",
  "source": "Bro Code",
  "youtubeId": "LKFrQXaoSMQ",
  "searchQuery": "Bro Code Python variables for beginners",
  "length": "13:31",
  "lang": "en",
  "note": "Biến và bốn kiểu dữ liệu trong 13 phút, ví dụ chậm và rõ."
}
```

```video
{
  "title": "Khóa học Lập trình Python cơ bản cho người mới bắt đầu",
  "source": "Tờ Mờ Sáng học Lập trình",
  "youtubeId": "cZQ6m3W4OU4",
  "searchQuery": "Tờ Mờ Sáng học Lập trình Khóa học Lập trình Python cơ bản cho người mới bắt đầu",
  "length": "3:22:21",
  "lang": "vi",
  "note": "Khóa Python tiếng Việt dài hơn 3 tiếng. Dùng để tra lại từng phần, không cần xem một mạch."
}
```

## Kiểm tra hiểu bài

```quiz id="python-bien"
[
  {
    "id": "gan",
    "prompt": "Sau hai dòng `a = 5` rồi `b = a`, chạy tiếp `a = 8`. Lúc này `b` là bao nhiêu?",
    "options": [
      { "text": "5", "explanation": "Đúng. Dòng `b = a` dán tên `b` vào giá trị 5. Sau đó `a` được dán sang 8, còn `b` vẫn ở chỗ cũ.", "correct": true },
      { "text": "8", "explanation": "`b` không đi theo `a`. Nó giữ giá trị tại thời điểm được gán." },
      { "text": "13", "explanation": "Không có phép cộng nào ở đây." },
      { "text": "Báo lỗi", "explanation": "Gán lại một biến đã có là chuyện bình thường." }
    ]
  },
  {
    "id": "input-chuoi",
    "prompt": "`tuoi = input(\"Tuổi: \")`, người dùng gõ 20. Dòng `print(tuoi + 1)` cho kết quả gì?",
    "options": [
      { "text": "21", "explanation": "Chỉ đúng khi bạn đã đổi sang số bằng int(...)." },
      { "text": "201", "explanation": "Muốn nối chữ thì phải viết tuoi + \"1\". Ở đây 1 là số." },
      { "text": "Báo TypeError", "explanation": "Đúng. input trả về chuỗi \"20\", và Python không cộng chuỗi với số.", "correct": true },
      { "text": "Báo SyntaxError", "explanation": "Câu lệnh viết đúng ngữ pháp, lỗi chỉ xảy ra khi chạy." }
    ]
  },
  {
    "id": "chia-du",
    "prompt": "Biểu thức nào cho biết số nguyên n chia hết cho 5?",
    "options": [
      { "text": "n / 5 == 0", "explanation": "Biểu thức này chỉ đúng khi n bằng 0." },
      { "text": "n % 5 == 0", "explanation": "Đúng. Phần dư bằng 0 nghĩa là chia hết.", "correct": true },
      { "text": "n // 5 == 0", "explanation": "Biểu thức này đúng khi n nằm từ 0 tới 4, không phải khi chia hết." },
      { "text": "n ** 5 == 0", "explanation": "Đây là lũy thừa bậc 5." }
    ]
  },
  {
    "id": "tien",
    "prompt": "Vì sao nên cất tiền Việt Nam bằng số nguyên thay vì số thực?",
    "options": [
      { "text": "Số nguyên chiếm ít bộ nhớ hơn nên chạy nhanh hơn nhiều", "explanation": "Khác biệt không đáng kể ở đây, và không phải lý do chính." },
      { "text": "Python không cho nhân số thực", "explanation": "Python nhân số thực bình thường." },
      { "text": "Số thực có sai số rất nhỏ, cộng dồn nhiều lần có thể lệch", "explanation": "Đúng. Như 0.1 + 0.2 không ra đúng 0.3. Sổ sách kế toán thì không được lệch một đồng nào.", "correct": true },
      { "text": "Số thực không hiển thị được dấu phân cách hàng nghìn", "explanation": "f-string định dạng được cả hai loại." }
    ]
  }
]
```

**Bài tập nhỏ.** Viết chương trình tính chỉ số BMI: cân nặng (kg) chia cho bình phương chiều cao (m). Cho sẵn cân nặng 62 kg và chiều cao 168 **cm**. In ra kết quả với một chữ số lẻ.

````solution
Cái bẫy là đơn vị: chiều cao cho bằng cm, công thức cần mét.

```python title="Tính BMI"
can_nang = 62
chieu_cao_cm = 168

chieu_cao_m = chieu_cao_cm / 100
bmi = can_nang / chieu_cao_m ** 2
print(f"BMI: {bmi:.1f}")
```

```output
BMI: 22.0
```

Không cần ngoặc quanh `chieu_cao_m ** 2` vì lũy thừa được tính trước phép chia. Nếu không chắc thứ tự, cứ thêm ngoặc, không ai chê.
````

Bài sau: dạy chương trình biết [rẽ nhánh và lặp lại](/lesson/python-dieu-kien-va-vong-lap).
