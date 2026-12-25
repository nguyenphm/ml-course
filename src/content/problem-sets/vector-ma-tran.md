---
title: Vector và ma trận
description: Tích vô hướng, chuẩn, nhân ma trận, đếm shape và đếm phép tính. Nền của mọi lớp trong mạng nơ-ron.
lesson: vector-va-ma-tran
---

## Khởi động với vector {#phep-tinh-vector co-ban}

Cho $\mathbf{a} = (1, 2, -1)$ và $\mathbf{b} = (3, 0, 4)$. Tính $\mathbf{a} + 2\mathbf{b}$, $\mathbf{a}^\top\mathbf{b}$ và $\lVert \mathbf{b} \rVert_2$.

```answer
$\mathbf{a} + 2\mathbf{b}$ = (7; 2; 7)
$\mathbf{a}^\top\mathbf{b}$ = -1
$\lVert \mathbf{b} \rVert_2$ = 5
```

````solution
Cộng từng phần tử: $(1 + 6,\ 2 + 0,\ -1 + 8) = (7, 2, 7)$. Tích vô hướng: $3 + 0 - 4 = -1$. Độ dài: $\sqrt{9 + 0 + 16} = 5$.
````

## Ba cách đo độ dài {#ba-loai-chuan co-ban}

Với $\mathbf{x} = (3, -4, 0)$, tính chuẩn $L_1$ (tổng trị tuyệt đối), $L_2$ (độ dài thông thường) và $L_\infty$ (trị tuyệt đối lớn nhất).

```answer
$\lVert \mathbf{x} \rVert_1$ = 7
$\lVert \mathbf{x} \rVert_2$ = 5
$\lVert \mathbf{x} \rVert_\infty$ = 4
```

````solution
$3 + 4 + 0 = 7$; $\sqrt{9 + 16} = 5$; $\max(3, 4, 0) = 4$. Luôn có $\lVert \mathbf{x} \rVert_\infty \le \lVert \mathbf{x} \rVert_2 \le \lVert \mathbf{x} \rVert_1$. Lasso dùng $L_1$, ridge dùng $L_2$.
````

## Nhân hai ma trận {#nhan-ma-tran co-ban}

Tính $\mathbf{C} = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix} \begin{bmatrix} 0 & 1 \\ 2 & -1 \end{bmatrix}$.

```answer
$\mathbf{C}$ = [4, -1; 8, -1]
```

```hint
Ô ở hàng $i$, cột $j$ là tích vô hướng của hàng $i$ bên trái với cột $j$ bên phải.
```

````solution
Hàng 1: $1 \cdot 0 + 2 \cdot 2 = 4$ và $1 \cdot 1 + 2 \cdot (-1) = -1$.

Hàng 2: $3 \cdot 0 + 4 \cdot 2 = 8$ và $3 \cdot 1 + 4 \cdot (-1) = -1$.
````

## AB khác BA bao nhiêu? {#khong-giao-hoan co-ban}

Cho $\mathbf{A} = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ và $\mathbf{B} = \begin{bmatrix} 1 & 0 \\ 1 & 1 \end{bmatrix}$. Tính $\mathbf{A}\mathbf{B} - \mathbf{B}\mathbf{A}$.

```answer
$\mathbf{A}\mathbf{B} - \mathbf{B}\mathbf{A}$ = [1, 0; 0, -1]
```

````solution
$$
\mathbf{A}\mathbf{B} = \begin{bmatrix} 2 & 1 \\ 1 & 1 \end{bmatrix}, \qquad \mathbf{B}\mathbf{A} = \begin{bmatrix} 1 & 1 \\ 1 & 2 \end{bmatrix}
$$

Hiệu khác ma trận 0, nên thứ tự nhân có ý nghĩa. Xếp hai lớp của mạng nơ-ron ngược nhau thì được một mạng khác.
````

## Theo dõi shape qua ba lớp {#theo-doi-shape co-ban}

$\mathbf{X}$ có shape $(32 \times 10)$, $\mathbf{W}_1$: $(10 \times 5)$, $\mathbf{W}_2$: $(5 \times 1)$. Kết quả $\mathbf{X}\mathbf{W}_1\mathbf{W}_2$ có bao nhiêu hàng và bao nhiêu cột? $\mathbf{W}_1\mathbf{X}$ có tính được không?

```answer
Số hàng = 32
Số cột = 1
$\mathbf{W}_1\mathbf{X}$ = chọn: Tính được | *Không tính được
```

````solution
Hai số đứng cạnh nhau phải bằng nhau rồi biến mất: $(32 \times \underline{10})(\underline{10} \times 5) \to (32 \times 5)$, rồi $(32 \times \underline{5})(\underline{5} \times 1) \to (32 \times 1)$. Tức là một dự đoán cho mỗi mẫu trong lô 32 mẫu.

$(10 \times 5)(32 \times 10)$ có $5 \ne 32$ nên không nhân được.
````

## Đặt dấu ngoặc ở đâu? {#thu-tu-nhan van-dung}

$\mathbf{A}$: $(1000 \times 10)$, $\mathbf{B}$: $(10 \times 1000)$, $\mathbf{v}$: $(1000 \times 1)$. Cần bao nhiêu phép nhân số để tính $(\mathbf{A}\mathbf{B})\mathbf{v}$, và bao nhiêu để tính $\mathbf{A}(\mathbf{B}\mathbf{v})$?

```answer
$(\mathbf{A}\mathbf{B})\mathbf{v}$ = 11000000
$\mathbf{A}(\mathbf{B}\mathbf{v})$ = 20000
```

```hint
Nhân $(m \times k)$ với $(k \times n)$ tốn $m \cdot k \cdot n$ phép nhân.
```

````solution
$(\mathbf{A}\mathbf{B})$: $1000 \cdot 10 \cdot 1000 = 10^7$, thêm $1000 \cdot 1000 = 10^6$ để nhân với $\mathbf{v}$. Tổng $1{,}1 \cdot 10^7$.

$\mathbf{B}\mathbf{v}$: $10 \cdot 1000 = 10^4$, rồi $\mathbf{A}$ nhân kết quả: $1000 \cdot 10 = 10^4$. Tổng $2 \cdot 10^4$.

Kết quả giống hệt nhau mà nhanh hơn 550 lần. Kỹ thuật tinh chỉnh LoRA dựa đúng vào điều này: thay một ma trận lớn bằng tích hai ma trận mỏng.
````

## Độ giống nhau của hai người dùng {#cosine co-ban}

Hai người chấm điểm ba bộ phim: $\mathbf{a} = (1, 2, 2)$ và $\mathbf{b} = (2, 1, 2)$. Tính cosine similarity.

```answer
$\cos(\mathbf{a}, \mathbf{b})$ = 8/9
```

````solution
$\mathbf{a}^\top\mathbf{b} = 2 + 2 + 4 = 8$, còn $\lVert \mathbf{a} \rVert = \lVert \mathbf{b} \rVert = \sqrt{9} = 3$. Vậy cosine bằng $\frac{8}{9} \approx 0{,}889$.
````

## Khoảng cách không cần tọa độ {#khoang-cach-tu-tich van-dung}

Biết $\lVert \mathbf{a} \rVert = 3$, $\lVert \mathbf{b} \rVert = 4$ và $\mathbf{a}^\top\mathbf{b} = 5$. Tính $\lVert \mathbf{a} - \mathbf{b} \rVert$ và $\lVert \mathbf{a} + \mathbf{b} \rVert$.

```answer
$\lVert \mathbf{a} - \mathbf{b} \rVert$ = sqrt(15)
$\lVert \mathbf{a} + \mathbf{b} \rVert$ = sqrt(35)
```

```hint
Khai triển $\lVert \mathbf{a} - \mathbf{b} \rVert^2 = (\mathbf{a} - \mathbf{b})^\top(\mathbf{a} - \mathbf{b})$.
```

````solution
$$
\lVert \mathbf{a} \pm \mathbf{b} \rVert^2 = \lVert \mathbf{a} \rVert^2 \pm 2\,\mathbf{a}^\top\mathbf{b} + \lVert \mathbf{b} \rVert^2 = 9 \pm 10 + 16
$$

Được $15$ và $35$, lấy căn ra $\approx 3{,}873$ và $\approx 5{,}916$. Công thức này giúp tính khoảng cách giữa hàng triệu cặp vector chỉ bằng một phép nhân ma trận.
````

## Tích ngoài {#tich-ngoai van-dung}

Cho $\mathbf{u} = (1, 2)$ và $\mathbf{v} = (3, 4, 5)$, coi là vector cột. Tính $\mathbf{u}\mathbf{v}^\top$ và hạng của nó.

```answer
$\mathbf{u}\mathbf{v}^\top$ = [3, 4, 5; 6, 8, 10]
Hạng = 1
```

````solution
Shape $(2 \times 1)(1 \times 3) \to (2 \times 3)$. Ô hàng $i$ cột $j$ là $u_i v_j$. Hàng hai gấp đôi hàng một nên hạng là 1.

Gradient của một lớp tuyến tính với một mẫu dữ liệu luôn là một tích ngoài như thế này.
````

## Doanh thu bằng một phép nhân {#bang-gia van-dung}

Ma trận số lượng bán của 2 cửa hàng (hàng) với 3 món (cột) và vector giá (nghìn đồng):

$$
\mathbf{Q} = \begin{bmatrix} 10 & 5 & 2 \\ 4 & 8 & 6 \end{bmatrix}, \qquad \mathbf{p} = \begin{bmatrix} 25 \\ 30 \\ 50 \end{bmatrix}
$$

Tính doanh thu từng cửa hàng. Vector nào nhân bên trái để ra tổng số lượng của từng món?

```answer
$\mathbf{Q}\mathbf{p}$ = (500; 640)
Vector nhân bên trái = chọn: Vector giá $\mathbf{p}^\top$ | *Hai số 1: $(1, 1)$ | Ba số 1: $(1, 1, 1)$
```

````solution
Cửa hàng 1: $250 + 150 + 100 = 500$. Cửa hàng 2: $100 + 240 + 300 = 640$.

Nhân $(1, 1)$ vào bên trái là cộng hai hàng lại: $(14, 13, 8)$, tổng số lượng của từng món.
````

## Đếm tham số của một lớp {#dem-tham-so van-dung}

Lớp tuyến tính nhận ảnh $28 \times 28$ đã duỗi thẳng và trả về 128 số, có bias. Lớp này có bao nhiêu tham số? Lưu bằng `float32` (4 byte mỗi số) thì tốn bao nhiêu KB (1 KB = 1.000 byte)?

```answer
Số tham số = 100480
Dung lượng (KB) = 401.92
```

````solution
Đầu vào $28 \cdot 28 = 784$ chiều. Ma trận trọng số có $784 \cdot 128 = 100.352$ số, thêm 128 bias là $100.480$.

Nhân 4 byte: $401.920$ byte, khoảng 402 KB.
````

## Chứng minh tr(AB) = tr(BA) {#vet-cua-tich nang-cao}

Vết $\operatorname{tr}(\mathbf{M})$ là tổng các phần tử trên đường chéo. Với $\mathbf{A}$: $(m \times n)$ và $\mathbf{B}$: $(n \times m)$, chứng minh $\operatorname{tr}(\mathbf{A}\mathbf{B}) = \operatorname{tr}(\mathbf{B}\mathbf{A})$.

```hint
Viết phần tử đường chéo thứ $i$ của $\mathbf{A}\mathbf{B}$ thành tổng theo $j$, rồi đổi thứ tự hai dấu tổng.
```

````solution
$$
\operatorname{tr}(\mathbf{A}\mathbf{B}) = \sum_{i=1}^{m} \sum_{j=1}^{n} a_{ij} b_{ji} = \sum_{j=1}^{n} \sum_{i=1}^{m} b_{ji} a_{ij} = \operatorname{tr}(\mathbf{B}\mathbf{A})
$$

Đổi chỗ hai dấu tổng được vì chỉ có hữu hạn số hạng. Mẹo này dùng liên tục khi tính đạo hàm theo ma trận, ví dụ $\mathbf{x}^\top\mathbf{A}\mathbf{x} = \operatorname{tr}(\mathbf{A}\mathbf{x}\mathbf{x}^\top)$.
````
