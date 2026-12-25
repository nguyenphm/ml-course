---
title: Gradient và quy tắc chuỗi nhiều biến
description: Đạo hàm riêng, Jacobian, đồ thị tính toán. Tính tay được những bài này thì backpropagation không còn bí ẩn.
lesson: dao-ham-gradient-chain-rule
---

## Đạo hàm riêng {#dao-ham-rieng co-ban}

Cho $f(x, y) = x^2 y + 3y$. Tính gradient tổng quát tại $(1, 2)$.

```answer
$\nabla f(1, 2)$ = (4; 4)
```

````solution
$\dfrac{\partial f}{\partial x} = 2xy = 4$ (coi $y$ là hằng số). $\dfrac{\partial f}{\partial y} = x^2 + 3 = 4$ (coi $x$ là hằng số).
````

## Dốc theo một hướng {#dao-ham-theo-huong co-ban}

Bạn đứng ở $(3, 4)$ trên mặt $f(x, y) = x^2 + y^2$. Độ dốc theo hướng $(1, 0)$ là bao nhiêu? Theo hướng dốc nhất là bao nhiêu? Theo hướng $(4, -3)/5$ thì sao?

```answer
Theo $(1, 0)$ = 6
Dốc nhất = 10
Theo $(4, -3)/5$ = 0
```

```hint
Độ dốc theo hướng đơn vị $\mathbf{u}$ là $\nabla f^\top \mathbf{u}$.
```

````solution
$\nabla f = (6, 8)$. Theo $(1, 0)$: 6. Dốc nhất khi đi cùng hướng gradient: $\lVert (6, 8) \rVert = 10$. Theo $(4, -3)/5$: $\frac{24 - 24}{5} = 0$, vì đó là hướng đi dọc đường đồng mức.
````

## Gradient của dạng toàn phương {#gradient-dang-toan-phuong van-dung}

Cho $f(\mathbf{x}) = \mathbf{x}^\top\mathbf{A}\mathbf{x}$ với $\mathbf{A} = \begin{bmatrix} 1 & 2 \\ 0 & 3 \end{bmatrix}$. Tính $\nabla f$ tại $\mathbf{x} = (1, 1)$.

```answer
$\nabla f$ = (4; 8)
```

```hint
$\nabla (\mathbf{x}^\top\mathbf{A}\mathbf{x}) = (\mathbf{A} + \mathbf{A}^\top)\mathbf{x}$. Công thức $2\mathbf{A}\mathbf{x}$ chỉ đúng khi $\mathbf{A}$ đối xứng.
```

````solution
$$
\mathbf{A} + \mathbf{A}^\top = \begin{bmatrix} 2 & 2 \\ 2 & 6 \end{bmatrix}, \qquad \nabla f = \begin{bmatrix} 2 + 2 \\ 2 + 6 \end{bmatrix} = \begin{bmatrix} 4 \\ 8 \end{bmatrix}
$$

Kiểm tra bằng cách khai triển: $f = x^2 + 2xy + 3y^2$, $\partial_x = 2x + 2y = 4$, $\partial_y = 2x + 6y = 8$.
````

## Ma trận Jacobian {#jacobian van-dung}

Cho $F(x, y) = (xy,\ x + y^2)$. Tính Jacobian tại $(2, 3)$.

```answer
$\mathbf{J}$ = [3, 2; 1, 6]
```

```hint
Hàng $i$ là gradient của đầu ra thứ $i$.
```

````solution
$$
\mathbf{J} = \begin{bmatrix} y & x \\ 1 & 2y \end{bmatrix} = \begin{bmatrix} 3 & 2 \\ 1 & 6 \end{bmatrix}
$$
````

## Quy tắc chuỗi với hai đường đi {#chuoi-nhieu-bien van-dung}

$z = x^2 + y^2$ với $x = 2t$ và $y = t^2$. Tính $\dfrac{dz}{dt}$ tại $t = 1$.

```answer
$dz/dt$ = 12
```

````solution
$t$ ảnh hưởng tới $z$ qua cả $x$ lẫn $y$, nên cộng hai đường:

$$
\frac{dz}{dt} = \frac{\partial z}{\partial x}\frac{dx}{dt} + \frac{\partial z}{\partial y}\frac{dy}{dt} = 2x \cdot 2 + 2y \cdot 2t
$$

Tại $t = 1$: $x = 2$, $y = 1$, được $8 + 4 = 12$.
````

## Đi lùi trên đồ thị tính toán {#do-thi-tinh-toan van-dung}

Loss của một mẫu là $\mathcal{L} = (wx + b - y)^2$ với $x = 2$, $w = 3$, $b = 1$, $y = 5$. Tính $\mathcal{L}$, $\dfrac{\partial \mathcal{L}}{\partial w}$ và $\dfrac{\partial \mathcal{L}}{\partial b}$.

```answer
$\mathcal{L}$ = 4
$\partial\mathcal{L}/\partial w$ = 8
$\partial\mathcal{L}/\partial b$ = 4
```

````solution
Đi xuôi: dự đoán $3 \cdot 2 + 1 = 7$, sai lệch $e = 2$, $\mathcal{L} = 4$.

Đi lùi: $\frac{\partial \mathcal{L}}{\partial e} = 2e = 4$. Từ $e$ về $b$ nhân 1, được 4. Từ $e$ về $w$ nhân $x = 2$, được 8.
````

## Một biến dùng hai lần {#dung-hai-lan van-dung}

Cho $a = x^2$, $b = 3x$, $f = ab$. Đi lùi trên đồ thị để tính $\dfrac{df}{dx}$ tại $x = 2$.

```answer
$df/dx$ = 36
```

```hint
$x$ đi vào $f$ theo hai nhánh. Gradient từ hai nhánh phải **cộng** lại.
```

````solution
Tại $x = 2$: $a = 4$, $b = 6$. $\frac{\partial f}{\partial a} = b = 6$ và $\frac{\partial f}{\partial b} = a = 4$.

Nhánh $a$: $6 \cdot 2x = 24$. Nhánh $b$: $4 \cdot 3 = 12$. Tổng 36, khớp với $f = 3x^3$, $f' = 9x^2 = 36$.

PyTorch cũng cộng dồn gradient vì lý do này, nên phải gọi `optimizer.zero_grad()` trước mỗi bước.
````

## Gradient của MSE {#gradient-mse van-dung}

Cho $\mathcal{L}(\mathbf{w}) = \frac{1}{n}\lVert \mathbf{X}\mathbf{w} - \mathbf{y} \rVert^2$ với

$$
\mathbf{X} = \begin{bmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{bmatrix}, \qquad \mathbf{y} = \begin{bmatrix} 1 \\ 2 \\ 3 \end{bmatrix}, \qquad \mathbf{w} = \begin{bmatrix} 0 \\ 0 \end{bmatrix}
$$

Tính $\nabla\mathcal{L}(\mathbf{w})$.

```answer
$\nabla\mathcal{L}$ = (-4; -16/3)
```

```hint
$\nabla\mathcal{L} = \frac{2}{n}\mathbf{X}^\top(\mathbf{X}\mathbf{w} - \mathbf{y})$.
```

````solution
Phần dư: $\mathbf{X}\mathbf{w} - \mathbf{y} = (-1, -2, -3)$. Nhân $\mathbf{X}^\top$: thành phần đầu $-1 - 2 - 3 = -6$, thành phần sau $0 - 2 - 6 = -8$. Nhân $\frac{2}{3}$ được $\left(-4, -\frac{16}{3}\right)$.

Cả hai đều âm, nghĩa là tăng $\mathbf{w}$ lên thì loss giảm.
````

## Gradient đẹp bất ngờ {#sigmoid-cross-entropy van-dung}

Với một mẫu có nhãn $y = 1$, loss là $\mathcal{L} = -\log\sigma(z)$. Tính $\dfrac{d\mathcal{L}}{dz}$ theo $\sigma(z)$ rồi tính số tại $z = 0{,}5$.

```answer
Tại $z = 0{,}5$ = -0.3775
```

```hint
$\sigma'(z) = \sigma(z)(1 - \sigma(z))$.
```

````solution
$$
\frac{d\mathcal{L}}{dz} = -\frac{\sigma(z)(1 - \sigma(z))}{\sigma(z)} = \sigma(z) - 1
$$

$\sigma(0{,}5) \approx 0{,}6225$ nên đạo hàm là $-0{,}3775$. Tổng quát với $y \in \{0, 1\}$: $\sigma(z) - y$, tức **dự đoán trừ sự thật**.
````

## Kiểm tra gradient bằng số {#kiem-tra-gradient van-dung}

Bạn viết hàm tính gradient của $f(w) = w^3$ và muốn thử tại $w = 2$ với $h = 0{,}01$. Sai phân trung tâm cho kết quả bao nhiêu? Đáp án đúng là bao nhiêu?

```answer
Sai phân trung tâm = 12.0001 ~ 0.00001
Đạo hàm đúng = 12
```

````solution
$$
\frac{2{,}01^3 - 1{,}99^3}{0{,}02} = 3w^2 + h^2 = 12 + 0{,}0001
$$

Sai số tương đối khoảng $10^{-5}$ là bình thường. Nếu lệch cỡ $10^{-2}$ trở lên thì công thức gradient của bạn có lỗi.
````

## Gradient của softmax với cross-entropy {#softmax-cross-entropy nang-cao}

Cho logit $\mathbf{z} \in \mathbb{R}^K$, $p_i = \dfrac{e^{z_i}}{\sum_j e^{z_j}}$ và $\mathcal{L} = -\log p_y$ với $y$ là lớp đúng. Chứng minh $\dfrac{\partial\mathcal{L}}{\partial z_i} = p_i - [i = y]$, trong đó $[i = y]$ bằng 1 khi $i = y$ và bằng 0 khi không.

```hint
Viết $\mathcal{L} = -z_y + \log\sum_j e^{z_j}$ trước khi lấy đạo hàm.
```

````solution
$$
\mathcal{L} = -\log\frac{e^{z_y}}{\sum_j e^{z_j}} = -z_y + \log\sum_j e^{z_j}
$$

Đạo hàm của số hạng đầu theo $z_i$ là $-1$ nếu $i = y$ và $0$ nếu không. Đạo hàm của số hạng sau là $\dfrac{e^{z_i}}{\sum_j e^{z_j}} = p_i$. Cộng lại được điều phải chứng minh.

Tổng các thành phần của gradient bằng $1 - 1 = 0$: logit của lớp đúng được đẩy lên đúng bằng tổng lượng các lớp khác bị kéo xuống.
````
