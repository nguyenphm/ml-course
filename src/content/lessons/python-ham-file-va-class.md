## Vì sao phải gói code lại?

Bạn viết 10 dòng tính tiền điện. Tháng sau cần tính cho 5 phòng trọ, bạn chép 10 dòng đó thành 5 bản. Rồi giá điện đổi, và bạn phải sửa ở 5 chỗ. Sót một chỗ là thu nhầm tiền.

Cả bài này nói về ba cách gói code để không phải chép:

- **Hàm** (function): gói một *việc* lại, đặt tên, gọi bao nhiêu lần cũng được.
- **File và module**: cất dữ liệu và code ra ngoài, lần sau mở lại dùng tiếp.
- **Class**: gói *dữ liệu cùng với những việc làm trên dữ liệu đó*. Mọi mô hình trong scikit-learn và PyTorch đều là class.

## Hàm

```python title="Hàm tính tiền điện"
def tien_dien(so_kwh):
    """Tính tiền điện theo hai bậc giá, đơn vị đồng."""
    if so_kwh <= 100:
        return so_kwh * 2000
    return 100 * 2000 + (so_kwh - 100) * 2700


print(tien_dien(80))
print(tien_dien(250))
```

```output
160000
605000
```

Đọc từng phần:

- `def` nghĩa là "định nghĩa một hàm", theo sau là tên hàm.
- `so_kwh` là **tham số** (parameter): chỗ để trống, mỗi lần gọi thì điền vào một số khác. Con số bạn điền vào, như 80 hay 250, gọi là **đối số** (argument).
- Dòng chữ trong ba dấu ngoặc kép là **docstring**, mô tả hàm làm gì.
- `return` trả kết quả ra ngoài và **kết thúc hàm ngay**. Vì vậy khi `so_kwh` là 80, dòng cuối không bao giờ được chạy.

Viết `def` xong thì chưa có gì xảy ra. Giống như viết công thức nấu ăn: phải có người nấu thì mới có món. Gọi `tien_dien(80)` mới là nấu.

### return khác print

Đây là chỗ nhầm phổ biến nhất về hàm. `print` cho **người** xem. `return` đưa giá trị cho **code** dùng tiếp.

```python title="In ra khác với trả về"
def cong_in(a, b):
    print(a + b)          # chỉ hiện lên màn hình


def cong_tra(a, b):
    return a + b          # đưa kết quả ra ngoài


x = cong_in(2, 3)         # in ra 5
y = cong_tra(2, 3)        # không in gì
print("x là", x)
print("y là", y, "và dùng tiếp được:", y * 10)
```

```output
5
x là None
y là 5 và dùng tiếp được: 50
```

`x` là `None`, nghĩa là "không có gì", vì `cong_in` không trả về gì cả. Hễ thấy `None` xuất hiện bất ngờ, việc đầu tiên là kiểm tra xem hàm có quên `return` không.

### Tham số mặc định và gọi theo tên

```python title="Tham số mặc định"
def tinh_gia(gia, thue=0.08, giam=0):
    """Giá cuối cùng sau khi giảm rồi cộng thuế."""
    return round(gia * (1 - giam) * (1 + thue))


print(tinh_gia(100_000))                        # dùng thuế 8%, không giảm
print(tinh_gia(100_000, giam=0.2))              # chỉ đổi phần giảm
print(tinh_gia(100_000, thue=0.1, giam=0.2))
```

```output
108000
86400
88000
```

Khi dùng scikit-learn bạn sẽ thấy hàm có vài chục tham số, hầu hết đã có giá trị mặc định hợp lý. Bạn chỉ ghi ra cái muốn đổi, và ghi theo tên cho người khác đọc còn hiểu.

### Biến trong hàm sống trong hàm

Biến tạo bên trong hàm thì chỉ dùng được bên trong hàm, và biến mất khi hàm kết thúc. Nhờ vậy hai hàm cùng đặt tên biến `tong` mà không đụng nhau. Thói quen tốt: hàm chỉ dùng những gì được đưa vào qua tham số, và chỉ đưa ra ngoài qua `return`. Hàm như thế dễ kiểm tra, dễ dùng lại, ít gây bất ngờ.

```video
{
  "title": "Python Tutorial for Beginners 8: Functions",
  "source": "Corey Schafer",
  "youtubeId": "9Os0o3wzS_I",
  "searchQuery": "Corey Schafer Python Tutorial for Beginners 8: Functions",
  "length": "21:48",
  "lang": "en",
  "note": "Hàm trong Python, có phần tham số mặc định và nhiều ví dụ."
}
```

## Mượn code của người khác: import

Không ai viết lại căn bậc hai. Python có sẵn hàng trăm **module** (file code người khác đã viết), chỉ cần gọi vào bằng `import`:

```python title="Vài module có sẵn"
import math
import random
from collections import Counter
from datetime import date

print(math.sqrt(144), math.pi)
random.seed(0)                          # cố định để lần nào cũng giống
print(random.randint(1, 6))             # tung xúc xắc
print(Counter("banana").most_common(2)) # đếm sẵn, khỏi viết vòng lặp
print((date(2026, 12, 31) - date(2026, 1, 1)).days, "ngày")
```

```output
12.0 3.141592653589793
4
[('a', 3), ('n', 2)]
364 ngày
```

Những thư viện không có sẵn, như NumPy hay pandas, thì cài thêm bằng `pip install`. Trong khóa học này, khung code tự cài giúp bạn khi thấy dòng `import`.

## Đọc và ghi file

Biến nằm trên RAM, tắt chương trình là mất. Muốn giữ lại thì ghi ra file:

```python title="Ghi rồi đọc lại"
with open("ghi_chu.txt", "w", encoding="utf-8") as f:   # w: ghi mới
    f.write("Học ML mỗi ngày\n")
    f.write("Làm bài tập\n")

with open("ghi_chu.txt", encoding="utf-8") as f:        # mặc định là đọc
    for dong in f:
        print("->", dong.strip())
```

```output
-> Học ML mỗi ngày
-> Làm bài tập
```

- `with` lo việc đóng file cho bạn, kể cả khi giữa chừng có lỗi.
- `"\n"` là ký tự xuống dòng.
- **Luôn ghi `encoding="utf-8"`.** Trên Windows, bỏ nó đi là tiếng Việt có thể thành ký tự lạ.
- Chế độ `"w"` **xóa sạch file cũ** rồi mới ghi. Muốn ghi nối vào cuối thì dùng `"a"`.

### CSV và JSON: hai loại file bạn gặp nhiều nhất

**CSV** là bảng: mỗi dòng một hàng, các cột cách nhau bằng dấu phẩy. **JSON** là dữ liệu lồng nhau, nhìn giống hệt list và dict.

```python title="Đọc CSV, ghi JSON"
import csv
import json

with open("phong.csv", "w", encoding="utf-8", newline="") as f:
    f.write("quan,dien_tich,gia\nBình Thạnh,20,3.8\nGò Vấp,25,3.5\n")

with open("phong.csv", encoding="utf-8", newline="") as f:
    phong = list(csv.DictReader(f))      # mỗi hàng thành một dict
print(phong[0])

for p in phong:                          # đọc từ file ra thì mọi thứ là chữ
    p["gia"] = float(p["gia"])
print(json.dumps(phong[1], ensure_ascii=False))
```

```output
{'quan': 'Bình Thạnh', 'dien_tich': '20', 'gia': '3.8'}
{"quan": "Gò Vấp", "dien_tich": "25", "gia": 3.5}
```

Để ý `'3.8'` có dấu nháy: dữ liệu đọc từ CSV luôn là chuỗi, phải tự đổi sang số. [Bài về pandas](/lesson/du-lieu-voi-pandas) sẽ giúp bạn khỏi làm việc này bằng tay.

## Khi có chuyện: try, except

Dữ liệu thật luôn có chỗ bẩn. `try` cho phép bạn nói trước: nếu có lỗi loại này thì làm thế kia, đừng sập cả chương trình.

```python title="Dữ liệu bẩn"
tho = ["3.8", "4.5", "liên hệ", "", "5.2"]
gia, loi = [], []
for x in tho:
    try:
        gia.append(float(x))
    except ValueError:           # chỉ bắt đúng loại lỗi mình lường trước
        loi.append(x)
print(gia, "bỏ qua", len(loi), "dòng:", loi)
```

```output
[3.8, 4.5, 5.2] bỏ qua 2 dòng: ['liên hệ', '']
```

Đừng viết `except:` trống không. Nó nuốt mọi lỗi, kể cả lỗi do bạn gõ sai tên biến, rồi chương trình im lặng trả về kết quả sai. Lỗi hiện ra ầm ĩ còn dễ chịu hơn nhiều.

```video
{
  "title": "Python Tutorial: File Objects - Reading and Writing to Files",
  "source": "Corey Schafer",
  "youtubeId": "Uh2ebFW8OYM",
  "searchQuery": "Corey Schafer Python Tutorial: File Objects - Reading and Writing to Files",
  "length": "24:33",
  "lang": "en",
  "note": "Đọc và ghi file kỹ hơn, có phần đọc từng khúc cho file lớn."
}
```

## Class: khuôn đúc

Bạn muốn quản lý nhiều ví tiền. Mỗi ví có **dữ liệu** (chủ ví, số dư) và **hành động** (nạp, rút). Class là cái khuôn mô tả ví gồm những gì, từ đó đúc ra bao nhiêu cái ví cũng được:

```python title="Class ví tiền"
class ViTien:
    def __init__(self, chu, so_du=0):   # chạy khi tạo ví mới
        self.chu = chu
        self.so_du = so_du

    def nap(self, so_tien):
        self.so_du += so_tien

    def rut(self, so_tien):
        if so_tien > self.so_du:
            raise ValueError("Không đủ tiền")
        self.so_du -= so_tien


vi_an = ViTien("An", 100)
vi_binh = ViTien("Bình")
vi_an.rut(30)
vi_binh.nap(500)
print(vi_an.chu, vi_an.so_du, "|", vi_binh.chu, vi_binh.so_du)
```

```output
An 70 | Bình 500
```

- `ViTien` là khuôn, `vi_an` và `vi_binh` là hai **đối tượng** (object) đúc từ khuôn đó, mỗi cái có số dư riêng.
- `self` nghĩa là "chính cái ví này". Khi bạn gọi `vi_an.rut(30)`, Python tự điền `self` là `vi_an`.
- `__init__` chạy một lần lúc tạo, để đặt dữ liệu ban đầu.
- `raise` là chủ động báo lỗi: thà dừng lại còn hơn để số dư âm.

```video
{
  "title": "Lập Trình Hướng Đối Tượng Bằng PYTHON Trong 10 Phút | Cùng Các IDOL Giới Trẻ",
  "source": "Minh Hodler",
  "youtubeId": "KTg7XKvlgY8",
  "searchQuery": "Minh Hodler Lập Trình Hướng Đối Tượng Bằng PYTHON Trong 10 Phút Cùng Các IDOL Giới Trẻ",
  "length": "13:14",
  "lang": "vi",
  "note": "Lập trình hướng đối tượng trong 13 phút bằng tiếng Việt, ví dụ vui."
}
```

### Một "mô hình" trong 15 dòng

Bây giờ tới phần đáng công nhất. Mọi mô hình trong scikit-learn đều là class có hai phương thức: `fit` để học và `predict` để đoán. Hãy tự viết một cái. Mô hình này cực kỳ đơn giản: học giá thuê trung bình trên mỗi mét vuông.

```python title="Tự viết mô hình có fit và predict"
class GiaMoiMetVuong:
    """Đoán giá = diện tích x đơn giá trung bình học từ dữ liệu."""

    def fit(self, dien_tich, gia):
        self.don_gia_ = sum(gia) / sum(dien_tich)   # thứ học được
        return self

    def predict(self, dien_tich):
        return [round(x * self.don_gia_, 1) for x in dien_tich]


mo_hinh = GiaMoiMetVuong()
mo_hinh.fit([30, 45, 60, 75, 90], [6.0, 8.1, 9.8, 12.4, 13.7])
print("Đơn giá học được:", round(mo_hinh.don_gia_, 3), "triệu mỗi m2")
print("Căn 70 m2 và 100 m2:", mo_hinh.predict([70, 100]))
```

```output
Đơn giá học được: 0.167 triệu mỗi m2
Căn 70 m2 và 100 m2: [11.7, 16.7]
```

Dữ liệu vào `fit`, con số học được cất trong `self`, rồi `predict` dùng con số đó cho dữ liệu mới. Tới module 2, bạn viết hồi quy tuyến tính, cây quyết định hay k-means cũng theo đúng cái khuôn này, chỉ phần ruột khác đi. Dấu gạch dưới ở cuối `don_gia_` là quy ước của scikit-learn: tên có đuôi `_` là thứ học được từ dữ liệu.

## Hai cái bẫy phải biết

**Tham số mặc định là list hoặc dict.** Python chỉ tạo giá trị mặc định **một lần** lúc định nghĩa hàm, nên mọi lần gọi dùng chung một danh sách:

```python title="Danh sách mặc định bị dùng chung"
def them_sai(x, ds=[]):
    ds.append(x)
    return ds


def them_dung(x, ds=None):
    ds = [] if ds is None else ds      # mỗi lần gọi tạo danh sách mới
    ds.append(x)
    return ds


print(them_sai(1), them_sai(2))
print(them_dung(1), them_dung(2))
```

```output
[1, 2] [1, 2]
[1] [2]
```

Dòng đầu in ra hai danh sách giống hệt nhau, vì thật ra chỉ có một danh sách, và lần gọi thứ hai đã thêm số 2 vào chính nó. Quy tắc dễ nhớ: giá trị mặc định chỉ nên là số, chuỗi, `True`, `False` hoặc `None`.

**Đặt tên file trùng tên thư viện.** Lưu bài tập thành `random.py` hay `numpy.py`, rồi `import random` sẽ gọi nhầm chính file của bạn và báo lỗi khó hiểu. Đặt tên khác, ví dụ `bai_random.py`.

## Xem thêm bằng video

```video
{
  "title": "Python OOP Tutorial 1: Classes and Instances",
  "source": "Corey Schafer",
  "youtubeId": "ZDa-Z5JzLYM",
  "searchQuery": "Corey Schafer Python OOP Tutorial 1: Classes and Instances",
  "length": "15:24",
  "lang": "en",
  "note": "Class và đối tượng, đi từ code lặp lại tới class từng bước một."
}
```

## Kiểm tra hiểu bài

```quiz id="python-ham"
[
  {
    "id": "none",
    "prompt": "Hàm tính xong rồi `print(ket_qua)` nhưng không có return. Gọi `a = f(3)` thì `a` là gì?",
    "options": [
      { "text": "Giá trị vừa được in ra", "explanation": "print chỉ đưa chữ lên màn hình, không đưa giá trị ra ngoài hàm." },
      { "text": "None", "explanation": "Đúng. Hàm không có return thì trả về None.", "correct": true },
      { "text": "Báo lỗi vì thiếu return", "explanation": "Không bắt buộc phải có return, nên Python không báo lỗi." },
      { "text": "3", "explanation": "Đó là đầu vào, không phải kết quả." }
    ]
  },
  {
    "id": "sau-return",
    "prompt": "Trong một hàm, dòng `print(\"xong\")` nằm ngay sau `return x`, cùng mức thụt. Điều gì xảy ra?",
    "options": [
      { "text": "In ra xong rồi trả về x", "explanation": "Thứ tự là từ trên xuống, return chạy trước." },
      { "text": "Trả về x rồi in ra xong", "explanation": "Sau khi return, hàm đã kết thúc." },
      { "text": "Dòng print không bao giờ chạy", "explanation": "Đúng. return kết thúc hàm ngay lập tức.", "correct": true },
      { "text": "Python báo SyntaxError khi đọc file", "explanation": "Code sau return vẫn đúng ngữ pháp, chỉ là không chạy tới." }
    ]
  },
  {
    "id": "che-do-w",
    "prompt": "Bạn mở file kết quả cũ bằng `open(\"kq.csv\", \"w\")` để \"xem có gì trong đó\". Chuyện gì xảy ra?",
    "options": [
      { "text": "Đọc được nội dung bình thường", "explanation": "Chế độ w chỉ để ghi, gọi đọc sẽ báo lỗi." },
      { "text": "Báo lỗi vì file đã tồn tại", "explanation": "Muốn được cảnh báo như vậy phải dùng chế độ x." },
      { "text": "Nội dung cũ mất sạch ngay khi mở", "explanation": "Đúng. Chế độ w xóa trắng file rồi mới cho ghi. Muốn đọc thì để mặc định hoặc dùng r.", "correct": true },
      { "text": "Nội dung mới được nối vào cuối", "explanation": "Đó là chế độ a." }
    ]
  },
  {
    "id": "fit-predict",
    "prompt": "Trong class mô hình, vì sao `don_gia_` được cất vào `self` thay vì một biến thường trong hàm `fit`?",
    "options": [
      { "text": "Để chạy nhanh hơn, vì biến trong self nằm sẵn trên RAM", "explanation": "Tốc độ gần như không đổi. Biến thường cũng nằm trên RAM." },
      { "text": "Vì biến thường biến mất khi fit kết thúc, còn predict cần dùng lại nó", "explanation": "Đúng. self giữ dữ liệu của đối tượng giữa các lần gọi.", "correct": true },
      { "text": "Vì Python bắt mọi biến dùng bên trong một class đều phải có self", "explanation": "Biến tạm trong một phương thức không cần self." },
      { "text": "Để code bên ngoài class chỉ đọc được chứ không sửa được con số đó", "explanation": "Thuộc tính trong self vẫn sửa được từ bên ngoài." }
    ]
  }
]
```

**Bài tập nhỏ.** Viết class `ThongKe` với phương thức `them(x)` để thêm một số, và `trung_binh()` trả về trung bình các số đã thêm. Chưa có số nào thì trả về `None` thay vì sập.

````solution
```python title="Class ThongKe"
class ThongKe:
    def __init__(self):
        self.tong = 0
        self.dem = 0

    def them(self, x):
        self.tong += x
        self.dem += 1

    def trung_binh(self):
        if self.dem == 0:
            return None
        return self.tong / self.dem


tk = ThongKe()
print(tk.trung_binh())
for x in [7, 9, 8]:
    tk.them(x)
print(tk.trung_binh())
```

```output
None
8.0
```

Cách này chỉ giữ tổng và số lượng, không giữ lại từng số. Thêm một tỉ số cũng chỉ tốn hai ô nhớ. Đây là ý tưởng của **xử lý theo dòng** (streaming), và bạn sẽ gặp lại ở bài [Python cho ML](/lesson/python-cho-ml).
````

Bài cuối của chặng Python từ con số 0: [tư duy thuật toán](/lesson/tu-duy-thuat-toan), hay là cách viết code vừa đúng vừa nhanh.
