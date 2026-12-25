---
title: Trực giao, hình chiếu và bình phương tối thiểu
description: Góc, vuông góc, hình chiếu, Gram–Schmidt. Làm xong phần này là hiểu hồi quy tuyến tính bằng hình học.
lesson: truc-giao-va-hinh-chieu
---

## Góc giữa hai vector {#goc-giua-hai-vector co-ban}

Tính cosine và góc (theo độ) giữa $\mathbf{a} = (1, 0, 1)$ và $\mathbf{b} = (0, 1, 1)$.

```answer
$\cos\theta$ = 1/2
$\theta$ (độ) = 60
```

````solution
$\mathbf{a}^\top\mathbf{b} = 1$, hai độ dài đều là $\sqrt{2}$, nên $\cos\theta = \frac{1}{2}$ và $\theta = 60$ độ.
````

## Chọn k để vuông góc {#tim-k-vuong-goc co-ban}

Tìm $k$ để $(1, k, 2)$ vuông góc với $(3, -1, 1)$.

```answer
$k$ = 5
```

````solution
Vuông góc khi tích vô hướng bằng 0: $3 - k + 2 = 0$, nên $k = 5$.
````

## Chiếu lên một đường thẳng {#chieu-len-duong-thang co-ban}

Tìm hình chiếu $\mathbf{p}$ của $\mathbf{b} = (3, 4)$ lên đường thẳng đi qua gốc theo hướng $\mathbf{a} = (1, 1)$, và phần dư $\mathbf{e} = \mathbf{b} - \mathbf{p}$.

```answer
$\mathbf{p}$ = (3.5; 3.5)
$\mathbf{e}$ = (-0.5; 0.5)
```

```hint
$\mathbf{p} = \dfrac{\mathbf{a}^\top\mathbf{b}}{\mathbf{a}^\top\mathbf{a}}\,\mathbf{a}$.
```

````solution
$\mathbf{a}^\top\mathbf{b} = 7$, $\mathbf{a}^\top\mathbf{a} = 2$, nên $\mathbf{p} = 3{,}5 \cdot (1, 1)$ và $\mathbf{e} = (-0{,}5;\ 0{,}5)$.

Kiểm tra: $\mathbf{e}^\top\mathbf{a} = -0{,}5 + 0{,}5 = 0$. Phần dư luôn vuông góc với đường thẳng.
````

## Con số đại diện tốt nhất {#trung-binh-la-hinh-chieu van-dung}

Ba lần đo cho $\mathbf{b} = (2, 5, 11)$. Tìm số $c$ sao cho $\lVert \mathbf{b} - c\,(1, 1, 1) \rVert^2$ nhỏ nhất, và giá trị nhỏ nhất đó.

```answer
$c$ = 6
Tổng bình phương phần dư = 42
```

````solution
Chiếu lên $\mathbf{1} = (1, 1, 1)$: $c = \frac{2 + 5 + 11}{3} = 6$, đúng là trung bình cộng. Phần dư $(-4, -1, 5)$ có tổng bình phương $16 + 1 + 25 = 42$.
````

## Gram–Schmidt hai vector {#gram-schmidt van-dung}

Cho $\mathbf{a}_1 = (1, 1, 0)$ và $\mathbf{a}_2 = (1, 0, 1)$. Giữ $\mathbf{u}_1 = \mathbf{a}_1$. Tìm $\mathbf{u}_2$ bằng cách bỏ đi phần của $\mathbf{a}_2$ nằm dọc theo $\mathbf{u}_1$.

```answer
$\mathbf{u}_2$ = (1/2; -1/2; 1)
```

````solution
$$
\mathbf{u}_2 = \mathbf{a}_2 - \frac{\mathbf{u}_1^\top\mathbf{a}_2}{\mathbf{u}_1^\top\mathbf{u}_1}\mathbf{u}_1 = (1, 0, 1) - \tfrac{1}{2}(1, 1, 0) = \left(\tfrac{1}{2}, -\tfrac{1}{2}, 1\right)
$$

Kiểm tra: $\mathbf{u}_1^\top\mathbf{u}_2 = \frac{1}{2} - \frac{1}{2} + 0 = 0$.
````

## Đường thẳng khớp ba điểm {#duong-thang-tot-nhat van-dung}

Tìm đường thẳng $\hat{y} = wx + b$ khớp nhất (bình phương tối thiểu) với ba điểm $(0, 1)$, $(1, 3)$, $(2, 4)$. Tính cả ba phần dư $y - \hat{y}$.

```answer
$w$ = 3/2
$b$ = 7/6
Phần dư = (-1/6; 1/3; -1/6)
```

```hint
$w = \dfrac{\sum (x_i - \bar{x})(y_i - \bar{y})}{\sum (x_i - \bar{x})^2}$ và $b = \bar{y} - w\bar{x}$.
```

````solution
$\bar{x} = 1$, $\bar{y} = \frac{8}{3}$. Tử số: $(-1)(1 - \frac{8}{3}) + 0 + (1)(4 - \frac{8}{3}) = \frac{5}{3} + \frac{4}{3} = 3$. Mẫu số: $1 + 0 + 1 = 2$. Vậy $w = 1{,}5$ và $b = \frac{8}{3} - \frac{3}{2} = \frac{7}{6}$.

Phần dư $\left(-\frac{1}{6}, \frac{1}{3}, -\frac{1}{6}\right)$ cộng lại bằng 0, và nhân với $x$ rồi cộng cũng bằng 0. Đó là hai điều kiện vuông góc với cột toàn số 1 và cột $x$.
````

## Ma trận chiếu {#ma-tran-chieu van-dung}

Viết ma trận $\mathbf{P}$ chiếu mọi vector trong mặt phẳng lên hướng $\mathbf{a} = (1, 2)$. Tính $\mathbf{P}^2$.

```answer
$\mathbf{P}$ = [0.2, 0.4; 0.4, 0.8]
$\mathbf{P}^2$ = [0.2, 0.4; 0.4, 0.8]
```

```hint
$\mathbf{P} = \dfrac{\mathbf{a}\mathbf{a}^\top}{\mathbf{a}^\top\mathbf{a}}$.
```

````solution
$$
\mathbf{P} = \frac{1}{5}\begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix}
$$

Chiếu lần nữa thì không thay đổi gì, vì điểm đã nằm trên đường thẳng rồi. Vậy $\mathbf{P}^2 = \mathbf{P}$.
````

## Phép quay giữ độ dài {#quay-giu-do-dai co-ban}

$\mathbf{Q} = \frac{1}{\sqrt{2}}\begin{bmatrix} 1 & -1 \\ 1 & 1 \end{bmatrix}$ là phép quay 45 độ. Tính độ dài của $\mathbf{Q}\mathbf{x}$ với $\mathbf{x} = (3, 4)$ mà không cần nhân ma trận.

```answer
$\lVert \mathbf{Q}\mathbf{x} \rVert$ = 5
```

````solution
Hai cột của $\mathbf{Q}$ vuông góc và dài 1, nên $\mathbf{Q}^\top\mathbf{Q} = \mathbf{I}$ và

$$
\lVert \mathbf{Q}\mathbf{x} \rVert^2 = \mathbf{x}^\top\mathbf{Q}^\top\mathbf{Q}\mathbf{x} = \lVert \mathbf{x} \rVert^2 = 25
$$

Khởi tạo trọng số bằng ma trận trực giao giúp tín hiệu qua nhiều lớp mà không phình ra hay teo lại, cũng nhờ tính chất này.
````

## Tài liệu nào gần câu hỏi nhất? {#tim-tai-lieu van-dung}

Câu hỏi có embedding $\mathbf{q} = (2, 1, 0)$. Ba tài liệu: $\mathbf{d}_1 = (4, 2, 0)$, $\mathbf{d}_2 = (1, 1, 1)$, $\mathbf{d}_3 = (0, 0, 3)$. Tính cosine với từng tài liệu.

```answer
$\cos(\mathbf{q}, \mathbf{d}_1)$ = 1
$\cos(\mathbf{q}, \mathbf{d}_2)$ = 0.775
$\cos(\mathbf{q}, \mathbf{d}_3)$ = 0
```

````solution
$\mathbf{d}_1 = 2\mathbf{q}$ nên cùng hướng, cosine bằng 1 dù độ dài khác nhau. Với $\mathbf{d}_2$: $\frac{3}{\sqrt{5}\sqrt{3}} \approx 0{,}775$. $\mathbf{d}_3$ vuông góc với $\mathbf{q}$ nên bằng 0.
````

## Mô hình có bao nhiêu bậc tự do? {#vet-cua-ma-tran-chieu nang-cao}

Hồi quy tuyến tính với $\mathbf{X}$: $(100 \times 5)$, các cột độc lập, cho dự đoán $\hat{\mathbf{y}} = \mathbf{H}\mathbf{y}$ với $\mathbf{H} = \mathbf{X}(\mathbf{X}^\top\mathbf{X})^{-1}\mathbf{X}^\top$. Tính $\operatorname{tr}(\mathbf{H})$.

```answer
$\operatorname{tr}(\mathbf{H})$ = 5
```

```hint
Dùng $\operatorname{tr}(\mathbf{A}\mathbf{B}) = \operatorname{tr}(\mathbf{B}\mathbf{A})$ để đưa $\mathbf{X}^\top$ ở cuối lên đầu.
```

````solution
$$
\operatorname{tr}\left(\mathbf{X}(\mathbf{X}^\top\mathbf{X})^{-1}\mathbf{X}^\top\right) = \operatorname{tr}\left((\mathbf{X}^\top\mathbf{X})^{-1}\mathbf{X}^\top\mathbf{X}\right) = \operatorname{tr}(\mathbf{I}_5) = 5
$$

Vết của ma trận chiếu bằng số chiều của không gian được chiếu lên, ở đây là số tham số. Vì vậy người ta gọi nó là số bậc tự do của mô hình.
````

## Vì sao phần dư phải vuông góc? {#phan-du-vuong-goc nang-cao}

Chứng minh: nếu $\mathbf{e} = \mathbf{b} - \mathbf{A}\hat{\mathbf{x}}$ vuông góc với mọi cột của $\mathbf{A}$ thì $\hat{\mathbf{x}}$ làm $\lVert \mathbf{b} - \mathbf{A}\mathbf{x} \rVert$ nhỏ nhất.

```hint
Với một $\mathbf{x}$ bất kỳ, viết $\mathbf{b} - \mathbf{A}\mathbf{x} = \mathbf{e} + \mathbf{A}(\hat{\mathbf{x}} - \mathbf{x})$ rồi dùng Pythagore.
```

````solution
Đặt $\mathbf{h} = \mathbf{A}(\hat{\mathbf{x}} - \mathbf{x})$. Vector này là tổ hợp các cột của $\mathbf{A}$, nên $\mathbf{e}^\top\mathbf{h} = 0$. Theo Pythagore:

$$
\lVert \mathbf{b} - \mathbf{A}\mathbf{x} \rVert^2 = \lVert \mathbf{e} + \mathbf{h} \rVert^2 = \lVert \mathbf{e} \rVert^2 + \lVert \mathbf{h} \rVert^2 \ge \lVert \mathbf{e} \rVert^2
$$

Không $\mathbf{x}$ nào cho sai số nhỏ hơn $\hat{\mathbf{x}}$. Viết điều kiện vuông góc thành công thức là $\mathbf{A}^\top(\mathbf{b} - \mathbf{A}\hat{\mathbf{x}}) = \mathbf{0}$, tức phương trình chuẩn $\mathbf{A}^\top\mathbf{A}\hat{\mathbf{x}} = \mathbf{A}^\top\mathbf{b}$.
````
