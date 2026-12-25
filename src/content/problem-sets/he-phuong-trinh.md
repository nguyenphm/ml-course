---
title: Hệ phương trình, định thức và hạng
description: Khử Gauss, ma trận nghịch đảo, độc lập tuyến tính. Cùng dạng với bài tập đại số tuyến tính năm nhất, kèm tình huống thật trong ML.
lesson: he-phuong-trinh-va-hang
---

## Hai phương trình hai ẩn {#hai-an co-ban}

Giải hệ

$$
\begin{aligned} 3x + 2y &= 16 \\ x - y &= 2 \end{aligned}
$$

```answer
$(x; y)$ = (4; 2)
```

````solution
Từ phương trình sau: $x = y + 2$. Thay vào phương trình đầu: $3(y + 2) + 2y = 16$, tức $5y = 10$, nên $y = 2$ và $x = 4$.
````

## Khử Gauss với ba ẩn {#khu-gauss-ba-an co-ban}

Giải bằng phép khử Gauss:

$$
\begin{aligned} x + y + z &= 6 \\ 2x - y + z &= 3 \\ x + 2y - z &= 2 \end{aligned}
$$

```answer
$(x; y; z)$ = (1; 2; 3)
```

```hint
Trừ đi $2 \times$ hàng một khỏi hàng hai, trừ hàng một khỏi hàng ba. Khi đó $x$ biến mất khỏi hai hàng dưới.
```

````solution
Viết ma trận mở rộng rồi khử cột đầu:

$$
\left[\begin{array}{rrr|r} 1 & 1 & 1 & 6 \\ 2 & -1 & 1 & 3 \\ 1 & 2 & -1 & 2 \end{array}\right] \rightarrow \left[\begin{array}{rrr|r} 1 & 1 & 1 & 6 \\ 0 & -3 & -1 & -9 \\ 0 & 1 & -2 & -4 \end{array}\right]
$$

Cộng $\frac{1}{3}$ hàng hai vào hàng ba: $-\frac{7}{3} z = -7$, nên $z = 3$. Thế ngược lên: $-3y - 3 = -9$ cho $y = 2$, rồi $x = 6 - 2 - 3 = 1$.
````

## Có bao nhiêu nghiệm? {#dem-nghiem co-ban}

Với mỗi hệ dưới đây, hãy cho biết số nghiệm mà không cần giải ra:

- Hệ 1: $x + 2y = 3$ và $2x + 4y = 6$.
- Hệ 2: $x + 2y = 3$ và $2x + 4y = 7$.
- Hệ 3: $x + 2y = 3$ và $2x + 5y = 7$.

```answer
Hệ 1 = chọn: Một nghiệm | *Vô số nghiệm | Vô nghiệm
Hệ 2 = chọn: Một nghiệm | Vô số nghiệm | *Vô nghiệm
Hệ 3 = chọn: *Một nghiệm | Vô số nghiệm | Vô nghiệm
```

````solution
Hệ 1: phương trình sau là hai lần phương trình trước, nên thật ra chỉ có một đường thẳng, mọi điểm trên đó là nghiệm.

Hệ 2: vế trái gấp đôi nhưng vế phải thì không. Hai đường song song, không cắt nhau.

Hệ 3: hai đường có hướng khác nhau nên cắt nhau đúng một điểm.
````

## Chọn k để hệ có vấn đề {#tham-so-k van-dung}

Xét hệ $x + 2y = 3$ và $2x + ky = 7$. Với giá trị $k$ nào thì hệ **không** có nghiệm duy nhất? Khi đó hệ vô nghiệm hay vô số nghiệm?

```answer
$k$ = 4
Khi đó = chọn: *Vô nghiệm | Vô số nghiệm
```

```hint
Hệ có nghiệm duy nhất khi định thức của ma trận hệ số khác 0.
```

````solution
Định thức: $1 \cdot k - 2 \cdot 2 = k - 4$, bằng 0 khi $k = 4$. Khi đó vế trái của phương trình sau gấp đôi phương trình trước, nhưng $7 \ne 2 \cdot 3$, nên vô nghiệm.
````

## Tính định thức {#tinh-dinh-thuc co-ban}

Tính

$$
D_1 = \begin{vmatrix} 2 & 1 \\ 5 & 3 \end{vmatrix}, \qquad D_2 = \begin{vmatrix} 1 & 2 & 0 \\ 3 & 1 & 4 \\ 0 & 2 & 1 \end{vmatrix}
$$

```answer
$D_1$ = 1
$D_2$ = -13
```

```hint
Khai triển $D_2$ theo hàng đầu, vì có sẵn một số 0.
```

````solution
$D_1 = 2 \cdot 3 - 1 \cdot 5 = 1$.

$$
D_2 = 1 \cdot (1 \cdot 1 - 4 \cdot 2) - 2 \cdot (3 \cdot 1 - 4 \cdot 0) + 0 = -7 - 6 = -13
$$

Dấu âm nghĩa là phép biến đổi có lật hướng không gian, còn độ lớn 13 là số lần thể tích được phóng to.
````

## Ma trận nghịch đảo {#nghich-dao-2x2 co-ban}

Tìm $\mathbf{A}^{-1}$ với $\mathbf{A} = \begin{bmatrix} 2 & 1 \\ 5 & 3 \end{bmatrix}$, rồi dùng nó để giải $\mathbf{A}\mathbf{x} = (1, 2)^\top$.

```answer
$\mathbf{A}^{-1}$ = [3, -1; -5, 2]
$\mathbf{x}$ = (1; -1)
```

```hint
Với ma trận $2 \times 2$: đổi chỗ hai số trên đường chéo chính, đổi dấu hai số còn lại, chia cho định thức.
```

````solution
Định thức bằng 1 nên

$$
\mathbf{A}^{-1} = \begin{bmatrix} 3 & -1 \\ -5 & 2 \end{bmatrix}, \qquad \mathbf{x} = \mathbf{A}^{-1} \begin{bmatrix} 1 \\ 2 \end{bmatrix} = \begin{bmatrix} 3 - 2 \\ -5 + 4 \end{bmatrix} = \begin{bmatrix} 1 \\ -1 \end{bmatrix}
$$

Trong code hãy gọi `np.linalg.solve(A, b)` thay vì tính nghịch đảo, vừa nhanh vừa ít sai số hơn.
````

## Tính hạng {#tinh-hang co-ban}

Tính hạng của

$$
\mathbf{A} = \begin{bmatrix} 1 & 2 & 3 \\ 2 & 4 & 6 \\ 1 & 0 & 1 \end{bmatrix}, \qquad \mathbf{B} = \begin{bmatrix} 1 & 2 \\ 3 & 6 \\ 5 & 10 \end{bmatrix}
$$

```answer
$\operatorname{rank}(\mathbf{A})$ = 2
$\operatorname{rank}(\mathbf{B})$ = 1
```

````solution
Hàng hai của $\mathbf{A}$ gấp đôi hàng một, còn hàng ba thì không phải bội của hàng một. Vậy có 2 hàng độc lập.

Cột hai của $\mathbf{B}$ gấp đôi cột một, nên hạng bằng 1. Hạng tính theo hàng hay theo cột đều ra như nhau.
````

## Cột nào là thừa? {#phu-thuoc-tuyen-tinh van-dung}

Ba đặc trưng của một bộ dữ liệu là $\mathbf{u} = (1, 0, 1)$, $\mathbf{v} = (0, 1, 1)$, $\mathbf{w} = (2, 3, 5)$. Tìm $a, b$ để $\mathbf{w} = a\mathbf{u} + b\mathbf{v}$. Ba vector này có độc lập tuyến tính không?

```answer
$a$ = 2
$b$ = 3
Độc lập tuyến tính = chọn: Có | *Không
```

````solution
Thành phần thứ nhất cho $a = 2$, thành phần thứ hai cho $b = 3$. Kiểm tra thành phần thứ ba: $2 + 3 = 5$, đúng.

Vì $\mathbf{w}$ ghép được từ $\mathbf{u}$ và $\mathbf{v}$ nên nó không thêm thông tin gì. Mô hình tuyến tính sẽ có vô số bộ trọng số cho cùng một dự đoán.
````

## Bao nhiêu hướng tự do? {#khong-gian-nghiem van-dung}

Hệ thuần nhất $\mathbf{A}\mathbf{x} = \mathbf{0}$ với $\mathbf{A} = \begin{bmatrix} 1 & 2 & -1 \\ 2 & 4 & -2 \end{bmatrix}$. Không gian nghiệm có số chiều là bao nhiêu? Biết $\mathbf{x} = (1, c, 3)$ là một nghiệm, tìm $c$.

```answer
Số chiều = 2
$c$ = 1
```

```hint
Số chiều của không gian nghiệm bằng số cột trừ hạng.
```

````solution
Hàng hai gấp đôi hàng một nên hạng bằng 1, số chiều là $3 - 1 = 2$. Chỉ còn một ràng buộc $x_1 + 2x_2 - x_3 = 0$, thay số: $1 + 2c - 3 = 0$, nên $c = 1$.
````

## Cái bẫy one-hot {#bay-one-hot van-dung}

Cột "thành phố" có 3 giá trị, được đổi thành 3 cột one-hot. Bạn thêm một cột toàn số 1 cho hệ số tự do. Ma trận đặc trưng có 1.000 hàng và 4 cột. Hạng lớn nhất có thể của nó là bao nhiêu?

```answer
Hạng lớn nhất = 3
```

```hint
Cộng ba cột one-hot lại thì được cột nào?
```

````solution
Mỗi hàng thuộc đúng một thành phố, nên ba cột one-hot cộng lại đúng bằng cột toàn số 1. Một cột bị thừa, hạng nhiều nhất là 3.

Hậu quả: $\mathbf{X}^\top\mathbf{X}$ không có nghịch đảo. Cách xử lý: bỏ một cột one-hot (`drop="first"`), hoặc thêm regularization.
````

## Phân tích LU {#phan-tich-lu van-dung}

Viết $\mathbf{A} = \begin{bmatrix} 2 & 1 \\ 6 & 8 \end{bmatrix}$ thành $\mathbf{L}\mathbf{U}$, với $\mathbf{L}$ tam giác dưới có đường chéo toàn số 1 và $\mathbf{U}$ tam giác trên.

```answer
$\mathbf{L}$ = [1, 0; 3, 1]
$\mathbf{U}$ = [2, 1; 0, 5]
```

````solution
Để khử số 6, trừ 3 lần hàng một khỏi hàng hai, được $\mathbf{U} = \begin{bmatrix} 2 & 1 \\ 0 & 5 \end{bmatrix}$. Số 3 vừa dùng chính là phần tử dưới đường chéo của $\mathbf{L}$.

Khi phải giải $\mathbf{A}\mathbf{x} = \mathbf{b}$ với nhiều $\mathbf{b}$ khác nhau, chỉ cần phân tích một lần rồi thế xuôi, thế ngược cho từng $\mathbf{b}$.
````

## Sai một li đi một dặm {#he-nhay-cam nang-cao}

Cho $\mathbf{A} = \begin{bmatrix} 1 & 1 \\ 1 & 1{,}0001 \end{bmatrix}$. Giải $\mathbf{A}\mathbf{x} = \mathbf{b}$ với $\mathbf{b}_1 = (2; 2)$, rồi với $\mathbf{b}_2 = (2; 2{,}0001)$.

```answer
Nghiệm với $\mathbf{b}_1$ = (2; 0)
Nghiệm với $\mathbf{b}_2$ = (1; 1)
```

````solution
Trừ hai phương trình: $0{,}0001\, x_2$ bằng $0$ ở trường hợp đầu và $0{,}0001$ ở trường hợp sau. Vậy $x_2 = 0$ rồi $x_2 = 1$.

Vế phải chỉ đổi 0,005% mà nghiệm đổi hoàn toàn. Hai cột của $\mathbf{A}$ gần như trùng nhau, giống hai đặc trưng "diện tích theo mét vuông" và "diện tích theo mét vuông làm tròn". Hệ như vậy gọi là **ill-conditioned**, và đó là lý do trọng số hồi quy nhảy lung tung khi đặc trưng quá giống nhau.
````

## Chứng minh hạng của AᵀA {#hang-cua-ata nang-cao}

Chứng minh $\mathbf{A}^\top\mathbf{A}\mathbf{x} = \mathbf{0}$ khi và chỉ khi $\mathbf{A}\mathbf{x} = \mathbf{0}$. Từ đó suy ra $\operatorname{rank}(\mathbf{A}^\top\mathbf{A}) = \operatorname{rank}(\mathbf{A})$.

```hint
Nhân bên trái với $\mathbf{x}^\top$ để làm xuất hiện độ dài của $\mathbf{A}\mathbf{x}$.
```

````solution
Chiều dễ: $\mathbf{A}\mathbf{x} = \mathbf{0}$ thì nhân $\mathbf{A}^\top$ vào vẫn bằng $\mathbf{0}$.

Chiều còn lại: giả sử $\mathbf{A}^\top\mathbf{A}\mathbf{x} = \mathbf{0}$. Khi đó

$$
0 = \mathbf{x}^\top\mathbf{A}^\top\mathbf{A}\mathbf{x} = (\mathbf{A}\mathbf{x})^\top(\mathbf{A}\mathbf{x}) = \lVert \mathbf{A}\mathbf{x} \rVert^2
$$

Vector có độ dài 0 là vector $\mathbf{0}$, nên $\mathbf{A}\mathbf{x} = \mathbf{0}$.

Hai ma trận có cùng không gian nghiệm và cùng số cột $d$, mà hạng bằng $d$ trừ số chiều không gian nghiệm, nên hạng bằng nhau. Hệ quả: hồi quy tuyến tính có nghiệm duy nhất khi và chỉ khi các cột đặc trưng độc lập tuyến tính.
````
