---
title: Chuỗi, tích phân kép và phương trình vi phân
description: Các dạng bài hay gặp trong môn giải tích 2 của trường kỹ thuật, kèm vài bài nối thẳng sang ML như lịch giảm learning rate và ngưỡng nổ của gradient descent.
lesson: giai-tich-2
---

## Thuốc tích lại trong người {#thuoc-tich-lai co-ban}

Mỗi ngày bạn uống một liều 200 mg. Sau mỗi ngày, trong người chỉ còn lại 40% lượng thuốc. Về lâu dài, lượng thuốc ngay **sau** khi uống là bao nhiêu? Ngay **trước** khi uống liều tiếp theo là bao nhiêu?

```answer
Ngay sau khi uống = 333.33
Ngay trước khi uống = 133.33
```

```hint
Ngay sau khi uống, trong người có $200 + 200 \cdot 0{,}4 + 200 \cdot 0{,}4^2 + \dots$
```

````solution
Đây là chuỗi hình học với $r = 0{,}4$, nên tổng là

$$
\frac{200}{1 - 0{,}4} = \frac{1000}{3} \approx 333{,}3
$$

Ngay trước liều tiếp theo thì chỉ còn 40% của số đó: $0{,}4 \cdot 333{,}3 \approx 133{,}3$ mg. Kiểm tra lại: $133{,}3 + 200 = 333{,}3$, khớp.
````

## Hội tụ hay phân kỳ? {#hoi-tu-hay-khong co-ban}

Với mỗi chuỗi sau, hãy cho biết nó hội tụ hay phân kỳ:

$$
A = \sum_{n=1}^{\infty} \frac{1}{n\sqrt{n}}, \qquad
B = \sum_{n=1}^{\infty} \frac{n}{n + 1}, \qquad
C = \sum_{n=1}^{\infty} \frac{(-1)^n}{\sqrt{n}}, \qquad
D = \sum_{n=1}^{\infty} \frac{3^n}{n!}
$$

```answer
$A$ = chọn: *Hội tụ | Phân kỳ
$B$ = chọn: Hội tụ | *Phân kỳ
$C$ = chọn: *Hội tụ | Phân kỳ
$D$ = chọn: *Hội tụ | Phân kỳ
```

```hint
Trước khi dùng phép thử nào, hãy nhìn xem số hạng có tiến về 0 không.
```

````solution
- $A$: số hạng là $1/n^{1{,}5}$, số mũ lớn hơn 1 nên hội tụ.
- $B$: số hạng tiến về 1 chứ không về 0. Cộng vô số con số gần bằng 1 thì phân kỳ.
- $C$: dấu xen kẽ và $1/\sqrt{n}$ giảm dần về 0, nên hội tụ theo phép thử Leibniz. Bỏ dấu xen kẽ đi thì chuỗi phân kỳ, vì số mũ là 0,5.
- $D$: tỉ số hai số hạng liên tiếp là $\frac{3}{n + 1}$, tiến về 0, nhỏ hơn 1 nên hội tụ. Tổng của nó là $e^3 - 1$.
````

## Lịch giảm learning rate nào hợp lệ? {#lich-learning-rate van-dung}

Điều kiện Robbins–Monro đòi $\sum \eta_t = \infty$ và $\sum \eta_t^2 < \infty$. Lịch nào dưới đây thỏa cả hai?

```answer
$\eta_t = 1/t$ = chọn: *Thỏa | Không thỏa
$\eta_t = 1/\sqrt{t}$ = chọn: Thỏa | *Không thỏa
$\eta_t = 1/t^2$ = chọn: Thỏa | *Không thỏa
$\eta_t = 1/t^{0{,}75}$ = chọn: *Thỏa | Không thỏa
```

```hint
Với $\eta_t = 1/t^p$ thì $\eta_t^2 = 1/t^{2p}$. Áp dụng ranh giới số mũ bằng 1 cho cả hai chuỗi.
```

````solution
Với $\eta_t = 1/t^p$, chuỗi thứ nhất phân kỳ khi $p \le 1$, chuỗi thứ hai hội tụ khi $2p > 1$. Vậy cần $\frac{1}{2} < p \le 1$.

- $p = 1$ và $p = 0{,}75$: nằm trong khoảng, thỏa.
- $p = 0{,}5$: $\sum 1/t$ phân kỳ, nhiễu không tắt hẳn.
- $p = 2$: tổng quãng đường hữu hạn, có thể dừng giữa đường.

Trong deep learning người ta vẫn dùng $1/\sqrt{t}$ hay lịch hình cosin. Hai điều kiện này bảo đảm hội tụ khi chạy mãi mãi, còn ta chỉ chạy một số bước có hạn.
````

## Bán kính hội tụ {#ban-kinh-hoi-tu van-dung}

Tìm bán kính hội tụ $R$ của chuỗi

$$
\sum_{n=1}^{\infty} \frac{x^n}{n\,2^n}
$$

rồi xét hai đầu mút: tại $x = R$ và $x = -R$ chuỗi hội tụ hay phân kỳ?

```answer
$R$ = 2
Tại $x = R$ = chọn: Hội tụ | *Phân kỳ
Tại $x = -R$ = chọn: *Hội tụ | Phân kỳ
```

```hint
$c_n = \frac{1}{n\,2^n}$, tính $\lim \lvert c_n / c_{n+1} \rvert$.
```

````solution
$$
\left\lvert \frac{c_n}{c_{n+1}} \right\rvert = \frac{(n + 1)\,2^{n+1}}{n\,2^n} = 2 \cdot \frac{n + 1}{n} \to 2
$$

Tại $x = 2$ chuỗi thành $\sum 1/n$, chuỗi điều hòa, phân kỳ. Tại $x = -2$ chuỗi thành $\sum (-1)^n/n$, đan dấu và giảm về 0, hội tụ. Phép thử tỉ số không nói gì về hai đầu mút, nên lần nào cũng phải thử riêng.
````

## Diện tích của vùng dài vô tận {#tich-phan-suy-rong co-ban}

Tính

$$
I_1 = \int_0^{\infty} e^{-3x}\,dx, \qquad
I_2 = \int_1^{\infty} \frac{1}{x^3}\,dx
$$

Còn $\int_1^{\infty} \frac{1}{\sqrt{x}}\,dx$ thì hữu hạn hay vô hạn?

```answer
$I_1$ = 1/3
$I_2$ = 1/2
Tích phân thứ ba = chọn: Hữu hạn | *Vô hạn
```

````solution
$$
I_1 = \lim_{b \to \infty} \left[ -\frac{1}{3} e^{-3x} \right]_0^b = \frac{1}{3},
\qquad
I_2 = \lim_{b \to \infty} \left[ -\frac{1}{2x^2} \right]_1^b = \frac{1}{2}
$$

Tích phân thứ ba là $\lim (2\sqrt{b} - 2)$, vô hạn, vì số mũ 0,5 không lớn hơn 1.

$I_1$ cho biết vì sao mật độ của phân phối mũ là $3e^{-3x}$: phải nhân 3 thì tổng diện tích mới bằng 1.
````

## Thu nhập kiểu Pareto {#pareto van-dung}

Số tiền một khách chi tiêu, tính bằng triệu đồng, có mật độ $p(x) = \alpha / x^{\alpha + 1}$ với $x \ge 1$. Lấy $\alpha = 3$, tính trung bình và xác suất khách chi hơn 2 triệu. Với những giá trị $\alpha$ nào thì phương sai không tồn tại?

```answer
Trung bình = 1.5
$P(X > 2)$ = 1/8
Phương sai không tồn tại = chọn: Khi $\alpha \le 1$ | *Khi $\alpha \le 2$ | Khi $\alpha \le 3$
```

```hint
Phương sai cần $\mathbb{E}[X^2] = \int_1^{\infty} x^2 \cdot \alpha\,x^{-\alpha - 1}\,dx$.
```

````solution
$$
\mathbb{E}[X] = \int_1^{\infty} 3x^{-3}\,dx = \frac{3}{2},
\qquad
P(X > 2) = \int_2^{\infty} 3x^{-4}\,dx = \frac{1}{8}
$$

$\mathbb{E}[X^2] = \alpha \int_1^{\infty} x^{1 - \alpha}\,dx$, chỉ hữu hạn khi $\alpha - 1 > 1$, tức $\alpha > 2$. Khi $\alpha$ nằm giữa 1 và 2, trung bình thì có nhưng phương sai vô hạn. Lúc đó định lý giới hạn trung tâm quen thuộc không dùng được, và A/B test trên doanh thu rất dễ kết luận nhầm.
````

## Tích phân kép trên hình chữ nhật {#tich-phan-kep co-ban}

Tính

$$
\iint_D (x + 2y)\,dx\,dy, \qquad D: 0 \le x \le 1, \; 0 \le y \le 2
$$

```answer
Kết quả = 5
```

```hint
Tính tích phân theo $x$ trước, coi $y$ là hằng số.
```

````solution
$$
\int_0^2 \left( \int_0^1 (x + 2y)\,dx \right) dy
= \int_0^2 \left( \frac{1}{2} + 2y \right) dy
= \left[ \frac{y}{2} + y^2 \right]_0^2 = 1 + 4 = 5
$$

Cách nhìn khác: chiều cao trung bình của mặt $x + 2y$ trên hình chữ nhật là $0{,}5 + 2 = 2{,}5$, nhân với diện tích sàn là 2 thì được 5.
````

## Đổi thứ tự thì mới tính được {#doi-thu-tu van-dung}

Tích phân sau không tính được theo thứ tự đang viết, vì $e^{x^2}$ không có nguyên hàm dạng quen thuộc:

$$
\int_0^1 \int_y^1 e^{x^2}\,dx\,dy
$$

Hãy đổi thứ tự rồi tính.

```answer
Kết quả = 0.859141
```

```hint
Vẽ vùng $0 \le y \le x \le 1$. Với mỗi $x$ thì $y$ chạy từ đâu tới đâu?
```

````solution
Vùng lấy tích phân là tam giác. Với mỗi $x$ từ 0 tới 1, biến $y$ chạy từ 0 tới $x$:

$$
\int_0^1 \int_0^x e^{x^2}\,dy\,dx = \int_0^1 x\,e^{x^2}\,dx = \left[ \frac{1}{2} e^{x^2} \right]_0^1 = \frac{e - 1}{2} \approx 0{,}859
$$

Tích phân bên trong sinh ra đúng thừa số $x$ mà ta cần để đổi biến. Đây là dạng bài kinh điển của đề thi giải tích 2.
````

## Mật độ của hai biến {#mat-do-dong-thoi van-dung}

$X$ và $Y$ có mật độ đồng thời $p(x, y) = c\,(x + y)$ trên hình vuông $0 \le x, y \le 1$. Tìm $c$, tính $P(X + Y \le 1)$ và $\mathbb{E}[X]$.

```answer
$c$ = 1
$P(X + Y \le 1)$ = 1/3
$\mathbb{E}[X]$ = 7/12
```

```hint
Tổng xác suất trên cả hình vuông phải bằng 1. Với $\mathbb{E}[X]$, tính mật độ biên $p(x)$ trước.
```

````solution
$\iint (x + y)\,dx\,dy = \frac{1}{2} + \frac{1}{2} = 1$, nên $c = 1$.

$$
P(X + Y \le 1) = \int_0^1 \int_0^{1-x} (x + y)\,dy\,dx
= \int_0^1 \left( x(1 - x) + \frac{(1-x)^2}{2} \right) dx = \frac{1}{6} + \frac{1}{6} = \frac{1}{3}
$$

Mật độ biên: $p(x) = \int_0^1 (x + y)\,dy = x + \frac{1}{2}$. Suy ra

$$
\mathbb{E}[X] = \int_0^1 x\left(x + \frac{1}{2}\right) dx = \frac{1}{3} + \frac{1}{4} = \frac{7}{12}
$$

Hai biến này không độc lập, vì $x + y$ không tách được thành một hàm của $x$ nhân một hàm của $y$.
````

## Phi tiêu và tọa độ cực {#toa-do-cuc van-dung}

Hai câu, đều dùng tọa độ cực:

1. Tính $\iint_D (x^2 + y^2)\,dx\,dy$ với $D$ là hình tròn bán kính 2.
2. Điểm rơi của phi tiêu có hai tọa độ độc lập, mỗi tọa độ theo phân phối chuẩn $\mathcal{N}(0, 1)$. Xác suất phi tiêu rơi cách tâm hơn 2 đơn vị là bao nhiêu?

```answer
Câu 1 = 25.1327
Câu 2 = 0.135335
```

```hint
Câu 2: mật độ đồng thời là $\frac{1}{2\pi} e^{-(x^2 + y^2)/2}$, và $dx\,dy = r\,dr\,d\theta$.
```

````solution
Câu 1:

$$
\int_0^{2\pi} \int_0^2 r^2 \cdot r\,dr\,d\theta = 2\pi \cdot \frac{2^4}{4} = 8\pi \approx 25{,}13
$$

Câu 2:

$$
P(R > 2) = \int_0^{2\pi} \int_2^{\infty} \frac{1}{2\pi} e^{-r^2/2}\,r\,dr\,d\theta = e^{-2} \approx 0{,}135
$$

Trong một chiều, xác suất lệch quá 2 độ lệch chuẩn chỉ khoảng 0,046. Hai chiều đã là 0,135. Số chiều càng nhiều thì điểm càng dễ nằm xa tâm, và đó là khởi đầu của lời nguyền số chiều.
````

## Tách biến {#tach-bien co-ban}

Giải phương trình $y' = 2xy$ với $y(0) = 3$. Tính $y(1)$.

```answer
$y(1)$ = 8.154845
```

```hint
Đưa $y$ sang một bên: $\frac{dy}{y} = 2x\,dx$.
```

````solution
Lấy tích phân hai vế: $\log y = x^2 + C$, nên $y = A\,e^{x^2}$. Điều kiện $y(0) = 3$ cho $A = 3$. Vậy $y(1) = 3e \approx 8{,}155$.
````

## Ly cà phê lúc 4 giờ chiều {#nua-doi-caffeine co-ban}

Caffeine trong máu giảm theo $y' = -ky$ và cứ 5 giờ thì còn một nửa. Tính $k$. Uống ly cà phê có 200 mg caffeine lúc 4 giờ chiều thì tới nửa đêm còn bao nhiêu mg?

```answer
$k$ = 0.138629
Lúc nửa đêm = 65.975
```

````solution
Nghiệm là $y = y_0\,e^{-kt}$. Còn một nửa sau 5 giờ: $e^{-5k} = \frac{1}{2}$, nên $k = \frac{\log 2}{5} \approx 0{,}139$ mỗi giờ.

Từ 4 giờ chiều tới nửa đêm là 8 giờ: $200 \cdot 2^{-8/5} \approx 66$ mg. Gần bằng một phần ba ly, nên khó ngủ là phải.
````

## Tin đồn lan trong trường {#tin-don van-dung}

Phần trường đã nghe tin đồn tuân theo $y' = y(1 - y)$, với $t$ tính bằng giờ. Lúc đầu có 1% trường biết. Sau bao lâu thì một nửa trường biết? Lúc tin lan nhanh nhất, mỗi giờ có thêm bao nhiêu phần của trường nghe tin?

```answer
Thời gian để một nửa trường biết = 4.59512
Tốc độ lớn nhất = 0.25
```

```hint
Nghiệm là $y = \sigma(t + c)$ với $\sigma(c) = 0{,}01$. Sigmoid bằng $\frac{1}{2}$ khi bên trong bằng 0.
```

````solution
$\sigma(c) = 0{,}01$ cho $c = \log\frac{0{,}01}{0{,}99} = -\log 99$. Một nửa trường biết khi $t + c = 0$, tức $t = \log 99 \approx 4{,}6$ giờ.

Hàm $y(1 - y)$ lớn nhất tại $y = \frac{1}{2}$, bằng $\frac{1}{4}$. Đây cũng là lý do đạo hàm của sigmoid không bao giờ quá 0,25, và chồng nhiều lớp sigmoid thì gradient teo dần.
````

## Euler bằng tay {#euler-bang-tay co-ban}

Dùng phương pháp Euler cho $y' = y$, $y(0) = 1$ để ước lượng $y(1)$. Lần đầu lấy bước $h = 0{,}5$, lần sau lấy $h = 0{,}25$. Lần nào gần đáp số thật hơn?

```answer
Với $h = 0{,}5$ = 2.25
Với $h = 0{,}25$ = 2.44140625
Gần hơn = chọn: Bước dài $h = 0{,}5$ | *Bước ngắn $h = 0{,}25$
```

````solution
Mỗi bước nhân $y$ với $1 + h$. Hai bước: $1{,}5^2 = 2{,}25$. Bốn bước: $1{,}25^4 \approx 2{,}441$. Đáp số thật là $e \approx 2{,}718$.

Sai số giảm từ 0,468 xuống 0,277, chưa đúng một nửa vì bước còn dài. Cho bước ngắn dần thì $(1 + h)^{1/h}$ tiến về $e$, đúng định nghĩa của số $e$ qua lãi kép.
````

## Khi nào Euler nổ? {#euler-no van-dung}

Dùng Euler cho $y' = -10y$, $y(0) = 1$. Bước $h$ lớn nhất mà $y$ vẫn không phóng to dần là bao nhiêu? Với $h = 0{,}25$, sau 3 bước $y$ bằng bao nhiêu?

```answer
$h$ lớn nhất = 0.2
$y$ sau 3 bước = -3.375
```

```hint
Mỗi bước nhân $y$ với $1 - 10h$. Muốn không nổ thì trị tuyệt đối của số nhân không vượt 1.
```

````solution
$\lvert 1 - 10h \rvert \le 1$ cho $0 \le h \le 0{,}2$. Với $h = 0{,}25$, số nhân là $-1{,}5$ nên sau 3 bước được $(-1{,}5)^3 = -3{,}375$, trong khi đáp số thật là $e^{-7{,}5}$, gần như bằng 0.

Đổi tên gọi thì đây là bài về learning rate: hàm loss $\frac{1}{2} \cdot 10\,\theta^2$ có độ cong 10, và learning rate lớn nhất là $2/10 = 0{,}2$.
````

## Vì sao số mũ 1 là ranh giới? {#vi-sao-p-bang-1 nang-cao}

Chứng minh $\sum_{n=1}^{\infty} \frac{1}{n^2}$ hội tụ bằng cách so nó với tích phân $\int_1^{\infty} \frac{1}{x^2}\,dx$. Từ đó suy ra một cái trần cho tổng.

```hint
Với $n \ge 2$, trên đoạn từ $n - 1$ tới $n$ ta luôn có $\frac{1}{x^2} \ge \frac{1}{n^2}$.
```

````solution
Trên đoạn $[n - 1, n]$, đồ thị $1/x^2$ nằm trên mức $1/n^2$, nên diện tích của đoạn đó ít nhất bằng $1/n^2$. Cộng các đoạn từ $n = 2$ trở đi:

$$
\sum_{n=2}^{\infty} \frac{1}{n^2} \le \int_1^{\infty} \frac{1}{x^2}\,dx = 1
$$

Tổng riêng tăng dần mà không vượt quá $1 + 1 = 2$, nên phải đứng lại. Giá trị thật là $\pi^2/6 \approx 1{,}645$, đúng là nhỏ hơn 2.

Với $1/n$ thì làm ngược lại: trên đoạn $[n, n + 1]$ đồ thị nằm dưới mức $1/n$, nên tổng $n$ số hạng đầu lớn hơn $\log(n + 1)$, mà logarit thì đi ra vô cùng.
````
