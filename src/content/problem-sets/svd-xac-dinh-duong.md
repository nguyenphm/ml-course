---
title: Ma trận xác định dương và SVD
description: Dạng toàn phương, phân tích SVD bằng tay, nén ảnh, số điều kiện. Phần toán đứng sau PCA, LoRA và hệ gợi ý.
lesson: ma-tran-doi-xung-va-svd
---

## Tính dạng toàn phương {#dang-toan-phuong co-ban}

Cho $\mathbf{A} = \begin{bmatrix} 2 & 1 \\ 1 & 3 \end{bmatrix}$. Viết $\mathbf{x}^\top\mathbf{A}\mathbf{x}$ theo $x$, $y$ với $\mathbf{x} = (x, y)$, rồi tính tại $(1, -2)$.

```answer
$\mathbf{x}^\top\mathbf{A}\mathbf{x}$ = 2x^2 + 2xy + 3y^2
Tại $(1, -2)$ = 10
```

````solution
Các phần tử trên đường chéo đi với bình phương, hai phần tử ngoài đường chéo cộng lại thành hệ số của $xy$: $2x^2 + (1 + 1)xy + 3y^2$. Thay số: $2 - 4 + 12 = 10$.
````

## Từ đa thức về ma trận {#tu-da-thuc co-ban}

Tìm ma trận đối xứng $\mathbf{A}$ sao cho $\mathbf{x}^\top\mathbf{A}\mathbf{x} = 3x^2 + 4xy + 5y^2$.

```answer
$\mathbf{A}$ = [3, 2; 2, 5]
```

````solution
Hệ số của $xy$ chia đôi cho hai ô ngoài đường chéo: $\begin{bmatrix} 3 & 2 \\ 2 & 5 \end{bmatrix}$.
````

## Ma trận nào xác định dương? {#kiem-tra-xac-dinh-duong co-ban}

Xét $\mathbf{A} = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$ và $\mathbf{B} = \begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$. Tính trị riêng rồi kết luận.

```answer
Trị riêng của $\mathbf{A}$ = {1; 3}
Trị riêng của $\mathbf{B}$ = {-1; 3}
Xác định dương = chọn: *Chỉ $\mathbf{A}$ | Chỉ $\mathbf{B}$ | Cả hai
```

````solution
Ma trận $\begin{bmatrix} a & b \\ b & a \end{bmatrix}$ có trị riêng $a + b$ và $a - b$. $\mathbf{A}$: 3 và 1, đều dương. $\mathbf{B}$: 3 và $-1$, có số âm nên không xác định dương, dù mọi phần tử của nó đều dương.

Thử $\mathbf{x} = (1, -1)$: $\mathbf{x}^\top\mathbf{B}\mathbf{x} = 1 - 4 + 1 = -2 < 0$.
````

## Khoảng của k {#k-de-xac-dinh-duong van-dung}

Với những $k$ nào thì $\begin{bmatrix} 1 & k \\ k & 4 \end{bmatrix}$ xác định dương? Trả lời bằng hai đầu của khoảng mở.

```answer
Đầu trái = -2
Đầu phải = 2
```

```hint
Ma trận $2 \times 2$ đối xứng xác định dương khi phần tử góc trên trái dương và định thức dương.
```

````solution
Góc trên trái là $1 > 0$. Định thức $4 - k^2 > 0$ khi $-2 < k < 2$.

Nếu đây là ma trận hiệp phương sai của hai biến có phương sai 1 và 4, điều kiện này nói rằng hệ số tương quan $k / (1 \cdot 2)$ phải nằm trong $(-1, 1)$.
````

## SVD bằng tay {#svd-bang-tay van-dung}

Tìm các giá trị suy biến của $\mathbf{A} = \begin{bmatrix} 2 & 2 \\ -1 & 1 \end{bmatrix}$.

```answer
Giá trị suy biến = {2.828; 1.414}
```

```hint
Chúng là căn bậc hai của trị riêng của $\mathbf{A}^\top\mathbf{A}$.
```

````solution
$$
\mathbf{A}^\top\mathbf{A} = \begin{bmatrix} 5 & 3 \\ 3 & 5 \end{bmatrix}
$$

Trị riêng là $5 + 3 = 8$ và $5 - 3 = 2$. Vậy $\sigma_1 = \sqrt{8} \approx 2{,}828$ và $\sigma_2 = \sqrt{2} \approx 1{,}414$.

Kiểm tra: tích hai số là $\sqrt{16} = 4$, bằng $\lvert \det \mathbf{A} \rvert = 2 + 2 = 4$.
````

## Giữ hai lớp đầu {#giu-bao-nhieu van-dung}

Một ma trận có các giá trị suy biến $10, 5, 1, 0{,}5$. Chỉ giữ hai lớp đầu. Bao nhiêu phần trăm "năng lượng" (tổng bình phương) được giữ lại? Sai số Frobenius $\lVert \mathbf{A} - \mathbf{A}_2 \rVert_F$ bằng bao nhiêu?

```answer
Năng lượng giữ lại = 99.01%
Sai số Frobenius = 1.118
```

````solution
$$
\frac{10^2 + 5^2}{10^2 + 5^2 + 1^2 + 0{,}5^2} = \frac{125}{126{,}25} \approx 99{,}01\%
$$

Sai số là căn của phần bị bỏ: $\sqrt{1 + 0{,}25} \approx 1{,}118$.
````

## Nén ảnh bằng SVD {#nen-anh van-dung}

Ảnh xám $1000 \times 800$, giữ 50 lớp. Phải lưu bao nhiêu số? Nhỏ hơn ảnh gốc bao nhiêu lần?

```answer
Số phải lưu = 90050
Tỉ số nén = 8.88
```

````solution
Mỗi lớp cần một vector dài 1000, một vector dài 800 và một giá trị suy biến: $50 \cdot (1000 + 800 + 1) = 90.050$. Ảnh gốc có $800.000$ số, gấp khoảng 8,9 lần.
````

## Bao nhiêu thành phần là đủ? {#phuong-sai-pca van-dung}

Ma trận hiệp phương sai có trị riêng $6$, $3$ và $1$. Thành phần chính thứ nhất giải thích bao nhiêu phần trăm phương sai? Hai thành phần đầu thì sao?

```answer
Thành phần thứ nhất = 60%
Hai thành phần đầu = 90%
```

````solution
Tổng phương sai là $6 + 3 + 1 = 10$. Tỉ lệ là $\frac{6}{10}$ và $\frac{9}{10}$.
````

## Số điều kiện bị bình phương {#so-dieu-kien van-dung}

$\mathbf{X}$ có giá trị suy biến lớn nhất là 100, nhỏ nhất là $0{,}01$. Tính số điều kiện của $\mathbf{X}$ và của $\mathbf{X}^\top\mathbf{X}$.

```answer
$\kappa(\mathbf{X})$ = 10^4
$\kappa(\mathbf{X}^\top\mathbf{X})$ = 10^8
```

````solution
$\kappa(\mathbf{X}) = 100 / 0{,}01 = 10^4$. Trị riêng của $\mathbf{X}^\top\mathbf{X}$ là bình phương giá trị suy biến, nên số điều kiện thành $10^8$.

`float32` chỉ có khoảng 7 chữ số đáng tin. Lập $\mathbf{X}^\top\mathbf{X}$ trước khi giải là tự vứt đi một nửa số chữ số đó. `np.linalg.lstsq` dùng SVD trực tiếp trên $\mathbf{X}$ để tránh chuyện này.
````

## Phân tích Cholesky {#cholesky van-dung}

Tìm ma trận tam giác dưới $\mathbf{L}$ có đường chéo dương sao cho $\mathbf{L}\mathbf{L}^\top = \begin{bmatrix} 4 & 2 \\ 2 & 5 \end{bmatrix}$.

```answer
$\mathbf{L}$ = [2, 0; 1, 2]
```

````solution
Đặt $\mathbf{L} = \begin{bmatrix} a & 0 \\ b & c \end{bmatrix}$. Khi đó $a^2 = 4$, $ab = 2$, $b^2 + c^2 = 5$. Suy ra $a = 2$, $b = 1$, $c = 2$.

Muốn sinh dữ liệu ngẫu nhiên có hiệp phương sai này, lấy $\mathbf{z}$ gồm các số chuẩn tắc độc lập rồi tính $\mathbf{L}\mathbf{z}$.
````

## AᵀA luôn nửa xác định dương {#ata-nua-xac-dinh nang-cao}

Chứng minh $\mathbf{A}^\top\mathbf{A}$ đối xứng và nửa xác định dương với mọi ma trận $\mathbf{A}$. Khi nào thì nó xác định dương thật sự?

````solution
Đối xứng: $(\mathbf{A}^\top\mathbf{A})^\top = \mathbf{A}^\top\mathbf{A}$.

Với mọi $\mathbf{x}$: $\mathbf{x}^\top\mathbf{A}^\top\mathbf{A}\mathbf{x} = \lVert \mathbf{A}\mathbf{x} \rVert^2 \ge 0$.

Dấu bằng xảy ra khi $\mathbf{A}\mathbf{x} = \mathbf{0}$. Nếu các cột của $\mathbf{A}$ độc lập tuyến tính thì điều đó chỉ xảy ra với $\mathbf{x} = \mathbf{0}$, nên $\mathbf{A}^\top\mathbf{A}$ xác định dương. Mọi ma trận hiệp phương sai đều có dạng này.
````
