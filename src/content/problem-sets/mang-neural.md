---
title: Mạng nơ-ron bằng giấy bút
description: Forward, backprop, đếm tham số, kích thước tích chập. Những phép tính mà phỏng vấn deep learning rất hay hỏi.
lesson: mang-neural-va-backpropagation
---

## Một lớp với ReLU {#forward-mot-lop co-ban}

$\mathbf{x} = (1, 2)$ là vector cột, $\mathbf{W} = \begin{bmatrix} 1 & -1 \\ 0 & 2 \end{bmatrix}$, $\mathbf{b} = (0, 1)$. Tính $\mathbf{z} = \mathbf{W}\mathbf{x} + \mathbf{b}$ và $\operatorname{ReLU}(\mathbf{z})$.

```answer
$\mathbf{z}$ = (-1; 5)
$\operatorname{ReLU}(\mathbf{z})$ = (0; 5)
```

````solution
$z_1 = 1 \cdot 1 - 1 \cdot 2 + 0 = -1$, $z_2 = 0 + 2 \cdot 2 + 1 = 5$. ReLU đổi số âm thành 0.
````

## Đếm tham số MLP {#dem-tham-so-mlp co-ban}

Mạng 784 – 128 – 64 – 10, mỗi lớp có bias. Có bao nhiêu tham số?

```answer
Số tham số = 109386
```

````solution
$784 \cdot 128 + 128 = 100.480$; $128 \cdot 64 + 64 = 8.256$; $64 \cdot 10 + 10 = 650$. Tổng $109.386$. Lớp đầu chiếm 92%.
````

## Backprop qua hai lớp {#backprop-hai-lop van-dung}

$h = \operatorname{ReLU}(w_1 x)$, $\hat{y} = w_2 h$, $\mathcal{L} = (\hat{y} - y)^2$ với $x = 1$, $w_1 = 2$, $w_2 = 3$, $y = 4$. Tính hai gradient. Nếu $w_1 = -2$ thì $\partial\mathcal{L}/\partial w_1$ bằng bao nhiêu?

```answer
$\partial\mathcal{L}/\partial w_2$ = 8
$\partial\mathcal{L}/\partial w_1$ = 12
Khi $w_1 = -2$ = 0
```

```hint
Đi xuôi trước để có mọi giá trị trung gian, rồi đi lùi từ loss.
```

````solution
Xuôi: $h = 2$, $\hat{y} = 6$, sai lệch 2, $\frac{\partial\mathcal{L}}{\partial\hat{y}} = 4$.

Lùi: theo $w_2$ nhân $h$: $4 \cdot 2 = 8$. Theo $h$ nhân $w_2$: $4 \cdot 3 = 12$, qua ReLU (đang bật, đạo hàm 1), nhân $x = 1$: 12.

Khi $w_1 = -2$: $w_1 x < 0$, ReLU tắt, đạo hàm 0, gradient bị chặn lại. Nơ-ron tắt với mọi mẫu thì không bao giờ học được nữa, gọi là "dying ReLU".
````

## Softmax và gradient {#softmax-gradient van-dung}

Logit $\mathbf{z} = (2, 1, 0)$, lớp đúng là lớp thứ hai. Tính xác suất softmax và gradient của cross-entropy theo $\mathbf{z}$.

```answer
Softmax = (0.665; 0.245; 0.090)
Gradient = (0.665; -0.755; 0.090)
```

```hint
Gradient là xác suất trừ vector one-hot của nhãn.
```

````solution
$e^2 + e^1 + e^0 \approx 7{,}389 + 2{,}718 + 1 = 11{,}107$. Chia: $0{,}665;\ 0{,}245;\ 0{,}090$. Trừ đi $(0, 1, 0)$ được gradient. Ba số cộng lại bằng 0.
````

## Mười lớp sigmoid {#vanishing-sigmoid co-ban}

Đạo hàm của sigmoid lớn nhất là $0{,}25$. Qua 10 lớp sigmoid (coi trọng số bằng 1), gradient bị nhân với hệ số lớn nhất là bao nhiêu?

```answer
Hệ số = 9.54e-7
```

````solution
$0{,}25^{10} \approx 9{,}5 \cdot 10^{-7}$. Lớp đầu tiên học chậm hơn lớp cuối cả triệu lần. ReLU có đạo hàm 1 khi bật nên không gặp chuyện này.
````

## Kích thước sau tích chập {#kich-thuoc-conv co-ban}

Ảnh $32 \times 32$, kernel $5 \times 5$, stride 2, padding 2. Đầu ra cao bao nhiêu? Kernel $3 \times 3$, stride 1 thì cần padding bao nhiêu để giữ nguyên kích thước?

```answer
Chiều cao = 16
Padding = 1
```

```hint
$\left\lfloor \dfrac{n + 2p - k}{s} \right\rfloor + 1$.
```

````solution
$\left\lfloor \frac{32 + 4 - 5}{2} \right\rfloor + 1 = 15 + 1 = 16$. Giữ nguyên với stride 1: $2p = k - 1$, nên $p = 1$.
````

## Tham số của lớp tích chập {#tham-so-conv co-ban}

Lớp tích chập $3 \times 3$ từ 3 kênh sang 64 kênh, có bias. Bao nhiêu tham số? Lớp tuyến tính nối toàn bộ ảnh $224 \times 224 \times 3$ với 64 nơ-ron có bias thì bao nhiêu?

```answer
Tích chập = 1792
Tuyến tính = 9633856
```

````solution
Mỗi bộ lọc có $3 \cdot 3 \cdot 3 + 1 = 28$ tham số, 64 bộ lọc là 1.792, không phụ thuộc cỡ ảnh. Lớp tuyến tính: $150.528 \cdot 64 + 64 = 9.633.856$, gấp hơn 5.000 lần.
````

## Trường nhìn {#truong-nhin van-dung}

Ba lớp tích chập $3 \times 3$ stride 1 xếp chồng thì một ô đầu ra nhìn thấy vùng rộng bao nhiêu pixel? Với cùng số kênh $C$ vào và ra, ba lớp này có bao nhiêu trọng số so với một lớp $7 \times 7$ (tính theo $C^2$)?

```answer
Vùng nhìn thấy = 7
Ba lớp $3 \times 3$ (nhân $C^2$) = 27
Một lớp $7 \times 7$ (nhân $C^2$) = 49
```

````solution
Mỗi lớp $3 \times 3$ mở rộng thêm 2 pixel: $1 \to 3 \to 5 \to 7$. Trọng số: $3 \cdot 9C^2 = 27C^2$ so với $49C^2$. Cùng tầm nhìn, ít tham số hơn, lại có thêm hai lần phi tuyến. Đó là ý chính của mạng VGG.
````

## Bù lại khi dùng dropout {#dropout co-ban}

Dropout tắt mỗi nơ-ron với xác suất $0{,}2$. Khi huấn luyện, các nơ-ron còn sống phải nhân với bao nhiêu để kỳ vọng không đổi?

```answer
Hệ số = 1.25
```

````solution
Kỳ vọng sau khi tắt là $0{,}8a$, nên nhân $\frac{1}{0{,}8} = 1{,}25$. Nhờ vậy lúc dự đoán chỉ cần bỏ dropout đi, không phải sửa gì thêm.
````

## BatchNorm trên 4 số {#batchnorm co-ban}

Một nơ-ron nhận giá trị $2, 4, 6, 8$ trong một batch. Sau BatchNorm (chưa nhân $\gamma$, cộng $\beta$, phương sai chia $n$), giá trị đầu tiên thành bao nhiêu?

```answer
Giá trị đầu = -1.342
```

````solution
Trung bình 5, phương sai $\frac{9 + 1 + 1 + 9}{4} = 5$. $\frac{2 - 5}{\sqrt{5}} \approx -1{,}342$.
````

## Khởi tạo He {#he-init van-dung}

Lớp có 512 đầu vào, dùng ReLU. Theo He, trọng số có độ lệch chuẩn $\sqrt{2 / n_{\text{in}}}$. Giá trị đó là bao nhiêu? Vì sao có số 2?

```answer
Độ lệch chuẩn = 0.0625
```

````solution
$\sqrt{\frac{2}{512}} = \sqrt{\frac{1}{256}} = 0{,}0625$.

ReLU đổi một nửa giá trị thành 0, nên năng lượng tín hiệu $\mathbb{E}[h^2]$ còn một nửa sau mỗi lớp. Số 2 bù lại phần bị mất đó.
````

## RNN và LSTM {#tham-so-rnn-lstm van-dung}

Đầu vào 100 chiều, trạng thái ẩn 256 chiều. RNN thường có bao nhiêu tham số (một vector bias)? LSTM có 4 khối như vậy thì bao nhiêu?

```answer
RNN = 91392
LSTM = 365568
```

````solution
$256 \cdot (100 + 256) + 256 = 91.392$. LSTM có ba cổng và một ứng viên cho bộ nhớ, tổng cộng gấp 4: $365.568$. PyTorch dùng hai vector bias cho mỗi khối nên báo $366.592$.
````

## Một đường thẳng không giải được XOR {#xor nang-cao}

Chứng minh không có $w_1, w_2, b$ nào để dấu của $w_1x_1 + w_2x_2 + b$ phân đúng bốn điểm XOR: $(0,0)$ và $(1,1)$ âm, $(0,1)$ và $(1,0)$ dương.

```hint
Viết bốn bất đẳng thức rồi cộng chúng theo hai cặp.
```

````solution
Bốn điều kiện: $b < 0$; $w_1 + w_2 + b < 0$; $w_2 + b > 0$; $w_1 + b > 0$.

Cộng hai điều kiện đầu: $w_1 + w_2 + 2b < 0$. Cộng hai điều kiện sau: $w_1 + w_2 + 2b > 0$. Mâu thuẫn.

Thêm một lớp ẩn hai nơ-ron là giải được, ví dụ $h_1 = \operatorname{ReLU}(x_1 + x_2)$, $h_2 = \operatorname{ReLU}(x_1 + x_2 - 1)$, và $\hat{y} = h_1 - 2h_2$ cho $0, 1, 1, 0$.
````
