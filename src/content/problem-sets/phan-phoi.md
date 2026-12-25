---
title: Các phân phối xác suất
description: Nhị thức, Poisson, mũ, chuẩn và định lý giới hạn trung tâm. Mỗi bài là một tình huống mà bạn phải chọn đúng phân phối.
lesson: phan-phoi-xac-suat
---

## Mười khách hàng {#nhi-thuc co-ban}

Mỗi khách bấm mua với xác suất $0{,}1$, độc lập. Trong 10 khách, tính xác suất không ai mua, xác suất có ít nhất 2 người mua, và số người mua trung bình.

```answer
Không ai mua = 0.3487
Ít nhất 2 người = 0.2639
Trung bình = 1
```

```hint
$P(X = k) = \binom{10}{k} \cdot 0{,}1^k \cdot 0{,}9^{10 - k}$. Ít nhất 2 là phần bù của 0 và 1.
```

````solution
$P(X = 0) = 0{,}9^{10} \approx 0{,}3487$. $P(X = 1) = 10 \cdot 0{,}1 \cdot 0{,}9^9 \approx 0{,}3874$. Vậy $P(X \ge 2) \approx 1 - 0{,}3487 - 0{,}3874 = 0{,}2639$. Trung bình $np = 1$.
````

## Lỗi trong một giờ {#poisson co-ban}

Hệ thống gặp trung bình 3 lỗi mỗi giờ, theo phân phối Poisson. Tính xác suất một giờ không có lỗi nào, và xác suất có từ 5 lỗi trở lên.

```answer
Không lỗi = 0.0498
Từ 5 lỗi = 0.1847
```

```hint
$P(X = k) = \dfrac{\lambda^k e^{-\lambda}}{k!}$.
```

````solution
$P(0) = e^{-3} \approx 0{,}0498$. $P(X \le 4) = e^{-3}\left(1 + 3 + \frac{9}{2} + \frac{27}{6} + \frac{81}{24}\right) \approx 0{,}8153$, nên phần còn lại là $0{,}1847$.

Vậy giờ nào có 5 lỗi thì chưa phải bất thường, cứ 5–6 giờ lại gặp một lần.
````

## Phân phối đều {#deu co-ban}

$X$ phân phối đều trên $[2, 10]$. Tính trung bình, phương sai và $P(X > 7)$.

```answer
Trung bình = 6
Phương sai = 16/3
$P(X > 7)$ = 3/8
```

````solution
Trung bình $\frac{2 + 10}{2} = 6$. Phương sai $\frac{(10 - 2)^2}{12} = \frac{16}{3}$. Phần nằm trên 7 dài 3 trong tổng độ dài 8.
````

## Chờ xe không có trí nhớ {#phan-phoi-mu van-dung}

Thời gian chờ xe có phân phối mũ, trung bình 5 phút. Tính xác suất phải chờ hơn 10 phút. Nếu đã chờ 5 phút rồi mà xe chưa tới, xác suất phải chờ thêm hơn 10 phút nữa là bao nhiêu?

```answer
Hơn 10 phút = 0.1353
Chờ thêm hơn 10 phút = 0.1353
```

```hint
$P(T > t) = e^{-t/5}$.
```

````solution
$P(T > 10) = e^{-2} \approx 0{,}1353$.

$$
P(T > 15 \mid T > 5) = \frac{e^{-15/5}}{e^{-5/5}} = e^{-2}
$$

Giống hệt. Phân phối mũ không có trí nhớ: đã chờ bao lâu không làm xe tới sớm hơn.
````

## Chiều cao {#chuan co-ban}

Chiều cao trung bình 170 cm, độ lệch chuẩn 6 cm, phân phối chuẩn. Người cao 182 cm có z-score bao nhiêu? Bao nhiêu phần trăm người cao hơn 182 cm? Khoảng giữa chứa 95% số người là từ bao nhiêu tới bao nhiêu?

```answer
$z$ = 2
Cao hơn 182 cm = 2.28%
Khoảng 95% = (158.24; 181.76)
```

````solution
$z = \frac{182 - 170}{6} = 2$. $P(Z > 2) \approx 0{,}0228$. Khoảng 95%: $170 \pm 1{,}96 \cdot 6 = 170 \pm 11{,}76$.
````

## Hiệu của hai biến chuẩn {#hieu-hai-chuan van-dung}

$X \sim \mathcal{N}(10, 4)$ và $Y \sim \mathcal{N}(5, 9)$ độc lập (số thứ hai là phương sai). Tính trung bình và phương sai của $X - Y$, rồi $P(X > Y)$.

```answer
Trung bình = 5
Phương sai = 13
$P(X > Y)$ = 0.917
```

```hint
Phương sai cộng lại dù là phép trừ. $P(X > Y) = P(X - Y > 0)$.
```

````solution
$X - Y \sim \mathcal{N}(5, 13)$. $z = \frac{0 - 5}{\sqrt{13}} \approx -1{,}387$, nên $P(X - Y > 0) = \Phi(1{,}387) \approx 0{,}917$.

Độ đo AUC cũng là một xác suất kiểu này: khả năng điểm của một mẫu dương cao hơn điểm của một mẫu âm.
````

## Trung bình của 100 yêu cầu {#gioi-han-trung-tam van-dung}

Thời gian xử lý một yêu cầu có trung bình 200 ms, độ lệch chuẩn 50 ms, phân phối lệch hẳn sang phải. Trung bình của 100 yêu cầu có độ lệch chuẩn bao nhiêu? Xác suất trung bình đó vượt 210 ms?

```answer
Độ lệch chuẩn (ms) = 5
Vượt 210 ms = 0.0228
```

````solution
$\frac{50}{\sqrt{100}} = 5$ ms. Theo định lý giới hạn trung tâm, trung bình của 100 giá trị gần như phân phối chuẩn dù từng giá trị thì không. $z = \frac{210 - 200}{5} = 2$, xác suất $\approx 0{,}0228$.
````

## Gọi điện tới khi có người nghe {#hinh-hoc co-ban}

Mỗi cuộc gọi có 20% khả năng có người nghe máy. Trung bình phải gọi bao nhiêu cuộc? Xác suất phải gọi hơn 3 cuộc?

```answer
Trung bình = 5
Hơn 3 cuộc = 0.512
```

````solution
Phân phối hình học: trung bình $\frac{1}{p} = 5$. Phải gọi hơn 3 cuộc nghĩa là 3 cuộc đầu đều hỏng: $0{,}8^3 = 0{,}512$.
````

## Từ mật độ ra xác suất {#mat-do van-dung}

$X$ có mật độ $f(x) = cx$ trên $[0, 2]$ và bằng 0 ở ngoài. Tìm $c$, rồi tính $P(X < 1)$ và $\mathbb{E}[X]$.

```answer
$c$ = 1/2
$P(X < 1)$ = 1/4
$\mathbb{E}[X]$ = 4/3
```

```hint
Toàn bộ diện tích dưới mật độ phải bằng 1.
```

````solution
$\int_0^2 cx\,dx = 2c = 1$ nên $c = \frac{1}{2}$. $P(X < 1) = \int_0^1 \frac{x}{2}\,dx = \frac{1}{4}$. $\mathbb{E}[X] = \int_0^2 \frac{x^2}{2}\,dx = \frac{8}{6} = \frac{4}{3}$.
````

## Độ trễ p99 {#phan-vi-99 van-dung}

Độ trễ của một API có phân phối mũ, trung bình 100 ms. Độ trễ p50 (trung vị) và p99 là bao nhiêu mili giây?

```answer
p50 = 69.31
p99 = 460.5
```

```hint
Tìm $t$ sao cho $e^{-t/100} = 0{,}5$, rồi $0{,}01$.
```

````solution
$t_{50} = 100 \log 2 \approx 69{,}3$ ms, $t_{99} = 100 \log 100 \approx 460{,}5$ ms.

Trung bình 100 ms nghe ổn, nhưng cứ 100 yêu cầu có một cái phải chờ gần nửa giây. Vì vậy hệ thống thật luôn theo dõi p99 chứ không chỉ trung bình.
````

## Poisson là giới hạn của nhị thức {#poisson-tu-nhi-thuc nang-cao}

Cho $X \sim \text{Binomial}(n, \lambda/n)$. Chứng minh khi $n \to \infty$ thì $P(X = k) \to \dfrac{\lambda^k e^{-\lambda}}{k!}$ với $k$ cố định.

```hint
Tách $\binom{n}{k}\frac{1}{n^k}$ ra một bên, $(1 - \lambda/n)^n$ ra một bên.
```

````solution
$$
P(X = k) = \underbrace{\frac{n(n - 1)\cdots(n - k + 1)}{n^k}}_{\to\, 1} \cdot \frac{\lambda^k}{k!} \cdot \underbrace{\left(1 - \frac{\lambda}{n}\right)^n}_{\to\, e^{-\lambda}} \cdot \underbrace{\left(1 - \frac{\lambda}{n}\right)^{-k}}_{\to\, 1}
$$

Nói cách khác: rất nhiều cơ hội, mỗi cơ hội rất hiếm khi xảy ra, thì tổng số lần xảy ra theo Poisson. Số lượt truy cập, số lỗi, số cuộc gọi đều có dạng này.
````
