## Trực giác

Năm 1982, sàn chứng khoán Vancouver mở một chỉ số mới, bắt đầu từ 1.000 điểm. Gần hai năm sau, chỉ số chỉ còn 524,811 dù thị trường không hề sập. Không ai gian lận. Mỗi lần có giao dịch, máy tính cập nhật chỉ số rồi **cắt bỏ** phần sau chữ số thập phân thứ ba. Mỗi lần cắt mất trung bình 0,0005 điểm, nhỏ tới mức không ai để ý. Nhưng một ngày có khoảng 3.000 lần cắt. Khi tính lại cho đúng, chỉ số nhảy lên 1.098,892 ([câu chuyện đầy đủ](https://en.wikipedia.org/wiki/Vancouver_Stock_Exchange)).

Máy tính của bạn cũng làm tròn ở **mọi** phép tính với số thực. Hãy hình dung một cây thước có vạch chia không đều: gần số 0 vạch dày đặc, càng ra xa vạch càng thưa. Số nào rơi vào giữa hai vạch thì bị đẩy về vạch gần nhất. [Bài đầu về Python](/lesson/python-bien-va-kieu-du-lieu) đã cho bạn thấy một ví dụ: `0.1 + 0.2` không ra đúng `0.3`.

Đa số trường hợp, sai số này vô hại. Nhưng huấn luyện một mô hình là hàng nghìn tỉ phép tính nối nhau, và nó hay lộ ra dưới ba dạng:

- `loss = nan` lúc ba giờ sáng.
- Phương sai ra số **âm**, điều mà toán học không cho phép.
- Hai máy chạy cùng một code mà ra kết quả lệch nhau ở chữ số thứ bảy.

Bài này cho bạn biết sai số từ đâu ra, khi nào nó phình to, và cách viết lại công thức để nó không có cơ hội phình.

```video
{
  "title": "Vì sao 0.1 + 0.2 ≠ 0.3? Số thực IEEE 754 giải thích trong 5 phút | Dữ liệu & CPU",
  "source": "Open Learn Hub",
  "youtubeId": "7IPd9JGwelw",
  "searchQuery": "Open Learn Hub Vì sao 0 1 0 2 0 3 Số thực IEEE 754 giải thích trong 5 phút Dữ liệu CPU",
  "length": "5:08",
  "lang": "vi",
  "note": "Vì sao 0,1 + 0,2 khác 0,3, giải thích trong năm phút."
}
```

## Nền tảng toán học

### Một con số được cất thế nào?

Máy viết số thực theo kiểu khoa học, nhưng ở hệ nhị phân:

$$
x = (-1)^{s} \times (1.b_1 b_2 \dots b_p)_2 \times 2^{e}
\tag{1}
$$

- $s$: dấu, 0 là dương, 1 là âm. $b_1, \dots, b_p$: các chữ số nhị phân sau dấu chấm, mỗi cái 0 hoặc 1. $e$: số mũ, số nguyên.
- $p$: số chữ số giữ được, quyết định **độ mịn**. Khoảng giá trị của $e$ quyết định số **lớn nhất và nhỏ nhất** cất được.

| Kiểu | Dấu + mũ + lẻ (bit) | Số chữ số thập phân tin được | Lớn nhất khoảng |
|---|---|---|---|
| FP64 | 1 + 11 + 52 | 15 tới 16 | $10^{308}$ |
| FP32 | 1 + 8 + 23 | 7 | $10^{38}$ |
| FP16 | 1 + 5 + 10 | 3 | 65.504 |
| bfloat16 | 1 + 8 + 7 | 2 | $10^{38}$ |

Số 0,1 viết ở hệ nhị phân là một dãy dài vô tận, giống như $1/3 = 0{,}333\dots$ ở hệ thập phân. Máy phải cắt nó ở đâu đó, nên ngay từ lúc gõ `0.1` là đã có sai số.

### Mỗi phép tính sai bao nhiêu?

Làm tròn về vạch gần nhất gây ra sai số **tương đối** luôn nhỏ hơn một mức cố định:

$$
\mathrm{fl}(x) = x\,(1 + \delta),
\qquad
\lvert \delta \rvert \le \frac{\epsilon}{2},
\qquad
\epsilon = 2^{-p}
\tag{2}
$$

- $\mathrm{fl}(x)$: số máy thật sự cất. $\delta$: sai số tương đối, có dấu.
- $\epsilon$ (đọc "ép-xi-lon"): **epsilon máy**, khoảng cách từ 1 tới số kế tiếp. FP32 là $1{,}2 \cdot 10^{-7}$, FP64 là $2{,}2 \cdot 10^{-16}$.

Sai số tương đối cố định nghĩa là số càng lớn thì vạch càng thưa. Ở FP32, từ $2^{24} = 16.777.216$ trở đi, vạch cách nhau hơn 1 đơn vị, nên cộng thêm 1 vào số đó thì... không có gì xảy ra. Bộ đếm lượt xem để kiểu FP32 sẽ đứng yên mãi ở con số này.

### Trừ hai số gần bằng nhau

Một phép tính sai một phần chục triệu thì chẳng sao. Thảm họa tới khi bạn **trừ hai số gần bằng nhau**:

$$
\frac{\lvert \mathrm{fl}(a) - \mathrm{fl}(b) - (a - b) \rvert}{\lvert a - b \rvert}
\le \frac{\epsilon}{2} \cdot \frac{\lvert a \rvert + \lvert b \rvert}{\lvert a - b \rvert}
\tag{3}
$$

- $a, b$: hai số thật. Vế trái là sai số tương đối của hiệu.

Khi $a \approx b$, mẫu số bé tí nên sai số phình lên. Ví dụ đời thường: cân cả người lẫn con mèo được 60,1 kg, cân riêng người được 59,8 kg, cái cân sai 0,1 kg. Con mèo nặng 0,3 kg, sai tới 0,2 kg. Cái cân vẫn tốt như cũ, chỉ là **cách tính** đã vứt hết các chữ số đúng và giữ lại toàn chữ số sai. Hiện tượng này gọi là **triệt tiêu thảm họa** (catastrophic cancellation).

Công thức phương sai $\mathbb{E}[X^2] - \mathbb{E}[X]^2$ trong [bài xác suất](/lesson/xac-suat-va-bayes) mắc đúng lỗi đó khi trung bình lớn mà dao động nhỏ.

### Lũy thừa thì tràn, logarit thì cứu

$e^{89}$ đã vượt quá sức chứa của FP32, $e^{710}$ vượt cả FP64. Softmax tính $e^{z}$, nên logit lớn một chút là hỏng. Mẹo là trừ đi số lớn nhất trước khi lấy lũy thừa:

$$
\log \sum_{j=1}^{K} e^{z_j} = m + \log \sum_{j=1}^{K} e^{z_j - m},
\qquad
m = \max_j z_j
\tag{4}
$$

- $\mathbf{z}$: vector logit $(K)$. $m$: một con số. Sau khi trừ, số mũ lớn nhất là 0, nên mọi $e^{z_j - m}$ nằm trong khoảng 0 tới 1.

Cũng tinh thần đó, đừng tính xác suất rồi mới lấy log. Hãy tính binary cross-entropy thẳng từ logit:

$$
\ell(z, y) = \max(z, 0) - z y + \log\left(1 + e^{-\lvert z \rvert}\right)
\tag{5}
$$

- $z$: logit, một con số. $y$: nhãn 0 hoặc 1. $\ell$: loss của mẫu đó. Công thức này bằng đúng $-y \log \sigma(z) - (1 - y)\log(1 - \sigma(z))$, chỉ khác cách tính.

````solution title="Vì sao (5) đúng?"
Lấy trường hợp $y = 0$. Loss là $-\log(1 - \sigma(z)) = \log(1 + e^{z})$.

Nếu $z \le 0$ thì $e^{z} = e^{-\lvert z \rvert}$, không tràn được, và $\max(z, 0) = 0$. Khớp.

Nếu $z > 0$ thì rút $e^{z}$ ra ngoài: $\log(1 + e^{z}) = z + \log(1 + e^{-z})$, tức là $\max(z, 0) + \log(1 + e^{-\lvert z \rvert})$. Khớp.

Trường hợp $y = 1$ chỉ khác một lượng đúng bằng $-z$, vì $\log(1 + e^{-z}) = \log(1 + e^{z}) - z$.
````

### Lỗi của bài toán hay lỗi của cách tính?

Có hai chuyện khác nhau. **Bài toán nhạy** là khi dữ liệu đổi một chút, đáp án thật đã đổi rất nhiều. Đó là [số điều kiện](/lesson/he-phuong-trinh-va-hang), và không code nào chữa được. **Cách tính kém ổn định** là khi bài toán hiền lành mà code tự làm hỏng, như phép trừ ở trên. Quy tắc ngón tay cái:

$$
\text{relative error} \lesssim \kappa \cdot \epsilon
\tag{6}
$$

- $\kappa$: số điều kiện của bài toán. $\epsilon$: epsilon máy. Đây là mức tốt nhất mà một cách tính ổn định đạt được.

Sai số của bạn lớn hơn hẳn mức này thì hãy viết lại công thức. Bằng mức này rồi mà vẫn không đủ thì phải đổi kiểu số, hoặc đổi bài toán.

## Trực quan hóa và video

![Ba hình. Trái: các số cất được của một kiểu số tí hon nằm dày gần 0 và thưa dần khi ra xa. Giữa: sai số đạo hàm bằng số theo bước h trên thang log, đường một phía chạm đáy quanh h bằng 10 mũ trừ 8, đường hai phía chạm đáy thấp hơn quanh 10 mũ trừ 5, sau đó cả hai đi ngược lên. Phải: phương sai tính bằng FP32 khi trung bình tăng dần, cách trung bình các hiệu bình phương giữ nguyên mức đúng, cách lấy hiệu hai trung bình lệch hẳn.](/images/so-thuc-va-on-dinh-so.svg)

**Tự thử:**

1. Ở hình giữa, vì sao $h$ nhỏ quá thì sai số lại tăng? Công thức nào ở trên giải thích điều đó?
2. Đường "hai phía" chạm đáy ở $h$ lớn hơn đường "một phía". Vì sao?
3. Ở hình phải, nếu đổi sang FP64 thì hai cách tính còn khác nhau không?

````solution title="Đáp án phần Tự thử"
**Câu 1.** Tử số $f(x + h) - f(x)$ là phép trừ hai số gần bằng nhau, đúng trường hợp của công thức (3). Tử sai cỡ $\epsilon$, chia cho $h$ bé thì sai số thành $\epsilon / h$. Còn khi $h$ lớn thì công thức xấp xỉ đạo hàm tự nó đã lệch, cỡ $h$. Điểm tốt nhất nằm ở chỗ hai loại sai bằng nhau, $h \approx \sqrt{\epsilon} \approx 10^{-8}$.

**Câu 2.** Công thức hai phía lệch cỡ $h^2$ thay vì $h$, nên không cần $h$ quá nhỏ. Hai loại sai bằng nhau khi $h^2 \approx \epsilon / h$, tức là $h \approx \epsilon^{1/3} \approx 10^{-5}$.

**Câu 3.** Với trung bình cỡ 10.000 thì gần như không, vì FP64 còn dư chín chữ số. Nhưng khi trung bình lên $10^{8}$, ví dụ dấu thời gian tính bằng giây, thì cách lấy hiệu lại hỏng. Đổi kiểu số chỉ dời vấn đề ra xa, viết lại công thức mới là chữa.
````

```video
{
  "title": "Floating Point Numbers - Computerphile",
  "source": "Computerphile",
  "youtubeId": "PZRI1IfStY0",
  "searchQuery": "Computerphile Floating Point Numbers - Computerphile",
  "length": "9:16",
  "lang": "en",
  "note": "Tom Scott giải thích số dấu phẩy động, dễ hiểu và vui."
}
```

```video
{
  "title": "How Floating-Point Numbers Are Represented",
  "source": "Spanning Tree",
  "youtubeId": "bbkcEiUjehk",
  "searchQuery": "Spanning Tree How Floating-Point Numbers Are Represented",
  "length": "9:56",
  "lang": "en",
  "note": "Vì sao vạch chia không đều, minh họa bằng hình động."
}
```

```video
{
  "title": "The log-sum-exp trick (NLP817 5.12)",
  "source": "Herman Kamper",
  "youtubeId": "MZ2VM32h37g",
  "searchQuery": "Herman Kamper The log-sum-exp trick NLP817 5 12",
  "length": "8:33",
  "lang": "en",
  "note": "Mẹo log-sum-exp, từng dòng."
}
```

```video
{
  "title": "Số thực dấu chấm động floating point decimal IEEE 754 32 bit",
  "source": "KienThucTin",
  "youtubeId": "Vm22Px3VfMs",
  "searchQuery": "KienThucTin Số thực dấu chấm động floating point decimal IEEE 754 32 bit",
  "length": "17:15",
  "lang": "vi",
  "note": "Chuẩn IEEE 754 32 bit, tính tay từng phần của một số."
}
```

## Code thực hành

### Mổ một con số

```python title="Bên trong một số FP32"
import struct
from decimal import Decimal


def mo_xe(x: float) -> None:
    """In ba phần của một số FP32: dấu, số mũ, phần lẻ."""
    bit = f"{struct.unpack('>I', struct.pack('>f', x))[0]:032b}"
    dau, mu, le = bit[0], bit[1:9], bit[9:]
    gia_tri = struct.unpack(">f", struct.pack(">f", x))[0]
    print(f"{x}: dấu {dau} | mũ {mu} (2^{int(mu, 2) - 127}) | lẻ {le}")
    print("   số thật sự được cất:", Decimal(gia_tri))


for x in (1.0, 0.5, 0.1, 100.1):
    mo_xe(x)
```

```output
1.0: dấu 0 | mũ 01111111 (2^0) | lẻ 00000000000000000000000
   số thật sự được cất: 1
0.5: dấu 0 | mũ 01111110 (2^-1) | lẻ 00000000000000000000000
   số thật sự được cất: 0.5
0.1: dấu 0 | mũ 01111011 (2^-4) | lẻ 10011001100110011001101
   số thật sự được cất: 0.100000001490116119384765625
100.1: dấu 0 | mũ 10000101 (2^6) | lẻ 10010000011001100110011
   số thật sự được cất: 100.09999847412109375
```

Số 0,1 thật ra được cất thành 0,100000001490116... Nó lệch ở chữ số thứ chín, đúng như công thức (2) hứa.

```python title="Vạch chia thưa dần"
import math

import numpy as np

print("0.1 + 0.2 == 0.3:", 0.1 + 0.2 == 0.3)
print("math.isclose:    ", math.isclose(0.1 + 0.2, 0.3))
for kieu in (np.float16, np.float32, np.float64):
    tt = np.finfo(kieu)
    print(f"{kieu.__name__}: lớn nhất {tt.max:.3g}, epsilon {tt.eps:.2g}, "
          f"khoảng cách tới số kế tiếp của 1000: "
          f"{np.spacing(kieu(1000)):.2g}")

to = np.float32(16_777_216)  # 2 mũ 24
print("16.777.216 + 1 trong FP32 =", int(to + np.float32(1)))
print("20.000.001 trong FP32 =", int(np.float32(20_000_001)))
```

```output
0.1 + 0.2 == 0.3: False
math.isclose:     True
float16: lớn nhất 6.55e+04, epsilon 0.00098, khoảng cách tới số kế tiếp của 1000: 0.5
float32: lớn nhất 3.4e+38, epsilon 1.2e-07, khoảng cách tới số kế tiếp của 1000: 6.1e-05
float64: lớn nhất 1.8e+308, epsilon 2.2e-16, khoảng cách tới số kế tiếp của 1000: 1.1e-13
16.777.216 + 1 trong FP32 = 16777216
20.000.001 trong FP32 = 20000000
```

Vì vậy đừng bao giờ so sánh hai số thực bằng `==`. Dùng `math.isclose` hoặc `np.isclose`, và tự hỏi mức lệch nào là chấp nhận được. Cũng đừng cất mã khách hàng hay số tài khoản ở dạng số thực: dòng cuối cho thấy 20.000.001 đã biến thành 20.000.000.

### Cộng một triệu lần

```python title="Bốn cách cộng cùng một dãy số"
import math

import numpy as np


def cong_thuong(x: np.ndarray) -> np.float32:
    tong = np.float32(0)
    for v in x:
        tong += v
    return tong


def kahan(x: np.ndarray) -> np.float32:
    tong = bu = np.float32(0)  # bu: phần lẻ bị rơi ở lần cộng trước
    for v in x:
        y = v - bu
        t = tong + y
        bu = (t - tong) - y  # phần của y không vào được t
        tong = t
    return tong


x = np.full(1_000_000, 0.1, dtype=np.float32)
that = math.fsum(x.tolist())  # tổng đúng của những số FP32 đã cất
print(f"đúng ra:         {that:.4f}")
CACH = {"cộng lần lượt": cong_thuong, "Kahan": kahan, "np.sum": np.sum,
        "cộng bằng FP64": lambda x: x.sum(dtype=float)}
for ten, cach in CACH.items():
    kq = float(cach(x))
    print(f"{ten:16s} {kq:.4f}, lệch {kq - that:+.4f}")
```

```output
đúng ra:         100000.0015
cộng lần lượt    100958.3438, lệch +958.3423
Kahan            100000.0000, lệch -0.0015
np.sum           100000.0078, lệch +0.0063
cộng bằng FP64   100000.0015, lệch +0.0000
```

Cộng lần lượt bằng FP32 thừa ra gần 1%. Khi tổng vượt 33 nghìn, vạch chia ở đó thưa tới mức mỗi số 0,1 cộng vào bị làm tròn thành 0,1016, và cái thừa cứ dồn lại. **Kahan** nhớ phần lẻ bị rơi để bù vào lần sau. `np.sum` thì chia dãy thành nhiều khúc ngắn rồi cộng theo cặp, nên tổng và số hạng luôn cỡ gần nhau.

### Phương sai âm

```python title="Ba cách tính cùng một phương sai"
import numpy as np

rng = np.random.default_rng(0)
le = rng.normal(0, 0.1, 1000)  # dao động nhỏ, độ lệch chuẩn 0,1


def cach_1(x: np.ndarray) -> np.float32:  # E[x^2] - E[x]^2
    return (x * x).mean() - x.mean() ** 2


def cach_2(x: np.ndarray) -> np.float32:  # E[(x - E[x])^2]
    return ((x - x.mean()) ** 2).mean()


def welford(x: np.ndarray) -> np.float32:  # đi qua dữ liệu đúng một lần
    tb = tong = np.float32(0)
    for i, v in enumerate(x, 1):
        lech = v - tb
        tb += lech / np.float32(i)
        tong += lech * (v - tb)
    return tong / np.float32(len(x))


print(f"đúng ra (FP64): {le.var():.5f}")
print("trung bình    E[x²]-E[x]²   E[(x-E[x])²]    Welford")
for goc in (0, 10, 100, 1000, 10_000):
    x = (goc + le).astype(np.float32)
    print(f"{goc:10d}   {cach_1(x):11.5f}   {cach_2(x):12.5f}   "
          f"{welford(x):8.5f}")
```

```output
đúng ra (FP64): 0.00954
trung bình    E[x²]-E[x]²   E[(x-E[x])²]    Welford
         0       0.00954        0.00954    0.00954
        10       0.00954        0.00954    0.00954
       100       0.01270        0.00954    0.00954
      1000       0.00000        0.00954    0.00954
     10000     -24.00000        0.00954    0.00958
```

Dữ liệu dao động y hệt nhau, chỉ dời đi xa hơn. Ở mức 10.000, cách đầu tiên cho ra phương sai **âm 24**, trong khi đáp án là 0,0095. Bước tiếp theo trong code của bạn là lấy căn, và thế là có `nan`.

**Welford** đi qua dữ liệu đúng một lần, không cần biết trước trung bình, nên hợp với dữ liệu chảy về liên tục. `StandardScaler.partial_fit` của scikit-learn dùng một biến thể của nó.

### Từ logit tới loss mà không tràn

```python title="Softmax và cross-entropy an toàn"
import numpy as np


def softmax_tho(z: np.ndarray) -> np.ndarray:
    return np.exp(z) / np.exp(z).sum()


def logsumexp(z: np.ndarray) -> float:
    m = z.max()
    return float(m + np.log(np.exp(z - m).sum()))  # công thức (4)


z = np.array([1000.0, 1001.0, 999.0])
with np.errstate(all="ignore"):
    print("softmax viết thẳng:", softmax_tho(z))
print("qua log-sum-exp:   ", np.exp(z - logsumexp(z)).round(4))


def loi_tho(z: float) -> float:  # nhãn là 0, công thức chép từ sách
    p = 1 / (1 + np.exp(-z))
    return -np.log(1 - p)


def loi_tu_logit(z: float) -> float:
    return max(z, 0) + np.log1p(np.exp(-abs(z)))  # công thức (5), y = 0


print("\nlogit   qua xác suất     từ logit")
for z in (2.0, 20.0, 37.0, 40.0, -40.0):
    with np.errstate(all="ignore"):
        print(f"{z:5.0f}   {loi_tho(z):12.6g}   {loi_tu_logit(z):10.6g}")
```

```output
softmax viết thẳng: [nan nan nan]
qua log-sum-exp:    [0.2447 0.6652 0.09  ]

logit   qua xác suất     từ logit
    2        2.12693      2.12693
   20             20           20
   37            inf           37
   40            inf           40
  -40             -0   4.24835e-18
```

Ở logit bằng 37, cách qua xác suất cho loss vô cực, vì $\sigma(37)$ đã bị làm tròn thành đúng 1. Ở logit bằng $-40$ nó cho loss đúng bằng 0, nên gradient cũng bằng 0 và mẫu đó không dạy được gì nữa. PyTorch gộp sẵn hai bước trong `CrossEntropyLoss` và `BCEWithLogitsLoss`. Đưa **logit** vào, đừng tự lấy softmax trước.

### Chọn bước $h$ khi kiểm tra gradient

```python title="Nhỏ quá cũng sai"
import numpy as np


def f(x: float) -> float:
    return np.sin(x)


x, that = 1.0, np.cos(1.0)
print("    h     sai số một phía   sai số hai phía")
for k in range(1, 15, 2):
    h = 10.0**-k
    mot = (f(x + h) - f(x)) / h
    hai = (f(x + h) - f(x - h)) / (2 * h)
    print(f"10^-{k:<2d}       {abs(mot - that):.1e}           "
          f"{abs(hai - that):.1e}")
```

```output
    h     sai số một phía   sai số hai phía
10^-1        4.3e-02           9.0e-04
10^-3        4.2e-04           9.0e-08
10^-5        4.2e-06           1.1e-11
10^-7        4.2e-08           1.9e-10
10^-9        5.3e-08           3.0e-09
10^-11       1.2e-06           1.2e-06
10^-13       7.3e-04           1.8e-04
```

Đây là lý do [hàm kiểm tra gradient](/practice/gradient-bang-so) thường dùng công thức hai phía với $h$ khoảng $10^{-5}$. Và nhớ chạy nó bằng FP64: với FP32 thì sai số làm tròn đã lớn hơn thứ bạn muốn kiểm tra.

## Bẫy thường gặp trong production

### Vá bằng cách cộng thêm một số nhỏ

`log(p + 1e-8)` hết báo lỗi, nên ai cũng làm. Nhưng ở FP16, số $10^{-8}$ bị làm tròn thành 0 và bạn lại gặp `log(0)`. Ở FP32, nó làm phẳng mọi loss lớn hơn 18. Cộng epsilon là miếng băng dính. Viết lại công thức theo logit mới là chữa.

### Tính tiền bằng số thực

Cộng mười nghìn hóa đơn bằng `float` rồi so với sổ của ngân hàng, lệch vài đồng và không ai tìm ra ở đâu. Với tiền, hãy dùng số nguyên theo đơn vị nhỏ nhất (đồng, xu) hoặc kiểu `Decimal`. Trong cơ sở dữ liệu thì dùng kiểu `NUMERIC`, không dùng `REAL`.

### Đòi hai máy ra kết quả giống nhau từng bit

Phép cộng trên máy không có tính kết hợp: $(a + b) + c$ có thể khác $a + (b + c)$. GPU cộng hàng nghìn số song song theo thứ tự thay đổi giữa các lần chạy, nên kết quả lệch ở những chữ số cuối. Khi viết kiểm thử, hãy so với một mức dung sai. Chỉ bật chế độ tất định khi thật sự cần, vì nó làm chậm.

### Dời gốc trước khi chuyển sang FP32

Kinh độ `108.2062235` hay dấu thời gian `1766700000.25` cần nhiều hơn 7 chữ số. Ép thẳng sang FP32 thì vị trí nhảy từng bước gần một mét, còn thời gian nhảy từng bước 128 giây. Hãy trừ đi một mốc ở FP64 (tâm thành phố, thời điểm đầu ngày), rồi mới ép kiểu phần còn lại.

### Che `nan` đi cho nhanh

Thấy `nan` thì thay bằng 0 và chạy tiếp. Mô hình vẫn học, chỉ là học từ dữ liệu hỏng. Hãy dừng ngay ở chỗ đầu tiên sinh ra nó: `np.seterr(all="raise")` với NumPy, `torch.autograd.set_detect_anomaly(True)` với PyTorch. Rồi in ra đầu vào của đúng phép tính đó.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "dem",
    "prompt": "Bộ đếm lượt xem dùng một biến FP32, mỗi lượt cộng thêm 1. Sau vài tháng, nó dừng ở 16.777.216 dù trang web vẫn đông. Vì sao?",
    "options": [
      { "text": "Số này là giá trị lớn nhất mà FP32 chứa được", "explanation": "FP32 chứa được tới khoảng $3{,}4 \\cdot 10^{38}$, còn xa mới đầy." },
      { "text": "Ở đó hai số FP32 liền nhau cách nhau 2, cộng 1 bị làm tròn về số cũ", "explanation": "Đúng. FP32 chỉ giữ 24 chữ số nhị phân có nghĩa, nên từ $2^{24}$ trở đi không còn đủ chỗ cho hàng đơn vị. Đếm thì dùng số nguyên.", "correct": true },
      { "text": "Máy chủ tự khởi động lại và mất số liệu", "explanation": "Mất số liệu thì bộ đếm tụt xuống, không phải đứng yên ở đúng $2^{24}$." },
      { "text": "Phép cộng trong FP32 chỉ chính xác tới số thứ bảy triệu", "explanation": "FP32 có khoảng 7 *chữ số* tin được, đó là chuyện khác với bảy triệu." }
    ]
  },
  {
    "id": "nan",
    "prompt": "Mô hình phân loại chạy ổn trên FP32. Chuyển sang FP16 thì loss thành `nan` sau vài bước. Code tính `probs = exp(z) / exp(z).sum()` rồi `-log(probs + 1e-8)`. Sửa chỗ nào trước?",
    "options": [
      { "text": "Tăng `1e-8` lên `1e-4` để chắc chắn không có log của 0", "explanation": "Lấy log của 0 cho vô cực, nhưng chỗ sinh ra `nan` là vô cực chia cho vô cực ở phép chia phía trước." },
      { "text": "Giảm learning rate xuống một nửa", "explanation": "Có thể làm logit nhỏ lại một thời gian, còn công thức thì vẫn hỏng." },
      { "text": "Tính loss thẳng từ logit bằng log-sum-exp", "explanation": "Đúng. FP16 chỉ chứa tới 65.504, mà $e^{12}$ đã vượt qua. Công thức (4) không bao giờ phải tính số lớn như vậy.", "correct": true },
      { "text": "Quay lại FP32 cho toàn bộ mô hình", "explanation": "Hết `nan` cho tới khi logit chạm 89, và bạn mất hết lợi ích của FP16." }
    ]
  },
  {
    "id": "tru",
    "prompt": "Bạn cần $1 - \\cos x$ với $x$ rất nhỏ. Kết quả ra đúng bằng 0. Cách nào chữa đúng gốc?",
    "options": [
      { "text": "Nhân kết quả với một số lớn để nhìn rõ hơn", "explanation": "Số 0 nhân với gì cũng bằng 0, các chữ số đã mất từ trước." },
      { "text": "Đổi sang $2 \\sin^2(x / 2)$, không còn phép trừ nào", "explanation": "Đúng. $\\cos x$ gần bằng 1 nên phép trừ xóa hết chữ số có nghĩa. Công thức lượng giác tương đương tránh được chuyện đó.", "correct": true },
      { "text": "Làm tròn $x$ về ba chữ số trước khi tính", "explanation": "Làm mất thêm thông tin, và $\\cos x$ vẫn gần bằng 1." },
      { "text": "Tính $\\cos x$ hai lần rồi lấy trung bình", "explanation": "Hai lần cho cùng một kết quả làm tròn, trung bình không sinh ra chữ số mới." }
    ]
  },
  {
    "id": "kappa",
    "prompt": "Hệ phương trình có số điều kiện $10^{12}$, giải bằng `np.linalg.solve` với FP64. Bạn nên tin khoảng mấy chữ số của nghiệm?",
    "options": [
      { "text": "16, vì FP64 luôn đúng 16 chữ số", "explanation": "Đó là độ chính xác khi *cất* một số, chưa tính tới việc bài toán khuếch đại sai số." },
      { "text": "12, bằng số mũ của số điều kiện", "explanation": "Số mũ cho biết số chữ số bị *mất*, không phải số chữ số còn lại." },
      { "text": "Khoảng 4, vì mất chừng 12 trong 16 chữ số", "explanation": "Đúng theo công thức (6): $10^{12} \\cdot 10^{-16} = 10^{-4}$. Lỗi này là của bài toán, đổi hàm giải không cứu được.", "correct": true },
      { "text": "0, vì số điều kiện lớn nghĩa là hệ vô nghiệm", "explanation": "Hệ vẫn có nghiệm duy nhất, chỉ là nghiệm rất nhạy với dữ liệu." }
    ]
  }
]
```

### Bài tập

**Trung bình của hai số lớn.** Đồng nghiệp viết `(a + b) / 2` để tìm điểm giữa hai số FP16, và đôi khi nhận được `inf`. Hãy tìm một cặp số làm nó hỏng, rồi viết `trung_diem(a, b)` không bao giờ tràn khi hai số cùng dấu. Kiểm tra trên 100.000 cặp ngẫu nhiên: cách của bạn lệch nhiều nhất bao nhiêu phần trăm so với đáp án tính bằng FP64?

````solution title="Lời giải"
```python title="Điểm giữa không tràn"
import numpy as np


def trung_diem(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    return a + (b - a) / 2


a, b = np.float16(40_000), np.float16(50_000)
with np.errstate(over="ignore"):
    print("(a + b) / 2 =", (a + b) / 2)
print("a + (b - a) / 2 =", float(trung_diem(a, b)))

rng = np.random.default_rng(0)
a, b = rng.uniform(1, 65_000, (2, 100_000)).astype(np.float16)
that = (a.astype(float) + b.astype(float)) / 2
lech = np.abs(trung_diem(a, b).astype(float) - that) / that
print(f"tràn {np.isinf(trung_diem(a, b)).sum()} lần, "
      f"lệch nhiều nhất {lech.max():.3%}")
```

```output
(a + b) / 2 = inf
a + (b - a) / 2 = 44992.0
tràn 0 lần, lệch nhiều nhất 0.073%
```

Số lớn nhất của FP16 là 65.504, nên cộng hai số cỡ 40.000 là tràn, dù trung bình của chúng vẫn nằm gọn trong tầm. Viết thành $a + (b - a)/2$ thì không phép tính nào vượt quá hai số ban đầu. Hai số trái dấu thì ngược lại: $b - a$ mới là chỗ dễ tràn, và lúc đó $(a + b)/2$ lại an toàn.

Kết quả in ra là 44.992 chứ không phải 45.000, vì ở tầm này FP16 chỉ có vạch cách nhau 32. Mức lệch 0,07% nhỉnh hơn nửa epsilon của FP16 (0,05%, công thức 2) một chút, vì ta làm tròn hai lần.
````

Luyện thêm có chấm tự động: [cộng kiểu Kahan](/practice/cong-kahan), [phương sai trong một lượt](/practice/phuong-sai-mot-luot) và [cross-entropy từ logit](/practice/bce-tu-logit). Tiếp theo, ta quay lại xác suất, và học cách giữ cả **một dải** đáp án thay vì chỉ một con số: [suy luận Bayes](/lesson/suy-luan-bayes).
