---
title: Entropy, cross-entropy và KL
description: Đo độ bất ngờ bằng tay, hiểu con số loss hiện trên màn hình khi huấn luyện mô hình.
lesson: ly-thuyet-thong-tin
---

## Bất ngờ bao nhiêu bit? {#bao-nhieu-bit co-ban}

Tính lượng thông tin (bit) của sự kiện có xác suất $\frac{1}{8}$ và sự kiện có xác suất $\frac{1}{1000}$.

```answer
Xác suất $1/8$ = 3
Xác suất $1/1000$ = 9.966
```

````solution
$-\log_2\frac{1}{8} = 3$. $\log_2 1000 = \frac{3}{\log_{10} 2} \approx 9{,}97$. Hiếm hơn 125 lần chỉ thêm 7 bit.
````

## Entropy và mã hóa {#entropy-bon-ky-hieu co-ban}

Bốn ký hiệu A, B, C, D có xác suất $\frac{1}{2}, \frac{1}{4}, \frac{1}{8}, \frac{1}{8}$. Tính entropy theo bit. Mã hóa A = `0`, B = `10`, C = `110`, D = `111` thì trung bình mỗi ký hiệu dùng bao nhiêu bit?

```answer
Entropy = 1.75
Độ dài trung bình = 1.75
```

````solution
$H = \frac{1}{2} \cdot 1 + \frac{1}{4} \cdot 2 + \frac{1}{8} \cdot 3 + \frac{1}{8} \cdot 3 = 1{,}75$. Độ dài mã của mỗi ký hiệu đúng bằng $-\log_2 p$, nên trung bình cũng là $1{,}75$: mã này không thể ngắn hơn được nữa. Dùng mã 2 bit cho mọi ký hiệu thì phí 12,5%.
````

## Trả giá cho niềm tin sai {#tin-sai co-ban}

Đồng xu thật sự cân, $\mathbf{p} = (\frac{1}{2}, \frac{1}{2})$, nhưng bạn tin $\mathbf{q} = (\frac{1}{4}, \frac{3}{4})$. Tính cross-entropy và KL theo bit.

```answer
$H(\mathbf{p}, \mathbf{q})$ = 1.2075
$D_{\mathrm{KL}}(\mathbf{p} \Vert \mathbf{q})$ = 0.2075
```

````solution
$-\frac{1}{2}\log_2\frac{1}{4} - \frac{1}{2}\log_2\frac{3}{4} = 1 + 0{,}2075$. Trừ đi $H(\mathbf{p}) = 1$ còn $0{,}2075$ bit thừa ở mỗi lần tung.
````

## Loss trung bình của ba mẫu {#loss-ba-mau co-ban}

Mô hình gán cho lớp đúng của ba mẫu các xác suất $0{,}8$; $0{,}5$; $0{,}1$. Tính cross-entropy trung bình (nat). Mẫu thứ ba chiếm bao nhiêu phần trăm tổng loss?

```answer
Loss trung bình = 1.073
Phần của mẫu thứ ba = 71.5%
```

````solution
$-\log 0{,}8 = 0{,}223$, $-\log 0{,}5 = 0{,}693$, $-\log 0{,}1 = 2{,}303$. Tổng $3{,}219$, trung bình $1{,}073$. Mẫu thứ ba chiếm $\frac{2{,}303}{3{,}219} \approx 71{,}5\%$. Vài mẫu sai nặng thường chi phối cả loss.
````

## KL theo hai chiều {#kl-hai-chieu van-dung}

$\mathbf{p} = (0{,}9;\ 0{,}1)$ và $\mathbf{q} = (0{,}5;\ 0{,}5)$. Tính $D_{\mathrm{KL}}(\mathbf{p} \Vert \mathbf{q})$ và $D_{\mathrm{KL}}(\mathbf{q} \Vert \mathbf{p})$ theo nat.

```answer
$D_{\mathrm{KL}}(\mathbf{p} \Vert \mathbf{q})$ = 0.3681
$D_{\mathrm{KL}}(\mathbf{q} \Vert \mathbf{p})$ = 0.5108
```

````solution
Chiều thứ nhất: $0{,}9\log 1{,}8 + 0{,}1\log 0{,}2 \approx 0{,}529 - 0{,}161 = 0{,}368$.

Chiều thứ hai: $0{,}5\log\frac{0{,}5}{0{,}9} + 0{,}5\log\frac{0{,}5}{0{,}1} \approx -0{,}294 + 0{,}805 = 0{,}511$. Hai chiều khác nhau, nên KL không phải khoảng cách.
````

## Đọc perplexity {#perplexity co-ban}

Mô hình ngôn ngữ có cross-entropy 3,0 nat mỗi token. Perplexity bằng bao nhiêu? Mô hình đoán đều trên từ điển 50.000 token có perplexity bằng bao nhiêu?

```answer
Cross-entropy 3,0 = 20.09
Đoán đều = 50000
```

````solution
$e^{3} \approx 20{,}09$: mô hình phân vân như phải chọn đều giữa 20 từ. Đoán đều có cross-entropy $\log 50000 \approx 10{,}82$, nên perplexity là đúng 50.000.
````

## Câu hỏi nào đáng hỏi? {#information-gain van-dung}

10 khách hàng: 5 người mua, 5 người không. Hỏi "đã từng mua chưa?", được hai nhóm: nhóm có gồm 4 người, tất cả đều mua; nhóm chưa gồm 6 người, 1 người mua. Tính entropy (bit) trước khi hỏi, sau khi hỏi (trung bình có trọng số) và information gain.

```answer
Trước = 1
Sau = 0.390
Information gain = 0.610
```

```hint
Entropy của nhóm "chưa": $p = \frac{1}{6}$.
```

````solution
Trước: 5/5 nên 1 bit. Nhóm "có": toàn người mua, entropy 0. Nhóm "chưa": $-\frac{1}{6}\log_2\frac{1}{6} - \frac{5}{6}\log_2\frac{5}{6} \approx 0{,}650$. Trung bình: $0{,}4 \cdot 0 + 0{,}6 \cdot 0{,}650 = 0{,}390$. Câu hỏi này cho $0{,}610$ bit thông tin. Cây quyết định thử mọi câu hỏi rồi chọn câu có con số lớn nhất.
````

## Loss thấp nhất khi làm mềm nhãn {#label-smoothing van-dung}

Với label smoothing $\varepsilon = 0{,}1$ và 10 lớp, nhãn đúng thành $0{,}91$, chín lớp còn lại mỗi lớp $0{,}01$. Loss nhỏ nhất có thể đạt được là bao nhiêu nat? Lúc đó mô hình đoán lớp đúng với xác suất bao nhiêu?

```answer
Loss nhỏ nhất = 0.5003
Xác suất lớp đúng = 0.91
```

```hint
Cross-entropy nhỏ nhất khi $\mathbf{q} = \mathbf{p}$, và lúc đó nó bằng entropy của $\mathbf{p}$.
```

````solution
$-0{,}91\log 0{,}91 - 9 \cdot 0{,}01\log 0{,}01 \approx 0{,}0858 + 0{,}4145 = 0{,}5003$.

Thấy loss dừng ở 0,5 thì đừng vội cho là mô hình tệ. Bật label smoothing là đã nâng cái sàn của loss lên, nên không so được với lần chạy không bật.
````

## Biết cái này đoán được cái kia {#thong-tin-tuong-ho van-dung}

Bảng xác suất đồng thời: $P(0,0) = P(1,1) = 0{,}4$ và $P(0,1) = P(1,0) = 0{,}1$. Tính thông tin tương hỗ $I(X; Y)$ theo bit.

```answer
$I(X; Y)$ = 0.278
```

```hint
$I(X; Y) = H(Y) - H(Y \mid X)$. Biết $X$ thì $Y$ phân bố $(0{,}8;\ 0{,}2)$.
```

````solution
$P(Y = 1) = 0{,}5$ nên $H(Y) = 1$. $H(Y \mid X) = -0{,}8\log_2 0{,}8 - 0{,}2\log_2 0{,}2 \approx 0{,}722$. Vậy $I = 0{,}278$ bit. Biết $X$ giúp đoán đúng $Y$ 80% số lần, nhưng mới chỉ loại bỏ được 28% sự bất định.
````

## Hai cảm biến cùng canh một cửa {#entropy-chung van-dung}

Hai cảm biến $X$ và $Y$ cùng báo có người hay không. Chúng báo giống nhau trong $\frac{3}{4}$ số lần: cùng báo có là $\frac{3}{8}$, cùng báo không là $\frac{3}{8}$. Hai kiểu báo ngược nhau, mỗi kiểu $\frac{1}{8}$. Tính entropy chung, entropy của $Y$ khi đã biết $X$, và thông tin tương hỗ, đều bằng bit.

```answer
$H(X, Y)$ = 1.811
$H(Y \mid X)$ = 0.811
$I(X; Y)$ = 0.189
```

```hint
Mỗi cảm biến đứng riêng là một đồng xu cân. Dùng $H(X, Y) = H(X) + H(Y \mid X)$.
```

````solution
Cộng theo hàng, mỗi cảm biến báo có người với xác suất $\frac{3}{8} + \frac{1}{8} = \frac{1}{2}$, nên $H(X) = H(Y) = 1$ bit.

Biết $X$ rồi thì $Y$ giống nó với xác suất $\frac{3}{4}$, khác nó với xác suất $\frac{1}{4}$, dù $X$ báo gì. Vậy

$$
H(Y \mid X) = \tfrac{3}{4}\log_2 \tfrac{4}{3} + \tfrac{1}{4}\log_2 4 \approx 0{,}811
$$

Entropy chung là $1 + 0{,}811 = 1{,}811$, và thông tin tương hỗ là $1 - 0{,}811 = 0{,}189$ bit.

Giống nhau tới 75% số lần mà cảm biến này chỉ nói hộ cảm biến kia chưa tới một phần năm bit. Đoán bừa cũng đã giống nhau 50% rồi.
````

## Entropy của biến liên tục {#entropy-vi-phan nang-cao}

Chiều dài một chi tiết máy phân phối đều từ 0 tới 0,25 mét. Tính entropy vi phân theo bit. Đo bằng centimét thì con số này thành bao nhiêu? Câu cuối: một phân phối chuẩn có $\sigma$ tăng gấp 4 thì entropy vi phân tăng thêm bao nhiêu bit?

```answer
Đo bằng mét = -2
Đo bằng centimét = 4.644
Phần tăng thêm = 2
```

```hint
Phân phối đều trên đoạn dài $a$ có $h = \log_2 a$. Với phân phối chuẩn, $h = \frac{1}{2}\log_2(2\pi e\,\sigma^2)$.
```

````solution
Theo mét: $\log_2 0{,}25 = -2$ bit. Theo centimét, đoạn dài 25, nên $\log_2 25 \approx 4{,}644$ bit. Hai số chênh nhau đúng $\log_2 100 \approx 6{,}644$. Cùng một chi tiết máy, chỉ khác cái thước, nên đừng đọc entropy vi phân như một lượng thông tin tuyệt đối.

Với phân phối chuẩn, thay $\sigma$ bằng $4\sigma$ thì trong logarit có thêm thừa số 16, và $\frac{1}{2}\log_2 16 = 2$ bit. Cứ gấp đôi độ rộng thì thêm đúng 1 bit.
````

## Entropy lớn nhất khi chia đều {#entropy-lon-nhat nang-cao}

Dùng $D_{\mathrm{KL}}(\mathbf{p} \Vert \mathbf{u}) \ge 0$ với $\mathbf{u}$ là phân phối đều trên $K$ giá trị để chứng minh $H(\mathbf{p}) \le \log K$.

````solution
$$
D_{\mathrm{KL}}(\mathbf{p} \Vert \mathbf{u}) = \sum_i p_i\log\frac{p_i}{1/K} = \sum_i p_i\log p_i + \log K = \log K - H(\mathbf{p}) \ge 0
$$

Suy ra $H(\mathbf{p}) \le \log K$, dấu bằng khi $\mathbf{p} = \mathbf{u}$. Cách này gọn hơn hẳn dùng nhân tử Lagrange.
````
