---
title: Đại số và hàm số
description: Lũy thừa, logarit, ký hiệu tổng, hàm hợp và hàm sigmoid. Những phép biến đổi bạn sẽ gặp lại trong mọi bài sau.
lesson: toan-pho-thong-cho-ml
---

## Rút gọn lũy thừa {#rut-gon-luy-thua co-ban}

Tính giá trị của $A = 2^3 \cdot 2^{-5} \cdot 4^2$ và $B = \dfrac{(3^2)^3}{3^4}$.

```answer
$A$ = 4
$B$ = 9
```

```hint
Đưa hết về cùng một cơ số: $4 = 2^2$. Nhân thì cộng số mũ, chia thì trừ số mũ.
```

````solution
$$
A = 2^3 \cdot 2^{-5} \cdot 2^4 = 2^{3 - 5 + 4} = 2^2 = 4
$$

$$
B = \frac{3^{6}}{3^4} = 3^{2} = 9
$$
````

## Logarit không cần máy tính {#tinh-logarit co-ban}

Tính $\log_2 32$, $\log_{10} 0{,}001$ và $\log e^{2{,}5}$. Trong khóa học, $\log$ không ghi cơ số là logarit tự nhiên.

Sau đó dùng $\log_{10} 2 \approx 0{,}301$ để tính $\log_2 10$.

```answer
$\log_2 32$ = 5
$\log_{10} 0{,}001$ = -3
$\log e^{2{,}5}$ = 2.5
$\log_2 10$ = 3.32
```

```hint
$\log_a b$ là câu trả lời cho câu hỏi: "$a$ mũ mấy thì bằng $b$?"
```

````solution
$2^5 = 32$ nên $\log_2 32 = 5$. $10^{-3} = 0{,}001$ nên kết quả là $-3$. Logarit tự nhiên và hàm mũ $e^x$ triệt tiêu nhau, còn lại $2{,}5$.

Đổi cơ số:

$$
\log_2 10 = \frac{\log_{10} 10}{\log_{10} 2} = \frac{1}{0{,}301} \approx 3{,}32
$$

Con số 3,32 đáng nhớ: mỗi chữ số thập phân mang khoảng 3,32 bit thông tin.
````

## Bao lâu thì đạt một triệu? {#tang-truong-kep van-dung}

Một ứng dụng có 5.000 người dùng, và cứ mỗi tuần lại tăng gấp đôi. Sau bao nhiêu tuần thì **lần đầu vượt** 1 triệu người dùng (làm tròn lên tuần nguyên)?

```answer
Số tuần = 8
```

```hint
Lập phương trình $5000 \cdot 2^t = 1.000.000$ rồi lấy logarit hai vế để kéo $t$ xuống.
```

````solution
$$
2^t = 200 \quad\Rightarrow\quad t = \log_2 200 = \frac{\log 200}{\log 2} \approx 7{,}64
$$

Vậy đến tuần thứ 8 mới vượt. Kiểm tra lại: tuần 7 có $5000 \cdot 128 = 640.000$, tuần 8 có $1.280.000$.
````

## Đọc ký hiệu tổng {#ky-hieu-tong co-ban}

Tính ba tổng sau:

$$
S_1 = \sum_{i=1}^{5} (2i - 1), \qquad S_2 = \sum_{i=0}^{4} 2^i, \qquad S_3 = \sum_{i=1}^{4} \sum_{j=1}^{3} i j
$$

```answer
$S_1$ = 25
$S_2$ = 31
$S_3$ = 60
```

```hint
Với $S_3$, số $i$ không phụ thuộc $j$ nên đưa ra ngoài được: $\sum_i i \cdot \left(\sum_j j\right)$.
```

````solution
$S_1 = 1 + 3 + 5 + 7 + 9 = 25$. Tổng $n$ số lẻ đầu tiên luôn bằng $n^2$.

$S_2 = 1 + 2 + 4 + 8 + 16 = 31 = 2^5 - 1$.

$S_3 = (1 + 2 + 3 + 4)(1 + 2 + 3) = 10 \cdot 6 = 60$. Trong code, đây là hai vòng `for` lồng nhau cộng dồn `i * j`.
````

## Tổng có trọng số giảm dần {#tong-vo-han van-dung}

Mỗi ngày một nguồn dữ liệu cho bạn 10 điểm, nhưng điểm của $t$ ngày trước chỉ còn giá trị $0{,}9^t$ lần. Tính tổng giá trị của 10 ngày gần nhất ($t = 0, \dots, 9$), rồi của toàn bộ quá khứ kéo dài vô hạn.

```answer
10 ngày = 65.13
Vô hạn = 100
```

```hint
Tổng cấp số nhân: $\sum_{t=0}^{n-1} r^t = \dfrac{1 - r^n}{1 - r}$.
```

````solution
$$
10 \cdot \frac{1 - 0{,}9^{10}}{1 - 0{,}9} = 100 \,(1 - 0{,}3487) \approx 65{,}13
$$

Khi $n \to \infty$ thì $0{,}9^n \to 0$, nên tổng là $10 / 0{,}1 = 100$.

Đây chính là lý do momentum với hệ số $0{,}9$ được nói là "nhớ khoảng 10 bước": $1/(1 - 0{,}9) = 10$.
````

## Hàm hợp và hàm ngược {#ham-hop co-ban}

Cho $f(x) = 2x + 1$ và $g(x) = x^2$. Tính $f(g(3))$, $g(f(3))$ và số $x$ sao cho $f(x) = 9$.

```answer
$f(g(3))$ = 19
$g(f(3))$ = 49
$x$ = 4
```

````solution
$g(3) = 9$ nên $f(9) = 19$. $f(3) = 7$ nên $g(7) = 49$. Thứ tự áp dụng làm thay đổi kết quả.

$2x + 1 = 9$ cho $x = 4$. Mạng nơ-ron là một hàm hợp rất dài: đầu ra của lớp này là đầu vào của lớp sau.
````

## Sigmoid và chiều ngược lại {#sigmoid-hai-chieu van-dung}

Hàm sigmoid là $\sigma(z) = \dfrac{1}{1 + e^{-z}}$. Tính $\sigma(0)$ và $\sigma(\log 3)$. Sau đó tìm $z$ để $\sigma(z) = 0{,}9$.

```answer
$\sigma(0)$ = 1/2
$\sigma(\log 3)$ = 3/4
$z$ = 2.197
```

```hint
Giải $\sigma(z) = p$ ra $z = \log\dfrac{p}{1 - p}$.
```

````solution
$e^0 = 1$ nên $\sigma(0) = \frac{1}{2}$. $e^{-\log 3} = \frac{1}{3}$ nên $\sigma(\log 3) = \dfrac{1}{1 + 1/3} = \frac{3}{4}$.

Với $p = 0{,}9$:

$$
z = \log \frac{0{,}9}{0{,}1} = \log 9 \approx 2{,}197
$$

Biểu thức $\log\frac{p}{1-p}$ gọi là **logit**. Mô hình phân loại tính ra logit trước, rồi sigmoid mới biến nó thành xác suất.
````

## Chứng minh sigmoid đối xứng {#sigmoid-doi-xung van-dung}

Chứng minh $\sigma(-z) = 1 - \sigma(z)$ với mọi $z$, rồi nói xem điều này có ý nghĩa gì với bài toán phân loại hai lớp.

```hint
Bắt đầu từ $1 - \sigma(z)$, quy đồng, rồi nhân cả tử và mẫu với $e^{z}$.
```

````solution
$$
1 - \sigma(z) = 1 - \frac{1}{1 + e^{-z}} = \frac{e^{-z}}{1 + e^{-z}} = \frac{1}{e^{z} + 1} = \sigma(-z)
$$

Bước thứ ba nhân cả tử lẫn mẫu với $e^z$.

Ý nghĩa: nếu $\sigma(z)$ là xác suất của lớp "có" thì $\sigma(-z)$ là xác suất của lớp "không". Đổi tên hai lớp cho nhau chỉ là đổi dấu của $z$, mô hình không thiên vị lớp nào.
````

## Bất đẳng thức với giá trị tuyệt đối {#bat-dang-thuc co-ban}

Một cảm biến báo lỗi khi giá trị $x$ thỏa $\lvert 2x - 3 \rvert \ge 5$. Khoảng giá trị bình thường là khoảng mở $(a, b)$ nào?

```answer
$a$ = -1
$b$ = 4
```

```hint
$\lvert u \rvert < 5$ nghĩa là $-5 < u < 5$.
```

````solution
Bình thường khi $\lvert 2x - 3 \rvert < 5$, tức $-5 < 2x - 3 < 5$. Cộng 3 vào cả ba vế: $-2 < 2x < 8$. Chia 2: $-1 < x < 4$.
````

## Tìm đáy parabol không cần đạo hàm {#day-parabol van-dung}

Tìm $x$ làm cho $f(x) = 2x^2 - 8x + 11$ nhỏ nhất, và giá trị nhỏ nhất đó.

```answer
$x$ = 2
Giá trị nhỏ nhất = 3
```

```hint
Viết lại thành $2(x - \square)^2 + \square$.
```

````solution
$$
2x^2 - 8x + 11 = 2(x^2 - 4x + 4) - 8 + 11 = 2(x - 2)^2 + 3
$$

Bình phương không bao giờ âm, nên nhỏ nhất là 3, đạt khi $x = 2$. Mẹo này gọi là hoàn thành bình phương, dùng rất nhiều khi biến đổi phân phối chuẩn.
````

## Điểm giữa trên thang log {#thang-log van-dung}

Bạn thử learning rate từ $10^{-5}$ tới $10^{-1}$. Lấy trung bình cộng của hai đầu thì gần như chỉ thử những giá trị lớn. Điểm chính giữa **trên thang log** là bao nhiêu? Trung bình cộng thông thường là bao nhiêu?

```answer
Giữa trên thang log = 0.001
Trung bình cộng = 0.050005
```

````solution
Trên thang log ta lấy trung bình của số mũ: $\frac{-5 + (-1)}{2} = -3$, tức $10^{-3} = 0{,}001$. Cách tính này trùng với căn bậc hai của tích hai đầu.

Trung bình cộng là $\frac{0{,}00001 + 0{,}1}{2} \approx 0{,}05$. Chọn ngẫu nhiên đều trên $[10^{-5}, 10^{-1}]$ thì 90% số lần thử rơi vào khoảng lớn hơn $0{,}01$. Vì vậy learning rate luôn được dò trên thang log.
````

## Hai mươi dịch vụ nối nhau {#chuoi-dich-vu van-dung}

Một yêu cầu phải đi qua 20 dịch vụ, mỗi dịch vụ chạy đúng 99,9% số lần, độc lập với nhau. Tỉ lệ yêu cầu chạy đúng từ đầu tới cuối là bao nhiêu phần trăm? Nếu mỗi dịch vụ chỉ đạt 99% thì sao?

```answer
Mỗi dịch vụ 99,9% = 98.02%
Mỗi dịch vụ 99% = 81.79%
```

````solution
Độc lập nên nhân xác suất: $0{,}999^{20} \approx 0{,}9802$ và $0{,}99^{20} \approx 0{,}8179$.

Mẹo nhẩm: khi $\epsilon$ nhỏ thì $(1 - \epsilon)^n \approx 1 - n\epsilon$, nên $0{,}999^{20} \approx 1 - 0{,}02 = 0{,}98$.
````

## Tích của một nghìn xác suất {#tich-qua-nho nang-cao}

Một câu có 1.000 từ, mô hình gán cho mỗi từ xác suất $0{,}5$. Xác suất cả câu là $P = 0{,}5^{1000}$.

Tính $\log_{10} P$ và $\log P$ (tự nhiên). Số dương nhỏ nhất mà `float64` ghi được khoảng $5 \cdot 10^{-324}$. Vậy với câu 1.100 từ, `0.5 ** 1100` cho ra gì?

```answer
$\log_{10} P$ = -301.03
$\log P$ = -693.15
Kết quả với 1.100 từ = chọn: Số rất nhỏ nhưng đúng | *Đúng bằng 0 | Báo lỗi
```

```hint
Logarit của tích là tổng các logarit.
```

````solution
$$
\log_{10} P = 1000 \cdot \log_{10} 0{,}5 \approx -301{,}03, \qquad \log P = 1000 \cdot \log 0{,}5 \approx -693{,}15
$$

Với 1.100 từ, $\log_{10} P \approx -331$, nhỏ hơn mức `float64` ghi được, nên máy làm tròn thành 0 mà không báo gì. Đó là lý do mọi thư viện ML cộng log-xác suất thay vì nhân xác suất.
````
