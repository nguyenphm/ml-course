---
title: Attention và Transformer
description: Tính attention bằng tay, đếm tham số GPT, KV cache, LoRA. Hiểu con số trước khi tin vào bài quảng cáo mô hình.
lesson: kien-truc-transformer
---

## Attention bằng tay {#attention-bang-tay co-ban}

Truy vấn $\mathbf{q} = (1, 0)$. Hai khóa $\mathbf{k}_1 = (1, 0)$, $\mathbf{k}_2 = (0, 1)$. Hai giá trị $\mathbf{v}_1 = (1, 2)$, $\mathbf{v}_2 = (3, 4)$. Tính trọng số attention (có chia $\sqrt{d_k}$, $d_k = 2$) và đầu ra.

```answer
Trọng số = (0.670; 0.330)
Đầu ra = (1.660; 2.660)
```

```hint
Điểm là $\left(\frac{1}{\sqrt{2}}, 0\right)$. Cho qua softmax rồi lấy trung bình có trọng số của $\mathbf{v}$.
```

````solution
$e^{0{,}7071} \approx 2{,}028$ và $e^0 = 1$, nên trọng số $\frac{2{,}028}{3{,}028} \approx 0{,}670$ và $0{,}330$. Đầu ra: $0{,}670 \cdot (1, 2) + 0{,}330 \cdot (3, 4) \approx (1{,}660;\ 2{,}660)$.
````

## Vì sao chia cho căn d? {#vi-sao-chia-can nang-cao}

$\mathbf{q}, \mathbf{k} \in \mathbb{R}^{d}$ có các thành phần độc lập, trung bình 0, phương sai 1. Chứng minh $\operatorname{Var}(\mathbf{q}^\top\mathbf{k}) = d$. Với $d = 64$, sau khi chia $\sqrt{d}$ thì độ lệch chuẩn bằng bao nhiêu?

```answer
Độ lệch chuẩn = 1
```

```hint
Mỗi số hạng $q_i k_i$ có trung bình 0. Tính phương sai của một số hạng rồi cộng lại.
```

````solution
$\mathbb{E}[q_i k_i] = 0$ và $\operatorname{Var}(q_i k_i) = \mathbb{E}[q_i^2]\,\mathbb{E}[k_i^2] = 1$. Các số hạng không tương quan với nhau nên phương sai cộng lại: $\operatorname{Var}(\mathbf{q}^\top\mathbf{k}) = d$. Độ lệch chuẩn là $\sqrt{d} = 8$, chia cho 8 còn 1.

Không chia thì điểm số chênh nhau cỡ 8, softmax gần như dồn hết vào một vị trí và gradient gần bằng 0.
````

## Shape trong multi-head attention {#shape-attention co-ban}

Batch 8 câu, mỗi câu 128 token, $d_{\text{model}} = 768$, 12 đầu. Mỗi đầu làm việc với bao nhiêu chiều? Tensor trọng số attention có bao nhiêu phần tử?

```answer
Số chiều mỗi đầu = 64
Số phần tử = 1572864
```

````solution
$768 / 12 = 64$. Trọng số có shape $(8, 12, 128, 128)$: $8 \cdot 12 \cdot 128 \cdot 128 = 1.572.864$.
````

## Tham số một khối Transformer {#tham-so-mot-khoi van-dung}

$d = 768$, FFN rộng $4d$, bỏ qua bias và LayerNorm. Tính số tham số của phần attention, của FFN, rồi của 12 khối.

```answer
Attention = 2359296
FFN = 4718592
12 khối = 84934656
```

```hint
Attention có bốn ma trận $d \times d$: $\mathbf{W}_Q, \mathbf{W}_K, \mathbf{W}_V, \mathbf{W}_O$.
```

````solution
Attention: $4 \cdot 768^2 = 2.359.296$. FFN: $2 \cdot 768 \cdot 3072 = 4.718.592$, gấp đôi attention. Mỗi khối $12d^2$, 12 khối là $84.934.656$. Cộng thêm bảng embedding $50.257 \times 768 \approx 38{,}6$ triệu là ra khoảng 124 triệu, đúng cỡ GPT-2 nhỏ.
````

## Đếm ô được nhìn {#causal-mask co-ban}

Câu dài 5 token với causal mask. Có bao nhiêu cặp (vị trí hỏi, vị trí được nhìn) hợp lệ? Token thứ 3 nhìn được bao nhiêu token?

```answer
Số cặp = 15
Token thứ 3 = 3
```

````solution
Token thứ $i$ nhìn được chính nó và mọi token trước: $1 + 2 + 3 + 4 + 5 = 15$ trong 25 ô. Token thứ 3 nhìn được 3 token.
````

## Vặn nhiệt độ {#temperature co-ban}

Hai token có logit $2$ và $1$. Tính xác suất token đầu với temperature $1$; $0{,}5$ và $2$.

```answer
$T = 1$ = 0.731
$T = 0{,}5$ = 0.881
$T = 2$ = 0.622
```

````solution
Xác suất là $\sigma\left(\frac{2 - 1}{T}\right)$: $\sigma(1) \approx 0{,}731$, $\sigma(2) \approx 0{,}881$, $\sigma(0{,}5) \approx 0{,}622$. Nhiệt độ thấp thì chắc chắn hơn, cao thì ngẫu nhiên hơn.
````

## Lấy mẫu top-p {#top-p van-dung}

Xác suất bốn token: $0{,}5;\ 0{,}3;\ 0{,}15;\ 0{,}05$. Dùng top-p với $p = 0{,}9$ thì giữ lại mấy token? Xác suất mới của token đầu là bao nhiêu?

```answer
Số token = 3
Xác suất mới = 0.526
```

````solution
Cộng dồn: $0{,}5$; $0{,}8$; $0{,}95$. Hai token chưa đủ $0{,}9$ nên phải lấy token thứ ba. Chuẩn hóa lại: $\frac{0{,}5}{0{,}95} \approx 0{,}526$.
````

## KV cache tốn bao nhiêu? {#kv-cache van-dung}

Mô hình 32 lớp, $d = 4096$, số đầu của K và V bằng số đầu của Q, lưu bằng 2 byte mỗi số. Mỗi token thêm bao nhiêu byte vào KV cache? Một cuộc trò chuyện 4.096 token tốn bao nhiêu GiB ($2^{30}$ byte)?

```answer
Mỗi token (byte) = 524288
4.096 token (GiB) = 2
```

```hint
Mỗi lớp lưu một vector K và một vector V, đều dài $d$.
```

````solution
$2 \cdot 32 \cdot 4096 \cdot 2 = 524.288$ byte, tức 0,5 MiB. Nhân $4.096$: $2^{31}$ byte $= 2$ GiB. Phục vụ 20 người cùng lúc là 40 GiB chỉ cho cache, chưa kể trọng số. Vì vậy các mô hình mới cho nhiều đầu Q dùng chung một cặp K, V.
````

## LoRA tiết kiệm bao nhiêu? {#lora van-dung}

Ma trận $4096 \times 4096$ được tinh chỉnh bằng LoRA hạng 16. Phải huấn luyện bao nhiêu tham số? Bằng bao nhiêu phần trăm ma trận gốc?

```answer
Số tham số = 131072
Tỉ lệ = 0.78125%
```

````solution
Hai ma trận $4096 \times 16$ và $16 \times 4096$: $2 \cdot 4096 \cdot 16 = 131.072$. Ma trận gốc $16.777.216$, tỉ lệ $\frac{2 \cdot 16}{4096} \approx 0{,}78\%$.
````

## Mã hóa vị trí sin–cos {#ma-hoa-vi-tri van-dung}

$PE(pos, 2i) = \sin\left(\dfrac{pos}{10000^{2i/d}}\right)$ và $PE(pos, 2i + 1) = \cos\left(\dfrac{pos}{10000^{2i/d}}\right)$, $d = 4$. Viết vector của vị trí 0 và vị trí 1.

```answer
$PE(0)$ = (0; 1; 0; 1)
$PE(1)$ = (0.8415; 0.5403; 0.0100; 0.99995)
```

````solution
Vị trí 0: $\sin 0 = 0$, $\cos 0 = 1$. Vị trí 1: cặp đầu $i = 0$ dùng góc 1 radian; cặp sau $i = 1$ dùng góc $\frac{1}{10000^{2/4}} = 0{,}01$. Cặp đầu quay nhanh như kim giây, cặp sau quay chậm như kim giờ.
````

## Ngữ cảnh dài gấp 8 {#ngu-canh-dai co-ban}

Tăng độ dài ngữ cảnh từ 4.000 lên 32.000 token. Số ô trong ma trận attention tăng bao nhiêu lần? KV cache tăng bao nhiêu lần?

```answer
Ma trận attention = 64
KV cache = 8
```

````solution
Ma trận attention là $n \times n$ nên tăng $8^2 = 64$ lần. KV cache tỉ lệ thuận với $n$ nên tăng 8 lần. FlashAttention tránh lưu cả ma trận nên bộ nhớ không tăng 64 lần, nhưng lượng tính toán thì vẫn vậy.
````

## Loss của mô hình chưa học gì {#loss-khoi-tao co-ban}

Mô hình ngôn ngữ mới khởi tạo, từ điển 32.000 token. Cross-entropy ban đầu nên vào khoảng bao nhiêu nat?

```answer
Loss = 10.37
```

````solution
Đoán đều: $\log 32000 \approx 10{,}37$. Lần đầu in loss ra, hãy so với số này. Lớn hơn nhiều là khởi tạo có vấn đề, nhỏ hơn nhiều là đáp án đang bị lộ vào đầu vào.
````
