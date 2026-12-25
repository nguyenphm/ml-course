## Trực giác

Một dịch vụ phim biết ba điều về mỗi bộ phim: mức hành động, mức hài và mức lãng mạn, chấm từ 0 tới 5. Với mỗi người xem, nó cũng biết họ thích ba thứ đó tới đâu. Tối nay nên gợi ý phim nào?

| | Hành động | Hài | Lãng mạn |
|---|---|---|---|
| Sở thích của An | 5 | 1 | 0 |
| Phim A | 4 | 1 | 0 |
| Phim B | 0 | 2 | 5 |

Cách chấm điểm tự nhiên là nhân từng cặp rồi cộng lại. Phim A được $5 \cdot 4 + 1 \cdot 1 + 0 \cdot 0 = 21$, phim B được $5 \cdot 0 + 1 \cdot 2 + 0 \cdot 5 = 2$. An nên xem phim A.

Bạn vừa làm ba việc mà gần như mọi mô hình ML đều làm:

1. **Biến đối tượng thành danh sách số.** Danh sách đó là một **vector**. Một câu văn, một tấm ảnh hay một khách hàng đều có thể thành vector.
2. **Đo hai vector hợp nhau tới đâu** bằng một con số. Phép nhân rồi cộng ở trên là **tích vô hướng** (dot product).
3. **Làm việc đó cho hàng loạt cặp cùng lúc.** Xếp các vector thành bảng, ta có **ma trận** (matrix), và phép nhân ma trận chính là rất nhiều tích vô hướng tính một lượt.

Nhưng cách chấm điểm này có một điểm yếu. Giả sử có phim C với các mức $(5, 5, 5)$, tức là cái gì cũng nhiều. Điểm của nó là 30, cao hơn phim A, dù nó không thật sự hợp gu An hơn. Tích vô hướng trộn hai thứ vào nhau: hai vector **cùng hướng** tới đâu, và chúng **dài** tới đâu. Phần toán dưới đây tách hai thứ đó ra.

## Nền tảng toán học

### Vector và độ dài

Một vector $\mathbf{x} \in \mathbb{R}^{d}$ là $d$ số thực xếp theo thứ tự. Có hai cách nhìn, và bạn nên dùng được cả hai: một **điểm** trong không gian $d$ chiều, hoặc một **mũi tên** từ gốc tọa độ tới điểm đó. Theo quy ước của khóa học, vector là cột.

**Norm** (chuẩn) đo độ dài của vector. Hai loại hay gặp nhất là

$$
\lVert \mathbf{x} \rVert_2 = \sqrt{\sum_{j=1}^{d} x_j^2},
\qquad
\lVert \mathbf{x} \rVert_1 = \sum_{j=1}^{d} \lvert x_j \rvert
\tag{1}
$$

- $\mathbf{x}$: $(d)$; $x_j$ là thành phần thứ $j$, một vô hướng. Cả hai norm đều là vô hướng không âm.
- $\lVert \cdot \rVert_2$ là độ dài theo đường chim bay, tức định lý Pythagoras mở rộng ra $d$ chiều.
- $\lVert \cdot \rVert_1$ là quãng đường khi chỉ được đi theo các trục, như đi taxi trong thành phố ô bàn cờ.

Với $\mathbf{x} = (3, -4)$, ta có $\lVert \mathbf{x} \rVert_2 = 5$ và $\lVert \mathbf{x} \rVert_1 = 7$. Khoảng cách giữa hai điểm $\mathbf{a}$ và $\mathbf{b}$ là norm của hiệu, $\lVert \mathbf{a} - \mathbf{b} \rVert_2$.

### Tích vô hướng: đại số và hình học là một

$$
\mathbf{a}^\top \mathbf{b} = \sum_{j=1}^{d} a_j b_j = \lVert \mathbf{a} \rVert_2 \, \lVert \mathbf{b} \rVert_2 \cos\theta
\tag{2}
$$

- $\mathbf{a}, \mathbf{b}$: $(d)$. Kết quả là một vô hướng.
- $\mathbf{a}^\top$ là $\mathbf{a}$ viết thành hàng, shape $(1 \times d)$. Khi đó $(1 \times d)(d \times 1) = (1 \times 1)$.
- $\theta$: góc giữa hai mũi tên.

Vế giữa cho biết cách tính, vế phải cho biết ý nghĩa. Vì sao chúng bằng nhau? Khai triển bình phương khoảng cách, ta có $\lVert \mathbf{a} - \mathbf{b} \rVert_2^2 = \lVert \mathbf{a} \rVert_2^2 + \lVert \mathbf{b} \rVert_2^2 - 2\,\mathbf{a}^\top\mathbf{b}$. Định lý cosin cho tam giác có hai cạnh $\mathbf{a}$ và $\mathbf{b}$ nói rằng cũng đại lượng đó bằng $\lVert \mathbf{a} \rVert_2^2 + \lVert \mathbf{b} \rVert_2^2 - 2 \lVert \mathbf{a} \rVert_2 \lVert \mathbf{b} \rVert_2 \cos\theta$. So sánh hai vế là xong.

Dấu của tích vô hướng cho biết ngay quan hệ về hướng: dương là góc nhọn, âm là góc tù, bằng 0 là **vuông góc** (orthogonal).

### Cosine similarity: chỉ giữ lại hướng

Chia (2) cho hai độ dài, phần độ dài biến mất:

$$
\cos(\mathbf{a}, \mathbf{b}) = \frac{\mathbf{a}^\top \mathbf{b}}{\lVert \mathbf{a} \rVert_2 \, \lVert \mathbf{b} \rVert_2} \in [-1, 1]
\tag{3}
$$

Đây là lời giải cho phim C. Tính ra, cosine của An với phim A là 0,999, còn với phim C chỉ khoảng 0,68.

Nếu hai vector đã được chuẩn hóa về độ dài 1 thì $\lVert \mathbf{a} - \mathbf{b} \rVert_2^2 = 2 - 2\cos\theta$. Hệ quả: trên vector đã chuẩn hóa, xếp hạng theo cosine, theo tích vô hướng và theo khoảng cách cho **cùng một thứ tự**. Vì vậy nhiều hệ thống tìm kiếm vector chuẩn hóa embedding trước rồi chỉ tính tích vô hướng cho nhanh.

### Phép chiếu

Hình chiếu của $\mathbf{a}$ lên phương của $\mathbf{b}$ là phần của $\mathbf{a}$ nằm dọc theo $\mathbf{b}$:

$$
\operatorname{proj}_{\mathbf{b}}(\mathbf{a}) = \frac{\mathbf{a}^\top \mathbf{b}}{\mathbf{b}^\top \mathbf{b}} \, \mathbf{b}
\tag{4}
$$

- Phân số là vô hướng, còn $\mathbf{b}$ và kết quả có shape $(d)$.
- Phần dư $\mathbf{a} - \operatorname{proj}_{\mathbf{b}}(\mathbf{a})$ luôn vuông góc với $\mathbf{b}$.

Ý "tách thành phần dọc theo một hướng và phần dư vuông góc" sẽ trở lại trong [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh) và [PCA](/lesson/kmeans-va-pca).

### Nhân ma trận: đọc theo shape

Cho $\mathbf{A}$: $(m \times k)$ và $\mathbf{B}$: $(k \times n)$. Tích $\mathbf{C} = \mathbf{A}\mathbf{B}$ có shape $(m \times n)$ với

$$
C_{ij} = \sum_{p=1}^{k} A_{ip} B_{pj} = \mathbf{a}_i^\top \mathbf{b}_j
\tag{5}
$$

- $\mathbf{a}_i$: $(k)$, hàng $i$ của $\mathbf{A}$ viết dạng cột. $\mathbf{b}_j$: $(k)$, cột $j$ của $\mathbf{B}$.
- Hai chiều ở giữa phải bằng nhau và biến mất: $(m \times k)(k \times n) = (m \times n)$.

Cùng một phép nhân có ba cách đọc, mỗi cách hữu ích ở một chỗ:

| Cách đọc | Nội dung | Dùng khi |
|---|---|---|
| Từng ô | $C_{ij}$ là tích vô hướng của hàng $i$ và cột $j$ | Tính điểm cho mọi cặp, như attention |
| Từng cột | Cột $j$ của $\mathbf{C}$ là tổ hợp các cột của $\mathbf{A}$ với hệ số lấy từ cột $j$ của $\mathbf{B}$ | Hiểu mô hình tuyến tính |
| Tổng các tích ngoài | $\mathbf{C}$ là tổng của $k$ ma trận, mỗi ma trận là cột $p$ của $\mathbf{A}$ nhân hàng $p$ của $\mathbf{B}$ | Xấp xỉ hạng thấp, LoRA |

Ba tính chất cần nhớ:

$$
\mathbf{A}\mathbf{B} \neq \mathbf{B}\mathbf{A},
\qquad
(\mathbf{A}\mathbf{B})\mathbf{C} = \mathbf{A}(\mathbf{B}\mathbf{C}),
\qquad
(\mathbf{A}\mathbf{B})^\top = \mathbf{B}^\top \mathbf{A}^\top
\tag{6}
$$

Tính chất đầu nghĩa là nói chung không đổi chỗ được. Tính chất cuối đảo thứ tự vì shape bắt buộc: $\mathbf{A}\mathbf{B}$ là $(m \times n)$ nên chuyển vị là $(n \times m)$, và chỉ có $(n \times k)(k \times m)$ mới cho ra shape đó.

### Chi phí phụ thuộc thứ tự nhân

Theo (5), nhân $(m \times k)$ với $(k \times n)$ tốn $m \cdot k \cdot n$ phép nhân số. Tính kết hợp bảo đảm kết quả giống nhau dù đặt ngoặc ở đâu, nhưng chi phí thì không giống. Với $\mathbf{A}, \mathbf{B}$: $(1000 \times 1000)$ và $\mathbf{x}$: $(1000)$, tính $(\mathbf{A}\mathbf{B})\mathbf{x}$ tốn khoảng một tỉ phép nhân, còn $\mathbf{A}(\mathbf{B}\mathbf{x})$ chỉ tốn hai triệu.

### Hai ma trận tạo từ dữ liệu

Với $\mathbf{X}$: $(n \times d)$, mỗi hàng là một mẫu:

- $\mathbf{X}\mathbf{X}^\top$: $(n \times n)$, ô $(i, j)$ là độ hợp nhau của **mẫu** $i$ và **mẫu** $j$.
- $\mathbf{X}^\top\mathbf{X}$: $(d \times d)$, ô $(i, j)$ cho biết **đặc trưng** $i$ và **đặc trưng** $j$ biến thiên cùng nhau ra sao.

Nhìn shape là biết mình đang so sánh cái gì với cái gì.

## Trực quan hóa và video

![Bên trái: vector a và hình chiếu của nó lên b, phần dư vuông góc với b. Bên phải: ba vector so với cùng một vector q, góc nhọn cho tích dương, góc vuông cho 0, góc tù cho tích âm.](/images/tich-vo-huong.svg)

Hình trái là công thức (4): mũi tên $\mathbf{a}$ tách thành phần nằm trên $\mathbf{b}$ và phần dư vuông góc. Hình phải cho thấy vì sao dấu của tích vô hướng chỉ phụ thuộc vào góc.

**Tự thử:** đoán trước rồi mới tính.

1. Trong hình trái, nếu kéo dài $\mathbf{b}$ gấp đôi thì hình chiếu có đổi không? Kiểm tra bằng công thức (4).
2. Trong hình phải, nhân $\mathbf{q}$ với 3. Tích vô hướng nào đổi, cosine nào đổi?
3. Mở [Playground](/playground?id=linear-transform) và chọn "Xoay 60°". Góc giữa î và ĵ trước và sau khi xoay có bằng nhau không? Bài sau giải thích phép này.

### Video tham khảo

```video
{
  "title": "Dot products and duality",
  "source": "3Blue1Brown, Essence of linear algebra",
  "youtubeId": "LyGKycYT2v0",
  "searchQuery": "3Blue1Brown dot products and duality essence of linear algebra"
}
```

```video
{
  "title": "Matrix multiplication as composition",
  "source": "3Blue1Brown, Essence of linear algebra",
  "youtubeId": "XkY2DOUCWMU",
  "searchQuery": "3Blue1Brown matrix multiplication as composition essence of linear algebra"
}
```

## Code thực hành

### Tích vô hướng, norm và cosine từ đầu

```python title="Công thức (1), (2), (3) trên bài toán gợi ý phim"
import math

import numpy as np


def dot(a: list[float], b: list[float]) -> float:
    """Nhân từng cặp rồi cộng lại, công thức (2)."""
    if len(a) != len(b):  # zip sẽ âm thầm bỏ phần thừa nếu không kiểm tra
        raise ValueError(f"độ dài khác nhau: {len(a)} và {len(b)}")
    return sum(x * y for x, y in zip(a, b))


def norm(a: list[float]) -> float:
    """Norm L2 là căn của tích vô hướng với chính nó."""
    return math.sqrt(dot(a, a))


def cosine(a: list[float], b: list[float]) -> float:
    """Công thức (3). Không dùng được khi có vector toàn số 0."""
    return dot(a, b) / (norm(a) * norm(b))


an = [5.0, 1.0, 0.0]  # hành động, hài, lãng mạn
movies = {"A": [4.0, 1.0, 0.0], "B": [0.0, 2.0, 5.0], "C": [5.0, 5.0, 5.0]}
for name, movie in movies.items():
    print(f"{name}: dot = {dot(an, movie):4.0f}, "
          f"cosine = {cosine(an, movie):.3f}")

# Đối chiếu với NumPy trên phim C
u, v = np.array(an), np.array(movies["C"])  # shape: (3,), (3,)
reference = u @ v / (np.linalg.norm(u) * np.linalg.norm(v))
print("khớp NumPy:", math.isclose(cosine(an, movies["C"]), reference))
```

```output
A: dot =   21, cosine = 0.999
B: dot =    2, cosine = 0.073
C: dot =   30, cosine = 0.679
khớp NumPy: True
```

Theo tích vô hướng, phim C đứng đầu. Theo cosine, phim A đứng đầu. Không có cách nào "đúng" tuyệt đối: nếu độ dài của vector mang ý nghĩa, chẳng hạn mức phổ biến của phim, bạn có thể muốn giữ nó lại.

### Phép chiếu và phần dư vuông góc

```python title="Công thức (4)"
import numpy as np


def project(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    """Phần của a nằm dọc theo b. Cả hai có shape (d,)."""
    return (a @ b) / (b @ b) * b  # vô hướng * (d,) -> (d,)


a = np.array([2.0, 3.0])
b = np.array([4.0, 1.0])
along = project(a, b)  # phần dọc theo b
residual = a - along  # phần dư
print("dọc theo b:", along.round(3))
print("phần dư:   ", residual.round(3))
print("vuông góc với b:", np.isclose(residual @ b, 0.0))
print("b dài gấp đôi:", project(a, 2 * b).round(3))  # không đổi
```

```output
dọc theo b: [2.588 0.647]
phần dư:    [-0.588  2.353]
vuông góc với b: True
b dài gấp đôi: [2.588 0.647]
```

### Nhân ma trận theo ba cách đọc

```python title="Cùng một kết quả, ba góc nhìn"
import numpy as np


def matmul_entries(A: np.ndarray, B: np.ndarray) -> np.ndarray:
    """Từng ô: C[i, j] = hàng i của A nhân vô hướng cột j của B."""
    m, k = A.shape
    k2, n = B.shape
    if k != k2:  # hai chiều ở giữa phải khớp
        raise ValueError(f"không nhân được {A.shape} với {B.shape}")
    C = np.zeros((m, n))
    for i in range(m):
        for j in range(n):
            for p in range(k):
                C[i, j] += A[i, p] * B[p, j]
    return C


def matmul_columns(A: np.ndarray, B: np.ndarray) -> np.ndarray:
    """Từng cột: mỗi cột của C là tổ hợp các cột của A."""
    columns = [A @ B[:, j] for j in range(B.shape[1])]  # mỗi cột: (m,)
    return np.stack(columns, axis=1)  # shape: (m, n)


def matmul_outer(A: np.ndarray, B: np.ndarray) -> np.ndarray:
    """Tổng k tích ngoài, mỗi tích có shape (m, n)."""
    return sum(np.outer(A[:, p], B[p]) for p in range(A.shape[1]))


rng = np.random.default_rng(0)
A = rng.normal(size=(4, 3))  # m = 4, k = 3
B = rng.normal(size=(3, 2))  # k = 3, n = 2
for function in (matmul_entries, matmul_columns, matmul_outer):
    C = function(A, B)
    print(function.__name__, C.shape, np.allclose(C, A @ B))

print("(AB)^T = B^T A^T:", np.allclose((A @ B).T, B.T @ A.T))
```

```output
matmul_entries (4, 2) True
matmul_columns (4, 2) True
matmul_outer (4, 2) True
(AB)^T = B^T A^T: True
```

### Độ giống nhau giữa mọi cặp mẫu

```python title="Ma trận cosine, đối chiếu với scikit-learn"
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity


def cosine_matrix(X: np.ndarray) -> np.ndarray:
    """X: (n, d) -> (n, n), mọi cặp hàng của X."""
    lengths = np.linalg.norm(X, axis=1, keepdims=True)  # shape: (n, 1)
    unit = X / np.maximum(lengths, 1e-12)  # mỗi hàng dài 1, (n, d)
    return unit @ unit.T  # (n, d) @ (d, n) -> (n, n)


X = np.array([[5.0, 1.0, 0.0], [4.0, 1.0, 0.0], [0.0, 2.0, 5.0]])
S = cosine_matrix(X)
print(S.round(3))
print("đối xứng:", np.allclose(S, S.T))
print("khớp sklearn:", np.allclose(S, cosine_similarity(X)))

# Với vector dài 1: bình phương khoảng cách = 2 - 2 cos
unit = X / np.linalg.norm(X, axis=1, keepdims=True)
sq_dist = ((unit[0] - unit[2]) ** 2).sum()
print("2 - 2cos:", np.isclose(sq_dist, 2 - 2 * S[0, 2]))
```

```output
[[1.    0.999 0.073]
 [0.999 1.    0.09 ]
 [0.073 0.09  1.   ]]
đối xứng: True
khớp sklearn: True
2 - 2cos: True
```

Đường chéo bằng 1 vì mỗi vector cùng hướng với chính nó. Đây là phép kiểm tra nhanh mỗi khi bạn tự viết ma trận độ giống nhau.

### Đếm phép nhân trước khi chạy

```python title="Đặt ngoặc ở đâu thì rẻ?"
import numpy as np


def cost(left: tuple[int, int], right: tuple[int, int]) -> int:
    """Số phép nhân khi nhân (m, k) với (k, n)."""
    m, k = left
    k2, n = right
    assert k == k2, "hai chiều ở giữa phải khớp"
    return m * k * n


d = 1000
square, column = (d, d), (d, 1)
print("(AB)x:", f"{cost(square, square) + cost(square, column):,}")
print("A(Bx):", f"{cost(square, column) + cost(square, column):,}")

rng = np.random.default_rng(0)
A, B = rng.normal(size=(2, 50, 50))  # hai ma trận (50, 50)
x = rng.normal(size=50)
print("cùng kết quả:", np.allclose((A @ B) @ x, A @ (B @ x)))
```

```output
(AB)x: 1,001,000,000
A(Bx): 2,000,000
cùng kết quả: True
```

## Bẫy thường gặp trong production

### Dùng `*` khi muốn `@`

Trong NumPy và PyTorch, `*` là nhân từng phần tử, `@` mới là nhân ma trận. Khi cả hai ma trận đều vuông, dùng nhầm vẫn cho ra đúng shape và không có lỗi nào.

```python title="Đúng shape, sai kết quả"
import numpy as np

A = np.array([[1, 2], [3, 4]])
swap = np.array([[0, 1], [1, 0]])  # nhân bên phải sẽ đổi chỗ hai cột
print("A * swap:", (A * swap).tolist())  # chỉ là nhân từng ô
print("A @ swap:", (A @ swap).tolist())  # đổi chỗ hai cột của A

v = np.array([1.0, 2.0, 3.0])  # shape: (3,)
print("v.T:", v.T.shape)  # chuyển vị mảng một chiều không làm gì cả
print("v @ v.T:", v @ v.T)  # vẫn là tích vô hướng
print("tích ngoài:", np.outer(v, v).shape)
```

```output
A * swap: [[0, 2], [3, 0]]
A @ swap: [[2, 1], [4, 3]]
v.T: (3,)
v @ v.T: 14.0
tích ngoài: (3, 3)
```

Nửa sau là một biến thể của cùng loại lỗi: `v.T` với mảng một chiều vẫn có shape `(3,)`. Muốn có ma trận $(3 \times 3)$, dùng `np.outer(v, v)` hoặc `v[:, None] @ v[None, :]`. Khi viết unit test cho code có ma trận, luôn chọn các chiều **khác nhau** (4, 3, 2 thay vì 3, 3, 3) để lỗi kiểu này lộ ra ngay.

### Đơn vị đo quyết định ai giống ai

Khách hàng được mô tả bằng tuổi và thu nhập tính bằng đồng: $(25, 20\,000\,000)$. Khi tính khoảng cách hay cosine, thu nhập lớn hơn hàng triệu lần nên tuổi gần như không tồn tại. Đổi thu nhập sang triệu đồng thì danh sách "khách hàng giống nhất" đổi theo, dù không ai thay đổi gì. Hãy chuẩn hóa từng đặc trưng trước, như trong bài [NumPy và vectorization](/lesson/numpy-va-vectorization), và lưu lại các hằng số chuẩn hóa để dùng khi phục vụ.

### Index dùng tích vô hướng, embedding chưa chuẩn hóa

Nhiều cơ sở dữ liệu vector cho chọn metric là cosine, inner product hoặc L2. Nếu chọn inner product mà embedding chưa có độ dài 1, các vector dài sẽ xuất hiện trong kết quả của mọi truy vấn, đúng kiểu phim C. Triệu chứng là vài tài liệu "nổi tiếng" lặp lại khắp nơi. Kiểm tra bằng cách in vài giá trị `np.linalg.norm(embeddings, axis=1)`, rồi chuẩn hóa **cả** tài liệu lẫn truy vấn bằng cùng một đoạn code.

### Tràn số khi embedding được nén về int8

Embedding nén `int8` tiết kiệm bộ nhớ bốn lần so với `float32`, nhưng tích vô hướng tính thẳng trên `int8` sẽ tràn vì mỗi tích có thể lên tới $127^2 = 16\,129$ trong khi `int8` chỉ chứa tới 127.

```python title="Tích vô hướng trên int8"
import numpy as np

q = np.array([100, 100, 100], dtype=np.int8)
print("sai:", q @ q)  # quay vòng trong khoảng -128..127
wide = q.astype(np.int32)  # mở rộng kiểu trước khi nhân
print("đúng:", wide @ wide)
```

```output
sai: 48
đúng: 30000
```

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "tai-lieu-lap-lai",
    "prompt": "Hệ thống tìm kiếm ngữ nghĩa trả về cùng ba tài liệu dài cho gần như mọi truy vấn. Index đang dùng inner product. Bạn kiểm tra gì trước?",
    "options": [
      { "text": "Norm của các embedding trong index", "explanation": "Đúng. Inner product tỉ lệ với độ dài vector. Nếu ba tài liệu đó có norm lớn bất thường, chúng thắng ở mọi truy vấn cùng phía. Chuẩn hóa về độ dài 1 sẽ loại yếu tố này.", "correct": true },
      { "text": "Số chiều của embedding, vì có thể quá nhỏ", "explanation": "Số chiều nhỏ làm kết quả kém chính xác nói chung, nhưng không giải thích vì sao luôn là đúng ba tài liệu đó." },
      { "text": "Thứ tự nhân trong `Q @ X.T`", "explanation": "Sai thứ tự sẽ báo lỗi shape hoặc cho điểm vô nghĩa ở mọi nơi, không tạo ra một nhóm nhỏ luôn đứng đầu." },
      { "text": "Đổi inner product sang khoảng cách L1", "explanation": "Đổi metric trước khi biết nguyên nhân chỉ che triệu chứng, và L1 cũng bị độ dài của vector ảnh hưởng." }
    ]
  },
  {
    "id": "xtx-hay-xxt",
    "prompt": "`X` có shape `(10000, 50)`: 10.000 khách hàng, 50 đặc trưng. Bạn muốn biết những **đặc trưng** nào gần như trùng lặp nhau. Sau khi chuẩn hóa từng cột, nên tính gì?",
    "options": [
      { "text": "`X @ X.T`", "explanation": "Kết quả có shape `(10000, 10000)`: so khách hàng với khách hàng, sai đối tượng và tốn 800 MB ở `float64`." },
      { "text": "`X.T @ X`", "explanation": "Đúng. Shape `(50, 10000) @ (10000, 50)` cho `(50, 50)`, mỗi ô so một cặp đặc trưng. Sau khi chuẩn hóa cột và chia cho n, đây chính là ma trận tương quan.", "correct": true },
      { "text": "`X * X`", "explanation": "Đây là bình phương từng phần tử, shape vẫn `(10000, 50)`, không so sánh cặp nào cả." }
    ]
  },
  {
    "id": "thu-tu-lora",
    "prompt": "Trong LoRA, đầu ra được cộng thêm `B @ A @ x` với `B`: `(4096, 8)`, `A`: `(8, 4096)`, `x`: `(4096,)`. Đồng nghiệp viết `(B @ A) @ x` và thấy chậm hơn hẳn. Vì sao?",
    "options": [
      { "text": "Vì hai cách cho kết quả khác nhau nên phải tính lại", "explanation": "Phép nhân ma trận có tính kết hợp, nên hai cách bằng nhau, chỉ lệch ở mức sai số làm tròn." },
      { "text": "Vì `@` trong Python tính từ phải sang trái", "explanation": "Ngược lại, `@` tính từ trái sang phải. Chính vì thế `B @ A @ x` không ngoặc cũng rơi vào cách chậm." },
      { "text": "Vì `B @ A` tạo ma trận `(4096, 4096)`, tốn khoảng 134 triệu phép nhân thay vì 65 nghìn", "explanation": "Đúng. `B @ A` tốn 4096·8·4096 phép nhân. Viết `B @ (A @ x)` chỉ tốn 8·4096 + 4096·8 = 65.536 phép và không tạo ma trận lớn.", "correct": true },
      { "text": "Vì `A` và `B` không vuông nên không chạy song song được", "explanation": "Thư viện BLAS song song hóa ma trận chữ nhật bình thường. Vấn đề là số phép tính và cỡ kết quả trung gian." }
    ]
  },
  {
    "id": "cosine-am",
    "prompt": "Hai embedding có cosine bằng 0. Kết luận nào chắc chắn đúng?",
    "options": [
      { "text": "Hai văn bản có nghĩa trái ngược nhau", "explanation": "Hướng ngược nhau ứng với cosine gần -1. Ngay cả khi đó, 'trái nghĩa' vẫn tùy vào cách mô hình được huấn luyện." },
      { "text": "Hình chiếu của vector này lên phương của vector kia là vector 0", "explanation": "Đúng. Cosine bằng 0 nghĩa là tích vô hướng bằng 0, nên theo công thức (4) hình chiếu của vector này lên vector kia là vector 0.", "correct": true },
      { "text": "Khoảng cách giữa hai vector là lớn nhất có thể", "explanation": "Với vector dài 1, bình phương khoảng cách bằng 2 khi cosine bằng 0, nhưng lên tới 4 khi cosine bằng -1." },
      { "text": "Ít nhất một vector là vector 0", "explanation": "Vector 0 làm cosine không xác định (chia cho 0), chứ không phải bằng 0. Hai vector khác 0 mà vuông góc là đủ." }
    ]
  }
]
```

### Bài tập

Trong một bộ embedding, bạn tìm ra hướng $\mathbf{u}$ thể hiện "độ dài của văn bản", thứ bạn không muốn ảnh hưởng tới tìm kiếm. Viết hàm `remove_direction(X, u)` loại bỏ thành phần dọc theo $\mathbf{u}$ khỏi **mọi hàng** của `X` shape $(n \times d)$, trả về ma trận cùng shape.

Yêu cầu: không dùng vòng lặp, không tạo ma trận $(d \times d)$, và không giả định $\mathbf{u}$ có độ dài 1.

````solution title="Lời giải"
Áp dụng công thức (4) cho từng hàng $\mathbf{x}_i$: trừ đi hình chiếu của nó lên $\mathbf{u}$. Gộp mọi hàng lại, với $\hat{\mathbf{u}} = \mathbf{u} / \lVert \mathbf{u} \rVert_2$:

$$
\mathbf{X}' = \mathbf{X} - (\mathbf{X}\hat{\mathbf{u}})\,\hat{\mathbf{u}}^\top
$$

- $\mathbf{X}\hat{\mathbf{u}}$: $(n \times d)(d) = (n)$, hệ số chiếu của từng hàng.
- Tích ngoài của vector $(n)$ và vector $(d)$ có shape $(n \times d)$, trừ được cho $\mathbf{X}$.

```python title="Loại bỏ một hướng khỏi embedding"
import numpy as np


def remove_direction(X: np.ndarray, u: np.ndarray) -> np.ndarray:
    """X: (n, d), u: (d,) -> (n, d), mọi hàng vuông góc với u."""
    length = np.linalg.norm(u)
    if length == 0:  # vector 0 không chỉ hướng nào
        raise ValueError("u phải khác vector 0")
    unit = u / length  # shape: (d,)
    coefficients = X @ unit  # shape: (n,)
    return X - np.outer(coefficients, unit)  # (n, d) - (n, d)


rng = np.random.default_rng(0)
X = rng.normal(size=(5, 4))
u = np.array([1.0, 2.0, 0.0, -1.0])
cleaned = remove_direction(X, u)
print("shape:", cleaned.shape)
print("vuông góc với u:", np.allclose(cleaned @ u, 0.0))
again = remove_direction(cleaned, u)  # làm lần nữa không đổi gì
print("làm lại không đổi:", np.allclose(again, cleaned))
```

```output
shape: (5, 4)
vuông góc với u: True
làm lại không đổi: True
```

Cách khác là nhân với $\mathbf{I} - \hat{\mathbf{u}}\hat{\mathbf{u}}^\top$ shape $(d \times d)$. Kết quả giống hệt, nhưng tốn $n \cdot d^2$ phép nhân thay vì khoảng $2nd$. Đây lại là chuyện đặt ngoặc ở đâu.
````

### Mang theo sang bài sau

- Tích vô hướng bằng hai độ dài nhân với cosine của góc. Muốn chỉ so hướng thì chuẩn hóa trước.
- Khi nhân ma trận, hai chiều ở giữa phải khớp và biến mất.
- Đặt ngoặc khác nhau cho cùng kết quả với chi phí có thể chênh hàng trăm lần.

Bài tiếp theo, [Biến đổi tuyến tính, định thức và eigenvector](/lesson/bien-doi-tuyen-tinh-va-eigenvector), nhìn ma trận như một phép di chuyển cả không gian.
