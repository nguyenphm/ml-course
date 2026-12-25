---
title: Gradient descent và các biến thể
description: Đi từng bước bằng tay, tìm ngưỡng phân kỳ, đếm số bước, hiểu momentum, Adam và lịch learning rate.
lesson: toi-uu-voi-gradient-descent
---

## Đi hai bước bằng tay {#hai-buoc-dau co-ban}

$f(x) = x^2$, xuất phát tại $x_0 = 5$, learning rate $\eta = 0{,}1$. Tính $x_1$ và $x_2$.

```answer
$x_1$ = 4
$x_2$ = 3.2
```

````solution
$x_{t+1} = x_t - \eta \cdot 2x_t = 0{,}8\,x_t$. Vậy $x_1 = 4$, $x_2 = 3{,}2$. Mỗi bước còn lại 80% khoảng cách tới đáy.
````

## Learning rate bao nhiêu thì nổ? {#nguong-phan-ky co-ban}

Với $f(x) = 3x^2$, gradient descent hội tụ khi $\eta$ nhỏ hơn bao nhiêu? Giá trị $\eta$ nào về tới đáy chỉ sau một bước?

```answer
Ngưỡng = 1/3
Một bước = 1/6
```

```hint
Viết $x_{t+1} = c \cdot x_t$ và đòi hỏi $\lvert c \rvert < 1$.
```

````solution
$x_{t+1} = x_t - 6\eta x_t = (1 - 6\eta)x_t$. Cần $\lvert 1 - 6\eta \rvert < 1$, tức $0 < \eta < \frac{1}{3}$. Khi $\eta = \frac{1}{6}$ thì hệ số bằng 0, một bước là xong.

Tổng quát: ngưỡng là $2$ chia cho độ cong (đạo hàm bậc hai).
````

## Cần bao nhiêu bước? {#bao-nhieu-buoc van-dung}

Mỗi bước làm sai số nhân với $0{,}9$. Cần ít nhất bao nhiêu bước để sai số giảm còn dưới một phần nghìn? Nếu hệ số là $0{,}99$ thì sao?

```answer
Hệ số 0,9 = 66
Hệ số 0,99 = 688
```

```hint
Giải $0{,}9^t < 10^{-3}$ bằng logarit.
```

````solution
$t > \dfrac{\log 1000}{-\log 0{,}9} = \dfrac{6{,}908}{0{,}1054} \approx 65{,}6$, nên cần 66 bước. Với $0{,}99$: $\dfrac{6{,}908}{0{,}01005} \approx 687{,}3$, cần 688 bước. Hệ số gần 1 hơn một chút mà tốn gấp mười lần.
````

## Thung lũng hẹp {#thung-lung-hep van-dung}

$f(x, y) = \frac{1}{2}(x^2 + 100y^2)$. Learning rate tốt nhất cho gradient descent là $\dfrac{2}{\lambda_{\mathrm{min}} + \lambda_{\mathrm{max}}}$ với $\lambda$ là trị riêng của Hessian. Tính nó, và tính hệ số co lại mỗi bước.

```answer
$\eta$ tốt nhất = 0.0198
Hệ số co = 0.9802
```

```hint
Với learning rate này, hai hướng co lại cùng tốc độ: $\lvert 1 - \eta\lambda_{\mathrm{min}} \rvert = \lvert 1 - \eta\lambda_{\mathrm{max}} \rvert$.
```

````solution
Hessian có trị riêng 1 và 100. $\eta = \frac{2}{101} \approx 0{,}0198$. Hệ số co: $1 - \frac{2}{101} = \frac{99}{101} \approx 0{,}980$.

Hướng dốc buộc ta đi bước nhỏ, nên hướng thoải tiến rất chậm. Chuẩn hóa đặc trưng làm hai độ cong gần bằng nhau, và gradient descent nhanh hẳn lên.
````

## Momentum tăng tốc bao nhiêu? {#momentum van-dung}

Momentum cập nhật $v_{t+1} = 0{,}9\,v_t + g$ và $x_{t+1} = x_t - \eta v_{t+1}$. Nếu gradient $g$ không đổi suốt nhiều bước, $v$ tiến tới bao nhiêu lần $g$? Sau 10 bước đầu (từ $v_0 = 0$) thì $v$ được bao nhiêu lần $g$?

```answer
Giới hạn = 10
Sau 10 bước = 6.513
```

````solution
Ở trạng thái ổn định $v = 0{,}9v + g$, nên $v = 10g$. Sau 10 bước: $\dfrac{1 - 0{,}9^{10}}{0{,}1} = 6{,}513$.

Đổi hệ số momentum từ 0,9 lên 0,99 thì bước đi dài gấp 10 lần, nên learning rate phải giảm theo.
````

## Đếm số bước huấn luyện {#dem-buoc co-ban}

Dữ liệu 50.000 mẫu, batch size 128, huấn luyện 10 epoch, giữ cả batch cuối bị lẻ. Có bao nhiêu bước cập nhật?

```answer
Số bước = 3910
```

````solution
Mỗi epoch: $\lceil 50000 / 128 \rceil = \lceil 390{,}6 \rceil = 391$ bước. 10 epoch: 3.910 bước.
````

## Nhiễu của mini-batch {#nhieu-mini-batch van-dung}

Gradient của từng mẫu có độ lệch chuẩn 8. Lấy trung bình trên batch 64 mẫu thì độ lệch chuẩn còn bao nhiêu? Muốn giảm tiếp một nửa thì batch size phải bằng bao nhiêu?

```answer
Độ lệch chuẩn = 1
Batch size = 256
```

````solution
Trung bình của $B$ mẫu độc lập có độ lệch chuẩn $\frac{8}{\sqrt{B}} = \frac{8}{8} = 1$. Muốn còn một nửa thì $\sqrt{B}$ gấp đôi, tức $B$ gấp 4. Tính toán tốn gấp 4 mà nhiễu chỉ giảm một nửa, vì vậy batch lớn không phải lúc nào cũng đáng.
````

## Bước đầu tiên của Adam {#adam-buoc-dau van-dung}

Adam với $\eta = 0{,}001$, $\beta_1 = 0{,}9$, $\beta_2 = 0{,}999$. Gradient đầu tiên là $g = 250$. Sau khi hiệu chỉnh bias, tham số thay đổi bao nhiêu (độ lớn, bỏ qua $\epsilon$)? Nếu $g = 0{,}0025$ thì sao?

```answer
Khi $g = 250$ = 0.001
Khi $g = 0{,}0025$ = 0.001
```

```hint
Tính $\hat{m} = m / (1 - \beta_1)$ và $\hat{v} = v / (1 - \beta_2)$ ở bước đầu.
```

````solution
$m = 0{,}1g$ nên $\hat{m} = g$. $v = 0{,}001g^2$ nên $\hat{v} = g^2$. Bước đi là $\eta \dfrac{\hat{m}}{\sqrt{\hat{v}}} = \eta \cdot \operatorname{sign}(g)$, dài đúng $0{,}001$ dù gradient lớn hay nhỏ.

Đó là điểm hay của Adam: không phải lo tỉ lệ gradient khác nhau giữa các lớp.
````

## Cắt gradient {#cat-gradient co-ban}

Gradient là $(6, 8)$, ngưỡng độ dài tối đa là 5. Sau khi cắt theo chuẩn thì gradient thành bao nhiêu?

```answer
Gradient mới = (3; 4)
```

````solution
Độ dài là 10, lớn hơn 5, nên nhân với $\frac{5}{10}$ được $(3, 4)$. Hướng giữ nguyên, chỉ bước đi ngắn lại. Cắt từng phần tử về $[-5, 5]$ sẽ cho $(5, 5)$, tức là đổi hướng.
````

## Lịch learning rate {#warmup-cosine van-dung}

Learning rate tăng đều từ 0 lên $0{,}1$ trong 100 bước đầu, rồi giảm theo cosine về 0 trong 900 bước sau. Learning rate ở bước 50, bước 100 và bước 550 là bao nhiêu?

```answer
Bước 50 = 0.05
Bước 100 = 0.1
Bước 550 = 0.05
```

```hint
Phần cosine: $\eta_t = \dfrac{\eta_{\mathrm{max}}}{2}\left(1 + \cos\left(\pi \cdot \dfrac{t - 100}{900}\right)\right)$.
```

````solution
Bước 50 là nửa đường warmup: $0{,}05$. Bước 100 đạt đỉnh $0{,}1$. Bước 550 là đúng giữa phần cosine: $\cos\frac{\pi}{2} = 0$ nên $\eta = \frac{0{,}1}{2} = 0{,}05$.
````

## Phương pháp Newton {#mot-buoc-newton van-dung}

$f(x) = x^2 - 4x + 7$, xuất phát tại $x_0 = 10$. Một bước Newton $x_1 = x_0 - \dfrac{f'(x_0)}{f''(x_0)}$ tới đâu? Vì sao không dùng cách này cho mạng nơ-ron 100 triệu tham số?

```answer
$x_1$ = 2
```

````solution
$f'(10) = 16$, $f'' = 2$, nên $x_1 = 10 - 8 = 2$, đúng đáy. Với hàm bậc hai, Newton luôn xong trong một bước.

Với 100 triệu tham số, Hessian có $10^{16}$ phần tử, lưu bằng `float32` tốn 40 triệu GB. Không máy nào chứa nổi, nên người ta dùng các cách ước lượng độ cong rẻ hơn, và Adam là một trong số đó.
````

## Vì sao đi ngược gradient thì loss giảm? {#chung-minh-giam nang-cao}

Dùng khai triển Taylor bậc nhất để chứng minh: nếu $\nabla f(\mathbf{x}) \ne \mathbf{0}$ thì với $\eta > 0$ đủ nhỏ, $f(\mathbf{x} - \eta\nabla f(\mathbf{x})) < f(\mathbf{x})$.

````solution
$$
f(\mathbf{x} + \boldsymbol{\delta}) = f(\mathbf{x}) + \nabla f(\mathbf{x})^\top\boldsymbol{\delta} + o(\lVert \boldsymbol{\delta} \rVert)
$$

Thay $\boldsymbol{\delta} = -\eta\nabla f(\mathbf{x})$:

$$
f(\mathbf{x} - \eta\nabla f) = f(\mathbf{x}) - \eta\lVert \nabla f(\mathbf{x}) \rVert^2 + o(\eta)
$$

Số hạng $-\eta\lVert \nabla f \rVert^2$ âm và tỉ lệ với $\eta$, còn phần dư nhỏ hơn $\eta$ hẳn khi $\eta \to 0$. Vậy với $\eta$ đủ nhỏ, vế phải nhỏ hơn $f(\mathbf{x})$. Chữ "đủ nhỏ" rất quan trọng: $\eta$ quá lớn thì phần dư thắng và loss tăng.
````
