---
title: Hàm lồi và tối ưu có ràng buộc
description: Nhận ra hàm lồi, dùng ma trận Hessian, giải bài toán có điều kiện bằng nhân tử Lagrange.
lesson: ham-loi-va-lagrange
---

## Nhìn hàm, đoán lồi {#loi-hay-khong co-ban}

Hàm nào lồi trên miền đã cho?

- $f_1(x) = \lvert x \rvert$ trên $\mathbb{R}$
- $f_2(x) = x^3$ trên $\mathbb{R}$
- $f_3(x) = -\log x$ với $x > 0$
- $f_4(x) = \sqrt{x}$ với $x > 0$

```answer
$f_1$ = chọn: *Lồi | Không lồi
$f_2$ = chọn: Lồi | *Không lồi
$f_3$ = chọn: *Lồi | Không lồi
$f_4$ = chọn: Lồi | *Không lồi
```

```hint
Nếu đạo hàm bậc hai tồn tại, hàm lồi khi $f''(x) \ge 0$ trên cả miền.
```

````solution
$f_1$: dây cung nối hai điểm bất kỳ luôn nằm trên đồ thị, dù có góc nhọn tại 0. $f_2'' = 6x$ âm khi $x < 0$. $f_3'' = \frac{1}{x^2} > 0$, đây là lý do cross-entropy lồi theo xác suất. $f_4'' = -\frac{1}{4}x^{-3/2} < 0$, hàm này cong xuống (lõm).
````

## Xét dấu bằng Hessian {#hessian-hai-bien co-ban}

Lập Hessian của $f(x, y) = 2x^2 + 2xy + 3y^2$ và $g(x, y) = x^2 + 3xy + y^2$. Hàm nào lồi?

```answer
$\mathbf{H}_f$ = [4, 2; 2, 6]
$\mathbf{H}_g$ = [2, 3; 3, 2]
Hàm lồi = chọn: *Chỉ $f$ | Chỉ $g$ | Cả hai
```

````solution
Hessian của $f$: góc trên trái $4 > 0$, định thức $24 - 4 = 20 > 0$, xác định dương nên $f$ lồi.

Hessian của $g$: định thức $4 - 9 = -5 < 0$, có một trị riêng âm ($2 - 3 = -1$), nên $g$ không lồi. Đi theo hướng $(1, -1)$: $g = 1 - 3 + 1 = -1 < 0$, xuống mãi không có đáy.
````

## Gradient bằng 0 chưa chắc là đáy {#yen-ngua co-ban}

Xét $f(x, y) = x^2 - y^2$ tại $(0, 0)$. Gradient tại đó bằng bao nhiêu, và đó là điểm gì?

```answer
$\nabla f(0, 0)$ = (0; 0)
Loại điểm = chọn: Cực tiểu | Cực đại | *Điểm yên ngựa
```

````solution
$\nabla f = (2x, -2y) = (0, 0)$. Theo trục $x$ thì đi lên, theo trục $y$ thì đi xuống, nên đây là điểm yên ngựa. Loss của mạng nơ-ron có rất nhiều điểm như vậy; nhiễu của mini-batch giúp thoát ra.
````

## Bất đẳng thức Jensen {#jensen van-dung}

Biến $X$ bằng 0 hoặc 10, mỗi giá trị xác suất $\frac{1}{2}$. Tính $\mathbb{E}[X^2]$ và $(\mathbb{E}[X])^2$. Kết quả nào luôn lớn hơn hoặc bằng với mọi biến ngẫu nhiên?

```answer
$\mathbb{E}[X^2]$ = 50
$(\mathbb{E}[X])^2$ = 25
Luôn lớn hơn hoặc bằng = chọn: *Kỳ vọng của bình phương $\mathbb{E}[X^2]$ | Bình phương của kỳ vọng $(\mathbb{E}[X])^2$
```

````solution
$\mathbb{E}[X^2] = \frac{0 + 100}{2} = 50$, $(\mathbb{E}[X])^2 = 5^2 = 25$. Vì $x^2$ lồi, Jensen nói $\mathbb{E}[f(X)] \ge f(\mathbb{E}[X])$. Hiệu của chúng, 25, chính là phương sai.
````

## Hàng rào 40 mét {#hinh-chu-nhat co-ban}

Có 40 mét hàng rào để quây một hình chữ nhật. Diện tích lớn nhất quây được là bao nhiêu mét vuông?

```answer
Diện tích = 100
```

```hint
Tối đa hóa $xy$ với điều kiện $x + y = 20$.
```

````solution
$\mathcal{L} = xy - \lambda(x + y - 20)$. Đạo hàm theo $x$: $y = \lambda$, theo $y$: $x = \lambda$. Vậy $x = y = 10$ và diện tích là 100. Trong mọi hình chữ nhật cùng chu vi, hình vuông rộng nhất.
````

## Điểm gần gốc nhất {#diem-gan-goc-nhat van-dung}

Tìm điểm trên đường thẳng $x + 2y = 5$ gần gốc tọa độ nhất, bằng cách giải: nhỏ nhất $x^2 + y^2$ với điều kiện $x + 2y = 5$. Giá trị $\lambda$ là bao nhiêu nếu viết $\mathcal{L} = x^2 + y^2 - \lambda(x + 2y - 5)$?

```answer
$(x; y)$ = (1; 2)
$\lambda$ = 2
```

````solution
$2x = \lambda$ và $2y = 2\lambda$, nên $y = 2x$. Thay vào ràng buộc: $x + 4x = 5$, $x = 1$, $y = 2$, $\lambda = 2$.

$\lambda$ cho biết giá của ràng buộc: nới vế phải từ 5 lên 5,1 thì giá trị tối ưu tăng khoảng $2 \cdot 0{,}1 = 0{,}2$. Thật vậy $\frac{5{,}1^2}{5} = 5{,}202$.
````

## Chia ngân sách quảng cáo {#chia-ngan-sach van-dung}

Chi $x$ triệu cho kênh A thì được $3\sqrt{x}$ nghìn khách, chi $y$ triệu cho kênh B được $4\sqrt{y}$ nghìn khách. Tổng ngân sách 100 triệu. Chia thế nào để được nhiều khách nhất, và được bao nhiêu nghìn khách?

```answer
Kênh A = 36
Kênh B = 64
Số khách (nghìn) = 50
```

```hint
Tại điểm tối ưu, một triệu cuối cùng đổ vào kênh nào cũng mang lại số khách như nhau.
```

````solution
Hai đạo hàm bằng nhau: $\dfrac{3}{2\sqrt{x}} = \dfrac{4}{2\sqrt{y}}$, nên $\sqrt{y} = \frac{4}{3}\sqrt{x}$ và $y = \frac{16}{9}x$. Với $x + y = 100$: $\frac{25}{9}x = 100$, $x = 36$, $y = 64$.

Số khách: $3 \cdot 6 + 4 \cdot 8 = 50$. Dồn hết vào B chỉ được 40.
````

## Khi ràng buộc không cản trở {#rang-buoc-bat-dang-thuc van-dung}

Tìm $x$ làm $(x - 3)^2$ nhỏ nhất trong hai trường hợp: ràng buộc $x \le 2$, và ràng buộc $x \le 5$. Với $\mathcal{L} = (x - 3)^2 + \mu(x - c)$, $\mu \ge 0$, tính $\mu$ mỗi trường hợp.

```answer
$x$ khi $x \le 2$ = 2
$\mu$ khi $x \le 2$ = 2
$x$ khi $x \le 5$ = 3
$\mu$ khi $x \le 5$ = 0
```

````solution
Đáy tự nhiên ở $x = 3$. Khi bị chặn ở 2, nghiệm nằm ngay trên biên: $2(x - 3) + \mu = 0$ cho $\mu = 2$.

Khi chặn ở 5, đáy nằm trong vùng cho phép nên ràng buộc không có tác dụng, $\mu = 0$. Quy luật này, hoặc nằm trên biên hoặc $\mu = 0$, là một điều kiện KKT, và nó giải thích vì sao SVM chỉ phụ thuộc vào vài support vector.
````

## Phân phối khó đoán nhất {#phan-phoi-nhieu-entropy-nhat nang-cao}

Tìm $p_1, \dots, p_K$ làm $H = -\sum_i p_i \log p_i$ lớn nhất với điều kiện $\sum_i p_i = 1$. Với $K = 4$, giá trị lớn nhất là bao nhiêu nat?

```answer
$p_i$ khi $K = 4$ = 1/4
$H$ lớn nhất = 1.386
```

```hint
Đạo hàm của $-p \log p$ là $-\log p - 1$, và nó phải bằng cùng một $\lambda$ với mọi $i$.
```

````solution
$\mathcal{L} = -\sum_i p_i \log p_i - \lambda\left(\sum_i p_i - 1\right)$. Đạo hàm theo $p_i$: $-\log p_i - 1 - \lambda = 0$, nên $p_i = e^{-1 - \lambda}$ giống nhau với mọi $i$. Tổng bằng 1 nên $p_i = \frac{1}{K}$.

Entropy là $\log K = \log 4 \approx 1{,}386$ nat, tức đúng 2 bit.
````

## MSE của hồi quy tuyến tính là hàm lồi {#mse-loi nang-cao}

Chứng minh $\mathcal{L}(\mathbf{w}) = \lVert \mathbf{X}\mathbf{w} - \mathbf{y} \rVert^2$ lồi. Điều này bảo đảm gì cho gradient descent?

````solution
Hessian là $2\mathbf{X}^\top\mathbf{X}$. Với mọi $\mathbf{v}$: $\mathbf{v}^\top(2\mathbf{X}^\top\mathbf{X})\mathbf{v} = 2\lVert \mathbf{X}\mathbf{v} \rVert^2 \ge 0$, nên Hessian nửa xác định dương ở khắp nơi và $\mathcal{L}$ lồi.

Hệ quả: mọi cực tiểu địa phương đều là cực tiểu toàn cục. Với learning rate đủ nhỏ, gradient descent luôn về được loss nhỏ nhất, xuất phát từ đâu cũng vậy. Mạng nơ-ron không có bảo đảm này.
````
