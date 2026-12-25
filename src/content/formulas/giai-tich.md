---
title: Giải tích và đạo hàm ma trận
description: Bảng đạo hàm, Taylor, gradient, tích phân, và những đạo hàm theo vector mà backpropagation cần.
---

## Giới hạn

### Hai giới hạn nền tảng

$$
\lim_{x \to 0} \frac{\sin x}{x} = 1, \qquad \lim_{n \to \infty} \left(1 + \frac{x}{n}\right)^n = e^x
$$

Giới hạn thứ hai là nguồn gốc của số $e$, và giải thích vì sao bootstrap bỏ sót khoảng $1/e$ dữ liệu.

### Quy tắc L'Hôpital

$$
\lim_{x \to a} \frac{f(x)}{g(x)} = \lim_{x \to a} \frac{f'(x)}{g'(x)}
$$

Chỉ dùng cho dạng $\frac{0}{0}$ hoặc $\frac{\infty}{\infty}$, khi giới hạn bên phải tồn tại.

## Đạo hàm một biến

### Định nghĩa đạo hàm

$$
f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}
$$

Độ dốc tại một điểm: đổi $x$ một chút thì $f$ đổi gấp bao nhiêu lần chút đó.

### Tổng, tích và thương

$$
(u + v)' = u' + v', \qquad (uv)' = u'v + uv', \qquad \left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^2}
$$

Đạo hàm của tích không phải là tích các đạo hàm, đây là lỗi hay gặp nhất.

### Quy tắc chuỗi

$$
\frac{d}{dx}f(g(x)) = f'(g(x)) \cdot g'(x)
$$

Đạo hàm lớp ngoài nhân đạo hàm lớp trong. Cả backpropagation là công thức này lặp lại nhiều lần.

### Bảng đạo hàm cơ bản

$$
\begin{aligned}
(x^n)' &= nx^{n-1} & (e^x)' &= e^x & (a^x)' &= a^x\log a \\
(\log x)' &= \frac{1}{x} & (\sin x)' &= \cos x & (\cos x)' &= -\sin x
\end{aligned}
$$

Sáu đạo hàm này cộng với quy tắc tích và quy tắc chuỗi đủ để tính hầu hết đạo hàm trong ML.

### Đạo hàm các hàm kích hoạt

$$
\sigma' = \sigma(1 - \sigma), \quad \tanh' = 1 - \tanh^2, \quad \operatorname{ReLU}'(z) = [z > 0], \quad \operatorname{softplus}' = \sigma
$$

Ngoặc $[z > 0]$ bằng 1 khi đúng, bằng 0 khi sai. Các đạo hàm này đều tính được từ chính đầu ra hoặc dấu của đầu vào, nên lúc đi lùi gần như không tốn gì thêm.

### Sai phân tiến và trung tâm

$$
f'(x) \approx \frac{f(x + h) - f(x)}{h}, \qquad f'(x) \approx \frac{f(x + h) - f(x - h)}{2h}
$$

Sai số tỉ lệ với $h$ và $h^2$. Dùng công thức trung tâm với $h \approx 10^{-5}$ để kiểm tra gradient tự viết.

## Khai triển Taylor

### Taylor một biến

$$
f(x + h) \approx f(x) + f'(x)h + \frac{1}{2}f''(x)h^2
$$

Thay hàm phức tạp bằng một parabol ở gần điểm đang đứng. Gradient descent dùng bậc 1, Newton dùng bậc 2.

### Taylor nhiều biến

$$
f(\mathbf{x} + \boldsymbol{\delta}) \approx f(\mathbf{x}) + \nabla f(\mathbf{x})^\top\boldsymbol{\delta} + \frac{1}{2}\boldsymbol{\delta}^\top\mathbf{H}\boldsymbol{\delta}
$$

$\mathbf{H}$: Hessian $(d \times d)$. Số hạng đầu cho biết đi hướng nào, số hạng sau cho biết đi được bao xa.

### Các khai triển hay dùng

$$
e^x \approx 1 + x + \frac{x^2}{2}, \qquad \log(1 + x) \approx x - \frac{x^2}{2}, \qquad \sin x \approx x - \frac{x^3}{6}
$$

Đúng khi $x$ gần 0. Ví dụ $(1 - 0{,}001)^{20} \approx 1 - 0{,}02$.

## Nhiều biến

### Gradient

$$
\nabla f(\mathbf{x}) = \left(\frac{\partial f}{\partial x_1}, \dots, \frac{\partial f}{\partial x_d}\right)^\top
$$

Cùng shape với $\mathbf{x}$: $(d,)$. Chỉ hướng dốc lên nhanh nhất, độ dài là độ dốc theo hướng đó.

### Đạo hàm theo hướng

$$
D_{\mathbf{u}}f(\mathbf{x}) = \nabla f(\mathbf{x})^\top\mathbf{u}, \qquad \lVert \mathbf{u} \rVert = 1
$$

Độ dốc khi đi theo hướng $\mathbf{u}$. Lớn nhất khi $\mathbf{u}$ cùng hướng gradient, bằng 0 khi đi dọc đường đồng mức.

### Quy tắc chuỗi nhiều biến

$$
\frac{\partial \mathcal{L}}{\partial t} = \sum_i \frac{\partial \mathcal{L}}{\partial x_i}\frac{\partial x_i}{\partial t}
$$

Biến $t$ ảnh hưởng qua nhiều đường thì cộng mọi đường lại. Đó là lý do gradient được cộng dồn.

### Jacobian

$$
\mathbf{J}_{ij} = \frac{\partial f_i}{\partial x_j}, \qquad \mathbf{f}: \mathbb{R}^n \to \mathbb{R}^m, \quad \mathbf{J}: (m \times n)
$$

Đạo hàm của một hàm có nhiều đầu ra. Hàng $i$ là gradient của đầu ra thứ $i$.

### Hessian

$$
\mathbf{H}_{ij} = \frac{\partial^2 f}{\partial x_i\,\partial x_j}, \qquad \mathbf{H} = \mathbf{H}^\top
$$

Đo độ cong theo mọi hướng, shape $(d \times d)$. Trị riêng dương là cong lên, âm là cong xuống.

## Đạo hàm theo vector và ma trận

### Hàm tuyến tính

$$
\nabla_{\mathbf{x}}(\mathbf{a}^\top\mathbf{x}) = \mathbf{a}
$$

Tương tự $(ax)' = a$ trong một biến.

### Dạng toàn phương

$$
\nabla_{\mathbf{x}}(\mathbf{x}^\top\mathbf{A}\mathbf{x}) = (\mathbf{A} + \mathbf{A}^\top)\mathbf{x}
$$

Bằng $2\mathbf{A}\mathbf{x}$ khi $\mathbf{A}$ đối xứng, giống $(ax^2)' = 2ax$.

### Bình phương khoảng cách

$$
\nabla_{\mathbf{x}}\lVert \mathbf{A}\mathbf{x} - \mathbf{b} \rVert^2 = 2\mathbf{A}^\top(\mathbf{A}\mathbf{x} - \mathbf{b})
$$

Gradient của MSE trong hồi quy tuyến tính (chia thêm cho $n$).

### Gradient của lớp tuyến tính

$$
\mathbf{Z} = \mathbf{X}\mathbf{W} + \mathbf{b}: \quad \frac{\partial\mathcal{L}}{\partial\mathbf{W}} = \mathbf{X}^\top\mathbf{G}, \quad \frac{\partial\mathcal{L}}{\partial\mathbf{X}} = \mathbf{G}\mathbf{W}^\top, \quad \mathbf{G} = \frac{\partial\mathcal{L}}{\partial\mathbf{Z}}
$$

$\mathbf{X}$: $(n \times d)$, $\mathbf{W}$: $(d \times k)$, $\mathbf{G}$: $(n \times k)$. Quên công thức thì cứ xếp cho shape khớp là ra.

### Vết và log định thức

$$
\nabla_{\mathbf{A}}\operatorname{tr}(\mathbf{B}^\top\mathbf{A}) = \mathbf{B}, \qquad \nabla_{\mathbf{A}}\log\det\mathbf{A} = \mathbf{A}^{-\top}
$$

Cần khi tìm MLE cho ma trận hiệp phương sai của phân phối chuẩn nhiều chiều.

### Softmax cộng cross-entropy

$$
\frac{\partial\mathcal{L}}{\partial\mathbf{z}} = \mathbf{p} - \mathbf{y}, \qquad \mathbf{p} = \operatorname{softmax}(\mathbf{z})
$$

Dự đoán trừ nhãn one-hot. Gọn như vậy nên hai phép này luôn được gộp chung một hàm.

## Tích phân

### Định lý cơ bản

$$
\int_a^b f(x)\,dx = F(b) - F(a), \qquad F' = f
$$

Tích phân và đạo hàm làm ngược nhau. Diện tích dưới đường cong bằng hiệu của nguyên hàm ở hai đầu.

### Nguyên hàm cơ bản

$$
\int x^n dx = \frac{x^{n+1}}{n+1} + C\ (n \ne -1), \quad \int \frac{dx}{x} = \log\lvert x \rvert + C, \quad \int e^{ax}dx = \frac{e^{ax}}{a} + C
$$

Đọc ngược bảng đạo hàm là ra. Đạo hàm lại kết quả để kiểm tra.

### Đổi biến và từng phần

$$
\int f(g(x))\,g'(x)\,dx = \int f(u)\,du, \qquad \int u\,dv = uv - \int v\,du
$$

Đổi biến là quy tắc chuỗi đọc ngược, từng phần là quy tắc tích đọc ngược.

### Tích phân Gauss

$$
\int_{-\infty}^{\infty} e^{-x^2}dx = \sqrt{\pi}, \qquad \int_{-\infty}^{\infty} e^{-\frac{(x - \mu)^2}{2\sigma^2}}dx = \sqrt{2\pi}\,\sigma
$$

Nguồn gốc của hệ số $\frac{1}{\sqrt{2\pi}\sigma}$ trong mật độ chuẩn: để tổng diện tích bằng 1.

### Quy tắc hình thang

$$
\int_a^b f(x)\,dx \approx \sum_{i=1}^{n} \frac{f(x_{i-1}) + f(x_i)}{2}\,(x_i - x_{i-1})
$$

Tính diện tích khi chỉ có các điểm rời rạc. AUC của đường ROC được tính như vậy.
