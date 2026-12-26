## Máy tính là một người làm bếp rất nhanh và rất khờ

Tưởng tượng một đầu bếp chỉ hiểu vài câu lệnh: "lấy cái này", "đặt vào đây", "cộng hai thứ lại", "nếu bằng nhau thì làm bước 7". Anh ta không biết món đang nấu là gì. Bảo gì làm nấy, sai cũng làm. Bù lại, anh ta làm được **ba tỉ động tác mỗi giây**.

Đó là **CPU** (bộ xử lý trung tâm), và đó là toàn bộ sự thật về máy tính: nó không thông minh, nó chỉ nhanh. Mọi thứ bạn thấy trên màn hình, từ game 3D tới ChatGPT, đều là hàng tỉ phép tính bé xíu xếp chồng lên nhau.

Quanh người đầu bếp đó còn có:

| Bộ phận | Trong gian bếp | Việc của nó | Khi tắt máy |
|---|---|---|---|
| CPU | đầu bếp | làm từng phép tính, từng bước một | |
| RAM (bộ nhớ) | mặt bàn bếp | để những thứ đang dùng dở, với tay là tới | mất sạch |
| Ổ cứng (SSD) | nhà kho | cất lâu dài: ảnh, file, chương trình | còn nguyên |
| GPU | hàng nghìn phụ bếp, mỗi người chỉ biết thái | làm cùng một phép tính đơn giản trên rất nhiều số cùng lúc | |

Khoảng cách giữa chúng lớn hơn bạn nghĩ. Nếu một động tác của CPU kéo dài **1 giây**, thì:

- với tay lấy một thứ trên RAM mất khoảng **5 phút**,
- vào kho SSD lấy mất hơn **3 ngày**,
- hỏi một máy chủ ở Mỹ rồi chờ trả lời mất khoảng **19 năm**.

Vì vậy "chương trình chạy chậm" thường không phải do tính toán nhiều, mà do dữ liệu phải đi xa. Nhớ điều này, nó sẽ quay lại khi bạn huấn luyện mô hình.

```video
{
  "title": "Toàn bộ về Ngôn Ngữ Lập Trình trong 6 phút | Kiến Thức Thú Vị | Hoạt Hình Giáo Dục",
  "source": "Hoạt Hình Khám Phá Khoa Học Cùng Dr.Binocs",
  "youtubeId": "GNlxt5_03Tc",
  "searchQuery": "Hoạt Hình Khám Phá Khoa Học Cùng Dr.Binocs Toàn bộ về Ngôn Ngữ Lập Trình trong 6 phút Kiến Thức Thú Vị Hoạt Hình Giáo Dục",
  "length": "6:37",
  "lang": "vi",
  "note": "Xem trước video tiếng Việt này để có hình dung chung về ngôn ngữ lập trình, rồi đọc tiếp phần dưới."
}
```

## Mọi thứ trong máy đều là số

Bên trong con chip là hàng tỉ công tắc rất nhỏ. Mỗi công tắc chỉ có hai trạng thái, tắt hoặc mở, ta ghi là `0` và `1`. Một công tắc như vậy là một **bit**.

Một bit nói được 2 điều. Hai bit nói được 4 điều (`00`, `01`, `10`, `11`). Cứ thêm một bit thì số khả năng nhân đôi. Tám bit gộp lại gọi là một **byte**, và một byte có $2^8 = 256$ khả năng, đủ để ghi các số từ 0 tới 255.

### Đếm bằng hai chữ số

Bạn quen đếm với mười chữ số: hàng đơn vị, hàng chục, hàng trăm, mỗi hàng gấp **10** lần hàng trước. Hệ **nhị phân** (binary) chỉ có `0` và `1`, nên mỗi hàng gấp **2** lần hàng trước: 1, 2, 4, 8, 16, 32...

Số `1101` nghĩa là:

$$
1\times 8 + 1\times 4 + 0\times 2 + 1\times 1 = 13
$$

Chiều ngược lại, muốn viết 13 ra nhị phân thì hỏi: 13 gồm những hàng nào? Lấy 8, còn 5. Lấy 4, còn 1. Không lấy 2. Lấy 1. Vậy là `1101`.

### Chữ, ảnh, âm thanh cũng là số

- **Chữ.** Người ta thống nhất một bảng mã, gọi là Unicode: chữ `A` là số 65, chữ `B` là 66, chữ `ế` là 7871, mặt cười cũng có số riêng.
- **Ảnh.** Một tấm ảnh là lưới ô vuông nhỏ gọi là **pixel**. Mỗi pixel là 3 con số cho độ sáng của đỏ, xanh lá, xanh dương, từ 0 tới 255. Ảnh 1000 × 1000 là 3 triệu con số.
- **Âm thanh.** Đo độ rung của không khí 44.100 lần mỗi giây, mỗi lần ghi lại một con số.

Đây chính là lý do ML làm việc được với gần như mọi thứ. Với mô hình, một con mèo, một câu tiếng Việt hay một bài hát đều chỉ là một dãy số dài.

```python title="Nhìn thấy những con số phía sau"
print("13 viết bằng nhị phân:", bin(13))      # tiền tố 0b nghĩa là nhị phân
print("1101 nhị phân là số:", int("1101", 2))

print("Mã của chữ A:", ord("A"))
print("Mã của chữ ế:", ord("ế"))
print("Số 7871 là chữ:", chr(7871))

chu = "Tết"
print(chu, "khi cất vào file là các byte:", list(chu.encode("utf-8")))
```

```output
13 viết bằng nhị phân: 0b1101
1101 nhị phân là số: 13
Mã của chữ A: 65
Mã của chữ ế: 7871
Số 7871 là chữ: ế
Tết khi cất vào file là các byte: [84, 225, 186, 191, 116]
```

Ba chữ "Tết" chiếm tới 5 byte, vì một chữ có dấu như `ế` cần 3 byte. Cách cất Unicode thành byte này tên là **UTF-8**. Khi bạn mở một file tiếng Việt và thấy toàn chữ như `Táº¿t`, đó là do phần mềm đọc các byte bằng một bảng mã khác.

```video
{
  "title": "Why Do Computers Use 1s and 0s? Binary and Transistors Explained.",
  "source": "Basics Explained, H3Vtux",
  "youtubeId": "Xpk67YzOn5w",
  "searchQuery": "Basics Explained, H3Vtux Why Do Computers Use 1s and 0s Binary and Transistors Explained.",
  "length": "7:00",
  "lang": "en",
  "note": "Vì sao chỉ với 0 và 1 lại biểu diễn được mọi thứ, có hình minh họa công tắc."
}
```

## Vì sao cần ngôn ngữ lập trình?

CPU chỉ hiểu các lệnh viết bằng số. Lệnh "cộng ô nhớ B vào ô nhớ A" trên máy tính cá nhân thông thường là hai byte:

```text
00000001 11011000
```

Thời đầu, người ta lập trình kiểu đó thật, bằng cách bật công tắc và đục lỗ trên bìa. Sau đó có **hợp ngữ** (assembly), mỗi lệnh máy có một cái tên dễ nhớ hơn:

```text
add eax, ebx
```

Đỡ hơn, nhưng muốn viết một chương trình tính lương thì vẫn cần hàng nghìn dòng như vậy. Thế là ngôn ngữ lập trình bậc cao ra đời, và cùng việc đó viết thành:

```python no-run title="Cùng một việc, viết bằng Python"
tong = luong + thuong
```

Vậy **ngôn ngữ lập trình** là một bộ từ và quy tắc ngữ pháp để viết chỉ dẫn, thỏa hai điều cùng lúc: người đọc hiểu được, và máy dịch ra lệnh cho CPU được mà không phải đoán.

### Sao không ra lệnh bằng tiếng Việt cho nhanh?

Có một câu chuyện vui: vợ dặn chồng làm lập trình viên "ra chợ mua một ổ bánh mì, nếu có trứng thì mua sáu". Anh ta về nhà với sáu ổ bánh mì, vì chợ có trứng.

Tiếng nói hằng ngày luôn mập mờ, và ta hiểu nhau nhờ đoán ý. CPU không đoán. Ngôn ngữ lập trình bắt bạn nói cho hết ý: mua sáu *cái gì*, nếu không có trứng thì sao. Học lập trình phần lớn là tập nói rõ ràng như thế. Cú pháp chỉ là phần dễ.

Ngày nay bạn có thể nhờ ChatGPT hay Claude viết code từ câu tiếng Việt. Nhưng thứ chạy trên máy vẫn là code, và người chịu trách nhiệm khi nó mua nhầm sáu ổ bánh mì vẫn là bạn. Đọc hiểu được code nên vẫn cần thiết.

### Vì sao có nhiều ngôn ngữ thế?

Giống như có xe tải, xe máy và xe đạp. Mỗi ngôn ngữ hợp với một kiểu việc:

| Ngôn ngữ | Mạnh ở đâu | Thường dùng cho |
|---|---|---|
| Python | viết nhanh, dễ đọc, thư viện dữ liệu và ML đầy đủ nhất | phân tích dữ liệu, ML, tự động hóa |
| JavaScript | chạy được trong mọi trình duyệt | trang web, ứng dụng web |
| C, C++, Rust | rất nhanh, kiểm soát từng byte bộ nhớ | hệ điều hành, game, phần lõi của các thư viện ML |
| Java, C#, Go | chạy ổn định cho hệ thống lớn, nhiều người cùng viết | ngân hàng, máy chủ |
| SQL | hỏi dữ liệu trong kho | báo cáo, lấy dữ liệu huấn luyện |

Khóa học này dùng Python, và cuối module có nhóm bài về [SQL](/lesson/co-so-du-lieu-va-select). Học được một ngôn ngữ rồi thì ngôn ngữ thứ hai chỉ mất vài tuần, vì ý tưởng bên dưới giống nhau.

## Từ lúc bấm Chạy tới lúc ra kết quả

Có hai cách dịch từ ngôn ngữ của người sang ngôn ngữ của máy.

- **Biên dịch** (compile): dịch cả cuốn sách trước, rồi mới đọc bản dịch. C++ làm thế. Mất công dịch một lần, sau đó chạy rất nhanh.
- **Thông dịch** (interpret): như phiên dịch viên ngồi cạnh, nghe câu nào dịch câu đó. Bắt đầu được ngay nhưng chậm hơn.

Python đứng ở giữa. Khi bạn chạy một file Python, bốn việc xảy ra:

1. **Đọc và kiểm tra ngữ pháp cả file.** Thiếu một dấu ngoặc ở dòng cuối thì không dòng nào được chạy. Lỗi loại này là `SyntaxError`.
2. **Dịch sang bytecode**, một dạng lệnh trung gian gọn hơn, chưa phải lệnh của CPU.
3. **Chạy từng lệnh bytecode.** Một chương trình tên là **trình thông dịch** (interpreter) đọc từng lệnh và làm theo. Lỗi xảy ra lúc này, ví dụ chia cho 0, chỉ hiện khi chạy tới đúng dòng đó.
4. **Gọi lệnh CPU thật.** Bản thân trình thông dịch được viết bằng C và đã biên dịch sẵn thành lệnh máy.

![Năm ô nối tiếp: code bạn viết, kiểm tra ngữ pháp, bytecode, trình thông dịch, CPU. Bên trái là thứ người đọc được, bên phải là thứ chỉ máy hiểu.](/images/tu-code-toi-cpu.svg)

Bạn có thể xem tận mắt bước 2:

```python title="Python dịch một dòng code thành những gì?"
import dis

dis.dis("tong = a + b")
```

```output
  0           RESUME                   0

  1           LOAD_NAME                0 (a)
              LOAD_NAME                1 (b)
              BINARY_OP                0 (+)
              STORE_NAME               2 (tong)
              LOAD_CONST               0 (None)
              RETURN_VALUE
```

Đọc từ trên xuống: lấy `a`, lấy `b`, cộng lại, cất vào `tong`. Một dòng Python là vài bước nhỏ, mỗi bước lại là nhiều lệnh CPU. (Bản Python khác có thể gọi tên vài bước hơi khác, ý nghĩa vẫn vậy.)

### Tự làm một CPU tí hon

Cách hiểu nhanh nhất là tự làm một cái. Đoạn dưới giả lập một CPU chỉ biết bốn lệnh. Bạn chưa cần hiểu phần "bộ máy" ở dưới, hãy nghịch phần `chuong_trinh`: đổi số, thêm lệnh, thử đảo thứ tự.

```python title="CPU chỉ biết 4 lệnh"
chuong_trinh = [
    ("DAT", "A", 5),        # đặt số 5 vào ô A
    ("DAT", "B", 7),        # đặt số 7 vào ô B
    ("CONG", "A", "B"),     # A = A + B
    ("NHAN", "A", "A"),     # A = A * A
    ("IN", "A"),            # in ô A ra màn hình
]

# --- phần bộ máy: đọc từng lệnh và làm theo ---
o_nho = {}
for lenh in chuong_trinh:
    ten = lenh[0]
    if ten == "DAT":
        o_nho[lenh[1]] = lenh[2]
    elif ten == "CONG":
        o_nho[lenh[1]] = o_nho[lenh[1]] + o_nho[lenh[2]]
    elif ten == "NHAN":
        o_nho[lenh[1]] = o_nho[lenh[1]] * o_nho[lenh[2]]
    elif ten == "IN":
        print("Kết quả:", o_nho[lenh[1]])
    print("  vừa chạy", lenh, " ô nhớ:", o_nho)
```

```output
  vừa chạy ('DAT', 'A', 5)  ô nhớ: {'A': 5}
  vừa chạy ('DAT', 'B', 7)  ô nhớ: {'A': 5, 'B': 7}
  vừa chạy ('CONG', 'A', 'B')  ô nhớ: {'A': 12, 'B': 7}
  vừa chạy ('NHAN', 'A', 'A')  ô nhớ: {'A': 144, 'B': 7}
Kết quả: 144
  vừa chạy ('IN', 'A')  ô nhớ: {'A': 144, 'B': 7}
```

CPU thật cũng là một vòng lặp như vậy: lấy lệnh tiếp theo, xem nó là lệnh gì, làm, rồi lấy lệnh kế.

### Python chậm, vậy sao ML vẫn dùng?

Vì phần nặng không do Python làm. Các thư viện như NumPy và PyTorch viết phần lõi bằng C, C++ và đã biên dịch sẵn. Python giống người chỉ huy, chỉ nói "nhân hai bảng số này đi", còn hàng tỉ phép nhân do phần lõi đó hoặc GPU lo.

```python title="Cùng cộng 1 triệu số, hai cách"
import time
import numpy as np

so = [0.5] * 1_000_000             # danh sách gồm 1 triệu số
mang = np.array(so)               # cùng dữ liệu, chép sang mảng NumPy

t0 = time.perf_counter()
tong = 0
for x in so:                      # Python cộng từng số
    tong = tong + x
t1 = time.perf_counter()
tong_np = mang.sum()              # NumPy cộng cả mảng bằng code C
t2 = time.perf_counter()

print("Hai cách ra cùng kết quả:", tong == tong_np)
print("NumPy nhanh hơn ít nhất 5 lần:", (t1 - t0) > 5 * (t2 - t1))
# Bỏ dấu # ở dòng dưới để xem thời gian thật trên máy bạn
# print(t1 - t0, "giây so với", t2 - t1, "giây")
```

```output
Hai cách ra cùng kết quả: True
NumPy nhanh hơn ít nhất 5 lần: True
```

## File, thư mục và cửa sổ dòng lệnh

**Chương trình** là một file nằm trong ổ cứng, chẳng khác gì một tờ công thức nấu ăn. Khi bạn chạy nó, **hệ điều hành** (Windows, macOS, Linux) chép nó lên RAM rồi giao cho CPU. Lúc đó nó thành một **tiến trình** (process).

Lập trình viên hay dùng **terminal**, cửa sổ đen gõ lệnh thay cho bấm chuột. Nó không đáng sợ như phim. Bạn chỉ cần vài lệnh:

| Muốn làm gì | Windows (PowerShell) | macOS, Linux |
|---|---|---|
| Xem đang đứng ở thư mục nào | `pwd` | `pwd` |
| Liệt kê file | `dir` | `ls` |
| Đi vào thư mục `hoc-ml` | `cd hoc-ml` | `cd hoc-ml` |
| Đi ngược ra một cấp | `cd ..` | `cd ..` |
| Chạy file Python | `python bai1.py` | `python3 bai1.py` |
| Cài một thư viện | `python -m pip install numpy` | `python3 -m pip install numpy` |

### Cần cài gì để học khóa này?

**Lúc đầu thì không cần cài gì.** Khung code trong bài chạy ngay trong trình duyệt, nhờ một bản Python đã được dịch sang dạng trình duyệt hiểu được, tên là Pyodide. Code của bạn chạy trên máy bạn và không gửi đi đâu. Trang [Notebook](/notebook) là chỗ để viết nháp thoải mái hơn.

Tới module 3, khi cần PyTorch và GPU, bạn có hai lựa chọn: dùng Google Colab miễn phí (mỗi bài có nút mở sẵn), hoặc cài Python trên máy:

1. Tải **Python 3.14** ở [python.org](https://www.python.org/downloads/latest/python3.14/), kéo xuống mục Files rồi chọn bộ cài 64-bit cho Windows hoặc bộ cài cho macOS. Đừng lấy bản 3.15 mà trang chủ đang mời tải: vài thư viện của khóa học chưa có bản cài sẵn cho nó, và bạn sẽ gặp lỗi khi cài. Trên Windows, nhớ đánh dấu ô "Add python.exe to PATH" ở màn hình cài đầu tiên. Quên bước này là lý do phổ biến nhất khiến gõ `python` mà máy báo không tìm thấy.
2. Cài [Visual Studio Code](https://code.visualstudio.com/), rồi cài thêm phần mở rộng tên Python.
3. Mở terminal, gõ `python --version` (macOS thì gõ `python3 --version`). Hiện ra `Python 3.14` là xong.

## Vì sao ML mê GPU đến thế?

GPU sinh ra để vẽ game. Màn hình có hàng triệu pixel, mỗi pixel tính gần giống nhau và không phụ thuộc nhau, nên người ta làm ra con chip có **hàng nghìn bộ tính nhỏ chạy cùng lúc**.

Mạng nơ-ron cũng y hệt: hàng tỉ phép nhân rồi cộng, phép này không cần chờ phép kia. Một tiến sĩ toán giải bài khó rất giỏi, nhưng nếu việc là làm một triệu phép nhân đơn giản thì thuê nghìn học sinh tiểu học sẽ xong trước.

Có một phép tính bạn sẽ dùng cả đời làm nghề. Mô hình có 7 tỉ tham số, mỗi tham số cất bằng 2 byte, vậy riêng việc chứa nó đã cần:

$$
7 \times 10^{9} \times 2 = 14 \times 10^{9}\ \text{byte} = 14\ \text{GB}
$$

Card đồ họa 8 GB không chứa nổi, còn card 24 GB thì được. Từ bài này trở đi, thấy ai nói "mô hình 70B" bạn tự nhẩm được nó cần khoảng 140 GB.

## Xem thêm bằng video

```video
{
  "title": "How Computers Work: CPU, Memory, Input & Output",
  "source": "CodeAI",
  "youtubeId": "DKGZlaPlVLY",
  "searchQuery": "CodeAI How Computers Work: CPU, Memory, Input & Output",
  "length": "4:17",
  "lang": "en",
  "note": "Bốn phút về CPU, bộ nhớ, thiết bị nhập và xuất."
}
```

```video
{
  "title": "BỘ VI XỬ LÝ TRUNG TÂM (CPU) HOẠT ĐỘNG NHƯ THẾ NÀO - KHOA HỌC MÁY TÍNH TẬP 7 | Tri thức nhân loại",
  "source": "Tri Thức Nhân Loại",
  "youtubeId": "MelRzapI2XQ",
  "searchQuery": "Tri Thức Nhân Loại BỘ VI XỬ LÝ TRUNG TÂM (CPU) HOẠT ĐỘNG NHƯ THẾ NÀO - KHOA HỌC MÁY TÍNH TẬP 7 Tri thức nhân loại",
  "length": "17:11",
  "lang": "vi",
  "note": "CPU làm việc bên trong ra sao, giải thích bằng tiếng Việt."
}
```

```video
{
  "title": "The Central Processing Unit (CPU): Crash Course Computer Science #7",
  "source": "CrashCourse",
  "youtubeId": "FZGugFqdr60",
  "searchQuery": "CrashCourse The Central Processing Unit (CPU): Crash Course Computer Science 7",
  "length": "11:38",
  "lang": "en",
  "note": "Xây một CPU từng bước, rất hợp để xem sau khi nghịch CPU tí hon ở trên."
}
```

```video
{
  "title": "How do CPUs read machine code? — 6502 part 2",
  "source": "Ben Eater",
  "youtubeId": "yl8vPW5hydQ",
  "searchQuery": "Ben Eater How do CPUs read machine code — 6502 part 2",
  "length": "49:13",
  "lang": "en",
  "note": "Dành cho người tò mò: tự ráp một máy tính trên bảng mạch và xem nó chạy từng nhịp."
}
```

## Kiểm tra hiểu bài

```quiz id="may-tinh"
[
  {
    "id": "ram-hay-o-cung",
    "prompt": "Bạn đang viết bài mà mất điện, phần chưa bấm Lưu biến mất. Vì sao?",
    "options": [
      { "text": "Phần đó mới nằm trên RAM, mà RAM mất dữ liệu khi mất điện", "explanation": "Đúng. Bấm Lưu chính là chép từ RAM xuống ổ cứng, nơi dữ liệu còn nguyên khi tắt máy.", "correct": true },
      { "text": "Phần đó đã ở trên ổ cứng, nhưng mất điện thì ổ cứng bị xóa", "explanation": "Ổ cứng giữ dữ liệu không cần điện. Các bài đã lưu vẫn còn." },
      { "text": "CPU đang giữ phần đó, mà CPU dừng lại khi mất điện", "explanation": "CPU đúng là dừng lại, nhưng bài viết không nằm trong CPU mà nằm trên RAM." },
      { "text": "GPU chưa kịp vẽ xong phần đó lên màn hình để lưu lại", "explanation": "GPU chỉ lo hiển thị, không cất nội dung." }
    ]
  },
  {
    "id": "bit",
    "prompt": "Một bộ đếm dùng đúng 10 bit. Nó phân biệt được nhiều nhất bao nhiêu giá trị?",
    "options": [
      { "text": "10", "explanation": "Mỗi bit đã có 2 trạng thái, nên 10 bit cho nhiều hơn 10 giá trị." },
      { "text": "20", "explanation": "Số khả năng nhân đôi theo từng bit chứ không cộng thêm 2." },
      { "text": "1024", "explanation": "Đúng. Mỗi bit thêm vào làm số khả năng nhân đôi, nên có 2 mũ 10 bằng 1024.", "correct": true },
      { "text": "9999", "explanation": "Đó là số lớn nhất có 4 chữ số thập phân, không liên quan tới 10 bit." }
    ]
  },
  {
    "id": "syntax",
    "prompt": "File Python có 100 dòng, dòng 100 thiếu một dấu ngoặc. Chạy file thì thấy gì?",
    "options": [
      { "text": "99 dòng đầu chạy xong rồi mới báo lỗi", "explanation": "Điều này xảy ra với lỗi lúc chạy, như chia cho 0. Lỗi ngữ pháp thì bị phát hiện trước." },
      { "text": "Không dòng nào chạy, Python báo SyntaxError", "explanation": "Đúng. Python đọc và kiểm tra ngữ pháp cả file trước khi chạy dòng đầu tiên.", "correct": true },
      { "text": "Python tự thêm dấu ngoặc cho đúng", "explanation": "Python không đoán ý bạn. Nó chỉ gợi ý vị trí nghi có lỗi." },
      { "text": "Chương trình chạy đúng, chỉ cảnh báo", "explanation": "Thiếu ngoặc làm câu lệnh không có nghĩa rõ ràng nên không thể chạy." }
    ]
  },
  {
    "id": "gpu",
    "prompt": "Việc nào dưới đây hưởng lợi nhiều nhất từ GPU?",
    "options": [
      { "text": "Đọc một file văn bản từ ổ cứng", "explanation": "Thời gian chủ yếu là chờ ổ cứng, GPU không giúp được." },
      { "text": "Tính một chuỗi 1000 bước, bước sau cần kết quả bước trước", "explanation": "Các bước phải chờ nhau nên nghìn bộ tính cũng phải xếp hàng." },
      { "text": "Nhân hai bảng số lớn, mỗi ô kết quả tính độc lập", "explanation": "Đúng. Rất nhiều phép tính giống nhau và không chờ nhau là đúng sở trường của GPU.", "correct": true },
      { "text": "Chạy một câu lệnh if", "explanation": "Một quyết định đơn lẻ thì CPU làm nhanh hơn nhiều." }
    ]
  }
]
```

**Bài tập nhỏ.** Làm trên giấy trước, rồi dùng khung code để kiểm tra.

1. Viết số 25 bằng nhị phân. Số nhị phân `101010` là bao nhiêu?
2. Một ảnh Full HD có 1920 × 1080 pixel, mỗi pixel 3 byte. Nếu không nén thì ảnh nặng bao nhiêu MB (1 MB = 1.000.000 byte)?
3. Mô hình có 13 tỉ tham số. Cất mỗi tham số bằng 2 byte thì cần bao nhiêu GB? Nếu ép xuống còn nửa byte mỗi tham số thì sao?

````solution
1. $25 = 16 + 8 + 1$, nên viết là `11001`. Còn `101010` là $32 + 8 + 2 = 42$.
2. $1920 \times 1080 \times 3 = 6\,220\,800$ byte, khoảng 6,2 MB. File JPEG của cùng ảnh thường chỉ vài trăm KB, vì JPEG bỏ bớt những chi tiết mắt khó nhận ra.
3. $13 \times 2 = 26$ GB. Với nửa byte (4 bit) thì còn $13 \times 0{,}5 = 6{,}5$ GB, vừa một card đồ họa phổ thông. Kỹ thuật ép này tên là **lượng tử hóa** (quantization), bạn sẽ học ở module 5.

```python title="Kiểm tra bằng Python"
print(bin(25), int("101010", 2))
print(1920 * 1080 * 3 / 1_000_000, "MB")
print(13e9 * 2 / 1e9, "GB, còn 4 bit thì", 13e9 * 0.5 / 1e9, "GB")
```

```output
0b11001 42
6.2208 MB
26.0 GB, còn 4 bit thì 6.5 GB
```
````

Xong phần khởi động. Bài sau bạn viết những dòng code đầu tiên của mình: [biến, số và chuỗi trong Python](/lesson/python-bien-va-kieu-du-lieu).
