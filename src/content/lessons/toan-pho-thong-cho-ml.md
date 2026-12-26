## Bạn không dốt toán, bạn chỉ quên cách đọc

Đây là công thức tính sai số của một mô hình, chép từ một bài báo:

$$
\mathcal{L}(w, b) = \frac{1}{n}\sum_{i=1}^{n}\left(y_i - (w x_i + b)\right)^2
$$

Nhiều người thấy dòng này là đóng trang. Thật ra nó chỉ nói: *với từng căn nhà, lấy giá thật trừ giá đoán, bình phương lên, rồi lấy trung bình*. Bạn hiểu câu tiếng Việt đó ngay. Thứ còn thiếu là biết đọc ký hiệu, giống như chưa biết đọc nốt nhạc dù hát rất hay.

Bài này ôn lại đúng những phần toán phổ thông mà ML dùng, theo thứ tự: đọc ký hiệu, hàm số, lũy thừa và logarit, tổng và tích, bất đẳng thức, sin và cos, số phức, vài kiểu chứng minh, cuối cùng ghép hết lại để đọc một công thức thật. Phần nào bạn còn nhớ thì lướt qua. Đọc xong mỗi phần, hãy bấm chạy đoạn code để thấy ký hiệu biến thành con số.

```video
{
  "title": "Bản chất của hàm số đường thẳng y=ax+b (Linear function) | Vật Lý Chill",
  "source": "Vật Lý Chill",
  "youtubeId": "mn4JSg1NzOs",
  "searchQuery": "Vật Lý Chill Bản chất của hàm số đường thẳng y=ax+b (Linear function) Vật Lý Chill",
  "length": "12:21",
  "lang": "vi",
  "note": "Đường thẳng y = ax + b giải thích từ bản chất, là công thức bạn sẽ gặp lại nhiều nhất trong khóa."
}
```

## Đọc ký hiệu

### Chữ cái và chỉ số

Trong toán, một chữ cái là tên của một con số, giống biến trong Python. Người viết bài báo thường theo thói quen sau:

| Ký hiệu | Đọc là | Thường dùng cho |
|---|---|---|
| $x$, $y$ | | đầu vào, đáp án thật |
| $\hat{y}$ | y mũ | giá trị mô hình đoán |
| $x_i$ | x i | phần tử thứ $i$, như `x[i]` |
| $x_{ij}$ | x i j | ô ở hàng $i$, cột $j$ |
| $w$, $b$ | | hai tham số: trọng số và độ lệch |
| $n$, $d$ | | số mẫu, số đặc trưng |

Chữ Hy Lạp không có gì cao siêu, người ta dùng chỉ vì hết chữ Latin:

| Ký hiệu | Tên | Thường dùng cho |
|---|---|---|
| $\theta$ | theta | tham số của mô hình nói chung |
| $\alpha$, $\beta$, $\gamma$ | alpha, beta, gamma | các hệ số |
| $\eta$ | eta | tốc độ học (learning rate) |
| $\lambda$ | lambda | độ mạnh của một hình phạt |
| $\mu$, $\sigma$ | mu, sigma | trung bình, độ lệch chuẩn |
| $\epsilon$ | epsilon | một số rất nhỏ |
| $\nabla$ | nabla | gradient, học ở bài sau |

### Tập hợp

- $x \in \mathbb{R}$ đọc là "x thuộc tập số thực", nghĩa là $x$ là một con số bất kỳ.
- $\mathbf{x} \in \mathbb{R}^{3}$ nghĩa là $\mathbf{x}$ gồm **3** con số xếp thành cột. Trong code, đó là mảng có `shape == (3,)`.
- $y \in \{0, 1\}$ nghĩa là $y$ chỉ có thể là 0 hoặc 1.
- $[0, 1]$ là đoạn từ 0 tới 1, gồm cả hai đầu. $(0, 1)$ thì không gồm hai đầu.

Tập hợp cũng ghép được với nhau. Lấy $A$ là những khách mua trà, $B$ là những khách mua bánh:

- $A \cup B$ là **hợp**: mua trà *hoặc* bánh, mua cả hai cũng tính.
- $A \cap B$ là **giao**: mua cả trà *và* bánh.
- $\lvert A \rvert$ là số phần tử của $A$, $\varnothing$ là tập rỗng, $A \subset B$ nghĩa là mọi phần tử của $A$ đều nằm trong $B$.

Đếm khách mua ít nhất một món thì $\lvert A \cup B \rvert = \lvert A \rvert + \lvert B \rvert - \lvert A \cap B \rvert$. Phải trừ một lần, vì người mua cả hai đã bị đếm hai lần.

### Câu chữ viết bằng ký hiệu

| Ký hiệu | Đọc là | Ví dụ |
|---|---|---|
| $\forall$ | với mọi | $\forall x \in \mathbb{R}:\ x^2 \ge 0$ |
| $\exists$ | tồn tại, có ít nhất một | $\exists x \in \mathbb{R}:\ x^2 = 2$ |
| $\Rightarrow$ | kéo theo | $x > 2 \Rightarrow x^2 > 4$ |
| $\iff$ | khi và chỉ khi | $x^2 = 0 \iff x = 0$ |

Mũi tên $\Rightarrow$ là đường **một chiều**. $x > 2$ kéo theo $x^2 > 4$, nhưng biết $x^2 > 4$ thì chưa chắc $x > 2$: thử $x = -3$. Lẫn hai chiều là lỗi lập luận phổ biến nhất, trong toán lẫn trong báo cáo: "ai bỏ dịch vụ cũng từng gọi phàn nàn" không có nghĩa "ai gọi phàn nàn cũng sẽ bỏ".

Nói ngược lại một câu cũng có quy tắc:

- Ngược của "mọi khách đều thích" là "có ít nhất một khách không thích", chứ không phải "không khách nào thích".
- Ngược của "$A$ và $B$" là "không $A$ hoặc không $B$". Ngược của "$A$ hoặc $B$" là "không $A$ và không $B$". Cặp này tên là **luật De Morgan**. Trong Python, `not (a and b)` luôn bằng `(not a) or (not b)`.

## Hàm số: cái máy nhận vào và trả ra

Hàm số $f$ là một quy tắc: đưa $x$ vào, nhận lại $f(x)$. Hàm trong Python cũng là ý đó.

### Đường thẳng

$$
f(x) = a x + b
$$

- $a$ là **độ dốc**: khi $x$ tăng 1 thì $f$ tăng $a$. Độ dốc âm nghĩa là đi xuống.
- $b$ là chỗ đường thẳng cắt trục đứng, tức giá trị khi $x = 0$.

Với công thức đoán giá thuê nhà $0{,}13x + 2$: nhà rộng thêm 1 m² thì đắt thêm 0,13 triệu. Chỉ nhìn con số mà nói ra được câu đó là bạn đã biết đọc mô hình.

Có hai điểm thì tìm được đường thẳng: $a$ bằng độ tăng của $y$ chia cho độ tăng của $x$. Đường đi qua $(1, 5)$ và $(3, 11)$ có $a = \frac{11 - 5}{3 - 1} = 3$, rồi $b = 5 - 3 \times 1 = 2$.

### Parabol

$f(x) = x^2$ có hình cái bát, thấp nhất tại $x = 0$. ML mê hình cái bát vì nó có đúng **một đáy**, mà huấn luyện mô hình chính là đi tìm đáy.

Dạng $f(x) = (x - 3)^2 + 4$ là cái bát dời sang phải 3 và nâng lên 4. Đáy ở $x = 3$, giá trị thấp nhất là 4. Đọc được đáy từ công thức là một kỹ năng rất đáng tiền.

### Hàm lồng trong hàm

$f(g(x))$ nghĩa là đưa $x$ qua $g$ trước, lấy kết quả đưa tiếp vào $f$. Với $g(x) = 2x + 1$ và $f(u) = u^2$ thì $f(g(3)) = f(7) = 49$. Mạng nơ-ron chỉ là rất nhiều hàm lồng vào nhau như vậy.

## Lũy thừa, hàm mũ và logarit

### Quy tắc lũy thừa

$$
\begin{gathered}
a^m \cdot a^n = a^{m+n} \qquad \frac{a^m}{a^n} = a^{m-n} \qquad (a^m)^n = a^{mn} \\[0.9em]
a^0 = 1 \qquad a^{-n} = \frac{1}{a^n} \qquad a^{1/2} = \sqrt{a}
\end{gathered}
$$

Đừng học thuộc, hãy viết ra: $2^3 \cdot 2^2$ là $(2\cdot 2\cdot 2)(2 \cdot 2)$, đếm được 5 số 2, nên là $2^5$. Muốn quy tắc chia cho kết quả $a^{3-3} = a^0$ khớp với $\frac{a^3}{a^3} = 1$ thì $a^0$ buộc phải bằng 1.

### Số e và hàm mũ

Hàm mũ $e^x$, cũng viết là $\exp(x)$, dùng cơ số $e \approx 2{,}718$. Bạn sẽ gặp nó khắp nơi vì ba tính chất:

- luôn **dương**, dù $x$ âm tới đâu, nên rất hợp để biến một số bất kỳ thành thứ giống xác suất;
- tăng cực nhanh: $e^{10}$ đã hơn 22.000;
- đạo hàm của nó bằng chính nó, bài về đạo hàm sẽ cho thấy điều đó tiện thế nào.

```video
{
  "title": "Số e là gì? Con số sinh ra từ lòng tham của con người",
  "source": "Miravect",
  "youtubeId": "QnuZriJQDt0",
  "searchQuery": "Miravect Số e là gì Con số sinh ra từ lòng tham của con người",
  "length": "8:04",
  "lang": "vi",
  "note": "Số e từ đâu ra: câu chuyện gửi tiền lấy lãi ghép ngày càng nhanh."
}
```

### Logarit: hỏi ngược lại số mũ

$\log_2 8$ hỏi: "2 mũ mấy thì bằng 8?". Đáp án là 3. Vậy thôi.

$$
\log_a x = y \iff a^y = x
$$

Cơ số $a$ phải dương và khác 1, còn $x$ phải **dương**: lấy một số dương mũ bao nhiêu cũng không ra 0 hay số âm. Vì vậy `math.log(0)` báo lỗi, và nhiều công thức ML phải cộng thêm một số rất nhỏ trước khi lấy log.

Trong ML, $\log x$ không ghi cơ số thường là logarit tự nhiên, cơ số $e$, có nơi viết $\ln x$. Trong NumPy là `np.log`. Khóa học này cũng dùng $\log$ theo nghĩa đó.

Ba quy tắc cần nhớ, đúng với mọi $a$ và $b$ dương:

$$
\log(ab) = \log a + \log b \qquad \log\frac{a}{b} = \log a - \log b \qquad \log a^k = k \log a
$$

Lý do quy tắc đầu đúng: nhân hai lũy thừa thì cộng số mũ, mà logarit chính là số mũ.

**Logarit biến phép nhân thành phép cộng.** Đây là lý do nó có mặt trong gần như mọi công thức loss. Xác suất của 1000 sự kiện độc lập là tích của 1000 số nhỏ hơn 1, nhỏ tới mức máy tính làm tròn thành 0. Lấy log thì nó thành tổng của 1000 số âm, máy cộng ngon lành:

```python title="Vì sao người ta luôn lấy log"
import math

p = 0.01                       # mỗi sự kiện có xác suất 1%
tich = 1.0
tong_log = 0.0
for _ in range(1000):
    tich *= p
    tong_log += math.log(p)
print("Nhân trực tiếp:", tich)          # máy hết chỗ ghi, thành 0
print("Cộng log:", round(tong_log, 2))  # vẫn so sánh được
```

```output
Nhân trực tiếp: 0.0
Cộng log: -4605.17
```

Đồ thị của $\log x$: bằng 0 tại $x = 1$, âm khi $x < 1$, lao xuống âm vô cùng khi $x$ tiến về 0, và tăng rất chậm khi $x$ lớn. Vì tăng chậm nên log còn dùng để **nén** những dữ liệu chênh nhau quá nhiều, như thu nhập hay lượt xem.

```video
{
  "title": "Logarit là gì? Từ tờ giấy đến Mặt Trăng",
  "source": "Tiệm Cận",
  "youtubeId": "c9yMCnX5atA",
  "searchQuery": "Tiệm Cận Logarit là gì Từ tờ giấy đến Mặt Trăng",
  "length": "13:36",
  "lang": "vi",
  "note": "Gấp đôi tờ giấy bao nhiêu lần thì tới Mặt Trăng, và logarit trả lời câu đó ra sao."
}
```

## Tổng và tích: vòng lặp viết bằng ký hiệu

$$
\sum_{i=1}^{4} i^2 = 1^2 + 2^2 + 3^2 + 4^2 = 30
$$

Chữ $\sum$ (sigma hoa) nghĩa là cộng lại. Bên dưới ghi biến chạy bắt đầu từ đâu, bên trên ghi dừng ở đâu, bên phải là thứ cần cộng. Dịch thẳng sang Python là một vòng lặp:

```python title="Ký hiệu tổng và tích là vòng lặp"
import math

print(sum(i**2 for i in range(1, 5)))        # tổng từ i=1 tới 4
print(math.prod(i for i in range(1, 6)))     # tích 1.2.3.4.5

x = [2, 4, 9]
print(sum(x) / len(x))                       # trung bình cộng

# Tổng hai lớp: cộng mọi ô của một bảng
bang = [[1, 2, 3], [4, 5, 6]]
print(sum(bang[i][j] for i in range(2) for j in range(3)))
```

```output
30
120
5.0
21
```

Lưu ý: toán đếm từ 1 tới $n$ **gồm cả** $n$, Python đếm từ 0 tới $n-1$. Lệch chỗ này là nguồn lỗi muôn thuở khi chép công thức vào code.

Ba phép biến đổi dùng liên tục:

$$
\sum_i c\,x_i = c\sum_i x_i \qquad \sum_i (x_i + y_i) = \sum_i x_i + \sum_i y_i \qquad \sum_{i=1}^{n} c = nc
$$

Nhưng $\sum x_i y_i$ **không** bằng $\sum x_i \cdot \sum y_i$, và $\sum x_i^2$ không bằng $\left(\sum x_i\right)^2$. Thử với hai số 1 và 2: $1 + 4 = 5$, còn $(1 + 2)^2 = 9$.

Chữ $\prod$ (pi hoa) là nhân lại. Kết hợp với logarit ta có công thức sẽ dùng cả khóa học:

$$
\log \prod_{i=1}^{n} p_i = \sum_{i=1}^{n} \log p_i
$$

```video
{
  "title": "140. Ký hiệu Sigma cho tổng",
  "source": "Khan Academy Vietnam",
  "youtubeId": "2jz5_vqW9MU",
  "searchQuery": "Khan Academy Vietnam 140. Ký hiệu Sigma cho tổng",
  "length": "4:27",
  "lang": "vi",
  "note": "Ký hiệu sigma cho người mới, bốn phút."
}
```

### Cộng mãi mà không ra vô cực: cấp số nhân

Một quán có 80% khách tháng này quay lại vào tháng sau. Trung bình một khách mới sẽ ghé bao nhiêu tháng? Tháng đầu chắc chắn có mặt: 1. Tháng thứ hai còn 0,8. Tháng thứ ba còn $0{,}8^2 = 0{,}64$. Cứ thế cộng lại:

$$
S_n = 1 + r + r^2 + \dots + r^{n-1} = \sum_{k=0}^{n-1} r^k
$$

Dãy số mà số sau bằng số trước nhân với cùng một $r$ gọi là **cấp số nhân**. Có một mẹo để tính tổng mà không phải cộng từng số. Nhân cả tổng với $r$ thì được gần như chính nó, chỉ lệch hai đầu:

$$
\begin{aligned}
S_n &= 1 + r + r^2 + \dots + r^{n-1} \\
r S_n &= \phantom{1 + {}} r + r^2 + \dots + r^{n-1} + r^n
\end{aligned}
$$

Lấy dòng trên trừ dòng dưới, mọi thứ ở giữa triệt tiêu: $S_n - rS_n = 1 - r^n$. Vậy khi $r \ne 1$:

$$
S_n = \frac{1 - r^n}{1 - r}
\qquad\qquad
\sum_{k=0}^{\infty} r^k = \frac{1}{1 - r} \quad (-1 < r < 1)
$$

Vế phải có được vì khi $r$ nằm giữa $-1$ và $1$, $r^n$ teo dần về 0. Với $r = 0{,}8$, tổng là $1 / 0{,}2 = 5$: trung bình mỗi khách gắn bó 5 tháng.

```python title="Cộng tay và công thức"
r = 0.8                                    # 80% khách tháng này quay lại
tong, so_hang = 0.0, 1.0
for thang in range(1, 41):
    tong += so_hang                        # cộng tỉ lệ khách còn ở lại
    so_hang *= r                           # tháng sau còn 80% của số đó
    if thang in (1, 3, 10, 20, 40):
        cong_thuc = (1 - r**thang) / (1 - r)
        print(f"{thang:2d} tháng: cộng tay {tong:.4f}"
              f"   công thức {cong_thuc:.4f}")
print("cộng mãi mãi:", round(1 / (1 - r), 4))
```

```output
 1 tháng: cộng tay 1.0000   công thức 1.0000
 3 tháng: cộng tay 2.4400   công thức 2.4400
10 tháng: cộng tay 4.4631   công thức 4.4631
20 tháng: cộng tay 4.9424   công thức 4.9424
40 tháng: cộng tay 4.9993   công thức 4.9993
cộng mãi mãi: 5.0
```

Công thức $\frac{1}{1 - r}$ sẽ theo bạn suốt khóa học. Trung bình trượt với hệ số 0,9 "nhớ" khoảng $1/(1 - 0{,}9) = 10$ bước gần nhất, và [học tăng cường](/lesson/hoc-tang-cuong) với hệ số chiết khấu 0,99 nhìn xa khoảng 100 bước, đều từ đây mà ra.

## Bất đẳng thức, trị tuyệt đối, max và argmax

- Nhân hai vế của bất đẳng thức với số **âm** thì dấu đổi chiều: $2 < 3$ nhưng $-2 > -3$. Vì vậy "làm cho $f$ lớn nhất" và "làm cho $-f$ nhỏ nhất" là một việc. Thư viện ML chỉ biết tìm nhỏ nhất, nên mới có những loss mang dấu trừ.
- $\lvert x \rvert$ là khoảng cách từ $x$ tới 0. $\lvert a - b \rvert$ là khoảng cách giữa $a$ và $b$.
- $\max(0, x)$ giữ số dương và biến số âm thành 0. Hàm này tên là ReLU, dùng trong rất nhiều mạng nơ-ron.
- $\max_x f(x)$ là **giá trị** lớn nhất. $\operatorname*{arg\,max}_x f(x)$ là **vị trí** $x$ đạt giá trị đó. Hỏi "ai cao nhất lớp" là argmax, hỏi "người cao nhất cao bao nhiêu" là max.

```python title="max khác argmax"
diem = {"mèo": 0.2, "chó": 0.7, "chim": 0.1}
print("max:", max(diem.values()))
print("argmax:", max(diem, key=diem.get))
```

```output
max: 0.7
argmax: chó
```

## Sin và cos: tọa độ trên một vòng tròn

Hồi phổ thông, sin và cos đi với tam giác vuông. Trong ML, hãy nghĩ tới **kim đồng hồ**, dễ nhớ hơn nhiều. Vẽ vòng tròn bán kính 1 quanh gốc tọa độ, đặt một cây kim dài 1 nằm ngang chỉ sang phải, rồi quay nó *ngược* chiều kim đồng hồ một góc $\theta$. Đầu kim dừng ở điểm $(\cos\theta, \sin\theta)$:

- $\cos\theta$ là tọa độ ngang: đầu kim lệch sang phải bao nhiêu.
- $\sin\theta$ là tọa độ dọc: đầu kim cao bao nhiêu.

![Bên trái: vòng tròn bán kính 1, cây kim quay 60 độ, cos là tọa độ ngang và sin là tọa độ dọc của đầu kim. Bên phải: đồ thị của sin và cos khi góc đi từ 0 tới hai pi, quay đủ một vòng thì cả hai trở về giá trị ban đầu.](/images/vong-tron-don-vi.svg)

Cứ hình dung cây kim là đọc được ngay các giá trị hay gặp:

| Góc | Kim chỉ | $\cos\theta$ | $\sin\theta$ |
|---|---|---|---|
| 0° | sang phải | 1 | 0 |
| 60° | chếch lên | 0,5 | 0,87 |
| 90° | thẳng lên trên | 0 | 1 |
| 180° | sang trái | −1 | 0 |
| 360° | quay đủ vòng, về chỗ cũ | 1 | 0 |

Kim dài 1, nên theo định lý Pythagoras thì $\cos^2\theta + \sin^2\theta = 1$ với mọi góc. Ở đây $\cos^2\theta$ là cách viết gọn của $(\cos\theta)^2$. Cũng vì kim dài 1 nên sin và cos luôn nằm từ $-1$ tới $1$.

### Radian: đo góc bằng quãng đường

Một vòng bằng 360 độ là do con người đặt ra. Toán hay đo góc theo cách khác, gọi là **radian**: quãng đường mà đầu kim đi được trên vòng tròn bán kính 1. Quay hết một vòng là đi hết chu vi $2\pi \approx 6{,}28$. Vậy 360 độ bằng $2\pi$ radian, 180 độ bằng $\pi$ radian, 90 độ bằng $\frac{\pi}{2}$ radian. Muốn đổi độ sang radian thì nhân với $\frac{\pi}{180}$.

Vì sao phải bày thêm một đơn vị? Khi góc rất nhỏ, đầu kim đi gần như thẳng đứng, nên độ cao gần bằng quãng đường: $\sin\theta \approx \theta$. Nhờ vậy [đạo hàm của sin](/lesson/gioi-han-dao-ham-tich-phan) đúng bằng cos, không phải nhân thêm hệ số nào. Vì thế `math.sin` và `np.sin` đều nhận **radian**. Quên đổi là lỗi ai cũng từng mắc:

```python title="Sin và cos nhận radian, không nhận độ"
import math

for do in (0, 60, 90, 180):
    goc = math.radians(do)              # do * pi / 180
    print(f"{do:>3} độ = {goc:.2f} radian,"
          f" cos = {math.cos(goc):5.2f}, sin = {math.sin(goc):.2f}")
print("Quên đổi:", round(math.sin(90), 2))  # đáng lẽ phải là 1
```

```output
  0 độ = 0.00 radian, cos =  1.00, sin = 0.00
 60 độ = 1.05 radian, cos =  0.50, sin = 0.87
 90 độ = 1.57 radian, cos =  0.00, sin = 1.00
180 độ = 3.14 radian, cos = -1.00, sin = 0.00
Quên đổi: 0.89
```

### ML dùng sin và cos để làm gì?

- **Đo xem hai hướng có giống nhau không.** Cosine của góc giữa hai mũi tên bằng 1 khi cùng hướng, bằng 0 khi vuông góc, bằng $-1$ khi ngược hướng. Tìm kiếm và gợi ý phim dựa vào đúng con số này, bạn sẽ gặp nó ở [bài sau](/lesson/vector-va-ma-tran).
- **Xoay.** Muốn xoay cả mặt phẳng thì chỉ cần biết hai trục xoay tới đâu, nên [ma trận xoay](/lesson/bien-doi-tuyen-tinh-va-eigenvector) gồm toàn sin và cos.
- **Ghi lại thứ lặp theo chu kỳ.** 23 giờ và 0 giờ chỉ cách nhau một tiếng, nhưng hai con số 23 và 0 thì xa nhau. Đổi giờ thành một điểm trên vòng tròn là chúng đứng cạnh nhau trở lại. [Bài về đặc trưng](/lesson/dac-trung-va-du-lieu-bang) dùng mẹo này cho tháng và giờ, còn [Transformer](/lesson/kien-truc-transformer) dùng nó để đánh dấu vị trí của từng chữ.

```video
{
  "title": "Bản Chất Của Lượng Giác - Vì Sao Sin Và Cos Xuất Hiện Khắp Mọi Nơi",
  "source": "median",
  "youtubeId": "HI4JF--cae8",
  "searchQuery": "median Bản Chất Của Lượng Giác Vì Sao Sin Và Cos Xuất Hiện Khắp Mọi Nơi",
  "lang": "vi",
  "note": "Xem để hiểu vì sao sin và cos có mặt ở những chỗ không thấy tam giác nào."
}
```

## Số phức: một cặp số biết xoay

Lần đọc đầu bạn có thể bỏ qua phần này, khi nào gặp lại số phức thì quay về.

Phương trình $x^2 = -1$ không có nghiệm nào trong các số bạn quen, vì bình phương số nào cũng không âm. Người ta bèn đặt ra một số mới, gọi là $i$, với đúng một tính chất: $i^2 = -1$. **Số phức** là số có dạng

$$
z = a + b\,i
$$

trong đó $a$ là phần thực, $b$ là phần ảo. Cứ coi nó là điểm $(a, b)$ trên mặt phẳng, tức là một cây kim như ở phần trên, chỉ khác là dài bao nhiêu cũng được. Độ dài của kim là $\lvert z \rvert = \sqrt{a^2 + b^2}$.

Cộng hai số phức thì cộng từng phần. Nhân thì cứ khai triển rồi thay $i^2 = -1$:

$$
(a + bi)(c + di) = (ac - bd) + (ad + bc)\,i
$$

Thử nhân $1$ với $i$, rồi nhân tiếp với $i$: được $i$, rồi $-1$. Kim đang chỉ sang phải, sau một lần nhân thì chỉ lên trên, sau hai lần thì chỉ sang trái. **Nhân với $i$ là xoay 90 độ.** Tổng quát hơn, nhân hai số phức thì độ dài nhân với nhau, còn góc thì cộng lại.

Cây kim dài 1 ở góc $\theta$ được viết gọn bằng **công thức Euler**:

$$
e^{i\theta} = \cos\theta + i\sin\theta
$$

Cách viết này không phải cho đẹp: nhân hai lũy thừa thì cộng số mũ, và ở đây số mũ chính là góc.

```video
{
  "title": "Số Phức Là Gì? Từ i² = -1 Đến Điện Thoại, AI Và Thế Giới Hiện Đại",
  "source": "Toán Thầy Việt",
  "youtubeId": "Dkxhykqz5VE",
  "searchQuery": "Toán Thầy Việt Số Phức Là Gì Từ i² -1 Đến Điện Thoại AI Và Thế Giới Hiện Đại",
  "length": "4:48",
  "lang": "vi",
  "note": "Số phức từ đâu ra và người ta dùng nó làm gì, trong chưa tới năm phút."
}
```

```python title="Nhân số phức là xoay và co giãn"
import cmath
import math

z = 2 + 1j                  # Python viết i là j
print("độ dài:", round(abs(z), 3))
print("nhân với i:", z * 1j)

xoay = cmath.exp(1j * math.radians(60))     # kim dài 1, góc 60 độ
w = z * xoay
print("độ dài sau khi xoay:", round(abs(w), 3))
goc = math.degrees(cmath.phase(w) - cmath.phase(z))
print("góc tăng thêm:", round(goc, 1), "độ")
```

```output
độ dài: 2.236
nhân với i: (-1+2j)
độ dài sau khi xoay: 2.236
góc tăng thêm: 60.0 độ
```

Trong ML bạn sẽ gặp số phức ở ba chỗ: [trị riêng](/lesson/bien-doi-tuyen-tinh-va-eigenvector) của ma trận xoay, [biến đổi Fourier](/lesson/am-thanh-va-giong-noi) khi xử lý âm thanh, và cách [LLM hiện đại](/lesson/llm-hien-dai) đánh dấu vị trí của từng chữ bằng cách xoay vector.

## Vì sao tin được? Bốn kiểu lập luận

Trong khóa thỉnh thoảng có đoạn mở đầu bằng "Vì sao?" rồi vài dòng biến đổi. Đó là **chứng minh**. Nghe thì ghê, nhưng gần như chỗ nào cũng là một trong bốn kiểu sau.

**Đi thẳng.** Bắt đầu từ điều đã biết, đi từng bước tới điều cần có. Vì sao tổng hai số lẻ luôn chẵn? Số lẻ nào cũng viết được thành $2a + 1$, với $a$ là số nguyên. Cộng hai số như vậy: $(2a + 1) + (2b + 1) = 2(a + b + 1)$, chia hết cho 2. Xong.

**Phản chứng.** Giả sử điều ngược lại, rồi chỉ ra nó tự mâu thuẫn. Vì sao không có số lớn nhất? Giả sử có, gọi nó là $M$. Nhưng $M + 1$ còn lớn hơn $M$. Vô lý, nên không có.

**Quy nạp.** Dùng khi cần một điều đúng với mọi số nguyên $n = 1, 2, 3, \dots$ Hãy nghĩ tới hàng domino: quân đầu tiên đổ, và quân nào đổ cũng xô đổ quân kế tiếp, thế là cả hàng đổ. Thử với công thức

$$
1 + 2 + \dots + n = \frac{n(n+1)}{2}
$$

- *Quân đầu tiên.* Với $n = 1$, vế trái là 1, vế phải là $\frac{1 \cdot 2}{2} = 1$. Khớp.
- *Quân này xô quân kia.* Giả sử đã đúng với $n$. Cộng thêm $n + 1$ vào hai vế, vế phải thành $\frac{n(n+1)}{2} + (n + 1) = \frac{(n+1)(n+2)}{2}$, đúng là công thức đó với $n + 1$ thay chỗ cho $n$.

Nhờ công thức này bạn đếm được ngay: $n$ người bắt tay nhau đủ mọi cặp thì có $\frac{n(n-1)}{2}$ cái bắt tay. Bảng dữ liệu có 1 triệu dòng mà đòi so từng cặp là gần 500 tỉ phép so.

**Phản ví dụ.** Muốn *bác bỏ* một câu có chữ "luôn luôn" thì chỉ cần một trường hợp sai. Chiều ngược lại thì không được như vậy: thử đúng bao nhiêu lần cũng chưa phải là chứng minh.

```python title="Đúng 40 lần liên tiếp mà vẫn sai"
def la_so_nguyen_to(m):
    return m > 1 and all(m % k for k in range(2, int(m**0.5) + 1))


# n * n + n + 41 cho ra 41, 43, 47, 53... toàn số nguyên tố
n = 0
while la_so_nguyen_to(n * n + n + 41):
    n += 1
so = n * n + n + 41
print(f"đúng với {n} số đầu tiên, gãy ở n = {n}")
print(f"{so} = {round(so**0.5)} x {round(so**0.5)}")
```

```output
đúng với 40 số đầu tiên, gãy ở n = 40
1681 = 41 x 41
```

Nhớ ví dụ này khi code của bạn qua được cả 40 test. Test tìm ra cái sai, chứ không chứng minh được cái đúng.

```video
{
  "title": "Năm Cách Chứng Minh: Vì Sao 40 Lần Đúng Vẫn Chưa Đủ? (Quy Nạp, Phản Chứng, Chuồng Bồ Câu)",
  "source": "Mật Mã Toán Học",
  "youtubeId": "T1cIYeh9hpM",
  "searchQuery": "Mật Mã Toán Học Năm Cách Chứng Minh Vì Sao 40 Lần Đúng Vẫn Chưa Đủ Quy Nạp Phản Chứng Chuồng Bồ Câu",
  "length": "9:11",
  "lang": "vi",
  "note": "Năm cách chứng minh kể bằng hình, có đúng ví dụ 40 lần ở trên."
}
```

## Ghép lại: đọc trọn hai công thức

### Sai số bình phương trung bình

$$
\mathcal{L}(w, b) = \frac{1}{n}\sum_{i=1}^{n}\left(y_i - (w x_i + b)\right)^2
$$

Đọc từ trong ra ngoài:

1. $w x_i + b$: giá đoán cho căn nhà thứ $i$.
2. $y_i - (\dots)$: giá thật trừ giá đoán, tức độ lệch.
3. $(\dots)^2$: bình phương để lệch âm hay dương đều tính là sai, và lệch lớn bị phạt nặng.
4. $\frac{1}{n}\sum$: cộng hết rồi chia cho số căn, tức lấy trung bình.
5. $\mathcal{L}(w, b)$: kết quả phụ thuộc vào $w$ và $b$. Dữ liệu thì cố định, tham số mới là thứ ta vặn.

### Softmax: biến điểm số thành phần trăm

$$
p_i = \frac{e^{z_i}}{\sum_{j=1}^{K} e^{z_j}}
$$

Mô hình chấm điểm $z_i$ cho $K$ khả năng, điểm có thể âm. Lấy $e$ mũ cho dương hết, rồi chia cho tổng để cộng lại bằng 1. ChatGPT chọn chữ tiếp theo bằng đúng công thức này.

```python title="Dịch hai công thức sang code"
import math

x = [30, 45, 60, 75, 90]
y = [6.0, 8.1, 9.8, 12.4, 13.7]


def loss(w, b):
    return sum((yi - (w * xi + b)) ** 2 for xi, yi in zip(x, y)) / len(x)


def softmax(z):
    mu = [math.exp(v) for v in z]
    tong = sum(mu)
    return [round(m / tong, 3) for m in mu]


print("loss(0.10, 2) =", round(loss(0.10, 2), 3))
print("loss(0.13, 2) =", round(loss(0.13, 2), 3))
print("softmax:", softmax([2.0, 1.0, -1.0]))
```

```output
loss(0.10, 2) = 4.5
loss(0.13, 2) = 0.099
softmax: [0.705, 0.259, 0.035]
```

Kinh nghiệm đọc công thức lạ: **chép ra giấy, thay bằng 2 hoặc 3 con số nhỏ, tính tay một lần**. Làm vậy với mỗi công thức mới trong khóa học này thì không công thức nào còn đáng sợ.

## Xem thêm bằng video

```video
{
  "title": "Logarithm Fundamentals | Ep. 6 Lockdown live math",
  "source": "3Blue1Brown",
  "youtubeId": "cEvgcoyZvB4",
  "searchQuery": "3Blue1Brown Logarithm Fundamentals Ep. 6 Lockdown live math",
  "length": "1:34:22",
  "lang": "en",
  "note": "Hơn một giờ rưỡi chỉ nói về logarit, rất hay nếu bạn muốn thật sự nắm chắc."
}
```

```video
{
  "title": "Trigonometry fundamentals | Ep. 2 Lockdown live math",
  "source": "3Blue1Brown",
  "youtubeId": "yBw67Fb31Cs",
  "searchQuery": "3Blue1Brown Trigonometry fundamentals Ep. 2 Lockdown live math",
  "lang": "en",
  "note": "Buổi dạy trực tiếp về sin, cos và radian, dành cho bạn nào muốn học lại lượng giác từ đầu."
}
```

```video
{
  "title": "Danh sách 145 ký hiệu toán học",
  "source": "Toán Thú Vị",
  "youtubeId": "5w2SAjSTfq4",
  "searchQuery": "Toán Thú Vị Danh sách 145 ký hiệu toán học",
  "length": "8:39",
  "lang": "en",
  "note": "Điểm qua các ký hiệu toán học, để dành tra cứu khi gặp ký hiệu lạ."
}
```

## Kiểm tra hiểu bài

```quiz id="toan-pho-thong"
[
  {
    "id": "log-tich",
    "prompt": "Biết $\\log a = 2$ và $\\log b = 5$. Giá trị của $\\log(a^3 b)$ là bao nhiêu?",
    "options": [
      { "text": "30", "explanation": "Bạn đã nhân 2, 3 và 5. Logarit của một tích là tổng, không phải tích." },
      { "text": "11", "explanation": "Đúng. $\\log a^3 + \\log b = 3 \\times 2 + 5 = 11$.", "correct": true },
      { "text": "13", "explanation": "Bạn đã tính $2^3 + 5$. Số mũ được đưa ra ngoài thành hệ số nhân của $\\log a$, tức là $3 \\times 2$ chứ không phải $2^3$." },
      { "text": "8", "explanation": "Bạn đã lấy $3 + 5$. Phần $\\log a^3$ bằng 3 lần $\\log a$, mà $\\log a$ bằng 2." }
    ]
  },
  {
    "id": "tong-hang",
    "prompt": "Tổng $\\sum_{i=1}^{10} (2x_i + 3)$, biết $\\sum_{i=1}^{10} x_i = 20$. Kết quả là?",
    "options": [
      { "text": "43", "explanation": "Số 3 được cộng 10 lần, không phải một lần." },
      { "text": "70", "explanation": "Đúng. $2 \\times 20 + 10 \\times 3 = 70$.", "correct": true },
      { "text": "40", "explanation": "Bạn đã quên phần $\\sum 3$." },
      { "text": "230", "explanation": "Hãy tách làm hai tổng: hệ số 2 đưa ra ngoài, còn hằng số 3 thì nhân với số lần cộng." }
    ]
  },
  {
    "id": "argmax",
    "prompt": "Mô hình cho điểm ba lớp là [1,2; 3,5; 0,4], đánh số từ 0. Phát biểu nào đúng?",
    "options": [
      { "text": "max bằng 1 và argmax bằng 3,5", "explanation": "Bạn đổi chỗ hai khái niệm. max là giá trị, argmax là vị trí." },
      { "text": "max bằng 3,5 và argmax bằng 1", "explanation": "Đúng. Giá trị lớn nhất là 3,5, nằm ở vị trí số 1.", "correct": true },
      { "text": "Cả hai đều bằng 3,5", "explanation": "argmax trả lời câu hỏi \"ở đâu\", không phải \"bao nhiêu\"." },
      { "text": "argmax bằng 2 vì đó là phần tử thứ hai", "explanation": "Đếm từ 0 thì phần tử thứ hai có vị trí 1." }
    ]
  },
  {
    "id": "dau-am",
    "prompt": "Muốn tìm $\\theta$ làm cho $g(\\theta)$ lớn nhất nhưng thư viện chỉ biết tìm nhỏ nhất. Bạn đưa cho nó hàm nào?",
    "options": [
      { "text": "$1 / g(\\theta)$", "explanation": "Chỉ đúng khi $g$ luôn dương, và dễ hỏng khi $g$ gần 0." },
      { "text": "$g(\\theta)^2$", "explanation": "Bình phương làm mất dấu, chỗ nhỏ nhất của nó không liên quan tới chỗ lớn nhất của $g$." },
      { "text": "$-g(\\theta)$", "explanation": "Đúng. Đổi dấu thì đỉnh núi thành đáy thung lũng, và vị trí $\\theta$ không đổi.", "correct": true },
      { "text": "$g(-\\theta)$", "explanation": "Cách này lật trái phải đồ thị, không biến đỉnh thành đáy." }
    ]
  },
  {
    "id": "radian",
    "prompt": "Bạn muốn tính sin của 30 độ, gõ `np.sin(30)` và nhận được −0,99. Chuyện gì đã xảy ra?",
    "options": [
      { "text": "Đây đúng là sin của 30 độ", "explanation": "Kim mới quay 30 độ thì đầu kim còn chếch lên phía trên, nên sin phải dương. Giá trị đúng là 0,5." },
      { "text": "Máy tính làm tròn số thập phân sai", "explanation": "Sai số làm tròn chỉ ở khoảng chữ số thứ 16, không thể biến 0,5 thành −0,99." },
      { "text": "NumPy hiểu là 30 radian", "explanation": "Đúng. 30 radian là quay gần 5 vòng. Hãy viết `np.sin(np.deg2rad(30))`.", "correct": true },
      { "text": "NumPy quay theo chiều kim đồng hồ", "explanation": "Đổi chiều quay thì được −0,5, không phải −0,99. NumPy cũng quay ngược chiều kim đồng hồ như sách toán." }
    ]
  },
  {
    "id": "bac-bo",
    "prompt": "Đồng nghiệp nói: \"Khách nào mua trên 1 triệu cũng quay lại trong tháng.\" Để bác bỏ câu này, bạn cần ít nhất cái gì?",
    "options": [
      { "text": "Quá nửa số khách mua trên 1 triệu không quay lại", "explanation": "Thế là quá thừa. Câu nói về *mọi* khách thì đổ ngay khi có một khách làm sai." },
      { "text": "Một khách mua trên 1 triệu mà không quay lại", "explanation": "Đúng. Một phản ví dụ là đủ để bác bỏ một câu có chữ \"mọi\". Muốn chứng minh câu đó thì ngược lại, phải xét hết.", "correct": true },
      { "text": "Một khách mua dưới 1 triệu mà vẫn quay lại", "explanation": "Câu gốc không nói gì về người mua dưới 1 triệu, nên khách này không đụng tới nó." },
      { "text": "Một mô hình dự đoán khách quay lại, chính xác trên 90%", "explanation": "Mô hình cho biết xu hướng, còn ở đây chỉ cần tìm đúng một trường hợp sai." }
    ]
  },
  {
    "id": "de-morgan",
    "prompt": "Bộ lọc giữ lại đơn `not (huy or tra_hang)`. Viết lại thế nào cho cùng kết quả?",
    "options": [
      { "text": "`(not huy) or (not tra_hang)`", "explanation": "Đơn bị hủy mà không trả hàng sẽ lọt qua, vì vế thứ hai đúng." },
      { "text": "`(not huy) and (not tra_hang)`", "explanation": "Đúng. Phủ định của \"hoặc\" là phủ định cả hai vế rồi nối bằng \"và\".", "correct": true },
      { "text": "`(not huy) or tra_hang`", "explanation": "Đơn đã trả hàng cũng được giữ lại, ngược hẳn ý muốn." },
      { "text": "`huy and tra_hang`", "explanation": "Dòng này giữ đúng những đơn vừa hủy vừa trả hàng." }
    ]
  }
]
```

**Bài tập nhỏ.** Làm bằng tay, rồi kiểm tra bằng code:

1. Rút gọn $\frac{e^{5} \cdot e^{-2}}{e^{2}}$ rồi lấy $\log$.
2. Tính $\sum_{i=1}^{3} \sum_{j=1}^{2} (i + j)$.
3. Tìm $x$ làm cho $f(x) = 5 - (x + 2)^2$ lớn nhất, và giá trị lớn nhất đó.
4. Một cây kim dài 2 đang chỉ sang phải thì quay ngược chiều kim đồng hồ 60 độ. Đầu kim dừng ở tọa độ nào?

````solution
1. Số mũ là $5 - 2 - 2 = 1$, được $e^1$. Vậy $\log e = 1$.
2. Với $i = 1$: $2 + 3 = 5$. Với $i = 2$: $3 + 4 = 7$. Với $i = 3$: $4 + 5 = 9$. Tổng là 21.
3. $(x + 2)^2$ luôn từ 0 trở lên, nên $f$ lớn nhất khi nó bằng 0, tức $x = -2$. Khi đó $f = 5$.
4. Kim dài gấp đôi thì cả hai tọa độ gấp đôi: $(2\cos\theta, 2\sin\theta)$. Với 60 độ, đầu kim ở khoảng $(1;\ 1{,}73)$.

```python title="Kiểm tra"
import math

print(math.log(math.exp(5) * math.exp(-2) / math.exp(2)))
print(sum(i + j for i in range(1, 4) for j in range(1, 3)))
print(max((5 - (x + 2) ** 2, x) for x in range(-10, 11)))
goc = math.radians(60)
print(round(2 * math.cos(goc), 2), round(2 * math.sin(goc), 2))
```

```output
1.0
21
(5, -2)
1.0 1.73
```
````

Muốn luyện thêm thì sang [bộ đề đại số và hàm số](/problems/dai-so-va-ham-so), mỗi bài đều có lời giải từng bước. Tiếp theo trong lộ trình: [vector và ma trận](/lesson/vector-va-ma-tran).
