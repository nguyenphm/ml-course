---
title: Đếm và xác suất cơ bản
description: Hoán vị, tổ hợp, xác suất cổ điển, biến cố độc lập. Từ bài toán lớp 11 tới tình huống thật khi làm ML.
lesson: dem-va-xac-suat-co-ban
---

## Mã PIN 4 số {#ma-pin co-ban}

Có bao nhiêu mã PIN 4 chữ số? Bao nhiêu mã có 4 chữ số khác nhau? Chọn ngẫu nhiên một mã, xác suất có ít nhất một chữ số lặp là bao nhiêu?

```answer
Số mã = 10000
4 chữ số khác nhau = 5040
Xác suất có chữ số lặp = 0.496
```

````solution
$10^4 = 10.000$. Khác nhau: $10 \cdot 9 \cdot 8 \cdot 7 = 5.040$. Có lặp là phần bù: $1 - 0{,}504 = 0{,}496$.
````

## Xếp hàng chụp ảnh {#xep-hang co-ban}

5 người đứng thành một hàng. Có bao nhiêu cách xếp? Nếu An và Bình phải đứng cạnh nhau thì còn bao nhiêu cách?

```answer
Tất cả = 120
An cạnh Bình = 48
```

```hint
Coi An và Bình là một khối, rồi nhớ rằng trong khối có hai cách đứng.
```

````solution
$5! = 120$. Gộp An và Bình thành một khối: còn 4 vật để xếp, $4! = 24$, nhân 2 cách đứng trong khối được 48.
````

## Chọn nhóm {#chon-nhom co-ban}

Chọn 3 người từ 10 người để làm một dự án. Có bao nhiêu cách? Bao nhiêu cách có An trong nhóm?

```answer
Tất cả = 120
Có An = 36
```

````solution
$\binom{10}{3} = \frac{10 \cdot 9 \cdot 8}{6} = 120$. Có An rồi thì chọn thêm 2 trong 9 người còn lại: $\binom{9}{2} = 36$. Tỉ lệ $36/120 = 3/10$, đúng bằng số suất chia cho số người.
````

## Hai con xúc xắc {#hai-xuc-xac co-ban}

Tung hai xúc xắc cân, gọi $S$ là tổng hai mặt. Tính $P(S = 7)$ và $P(S \ge 10)$.

```answer
$P(S = 7)$ = 1/6
$P(S \ge 10)$ = 1/6
```

````solution
Có 36 kết quả ngang nhau. Tổng 7: $(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)$, 6 kết quả. Tổng 10, 11, 12: $3 + 2 + 1 = 6$ kết quả. Cả hai đều bằng $\frac{6}{36}$.
````

## Ít nhất một mặt 6 {#it-nhat-mot-luc co-ban}

Tung một xúc xắc 4 lần. Xác suất có ít nhất một lần ra 6 là bao nhiêu?

```answer
Xác suất = 0.5177
```

```hint
Tính xác suất **không lần nào** ra 6 trước.
```

````solution
$1 - \left(\frac{5}{6}\right)^4 = 1 - 0{,}4823 = 0{,}5177$. Hễ thấy chữ "ít nhất một", hãy nghĩ tới phần bù.
````

## Lấy bi không trả lại {#lay-bi van-dung}

Hộp có 5 bi đỏ và 3 bi xanh. Lấy ngẫu nhiên 2 bi, không trả lại. Tính xác suất cả hai đỏ và xác suất hai bi khác màu.

```answer
Cả hai đỏ = 5/14
Khác màu = 15/28
```

````solution
Cả hai đỏ: $\frac{5}{8} \cdot \frac{4}{7} = \frac{5}{14}$. Khác màu: đỏ rồi xanh, hoặc xanh rồi đỏ: $\frac{5}{8} \cdot \frac{3}{7} + \frac{3}{8} \cdot \frac{5}{7} = \frac{30}{56} = \frac{15}{28}$.
````

## Hợp, giao và độc lập {#hop-va-giao co-ban}

60% khách dùng app, 50% khách dùng web, 30% dùng cả hai. Bao nhiêu phần trăm dùng ít nhất một? Bao nhiêu phần trăm không dùng cái nào? Hai việc này có độc lập không?

```answer
Ít nhất một = 80%
Không dùng cái nào = 20%
Độc lập = chọn: *Có | Không
```

````solution
$0{,}6 + 0{,}5 - 0{,}3 = 0{,}8$, phần bù $0{,}2$. Độc lập khi $P(A \cap B) = P(A)P(B)$: $0{,}6 \cdot 0{,}5 = 0{,}3$, đúng bằng phần giao.
````

## Đổi cửa hay không? {#monty-hall van-dung}

Có 3 cánh cửa, sau một cửa là chiếc xe. Bạn chọn một cửa. Người dẫn chương trình biết xe ở đâu, mở một trong hai cửa còn lại và luôn mở cửa không có xe, rồi hỏi bạn có muốn đổi. Xác suất trúng nếu giữ nguyên và nếu đổi là bao nhiêu?

```answer
Giữ nguyên = 1/3
Đổi cửa = 2/3
```

```hint
Đổi cửa thì thua đúng khi nào?
```

````solution
Lúc chọn, bạn đúng với xác suất $\frac{1}{3}$. Người dẫn mở cửa nào cũng không thay đổi điều đó. Đổi cửa chỉ thua khi lần chọn đầu đã đúng, nên thắng với xác suất $\frac{2}{3}$.

Nếu người dẫn mở cửa ngẫu nhiên và tình cờ không trúng xe thì hai lựa chọn ngang nhau. Cách dữ liệu được tạo ra quan trọng không kém dữ liệu.
````

## Batch không có ca bệnh nào {#batch-khong-co-duong van-dung}

1% dữ liệu là ca bệnh. Lấy ngẫu nhiên một batch 64 mẫu. Xác suất batch **không** có ca bệnh nào là bao nhiêu? Batch phải có ít nhất bao nhiêu mẫu để xác suất đó dưới 5%?

```answer
Batch 64 = 0.5256
Batch size = 299
```

```hint
$0{,}99^B < 0{,}05$.
```

````solution
$0{,}99^{64} \approx 0{,}526$: hơn một nửa số batch chỉ toàn người khỏe. $B > \dfrac{\log 0{,}05}{\log 0{,}99} \approx 298{,}1$ nên cần 299.

Cách làm thực tế là lấy mẫu có phân tầng, để batch nào cũng có vài ca bệnh.
````

## Bootstrap bỏ sót bao nhiêu? {#bootstrap-bo-sot van-dung}

Lấy ngẫu nhiên **có hoàn lại** 100 mẫu từ bộ dữ liệu 100 mẫu. Xác suất một mẫu cụ thể không được chọn lần nào là bao nhiêu? Khi số mẫu $n \to \infty$, xác suất này tiến tới đâu?

```answer
$n = 100$ = 0.366
$n \to \infty$ = 1/e
```

````solution
$(1 - \frac{1}{100})^{100} \approx 0{,}366$. Giới hạn là $\lim (1 - \frac{1}{n})^n = e^{-1} \approx 0{,}368$.

Trong random forest, mỗi cây vì vậy bỏ sót khoảng 37% dữ liệu. Phần bỏ sót này dùng làm tập kiểm tra miễn phí, gọi là out-of-bag.
````

## Hai mươi mô hình vô dụng {#thu-nhieu-mo-hinh van-dung}

Bạn thử 20 mô hình không mô hình nào có ích. Mỗi mô hình có 5% khả năng trông như có ích nhờ may mắn, độc lập với nhau. Xác suất có ít nhất một mô hình "trúng" là bao nhiêu? Trung bình có mấy mô hình như vậy?

```answer
Ít nhất một = 0.6415
Trung bình = 1
```

````solution
$1 - 0{,}95^{20} \approx 0{,}642$. Trung bình $20 \cdot 0{,}05 = 1$. Thử đủ nhiều thì thế nào cũng có thứ trông rất tốt, nên cần một tập test chưa từng đụng tới để xác nhận.
````

## Trùng ngày sinh {#ngay-sinh nang-cao}

Lập công thức xác suất có ít nhất hai người trùng ngày sinh trong nhóm $n$ người (365 ngày, đều nhau). Tính với $n = 10$ và $n = 30$. Rồi trả lời: băm 10.000 khóa vào không gian $10^9$ giá trị thì xác suất có va chạm khoảng bao nhiêu?

```answer
$n = 10$ = 0.1169
$n = 30$ = 0.7063
Va chạm khi băm = 0.0488
```

```hint
Với $n$ nhỏ so với số ô $m$: $P \approx 1 - e^{-n(n - 1)/(2m)}$.
```

````solution
Người thứ $k$ tránh được $k - 1$ ngày trước với xác suất $1 - \frac{k-1}{365}$, nên

$$
P(n) = 1 - \prod_{k=1}^{n} \left(1 - \frac{k - 1}{365}\right)
$$

$P(10) \approx 0{,}117$, $P(30) \approx 0{,}706$.

Với bài băm: $\frac{10^4 \cdot 9999}{2 \cdot 10^9} \approx 0{,}05$, nên $P \approx 1 - e^{-0{,}05} \approx 0{,}049$. Một tỉ ô mà mười nghìn khóa đã có 5% khả năng va chạm.
````
