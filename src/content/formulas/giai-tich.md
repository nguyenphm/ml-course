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

### Đạo hàm hàm ẩn

$$
F(x, y) = 0 \quad\Longrightarrow\quad \frac{dy}{dx} = -\frac{\partial F / \partial x}{\partial F / \partial y}
$$

Dùng khi không tách được $y$ ra một mình, với điều kiện mẫu số khác 0. Đường tròn $x^2 + y^2 = 25$ tại $(3, 4)$ có độ dốc $-\frac{3}{4}$. [Bài học](/lesson/gioi-han-dao-ham-tich-phan).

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

Cùng shape với $\mathbf{x}$: $(d)$. Chỉ hướng dốc lên nhanh nhất, độ dài là độ dốc theo hướng đó.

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

### Tích phân suy rộng của 1 trên x mũ p

$$
\int_1^{\infty} \frac{1}{x^p}\,dx = \frac{1}{p - 1} \quad (p > 1)
$$

Với $p \le 1$ thì diện tích vô hạn. Dữ liệu đuôi dày kiểu thu nhập hay lượt xem có thể không có trung bình vì lý do này. [Giải thích](/lesson/giai-tich-2?muc=tich-phan-suy-rong-dien-tich-cua-vung-dai-vo-tan).

### Tích phân kép và Fubini

$$
\iint_D f\,dx\,dy = \int_a^b \int_{g(x)}^{h(x)} f(x, y)\,dy\,dx, \qquad P\big((X, Y) \in D\big) = \iint_D p(x, y)\,dx\,dy
$$

Tính từ trong ra ngoài, biến nào trước cũng được. Đổi thứ tự thì phải vẽ lại vùng và viết lại cận. [Luyện tập](/practice/tich-phan-kep).

### Đổi biến hai chiều và tọa độ cực

$$
dx\,dy = \lvert \det \mathbf{J} \rvert\,du\,dv, \qquad dx\,dy = r\,dr\,d\theta
$$

$\mathbf{J}$: $(2 \times 2)$, đạo hàm riêng của $(x, y)$ theo $(u, v)$. Định thức cho biết ô vuông nhỏ to ra mấy lần. Normalizing flow dùng đúng công thức này.

## Chuỗi

### Chuỗi hình học

$$
\sum_{k=0}^{\infty} r^k = \frac{1}{1 - r} \quad (\lvert r \rvert < 1)
$$

Giải thích vì sao momentum 0,9 kéo bước đi dài ra tối đa 10 lần, và vì sao tổng thưởng có chiết khấu luôn hữu hạn.

### Chuỗi 1 trên n mũ p

$$
\sum_{n=1}^{\infty} \frac{1}{n^p} < \infty \iff p > 1
$$

Ranh giới nằm đúng ở $p = 1$: chuỗi điều hòa $1 + \frac{1}{2} + \frac{1}{3} + \dots$ phân kỳ, và $n$ số hạng đầu xấp xỉ $\log n + 0{,}577$.

### Phép thử tỉ số

$$
L = \lim_{n \to \infty} \left\lvert \frac{a_{n+1}}{a_n} \right\rvert, \qquad L < 1 \Rightarrow \sum a_n < \infty
$$

$L > 1$ thì phân kỳ, $L = 1$ thì phép thử không nói được gì. Hợp với chuỗi có lũy thừa và giai thừa.

### Chuỗi đan dấu

$$
\sum_{n=1}^{\infty} (-1)^{n+1} b_n, \quad b_n \downarrow 0 \;\Rightarrow\; \lvert S - S_n \rvert \le b_{n+1}
$$

Dấu xen kẽ và độ lớn giảm dần về 0 thì hội tụ. Sai số khi dừng sớm không quá số hạng kế tiếp.

### Bán kính hội tụ

$$
\sum_{n} c_n x^n, \qquad R = \lim_{n \to \infty} \left\lvert \frac{c_n}{c_{n+1}} \right\rvert
$$

Chuỗi hội tụ khi $\lvert x \rvert < R$, phân kỳ khi $\lvert x \rvert > R$, hai đầu mút phải thử riêng. Với $e^x$ thì $R = \infty$, với $\log(1 + x)$ thì $R = 1$.

### Điều kiện Robbins–Monro

$$
\sum_{t=1}^{\infty} \eta_t = \infty, \qquad \sum_{t=1}^{\infty} \eta_t^2 < \infty
$$

Learning rate phải đủ lớn để đi tới nơi, và giảm đủ nhanh để nhiễu tắt dần. $\eta_t = 1/t$ thỏa cả hai.

### Chuỗi Fourier

$$
\begin{aligned}
f(t) &= a_0 + \sum_{k=1}^{\infty} (a_k \cos kt + b_k \sin kt) \\[1.4em]
a_k &= \frac{1}{\pi}\int_0^{2\pi} f(t)\cos kt\,dt, \qquad
b_k = \frac{1}{\pi}\int_0^{2\pi} f(t)\sin kt\,dt
\end{aligned}
$$

Viết hàm có chu kỳ $2\pi$ thành tổng các sóng sin, cos. Mỗi hệ số là hình chiếu của $f$ lên một sóng, còn $a_0$ là giá trị trung bình của $f$.

### Đẳng thức Parseval

$$
\frac{1}{\pi}\int_0^{2\pi} f(t)^2\,dt = 2a_0^2 + \sum_{k=1}^{\infty} (a_k^2 + b_k^2)
$$

Pythagore cho hàm số: năng lượng của cả hàm bằng tổng năng lượng của từng sóng. Nhờ vậy biết giữ vài hệ số lớn thì còn lại bao nhiêu phần trăm. [Luyện tập](/practice/nen-bang-fourier).

## Phương trình vi phân

### Tăng trưởng và tắt dần

$$
\frac{dy}{dt} = -k\,(y - a) \;\Rightarrow\; y(t) = a + (y_0 - a)\,e^{-kt}
$$

Khoảng cách tới mức cân bằng $a$ teo theo hàm mũ. Thời gian để còn một nửa là $\log 2 / k$. Dùng cho đồ nguội dần, thuốc tan dần.

### Phương trình logistic

$$
\frac{dy}{dt} = r\,y\,(1 - y) \;\Rightarrow\; y(t) = \sigma(rt + c), \quad c = \log\frac{y_0}{1 - y_0}
$$

Lan chậm, rồi nhanh, rồi bão hòa. Nghiệm chính là sigmoid, nhanh nhất lúc $y = \frac{1}{2}$.

### Phương pháp Euler

$$
\mathbf{y}_{n+1} = \mathbf{y}_n + h\,f(t_n, \mathbf{y}_n)
$$

Sai số chung cuộc tỉ lệ với $h$. Đặt $f = -\nabla\mathcal{L}$ và $h = \eta$ thì thành gradient descent. [Luyện tập](/practice/phuong-phap-euler).

### Runge–Kutta bậc bốn

$$
\begin{aligned}
k_1 &= f(t, \mathbf{y}), & k_2 &= f\!\left(t + \tfrac{h}{2}, \mathbf{y} + \tfrac{h}{2} k_1\right) \\[0.4em]
k_3 &= f\!\left(t + \tfrac{h}{2}, \mathbf{y} + \tfrac{h}{2} k_2\right), & k_4 &= f(t + h, \mathbf{y} + h\,k_3) \\[0.4em]
\mathbf{y} &\leftarrow \mathbf{y} + \tfrac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)
\end{aligned}
$$

Mỗi bước tốn 4 lần tính $f$, sai số tỉ lệ với $h^4$. [Luyện tập](/practice/runge-kutta-bac-bon).
