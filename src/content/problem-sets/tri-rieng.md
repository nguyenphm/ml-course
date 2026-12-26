---
title: Biến đổi tuyến tính, trị riêng và vector riêng
description: Từ hình ảnh "ma trận làm gì với không gian" tới chéo hóa, xích Markov và vì sao RNN bị nổ gradient.
lesson: bien-doi-tuyen-tinh-va-eigenvector
---

## Đọc ma trận từ ảnh của hai trục {#ma-tran-tu-anh co-ban}

Một phép biến đổi tuyến tính đưa $(1, 0)$ tới $(2, 1)$ và $(0, 1)$ tới $(-1, 3)$. Viết ma trận $\mathbf{A}$ của nó, rồi tìm ảnh của $(3, 2)$.

```answer
$\mathbf{A}$ = [2, -1; 1, 3]
Ảnh của $(3, 2)$ = (4; 9)
```

```hint
Các cột của ma trận chính là ảnh của các vector đơn vị.
```

````solution
Xếp hai ảnh thành hai cột: $\mathbf{A} = \begin{bmatrix} 2 & -1 \\ 1 & 3 \end{bmatrix}$.

$(3, 2) = 3 \cdot (1, 0) + 2 \cdot (0, 1)$ nên ảnh là $3 \cdot (2, 1) + 2 \cdot (-1, 3) = (4, 9)$.
````

## Quay 90 độ {#quay-90-do co-ban}

Quay vector $(2, 1)$ ngược chiều kim đồng hồ 90 độ quanh gốc tọa độ. Kết quả là vector nào?

```answer
Kết quả = (-1; 2)
```

````solution
Quay 90 độ đưa $(1, 0)$ tới $(0, 1)$ và $(0, 1)$ tới $(-1, 0)$, nên ma trận là $\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$. Nhân với $(2, 1)$ được $(-1, 2)$. Tích vô hướng với vector cũ: $-2 + 2 = 0$, đúng là vuông góc.
````

## Tìm trị riêng và vector riêng {#tim-tri-rieng co-ban}

Cho $\mathbf{A} = \begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$. Tìm hai trị riêng. Với mỗi trị riêng, viết vector riêng có thành phần đầu bằng 1.

```answer
Trị riêng = {2; 5}
Vector riêng của trị riêng lớn = (1; 1)
Vector riêng của trị riêng nhỏ = (1; -2)
```

```hint
Giải $\det(\mathbf{A} - \lambda\mathbf{I}) = 0$. Với ma trận $2 \times 2$, đó là $\lambda^2 - \operatorname{tr}(\mathbf{A})\lambda + \det(\mathbf{A}) = 0$.
```

````solution
$\operatorname{tr} = 7$, $\det = 12 - 2 = 10$, nên $\lambda^2 - 7\lambda + 10 = (\lambda - 2)(\lambda - 5) = 0$.

Với $\lambda = 5$: $(4 - 5)v_1 + v_2 = 0$ cho $v_2 = v_1$. Với $\lambda = 2$: $2v_1 + v_2 = 0$ cho $v_2 = -2v_1$.

Thử lại: $\mathbf{A}(1, 1)^\top = (5, 5)^\top = 5 \cdot (1, 1)^\top$.
````

## Kiểm tra nhanh bằng vết và định thức {#vet-va-dinh-thuc co-ban}

Ma trận $3 \times 3$ có trị riêng $2$, $3$ và $5$. Tính vết và định thức. Trị riêng của $\mathbf{A}^{-1}$ lớn nhất bằng bao nhiêu?

```answer
$\operatorname{tr}(\mathbf{A})$ = 10
$\det(\mathbf{A})$ = 30
Trị riêng lớn nhất của $\mathbf{A}^{-1}$ = 1/2
```

````solution
Vết bằng tổng trị riêng, định thức bằng tích trị riêng. Nghịch đảo làm ngược lại phép co giãn, nên trị riêng của nó là $\frac{1}{2}, \frac{1}{3}, \frac{1}{5}$.
````

## Diện tích phóng to bao nhiêu lần? {#dien-tich-phong-to co-ban}

Áp $\mathbf{A} = \begin{bmatrix} 3 & 1 \\ 1 & 2 \end{bmatrix}$ lên một hình tròn diện tích 4. Hình mới có diện tích bao nhiêu?

```answer
Diện tích = 20
```

````solution
Mọi diện tích đều nhân với $\lvert \det(\mathbf{A}) \rvert = 6 - 1 = 5$. Hình tròn thành elip diện tích $4 \cdot 5 = 20$.
````

## Đổi sang hệ trục khác {#doi-co-so van-dung}

Lấy hai trục mới $\mathbf{p}_1 = (1, 1)$ và $\mathbf{p}_2 = (1, -1)$. Vector $\mathbf{x} = (5, 1)$ có tọa độ bao nhiêu trong hệ trục mới? Phép biến đổi $\mathbf{A} = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$ trở thành ma trận nào khi viết theo hệ trục mới?

```answer
Tọa độ mới = (3; 2)
$\mathbf{P}^{-1}\mathbf{A}\mathbf{P}$ = [3, 0; 0, 1]
```

```hint
Ghép $\mathbf{p}_1$, $\mathbf{p}_2$ thành hai cột của $\mathbf{P}$. Tọa độ mới $\mathbf{c}$ thỏa $\mathbf{P}\mathbf{c} = \mathbf{x}$.
```

````solution
Cần $c_1(1, 1) + c_2(1, -1) = (5, 1)$, tức $c_1 + c_2 = 5$ và $c_1 - c_2 = 1$, nên $\mathbf{c} = (3; 2)$.

$\mathbf{A}\mathbf{p}_1 = (3, 3) = 3\mathbf{p}_1$ và $\mathbf{A}\mathbf{p}_2 = (1, -1) = \mathbf{p}_2$. Trong hệ trục mới, $\mathbf{A}$ chỉ kéo trục đầu dài gấp 3 và giữ nguyên trục sau, nên ma trận là đường chéo với 3 và 1.

Hai trục mới chính là hai vector riêng. Chéo hóa nghĩa là chọn đúng hệ trục để phép biến đổi trông đơn giản nhất.
````

## Lũy thừa ma trận bằng chéo hóa {#luy-thua-ma-tran van-dung}

Cho $\mathbf{A} = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$. Tính $\mathbf{A}^5$ mà không nhân 5 lần.

```answer
$\mathbf{A}^5$ = [122, 121; 121, 122]
```

```hint
Trị riêng là 3 với hướng $(1, 1)$ và 1 với hướng $(1, -1)$.
```

````solution
Viết $\mathbf{A} = \mathbf{Q}\boldsymbol{\Lambda}\mathbf{Q}^\top$ với $\mathbf{Q} = \frac{1}{\sqrt{2}}\begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}$. Khi nhân nhiều lần, $\mathbf{Q}^\top\mathbf{Q} = \mathbf{I}$ ở giữa triệt tiêu hết:

$$
\mathbf{A}^5 = \mathbf{Q}\begin{bmatrix} 3^5 & 0 \\ 0 & 1^5 \end{bmatrix}\mathbf{Q}^\top = \frac{1}{2}\begin{bmatrix} 243 + 1 & 243 - 1 \\ 243 - 1 & 243 + 1 \end{bmatrix} = \begin{bmatrix} 122 & 121 \\ 121 & 122 \end{bmatrix}
$$
````

## Khách hàng ở lại hay rời đi {#xich-markov van-dung}

Mỗi tháng, 90% người dùng gói trả phí ở lại và 10% xuống gói miễn phí. 50% người dùng miễn phí nâng lên trả phí, 50% giữ nguyên. Về lâu dài, tỉ lệ người dùng trả phí là bao nhiêu?

```answer
Tỉ lệ trả phí = 5/6
```

```hint
Ở trạng thái ổn định, số người rời khỏi mỗi gói bằng số người vào.
```

````solution
Gọi $\pi$ là tỉ lệ trả phí. Cân bằng dòng: $0{,}1\,\pi = 0{,}5\,(1 - \pi)$, nên $0{,}6\,\pi = 0{,}5$ và $\pi = \frac{5}{6} \approx 83{,}3\%$.

Theo ngôn ngữ trị riêng: $(\frac{5}{6}, \frac{1}{6})$ là vector riêng (bên trái) của ma trận chuyển, ứng với trị riêng 1. Trị riêng còn lại là $0{,}4$, nên chênh lệch ban đầu giảm còn 40% sau mỗi tháng.
````

## Trị riêng của dãy Fibonacci {#fibonacci van-dung}

Dãy Fibonacci viết được thành $\begin{bmatrix} F_{n+1} \\ F_n \end{bmatrix} = \begin{bmatrix} 1 & 1 \\ 1 & 0 \end{bmatrix}\begin{bmatrix} F_n \\ F_{n-1} \end{bmatrix}$. Khi $n$ lớn, mỗi số gấp số trước bao nhiêu lần?

```answer
Tỉ số = 1.618
```

````solution
Phương trình đặc trưng: $\lambda^2 - \lambda - 1 = 0$, nghiệm dương $\lambda = \frac{1 + \sqrt{5}}{2} \approx 1{,}618$, nghiệm kia có trị tuyệt đối nhỏ hơn 1 nên tắt dần.

Nhân lặp lại một ma trận thì cuối cùng chỉ còn thấy trị riêng lớn nhất. Thuật toán power iteration và PageRank chạy đúng theo nguyên lý này.
````

## Vì sao RNN khó huấn luyện? {#rnn-no-gradient van-dung}

Trong RNN tuyến tính, gradient đi lùi qua mỗi bước thời gian bị nhân với cùng một ma trận. Giả sử trị riêng lớn nhất là $0{,}9$. Sau 50 bước, phần gradient theo hướng đó còn bao nhiêu? Nếu trị riêng là $1{,}1$ thì sao?

```answer
Trị riêng 0,9 = 0.00515
Trị riêng 1,1 = 117.39
```

````solution
$0{,}9^{50} \approx 0{,}00515$: gần như biến mất. $1{,}1^{50} \approx 117$: nổ tung. Chỉ lệch 10% so với 1 mà kết quả khác nhau hơn hai vạn lần. LSTM và gradient clipping sinh ra để xử lý chuyện này.
````

## Vector riêng của ma trận đối xứng {#truc-giao-doi-xung nang-cao}

Cho $\mathbf{A} = \mathbf{A}^\top$, với $\mathbf{A}\mathbf{u} = \lambda\mathbf{u}$ và $\mathbf{A}\mathbf{v} = \mu\mathbf{v}$, $\lambda \ne \mu$. Chứng minh $\mathbf{u}^\top\mathbf{v} = 0$.

```hint
Tính $\mathbf{u}^\top\mathbf{A}\mathbf{v}$ theo hai cách.
```

````solution
Cách một, cho $\mathbf{A}$ tác động lên $\mathbf{v}$: $\mathbf{u}^\top\mathbf{A}\mathbf{v} = \mu\,\mathbf{u}^\top\mathbf{v}$.

Cách hai, dùng tính đối xứng: $\mathbf{u}^\top\mathbf{A}\mathbf{v} = (\mathbf{A}\mathbf{u})^\top\mathbf{v} = \lambda\,\mathbf{u}^\top\mathbf{v}$.

Trừ hai vế: $(\lambda - \mu)\,\mathbf{u}^\top\mathbf{v} = 0$. Vì $\lambda \ne \mu$ nên $\mathbf{u}^\top\mathbf{v} = 0$. Đây là lý do các thành phần chính của PCA luôn vuông góc với nhau.
````
