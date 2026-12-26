---
title: Đại số cơ bản
description: Lũy thừa, logarit, tổng, phương trình bậc hai và những hàm số xuất hiện khắp nơi trong ML.
---

## Lũy thừa và căn

### Nhân và chia lũy thừa cùng cơ số

$$
a^m \cdot a^n = a^{m+n}, \qquad \frac{a^m}{a^n} = a^{m-n}
$$

Nhân thì cộng số mũ, chia thì trừ số mũ. Chỉ dùng được khi cùng cơ số $a$.

### Lũy thừa của lũy thừa

$$
(a^m)^n = a^{mn}, \qquad (ab)^n = a^n b^n
$$

Mũ chồng mũ thì nhân hai số mũ với nhau.

### Số mũ 0, âm và phân số

$$
a^0 = 1, \qquad a^{-n} = \frac{1}{a^n}, \qquad a^{1/n} = \sqrt[n]{a}
$$

Mũ âm là nghịch đảo, mũ phân số là căn. Vì vậy `x ** 0.5` trong Python là căn bậc hai.

## Logarit

### Định nghĩa logarit

$$
\log_a b = c \iff a^c = b, \qquad a > 0,\ a \ne 1,\ b > 0
$$

Trả lời câu hỏi: $a$ mũ mấy thì bằng $b$? Chỉ lấy được logarit của số dương.

### Logarit của tích và thương

$$
\log(xy) = \log x + \log y, \qquad \log\frac{x}{y} = \log x - \log y
$$

Biến phép nhân thành phép cộng. Nhờ nó mà tích của hàng nghìn xác suất tính được trên máy.

### Logarit của lũy thừa

$$
\log x^k = k \log x
$$

Kéo số mũ xuống. Dùng để giải phương trình có ẩn ở trên mũ.

### Đổi cơ số

$$
\log_a x = \frac{\log x}{\log a}
$$

Từ logarit tự nhiên ra cơ số bất kỳ. $\log_2 x = \log x / \log 2$ đổi từ nat sang bit.

### Mũ và logarit triệt tiêu nhau

$$
e^{\log x} = x, \qquad \log e^x = x, \qquad e \approx 2{,}71828
$$

Hai phép làm ngược nhau. Trong ML, $\log$ không ghi cơ số là logarit tự nhiên.

## Hằng đẳng thức và phương trình

### Bình phương của tổng

$$
(a \pm b)^2 = a^2 \pm 2ab + b^2
$$

Xuất hiện mỗi khi khai triển sai số bình phương.

### Hiệu hai bình phương

$$
a^2 - b^2 = (a - b)(a + b)
$$

Hay dùng để rút gọn phân thức khi tính giới hạn.

### Phương trình bậc hai

$$
ax^2 + bx + c = 0 \;\Rightarrow\; x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

Có hai nghiệm thực khi $b^2 - 4ac > 0$. Dùng để tìm trị riêng của ma trận $2 \times 2$.

### Tổng và tích hai nghiệm

$$
x_1 + x_2 = -\frac{b}{a}, \qquad x_1 x_2 = \frac{c}{a}
$$

Định lý Viète, giúp kiểm tra nhanh hai nghiệm vừa tìm được.

### Hoàn thành bình phương

$$
ax^2 + bx + c = a\left(x + \frac{b}{2a}\right)^2 + c - \frac{b^2}{4a}
$$

Nhìn ra ngay đáy parabol tại $x = -b/(2a)$. Là mẹo chính khi biến đổi phân phối chuẩn.

## Tổng và tích

### Tính chất của dấu tổng

$$
\sum_{i} (a x_i + b y_i) = a\sum_{i} x_i + b\sum_{i} y_i
$$

Hằng số đưa ra ngoài được, tổng tách ra được. Nhưng tổng của tích không bằng tích các tổng.

### Tổng các số từ 1 tới n

$$
\sum_{i=1}^{n} i = \frac{n(n+1)}{2}, \qquad \sum_{i=1}^{n} i^2 = \frac{n(n+1)(2n+1)}{6}
$$

Vòng lặp lồng nhau kiểu "mỗi cặp một lần" chạy khoảng $n^2/2$ bước là vì tổng đầu tiên.

### Tổng cấp số nhân

$$
\sum_{t=0}^{n-1} r^t = \frac{1 - r^n}{1 - r}, \qquad \sum_{t=0}^{\infty} r^t = \frac{1}{1 - r}\ \ (\lvert r \rvert < 1)
$$

Dùng cho momentum, discount factor và trung bình trượt có trọng số giảm dần.

### Logarit của tích thành tổng

$$
\log \prod_{i=1}^{n} p_i = \sum_{i=1}^{n} \log p_i
$$

Lý do log-likelihood tồn tại: tránh nhân quá nhiều số nhỏ tới mức máy làm tròn thành 0.

### Tăng trưởng kép và quy tắc 70

$$
S_n = S_0 (1 + r)^n, \qquad n_{\times 2} = \frac{\log 2}{\log(1 + r)} \approx \frac{0{,}7}{r}
$$

$r$ là phần tăng mỗi kỳ, $n_{\times 2}$ là số kỳ để gấp đôi. Tăng 7% mỗi tháng thì khoảng 10 tháng là gấp đôi. [Luyện tập](/practice/lai-kep).

### Trung bình trượt mũ

$$
m_t = \beta\, m_{t-1} + (1 - \beta)\, x_t = (1 - \beta) \sum_{i=0}^{t-1} \beta^i x_{t-i} + \beta^t m_0
$$

Giá trị càng cũ càng nhẹ cân, nhớ xa khoảng $1/(1 - \beta)$ bước. Khởi đầu $m_0 = 0$ thì chia cho $1 - \beta^t$ để sửa phần bị hụt lúc đầu.

## Logic và tập hợp

### Phủ định câu "mọi" và câu "tồn tại"

$$
\neg\,(\forall x,\ P(x)) \iff \exists x,\ \neg P(x)
$$

"Mọi mẫu đều có nhãn" sai khi có ít nhất một mẫu không có nhãn. Ngược lại, muốn bác bỏ "tồn tại" thì phải kiểm tra hết.

### Quy tắc De Morgan

$$
\overline{A \cup B} = \overline{A} \cap \overline{B}, \qquad \overline{A \cap B} = \overline{A} \cup \overline{B}
$$

Phủ định của "hoặc" là "và" giữa các phủ định. Trong pandas: `~(a | b)` giống hệt `~a & ~b`.

### Câu kéo theo và phản đảo

$$
(P \Rightarrow Q) \iff (\neg Q \Rightarrow \neg P)
$$

"Trời mưa thì đường ướt" tương đương với "đường không ướt thì trời không mưa". Nó **không** tương đương với "đường ướt thì trời mưa".

## Số trong máy tính

### Sai số làm tròn của số thực

$$
\operatorname{fl}(x) = x(1 + \delta), \qquad \lvert \delta \rvert \le \tfrac{1}{2}\varepsilon, \qquad \varepsilon_{64} \approx 2{,}2 \cdot 10^{-16}, \quad \varepsilon_{32} \approx 1{,}2 \cdot 10^{-7}
$$

Mỗi phép tính sai một tỉ lệ rất nhỏ. Số 32-bit giữ được chừng 7 chữ số có nghĩa, số 64-bit chừng 16. [Bài học](/lesson/so-thuc-va-on-dinh-so).

### Hiệu của hai số gần bằng nhau

$$
\frac{\text{err}}{\lvert a - b \rvert} \approx \varepsilon\, \frac{\lvert a \rvert + \lvert b \rvert}{2\, \lvert a - b \rvert}
$$

Hai số càng sát nhau thì hiệu của chúng càng mất nhiều chữ số đúng. Cách chữa là biến đổi công thức cho khỏi phải trừ, như $\sqrt{x+1} - \sqrt{x} = \dfrac{1}{\sqrt{x+1} + \sqrt{x}}$.

## Các hàm số hay gặp trong ML

### Sigmoid

$$
\sigma(z) = \frac{1}{1 + e^{-z}}, \qquad \sigma(-z) = 1 - \sigma(z)
$$

Ép mọi số thực vào khoảng $(0, 1)$ để đọc như xác suất. Xem [bài toán phổ thông](/lesson/toan-pho-thong-cho-ml).

### Logit

$$
\operatorname{logit}(p) = \log\frac{p}{1 - p}, \qquad \sigma(\operatorname{logit}(p)) = p
$$

Hàm ngược của sigmoid: từ xác suất quay về số thực. Mô hình tính ra logit trước, xác suất sau.

### Tanh

$$
\tanh(z) = \frac{e^z - e^{-z}}{e^z + e^{-z}} = 2\sigma(2z) - 1
$$

Giống sigmoid nhưng nằm trong $(-1, 1)$ và đối xứng quanh 0.

### ReLU và softplus

$$
\operatorname{ReLU}(z) = \max(0, z), \qquad \operatorname{softplus}(z) = \log(1 + e^z)
$$

ReLU cắt phần âm về 0. Softplus là bản trơn của nó, luôn dương, đạo hàm là sigmoid.

### Softmax

$$
\operatorname{softmax}(\mathbf{z})_i = \frac{e^{z_i}}{\sum_{j=1}^{K} e^{z_j}}
$$

Biến $K$ số thực thành $K$ xác suất cộng lại bằng 1. Cộng cùng một số vào mọi $z_i$ thì kết quả không đổi.

### Log-sum-exp

$$
\log\sum_j e^{z_j} = m + \log\sum_j e^{z_j - m}, \qquad m = \max_j z_j
$$

Trừ số lớn nhất trước khi lấy mũ để không bị tràn số. Mọi thư viện tính softmax theo cách này.

### Lượng giác cần nhớ

$$
\begin{aligned}
\sin^2 x + \cos^2 x &= 1 \\
\sin(a + b) &= \sin a \cos b + \cos a \sin b \\
\cos(a + b) &= \cos a \cos b - \sin a \sin b
\end{aligned}
$$

Hai công thức cộng giải thích vì sao mã hóa vị trí sin–cos cho phép dịch vị trí bằng một phép quay.

## Số phức

### Nhân hai số phức

$$
(a + bi)(c + di) = (ac - bd) + (ad + bc)\,i, \qquad i^2 = -1
$$

Nhân hai số phức là nhân độ dài và cộng góc. Vì vậy nhân với một số phức có độ dài 1 là một phép quay.

### Công thức Euler

$$
e^{i\theta} = \cos\theta + i\sin\theta
$$

Điểm trên vòng tròn đơn vị ở góc $\theta$. Biến đổi Fourier và mã hóa vị trí xoay (RoPE) đều viết gọn nhờ công thức này.
