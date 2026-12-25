---
title: Giới hạn, đạo hàm và tích phân
description: Bài tập giải tích một biến kiểu đại cương, chọn đúng những dạng dùng lại trong ML.
lesson: gioi-han-dao-ham-tich-phan
---

## Ba giới hạn quen thuộc {#ba-gioi-han co-ban}

Tính

$$
L_1 = \lim_{x \to 2} \frac{x^2 - 4}{x - 2}, \qquad L_2 = \lim_{x \to 0} \frac{\sin 3x}{x}, \qquad L_3 = \lim_{x \to \infty} \frac{2x^2 + 1}{x^2 - x}
$$

```answer
$L_1$ = 4
$L_2$ = 3
$L_3$ = 2
```

````solution
$L_1$: phân tích $x^2 - 4 = (x - 2)(x + 2)$, rút gọn còn $x + 2 \to 4$.

$L_2$: $\dfrac{\sin 3x}{x} = 3 \cdot \dfrac{\sin 3x}{3x} \to 3 \cdot 1 = 3$.

$L_3$: chia cả tử lẫn mẫu cho $x^2$: $\dfrac{2 + 1/x^2}{1 - 1/x} \to 2$.
````

## Đạo hàm bằng cách thử số {#dao-ham-bang-so co-ban}

Với $f(x) = x^3$ tại $x = 1$ và $h = 0{,}1$, tính độ dốc theo sai phân tiến $\dfrac{f(1 + h) - f(1)}{h}$ và theo sai phân trung tâm $\dfrac{f(1 + h) - f(1 - h)}{2h}$. Đạo hàm đúng là bao nhiêu?

```answer
Sai phân tiến = 3.31
Sai phân trung tâm = 3.01
Đạo hàm đúng = 3
```

````solution
Tiến: $(1{,}331 - 1) / 0{,}1 = 3{,}31$. Trung tâm: $(1{,}331 - 0{,}729) / 0{,}2 = 3{,}01$. Đúng: $3x^2 = 3$.

Sai số của sai phân trung tâm nhỏ hơn 31 lần, vì nó tỉ lệ với $h^2$ chứ không phải $h$. Khi kiểm tra gradient bằng số, luôn dùng công thức trung tâm.
````

## Đạo hàm của tích {#quy-tac-tich co-ban}

Tính đạo hàm của $f(x) = x^2 e^x$.

```answer
$f'(x)$ = (x^2 + 2x) e^x
```

````solution
$(uv)' = u'v + uv'$ với $u = x^2$, $v = e^x$: $f'(x) = 2x\,e^x + x^2 e^x = (x^2 + 2x)\,e^x$.
````

## Đạo hàm của hàm hợp {#quy-tac-chuoi co-ban}

Tính đạo hàm của $f(x) = \sin(3x^2)$ và $g(x) = \log(1 + x^2)$.

```answer
$f'(x)$ = 6x cos(3x^2)
$g'(x)$ = 2x/(1 + x^2)
```

```hint
Đạo hàm lớp ngoài (giữ nguyên lớp trong) nhân với đạo hàm lớp trong.
```

````solution
$f'(x) = \cos(3x^2) \cdot 6x$. $g'(x) = \dfrac{1}{1 + x^2} \cdot 2x$.

Backpropagation chỉ là quy tắc này, áp dụng cho một hàm hợp hàng trăm lớp.
````

## Độ dốc của sigmoid {#dao-ham-sigmoid van-dung}

Đạo hàm của sigmoid là $\sigma'(z) = \sigma(z)\,(1 - \sigma(z))$. Tính độ dốc tại $z = 0$, và tại điểm mà $\sigma(z) = 0{,}99$. Độ dốc lớn nhất có thể là bao nhiêu?

```answer
Tại $z = 0$ = 0.25
Khi $\sigma(z) = 0{,}99$ = 0.0099
Lớn nhất = 0.25
```

````solution
Tại 0: $0{,}5 \cdot 0{,}5 = 0{,}25$. Tại $0{,}99$: $0{,}99 \cdot 0{,}01 = 0{,}0099$.

$p(1 - p)$ lớn nhất khi $p = 0{,}5$, nên độ dốc không bao giờ quá $0{,}25$. Xếp nhiều lớp sigmoid thì gradient bị nhân với những số nhỏ như vậy liên tục và tắt dần.
````

## Tìm cực trị {#cuc-tri co-ban}

Tìm giá trị cực đại và cực tiểu địa phương của $f(x) = x^3 - 3x$.

```answer
Cực đại = 2
Cực tiểu = -2
```

````solution
$f'(x) = 3x^2 - 3 = 0$ khi $x = \pm 1$. $f''(x) = 6x$ âm tại $-1$ (cực đại) và dương tại $1$ (cực tiểu). $f(-1) = 2$, $f(1) = -2$.

Khi $x \to -\infty$ thì $f \to -\infty$, nên $-2$ chỉ là cực tiểu địa phương, không phải giá trị nhỏ nhất.
````

## Bán ly cà phê giá bao nhiêu? {#gia-ly-ca-phe van-dung}

Bán giá $p$ nghìn đồng thì mỗi ngày bán được $200 - 4p$ ly. Mỗi ly tốn 10 nghìn tiền nguyên liệu. Giá nào cho lợi nhuận mỗi ngày lớn nhất, và lợi nhuận đó là bao nhiêu nghìn đồng?

```answer
Giá (nghìn đồng) = 30
Lợi nhuận (nghìn đồng) = 1600
```

```hint
Lợi nhuận là (giá − chi phí) × số ly.
```

````solution
$L(p) = (p - 10)(200 - 4p) = -4p^2 + 240p - 2000$.

$L'(p) = -8p + 240 = 0$ khi $p = 30$. $L''(p) = -8 < 0$ nên đây là cực đại. $L(30) = 20 \cdot 80 = 1600$.
````

## Xấp xỉ bằng Taylor {#khai-trien-taylor van-dung}

Viết khai triển Taylor bậc 2 của $e^x$ quanh $0$, rồi dùng nó để tính gần đúng $e^{0{,}2}$.

```answer
Đa thức bậc 2 = 1 + x + x^2/2
$e^{0{,}2}$ gần bằng = 1.22 ~ 0.0001
```

````solution
Mọi đạo hàm của $e^x$ tại 0 đều bằng 1, nên $e^x \approx 1 + x + \frac{x^2}{2}$. Tại $0{,}2$: $1 + 0{,}2 + 0{,}02 = 1{,}22$. Giá trị đúng là $1{,}2214$, sai khoảng $0{,}0014$.
````

## Giới hạn dạng 0/0 {#lhopital van-dung}

Tính $\displaystyle \lim_{x \to 0} \frac{e^x - 1 - x}{x^2}$.

```answer
Giới hạn = 1/2
```

```hint
Thay $e^x$ bằng khai triển Taylor bậc 2, hoặc dùng quy tắc L'Hôpital hai lần.
```

````solution
$e^x = 1 + x + \frac{x^2}{2} + \dots$, nên tử số xấp xỉ $\frac{x^2}{2}$ và giới hạn bằng $\frac{1}{2}$.

Theo L'Hôpital: $\dfrac{e^x - 1}{2x} \to \dfrac{e^x}{2} \to \dfrac{1}{2}$.
````

## Ba tích phân cơ bản {#tich-phan-co-ban co-ban}

Tính

$$
I_1 = \int_0^1 x^2\,dx, \qquad I_2 = \int_1^e \frac{1}{x}\,dx, \qquad I_3 = \int_0^\infty e^{-2x}\,dx
$$

```answer
$I_1$ = 1/3
$I_2$ = 1
$I_3$ = 1/2
```

````solution
$I_1 = \left[\frac{x^3}{3}\right]_0^1 = \frac{1}{3}$. $I_2 = [\log x]_1^e = 1$. $I_3 = \left[-\frac{1}{2}e^{-2x}\right]_0^\infty = 0 + \frac{1}{2}$.

$I_3$ cho biết $2e^{-2x}$ là một mật độ xác suất, vì diện tích của nó đúng bằng 1. Đó là phân phối mũ với tốc độ 2.
````

## Tích phân đổi biến {#doi-bien van-dung}

Tính $\displaystyle \int_0^1 2x\,e^{x^2}\,dx$.

```answer
Kết quả = e - 1
```

```hint
Đặt $u = x^2$.
```

````solution
$u = x^2$ thì $du = 2x\,dx$, cận vẫn từ 0 tới 1: $\displaystyle \int_0^1 e^u\,du = e - 1 \approx 1{,}718$.
````

## Tích phân từng phần {#tung-phan van-dung}

Tính $\displaystyle J_1 = \int_0^1 x e^x\,dx$ và $\displaystyle J_2 = \int_0^\infty x \cdot 3e^{-3x}\,dx$. Tích phân thứ hai chính là giá trị trung bình của phân phối mũ với tốc độ 3.

```answer
$J_1$ = 1
$J_2$ = 1/3
```

```hint
$\int u\,dv = uv - \int v\,du$, chọn $u = x$.
```

````solution
$$
J_1 = \left[x e^x\right]_0^1 - \int_0^1 e^x\,dx = e - (e - 1) = 1
$$

$$
J_2 = \left[-x e^{-3x}\right]_0^\infty + \int_0^\infty e^{-3x}\,dx = 0 + \frac{1}{3}
$$

Trung bình của phân phối mũ là nghịch đảo của tốc độ: 3 khách mỗi phút thì trung bình $\frac{1}{3}$ phút có một khách.
````

## Diện tích dưới đường ROC {#dien-tich-roc van-dung}

Đường ROC đi qua các điểm $(0;\,0)$, $(0{,}2;\,0{,}6)$, $(0{,}5;\,0{,}9)$, $(1;\,1)$, nối bằng đoạn thẳng. Tính diện tích bên dưới (AUC) bằng quy tắc hình thang.

```answer
AUC = 0.76
```

````solution
Mỗi hình thang: chiều rộng nhân trung bình hai cạnh đứng.

$$
\begin{aligned}
&0{,}2 \cdot \frac{0 + 0{,}6}{2} + 0{,}3 \cdot \frac{0{,}6 + 0{,}9}{2} + 0{,}5 \cdot \frac{0{,}9 + 1}{2} \\
&= 0{,}06 + 0{,}225 + 0{,}475 = 0{,}76
\end{aligned}
$$

Đây đúng là cách `sklearn.metrics.roc_auc_score` tính.
````

## Đạo hàm của tanh {#dao-ham-tanh nang-cao}

Cho $\tanh(z) = \dfrac{e^z - e^{-z}}{e^z + e^{-z}}$. Chứng minh $\tanh'(z) = 1 - \tanh^2(z)$. So với sigmoid, hàm này có lợi gì khi xếp nhiều lớp?

```hint
Dùng quy tắc đạo hàm của thương, với chú ý đạo hàm của tử là mẫu và ngược lại.
```

````solution
Gọi $s = e^z - e^{-z}$ và $c = e^z + e^{-z}$. Khi đó $s' = c$ và $c' = s$, nên

$$
\left(\frac{s}{c}\right)' = \frac{s'c - sc'}{c^2} = \frac{c^2 - s^2}{c^2} = 1 - \tanh^2(z)
$$

Độ dốc lớn nhất là 1 (tại $z = 0$), gấp 4 lần sigmoid, và đầu ra có trung bình quanh 0. Gradient vì vậy tắt chậm hơn, dù khi $\lvert z \rvert$ lớn thì vẫn gần 0.
````
