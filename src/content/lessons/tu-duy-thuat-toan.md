## Cùng một việc, một người xong trong một giây, một người mất cả năm

Tìm tên "Nguyễn Văn Tám" trong danh bạ giấy một triệu người, xếp theo thứ tự chữ cái.

- **Cách 1:** lật từ trang đầu, đọc từng tên. Xui thì đọc hết một triệu tên.
- **Cách 2:** mở giữa quyển, thấy chữ L, biết ngay chữ N ở nửa sau. Mở giữa nửa sau, lại loại được một nửa. Chỉ khoảng **20 lần mở** là tới.

Cả hai cách đều đúng. Nhưng một bên là một triệu bước, một bên là 20 bước. Máy nhanh gấp mười cũng không cứu được người chọn cách 1.

**Thuật toán** (algorithm) là một dãy bước rõ ràng để giải một bài toán. **Tư duy thuật toán** là thói quen tự hỏi trước khi gõ code: *dữ liệu lớn lên thì cách này còn chạy nổi không, và có cách nào bớt việc thừa không?*

Bạn cần nó vì hai lý do. Dữ liệu ML thường có hàng triệu dòng, cách làm vụng về sẽ chạy cả tuần. Và gần như công ty nào cũng hỏi thuật toán khi phỏng vấn, đó là lý do trang LeetCode tồn tại.

```video
{
  "title": "Big O Notation là gì? - Hiểu về độ phức tạp của thuật toán",
  "source": "TiCungBim DSA",
  "youtubeId": "H3cYspcoSaA",
  "searchQuery": "TiCungBim DSA Big O Notation là gì - Hiểu về độ phức tạp của thuật toán",
  "length": "19:44",
  "lang": "vi",
  "note": "Giải thích độ phức tạp thuật toán và ký hiệu Big O bằng tiếng Việt."
}
```

## Đếm số bước

Đo bằng đồng hồ thì kết quả thay đổi theo máy. Người ta đếm **số bước** cơ bản, và hỏi nó lớn lên thế nào khi dữ liệu lớn lên.

```python title="Đếm số lần so sánh"
def tim_lan_luot(ds, x):
    buoc = 0
    for v in ds:
        buoc += 1
        if v == x:
            break
    return buoc


def tim_nhi_phan(ds, x):
    trai, phai, buoc = 0, len(ds) - 1, 0
    while trai <= phai:
        buoc += 1
        giua = (trai + phai) // 2
        if ds[giua] == x:
            break
        if ds[giua] < x:
            trai = giua + 1        # x nằm ở nửa phải
        else:
            phai = giua - 1        # x nằm ở nửa trái
    return buoc


for n in [10, 1_000, 100_000, 1_000_000]:
    ds = list(range(n))
    print(f"n = {n:>9,}: lần lượt {tim_lan_luot(ds, n - 1):>9,} bước,"
          f" nhị phân {tim_nhi_phan(ds, n - 1):>2} bước")
```

```output
n =        10: lần lượt        10 bước, nhị phân  4 bước
n =     1,000: lần lượt     1,000 bước, nhị phân 10 bước
n =   100,000: lần lượt   100,000 bước, nhị phân 17 bước
n = 1,000,000: lần lượt 1,000,000 bước, nhị phân 20 bước
```

Dữ liệu tăng 10 lần thì cách lần lượt cũng tăng 10 lần. Cách nhị phân thì chỉ thêm ba bốn bước, vì mỗi bước loại được một nửa. Đổi lại, nó đòi dữ liệu **phải sắp xếp sẵn**.

### Big-O: cách nói gọn về tốc độ tăng

Người ta viết $O(n)$ để nói rằng số bước tăng cùng nhịp với $n$, trong đó $n$ là kích thước dữ liệu. Ký hiệu này bỏ qua hằng số: $3n + 10$ bước vẫn gọi là $O(n)$, vì khi $n$ là một triệu thì phần nhân 3 và cộng 10 không đổi được bản chất câu chuyện.

| Ký hiệu | Đọc là | Ví dụ | $n$ = 1.000 | $n$ = 1.000.000 |
|---|---|---|---|---|
| $O(1)$ | hằng số | tra dict, lấy `a[5]` | 1 | 1 |
| $O(\log n)$ | logarit | tìm nhị phân | 10 | 20 |
| $O(n)$ | tuyến tính | cộng dồn, tìm lớn nhất | 1.000 | 1.000.000 |
| $O(n \log n)$ | | sắp xếp | 10.000 | 20.000.000 |
| $O(n^2)$ | bậc hai | hai vòng lặp lồng nhau | 1.000.000 | 1.000 tỉ |
| $O(2^n)$ | mũ | thử mọi tổ hợp | không đếm nổi | không đếm nổi |

$\log n$ ở đây là số lần chia đôi $n$ cho tới khi còn 1. Một triệu chia đôi khoảng 20 lần là hết.

![Số bước theo số phần tử n từ 1 tới 40. Đường n bình phương vọt lên khỏi khung, n log n tăng vừa, n và log n gần như nằm sát đáy.](/images/so-buoc-theo-n.svg)

Quy đổi ra thời gian cho dễ hình dung: Python thuần làm được cỡ vài chục triệu bước đơn giản mỗi giây. Vậy $O(n^2)$ với $n$ bằng một triệu cần khoảng nửa ngày tới một ngày, còn $O(n \log n)$ chỉ cần một hai giây.

### Ba cách nhìn nhanh ra Big-O

1. Một vòng lặp đi hết dữ liệu là $O(n)$. Hai vòng **lồng nhau** là $O(n^2)$. Hai vòng **nối tiếp nhau** vẫn là $O(n)$.
2. Mỗi bước loại đi một nửa là $O(\log n)$.
3. Coi chừng việc ẩn bên trong: `x in ds` với list là cả một vòng lặp. Đặt nó trong vòng lặp khác là thành $O(n^2)$ mà không hay.

## Bốn chiêu đầu tiên

Bốn chiêu này đủ để giải khoảng một nửa số bài tập ở cuối bài, trong đó có bảy trên chín bài mức dễ.

### Chiêu 1: nhớ lại những gì đã thấy

Bài kinh điển số 1 trên LeetCode: cho danh sách số và một đích, tìm hai số có tổng bằng đích. Cách nghĩ ngay ra là thử mọi cặp, tốn $O(n^2)$.

Bây giờ hãy nghĩ như người bán hàng. Trong tay bạn là số 7, đích là 10, vậy bạn cần số 3. Câu hỏi là: *mình đã gặp số 3 chưa?* Nếu đi tới đâu ghi vào dict tới đó thì trả lời được ngay:

```python title="Hai số có tổng bằng đích"
def hai_so(ds, dich):
    da_gap = {}                       # số -> vị trí của nó
    for i, x in enumerate(ds):
        can = dich - x
        if can in da_gap:             # tra dict: O(1)
            return da_gap[can], i
        da_gap[x] = i
    return None


print(hai_so([4, 9, 3, 7], 10))
```

```output
(2, 3)
```

`enumerate` cho ra cả vị trí lẫn giá trị trong mỗi vòng. Từ $O(n^2)$ xuống $O(n)$, cái giá phải trả là thêm một dict. **Đổi bộ nhớ lấy thời gian** là chiêu được dùng nhiều nhất.

### Chiêu 2: sắp xếp trước đã

Nhiều bài rối trở nên dễ khi dữ liệu có thứ tự: tìm hai số gần nhau nhất, [gộp các khoảng thời gian](/practice/gop-khoang-thoi-gian) trùng nhau, tìm trung vị. Sắp xếp tốn $O(n \log n)$, thường rẻ hơn nhiều so với so sánh mọi cặp.

### Chiêu 3: chia nhỏ rồi gọi lại chính mình

Hàm **đệ quy** (recursion) là hàm gọi lại chính nó trên bài toán nhỏ hơn. Muốn không gọi mãi thì phải có **điểm dừng**.

```python title="Đệ quy: tính tổng mọi số trong list lồng nhau"
def tong(x):
    if isinstance(x, int):            # điểm dừng: chỉ còn một số
        return x
    return sum(tong(con) for con in x)   # giải từng phần rồi cộng lại


print(tong([1, [2, 3], [4, [5, 6]]]))
```

```output
21
```

Đọc hàm đệ quy, hãy tin rằng lời gọi bên trong đã làm đúng việc của nó, rồi chỉ kiểm tra hai điều: điểm dừng có đúng không, và phần ghép kết quả có đúng không. Cây quyết định ở module 2 được xây đúng bằng cách này.

### Chiêu 4: đừng tính lại cái đã tính

Bạn leo cầu thang $n$ bậc, mỗi lần bước 1 hoặc 2 bậc. Có bao nhiêu cách? Bước cuối cùng hoặc là 1 bậc, hoặc là 2 bậc, nên số cách của $n$ bằng số cách của $n - 1$ cộng số cách của $n - 2$. Viết thẳng ra bằng đệ quy thì cùng một bậc bị tính lại hàng nghìn lần. Nhớ lại kết quả thì mỗi bậc chỉ tính một lần:

```python title="Đệ quy ngây thơ và quy hoạch động"
so_lan_goi = 0


def ngay_tho(n):
    global so_lan_goi
    so_lan_goi += 1
    return 1 if n <= 1 else ngay_tho(n - 1) + ngay_tho(n - 2)


def co_nho(n):
    a, b = 1, 1                       # số cách cho bậc 0 và bậc 1
    for _ in range(n - 1):
        a, b = b, a + b               # chỉ cần nhớ hai kết quả gần nhất
    return b


print("Kết quả:", ngay_tho(25), co_nho(25))
print("Số lần gọi khi không nhớ:", f"{so_lan_goi:,}", "so với 24 vòng lặp")
```

```output
Kết quả: 121393 121393
Số lần gọi khi không nhớ: 242,785 so với 24 vòng lặp
```

Cách này có cái tên kêu là **quy hoạch động** (dynamic programming). Ý tưởng chỉ có vậy: chia thành bài nhỏ, nhớ kết quả bài nhỏ. Thuật toán backpropagation huấn luyện mạng nơ-ron cũng dựa trên đúng ý này.

```video
{
  "title": "Giải Thuật Nâng Cao: Quy Hoạch Động (Dynamic Programming)",
  "source": "Học Giải Thuật Cùng HPN",
  "youtubeId": "T91c6bCP6oA",
  "searchQuery": "Học Giải Thuật Cùng HPN Giải Thuật Nâng Cao: Quy Hoạch Động (Dynamic Programming)",
  "length": "7:18",
  "lang": "vi",
  "note": "Quy hoạch động bằng hình chuyển động, bảy phút, tiếng Việt."
}
```

## Những chiêu gặp sau

Các bài tập còn lại cần thêm vài kỹ thuật nữa. Đọc lướt một lượt để biết **tên** và biết **khi nào cần tới**. Chưa hiểu hết cũng không sao, gặp bài nào thì quay lại đúng mục đó.

- **Hai con trỏ** (two pointers). Dấu hiệu: list đã sắp xếp, hoặc phải chọn ra một cặp. Đặt hai chỉ số, ví dụ một ở đầu và một ở cuối. Mỗi bước chỉ dịch một bên, miễn là chắc chắn không bỏ sót đáp án. Thử với [Trộn hai list](/practice/tron-hai-list) và [Bình chứa nhiều nước nhất](/practice/binh-chua-nuoc).
- **Cửa sổ trượt** (sliding window). Dấu hiệu: "đoạn liên tiếp dài nhất", "k ngày liền nhau". Giữ một khung có mép trái và mép phải, trượt khung đi thay vì tính lại từ đầu. Thử với [Đoạn dài nhất không lặp ký tự](/practice/chuoi-con-khong-lap).
- **Một lượt đi, một lượt về.** Dấu hiệu: mỗi vị trí cần biết về mọi thứ đứng trước nó *và* mọi thứ đứng sau nó. Dồn kết quả từ trái sang, rồi dồn thêm từ phải về. Thử với [Tích của mọi phần tử khác](/practice/tich-tru-chinh-no).
- **Ngăn xếp** (stack). Dấu hiệu: thứ gì đó mở ra rồi đóng lại, lồng vào nhau. Vào sau thì ra trước, như chồng đĩa. Thử với [Dấu ngoặc có khớp không?](/practice/ngoac-hop-le).
- **Hàng đợi** (queue). Dấu hiệu: làm lần lượt từng lớp, hoặc việc này xong thì mở khóa việc kia. Vào trước thì ra trước, như xếp hàng mua vé. Thử với [Duyệt cây theo từng tầng](/practice/duyet-cay-theo-tang) và [Xếp thứ tự môn học](/practice/thu-tu-mon-hoc).
- **Loang** (duyệt đồ thị). Dấu hiệu: lưới ô vuông, bản đồ, mạng quan hệ. Từ một ô, ghi các ô kề chưa thăm vào danh sách chờ, rồi lấy từng ô ra làm tiếp cho tới khi hết. Lấy từ cuối danh sách là đi sâu trước (DFS), lấy từ đầu là đi rộng trước (BFS). Thử với [Đếm số hòn đảo](/practice/dem-hon-dao).
- **Heap** (đống). Dấu hiệu: "k phần tử lớn nhất", hoặc lúc nào cũng cần lấy cái nhỏ nhất. Lấy ra và thêm vào đều chỉ tốn $O(\log n)$, khỏi phải sắp xếp lại. Thử với [Số lớn thứ k](/practice/lon-thu-k) và [Tin nhắn lan tới mọi máy](/practice/duong-di-ngan-nhat).
- **Tổng dồn** (prefix sum). Dấu hiệu: phải hỏi tổng của rất nhiều đoạn liên tiếp. Ghi sẵn tổng từ đầu tới từng vị trí, rồi tổng một đoạn chỉ còn là một phép trừ. Thử với [Đoạn ngày đúng chỉ tiêu](/practice/doan-dung-chi-tieu).
- **Tìm nhị phân trên đáp án.** Dấu hiệu: hỏi "nhỏ nhất bao nhiêu thì đủ", và đưa một con số ra thì kiểm tra được ngay nó đủ hay chưa. Đoán số ở giữa, đủ rồi thì thử nhỏ hơn, chưa đủ thì thử lớn hơn. Thử với [Xe nhỏ nhất chở kịp](/practice/xe-nho-nhat).
- **Quay lui** (backtracking). Dấu hiệu: phải thử mọi cách chọn. Chọn một thứ rồi đi tiếp, thấy đường cụt thì bỏ lựa chọn đó ra và thử thứ khác. Thử với [Liệt kê mọi tập con](/practice/moi-tap-con) và [Xếp quân hậu](/practice/xep-hau).
- **Tham lam** (greedy). Dấu hiệu: mỗi bước lấy ngay thứ tốt nhất trước mắt mà về sau không phải hối hận. Nhanh và gọn, nhưng chỉ đúng khi bạn giải thích được *vì sao* không hối hận. Thử với [Khởi hành từ trạm xăng nào?](/practice/vong-deo-tram-xang), rồi xem nó sai ở [Đổi tiền ít tờ nhất](/practice/doi-tien-it-to-nhat).
- **Dict nhớ thứ tự.** Dấu hiệu: bộ nhớ có hạn, phải bỏ bớt thứ lâu không dùng. `OrderedDict` vừa tra nhanh như dict, vừa đẩy được một mục về cuối hàng. Thử với [Bộ nhớ đệm LRU](/practice/bo-nho-dem-lru).

Stack, queue và heap nghe to tát, nhưng Python có sẵn cả ba. Chúng chỉ khác nhau ở chỗ **ai được lấy ra trước**:

```python title="Ai được lấy ra trước?"
import heapq
from collections import deque

chong = [5, 2, 8]                 # stack: list bình thường
print("stack lấy ra", chong.pop())          # cái vào sau cùng

hang = deque([5, 2, 8])           # queue: list hai đầu
print("queue lấy ra", hang.popleft())       # cái vào đầu tiên

dong = [5, 2, 8]                  # heap: list được xếp theo kiểu riêng
heapq.heapify(dong)
print("heap lấy ra", heapq.heappop(dong))   # cái nhỏ nhất
```

```output
stack lấy ra 8
queue lấy ra 5
heap lấy ra 2
```

Bên trong mấy cái hộp này có gì, và vì sao chúng nhanh như vậy? Cuối module 0 có riêng một bài [mở nắp từng cái hộp](/lesson/cau-truc-du-lieu): tự làm bảng băm, heap, cây tìm kiếm, rồi đi khắp một đồ thị.

Còn đây là cửa sổ trượt ở dạng đơn giản nhất: tìm ba ngày liền nhau bán được nhiều nhất. Cách ngây thơ cộng lại ba số ở mọi vị trí. Cửa sổ trượt chỉ cộng ngày mới vào và trừ ngày cũ đi, nên cửa sổ dài bao nhiêu cũng vẫn là $O(n)$.

```python title="Trượt cửa sổ thay vì cộng lại từ đầu"
def ban_nhieu_nhat(ban, k):
    tong = sum(ban[:k])               # cửa sổ đầu tiên
    tot_nhat = tong
    for i in range(k, len(ban)):
        tong += ban[i] - ban[i - k]   # thêm ngày mới, bớt ngày cũ nhất
        tot_nhat = max(tot_nhat, tong)
    return tot_nhat


print(ban_nhieu_nhat([4, 2, 9, 7, 1, 8, 3], 3))
```

```output
18
```

## Năm bước để giải một bài

Kẹt trước màn hình trống là chuyện bình thường. Đừng gõ code ngay. Làm theo thứ tự này:

1. **Nói lại đề bằng lời của mình.** Đầu vào là gì, đầu ra là gì? Danh sách rỗng thì sao? Có số trùng không, có số âm không?
2. **Làm tay một ví dụ nhỏ.** Để ý xem *bạn* đang làm gì trong đầu. Đó thường chính là thuật toán.
3. **Viết cách ngây thơ trước.** Thử mọi trường hợp cũng được. Đúng mà chậm vẫn hơn nhanh mà sai, và nó giúp bạn kiểm tra cách nhanh.
4. **Tìm việc thừa.** Chỗ nào đang tính lại? Chỗ nào đang tìm đi tìm lại? Dùng một trong các chiêu ở trên.
5. **Thử các trường hợp biên.** Rỗng, một phần tử, toàn số giống nhau, số lớn nhất nằm ở đầu, ở cuối.

Đi phỏng vấn cũng làm đúng năm bước này, chỉ khác là **nói thành tiếng**. Người phỏng vấn muốn nghe bạn nghĩ hơn là xem bạn gõ.

### Khi nào nên xem lời giải?

Thử nghiêm túc 25 tới 30 phút. Chưa ra thì mở gợi ý đầu tiên, thử thêm 10 phút, rồi mới xem lời giải. Xem xong thì **đóng lại và tự viết từ đầu**, ba ngày sau làm lại lần nữa. Một bài làm ba lần có ích hơn ba bài chỉ đọc lời giải.

## Luyện ở đâu?

Trang [Luyện tập](/practice) có sẵn bài xếp theo lộ trình, viết code và chấm ngay trong trình duyệt. Lộ trình gợi ý:

1. **Python cơ bản** nếu bạn mới học xong các bài trước.
2. **Thuật toán** từ mức dễ. Làm được 15 bài là đủ tự tin sang LeetCode.
3. Khi đã qua module 1 và 2, làm nhóm **NumPy** và **ML từ đầu**, vì phỏng vấn ML thường hỏi đúng loại này.

Muốn làm nhiều hơn thì [danh sách NeetCode 150](https://neetcode.io/practice) xếp sẵn 150 bài LeetCode theo chủ đề, mỗi bài có video giải. Người đi xin việc ML không cần làm hết. Khoảng 60 tới 80 bài dễ và vừa, hiểu thật kỹ, là đã tốt.

## Xem thêm bằng video

```video
{
  "title": "Độ phức tạp thuật toán (Big-O) giải thích bằng chuyển động",
  "source": "Học Giải Thuật Cùng HPN",
  "youtubeId": "AXtEmD2QFPs",
  "searchQuery": "Học Giải Thuật Cùng HPN Độ phức tạp thuật toán (Big-O) giải thích bằng chuyển động",
  "length": "12:00",
  "lang": "vi",
  "note": "Big O bằng hình chuyển động, dễ nhìn ra vì sao bậc hai tăng nhanh như vậy."
}
```

```video
{
  "title": "Binary Search Algorithm in 100 Seconds",
  "source": "Fireship",
  "youtubeId": "MFhxShGxHWc",
  "searchQuery": "Fireship Binary Search Algorithm in 100 Seconds",
  "length": "2:20",
  "lang": "en",
  "note": "Tìm kiếm nhị phân trong hai phút."
}
```

```video
{
  "title": "Big-O Notation - For Coding Interviews",
  "source": "NeetCode",
  "youtubeId": "BgLTDT03QtU",
  "searchQuery": "NeetCode Big-O Notation - For Coding Interviews",
  "length": "20:38",
  "lang": "en",
  "note": "Big O kèm ví dụ code cho từng loại, sát với những gì được hỏi khi phỏng vấn."
}
```

## Kiểm tra hiểu bài

```quiz id="thuat-toan"
[
  {
    "id": "hai-vong-noi-tiep",
    "prompt": "Hàm đi qua danh sách một lần để tìm số lớn nhất, xong đi qua lần nữa để đếm số lần nó xuất hiện. Độ phức tạp là gì?",
    "options": [
      { "text": "$O(n)$", "explanation": "Đúng. Hai vòng nối tiếp là 2n bước, và Big-O bỏ qua hằng số 2.", "correct": true },
      { "text": "$O(n^2)$", "explanation": "Bậc hai xảy ra khi vòng này nằm trong vòng kia. Ở đây hai vòng nối tiếp nhau." },
      { "text": "$O(2^n)$", "explanation": "Đó là khi thử mọi tổ hợp." },
      { "text": "$O(\\log n)$", "explanation": "Phải nhìn hết từng phần tử nên không thể ít hơn n bước." }
    ]
  },
  {
    "id": "in-list",
    "prompt": "Đoạn `[x for x in a if x in b]`, với a và b là hai list 100.000 phần tử, chạy rất chậm. Sửa thế nào là hiệu quả nhất?",
    "options": [
      { "text": "Đổi thành vòng for thường để dễ tối ưu", "explanation": "Cách viết khác nhưng số bước vẫn vậy." },
      { "text": "Sắp xếp a trước, rồi mới lọc", "explanation": "Vẫn phải tìm từng phần tử trong b bằng cách đi lần lượt." },
      { "text": "Đổi b thành set trước, rồi mới lọc", "explanation": "Đúng. Mỗi phép in trên set gần như tức thì, tổng còn O(n) thay vì O(n²).", "correct": true },
      { "text": "Mua máy nhanh gấp đôi", "explanation": "Giảm được một nửa thời gian, trong khi đổi sang set nhanh hơn hàng nghìn lần." }
    ]
  },
  {
    "id": "nhi-phan",
    "prompt": "Khi nào KHÔNG dùng được tìm kiếm nhị phân?",
    "options": [
      { "text": "Khi danh sách có một tỉ phần tử", "explanation": "Càng lớn thì nhị phân càng có lợi, chỉ khoảng 30 bước." },
      { "text": "Khi số cần tìm không có trong danh sách", "explanation": "Vẫn dùng được, thuật toán sẽ kết luận là không có." },
      { "text": "Khi danh sách chưa sắp xếp", "explanation": "Đúng. Nhìn phần tử giữa mà không có thứ tự thì không biết nên bỏ nửa nào.", "correct": true },
      { "text": "Khi có phần tử trùng nhau", "explanation": "Vẫn tìm được một trong số đó." }
    ]
  },
  {
    "id": "de-quy",
    "prompt": "Hàm đệ quy của bạn báo RecursionError. Việc đầu tiên cần kiểm tra là gì?",
    "options": [
      { "text": "Máy có đủ RAM cho chừng đó tầng gọi hàm không", "explanation": "Python chặn ở khoảng 1000 tầng gọi, lâu trước khi hết RAM." },
      { "text": "Có điểm dừng không, và mỗi lần gọi bài toán có nhỏ đi không", "explanation": "Đúng. Thiếu một trong hai thì hàm gọi chính nó mãi.", "correct": true },
      { "text": "Tên hàm có quá dài, làm mỗi lần gọi tốn thêm bộ nhớ không", "explanation": "Tên hàm không ảnh hưởng." },
      { "text": "Có quên return ở dòng gọi lại chính hàm đó không", "explanation": "Quên return làm kết quả thành None, không gây RecursionError." }
    ]
  }
]
```

**Bài tập nhỏ.** Cho danh sách ít nhất hai số, tìm hiệu lớn nhất `a[j] - a[i]` với `i` đứng trước `j`. Đây chính là bài "mua cổ phiếu ngày nào, bán ngày nào thì lời nhất". Viết cách $O(n^2)$ trước, rồi tìm cách $O(n)$.

````solution
Câu hỏi giúp ra cách nhanh: *nếu bán vào hôm nay thì nên mua ngày nào?* Tất nhiên là ngày rẻ nhất từ trước tới giờ. Vậy chỉ cần nhớ một con số.

```python title="Lời nhất khi mua trước bán sau"
def cham(gia):
    return max(gia[j] - gia[i]
               for i in range(len(gia)) for j in range(i + 1, len(gia)))


def nhanh(gia):
    re_nhat, loi_nhat = gia[0], gia[1] - gia[0]
    for hom_nay in gia[1:]:
        loi_nhat = max(loi_nhat, hom_nay - re_nhat)
        re_nhat = min(re_nhat, hom_nay)
    return loi_nhat


for gia in ([7, 1, 5, 3, 6, 4], [9, 7, 4, 1]):
    print(gia, cham(gia), nhanh(gia))
```

```output
[7, 1, 5, 3, 6, 4] 5 5
[9, 7, 4, 1] -2 -2
```

Danh sách thứ hai giảm liên tục nên kết quả là số âm, nghĩa là lỗ ít nhất. Trường hợp biên kiểu này rất hay bị quên. Còn danh sách chỉ có một số thì không có cặp nào để mua rồi bán, `nhanh([5])` sẽ báo `IndexError`. Vì vậy đề phải nói rõ là có ít nhất hai số. Gặp đề không nói, hãy hỏi lại người ra đề, hoặc kiểm tra trước rồi trả về `None`. Viết cả hai cách rồi so kết quả trên dữ liệu ngẫu nhiên là cách tự kiểm tra tốt nhất.
````

Dưới đây có 34 bài tập, và bạn **không cần làm hết mới được học tiếp**. Năm bài mức dễ là đủ để sang bài sau, ví dụ [Hai số có tổng cho trước](/practice/hai-so-co-tong-cho-truoc), [Có phần tử trùng không?](/practice/co-phan-tu-trung), [Hai từ có cùng bộ chữ cái](/practice/dao-chu), [Tìm kiếm nhị phân](/practice/tim-nhi-phan) và [Leo cầu thang](/practice/leo-cau-thang). Các bài còn lại để dành, mỗi tuần làm vài bài trong lúc học các module khác.

Bạn đã xong phần Python từ con số 0. Từ đây khóa học chuyển sang Python theo cách dân ML dùng: [Python cho ML](/lesson/python-cho-ml).
