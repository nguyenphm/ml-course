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

## Xáo chữ và chia dữ liệu {#hoan-vi-lap co-ban}

Xáo các chữ cái của từ XACSUAT thì được bao nhiêu dãy khác nhau? Chia 12 mẫu dữ liệu thành 8 mẫu train, 2 mẫu validation, 2 mẫu test thì có bao nhiêu cách?

```answer
Số dãy chữ = 2520
Số cách chia = 2970
```

```hint
Đếm như thể mọi thứ đều khác nhau, rồi chia cho số lần mỗi kết quả bị đếm trùng.
```

````solution
XACSUAT có 7 chữ cái, trong đó chữ A xuất hiện 2 lần, còn lại mỗi chữ một lần: $\frac{7!}{2!} = \frac{5.040}{2} = 2.520$.

Chia dữ liệu: $\frac{12!}{8!\,2!\,2!} = \frac{12 \cdot 11 \cdot 10 \cdot 9}{4} = 2.970$. Kiểm tra bằng cách khác: chọn 2 mẫu test từ 12 rồi 2 mẫu validation từ 10, được $66 \cdot 45 = 2.970$.
````

## Nhị thức Newton {#nhi-thuc-newton co-ban}

Khai triển $(2x - 1)^5$. Hệ số của $x^3$ là bao nhiêu? Tổng tất cả các hệ số là bao nhiêu? Câu cuối: từ 10 đặc trưng, có bao nhiêu cách chọn ra ít nhất một đặc trưng?

```answer
Hệ số của $x^3$ = 80
Tổng các hệ số = 1
Số cách chọn đặc trưng = 1023
```

```hint
Tổng các hệ số của một đa thức là giá trị của nó tại $x = 1$.
```

````solution
Muốn có $x^3$ thì nhặt $2x$ từ 3 ngoặc và nhặt $-1$ từ 2 ngoặc: $\binom{5}{3} \cdot 2^3 \cdot (-1)^2 = 10 \cdot 8 = 80$.

Thay $x = 1$: $(2 - 1)^5 = 1$. Khai triển đầy đủ là $32x^5 - 80x^4 + 80x^3 - 40x^2 + 10x - 1$, cộng các hệ số đúng bằng 1.

Mỗi đặc trưng có hai khả năng, lấy hoặc không, nên có $2^{10} = 1.024$ tập con. Bỏ tập rỗng còn 1.023.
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

## Ba tác vụ chạy nền {#bu-tru van-dung}

Trên máy chủ có ba tác vụ. Tác vụ một chạy vào những phút chia hết cho 4, tác vụ hai chia hết cho 6, tác vụ ba chia hết cho 10. Xét từ phút 1 tới phút 600. Có bao nhiêu phút mà ít nhất một trong hai tác vụ đầu chạy? Tính cả ba tác vụ thì bao nhiêu phút có việc?

```answer
Hai tác vụ đầu = 200
Cả ba tác vụ = 220
```

```hint
Một số chia hết cho cả 4 và 6 khi nó chia hết cho bội chung nhỏ nhất là 12, không phải 24.
```

````solution
Riêng từng tác vụ chạy $600/4 = 150$, $600/6 = 100$ và $600/10 = 60$ phút.

Hai tác vụ đầu cùng chạy ở những phút chia hết cho 12, có 50 phút. Vậy có $150 + 100 - 50 = 200$ phút.

Thêm tác vụ ba: 4 và 10 trùng ở bội của 20 (30 phút), 6 và 10 trùng ở bội của 30 (20 phút), cả ba trùng ở bội của 60 (10 phút). Nguyên lý bù trừ cho

$$
150 + 100 + 60 - 50 - 30 - 20 + 10 = 220
$$

Như vậy máy rảnh 380 phút.
````

## Bốc thăm quà {#boc-tham-qua van-dung}

Năm người, mỗi người mang tới một món quà. Trộn lên rồi mỗi người bốc một món. Tính xác suất không ai bốc trúng quà của mình, xác suất đúng một người bốc trúng, và số người bốc trúng tính trung bình.

```answer
Không ai trúng = 11/30
Đúng một người = 3/8
Trung bình = 1
```

```hint
Với 5 người, tổng $1 - \frac{1}{1!} + \frac{1}{2!} - \cdots$ dừng ở $\frac{1}{5!}$. Còn "đúng một người" là chọn người đó, rồi 4 người còn lại không ai trúng.
```

````solution
Không ai trúng:

$$
1 - 1 + \frac{1}{2} - \frac{1}{6} + \frac{1}{24} - \frac{1}{120} = \frac{44}{120} = \frac{11}{30}
$$

Đúng một người: có 5 cách chọn người trúng. Bốn người còn lại không ai trúng, có $24 \cdot \left(\frac{1}{2} - \frac{1}{6} + \frac{1}{24}\right) = 9$ cách. Xác suất là $\frac{5 \cdot 9}{120} = \frac{3}{8}$.

Mỗi người trúng với xác suất $\frac{1}{5}$, nên trung bình có $5 \cdot \frac{1}{5} = 1$ người trúng. Phép cộng kỳ vọng này không cần các biến cố độc lập với nhau.
````

## Từng đôi độc lập, cả ba thì sao? {#doc-lap-tung-doi nang-cao}

Tung hai xúc xắc cân. $A$ là "con thứ nhất ra số chẵn", $B$ là "con thứ hai ra số chẵn", $C$ là "tổng hai con là số chẵn". Tính $P(A \cap C)$ và $P(A \cap B \cap C)$, rồi kết luận.

```answer
$P(A \cap C)$ = 1/4
$P(A \cap B \cap C)$ = 1/4
Riêng $A$ và $C$ = chọn: *Độc lập | Không độc lập
Cả ba cùng lúc = chọn: Độc lập | *Không độc lập
```

````solution
Con thứ nhất chẵn và tổng chẵn thì con thứ hai cũng phải chẵn, nên $P(A \cap C) = \frac{1}{2} \cdot \frac{1}{2} = \frac{1}{4}$. Con số này bằng $P(A)\,P(C)$, vậy $A$ và $C$ độc lập. Hai cặp còn lại cũng vậy.

Nhưng $A$ và $B$ đã xảy ra thì $C$ đương nhiên xảy ra, nên $P(A \cap B \cap C) = \frac{1}{4}$, gấp đôi tích $\frac{1}{8}$.

Khi chọn đặc trưng, đây là lý do kiểm tra từng cột một là chưa đủ. Cột $A$ và cột $B$ đứng riêng đều không giúp đoán $C$, đứng cùng nhau thì đoán trúng hoàn toàn.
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
