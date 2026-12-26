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

## Khoảng cách tới một mặt phẳng {#khoang-cach-toi-mat-phang van-dung}

Mặt phẳng $2x - y + 2z - 3 = 0$ và điểm $\mathbf{z} = (1, -2, 4)$. Tính khoảng cách từ điểm tới mặt phẳng, rồi tìm chân đường vuông góc.

```answer
Khoảng cách = 3
Chân đường vuông góc = (-1; -1; 2)
```

```hint
Pháp tuyến là $\mathbf{w} = (2, -1, 2)$. Từ $\mathbf{z}$, đi ngược theo $\mathbf{w}$ một đoạn $c = \dfrac{\mathbf{w}^\top\mathbf{z} + b}{\lVert \mathbf{w} \rVert^2}$.
```

````solution
$\mathbf{w}^\top\mathbf{z} + b = 2 + 2 + 8 - 3 = 9$ và $\lVert \mathbf{w} \rVert = \sqrt{4 + 1 + 4} = 3$, nên khoảng cách bằng $9/3 = 3$.

Hệ số $c = 9/9 = 1$. Chân đường vuông góc là $(1, -2, 4) - (2, -1, 2) = (-1, -1, 2)$. Thay lại để kiểm tra: $-2 + 1 + 4 - 3 = 0$, điểm này nằm trên mặt phẳng.

Giá trị 9 mang dấu dương, nên $\mathbf{z}$ ở phía mà $\mathbf{w}$ chỉ tới. Bộ phân loại tuyến tính sẽ xếp nó vào lớp dương.
````

## Mặt phẳng qua ba điểm {#mat-phang-qua-ba-diem van-dung}

Cho $\mathbf{p} = (1, 0, 0)$, $\mathbf{q} = (0, 2, 0)$, $\mathbf{r} = (0, 0, 3)$. Tính tích có hướng của hai cạnh $\mathbf{q} - \mathbf{p}$ và $\mathbf{r} - \mathbf{p}$ theo đúng thứ tự đó, rồi tính diện tích tam giác.

```answer
$(\mathbf{q} - \mathbf{p}) \times (\mathbf{r} - \mathbf{p})$ = (6; 3; 2)
Diện tích tam giác = 3.5
```

````solution
Hai cạnh là $(-1, 2, 0)$ và $(-1, 0, 3)$. Tích có hướng:

- Dòng một: $2 \cdot 3 - 0 \cdot 0 = 6$.
- Dòng hai: $0 \cdot (-1) - (-1) \cdot 3 = 3$.
- Dòng ba: $(-1) \cdot 0 - 2 \cdot (-1) = 2$.

Độ dài là $\sqrt{36 + 9 + 4} = 7$, tức diện tích hình bình hành. Tam giác bằng một nửa: $3{,}5$.

Vector $(6, 3, 2)$ cũng là pháp tuyến của mặt phẳng qua ba điểm. Thay $\mathbf{p}$ vào thì được phương trình $6x + 3y + 2z = 6$, và hai điểm còn lại cũng thỏa.
````

## Lớn nhất mà không cần đạo hàm {#cauchy-schwarz van-dung}

Trong các điểm thỏa $x^2 + y^2 + z^2 = 4$, tìm giá trị lớn nhất của $x + 2y + 2z$ và điểm đạt được nó.

```answer
Giá trị lớn nhất = 6
Tại điểm = (2/3; 4/3; 4/3)
```

```hint
Coi biểu thức là tích vô hướng của $(1, 2, 2)$ với $(x, y, z)$ rồi dùng Cauchy–Schwarz.
```

````solution
$(1, 2, 2)$ dài $\sqrt{1 + 4 + 4} = 3$, còn $(x, y, z)$ luôn dài 2. Theo Cauchy–Schwarz, tích vô hướng không vượt quá $3 \cdot 2 = 6$.

Dấu bằng xảy ra khi hai vector cùng hướng. Kéo $(1, 2, 2)$ về độ dài 2 bằng cách nhân với $\frac{2}{3}$, được $\left(\frac{2}{3}, \frac{4}{3}, \frac{4}{3}\right)$.

Dùng nhân tử Lagrange cũng ra đúng kết quả này, chỉ dài hơn.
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

## Chuỗi Fourier của sóng răng cưa {#fourier-rang-cua nang-cao}

Sóng răng cưa có $f(t) = t$ trên khoảng từ $-\pi$ tới $\pi$ rồi lặp lại. Tính hệ số $b_1$, $b_2$, $b_3$ của $\sin t$, $\sin 2t$, $\sin 3t$. Riêng sóng $\sin t$ giữ bao nhiêu phần trăm năng lượng của $f$?

```answer
$b_1$ = 2
$b_2$ = -1
$b_3$ = 2/3
Phần năng lượng của $\sin t$ = 60.8%
```

```hint
$b_k = \frac{1}{\pi}\int_{-\pi}^{\pi} t\,\sin kt\,dt$. Tích phân từng phần với $u = t$. Năng lượng của $f$ là $\int_{-\pi}^{\pi} t^2\,dt$, còn của $b_1 \sin t$ là $b_1^2\,\pi$.
```

````solution
Tích phân từng phần:

$$
\int_{-\pi}^{\pi} t\,\sin kt\,dt = \left[-\frac{t\cos kt}{k}\right]_{-\pi}^{\pi} + \frac{1}{k}\int_{-\pi}^{\pi} \cos kt\,dt = -\frac{2\pi\cos k\pi}{k} + 0
$$

Chia cho $\pi$ được $b_k = -\dfrac{2\cos k\pi}{k}$. Vì $\cos k\pi$ lần lượt là $-1, 1, -1$, ta có $b_1 = 2$, $b_2 = -1$, $b_3 = \frac{2}{3}$.

Năng lượng của $f$ là $\frac{2\pi^3}{3}$, của sóng đầu tiên là $4\pi$. Tỉ số bằng

$$
\frac{4\pi}{2\pi^3/3} = \frac{6}{\pi^2} \approx 0{,}608
$$

Cộng năng lượng của mọi sóng thì phải ra đủ 100%, tức là $\sum_{k} \frac{4}{k^2} = \frac{2\pi^2}{3}$. Chia cho 4, ta được một kết quả nổi tiếng: $1 + \frac{1}{4} + \frac{1}{9} + \cdots = \frac{\pi^2}{6}$.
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
