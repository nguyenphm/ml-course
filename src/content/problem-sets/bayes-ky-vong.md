---
title: Xác suất có điều kiện, Bayes và kỳ vọng
description: Xét nghiệm y tế, lọc spam, kỳ vọng và phương sai. Những bài khiến trực giác hay sai nhất.
lesson: xac-suat-va-bayes
---

## Dương tính rồi có nên hoảng? {#xet-nghiem co-ban}

Bệnh có ở 1% dân số. Xét nghiệm phát hiện đúng 95% người bệnh, và báo nhầm 5% người khỏe. Bạn dương tính. Xác suất bạn thật sự có bệnh là bao nhiêu? Xét nghiệm độc lập lần hai cũng dương tính thì xác suất lên bao nhiêu?

```answer
Sau lần một = 0.161
Sau lần hai = 0.785
```

```hint
Tưởng tượng 10.000 người: bao nhiêu người bệnh dương tính, bao nhiêu người khỏe dương tính?
```

````solution
10.000 người có 100 người bệnh, 95 người dương tính. 9.900 người khỏe, 495 người dương tính nhầm. Trong 590 người dương tính chỉ có 95 người bệnh: $\frac{95}{590} \approx 16{,}1\%$.

Lần hai, dùng $16{,}1\%$ làm xác suất ban đầu mới: $\dfrac{0{,}161 \cdot 0{,}95}{0{,}161 \cdot 0{,}95 + 0{,}839 \cdot 0{,}05} \approx 0{,}785$.
````

## Một từ đáng ngờ {#loc-spam co-ban}

40% email là spam. Cụm "trúng thưởng" có trong 20% email spam và 1% email thường. Một email chứa cụm này, xác suất nó là spam là bao nhiêu?

```answer
Xác suất là spam = 0.930
```

````solution
$$
\frac{0{,}4 \cdot 0{,}2}{0{,}4 \cdot 0{,}2 + 0{,}6 \cdot 0{,}01} = \frac{0{,}08}{0{,}086} \approx 0{,}930
$$
````

## Lỗi từ nhà máy nào? {#ba-nha-may co-ban}

Ba nhà máy A, B, C làm 50%, 30%, 20% sản phẩm, với tỉ lệ lỗi 1%, 2%, 3%. Tỉ lệ lỗi chung là bao nhiêu? Lấy một sản phẩm lỗi, xác suất nó từ C là bao nhiêu?

```answer
Tỉ lệ lỗi chung = 1.7%
Từ nhà máy C = 0.353
```

````solution
Xác suất toàn phần: $0{,}5 \cdot 0{,}01 + 0{,}3 \cdot 0{,}02 + 0{,}2 \cdot 0{,}03 = 0{,}017$. Bayes: $\frac{0{,}006}{0{,}017} \approx 0{,}353$. C chỉ làm 20% sản phẩm mà gây ra hơn một phần ba số lỗi.
````

## Có nên chơi? {#tro-choi co-ban}

Tung xúc xắc: ra 6 thì được 30 nghìn, ra mặt khác mất 5 nghìn. Kỳ vọng mỗi ván là bao nhiêu nghìn đồng?

```answer
Kỳ vọng = 5/6
```

````solution
$\frac{1}{6} \cdot 30 - \frac{5}{6} \cdot 5 = 5 - \frac{25}{6} = \frac{5}{6} \approx 0{,}83$ nghìn đồng. Chơi rất nhiều ván thì lãi nhẹ, còn chơi một ván thì vẫn mất tiền 5 lần trong 6 lần.
````

## Kỳ vọng và phương sai {#ky-vong-phuong-sai co-ban}

$X$ nhận giá trị $1, 2, 3$ với xác suất $0{,}2;\ 0{,}5;\ 0{,}3$. Tính $\mathbb{E}[X]$ và $\operatorname{Var}(X)$.

```answer
$\mathbb{E}[X]$ = 2.1
$\operatorname{Var}(X)$ = 0.49
```

````solution
$\mathbb{E}[X] = 0{,}2 + 1 + 0{,}9 = 2{,}1$. $\mathbb{E}[X^2] = 0{,}2 + 2 + 2{,}7 = 4{,}9$. $\operatorname{Var}(X) = 4{,}9 - 2{,}1^2 = 0{,}49$, độ lệch chuẩn $0{,}7$.
````

## Phương sai của một tổ hợp {#phuong-sai-to-hop van-dung}

$\operatorname{Var}(X) = 4$, $\operatorname{Var}(Y) = 1$. Tính $\operatorname{Var}(2X - 3Y + 1)$ khi $X$, $Y$ độc lập, và khi $\operatorname{Cov}(X, Y) = 0{,}5$.

```answer
Độc lập = 25
$\operatorname{Cov} = 0{,}5$ = 19
```

```hint
$\operatorname{Var}(aX + bY + c) = a^2\operatorname{Var}(X) + b^2\operatorname{Var}(Y) + 2ab\operatorname{Cov}(X, Y)$.
```

````solution
Độc lập: $4 \cdot 4 + 9 \cdot 1 = 25$. Cộng hằng số không đổi phương sai, và dấu trừ biến mất vì bị bình phương.

Có hiệp phương sai: $25 + 2 \cdot 2 \cdot (-3) \cdot 0{,}5 = 25 - 6 = 19$.
````

## Quán ngày thường và cuối tuần {#ky-vong-toan-phan van-dung}

60% số ngày là ngày vắng, trung bình 40 đơn, độ lệch chuẩn 5. 40% còn lại là ngày đông, trung bình 90 đơn, độ lệch chuẩn 10. Chọn một ngày bất kỳ, số đơn có kỳ vọng và phương sai bằng bao nhiêu?

```answer
Kỳ vọng = 60
Phương sai = 655
```

```hint
Phương sai toàn phần gồm hai phần: trung bình của phương sai trong từng loại ngày, cộng phương sai của hai con số trung bình.
```

````solution
Kỳ vọng: $0{,}6 \cdot 40 + 0{,}4 \cdot 90 = 60$.

Phần dao động bên trong mỗi loại ngày: $0{,}6 \cdot 5^2 + 0{,}4 \cdot 10^2 = 55$. Phần chênh lệch giữa hai loại ngày: $0{,}6 \cdot (40 - 60)^2 + 0{,}4 \cdot (90 - 60)^2 = 240 + 360 = 600$. Cộng lại được 655.

Hơn 90% phương sai đến từ việc "hôm nay là loại ngày nào". Mô hình chỉ cần biết ngày vắng hay đông là đã giải thích được gần hết dao động.
````

## Bảng phân phối đồng thời {#bang-dong-thoi van-dung}

Cho bảng xác suất đồng thời của $X$ và $Y$:

| | $Y = 0$ | $Y = 1$ |
|---|---|---|
| $X = 0$ | 0,3 | 0,2 |
| $X = 1$ | 0,1 | 0,4 |

Tính $P(Y = 1)$, $P(Y = 1 \mid X = 1)$ và $\operatorname{Cov}(X, Y)$.

```answer
$P(Y = 1)$ = 0.6
$P(Y = 1 \mid X = 1)$ = 0.8
$\operatorname{Cov}(X, Y)$ = 0.1
```

````solution
$P(Y = 1) = 0{,}2 + 0{,}4 = 0{,}6$. $P(Y = 1 \mid X = 1) = \frac{0{,}4}{0{,}1 + 0{,}4} = 0{,}8$: biết $X = 1$ thì khả năng $Y = 1$ tăng lên.

$\mathbb{E}[XY] = 0{,}4$, $\mathbb{E}[X] = 0{,}5$, nên hiệp phương sai là $0{,}4 - 0{,}5 \cdot 0{,}6 = 0{,}1$.
````

## Naive Bayes với hai từ {#naive-bayes-hai-tu van-dung}

Spam chiếm một nửa số email. Từ "miễn phí" có trong 60% spam và 10% email thường, từ "nhanh tay" có trong 30% spam và 20% email thường. Giả sử hai từ độc lập với nhau **khi đã biết loại email**. Email có cả hai từ, xác suất là spam?

```answer
Xác suất spam = 0.9
```

````solution
$$
\frac{0{,}5 \cdot 0{,}6 \cdot 0{,}3}{0{,}5 \cdot 0{,}6 \cdot 0{,}3 + 0{,}5 \cdot 0{,}1 \cdot 0{,}2} = \frac{0{,}09}{0{,}09 + 0{,}01} = 0{,}9
$$

Giả định "độc lập có điều kiện trong từng lớp" hiếm khi đúng hẳn, nhưng thứ hạng spam hay không thường vẫn đúng.
````

## Mô hình tốt, precision tệ {#precision-hiem van-dung}

Giao dịch gian lận chiếm 0,1%. Mô hình bắt được 90% vụ gian lận và chỉ báo nhầm 1% giao dịch thường. Trong số giao dịch bị báo, bao nhiêu phần trăm là gian lận thật (precision)?

```answer
Precision = 0.0826
```

````solution
$$
\frac{0{,}001 \cdot 0{,}9}{0{,}001 \cdot 0{,}9 + 0{,}999 \cdot 0{,}01} = \frac{0{,}0009}{0{,}01089} \approx 8{,}3\%
$$

Cứ 12 cảnh báo thì 11 cái nhầm. Với sự kiện hiếm, tỉ lệ báo nhầm phải nhỏ hơn cả tỉ lệ sự kiện thì precision mới khá lên được.
````

## Sưu tập đủ bộ 6 món {#suu-tap-du-bo nang-cao}

Mỗi hộp có ngẫu nhiên một trong 6 món đồ chơi, ngang nhau. Trung bình phải mua bao nhiêu hộp mới đủ bộ?

```answer
Trung bình = 14.7
```

```hint
Khi đã có $k$ món, mỗi hộp cho món mới với xác suất $\frac{6 - k}{6}$. Trung bình phải chờ $\frac{6}{6 - k}$ hộp.
```

````solution
$$
\frac{6}{6} + \frac{6}{5} + \frac{6}{4} + \frac{6}{3} + \frac{6}{2} + \frac{6}{1} = 14{,}7
$$

Cộng được các giai đoạn vì kỳ vọng của tổng luôn bằng tổng kỳ vọng. Riêng món cuối cùng đã tốn trung bình 6 hộp.
````

## Hai công thức phương sai {#hai-cong-thuc-phuong-sai nang-cao}

Chứng minh $\operatorname{Var}(X) = \mathbb{E}[X^2] - (\mathbb{E}[X])^2$ từ định nghĩa $\operatorname{Var}(X) = \mathbb{E}[(X - \mu)^2]$ với $\mu = \mathbb{E}[X]$.

````solution
$$
\mathbb{E}[(X - \mu)^2] = \mathbb{E}[X^2 - 2\mu X + \mu^2] = \mathbb{E}[X^2] - 2\mu\,\mathbb{E}[X] + \mu^2 = \mathbb{E}[X^2] - \mu^2
$$

Dùng tính tuyến tính của kỳ vọng, và $\mu$ là hằng số nên đưa ra ngoài được. Trên máy, khi $\mu$ rất lớn so với độ lệch chuẩn, công thức bên phải trừ hai số gần bằng nhau và mất nhiều chữ số chính xác. Vì vậy NumPy tính theo định nghĩa.
````
