## Một biến một giá trị thì không đủ

Lớp có 40 học sinh. Bạn không muốn tạo `diem_1`, `diem_2`, ... `diem_40`. Bạn cần một thứ chứa được nhiều giá trị, thêm bớt được, và đi qua được bằng vòng lặp.

Python có bốn loại hộp chứa. Bài này đi kỹ hai loại dùng nhiều nhất là **list** và **dict**, giới thiệu nhanh hai loại còn lại, rồi dùng chúng làm một việc rất ML: biến một câu tiếng Việt thành những con số.

| Hộp chứa | Viết thế nào | Giống cái gì | Dùng khi |
|---|---|---|---|
| list (danh sách) | `[7, 8, 9]` | hàng người đang xếp | có thứ tự, muốn thêm bớt |
| dict (từ điển) | `{"an": 7}` | danh bạ điện thoại | tra cứu theo tên |
| tuple (bộ) | `(10.8, 106.6)` | tọa độ | vài giá trị đi liền nhau, không sửa |
| set (tập hợp) | `{"a", "b"}` | túi bi không có hai viên trùng | bỏ trùng, hỏi "có trong này không" |

## list: danh sách có thứ tự

### Lấy phần tử theo vị trí

Vị trí trong Python **đếm từ 0**. Số âm thì đếm từ cuối về:

```python title="Chỉ số"
mon = ["phở", "bún chả", "cơm tấm", "hủ tiếu"]
#        0        1          2          3
#       -4       -3         -2         -1
print(mon[0], "|", mon[2], "|", mon[-1])
print(len(mon), "món")
```

```output
phở | cơm tấm | hủ tiếu
4 món
```

Danh sách 4 phần tử thì vị trí cuối là 3. Gọi `mon[4]` sẽ gặp `IndexError`, lỗi phổ biến nhất khi làm việc với list.

### Cắt một đoạn

Viết `[bắt đầu : kết thúc]`, lấy cả đầu và **không lấy** cuối, giống `range`:

```python title="Cắt lát (slicing)"
so = [10, 20, 30, 40, 50, 60]
print(so[1:4])      # vị trí 1, 2, 3
print(so[:2])       # từ đầu tới trước vị trí 2
print(so[-2:])      # hai phần tử cuối
print(so[::2])      # cách một lấy một
print(so[::-1])     # đảo ngược
```

```output
[20, 30, 40]
[10, 20]
[50, 60]
[10, 30, 50]
[60, 50, 40, 30, 20, 10]
```

Cắt lát là kỹ năng dùng hằng ngày trong ML. Chia dữ liệu thành phần học và phần kiểm tra chính là `du_lieu[:800]` và `du_lieu[800:]`.

### Thêm, bớt, sắp xếp

```python title="Sửa danh sách"
diem = [7, 9, 5]
diem.append(8)              # thêm vào cuối
diem[0] = 6                 # sửa phần tử đầu
cuoi = diem.pop()           # lấy phần tử cuối ra khỏi danh sách
print(diem, "vừa lấy ra", cuoi)

print(sorted(diem))                  # danh sách mới đã sắp xếp
print(sorted(diem, reverse=True))    # từ lớn tới nhỏ
print(sum(diem), max(diem), min(diem), 9 in diem)
```

```output
[6, 9, 5] vừa lấy ra 8
[5, 6, 9]
[9, 6, 5]
20 9 5 True
```

### Tạo danh sách mới từ danh sách cũ

Việc "lấy từng phần tử, biến đổi, cho vào danh sách mới" gặp nhiều tới mức Python có cách viết riêng, gọi là **list comprehension**:

```python title="Hai cách viết cùng một việc"
gia = [25, 40, 18, 60]

giam = []
for g in gia:
    if g >= 20:
        giam.append(g * 0.9)
print(giam)

print([g * 0.9 for g in gia if g >= 20])    # một dòng, cùng kết quả
```

```output
[22.5, 36.0, 54.0]
[22.5, 36.0, 54.0]
```

Đọc dòng cuối là: "lấy `g * 0.9` với mỗi `g` trong `gia` nếu `g >= 20`". Thấy khó thì cứ viết vòng lặp, khi quen mắt bạn sẽ tự chuyển sang.

```video
{
  "title": "Python cho người mới bắt đầu #7: Kiểu dữ liệu tuple, set, dictionary",
  "source": "Gà Python",
  "youtubeId": "wOA4KRl9epc",
  "searchQuery": "Gà Python Python cho người mới bắt đầu 7: Kiểu dữ liệu tuple, set, dictionary",
  "length": "14:10",
  "lang": "vi",
  "note": "Tuple, set và dict bằng tiếng Việt, hợp để xem trước khi đọc phần tiếp theo."
}
```

## dict: tra cứu theo tên

Danh bạ điện thoại không đánh số thứ tự, bạn tìm theo tên. **dict** cũng vậy, nó gồm các cặp **khóa** (key) và **giá trị** (value):

```python title="Danh bạ giá món ăn"
gia = {"phở": 45, "bún chả": 40, "cơm tấm": 35}

print(gia["phở"])               # tra theo khóa
gia["hủ tiếu"] = 38             # thêm món mới
gia["phở"] = 50                 # sửa giá
print("bánh mì" in gia)         # có món này không?
print(gia.get("bánh mì", 0))    # không có thì trả về 0

for mon, tien in gia.items():   # đi qua từng cặp
    print(f"{mon}: {tien} nghìn")
```

```output
45
False
0
phở: 50 nghìn
bún chả: 40 nghìn
cơm tấm: 35 nghìn
hủ tiếu: 38 nghìn
```

Tra một khóa không tồn tại bằng ngoặc vuông sẽ gặp `KeyError`. Dùng `.get(khóa, giá trị thay thế)` khi bạn không chắc.

Điểm mạnh của dict là **tốc độ**. Tìm một tên trong list một triệu người, Python phải xem lần lượt từng người. Tìm trong dict một triệu người, nó nhảy thẳng tới nơi, nhanh gần như khi chỉ có mười người. Rất nhiều bài LeetCode mức dễ và vừa giải được chỉ nhờ đổi list thành dict.

### Đếm bằng dict

Đây là đoạn code bạn sẽ viết lại hàng trăm lần trong đời:

```python title="Đếm số lần xuất hiện"
phieu = ["phở", "bún", "phở", "cơm", "phở", "bún"]

dem = {}
for mon in phieu:
    dem[mon] = dem.get(mon, 0) + 1   # chưa có thì coi như 0
print(dem)

nhieu_nhat = max(dem, key=dem.get)   # khóa có giá trị lớn nhất
print("Được chọn nhiều nhất:", nhieu_nhat)
```

```output
{'phở': 3, 'bún': 2, 'cơm': 1}
Được chọn nhiều nhất: phở
```

Dòng `dem.get(mon, 0) + 1` nói: lấy số đếm hiện tại, nếu chưa có thì là 0, rồi cộng 1.

## tuple và set: hai loại còn lại

```python title="tuple và set"
toa_do = (10.776, 106.701)        # tuple: không sửa được
vi_do, kinh_do = toa_do           # tách ra từng biến
print(vi_do, kinh_do)

tu = ["ngon", "rẻ", "ngon", "sạch", "rẻ"]
print(len(set(tu)), "từ khác nhau")

quan_a, quan_b = {"phở", "bún", "chè"}, {"bún", "chè", "kem"}
print(sorted(quan_a & quan_b))    # có ở cả hai quán
print(sorted(quan_a - quan_b))    # chỉ quán A có
```

```output
10.776 106.701
3 từ khác nhau
['bún', 'chè']
['phở']
```

Set không có thứ tự, nên muốn in cho đẹp thì bọc `sorted` ở ngoài.

## Tách và ghép chữ

Chữ là loại dữ liệu có nhiều nhất trên đời. Hai phương thức đi thành cặp: `split` cắt chuỗi thành list, `join` nối list thành chuỗi.

```python title="split và join"
dong = "An, 2003, Hà Nội"
manh = dong.split(",")
print(manh)
print([m.strip() for m in manh])       # bỏ khoảng trắng thừa

tu = "học máy  không khó".split()      # không ghi gì: cắt theo khoảng trắng
print(tu)
print("-".join(tu))
```

```output
['An', ' 2003', ' Hà Nội']
['An', '2003', 'Hà Nội']
['học', 'máy', 'không', 'khó']
học-máy-không-khó
```

Chuỗi cũng có vị trí và cắt lát như list: `"Python"[0]` là `P`, `"Python"[::-1]` là chuỗi đảo ngược. Khác một điều là chuỗi không sửa được từng ký tự, muốn sửa thì tạo chuỗi mới.

## Dữ liệu thật: danh sách các dict

Một bảng Excel khi vào Python thường trở thành danh sách, mỗi hàng là một dict:

```python title="Bảng dữ liệu bằng list và dict"
phong = [
    {"quan": "Bình Thạnh", "dien_tich": 20, "gia": 3.8},
    {"quan": "Gò Vấp", "dien_tich": 25, "gia": 3.5},
    {"quan": "Bình Thạnh", "dien_tich": 30, "gia": 5.6},
    {"quan": "Gò Vấp", "dien_tich": 18, "gia": 2.9},
]

# Gom giá theo quận
theo_quan = {}
for p in phong:
    theo_quan.setdefault(p["quan"], []).append(p["gia"])

for quan, gia in theo_quan.items():
    print(f"{quan}: {len(gia)} phòng, trung bình {sum(gia) / len(gia):.2f}")

re_nhat = min(phong, key=lambda p: p["gia"] / p["dien_tich"])
print("Rẻ nhất tính theo m2:", re_nhat)
```

```output
Bình Thạnh: 2 phòng, trung bình 4.70
Gò Vấp: 2 phòng, trung bình 3.20
Rẻ nhất tính theo m2: {'quan': 'Gò Vấp', 'dien_tich': 25, 'gia': 3.5}
```

Hai chỗ mới. `setdefault(khóa, [])` nghĩa là "nếu chưa có khóa này thì tạo danh sách rỗng, rồi đưa tôi danh sách đó". Còn `lambda p: ...` là một hàm nhỏ viết tại chỗ, ở đây dùng để bảo `min` so sánh theo tiêu chí nào.

Sau này thư viện pandas sẽ làm việc gom nhóm chỉ bằng một dòng. Nhưng bên trong, nó cũng làm đúng những bước bạn vừa viết.

## Biến câu chữ thành con số

Máy chỉ tính được với số. Vậy bộ lọc tin rác ở bài đầu tiên đọc tin nhắn bằng cách nào? Cách đơn giản nhất là đếm: lập danh sách mọi từ đã gặp, rồi với mỗi tin, ghi xem mỗi từ xuất hiện mấy lần. Cách này tên là **bag of words** (túi từ).

```python title="Bag of words tự viết"
tin = ["nhận quà nhận thưởng", "tối nay ăn cơm", "nhận thưởng tối nay"]

# Bước 1: gom mọi từ khác nhau, sắp xếp để thứ tự cố định
tu_vung = sorted({tu for cau in tin for tu in cau.split()})
print(tu_vung)

# Bước 2: mỗi câu thành một hàng số
for cau in tin:
    cac_tu = cau.split()
    print([cac_tu.count(tu) for tu in tu_vung], "<-", cau)
```

```output
['cơm', 'nay', 'nhận', 'quà', 'thưởng', 'tối', 'ăn']
[0, 0, 2, 1, 1, 0, 0] <- nhận quà nhận thưởng
[1, 1, 0, 0, 0, 1, 1] <- tối nay ăn cơm
[0, 1, 1, 0, 1, 1, 0] <- nhận thưởng tối nay
```

Dòng tạo `tu_vung` có hai chữ `for` nối nhau. Đọc từ trái sang phải như hai vòng lặp lồng nhau: với mỗi câu trong `tin`, với mỗi từ trong câu đó, lấy từ ấy. Bọc bằng ngoặc nhọn thì ra set, nên các từ trùng tự biến mất.

Vì sao `ăn` lại đứng cuối, sau cả `tối`? Mỗi ký tự trong máy có một mã số, và `sorted` so chữ theo mã đó. Mã của `ă` là 259, lớn hơn mã của `t` là 116. Ở đây ta chỉ cần một thứ tự cố định nên không sao. Còn khi in danh sách cho người Việt đọc thì phải dùng thư viện biết thứ tự chữ cái tiếng Việt.

Mỗi câu giờ là một hàng số dài bằng nhau, và một chồng hàng số như vậy là một bảng, thứ mà mọi mô hình ML đều ăn được. Bạn vừa làm công việc có tên **trích xuất đặc trưng** (feature extraction), chỉ bằng list, set và vòng lặp.

Cách này bỏ mất thứ tự từ: "chó cắn người" và "người cắn chó" cho ra cùng một hàng số. Với lọc tin rác thì không sao, còn với dịch máy thì hỏng. Chuyện giữ lại thứ tự và ý nghĩa của từ là câu chuyện của module 3 và module 4.

## Phân vân không biết dùng hộp nào?

Tự hỏi lần lượt ba câu:

1. **Mình sẽ tìm lại bằng tên hay bằng vị trí?** Bằng tên, bằng mã, bằng số điện thoại thì dùng dict. Bằng vị trí thứ mấy thì dùng list.
2. **Mình chỉ cần biết có hay không?** Vậy thì set, vừa gọn vừa nhanh.
3. **Đây có phải vài giá trị luôn đi cùng nhau và không đổi không?** Tọa độ, ngày tháng năm, kích thước ảnh. Dùng tuple, người đọc nhìn là biết không ai được thêm bớt.

Chưa chắc thì cứ bắt đầu bằng list, thấy vướng rồi đổi sau. Hai loại này lồng vào nhau thoải mái: list chứa dict như bảng phòng trọ ở trên, hoặc dict chứa list như biến `theo_quan`.

## Cái bẫy kinh điển: hai tên, một danh sách

Đoán xem đoạn này in ra gì:

```python title="Hai tên trỏ vào một chỗ"
a = [1, 2, 3]
b = a                 # không phải sao chép!
b.append(4)
print(a)

c = a.copy()          # đây mới là sao chép
c.append(99)
print(a, c)
```

```output
[1, 2, 3, 4]
[1, 2, 3, 4] [1, 2, 3, 4, 99]
```

![Trái: hai tên a và b cùng trỏ vào một danh sách. Phải: sau khi copy, a và c trỏ vào hai danh sách riêng.](/images/hai-ten-mot-danh-sach.svg)

`b = a` chỉ dán thêm một tờ giấy tên `b` lên **cùng một danh sách**. Sửa qua tên nào thì tên kia cũng thấy. Hai vợ chồng dùng chung một tài khoản: người này rút tiền thì người kia mở ra cũng thấy hụt.

Số và chuỗi không gặp chuyện này vì chúng không sửa được, chỉ thay được bằng cái mới. Với list và dict, hễ truyền đi chỗ khác mà sợ bị sửa thì dùng `.copy()`.

Nhưng `.copy()` **chỉ chép lớp ngoài cùng**. List chứa các dict, như bảng phòng trọ ở trên, thì bản sao vẫn trỏ vào đúng những dict cũ. Muốn chép tới tận bên trong, dùng `copy.deepcopy`:

```python title="Chép lớp ngoài và chép tận bên trong"
import copy                       # gọi thêm đồ nghề, bài sau nói kỹ

phong = [{"quan": "Gò Vấp", "gia": 3.5}]
chep_ngoai = phong.copy()
chep_het = copy.deepcopy(phong)

chep_ngoai[0]["gia"] = 9          # sửa bản sao, mà bản gốc cũng đổi
print("gốc:", phong[0]["gia"], "| chép hết:", chep_het[0]["gia"])
```

```output
gốc: 9 | chép hết: 3.5
```

Thêm hai bẫy nữa cho đủ bộ:

- **Vừa đi qua list vừa xóa phần tử của nó.** Vị trí bị xô lệch và bạn bỏ sót phần tử. Hãy tạo danh sách mới bằng list comprehension.
- **Dùng `{}` để tạo set rỗng.** `{}` là dict rỗng. Set rỗng phải viết `set()`.

## Xem thêm bằng video

```video
{
  "title": "Python Tutorial for Beginners 4: Lists, Tuples, and Sets",
  "source": "Corey Schafer",
  "youtubeId": "W8KRzm-HUcc",
  "searchQuery": "Corey Schafer Python Tutorial for Beginners 4: Lists, Tuples, and Sets",
  "length": "29:05",
  "lang": "en",
  "note": "List, tuple và set, đi qua gần hết các phương thức hay dùng."
}
```

```video
{
  "title": "Python Tutorial for Beginners 5: Dictionaries - Working with Key-Value Pairs",
  "source": "Corey Schafer",
  "youtubeId": "daefaLgNkw0",
  "searchQuery": "Corey Schafer Python Tutorial for Beginners 5: Dictionaries - Working with Key-Value Pairs",
  "length": "9:59",
  "lang": "en",
  "note": "Dict trong 10 phút, có phần get và items."
}
```

```video
{
  "title": "Python Lists vs Tuples vs Sets - Visually Explained",
  "source": "Visually Explained",
  "youtubeId": "11WrzU81q68",
  "searchQuery": "Visually Explained Python Lists vs Tuples vs Sets - Visually Explained",
  "length": "6:00",
  "lang": "en",
  "note": "Nhìn bằng hình để phân biệt list, tuple và set."
}
```

## Kiểm tra hiểu bài

```quiz id="python-list-dict"
[
  {
    "id": "chi-so-cuoi",
    "prompt": "Danh sách `a` có 8 phần tử. Cách nào KHÔNG lấy được phần tử cuối?",
    "options": [
      { "text": "a[-1]", "explanation": "Chỉ số âm đếm từ cuối, -1 là phần tử cuối." },
      { "text": "a[7]", "explanation": "Đếm từ 0 nên phần tử thứ tám nằm ở vị trí 7." },
      { "text": "a[8]", "explanation": "Đúng, cách này gây IndexError. Vị trí hợp lệ là từ 0 tới 7.", "correct": true },
      { "text": "a[len(a) - 1]", "explanation": "len(a) bằng 8, trừ 1 còn 7, đúng vị trí cuối." }
    ]
  },
  {
    "id": "chon-hop",
    "prompt": "Bạn có 5 triệu số điện thoại bị chặn, mỗi giây phải kiểm tra hàng nghìn số gọi tới. Nên cất trong gì?",
    "options": [
      { "text": "list", "explanation": "Mỗi lần kiểm tra phải xem lần lượt tới 5 triệu số, rất chậm." },
      { "text": "set", "explanation": "Đúng. Chỉ cần hỏi có hay không, và set trả lời gần như tức thì dù chứa bao nhiêu phần tử.", "correct": true },
      { "text": "Một chuỗi dài nối bằng dấu phẩy", "explanation": "Tìm trong chuỗi cũng phải đọc từ đầu, lại dễ khớp nhầm một đoạn giữa hai số." },
      { "text": "tuple", "explanation": "tuple tìm kiếm cũng chậm như list." }
    ]
  },
  {
    "id": "alias",
    "prompt": "Hàm của bạn nhận một list, sắp xếp bằng `ds.sort()` rồi trả về trung vị. Người gọi phàn nàn dữ liệu gốc của họ bị đảo thứ tự. Sửa thế nào?",
    "options": [
      { "text": "Đổi tên tham số `ds` cho khác với tên biến của người gọi", "explanation": "Tên khác nhau vẫn có thể trỏ vào cùng một danh sách." },
      { "text": "Dùng `sorted(ds)` để tạo danh sách mới thay vì sửa tại chỗ", "explanation": "Đúng. `.sort()` sửa chính danh sách được truyền vào, còn `sorted` trả về danh sách mới.", "correct": true },
      { "text": "Chuyển `ds` thành chuỗi trước khi sắp xếp cho khỏi bị sửa", "explanation": "Việc này làm mất kiểu số và không giải quyết nguyên nhân." },
      { "text": "Sắp xếp hai lần để về thứ tự cũ", "explanation": "Sắp xếp lần nữa không khôi phục được thứ tự ban đầu." }
    ]
  },
  {
    "id": "get",
    "prompt": "`dem = {}` rồi chạy `dem[\"a\"] += 1`. Kết quả?",
    "options": [
      { "text": "dem thành {\"a\": 1}", "explanation": "Python không tự coi khóa chưa có là 0. Muốn vậy phải dùng get hoặc defaultdict." },
      { "text": "KeyError", "explanation": "Đúng. Phép += phải đọc giá trị cũ trước, mà khóa \"a\" chưa tồn tại.", "correct": true },
      { "text": "dem thành {\"a\": None}", "explanation": "Python không tạo khóa với giá trị None." },
      { "text": "TypeError", "explanation": "TypeError chỉ xảy ra khi giá trị có rồi nhưng sai kiểu." }
    ]
  }
]
```

**Bài tập nhỏ.** Cho đoạn văn bản, in ra 3 từ xuất hiện nhiều nhất cùng số lần. Coi chữ hoa và chữ thường là một, bỏ dấu chấm và dấu phẩy.

````solution
```python title="Ba từ hay gặp nhất"
van_ban = """Học đi đôi với hành. Học mà không hành thì học vô ích,
hành mà không học thì hành không trôi chảy."""

sach = van_ban.lower().replace(".", "").replace(",", "")
dem = {}
for tu in sach.split():
    dem[tu] = dem.get(tu, 0) + 1

# Sắp theo số lần giảm dần; bằng nhau thì theo thứ tự chữ cái
xep = sorted(dem.items(), key=lambda cap: (-cap[1], cap[0]))
for tu, lan in xep[:3]:
    print(tu, lan)
```

```output
hành 4
học 4
không 3
```

`key` trả về một cặp: số lần lấy dấu âm để số lớn đứng trước, rồi tới chính từ đó để phân định khi bằng nhau. Có mẹo này là sắp xếp được theo nhiều tiêu chí cùng lúc.
````

Khung của các bài tập dưới đây có thêm vài [ghi chú kiểu](/lesson/python-bien-va-kieu-du-lieu?muc=doc-de-bai-tap-code) mới. `list[int]` là list chứa số nguyên. `dict[str, int]` là dict có khóa là chuỗi và giá trị là số nguyên. `int | None` là số nguyên hoặc `None`, giá trị đặc biệt mang nghĩa "không có gì". Muốn hỏi một biến có phải `None` không thì viết `x is None`.

Bài sau: gói code thành [hàm, đọc ghi file và tạo class](/lesson/python-ham-file-va-class).
