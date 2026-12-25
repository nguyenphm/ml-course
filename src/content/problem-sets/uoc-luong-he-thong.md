---
title: Ước lượng hệ thống ML
description: Tính nhẩm QPS, bộ nhớ, chi phí, độ trễ. Phần "back-of-the-envelope" trong phỏng vấn thiết kế hệ thống.
lesson: thiet-ke-he-thong-ml
---

## Từ số người dùng ra QPS {#qps co-ban}

Ứng dụng có 10 triệu yêu cầu mỗi ngày. QPS trung bình là bao nhiêu? Giờ cao điểm gấp 5 lần trung bình thì là bao nhiêu?

```answer
Trung bình = 115.7
Cao điểm = 578.7
```

```hint
Một ngày có 86.400 giây. Nhẩm nhanh: coi như 100.000 giây.
```

````solution
$\frac{10^7}{86400} \approx 115{,}7$, nhân 5 được $\approx 579$. Hệ thống phải thiết kế cho giờ cao điểm.
````

## Bao nhiêu yêu cầu đang chạy cùng lúc? {#dinh-luat-little co-ban}

Hệ thống nhận 200 yêu cầu mỗi giây, mỗi yêu cầu mất trung bình 150 ms. Trung bình có bao nhiêu yêu cầu đang được xử lý cùng lúc?

```answer
Số yêu cầu = 30
```

````solution
Định luật Little: $L = \lambda W = 200 \cdot 0{,}15 = 30$. Cần ít nhất 30 worker nếu mỗi worker xử lý một yêu cầu một lúc.
````

## Cần bao nhiêu GPU? {#so-gpu van-dung}

Cao điểm 579 QPS. Mỗi GPU xử lý được 40 QPS, nhưng chỉ nên chạy ở 70% công suất. Cần bao nhiêu GPU?

```answer
Số GPU = 21
```

````solution
Mỗi GPU chỉ tính $40 \cdot 0{,}7 = 28$ QPS. $\frac{579}{28} \approx 20{,}7$, làm tròn lên 21. Chạy sát 100% thì hàng đợi dài ra rất nhanh, xem câu sau.
````

## Vì sao không chạy 95% công suất? {#hang-doi van-dung}

Với hàng đợi đơn giản (M/M/1), thời gian trung bình trong hệ thống là $\dfrac{S}{1 - \rho}$, $S$ là thời gian xử lý, $\rho$ là mức tải. $S = 20$ ms. Tính thời gian khi $\rho = 0{,}5$; $0{,}8$; $0{,}95$ (ms).

```answer
$\rho = 0{,}5$ = 40
$\rho = 0{,}8$ = 100
$\rho = 0{,}95$ = 400
```

````solution
$\frac{20}{0{,}5} = 40$, $\frac{20}{0{,}2} = 100$, $\frac{20}{0{,}05} = 400$. Từ 80% lên 95%, tải chỉ tăng 19% mà độ trễ gấp 4.
````

## Lưu 50 triệu embedding {#luu-embedding co-ban}

50 triệu tài liệu, mỗi tài liệu một embedding 768 chiều. Lưu bằng `float32` tốn bao nhiêu GB ($10^9$ byte)? Lượng tử hóa về `int8` thì còn bao nhiêu?

```answer
float32 (GB) = 153.6
int8 (GB) = 38.4
```

````solution
$5 \cdot 10^7 \cdot 768 \cdot 4 = 1{,}536 \cdot 10^{11}$ byte. `int8` dùng 1 byte thay vì 4 nên còn một phần tư. Con số này chưa kể chỉ mục tìm kiếm.
````

## Mô hình 7 tỉ tham số {#vram-7b co-ban}

Trọng số của mô hình 7 tỉ tham số chiếm bao nhiêu GB ở 16 bit và ở 4 bit? Huấn luyện đầy đủ bằng Adam với `float32` cần khoảng 16 byte mỗi tham số, là bao nhiêu GB?

```answer
16 bit = 14
4 bit = 3.5
Huấn luyện = 112
```

````solution
$7 \cdot 2 = 14$ GB, $7 \cdot 0{,}5 = 3{,}5$ GB. Huấn luyện: trọng số 4 byte, gradient 4 byte, hai trạng thái của Adam 8 byte, tổng 16 byte, thành 112 GB. Vì vậy người ta tinh chỉnh bằng LoRA trên một GPU, còn huấn luyện đầy đủ phải chia ra nhiều GPU.
````

## Giá thật của một triệu token {#chi-phi-token van-dung}

Thuê GPU 2 USD một giờ, phục vụ đều đặn 32 luồng, mỗi luồng 50 token mỗi giây. Một triệu token tốn bao nhiêu USD? Nếu chỉ có 20% thời gian có khách thì sao?

```answer
Luôn đầy tải = 0.347
Chỉ 20% thời gian = 1.736
```

````solution
$32 \cdot 50 = 1600$ token/giây $= 5{,}76$ triệu token/giờ. $\frac{2}{5{,}76} \approx 0{,}35$ USD. Để máy nhàn 80% thời gian thì giá nhân 5. Mức sử dụng quyết định chi phí, không phải giá thuê.
````

## Cache giúp được bao nhiêu? {#cache co-ban}

60% yêu cầu có sẵn trong cache (5 ms), còn lại phải tính (120 ms). Độ trễ trung bình là bao nhiêu? Tỉ lệ trúng cache phải bằng bao nhiêu để trung bình dưới 30 ms?

```answer
Trung bình (ms) = 51
Tỉ lệ trúng cache = 0.7826
```

````solution
$0{,}6 \cdot 5 + 0{,}4 \cdot 120 = 51$ ms. $5h + 120(1 - h) = 30$ cho $h = \frac{90}{115} \approx 0{,}783$. Lưu ý p99 vẫn là 120 ms ở cả hai trường hợp: chừng nào tỉ lệ trúng còn dưới 99% thì 1% chậm nhất vẫn toàn là những yêu cầu trượt cache.
````

## Nối tiếp và dự phòng {#do-san-sang van-dung}

Ba dịch vụ nối tiếp, mỗi cái sẵn sàng 99,9%. Độ sẵn sàng chung là bao nhiêu? Một dịch vụ chạy hai bản độc lập, mỗi bản 99%, chỉ cần một bản sống. Độ sẵn sàng là bao nhiêu?

```answer
Nối tiếp = 99.70% ~ 0.0001
Dự phòng = 99.99% ~ 0.00001
```

````solution
Nối tiếp: $0{,}999^3 \approx 0{,}9970$, mỗi tháng hỏng khoảng 2 giờ. Dự phòng: chỉ sập khi cả hai cùng hỏng, $1 - 0{,}01^2 = 0{,}9999$. Hai bản rẻ tiền có thể tốt hơn một bản đắt tiền, miễn là chúng không hỏng vì cùng một lý do.
````

## A/B test chạy bao lâu? {#thoi-gian-ab van-dung}

Mỗi nhóm cần 31.000 người. Ứng dụng có 5.000 người mới mỗi ngày, chia đều hai nhóm. Cần chạy bao nhiêu ngày (làm tròn lên)? Nếu chỉ dám cho nhóm mới nhận 10% lưu lượng thì sao?

```answer
Chia đều = 13
Nhóm mới 10% = 62
```

````solution
Chia đều: 2.500 người mỗi nhóm một ngày, $\frac{31000}{2500} = 12{,}4$, làm tròn 13 ngày. Nhóm mới 10%: 500 người một ngày, $62$ ngày. Trong thực tế nên chạy tròn tuần để không lệch ngày thường với cuối tuần.
````

## Tính PSI bằng tay {#psi van-dung}

Tỉ lệ ba nhóm tuổi lúc huấn luyện: $0{,}5;\ 0{,}3;\ 0{,}2$. Hiện tại: $0{,}4;\ 0{,}3;\ 0{,}3$. Tính $\text{PSI} = \sum_i (a_i - e_i)\log\dfrac{a_i}{e_i}$. Theo ngưỡng quen dùng ($0{,}1$ và $0{,}25$) thì đã đáng lo chưa?

```answer
PSI = 0.0629
Kết luận = chọn: *Dưới 0,1, chưa đáng lo | Từ 0,1 tới 0,25, cần để ý | Trên 0,25, lệch nhiều
```

````solution
$(0{,}4 - 0{,}5)\log 0{,}8 + 0 + (0{,}3 - 0{,}2)\log 1{,}5 \approx 0{,}0223 + 0{,}0405 = 0{,}0629$. Mọi số hạng đều không âm vì hai thừa số luôn cùng dấu.
````

## Huấn luyện mất bao lâu? {#thoi-gian-huan-luyen co-ban}

1,2 triệu ảnh, tốc độ 2.500 ảnh mỗi giây trên mỗi GPU, 90 epoch. Một GPU mất bao nhiêu giờ? 8 GPU đạt 90% hiệu suất lý tưởng thì mất bao nhiêu giờ?

```answer
1 GPU = 12
8 GPU = 1.667
```

````solution
Mỗi epoch 480 giây, 90 epoch là 43.200 giây $= 12$ giờ. 8 GPU nhanh gấp $8 \cdot 0{,}9 = 7{,}2$ lần: $\frac{12}{7{,}2} \approx 1{,}67$ giờ.
````
