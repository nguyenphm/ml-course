## Trực giác

Một ứng dụng có hai gói: miễn phí và trả phí. Mỗi tháng, 10% người dùng miễn phí nâng cấp, và 30% người trả phí hạ xuống miễn phí. Hiện có 900 người miễn phí và 100 người trả phí. Sau vài năm, tỉ lệ sẽ ra sao?

Ta có thể tính từng tháng một. Tháng sau có $0.9 \cdot 900 + 0.3 \cdot 100 = 840$ người miễn phí và $0.1 \cdot 900 + 0.7 \cdot 100 = 160$ người trả phí. Mỗi tháng là một lần nhân vector trạng thái với cùng một ma trận:

$$
\begin{bmatrix} 840 \\ 160 \end{bmatrix}
=
\begin{bmatrix} 0.9 & 0.3 \\ 0.1 & 0.7 \end{bmatrix}
\begin{bmatrix} 900 \\ 100 \end{bmatrix}
$$

Lặp lại nhiều lần, con số dừng ở 750 và 250 rồi không đổi nữa. Điều thú vị là nếu bắt đầu từ 0 và 1.000, hay bất kỳ cách chia nào, bạn vẫn tới đúng 750 và 250. Vậy tỉ lệ đó không nằm ở dữ liệu ban đầu. Nó là tính chất của **ma trận**.

Trạng thái $(750, 250)$ đặc biệt vì nhân với ma trận xong nó vẫn chỉ đúng hướng cũ. Những hướng như vậy gọi là **eigenvector** (vector riêng). Chúng cho biết điều gì xảy ra khi một phép biến đổi được lặp lại nhiều lần, và "lặp lại nhiều lần" có mặt khắp nơi trong ML: các bước [gradient descent](/lesson/toi-uu-voi-gradient-descent), các lớp của mạng sâu, các bước thời gian của [RNN](/lesson/mo-hinh-chuoi-rnn-lstm).

Để tới đó, ta cần đổi cách nhìn: ma trận không chỉ là một bảng số, mà là một **phép di chuyển toàn bộ không gian**.

## Nền tảng toán học

### Các cột cho biết vector cơ sở đi về đâu

Một phép biến đổi $T$ là **tuyến tính** khi $T(\alpha\mathbf{x} + \beta\mathbf{y}) = \alpha T(\mathbf{x}) + \beta T(\mathbf{y})$. Về hình học, lưới tọa độ sau biến đổi vẫn gồm các đường thẳng song song cách đều, và gốc tọa độ đứng yên.

Trong mặt phẳng, mọi vector viết được từ hai **vector cơ sở** (basis vector) $\mathbf{e}_1 = (1, 0)$ và $\mathbf{e}_2 = (0, 1)$. Vì $T$ tuyến tính nên chỉ cần biết ảnh của hai vector này là biết mọi thứ:

$$
\mathbf{A}\mathbf{x}
=
\begin{bmatrix} a & b \\ c & d \end{bmatrix}
\begin{bmatrix} x_1 \\ x_2 \end{bmatrix}
=
x_1 \begin{bmatrix} a \\ c \end{bmatrix}
+
x_2 \begin{bmatrix} b \\ d \end{bmatrix}
\tag{1}
$$

- $\mathbf{A}$: $(2 \times 2)$. Cột thứ nhất là ảnh của $\mathbf{e}_1$, cột thứ hai là ảnh của $\mathbf{e}_2$.
- $\mathbf{x}$ và $\mathbf{A}\mathbf{x}$: $(2)$.

Tổng quát, $\mathbf{A}$: $(m \times n)$ đưa vector từ $\mathbb{R}^{n}$ sang $\mathbb{R}^{m}$, và cột $j$ là ảnh của vector cơ sở thứ $j$. Nhân hai ma trận là thực hiện hai phép biến đổi nối tiếp: $\mathbf{B}\mathbf{A}\mathbf{x}$ nghĩa là làm $\mathbf{A}$ trước, $\mathbf{B}$ sau.

### Định thức: diện tích được nhân lên mấy lần

**Định thức** (determinant) đo mức co giãn diện tích, kèm dấu cho biết mặt phẳng có bị lật hay không:

$$
\det(\mathbf{A}) = ad - bc,
\qquad
\det(\mathbf{A}\mathbf{B}) = \det(\mathbf{A})\det(\mathbf{B})
\tag{2}
$$

- $\mathbf{A}, \mathbf{B}$: ma trận vuông cùng cỡ. Định thức là một vô hướng.
- $\lvert \det \rvert = 2$: mọi hình có diện tích gấp đôi. Trong 3 chiều thì là thể tích.
- $\det < 0$: không gian bị lật như soi gương.
- $\det = 0$: mặt phẳng bị ép xuống một đường thẳng hoặc một điểm. Nhiều đầu vào cho cùng một đầu ra, nên **không thể đảo ngược**.

### Rank: còn lại bao nhiêu chiều

**Rank** (hạng) là số chiều của không gian sau khi biến đổi, cũng là số cột độc lập tuyến tính, tức số cột không viết được từ các cột khác. Với $\mathbf{A}$: $(m \times n)$ thì $\operatorname{rank}(\mathbf{A}) \le \min(m, n)$. Ma trận vuông $(n \times n)$ có nghịch đảo đúng khi rank bằng $n$, tức là khi định thức khác 0.

Trong ML, rank thấp nghĩa là dữ liệu có thông tin lặp lại. Nếu một cột ghi diện tích theo mét vuông và cột khác ghi theo feet vuông thì hai cột chỉ đóng góp một chiều.

### Eigenvector và eigenvalue

Hầu hết vector bị đổi hướng khi nhân với $\mathbf{A}$. Eigenvector là ngoại lệ:

$$
\mathbf{A}\mathbf{v} = \lambda \mathbf{v},
\qquad
\mathbf{v} \neq \mathbf{0}
\tag{3}
$$

- $\mathbf{A}$: $(n \times n)$, $\mathbf{v}$: $(n)$.
- $\lambda$ là vô hướng, gọi là **eigenvalue** (trị riêng): $\mathbf{v}$ dài ra hay ngắn lại bao nhiêu lần. $\lambda < 0$ thì đảo chiều.
- Nếu $\mathbf{v}$ là eigenvector thì $5\mathbf{v}$ hay $-\mathbf{v}$ cũng vậy. Cái có ý nghĩa là phương, không phải độ dài hay dấu.

Viết lại (3) thành $(\mathbf{A} - \lambda\mathbf{I})\mathbf{v} = \mathbf{0}$, với $\mathbf{I}$: $(n \times n)$ là ma trận đơn vị. Phương trình này có nghiệm khác 0 chỉ khi $\mathbf{A} - \lambda\mathbf{I}$ ép không gian xuống ít chiều hơn, tức là định thức của nó bằng 0. Với ma trận $(2 \times 2)$:

$$
\lambda^2 - (a + d)\lambda + (ad - bc) = 0
\tag{4}
$$

Từ đó tổng hai eigenvalue bằng $a + d$ (gọi là **trace**), và tích của chúng bằng định thức. Đây là hai phép kiểm tra nhanh.

**Ví dụ.** Lấy $\mathbf{A} = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$. Phương trình (4) là $\lambda^2 - 4\lambda + 3 = 0$, nên $\lambda_1 = 3$ và $\lambda_2 = 1$. Thay $\lambda_1 = 3$ vào, ta được $-v_1 + v_2 = 0$, tức phương $(1, 1)$. Tương tự, $\lambda_2 = 1$ ứng với phương $(1, -1)$. Tổng là 4, tích là 3, khớp với trace và định thức.

Phương trình (4) cũng có thể không có nghiệm thực. Phép xoay $60°$ là ví dụ: mọi mũi tên đều đổi hướng, nên eigenvalue là số phức.

### Vì sao lặp lại nhiều lần thì eigenvalue lớn nhất thắng

Giả sử $\mathbf{A}$ có $n$ eigenvector độc lập. Viết điểm xuất phát thành tổ hợp của chúng, $\mathbf{x}_0 = \sum_i c_i \mathbf{v}_i$. Mỗi lần nhân với $\mathbf{A}$, thành phần thứ $i$ được nhân thêm $\lambda_i$:

$$
\mathbf{A}^{k}\mathbf{x}_0 = \sum_{i=1}^{n} c_i \lambda_i^{k} \mathbf{v}_i
\tag{5}
$$

- $c_i$: vô hướng, $\mathbf{v}_i$: $(n)$, $k$: số lần lặp.

Khi $k$ lớn, số hạng có $\lvert \lambda_i \rvert$ lớn nhất lấn át tất cả. Ma trận ở đầu bài có hai eigenvalue 1 và 0,6. Phần ứng với 0,6 tắt dần theo $0.6^k$, chỉ còn lại phương $(3, 1)$, tức 750 và 250.

Công thức (5) còn giải thích một hiện tượng quan trọng: nếu $\lvert \lambda \rvert > 1$ thì tín hiệu **bùng nổ**, nếu mọi $\lvert \lambda \rvert < 1$ thì nó **tắt hẳn**. Đó là gốc rễ của exploding gradient và vanishing gradient.

### Ma trận đối xứng và SVD

Ma trận đối xứng ($\mathbf{A} = \mathbf{A}^\top$), như ma trận hiệp phương sai, có tính chất rất đẹp: mọi eigenvalue đều là số thực, và luôn chọn được các eigenvector vuông góc với nhau.

Ma trận bất kỳ, kể cả không vuông, thì có **SVD** (Singular Value Decomposition):

$$
\mathbf{A} = \mathbf{U}\boldsymbol{\Sigma}\mathbf{V}^\top
= \sum_{i=1}^{r} \sigma_i \, \mathbf{u}_i \mathbf{v}_i^\top
\tag{6}
$$

- $\mathbf{A}$: $(m \times n)$ và $r = \min(m, n)$.
- $\mathbf{U}$: $(m \times r)$ và $\mathbf{V}$: $(n \times r)$, các cột vuông góc và dài 1. $\mathbf{u}_i$: $(m)$, $\mathbf{v}_i$: $(n)$.
- $\boldsymbol{\Sigma}$: $(r \times r)$, ma trận chéo chứa các **singular value** $\sigma_1 \ge \sigma_2 \ge \dots \ge 0$.

Đọc bằng lời: mọi phép biến đổi tuyến tính đều là xoay (có thể kèm lật), co giãn theo các trục, rồi xoay tiếp. Số singular value khác 0 chính là rank. Và $\sigma_i^2$ là eigenvalue của $\mathbf{A}^\top\mathbf{A}$, nên SVD và eigenvector là hai mặt của cùng một chuyện.

Vế phải của (6) cho một cách nén: chỉ giữ $k$ số hạng đầu. Định lý Eckart–Young nói rằng đó là xấp xỉ rank $k$ **tốt nhất** theo tổng bình phương sai số. Thay vì $mn$ số, ta chỉ lưu $k(m + n + 1)$ số.

## Trực quan hóa và video

```visualizer
linear-transform
```

**Thử làm gì với visualizer này?**

1. Chọn **Đối xứng**, đúng ma trận trong ví dụ ở trên. Kéo thanh "Tiến trình biến đổi" từ 0% tới 100%. Hai đường màu đứng yên trong khi mọi thứ khác xoay đi, và hệ số ghi trên chúng tiến tới 3 và 1. Diện tích ô vuông thành 3, bằng tích hai eigenvalue.
2. Chọn **Suy biến**. Cả mặt phẳng sập xuống một đường thẳng, định thức bằng 0, một eigenvalue bằng 0. Kéo ĵ lệch khỏi đường thẳng đó một chút: phép biến đổi lại đảo ngược được, nhưng chỉ vừa đủ.
3. So sánh **Trượt** với **Xoay 60°**. Trượt chỉ còn một phương giữ nguyên, xoay thì không còn phương nào. Với phép xoay, hãy đoán định thức trước khi nhìn số.

### Video tham khảo

```video
{
  "title": "Linear transformations and matrices",
  "source": "3Blue1Brown, Essence of linear algebra",
  "youtubeId": "kYB8IZa5AuE",
  "searchQuery": "3Blue1Brown linear transformations and matrices essence of linear algebra"
}
```

```video
{
  "title": "Eigenvectors and eigenvalues",
  "source": "3Blue1Brown, Essence of linear algebra",
  "youtubeId": "PFDu9oVAE-g",
  "searchQuery": "3Blue1Brown eigenvectors and eigenvalues essence of linear algebra"
}
```

```video
{
  "title": "Singular Value Decomposition (SVD): Overview",
  "source": "Steve Brunton, University of Washington",
  "youtubeId": "gXbThCXjZFM",
  "searchQuery": "Steve Brunton singular value decomposition overview"
}
```

## Code thực hành

### Cột là ảnh của vector cơ sở, định thức là diện tích

```python title="Kiểm chứng công thức (1) và (2)"
import numpy as np


def det2(A: np.ndarray) -> float:
    """Định thức của ma trận (2, 2): ad - bc."""
    (a, b), (c, d) = A
    return a * d - b * c


def polygon_area(points: np.ndarray) -> float:
    """Diện tích có dấu của đa giác. points: (số đỉnh, 2)."""
    x, y = points.T  # mỗi mảng có shape (số đỉnh,)
    return 0.5 * np.sum(x * np.roll(y, -1) - y * np.roll(x, -1))


A = np.array([[2.0, 1.0], [1.0, 2.0]])
print("ảnh của e1:", A @ np.array([1.0, 0.0]))  # đúng bằng cột 0
print("ảnh của e2:", A @ np.array([0.0, 1.0]))  # đúng bằng cột 1

square = np.array([[0, 0], [1, 0], [1, 1], [0, 1]], dtype=float)
moved = square @ A.T  # mỗi hàng là một điểm nên nhân với A chuyển vị
print("diện tích sau biến đổi:", polygon_area(moved))
print("định thức:", det2(A), "| NumPy:", round(np.linalg.det(A), 6))
```

```output
ảnh của e1: [2. 1.]
ảnh của e2: [1. 2.]
diện tích sau biến đổi: 3.0
định thức: 3.0 | NumPy: 3.0
```

Chú ý dòng `square @ A.T`. Công thức viết $\mathbf{A}\mathbf{x}$ với $\mathbf{x}$ là cột, còn dữ liệu trong code xếp mỗi điểm thành một hàng, nên phải chuyển vị: $(\mathbf{A}\mathbf{x})^\top = \mathbf{x}^\top\mathbf{A}^\top$.

### Eigenvalue của ma trận hai nhân hai

```python title="Giải phương trình (4), đối chiếu với NumPy"
import cmath

import numpy as np


def eigenvalues2(A: np.ndarray) -> tuple[complex, complex]:
    """Nghiệm của lambda^2 - trace * lambda + det = 0."""
    trace = A[0, 0] + A[1, 1]
    det = A[0, 0] * A[1, 1] - A[0, 1] * A[1, 0]
    root = cmath.sqrt(trace**2 - 4 * det)  # cmath nhận cả số âm
    return (trace + root) / 2, (trace - root) / 2


angle = np.pi / 3  # 60 độ
cases = {
    "đối xứng": np.array([[2.0, 1.0], [1.0, 2.0]]),
    "suy biến": np.array([[1.0, 2.0], [0.5, 1.0]]),
    "xoay 60": np.array(
        [[np.cos(angle), -np.sin(angle)], [np.sin(angle), np.cos(angle)]]
    ),
}
for name, A in cases.items():
    mine = np.array(eigenvalues2(A))  # shape: (2,)
    reference = np.linalg.eigvals(A).astype(complex)
    same = np.allclose(np.sort_complex(mine), np.sort_complex(reference))
    print(f"{name}: {mine.round(3)} | khớp NumPy: {same}")
```

```output
đối xứng: [3.+0.j 1.+0.j] | khớp NumPy: True
suy biến: [2.+0.j 0.+0.j] | khớp NumPy: True
xoay 60: [0.5+0.866j 0.5-0.866j] | khớp NumPy: True
```

### Power iteration: tìm eigenvector bằng cách lặp

Công thức (5) gợi ý ngay một thuật toán: cứ nhân với $\mathbf{A}$ rồi chuẩn hóa độ dài, phương còn lại là eigenvector ứng với eigenvalue có trị tuyệt đối lớn nhất. Thuật toán PageRank ban đầu của Google dựa trên ý này.

```python title="Power iteration và bài toán hai gói dịch vụ"
import numpy as np


def power_iteration(
    A: np.ndarray, steps: int = 200, seed: int = 0
) -> tuple[float, np.ndarray]:
    """Eigenvalue lớn nhất theo trị tuyệt đối và eigenvector của nó."""
    rng = np.random.default_rng(seed)
    v = rng.normal(size=A.shape[0])  # hướng ban đầu ngẫu nhiên, (n,)
    for _ in range(steps):
        v = A @ v  # phương trội được khuếch đại nhiều nhất
        v /= np.linalg.norm(v)  # giữ độ dài bằng 1, tránh tràn số
    return float(v @ A @ v), v  # v dài 1 nên v^T A v chính là lambda


# Cột là trạng thái hiện tại, hàng là trạng thái tháng sau
P = np.array([[0.9, 0.3], [0.1, 0.7]])

state = np.array([900.0, 100.0])  # miễn phí, trả phí
for month in range(1, 13):
    state = P @ state
    if month in (1, 3, 12):
        print(f"tháng {month:2d}: {state.round(1)}")

value, vector = power_iteration(P)
share = vector / vector.sum()  # đổi độ dài để tổng bằng 1
print("lambda:", round(value, 6), "| tỉ lệ:", share.round(4))
print("mọi eigenvalue:", np.sort(np.linalg.eigvals(P)).round(4))
```

```output
tháng  1: [840. 160.]
tháng  3: [782.4 217.6]
tháng 12: [750.3 249.7]
lambda: 1.0 | tỉ lệ: [0.75 0.25]
mọi eigenvalue: [0.6 1. ]
```

### SVD để nén ma trận

```python title="Xấp xỉ rank thấp, công thức (6)"
import numpy as np

rng = np.random.default_rng(0)
# Bảng điểm (100 người, 40 phim) sinh từ 3 gu xem phim, cộng chút nhiễu
taste = rng.normal(size=(100, 3))  # mỗi người theo 3 gu
movies = rng.normal(size=(3, 40))  # mỗi phim theo 3 gu
A = taste @ movies + 0.1 * rng.normal(size=(100, 40))

U, s, Vt = np.linalg.svd(A, full_matrices=False)
print("shape:", U.shape, s.shape, Vt.shape)  # r = min(100, 40) = 40
print("singular value đầu:", s[:5].round(1))  # rơi mạnh sau số thứ 3

for k in (1, 3, 10):
    approx = U[:, :k] * s[:k] @ Vt[:k]  # (100, k) @ (k, 40)
    error = np.linalg.norm(A - approx) / np.linalg.norm(A)
    stored = k * (100 + 40 + 1)  # số con số phải lưu
    print(f"k = {k:2d}: sai số {error:.1%}, lưu {stored}/{A.size} số")

# Sigma^2 là eigenvalue của A^T A
eigenvalues = np.linalg.eigvalsh(A.T @ A)[::-1]  # đảo thành giảm dần
print("sigma^2 = eigenvalue:", np.allclose(s**2, eigenvalues))
```

```output
shape: (100, 40) (40,) (40, 40)
singular value đầu: [66.8 62.9 53.8  1.6  1.5]
k =  1: sai số 77.9%, lưu 141/4000 số
k =  3: sai số 5.6%, lưu 423/4000 số
k = 10: sai số 4.3%, lưu 1410/4000 số
sigma^2 = eigenvalue: True
```

Từ $k = 3$ trở đi, sai số gần như không giảm nữa: dữ liệu vốn chỉ có ba gu, phần còn lại là nhiễu. Đồ thị singular value "gãy" ở đâu thì số chiều thật của dữ liệu ở quanh đó.

## Bẫy thường gặp trong production

### Kiểm tra khả nghịch bằng định thức

`if np.linalg.det(A) == 0` là phép kiểm tra sai theo cả hai chiều. Định thức phụ thuộc đơn vị đo và số chiều, nên có thể cực nhỏ dù ma trận hoàn toàn ổn, và sai số làm tròn khiến nó hiếm khi bằng đúng 0. Thứ cần xem là **condition number** (số điều kiện) $\kappa = \sigma_{\mathrm{max}} / \sigma_{\mathrm{min}}$: cho biết sai số đầu vào có thể bị khuếch đại tối đa bao nhiêu lần.

```python title="Định thức đánh lừa, condition number thì không"
import numpy as np

fine = 0.1 * np.eye(100)  # chỉ co mọi trục 10 lần, đảo ngược dễ dàng
print(f"ổn:      det = {np.linalg.det(fine):.0e}, "
      f"cond = {np.linalg.cond(fine):.0f}")

risky = np.array([[1.0, 1.0], [1.0, 1.0 + 1e-10]])  # hai cột gần trùng
print(f"nguy hiểm: det = {np.linalg.det(risky):.0e}, "
      f"cond = {np.linalg.cond(risky):.0e}")
```

```output
ổn:      det = 1e-100, cond = 1
nguy hiểm: det = 1e-10, cond = 4e+10
```

Với `float64` có khoảng 16 chữ số, condition number cỡ $10^{10}$ nghĩa là bạn có thể mất tới 10 chữ số chính xác.

### Gọi `inv` để giải hệ phương trình

Công thức viết $\mathbf{A}^{-1}\mathbf{b}$, nhưng code nên viết `np.linalg.solve(A, b)`: nhanh hơn và thường chính xác hơn. Khi các cột có thể phụ thuộc nhau, dùng `np.linalg.lstsq`, vốn dựa trên SVD nên vẫn cho nghiệm hợp lý thay vì báo lỗi hoặc trả về số khổng lồ.

### Bẫy biến giả làm mất rank

Mã hóa one-hot giới tính thành hai cột "nam" và "nữ", rồi thêm một cột toàn số 1 cho bias. Hai cột đầu cộng lại đúng bằng cột thứ ba, nên ma trận có 3 cột nhưng rank 2. Hồi quy tuyến tính lúc này có vô số nghiệm: hệ số nhảy lung tung giữa các lần huấn luyện dù dự đoán không đổi, và mọi diễn giải kiểu "hệ số của nam là 3,2" đều vô nghĩa. Bỏ một cột (`drop="first"` trong `OneHotEncoder`), hoặc thêm regularization.

### Dùng `eig` cho ma trận hiệp phương sai

`np.linalg.eig` không biết ma trận đối xứng. Nó trả về eigenvalue **không theo thứ tự**, và sai số làm tròn có thể sinh ra số phức với phần ảo rất nhỏ. Hãy dùng `np.linalg.eigh`: nhanh hơn, luôn là số thực, sắp xếp **tăng dần**, tức thành phần quan trọng nhất nằm ở cột cuối. Ngoài ra, dấu của eigenvector là tùy ý. Nâng cấp thư viện có thể khiến đặc trưng PCA đổi dấu, và mô hình phía sau hỏng theo. Hãy lưu ma trận chiếu cùng mô hình, đừng tính lại lúc phục vụ.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "rnn-bung-no",
    "prompt": "Một mạng hồi quy đơn giản nhân trạng thái với cùng ma trận $\\mathbf{W}$ đối xứng ở mỗi bước. Eigenvalue lớn nhất của $\\mathbf{W}$ là 1,1. Sau 100 bước, thành phần theo eigenvector đó thay đổi thế nào?",
    "options": [
      { "text": "Tăng khoảng 10%", "explanation": "10% là mức tăng sau một bước. Các bước nhân dồn với nhau chứ không cộng lại." },
      { "text": "Tăng khoảng 110 lần", "explanation": "Đây là kết quả của 1,1 nhân 100, tức coi các bước là phép cộng. Công thức (5) dùng lũy thừa." },
      { "text": "Tăng khoảng 13.800 lần", "explanation": "Đúng. $1.1^{100} \\approx 13\\,781$. Chỉ hơn 1 một chút cũng đủ gây bùng nổ khi lặp nhiều bước, nên các mô hình chuỗi cần cơ chế như gradient clipping.", "correct": true },
      { "text": "Không đổi, vì $\\mathbf{W}$ đối xứng nên không làm thay đổi độ dài", "explanation": "Đối xứng chỉ bảo đảm eigenvalue thực và eigenvector vuông góc. Giữ nguyên độ dài là tính chất của ma trận trực giao." }
    ]
  },
  {
    "id": "he-so-nhay",
    "prompt": "Mỗi lần huấn luyện lại hồi quy tuyến tính trên dữ liệu gần giống nhau, hệ số của `dien_tich_m2` và `dien_tich_ft2` nhảy từ +500 sang -300, nhưng dự đoán gần như không đổi. Chẩn đoán nào hợp lý nhất?",
    "options": [
      { "text": "Mô hình overfit, cần thêm dữ liệu", "explanation": "Overfit làm dự đoán trên dữ liệu mới dao động. Ở đây dự đoán ổn định, chỉ cách chia hệ số giữa hai cột là không xác định." },
      { "text": "Hai cột gần phụ thuộc tuyến tính nên $\\mathbf{X}^\\top\\mathbf{X}$ có condition number rất lớn", "explanation": "Đúng. Tăng hệ số cột này và giảm cột kia theo tỉ lệ thích hợp cho cùng dự đoán. Bỏ một cột hoặc thêm L2 là hết.", "correct": true },
      { "text": "Learning rate quá lớn", "explanation": "Learning rate quá lớn làm loss dao động hoặc phân kỳ, và dự đoán sẽ đổi theo." },
      { "text": "Định thức của $\\mathbf{X}^\\top\\mathbf{X}$ âm nên nghiệm đổi dấu", "explanation": "$\\mathbf{X}^\\top\\mathbf{X}$ có mọi eigenvalue không âm nên định thức không thể âm." }
    ]
  },
  {
    "id": "chon-k",
    "prompt": "SVD của một ma trận `(1000, 200)` cho các singular value 90, 60, 45, 2, 1,9, 1,8, ... Bạn cần nén ma trận này. Lựa chọn nào hợp lý nhất?",
    "options": [
      { "text": "Giữ $k = 3$", "explanation": "Đúng. Singular value rơi mạnh từ 45 xuống 2 sau số thứ ba. Phần còn lại phẳng và nhỏ, giống nhiễu. Chỉ cần lưu 3·1201 = 3.603 số thay vì 200.000.", "correct": true },
      { "text": "Giữ $k = 200$ vì mọi singular value đều khác 0", "explanation": "Giữ hết thì tái tạo chính xác nhưng phải lưu nhiều hơn cả ma trận gốc, nên không nén được gì." },
      { "text": "Giữ $k = 1$ vì singular value đầu lớn nhất", "explanation": "Bỏ 60 và 45 làm mất phần lớn cấu trúc: tổng bình phương của chúng gần bằng 70% của $90^2$." }
    ]
  },
  {
    "id": "det-gan-0",
    "prompt": "Pipeline dừng với cảnh báo `det(A) = 1e-80, ma trận suy biến` cho ma trận hiệp phương sai 80 đặc trưng. `np.linalg.cond(A)` trả về 12. Nên làm gì?",
    "options": [
      { "text": "Bỏ bớt đặc trưng cho tới khi định thức lớn hơn", "explanation": "Condition number bằng 12 cho thấy không có đặc trưng nào thừa. Bỏ đi là mất thông tin mà không được gì." },
      { "text": "Đổi điều kiện kiểm tra sang condition number", "explanation": "Đúng. Định thức là tích của 80 eigenvalue. Nếu mỗi cái cỡ 0,1 thì tích là $10^{-80}$ dù ma trận rất dễ đảo ngược.", "correct": true },
      { "text": "Nhân $\\mathbf{A}$ với $10^{80}$ để định thức bằng 1", "explanation": "Nhân ma trận với $c$ làm định thức tăng $c^{80}$ lần, và cũng không đổi condition number. Vấn đề nằm ở phép kiểm tra." },
      { "text": "Chuyển sang `np.linalg.pinv` vì $\\mathbf{A}$ không có nghịch đảo", "explanation": "$\\mathbf{A}$ có nghịch đảo và còn rất ổn định. Giả nghịch đảo chỉ tốn thêm thời gian." }
    ]
  }
]
```

### Bài tập

Viết hàm `compress(W, energy)` nén ma trận trọng số `W` shape $(m \times n)$ thành hai ma trận `B` shape $(m \times k)$ và `C` shape $(k \times n)$ sao cho $\mathbf{W} \approx \mathbf{B}\mathbf{C}$. Chọn $k$ **nhỏ nhất** giữ được ít nhất tỉ lệ `energy` của tổng $\sum_i \sigma_i^2$. Báo lỗi nếu `energy` không nằm trong $(0, 1]$.

Đây là ý tưởng phía sau việc nén lớp tuyến tính và phía sau LoRA trong bài [LLM và fine-tuning](/lesson/llm-va-fine-tuning).

````solution title="Lời giải"
Tính tổng tích lũy của $\sigma_i^2$ rồi chia cho tổng cả dãy. Vì singular value đã sắp xếp giảm dần, vị trí đầu tiên đạt ngưỡng cho $k$ nhỏ nhất. Gộp $\boldsymbol{\Sigma}$ vào $\mathbf{U}$ để chỉ còn hai ma trận.

```python title="Nén ma trận trọng số bằng SVD"
import numpy as np


def compress(
    W: np.ndarray, energy: float
) -> tuple[np.ndarray, np.ndarray]:
    """W: (m, n) -> B: (m, k), C: (k, n) với W gần bằng B @ C."""
    if not 0 < energy <= 1:
        raise ValueError(f"energy phải nằm trong (0, 1]: {energy}")
    U, s, Vt = np.linalg.svd(W, full_matrices=False)
    kept = np.cumsum(s**2) / np.sum(s**2)  # tăng dần tới 1, shape: (r,)
    # Vị trí đầu tiên có kept >= energy; min phòng sai số làm tròn ở cuối
    k = min(int(np.searchsorted(kept, energy)) + 1, len(s))
    return U[:, :k] * s[:k], Vt[:k]


rng = np.random.default_rng(0)
W = rng.normal(size=(256, 8)) @ rng.normal(size=(8, 128))  # rank 8
W += 0.05 * rng.normal(size=W.shape)  # nhiễu nhỏ làm rank thành 128

B, C = compress(W, energy=0.99)
error = np.linalg.norm(W - B @ C) ** 2 / np.linalg.norm(W) ** 2
print("B, C:", B.shape, C.shape)
print("phần năng lượng mất dưới 1%:", error < 0.01)
print(f"số tham số còn {(B.size + C.size) / W.size:.1%}")
```

```output
B, C: (256, 8) (8, 128)
phần năng lượng mất dưới 1%: True
số tham số còn 9.4%
```

Phần năng lượng mất đi đúng bằng $1 - \sum_{i \le k}\sigma_i^2 / \sum_i \sigma_i^2$. Khi phục vụ, tính `B @ (C @ x)` chứ không nhân `B @ C` trước, nếu không bạn mất luôn lợi ích về tốc độ.
````

### Mang theo sang bài sau

- Đọc ma trận theo cột: mỗi cột cho biết một vector cơ sở đi về đâu.
- Eigenvector là phương không đổi. Khi lặp lại nhiều lần, eigenvalue có trị tuyệt đối lớn nhất quyết định kết quả.
- Dùng condition number, `solve` và `eigh` thay cho định thức, `inv` và `eig`.

Bài tiếp theo, [Đạo hàm, gradient và chain rule](/lesson/dao-ham-gradient-chain-rule), chuyển sang câu hỏi: đổi đầu vào một chút thì đầu ra đổi bao nhiêu?
