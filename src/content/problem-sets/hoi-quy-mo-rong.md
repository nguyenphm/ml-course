---
title: Các kiểu hồi quy
description: Đọc hệ số Poisson, tìm phân vị, bớt nhạy với dòng lạ, L1 và L2 trên một trọng số, khoảng dự đoán conformal.
lesson: hoi-quy-mo-rong
---

## Đọc hệ số Poisson {#he-so-poisson co-ban}

Mô hình số khách mỗi giờ: $\log \mu = 2 + 0{,}5\, c - 0{,}1\, m$, với $c = 1$ nếu là cuối tuần, $m$ là lượng mưa (mm). Đoán số khách của một giờ ngày thường không mưa. Cuối tuần đông gấp mấy lần ngày thường? Mưa 5 mm thì số khách còn lại bao nhiêu phần trăm?

```answer
Ngày thường, không mưa = 7.389 ~ 0.01
Cuối tuần gấp = 1.649 ~ 0.005
Mưa 5 mm còn = 60.65% ~ 0.1
```

````solution
$e^2 \approx 7{,}39$ khách. Cuối tuần: nhân $e^{0{,}5} \approx 1{,}65$. Mưa 5 mm: nhân $e^{-0{,}5} \approx 0{,}607$.

Hệ số của Poisson luôn đọc theo kiểu nhân. Cuối tuần có mưa 5 mm thì hai hệ số triệt tiêu, lại đúng bằng một giờ ngày thường khô ráo.
````

## Quán mở lâu thì đông là phải {#offset van-dung}

Quán A mở 4 giờ, có 20 khách. Quán B mở 12 giờ, có 36 khách. Mô hình Poisson có offset $\log h$ với $h$ là số giờ. Tính số khách mỗi giờ của từng quán. Nếu mô hình chỉ có một hệ số chặn $b$ chung cho hai quán thì $e^b$ tốt nhất là bao nhiêu?

```answer
Quán A = 5
Quán B = 3
$e^b$ chung = 3.5
```

```hint
Loss là $\sum (h_i e^b - y_i \log(h_i e^b))$. Đạo hàm theo $b$ bằng 0 khi tổng dự đoán bằng tổng thật.
```

````solution
$\frac{20}{4} = 5$ và $\frac{36}{12} = 3$. Đông khách hơn mỗi giờ là quán A, dù B có tổng lớn hơn.

$\sum h_i e^b = \sum y_i \Rightarrow e^b = \frac{56}{16} = 3{,}5$. Đây là tổng khách chia tổng giờ, không phải trung bình của 5 và 3. Quán mở lâu hơn thì góp nhiều thông tin hơn.
````

## Hứa giờ giao hàng {#pinball van-dung}

Năm đơn gần đây mất $20, 22, 25, 30, 60$ phút. Tính tổng pinball loss với $\tau = 0{,}8$ khi hứa 25 phút và khi hứa 30 phút. Hứa bao nhiêu thì tốt hơn?

```answer
Hứa 25 = 33.6
Hứa 30 = 28.6
```

```hint
Đơn dài hơn lời hứa thì phạt $0{,}8$ mỗi phút, đơn ngắn hơn thì phạt $0{,}2$ mỗi phút.
```

````solution
Hứa 25: đơn dài hơn trễ $5 + 35 = 40$ phút, phạt 32. Đơn ngắn hơn thừa $5 + 3 = 8$ phút, phạt 1,6. Tổng 33,6.

Hứa 30: trễ $30$ phút, phạt 24. Thừa $10 + 8 + 5 = 23$ phút, phạt 4,6. Tổng 28,6.

Hứa 30 tốt hơn, và cũng là chỗ có 4 trên 5 đơn không vượt quá, đúng 80%. Hứa thêm nữa, tới tận 60, thì tổng phạt đứng yên ở 28,6, nên 30 là lời hứa ngắn nhất trong các lời hứa tốt nhất. Đơn 60 phút có thành 600 phút thì điều này vẫn đúng.
````

## Kéo mạnh tới đâu? {#huber co-ban}

Huber loss với $\delta = 2$. Tính loss và đạo hàm theo $r$ tại $r = 1$ và $r = 10$. So với loss bình phương $\frac{1}{2}r^2$ tại $r = 10$.

```answer
Loss tại 1 = 0.5
Loss tại 10 = 18
Đạo hàm tại 1 = 1
Đạo hàm tại 10 = 2
Bình phương tại 10 = 50
```

````solution
$r = 1 \le 2$: loss $\frac{1}{2}$, đạo hàm 1. $r = 10 > 2$: loss $2 \cdot (10 - 1) = 18$, đạo hàm $\delta = 2$. Bình phương cho 50, đạo hàm 10.

Dòng sai 10 đơn vị chỉ kéo mạnh gấp đôi dòng sai 1 đơn vị, thay vì gấp mười.
````

## Bao giờ thì trọng số về đúng 0? {#l1-l2 van-dung}

Một trọng số, dữ liệu đã chuẩn hóa để loss là $\frac{1}{2}(w - 3)^2$. Tìm $w$ tốt nhất khi thêm:

- ridge: $\frac{\lambda}{2} w^2$ với $\lambda = 2$,
- lasso: $\lambda \lvert w \rvert$ với $\lambda = 2$,
- lasso với $\lambda = 4$.

```answer
Ridge = 1
Lasso, $\lambda = 2$ = 1
Lasso, $\lambda = 4$ = 0
```

```hint
Ridge: đạo hàm $w - 3 + \lambda w = 0$. Lasso: với $w > 0$ thì đạo hàm là $w - 3 + \lambda$; nếu nghiệm ra âm thì đáp án là 0.
```

````solution
Ridge: $w = \frac{3}{1 + 2} = 1$. Ridge *chia*, nên không bao giờ về đúng 0.

Lasso: $w = 3 - 2 = 1$. Lasso *trừ*: với $\lambda = 4$ thì $3 - 4 < 0$, nên $w = 0$.

Cùng ra 1 ở $\lambda = 2$ nhưng vì lý do khác nhau. Trọng số to như 30 thì ridge kéo về 10, lasso chỉ kéo về 28.
````

## Gộp cả hai {#elastic-net nang-cao}

Vẫn loss $\frac{1}{2}(w - 3)^2$. Elastic net thêm $\lambda\bigl[\alpha \lvert w \rvert + \frac{1 - \alpha}{2} w^2\bigr]$ với $\lambda = 2$ và $\alpha = 0{,}5$. Tìm $w$ tốt nhất.

```answer
$w$ = 1
```

````solution
Với $w > 0$: $w - 3 + 2 \cdot 0{,}5 + 2 \cdot 0{,}5\, w = 0 \Rightarrow 2w = 2 \Rightarrow w = 1$.

Đọc theo hai bước: trừ $\lambda\alpha = 1$ như lasso, rồi chia cho $1 + \lambda(1 - \alpha) = 2$ như ridge: $\frac{3 - 1}{2} = 1$.
````

## Khoảng dự đoán có bảo đảm {#conformal van-dung}

Cất riêng 19 đơn hàng để hiệu chỉnh, muốn khoảng dự đoán đúng ít nhất 90% số lần. Phải lấy sai số tuyệt đối nhỏ thứ mấy? Với chỉ 8 đơn thì sao?

```answer
19 đơn: thứ = 18
8 đơn = chọn: Lấy sai số lớn nhất là được | *Không có bảo đảm 90% với bất kỳ khoảng hữu hạn nào
```

```hint
$k = \lceil (n + 1)(1 - \alpha) \rceil$.
```

````solution
$k = \lceil 20 \cdot 0{,}9 \rceil = 18$: sai số lớn thứ hai trong 19 cái.

Với 8 đơn: $k = \lceil 9 \cdot 0{,}9 \rceil = 9 > 8$. Lấy sai số lớn nhất chỉ bảo đảm được $\frac{8}{9} \approx 89\%$. Muốn 90% thì cần ít nhất 9 đơn, muốn 99% thì cần ít nhất 99 đơn.
````

## Lấy log rồi mũ ngược lại {#log-roi-mu nang-cao}

Số tiền mỗi khách tiêu tuân theo $y = e^{z}$ với $z \sim \mathcal{N}(1, 0{,}64)$. Dự đoán trên thang log rồi lấy $e$ mũ sẽ cho $e^1$. Trung bình thật của $y$ là $e^{\mu + \sigma^2/2}$. Tổng ngân sách bị đoán hụt bao nhiêu phần trăm?

```answer
Hụt (phần trăm) = 27.4 ~ 0.2
```

````solution
Tỉ số $\dfrac{e^{1}}{e^{1 + 0{,}32}} = e^{-0{,}32} \approx 0{,}726$, hụt khoảng 27,4%.

$e^1$ là trung vị, đúng cho "một khách điển hình". Cộng lại để lập ngân sách thì cần trung bình. Nhân thêm $e^{\sigma^2/2}$, hoặc dùng hồi quy Gamma ngay từ đầu.
````

## Hai cột kể cùng một chuyện {#vif van-dung}

Cột "diện tích mét vuông" có thể đoán gần như chính xác từ các cột khác, với $R^2 = 0{,}96$. Hệ số phóng đại phương sai là $\mathrm{VIF} = \dfrac{1}{1 - R^2}$. Tính VIF. Sai số chuẩn của hệ số này lớn gấp mấy lần so với khi các cột không liên quan?

```answer
VIF = 25
Sai số chuẩn gấp = 5
```

````solution
$\frac{1}{0{,}04} = 25$, căn bậc hai là 5.

Dự đoán giá nhà thì vẫn tốt, nhưng câu "thêm 1 mét vuông thì thêm bao nhiêu tiền" không còn đáng tin: hệ số có thể đổi dấu chỉ vì bỏ đi vài dòng dữ liệu.
````
