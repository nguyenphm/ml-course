---
title: Đại số tuyến tính
description: Vector, ma trận, hình chiếu, trị riêng và SVD. Shape luôn ghi kèm để bạn đối chiếu với code.
---

## Vector

### Tích vô hướng

$$
\mathbf{a}^\top\mathbf{b} = \sum_{i=1}^{d} a_i b_i = \lVert \mathbf{a} \rVert\,\lVert \mathbf{b} \rVert\cos\theta
$$

$\mathbf{a}, \mathbf{b}$: $(d)$, kết quả là một số. Dương khi góc giữa hai vector nhỏ hơn 90 độ, bằng 0 khi vuông góc, âm khi góc lớn hơn 90 độ.

### Các loại chuẩn

$$
\lVert \mathbf{x} \rVert_1 = \sum_i \lvert x_i \rvert, \qquad \lVert \mathbf{x} \rVert_2 = \sqrt{\sum_i x_i^2}, \qquad \lVert \mathbf{x} \rVert_\infty = \max_i \lvert x_i \rvert
$$

Ba cách đo độ dài. Lasso phạt bằng $L_1$, ridge phạt bằng $L_2$. Trong code: `np.linalg.norm(x, ord=...)`.

### Cosine similarity

$$
\cos(\mathbf{a}, \mathbf{b}) = \frac{\mathbf{a}^\top\mathbf{b}}{\lVert \mathbf{a} \rVert\,\lVert \mathbf{b} \rVert} \in [-1, 1]
$$

Chỉ so hướng, bỏ qua độ dài. Dùng để tìm tài liệu hay sản phẩm gần nhau theo embedding.

### Khoảng cách qua tích vô hướng

$$
\lVert \mathbf{a} - \mathbf{b} \rVert^2 = \lVert \mathbf{a} \rVert^2 - 2\,\mathbf{a}^\top\mathbf{b} + \lVert \mathbf{b} \rVert^2
$$

Cho phép tính mọi khoảng cách giữa hai tập điểm bằng một phép nhân ma trận.

### Bất đẳng thức Cauchy–Schwarz

$$
\lvert \mathbf{a}^\top\mathbf{b} \rvert \le \lVert \mathbf{a} \rVert\,\lVert \mathbf{b} \rVert
$$

Lý do cosine và hệ số tương quan luôn nằm trong $[-1, 1]$.

### Bất đẳng thức tam giác

$$
\lVert \mathbf{a} + \mathbf{b} \rVert \le \lVert \mathbf{a} \rVert + \lVert \mathbf{b} \rVert
$$

Đi thẳng thì ngắn hơn đi vòng. Mọi thứ gọi là "khoảng cách" đều phải thỏa điều này.

### Tích có hướng

$$
\mathbf{u} \times \mathbf{v} =
\begin{bmatrix}
u_2 v_3 - u_3 v_2 \\
u_3 v_1 - u_1 v_3 \\
u_1 v_2 - u_2 v_1
\end{bmatrix},
\qquad
\lVert \mathbf{u} \times \mathbf{v} \rVert = \lVert \mathbf{u} \rVert\,\lVert \mathbf{v} \rVert \sin\theta
$$

Chỉ dành cho ba chiều. Kết quả vuông góc với cả hai vector, độ dài là diện tích hình bình hành. Đổi thứ tự thì đổi dấu. Trong NumPy: `np.cross(u, v)`.

## Ma trận

### Nhân ma trận

$$
c_{ij} = \sum_{k=1}^{n} a_{ik} b_{kj}, \qquad (m \times n)(n \times p) \to (m \times p)
$$

Ô hàng $i$ cột $j$ là tích vô hướng của hàng $i$ với cột $j$. Tốn $m \cdot n \cdot p$ phép nhân.

### Chuyển vị của tích

$$
(\mathbf{A}\mathbf{B})^\top = \mathbf{B}^\top\mathbf{A}^\top
$$

Thứ tự đảo ngược. Kiểm tra shape là thấy ngay vì sao phải đảo.

### Nghịch đảo của tích

$$
(\mathbf{A}\mathbf{B})^{-1} = \mathbf{B}^{-1}\mathbf{A}^{-1}
$$

Đi tất rồi mới đi giày, nên phải cởi giày trước. Chỉ dùng khi cả hai khả nghịch.

### Nghịch đảo ma trận 2 × 2

$$
\begin{bmatrix} a & b \\ c & d \end{bmatrix}^{-1} = \frac{1}{ad - bc}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}
$$

Tồn tại khi $ad - bc \ne 0$. Với ma trận lớn hơn, hãy dùng `np.linalg.solve` thay vì tính nghịch đảo.

### Định thức

$$
\det\begin{bmatrix} a & b \\ c & d \end{bmatrix} = ad - bc, \qquad \det(\mathbf{A}\mathbf{B}) = \det(\mathbf{A})\det(\mathbf{B}), \qquad \det(\mathbf{A}^{-1}) = \frac{1}{\det(\mathbf{A})}
$$

Số lần diện tích hay thể tích được phóng to. Bằng 0 nghĩa là không gian bị ép dẹt, không đảo ngược được.

### Vết của ma trận

$$
\operatorname{tr}(\mathbf{A}) = \sum_i a_{ii}, \qquad \operatorname{tr}(\mathbf{A}\mathbf{B}\mathbf{C}) = \operatorname{tr}(\mathbf{C}\mathbf{A}\mathbf{B})
$$

Tổng đường chéo. Được đổi chỗ theo vòng tròn, là mẹo hay dùng khi lấy đạo hàm theo ma trận.

### Hạng và không gian nghiệm

$$
\operatorname{rank}(\mathbf{A}) + \dim\operatorname{null}(\mathbf{A}) = d
$$

$\mathbf{A}$: $(n \times d)$. Số hướng còn giữ được cộng số hướng bị ép về 0 bằng số cột.

### Chuẩn Frobenius

$$
\lVert \mathbf{A} \rVert_F = \sqrt{\sum_{i,j} a_{ij}^2} = \sqrt{\operatorname{tr}(\mathbf{A}^\top\mathbf{A})} = \sqrt{\sum_i \sigma_i^2}
$$

Độ dài của ma trận khi coi nó như một vector dài. Weight decay phạt chính đại lượng này.

### Công thức Sherman–Morrison

$$
(\mathbf{A} + \mathbf{u}\mathbf{v}^\top)^{-1} = \mathbf{A}^{-1} - \frac{\mathbf{A}^{-1}\mathbf{u}\mathbf{v}^\top\mathbf{A}^{-1}}{1 + \mathbf{v}^\top\mathbf{A}^{-1}\mathbf{u}}
$$

Cập nhật nghịch đảo khi thêm một mẫu dữ liệu, không phải tính lại từ đầu. Dùng trong học online và bandit.

### Khai triển định thức theo hàng

$$
\det(\mathbf{A}) = \sum_{j=1}^{n} (-1)^{1+j}\, a_{1j} \det(\mathbf{A}_{1j})
$$

$\mathbf{A}_{1j}$: ma trận còn lại sau khi bỏ hàng 1 và cột $j$. Tiện khi tính tay cỡ $3 \times 3$, còn ma trận lớn thì khử Gauss. [Luyện tập](/practice/dinh-thuc-khu-gauss).

### Phân rã LU

$$
\mathbf{P}\mathbf{A} = \mathbf{L}\mathbf{U}, \qquad \mathbf{L}\mathbf{z} = \mathbf{P}\mathbf{b}, \qquad \mathbf{U}\mathbf{x} = \mathbf{z}
$$

$\mathbf{P}$ đổi chỗ các hàng, $\mathbf{L}$ tam giác dưới, $\mathbf{U}$ tam giác trên. Phân rã một lần tốn $\frac{2}{3}n^3$ phép tính, mỗi vế phải mới chỉ tốn $2n^2$. [Luyện tập](/practice/phan-ra-lu).

### Quy tắc Cramer

$$
x_i = \frac{\det(\mathbf{A}_i)}{\det(\mathbf{A})}
$$

$\mathbf{A}_i$ là $\mathbf{A}$ sau khi thay cột $i$ bằng $\mathbf{b}$. Dùng để tính tay hệ 2 hoặc 3 ẩn, không dùng trong code.

### Không gian con

$$
\mathbf{0} \in S, \qquad \mathbf{u}, \mathbf{v} \in S \;\Rightarrow\; a\mathbf{u} + b\mathbf{v} \in S
$$

Đường thẳng hay mặt phẳng phải đi qua gốc tọa độ mới là không gian con. Không gian cột chứa mọi $\mathbf{b}$ làm cho $\mathbf{A}\mathbf{x} = \mathbf{b}$ có nghiệm.

## Trực giao và hình chiếu

### Ma trận trực giao

$$
\mathbf{Q}^\top\mathbf{Q} = \mathbf{I} \;\Rightarrow\; \mathbf{Q}^{-1} = \mathbf{Q}^\top, \quad \lVert \mathbf{Q}\mathbf{x} \rVert = \lVert \mathbf{x} \rVert
$$

Phép quay hoặc phép lật: giữ nguyên độ dài và góc. $\mathbf{Q}$ vuông, các cột dài 1 và vuông góc từng đôi.

### Chiếu lên một vector

$$
\operatorname{proj}_{\mathbf{a}}(\mathbf{b}) = \frac{\mathbf{a}^\top\mathbf{b}}{\mathbf{a}^\top\mathbf{a}}\,\mathbf{a}
$$

Cái bóng của $\mathbf{b}$ trên đường thẳng theo hướng $\mathbf{a}$, là điểm gần $\mathbf{b}$ nhất trên đường đó.

### Ma trận chiếu

$$
\mathbf{P} = \mathbf{A}(\mathbf{A}^\top\mathbf{A})^{-1}\mathbf{A}^\top, \qquad \mathbf{P}^2 = \mathbf{P}, \quad \mathbf{P}^\top = \mathbf{P}
$$

Chiếu lên không gian cột của $\mathbf{A}$. Chiếu lần hai không làm gì thêm.

### Phương trình chuẩn

$$
\mathbf{A}^\top\mathbf{A}\hat{\mathbf{x}} = \mathbf{A}^\top\mathbf{b} \;\Rightarrow\; \hat{\mathbf{x}} = (\mathbf{A}^\top\mathbf{A})^{-1}\mathbf{A}^\top\mathbf{b}
$$

Nghiệm bình phương tối thiểu của $\mathbf{A}\mathbf{x} \approx \mathbf{b}$. $\mathbf{A}$: $(n \times d)$, các cột độc lập.

### Gram–Schmidt

$$
\mathbf{u}_k = \mathbf{a}_k - \sum_{j < k} (\mathbf{q}_j^\top\mathbf{a}_k)\,\mathbf{q}_j, \qquad \mathbf{q}_k = \frac{\mathbf{u}_k}{\lVert \mathbf{u}_k \rVert}
$$

Biến các vector bất kỳ thành các vector vuông góc dài 1, bằng cách bỏ dần phần trùng với những vector trước.

### Phân tích QR

$$
\mathbf{A} = \mathbf{Q}\mathbf{R} \;\Rightarrow\; \mathbf{R}\hat{\mathbf{x}} = \mathbf{Q}^\top\mathbf{b}
$$

$\mathbf{R}$ tam giác trên nên giải bằng cách thế ngược. Ổn định hơn phương trình chuẩn.

### Khoảng cách tới siêu phẳng

$$
\text{dist}(\mathbf{z}) = \frac{\lvert \mathbf{w}^\top\mathbf{z} + b \rvert}{\lVert \mathbf{w} \rVert}
$$

Siêu phẳng là $\mathbf{w}^\top\mathbf{x} + b = 0$, với $\mathbf{w}$: $(d)$ là pháp tuyến. Bỏ dấu giá trị tuyệt đối thì dấu cho biết điểm ở phía nào. [Luyện tập](/practice/chieu-len-mat-phang).

### Phần bù trực giao

$$
\mathbf{b} = \underbrace{\mathbf{P}\mathbf{b}}_{\in S} + \underbrace{(\mathbf{I} - \mathbf{P})\mathbf{b}}_{\in S^\perp}, \qquad \dim S + \dim S^\perp = n
$$

Mỗi vector tách được duy nhất thành phần nằm trong không gian con $S$ và phần vuông góc với nó. $\mathbf{P}$: $(n \times n)$ là ma trận chiếu lên $S$.

### Phản xạ Householder

$$
\mathbf{H} = \mathbf{I} - 2\,\mathbf{u}\mathbf{u}^\top, \qquad \lVert \mathbf{u} \rVert = 1, \qquad \mathbf{H}^\top = \mathbf{H} = \mathbf{H}^{-1}
$$

Soi gương qua mặt phẳng vuông góc với $\mathbf{u}$. Chọn $\mathbf{u}$ theo hướng $\mathbf{a} - \mathbf{e}$ thì $\mathbf{H}\mathbf{a} = \mathbf{e}$, với điều kiện hai vector dài bằng nhau. Thư viện dùng cách này để làm phân tích QR.

## Trị riêng

### Trị riêng và vector riêng

$$
\mathbf{A}\mathbf{v} = \lambda\mathbf{v}, \quad \mathbf{v} \ne \mathbf{0}, \qquad \det(\mathbf{A} - \lambda\mathbf{I}) = 0
$$

Hướng mà phép biến đổi chỉ kéo dài hoặc co lại, không làm đổi hướng. $\mathbf{A}$ vuông $(d \times d)$.

### Vết và định thức từ trị riêng

$$
\operatorname{tr}(\mathbf{A}) = \sum_i \lambda_i, \qquad \det(\mathbf{A}) = \prod_i \lambda_i
$$

Cách kiểm tra nhanh xem các trị riêng vừa tính có đúng không.

### Chéo hóa và lũy thừa

$$
\mathbf{A} = \mathbf{V}\boldsymbol{\Lambda}\mathbf{V}^{-1} \;\Rightarrow\; \mathbf{A}^k = \mathbf{V}\boldsymbol{\Lambda}^k\mathbf{V}^{-1}
$$

Áp dụng một phép biến đổi $k$ lần chỉ là mũ hóa các trị riêng. Trị riêng có trị tuyệt đối lớn hơn 1 thì nổ, nhỏ hơn 1 thì tắt.

### Định lý phổ

$$
\mathbf{A} = \mathbf{A}^\top \;\Rightarrow\; \mathbf{A} = \mathbf{Q}\boldsymbol{\Lambda}\mathbf{Q}^\top = \sum_i \lambda_i\,\mathbf{q}_i\mathbf{q}_i^\top
$$

Ma trận đối xứng luôn có trị riêng thực và các vector riêng vuông góc. Nền tảng của PCA.

### Ma trận xác định dương

$$
\mathbf{x}^\top\mathbf{A}\mathbf{x} > 0 \ \ \forall \mathbf{x} \ne \mathbf{0} \iff \lambda_i > 0 \ \ \forall i
$$

Với $\mathbf{A}$ đối xứng. Hessian xác định dương nghĩa là đang ở đáy một cái bát.

### Đổi cơ sở

$$
\mathbf{x} = \mathbf{P}\mathbf{c}, \qquad \mathbf{B} = \mathbf{P}^{-1}\mathbf{A}\mathbf{P}
$$

Các cột của $\mathbf{P}$ là trục mới, $\mathbf{c}$ là tọa độ theo trục mới. $\mathbf{A}$ và $\mathbf{B}$ là cùng một phép biến đổi nên có chung trị riêng, vết và định thức.

## SVD

### Phân tích SVD

$$
\mathbf{A} = \mathbf{U}\boldsymbol{\Sigma}\mathbf{V}^\top = \sum_{i=1}^{r} \sigma_i\,\mathbf{u}_i\mathbf{v}_i^\top, \qquad \sigma_1 \ge \sigma_2 \ge \dots > 0
$$

Mọi ma trận $(n \times d)$ đều là quay, kéo giãn, rồi quay. $r$ là hạng.

### SVD và trị riêng của AᵀA

$$
\mathbf{A}^\top\mathbf{A} = \mathbf{V}\boldsymbol{\Sigma}^\top\boldsymbol{\Sigma}\mathbf{V}^\top \;\Rightarrow\; \sigma_i = \sqrt{\lambda_i(\mathbf{A}^\top\mathbf{A})}
$$

Giá trị suy biến là căn bậc hai của các trị riêng khác 0 của $\mathbf{A}^\top\mathbf{A}$.

### Xấp xỉ hạng k tốt nhất

$$
\mathbf{A}_k = \sum_{i=1}^{k} \sigma_i\,\mathbf{u}_i\mathbf{v}_i^\top, \qquad \lVert \mathbf{A} - \mathbf{A}_k \rVert_F^2 = \sum_{i > k} \sigma_i^2
$$

Định lý Eckart–Young: không ma trận hạng $k$ nào gần $\mathbf{A}$ hơn. Dùng để nén ảnh, giảm chiều, và là ý tưởng của LoRA.

### Nghịch đảo suy rộng

$$
\mathbf{A}^{+} = \mathbf{V}\boldsymbol{\Sigma}^{+}\mathbf{U}^\top, \qquad \hat{\mathbf{x}} = \mathbf{A}^{+}\mathbf{b}
$$

Cho nghiệm bình phương tối thiểu có độ dài nhỏ nhất, kể cả khi $\mathbf{A}^\top\mathbf{A}$ không khả nghịch. Trong code: `np.linalg.pinv`.

### Số điều kiện

$$
\kappa(\mathbf{A}) = \frac{\sigma_{\mathrm{max}}}{\sigma_{\mathrm{min}}}, \qquad \kappa(\mathbf{A}^\top\mathbf{A}) = \kappa(\mathbf{A})^2
$$

Sai số ở đầu vào có thể bị phóng to tới mức nào. $\kappa = 10^6$ nghĩa là mất khoảng 6 chữ số chính xác.
