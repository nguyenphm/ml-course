Hai dòng sau trông giống hệt nhau:

```python no-run
so_may in danh_sach   # danh_sach là một list
so_may in tap_hop     # tap_hop là một set
```

Với một trăm nghìn khách hàng, dòng thứ hai nhanh hơn dòng thứ nhất hàng chục nghìn lần. Cùng dữ liệu, cùng câu hỏi, chỉ khác cách *xếp* dữ liệu.

Ở bài [tư duy thuật toán](/lesson/tu-duy-thuat-toan), bạn đã dùng `dict`, stack, queue và heap như những cái hộp có sẵn. Bài này mở nắp từng cái ra xem bên trong có gì, thêm vài cái mới, rồi trả lời câu hỏi quan trọng nhất: **gặp việc nào thì lấy hộp nào?** Đây cũng là phần lõi của vòng phỏng vấn lập trình.

## Bảng băm: biến khóa thành địa chỉ

Hãy đếm xem máy phải so sánh bao nhiêu lần:

```python title="Một câu hỏi, hai cách xếp"
class SoMay:
    """Số điện thoại biết đếm: mình bị đem ra so bao nhiêu lần?"""

    luot = 0

    def __init__(self, so: int) -> None:
        self.so = so

    def __eq__(self, khac: "SoMay") -> bool:
        SoMay.luot += 1
        return self.so == khac.so

    def __hash__(self) -> int:
        return hash(self.so)


khach = [SoMay(900_000_000 + 7 * i) for i in range(100_000)]
can_tim = SoMay(900_000_000 + 7 * 99_999)  # khách cuối cùng
for ten, hop in (("list", khach), ("set", set(khach))):
    SoMay.luot = 0
    co = can_tim in hop
    print(f"{ten:5s} có: {co}, sau {SoMay.luot:,} lần so")
```

```output
list  có: True, sau 100,000 lần so
set   có: True, sau 1 lần so
```

List phải hỏi từng người từ đầu tới cuối. Set thì đi thẳng tới đúng chỗ. Làm sao nó biết chỗ?

Hãy nghĩ tới dãy tủ gửi đồ. Thay vì mở từng ngăn, ta đặt ra một quy tắc: lấy tên khách, trộn các chữ cái thành một con số, chia lấy dư cho số ngăn, ra số mấy thì bỏ vào ngăn đó. Lúc tìm lại cũng tính y như vậy. Quy tắc trộn đó tên là **hàm băm** (hash function), và dãy tủ là **bảng băm** (hash table). `dict` và `set` của Python đều là bảng băm:

```python title="Tự làm một cái dict"
def bam(khoa: str) -> int:
    """Trộn từng chữ vào một con số. Đổi một chữ là số khác hẳn."""
    h = 2_166_136_261
    for chu in khoa:
        h = (h ^ ord(chu)) * 16_777_619 % 2**32
    return h


class BangBam:
    def __init__(self, biet_no: bool = True) -> None:
        self.ngan = [[] for _ in range(8)]
        self.dem, self.biet_no, self.so_lan_so = 0, biet_no, 0

    def ngan_cua(self, khoa: str) -> list:
        return self.ngan[bam(khoa) % len(self.ngan)]  # địa chỉ ngăn tủ

    def ghi(self, khoa: str, gia_tri) -> None:
        for cap in self.ngan_cua(khoa):
            if cap[0] == khoa:
                cap[1] = gia_tri  # khóa cũ: thay giá trị
                return
        self.ngan_cua(khoa).append([khoa, gia_tri])
        self.dem += 1
        if self.biet_no and self.dem > len(self.ngan):  # chật rồi
            cu = [cap for ngan in self.ngan for cap in ngan]
            self.ngan = [[] for _ in range(2 * len(self.ngan))]
            for cap in cu:
                self.ngan_cua(cap[0]).append(cap)  # ai cũng đổi địa chỉ

    def doc(self, khoa: str):
        for k, gia_tri in self.ngan_cua(khoa):
            self.so_lan_so += 1
            if k == khoa:
                return gia_tri
        raise KeyError(khoa)


for khoa in ("lan", "lam", "nal"):
    print(f"{khoa} -> {bam(khoa):,} -> ngăn {bam(khoa) % 8}")
print("số khóa   giữ 8 ngăn   biết nở thêm ngăn")
for n in (10, 100, 1_000, 10_000):
    trung_binh = []
    for biet_no in (False, True):
        bang = BangBam(biet_no)
        for i in range(n):
            bang.ghi(f"khach-{i}", i)
        assert all(bang.doc(f"khach-{i}") == i for i in range(n))
        trung_binh.append(bang.so_lan_so / n)
    print(f"{n:7,d} {trung_binh[0]:12.1f} {trung_binh[1]:12.2f}")
```

```output
lan -> 1,449,164,816 -> ngăn 0
lam -> 1,499,497,673 -> ngăn 1
nal -> 764,350,612 -> ngăn 4
số khóa   giữ 8 ngăn   biết nở thêm ngăn
     10          1.2         1.00
    100          6.8         1.28
  1,000         63.0         1.54
 10,000        625.5         1.25
```

Ba điều cần rút ra:

- **Hàm băm phải trộn đều.** "lan" và "lam" chỉ khác một chữ mà ra hai con số cách xa nhau. Hàm băm nào cứ dồn mọi thứ vào vài ngăn thì mất hết tác dụng.
- **Hai khóa rơi vào một ngăn là chuyện bình thường**, gọi là **va chạm** (collision). Mỗi ngăn vì vậy là một list nhỏ.
- **Phải biết nở ra.** Cột giữa cho thấy giữ nguyên 8 ngăn thì tìm chậm dần đúng như list. Cứ đầy là gấp đôi số ngăn thì mỗi lần tìm chỉ tốn hơn một lần so, dù có mười nghìn khóa. Lúc nở thì phải dọn cả nhà, nhưng chia đều ra cho mọi lần ghi trước đó thì vẫn rẻ.

Từ đó suy ra vài luật mà bạn từng thấy lạ. Khóa của `dict` phải là thứ *không đổi được*: nếu khóa là list, thêm một phần tử vào thì địa chỉ của nó đổi, và bạn không bao giờ tìm lại được nó. Đó là lý do Python báo `unhashable type: 'list'`. Còn `hash("lan")` của Python thì mỗi lần mở chương trình ra một số khác (để kẻ xấu không cố tình gây va chạm), nên đừng dùng nó để chia tập train và test, hãy dùng cách băm cố định ở bài [hệ sinh thái](/lesson/he-sinh-thai-mle).

```video
{
  "title": "Cấu trúc dữ liệu và thuật toán #20: Hash table, hash function | DS&A",
  "source": "Ông Dev",
  "youtubeId": "uKIFNzqX2a8",
  "searchQuery": "Ông Dev Cấu trúc dữ liệu và thuật toán 20 Hash table hash function DS A",
  "length": "17:01",
  "lang": "vi",
  "note": "Bảng băm và hàm băm bằng hình vẽ, giảng tiếng Việt."
}
```

```video
{
  "title": "Hash tables in 4 minutes",
  "source": "Michael Sambol",
  "youtubeId": "knV86FlSXJ8",
  "searchQuery": "Michael Sambol Hash tables in 4 minutes",
  "length": "3:52",
  "lang": "en",
  "note": "Bảng băm trong bốn phút, có cả cách xử lý va chạm."
}
```

## Xếp hàng, xếp chồng

### Bộ nhớ đệm: ai bị đuổi ra trước?

Gọi một mô hình lớn vừa chậm vừa tốn tiền, nên câu nào đã trả lời thì cất lại. Nhưng chỗ cất có hạn. Đầy rồi thì bỏ câu nào? Hãy thử hai luật trên 30.000 lượt hỏi, trong đó vài câu được hỏi rất nhiều còn phần lớn hiếm khi được hỏi, giống ngoài đời:

```python title="Bỏ cái vào lâu nhất, hay cái lâu không dùng?"
from collections import OrderedDict

import numpy as np

rng = np.random.default_rng(0)
hay_hoi = 1 / np.arange(1, 5001)  # câu thứ k được hỏi ít hơn câu đầu k lần
luot = rng.choice(5000, 30_000, p=hay_hoi / hay_hoi.sum()).tolist()


def ti_le_trung(suc: int, nho_lan_dung: bool) -> float:
    """Phần lượt hỏi có sẵn câu trả lời trong bộ đệm chứa suc mục."""
    dem, trung = OrderedDict(), 0
    for cau in luot:
        if cau in dem:
            trung += 1
            if nho_lan_dung:
                dem.move_to_end(cau)  # vừa dùng xong: xếp xuống cuối
        else:
            if len(dem) == suc:
                dem.popitem(last=False)  # hết chỗ: bỏ mục ở đầu
            dem[cau] = "câu trả lời"
    return trung / len(luot)


print("sức chứa   bỏ mục vào lâu nhất   bỏ mục lâu không dùng (LRU)")
for suc in (50, 250, 1000):
    print(f"{suc:8d} {ti_le_trung(suc, False):15.0%} "
          f"{ti_le_trung(suc, True):22.0%}")
```

```output
sức chứa   bỏ mục vào lâu nhất   bỏ mục lâu không dùng (LRU)
      50             29%                    34%
     250             50%                    55%
    1000             70%                    74%
```

**LRU** (least recently used) bỏ cái lâu không ai đụng tới, và thắng ở mọi kích thước. Để ý con số ở dòng đầu: chỉ cất 50 trong 5.000 câu mà đã đỡ được một phần ba số lượt gọi.

LRU cần hai việc cùng nhanh: tra một khóa, và nhấc một mục ở *giữa hàng* ra để đưa về cuối. `dict` lo việc đầu. Việc sau thì list làm rất chậm, vì rút một phần tử ở giữa là mọi phần tử phía sau phải dịch lên. Thứ làm được là **danh sách liên kết** (linked list): mỗi mục như một toa tàu, chỉ biết toa trước và toa sau nó là ai. Tháo một toa ra chỉ cần móc hai toa bên cạnh vào nhau. `OrderedDict` ở trên chính là `dict` cộng với một đoàn tàu như vậy. Bạn sẽ tự làm một cái trong bài tập [Bộ nhớ đệm LRU](/practice/bo-nho-dem-lru).

Đoàn tàu cũng có nhược điểm: muốn tới toa thứ 500 thì phải đi qua 499 toa trước đó. Vì vậy ngoài những việc tháo lắp như thế này, list bình thường gần như luôn nhanh hơn.

### Ngăn xếp biết giữ trật tự

Bạn đã dùng ngăn xếp để [khớp dấu ngoặc](/practice/ngoac-hop-le). Có một biến thể rất hay gặp khi phỏng vấn: **ngăn xếp đơn điệu** (monotonic stack). Câu hỏi mẫu: với mỗi ngày, bao lâu nữa mới có ngày bán chạy hơn?

Cách ngây thơ là đứng ở mỗi ngày rồi nhìn về sau, tốn $O(n^2)$. Cách hay hơn: giữ một chồng "những ngày đang chờ câu trả lời". Ngày mới tới, nó trả lời luôn cho mọi ngày bán ít hơn nó ở trên đỉnh chồng.

```python title="Mỗi ngày vào chồng một lần, ra một lần"
def ngay_dong_hon(ly: list[int]) -> list[int | None]:
    """Với mỗi ngày, bao nhiêu ngày sau mới có ngày bán nhiều hơn?"""
    kq, cho = [None] * len(ly), []  # cho: những ngày chưa có câu trả lời
    for ngay, ban in enumerate(ly):
        while cho and ly[cho[-1]] < ban:  # hôm nay trả lời cho họ
            truoc = cho.pop()
            kq[truoc] = ngay - truoc
        cho.append(ngay)
        print(f"ngày {ngay} bán {ban:3d}, còn chờ: {[ly[i] for i in cho]}")
    return kq


print(ngay_dong_hon([210, 180, 160, 190, 175, 240, 200]))
```

```output
ngày 0 bán 210, còn chờ: [210]
ngày 1 bán 180, còn chờ: [210, 180]
ngày 2 bán 160, còn chờ: [210, 180, 160]
ngày 3 bán 190, còn chờ: [210, 190]
ngày 4 bán 175, còn chờ: [210, 190, 175]
ngày 5 bán 240, còn chờ: [240]
ngày 6 bán 200, còn chờ: [240, 200]
[5, 2, 1, 2, 1, None, None]
```

Nhìn cột "còn chờ": lúc nào nó cũng giảm dần. Đó là chữ "đơn điệu". Mỗi ngày chỉ vào chồng một lần và ra một lần, nên dù có vòng `while` nằm trong vòng `for`, tổng cộng vẫn chỉ $O(n)$.

```video
{
  "title": "Cấu trúc dữ liệu & Giải thuật [05]: Ngăn xếp - Hàng Đợi (#Stack and #Queue)",
  "source": "The Brown Box",
  "youtubeId": "jYLW3E4EMyg",
  "searchQuery": "The Brown Box Cấu trúc dữ liệu Giải thuật 05 Ngăn xếp - Hàng Đợi Stack and Queue",
  "length": "6:29",
  "lang": "vi",
  "note": "Ngăn xếp và hàng đợi, giảng tiếng Việt, dành cho người mới."
}
```

```video
{
  "title": "Monotonic Stack in 6 minutes | LeetCode Pattern",
  "source": "AlgoMasterIO",
  "youtubeId": "DtJVwbbicjQ",
  "searchQuery": "AlgoMasterIO Monotonic Stack in 6 minutes LeetCode Pattern",
  "length": "6:38",
  "lang": "en",
  "note": "Ngăn xếp đơn điệu: dấu hiệu nhận biết và cách viết."
}
```

![Ba hình. Bên trái là lượng bán bảy ngày, mỗi ngày có mũi tên chỉ tới ngày đầu tiên bán nhiều hơn nó, hai ngày cuối không có mũi tên. Ở giữa là cây tìm kiếm của bảy khóa: thêm theo thứ tự xáo trộn thì cây thấp và xòe ra, thêm theo thứ tự tăng dần thì cây thành một sợi dây. Bên phải là bản đồ sáu kho với ba đường đi từ Bến Đá tới Nhà Ga: ít chặng nhất mất 34 phút, đi sâu trước mất 30 phút, ít phút nhất mất 24 phút.](/images/cau-truc-du-lieu.svg)

## Cây: mỗi bước bỏ đi một nửa

### Cây tìm kiếm

Bảng băm tìm rất nhanh, nhưng nó xáo tung thứ tự. Hỏi "đơn nào từ 200 tới 300 nghìn?" thì nó chịu. **Cây tìm kiếm nhị phân** (binary search tree) giữ được thứ tự: tại mỗi nút, nhỏ hơn rẽ trái, lớn hơn rẽ phải. Mỗi bước đi là bỏ được chừng một nửa số khóa còn lại.

```python title="Cùng 1.000 khóa, hai thứ tự thêm vào"
import random


def them(cay: dict | None, khoa: int) -> dict:
    """Nhỏ hơn rẽ trái, lớn hơn rẽ phải, tới chỗ trống thì đứng lại."""
    moi = {"khoa": khoa, "trai": None, "phai": None}
    if cay is None:
        return moi
    nut = cay
    while True:
        ben = "trai" if khoa < nut["khoa"] else "phai"
        if nut[ben] is None:
            nut[ben] = moi
            return cay
        nut = nut[ben]


def so_buoc(cay: dict, khoa: int) -> int:
    buoc, nut = 1, cay
    while nut["khoa"] != khoa:
        nut = nut["trai" if khoa < nut["khoa"] else "phai"]
        buoc += 1
    return buoc


ma = list(range(1000))
xao = random.Random(0).sample(ma, len(ma))
for ten, thu_tu in (("xáo trộn", xao), ("đã sắp xếp", ma)):
    cay = None
    for khoa in thu_tu:
        cay = them(cay, khoa)
    buoc = [so_buoc(cay, k) for k in ma]
    print(f"thêm vào theo thứ tự {ten:10s}: tìm mất trung bình "
          f"{sum(buoc) / 1000:.0f} bước, lâu nhất {max(buoc)}")
```

```output
thêm vào theo thứ tự xáo trộn  : tìm mất trung bình 12 bước, lâu nhất 21
thêm vào theo thứ tự đã sắp xếp: tìm mất trung bình 500 bước, lâu nhất 1000
```

Khóa vào lộn xộn thì chỉ mất chừng 12 bước. Khóa vào theo thứ tự tăng dần thì khóa nào cũng rẽ phải, cây biến thành một sợi dây, và ta quay lại đúng tốc độ của list. Mà ngoài đời, mã đơn hàng luôn tăng dần. Vì vậy các hệ quản trị cơ sở dữ liệu dùng loại cây **tự cân bằng**: thêm vào mà lệch thì xoay lại. [Chỉ mục trong SQL](/lesson/sql-tao-bang-va-chi-muc) là một cây như thế, mỗi nút chứa vài trăm khóa thay cho một, nên một tỉ dòng cũng chỉ cần bốn năm bước.

### Heap: cây nằm gọn trong một list

Heap chỉ hứa đúng một điều: **cha không bao giờ lớn hơn con**, nên số nhỏ nhất luôn ở đỉnh. Nó không cần nút hay mũi tên. Xếp cây vào list từ trên xuống, từ trái sang, thì con của ô `i` luôn nằm ở ô `2i + 1` và `2i + 2`:

```python title="Heap tự viết, đem so với heapq"
import heapq
import random


def them(dong: list[int], x: int) -> None:
    """Đặt x vào cuối, rồi đổi chỗ với cha cho tới khi cha không lớn hơn."""
    dong.append(x)
    i = len(dong) - 1
    while i > 0 and dong[(i - 1) // 2] > dong[i]:
        cha = (i - 1) // 2
        dong[i], dong[cha] = dong[cha], dong[i]
        i = cha


def lay_nho_nhat(dong: list[int]) -> int:
    """Lấy đỉnh, đưa số cuối lên thay, rồi cho nó chìm xuống đúng chỗ."""
    dong[0], dong[-1] = dong[-1], dong[0]
    nho, i = dong.pop(), 0
    while (con := 2 * i + 1) < len(dong):
        if con + 1 < len(dong) and dong[con + 1] < dong[con]:
            con += 1  # chọn đứa con nhỏ hơn
        if dong[i] <= dong[con]:
            break
        dong[i], dong[con] = dong[con], dong[i]
        i = con
    return nho


rng = random.Random(1)
cua_minh, cua_python = [], []
for _ in range(5000):
    if cua_minh and rng.random() < 0.45:
        assert lay_nho_nhat(cua_minh) == heapq.heappop(cua_python)
    else:
        x = rng.randrange(1000)
        them(cua_minh, x)
        heapq.heappush(cua_python, x)
print("5.000 lượt thêm và lấy: khớp heapq, còn", len(cua_minh), "số")

nho = []
for x in [50, 20, 70, 60, 30, 10]:
    them(nho, x)
print("sáu số nằm trong list:", nho)
```

```output
5.000 lượt thêm và lấy: khớp heapq, còn 554 số
sáu số nằm trong list: [10, 30, 20, 60, 50, 70]
```

Nhìn list ở dòng cuối: nó *không* được sắp xếp. 30 đứng trước 20, 60 đứng trước 50. Nhưng cha nào cũng không lớn hơn con. Heap lười đúng mức cần thiết: chỉ giữ vừa đủ trật tự để lấy số nhỏ nhất ra trong $O(\log n)$ bước.

Dùng khi nào? Khi dữ liệu chảy tới liên tục và bạn luôn cần "cái gấp nhất tiếp theo": lịch chạy tác vụ, tìm đường, giữ mười kết quả tốt nhất trong một trăm triệu kết quả.

```video
{
  "title": "HEAP/PRIORITY QUEUE hoạt động như thế nào? Chìa khóa cho bài toán: Tìm số lớn thứ K",
  "source": "TiCungBim DSA",
  "youtubeId": "x7UXHePmCkw",
  "searchQuery": "TiCungBim DSA HEAP PRIORITY QUEUE hoạt động như thế nào Chìa khóa cho bài toán Tìm số lớn thứ K",
  "length": "7:09",
  "lang": "vi",
  "note": "Heap hoạt động thế nào, kèm bài toán tìm số lớn thứ k."
}
```

```video
{
  "title": "What Is a Binary Heap?",
  "source": "Spanning Tree",
  "youtubeId": "AE5I0xACpZs",
  "searchQuery": "Spanning Tree What Is a Binary Heap",
  "length": "8:45",
  "lang": "en",
  "note": "Heap nhị phân bằng hoạt hình rất đẹp: thêm vào, lấy ra, và vì sao nằm vừa trong một mảng."
}
```

```video
{
  "title": "[CTDL và GT] Cây nhị phân tìm kiếm - BST - Trực quan dễ hiểu, cài đặt trên C++",
  "source": "Học Nhanh - Code Chuẩn",
  "youtubeId": "ZB52mweP7RU",
  "searchQuery": "Học Nhanh - Code Chuẩn CTDL và GT Cây nhị phân tìm kiếm - BST - Trực quan dễ hiểu cài đặt trên C",
  "length": "26:35",
  "lang": "vi",
  "note": "Cây nhị phân tìm kiếm: thêm, tìm, xóa. Code bằng C++ nhưng hình vẽ thì ngôn ngữ nào cũng hiểu."
}
```

### Trie: tìm theo phần đầu

Bạn gõ "hoc s", ô tìm kiếm gợi ý "hoc sinh". Danh sách có một triệu cụm từ, làm sao nhanh vậy? **Trie** là cây mà mỗi nhánh là một chữ (hoặc một tiếng), các từ có chung phần đầu thì đi chung đường. Làm bằng `dict` lồng nhau chỉ vài dòng. Đây là một công dụng gần với ML hơn: cắt câu tiếng Việt thành từ.

```python title="Cắt câu thành từ bằng trie"
def them_tu(cay: dict, tu: str) -> None:
    for tieng in tu.split():
        cay = cay.setdefault(tieng, {})  # chưa có nhánh thì mọc nhánh mới
    cay["$"] = True  # đánh dấu: tới đây là đủ một từ


def cat_tu(cay: dict, cau: str) -> list[str]:
    """Từ trái sang, lúc nào cũng lấy từ dài nhất có trong từ điển."""
    tieng, kq, dau = cau.split(), [], 0
    while dau < len(tieng):
        nut, cuoi = cay, dau + 1  # không có trong từ điển: lấy một tiếng
        for i in range(dau, len(tieng)):
            if tieng[i] not in nut:
                break
            nut = nut[tieng[i]]
            if "$" in nut:
                cuoi = i + 1
        kq.append("_".join(tieng[dau:cuoi]))
        dau = cuoi
    return kq


tu_dien = {}
for tu in ("học", "học sinh", "sinh học", "sinh viên", "giỏi",
           "trường đại học", "đại học"):
    them_tu(tu_dien, tu)
print(tu_dien["học"], tu_dien["trường"])
for cau in ("sinh viên trường đại học", "học sinh giỏi",
            "học sinh học sinh học"):
    print(cau, "->", cat_tu(tu_dien, cau))
```

```output
{'$': True, 'sinh': {'$': True}} {'đại': {'học': {'$': True}}}
sinh viên trường đại học -> ['sinh_viên', 'trường_đại_học']
học sinh giỏi -> ['học_sinh', 'giỏi']
học sinh học sinh học -> ['học_sinh', 'học_sinh', 'học']
```

Hai câu đầu cắt đúng. Câu thứ ba thì hỏng: đúng ra phải là "học_sinh học sinh_học". Lấy từ dài nhất từ trái sang là một quy tắc *tham lam*, và nó không nhìn thấy phần sau của câu. Đó là lý do công cụ tách từ thật phải học từ dữ liệu. Dù vậy, trie vẫn nằm trong ruột nhiều bộ [tách token](/lesson/llm-va-fine-tuning), vì nó trả lời rất nhanh câu hỏi "có những token nào bắt đầu ở đây?".

```video
{
  "title": "Data Structures: Tries",
  "source": "HackerRank",
  "youtubeId": "zIjfhVPRZCg",
  "searchQuery": "HackerRank Data Structures Tries",
  "length": "4:55",
  "lang": "en",
  "note": "Trie dùng để gợi ý danh bạ điện thoại, từ ý tưởng tới code."
}
```

## Đồ thị: một vòng lặp, ba thuật toán

Bản đồ, mạng bạn bè, các [bước của một pipeline](/lesson/pipeline-va-experiment-tracking) đều là **đồ thị** (graph): những điểm, và những đường nối giữa chúng. Cách lưu đơn giản nhất là `dict`: mỗi điểm kèm danh sách hàng xóm.

Đi khắp đồ thị luôn theo một khuôn: có một cái hộp đựng những chỗ sẽ tới, lấy một chỗ ra, bỏ hàng xóm của nó vào, lặp lại. Điều thú vị là chỉ cần **đổi cái hộp** thì ra một thuật toán khác:

```python title="Đổi hộp là đổi thuật toán"
import heapq
from collections import deque

PHUT = {  # số phút đi giữa các kho
    "Bến Đá": {"Chợ Cũ": 25, "Gò Sen": 6},
    "Gò Sen": {"Hàng Me": 5, "Lò Gốm": 9},
    "Hàng Me": {"Chợ Cũ": 4, "Lò Gốm": 8},
    "Lò Gốm": {"Nhà Ga": 15},
    "Chợ Cũ": {"Nhà Ga": 9},
    "Nhà Ga": {},
}
HOP = {  # tên: (tạo hộp rỗng, bỏ vào, lấy ra)
    "queue": (deque, deque.append, deque.popleft),
    "stack": (list, list.append, list.pop),
    "heap": (list, heapq.heappush, heapq.heappop),
}


def tim(dau: str, dich: str, ten_hop: str) -> tuple[int, list[str]]:
    tao, bo_vao, lay_ra = HOP[ten_hop]
    cho, da_toi = tao(), set()
    bo_vao(cho, (0, [dau]))
    while cho:
        phut, duong = lay_ra(cho)  # chỗ duy nhất ba thuật toán khác nhau
        kho = duong[-1]
        if kho == dich:
            return phut, duong
        if kho in da_toi:
            continue
        da_toi.add(kho)
        for ke, them in PHUT[kho].items():
            bo_vao(cho, (phut + them, duong + [ke]))


for ten_hop in HOP:
    phut, duong = tim("Bến Đá", "Nhà Ga", ten_hop)
    print(f"{ten_hop:6s}{phut:3d} phút, {len(duong) - 1} chặng:",
          " > ".join(duong))
```

```output
queue  34 phút, 2 chặng: Bến Đá > Chợ Cũ > Nhà Ga
stack  30 phút, 3 chặng: Bến Đá > Gò Sen > Lò Gốm > Nhà Ga
heap   24 phút, 4 chặng: Bến Đá > Gò Sen > Hàng Me > Chợ Cũ > Nhà Ga
```

- Hộp là **queue**: đi rộng trước (**BFS**). Loang đều ra như gợn nước, nên đường tìm thấy đầu tiên là đường *ít chặng nhất*.
- Hộp là **stack**: đi sâu trước (**DFS**). Đi tới cùng một ngả rồi mới quay lại. Đường tìm được không có gì đặc biệt, nhưng cách này gọn, tốn ít bộ nhớ, và hợp với những câu hỏi như "có vòng lặp nào không?".
- Hộp là **heap**: luôn đi tiếp từ chỗ *gần nhất tính tới giờ*. Đây là thuật toán **Dijkstra**, cho đường *ít phút nhất*, miễn là không có đoạn đường nào mang số âm.

Ít chặng nhất mất 34 phút, trong khi đường bốn chặng chỉ mất 24. Chọn sai hộp là trả lời sai câu hỏi.

Dòng `if kho in da_toi: continue` trông nhỏ mà không được quên. Thiếu nó, gặp một vòng tròn là chương trình đi mãi.

```video
{
  "title": "DFS - DEPTH FIRST SEARCH và BFS - BREADTH FIRST SEARCH giải thích trực quan với ví dụ thực tế!",
  "source": "TiCungBim DSA",
  "youtubeId": "gcgaPeJSRU8",
  "searchQuery": "TiCungBim DSA DFS - DEPTH FIRST SEARCH và BFS - BREADTH FIRST SEARCH giải thích trực quan với ví dụ thực tế",
  "length": "20:29",
  "lang": "vi",
  "note": "BFS và DFS trên cùng một bản đồ, có ví dụ thực tế."
}
```

### Ai cùng nhóm với ai?

Câu hỏi cuối: bạn có mười tấm ảnh và một danh sách các cặp gần giống nhau. Có bao nhiêu nhóm? Ảnh 0 giống ảnh 4, ảnh 4 giống ảnh 7, vậy cả ba cùng nhóm. **Union-find** giải việc này bằng một ý rất đời thường: mỗi nhóm bầu một trưởng nhóm, và gộp hai nhóm là cho trưởng nhóm này nhận người kia làm sếp.

```python title="Gộp ảnh trùng thành nhóm"
from collections import defaultdict

cha = list(range(10))  # mười ảnh, lúc đầu ảnh nào cũng là nhóm riêng


def goc(x: int) -> int:
    """Đi ngược lên tới trưởng nhóm, tiện tay rút ngắn đường đi."""
    while cha[x] != x:
        cha[x] = cha[cha[x]]
        x = cha[x]
    return x


# máy báo: hai ảnh này gần như giống hệt nhau
for a, b in [(0, 4), (4, 7), (2, 3), (8, 9), (3, 8), (7, 0)]:
    cha[goc(a)] = goc(b)

nhom = defaultdict(list)
for anh in range(10):
    nhom[goc(anh)].append(anh)
print(len(nhom), "nhóm:", list(nhom.values()))
```

```output
5 nhóm: [[0, 4, 7], [1], [2, 3, 8, 9], [5], [6]]
```

Bước này không phải trò chơi. Ảnh gần trùng mà nằm một tấm ở tập train, một tấm ở tập test thì điểm của mô hình là điểm ảo. Chia tập theo *nhóm* thay vì theo từng ảnh là tránh được. Trong [dự án ảnh](/lesson/du-an-anh) bạn sẽ gặp đúng chuyện này.

```video
{
  "title": "Union Find in 5 minutes — Data Structures & Algorithms",
  "source": "Potato Coders",
  "youtubeId": "ayW5B2W9hfo",
  "searchQuery": "Potato Coders Union Find in 5 minutes Data Structures Algorithms",
  "length": "5:46",
  "lang": "en",
  "note": "Union-find trong năm phút, có cả mẹo rút ngắn đường đi."
}
```

## Chọn hộp nào?

| Bạn cần | Dùng | Trong Python | Mỗi thao tác tốn |
|---|---|---|---|
| Lấy theo vị trí, đi từ đầu tới cuối | mảng | `list`, `np.ndarray` | $O(1)$, thêm vào giữa thì $O(n)$ |
| "Đã thấy chưa?", tra theo khóa | bảng băm | `set`, `dict` | $O(1)$ trung bình |
| Vào sau ra trước | stack | `list` | $O(1)$ |
| Vào trước ra trước | queue | `collections.deque` | $O(1)$ |
| Luôn cần cái nhỏ nhất | heap | `heapq` | $O(\log n)$ |
| Tìm trong khoảng, giữ thứ tự | mảng đã xếp hoặc cây cân bằng | `bisect`, chỉ mục SQL | tìm $O(\log n)$ |
| Tìm theo phần đầu của chữ | trie | `dict` lồng nhau | theo độ dài từ khóa |
| Ai nối với ai | đồ thị | `dict` các hàng xóm | duyệt hết: số điểm cộng số đường |
| Gộp nhóm, hỏi cùng nhóm | union-find | mười dòng tự viết | gần như $O(1)$ |

Ba lỗi hay gặp nhất trong code thật đều nằm ở bảng này: dùng `x in danh_sach` bên trong một vòng lặp, dùng `list.pop(0)` làm hàng đợi (mỗi lần tốn $O(n)$, hãy dùng `deque`), và gọi `sorted()` sau mỗi lần thêm một phần tử thay vì dùng heap.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "cham",
    "prompt": "Đoạn code duyệt 200.000 đơn hàng, mỗi đơn kiểm tra `if khach in khach_vip`, với `khach_vip` là list 50.000 người. Sửa thế nào là hợp lý nhất?",
    "options": [
      { "text": "Sắp xếp danh sách đơn hàng theo tên khách trước khi duyệt", "explanation": "Mỗi lần kiểm tra vẫn phải dò cả list 50.000 người." },
      { "text": "Đổi `khach_vip` thành `set` một lần, trước vòng lặp", "explanation": "Đúng. Tốn 50.000 bước để tạo set, rồi mỗi lần hỏi chỉ một bước. Từ hàng tỉ phép so còn vài trăm nghìn.", "correct": true },
      { "text": "Viết `set(khach_vip)` ngay trong câu `if` ở mỗi vòng", "explanation": "Tạo lại set 200.000 lần còn chậm hơn cả cách cũ." },
      { "text": "Chuyển cả hai sang mảng NumPy rồi giữ nguyên vòng lặp", "explanation": "Toán tử `in` trên mảng NumPy vẫn dò từ đầu tới cuối." }
    ]
  },
  {
    "id": "hop",
    "prompt": "Bạn cần đường đi ít *chặng* nhất giữa hai người trong mạng bạn bè, mọi mối quan hệ như nhau. Dùng gì?",
    "options": [
      { "text": "DFS với stack, dừng ở lần đầu tiên gặp người cần tìm", "explanation": "DFS tìm được *một* đường, có thể vòng vèo rất xa." },
      { "text": "Sắp xếp mọi người theo số bạn rồi đi từ người nhiều bạn nhất", "explanation": "Người nhiều bạn không nhất thiết nằm trên đường ngắn nhất." },
      { "text": "Union-find để biết hai người có cùng nhóm", "explanation": "Nó chỉ cho biết có đường nối hay không, không cho biết đường nào." },
      { "text": "BFS với queue, dừng ở lần đầu tiên gặp người cần tìm", "explanation": "Đúng. BFS loang từng vòng, nên lần gặp đầu tiên là vòng gần nhất.", "correct": true }
    ]
  },
  {
    "id": "khoa",
    "prompt": "Vì sao Python không cho dùng list làm khóa của `dict`?",
    "options": [
      { "text": "List đổi nội dung được, đổi xong thì địa chỉ băm cũng đổi", "explanation": "Đúng. Mục cũ nằm ở ngăn cũ, còn bạn đi tìm ở ngăn mới. Dùng tuple thay thế.", "correct": true },
      { "text": "List tốn nhiều bộ nhớ hơn so với các kiểu dữ liệu khác", "explanation": "Bộ nhớ không phải lý do. Chuỗi rất dài vẫn làm khóa được." },
      { "text": "List có thể chứa phần tử trùng nhau, làm khóa bị trùng", "explanation": "Tuple cũng chứa phần tử trùng nhau mà vẫn làm khóa được." },
      { "text": "List không có thứ tự nên không so sánh được với nhau", "explanation": "List có thứ tự và so sánh được." }
    ]
  },
  {
    "id": "heap",
    "prompt": "Dịch vụ nhận 100 triệu điểm số chảy qua, chỉ cần giữ 10 điểm cao nhất. Cách nào vừa nhanh vừa ít tốn bộ nhớ?",
    "options": [
      { "text": "Lưu hết vào list, cuối cùng gọi `sorted()` rồi lấy 10 phần tử", "explanation": "Đúng kết quả, nhưng phải chứa cả 100 triệu số trong bộ nhớ." },
      { "text": "Dùng `dict` đếm số lần xuất hiện của từng điểm số", "explanation": "Đếm được, nhưng không cho biết điểm nào cao nhất, và vẫn phình to." },
      { "text": "Heap 10 phần tử, số mới lớn hơn đỉnh thì thay đỉnh", "explanation": "Đúng. Đỉnh là số nhỏ nhất trong 10 số đang giữ. Bộ nhớ chỉ 10 ô.", "correct": true },
      { "text": "Cây tìm kiếm chứa tất cả, rồi đi về phía phải cùng", "explanation": "Tìm nhanh, nhưng vẫn phải chứa cả 100 triệu nút." }
    ]
  }
]
```

### Bài tập

Thiết kế một **bảng xếp hạng** cho trò chơi: `cong(ten, them)` cộng điểm cho một người, `dau_bang(k)` trả về `k` người cao điểm nhất. Có một triệu người chơi, điểm đổi liên tục. Sắp xếp lại một triệu người sau mỗi lần cộng điểm thì quá chậm. Bạn ghép những cái hộp nào lại với nhau?

````solution title="Lời giải"
Dùng hai hộp: `dict` giữ điểm hiện tại của từng người, và heap giữ thứ hạng. Khó ở chỗ heap không cho sửa một phần tử nằm giữa. Mẹo là **khỏi sửa**: điểm đổi thì cứ bỏ thêm một mục mới vào heap. Lúc lấy ra, mục nào không khớp với điểm trong `dict` là mục cũ, vứt đi.

```python title="dict cộng heap, xóa muộn"
import heapq


class BangXepHang:
    def __init__(self) -> None:
        self.diem: dict[str, int] = {}
        self.dong: list[tuple[int, str]] = []  # (-điểm, tên)

    def cong(self, ten: str, them: int) -> None:
        self.diem[ten] = self.diem.get(ten, 0) + them
        heapq.heappush(self.dong, (-self.diem[ten], ten))

    def dau_bang(self, k: int) -> list[tuple[str, int]]:
        kq, con_dung = [], []
        while self.dong and len(kq) < k:
            am, ten = heapq.heappop(self.dong)
            if self.diem[ten] == -am and (ten, -am) not in kq:
                kq.append((ten, -am))
                con_dung.append((am, ten))
            # điểm cũ rồi thì thôi, vứt luôn
        for muc in con_dung:
            heapq.heappush(self.dong, muc)
        return kq


bang = BangXepHang()
for ten, them in [("Lan", 30), ("Minh", 50), ("Hà", 20), ("Lan", 40),
                  ("Hà", 10), ("Minh", 5)]:
    bang.cong(ten, them)
print(bang.dau_bang(2), "| heap còn", len(bang.dong), "mục")
print(bang.dau_bang(3))
```

```output
[('Lan', 70), ('Minh', 55)] | heap còn 6 mục
[('Lan', 70), ('Minh', 55), ('Hà', 30)]
```

Mẹo này tên là **xóa muộn** (lazy deletion). Cộng điểm chỉ tốn $O(\log n)$. Mỗi mục cũ chỉ bị vứt đúng một lần, nên công dọn rác chia đều ra cũng rẻ. Nếu trò chơi chạy nhiều tháng và người đứng cuối đổi điểm liên tục, rác sẽ dồn lại trong heap, khi đó dựng lại heap từ `dict` một lần mỗi đêm là xong.

Phỏng vấn viên rất thích kiểu câu hỏi này, vì không có cái hộp nào làm được hết. Câu trả lời tốt luôn bắt đầu bằng: "cần những thao tác nào, thao tác nào được gọi nhiều nhất?".
````

Luyện thêm có chấm tự động: [Đảo một đoàn tàu](/practice/dao-doan-tau), [Cây này xếp đúng luật chưa?](/practice/cay-dung-luat), [Gợi ý khi đang gõ](/practice/goi-y-khi-go), [Ba hồ sơ, một người](/practice/gop-khach), [Robot trong kho](/practice/robot-trong-kho), [Đoạn ngày đúng chỉ tiêu](/practice/doan-dung-chi-tieu), [Trung vị của dòng số](/practice/trung-vi-chay) và [Tấm quảng cáo lớn nhất](/practice/bang-quang-cao).

Bài tiếp theo, [Python nâng cao](/lesson/python-nang-cao), dạy cách viết code chờ mười nơi cùng lúc, đọc file to hơn bộ nhớ, và tìm đúng dòng đang làm chương trình chậm.
