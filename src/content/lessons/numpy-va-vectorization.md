## Trực giác

Bạn đi siêu thị mua 100 món. Cách một: cầm từng món ra quầy, xếp hàng, chào, quét mã, trả tiền, lấy hóa đơn, rồi quay vào lấy món tiếp theo. Cách hai: bỏ cả 100 món vào xe đẩy và ra quầy một lần.

Vòng `for` của Python làm theo cách một. Mỗi lần nhân hai số, Python phải tìm xem hai số nằm ở đâu, chúng thuộc kiểu gì, nên dùng phép nhân nào, rồi tạo một chỗ mới để cất kết quả. Phép nhân thật chỉ là phần rất nhỏ trong cả chuỗi thủ tục đó.

**NumPy** làm theo cách hai. Nó là thư viện tính toán mà gần như mọi thư viện ML khác xây lên trên. Nó nhanh nhờ hai quyết định:

1. **Mọi số cùng một kiểu và nằm sát nhau trong bộ nhớ**, như trứng trong vỉ. Chỉ cần hỏi kiểu một lần cho cả vỉ. Còn `list` của Python giống một tờ giấy ghi địa chỉ: mỗi số ở một nhà khác nhau, phải chạy tới từng nhà.
2. **Vòng lặp chạy bằng code C đã biên dịch sẵn**, mỗi lệnh của CPU xử lý được vài số cùng lúc.

Cách viết code tận dụng điều này gọi là **vectorization** (vector hóa): nói cho máy biết phép tính trên *cả mảng*, thay vì trên từng số. Trước đây bạn viết hai vòng `for` lồng nhau, giờ bạn viết một dòng.

```video
{
  "title": "[DS] Numpy cơ bản (Broadcasting)",
  "source": "Đỗ Phúc Hảo",
  "youtubeId": "Kwd7tzd7p3E",
  "searchQuery": "Đỗ Phúc Hảo [DS] Numpy cơ bản (Broadcasting)",
  "length": "21:35",
  "lang": "vi",
  "note": "NumPy từ đầu bằng tiếng Việt, có phần broadcasting mà bài này sẽ dùng nhiều."
}
```

Đổi lại, bạn phải luôn biết **shape** (hình dạng) của mảng: nó có mấy hàng, mấy cột. Phần lớn lỗi trong code ML là lỗi shape, và loại nguy hiểm nhất là loại không báo lỗi gì cả.

## Nền tảng toán học

### Một bảng số thật ra là một dãy số dài

Bảng điểm của 3 học sinh, mỗi người 4 môn, là một mảng có shape $(3, 4)$: 3 hàng, 4 cột. Mỗi chiều như vậy gọi là một **axis** (trục). Trục 0 chạy dọc theo các hàng, trục 1 chạy ngang theo các cột.

Nhưng RAM không có hàng cột, nó chỉ là một dãy ô liên tiếp. NumPy xếp hàng 0, rồi hàng 1, rồi hàng 2 nối đuôi nhau. Muốn lấy ô ở hàng 2, cột 1, nó bỏ qua 2 hàng, mỗi hàng 4 số, rồi đi thêm 1 số nữa: $2 \times 4 + 1 = 9$.

Tính theo byte thì có công thức:

$$
\text{offset} = i \cdot s_0 + j \cdot s_1
\tag{1}
$$

- $i$, $j$: số thứ tự hàng và cột, đếm từ 0.
- $s_0$, $s_1$: gọi là **strides**, số byte phải nhảy khi xuống một hàng và khi sang một cột.

Mỗi số thực kiểu `float64` chiếm 8 byte, nên với bảng $(3, 4)$: sang một cột nhảy 8 byte, xuống một hàng nhảy $4 \times 8 = 32$ byte.

Biết chuyện này để làm gì? Để hiểu vì sao có những thao tác gần như miễn phí. Xoay bảng cho hàng thành cột (`X.T`, gọi là **chuyển vị**) chỉ cần đổi chỗ hai con số stride, không phải chép số nào cả. Và cũng vì không chép, bảng mới với bảng cũ **dùng chung bộ nhớ**: sửa một cái, cái kia đổi theo.

### Nhân cả bảng với một cột trọng số

Ở [bài đầu tiên](/lesson/machine-learning-la-gi) ta đã thấy một mô hình đơn giản: lấy từng đặc trưng nhân với một **trọng số** rồi cộng lại. Giả sử giá phòng tính từ diện tích và số cửa sổ, với trọng số 0,1 triệu mỗi mét vuông và 0,3 triệu mỗi cửa sổ, cộng 1 triệu cố định:

- Phòng A: 20 m², 1 cửa sổ: $20 \times 0{,}1 + 1 \times 0{,}3 + 1 = 3{,}3$
- Phòng B: 30 m², 2 cửa sổ: $30 \times 0{,}1 + 2 \times 0{,}3 + 1 = 4{,}6$

Xếp dữ liệu thành bảng $\mathbf{X}$ (mỗi hàng một phòng) và trọng số thành cột $\mathbf{w}$, cả hai phép tính trên gói gọn thành:

$$
\hat{\mathbf{y}} = \mathbf{X}\mathbf{w} + b
\tag{2}
$$

- $\mathbf{X}$: $(n \times d)$, với $n$ là số mẫu (ở đây 2) và $d$ là số đặc trưng (ở đây 2).
- $\mathbf{w}$: $(d)$, danh sách trọng số. $b$ là một con số, ở đây bằng 1.
- $\hat{\mathbf{y}}$ (đọc là "y mũ"): $(n)$, mỗi mẫu một dự đoán.

Trong NumPy, phép này viết là `X @ w + b`. Quy tắc nhớ: hai con số đứng cạnh dấu `@` phải bằng nhau, và chúng biến mất. $(n \times d)$ với $(d)$ thì còn $(n)$. Bài [vector và ma trận](/lesson/vector-va-ma-tran) sẽ giải thích ý nghĩa sâu hơn.

### Gộp theo trục

Bảng điểm có 3 học sinh và 2 môn:

| | Toán | Văn |
|---|---|---|
| An | 8 | 6 |
| Bình | 5 | 9 |
| Chi | 8 | 3 |

`X.mean(axis=0)` cho trung bình từng môn: Toán 7, Văn 6. `X.mean(axis=1)` cho trung bình từng người: An 7, Bình 7, Chi 5,5. Người mới hay nhầm hai cái này với nhau. Có một câu để nhớ: **trục nào được nêu tên thì trục đó biến mất**. Gộp trục 0 (3 học sinh) thì còn lại 2 môn.

Phép gộp hay dùng nhất là **chuẩn hóa** (standardization). Diện tích thì cỡ hàng chục, số phòng thì cỡ vài đơn vị. Muốn chúng ngang tầm nhau, ta lấy từng cột trừ trung bình của cột đó, rồi chia cho độ lệch chuẩn (căn bậc hai của phương sai, đã gặp ở [bài trước](/lesson/python-cho-ml)):

$$
\begin{aligned}
\mu_j &= \frac{1}{n}\sum_{i=1}^{n} X_{ij} \\[1.4em]
\sigma_j &= \sqrt{\frac{1}{n}\sum_{i=1}^{n} (X_{ij} - \mu_j)^2} \\[1.4em]
Z_{ij} &= \frac{X_{ij} - \mu_j}{\sigma_j}
\end{aligned}
\tag{3}
$$

- Ký hiệu $\sum_{i=1}^{n}$ nghĩa là "cho $i$ chạy từ 1 tới $n$ rồi cộng hết lại", đúng là một vòng `for`.
- $X_{ij}$ là ô ở hàng $i$, cột $j$. $\boldsymbol{\mu}$ và $\boldsymbol{\sigma}$: $(d)$, mỗi cột một số. $\mathbf{Z}$: $(n \times d)$, cùng cỡ với $\mathbf{X}$.

Sau khi chuẩn hóa, mọi cột có trung bình 0 và độ lệch chuẩn 1. Số 1,5 nghĩa là "cao hơn trung bình một độ lệch chuẩn rưỡi", dù cột đó đo bằng mét hay bằng triệu đồng.

### Broadcasting: khi hai mảng khác cỡ

Công thức (3) lấy cả bảng $(n \times d)$ trừ một hàng $(d)$. Cỡ khác nhau mà `X - mu` vẫn chạy, vì NumPy tự lặp lại hàng đó cho đủ $n$ lần. Trò này tên là **broadcasting**, có ba luật:

1. Viết hai shape ra, căn về **bên phải**. Shape nào ngắn hơn thì thêm số 1 vào bên trái.
2. So từng cặp số: phải bằng nhau, hoặc một trong hai bằng 1.
3. Chỗ nào bằng 1 thì được lặp lại cho khớp. Chỉ lặp trên lý thuyết, không tốn thêm bộ nhớ.

| Shape A | Shape B | Kết quả | Vì sao |
|---|---|---|---|
| `(5, 3)` | `(3,)` | `(5, 3)` | B thành `(1, 3)`, lặp 5 hàng |
| `(5, 3)` | `(5,)` | Lỗi | B thành `(1, 5)`, mà 3 khác 5 |
| `(5, 3)` | `(5, 1)` | `(5, 3)` | Cột của B lặp 3 lần |
| `(5,)` | `(5, 1)` | `(5, 5)` | A thành `(1, 5)`, cả hai cùng bị lặp |

Nhìn kỹ hàng cuối. Hai mảng cùng có 5 số mà ra một bảng 25 số. Đó là lỗi đắt giá nhất trong bài, ta sẽ gặp lại ở phần bẫy.

### Khoảng cách giữa mọi cặp điểm

Ví dụ này cho thấy một chút đại số giúp bỏ vòng lặp ra sao. Khoảng cách giữa hai điểm tính theo định lý Pythagoras: lấy từng tọa độ trừ nhau, bình phương, cộng lại, rồi lấy căn. Bình phương của khoảng cách giữa điểm $\mathbf{a}$ và điểm $\mathbf{b}$ là $\sum_k (a_k - b_k)^2$. Khai triển hằng đẳng thức $(a-b)^2 = a^2 + b^2 - 2ab$ cho từng tọa độ:

$$
D_{ij} = \sum_{k=1}^{d} (A_{ik} - B_{jk})^2
= \sum_{k=1}^{d} A_{ik}^2 + \sum_{k=1}^{d} B_{jk}^2 - 2 \sum_{k=1}^{d} A_{ik} B_{jk}
\tag{4}
$$

- $\mathbf{A}$: $(n \times d)$ chứa $n$ điểm, $\mathbf{B}$: $(m \times d)$ chứa $m$ điểm. $\mathbf{D}$: $(n \times m)$, mỗi ô là bình phương khoảng cách của một cặp.

Số hạng thứ nhất chỉ phụ thuộc điểm trong $\mathbf{A}$, số hạng thứ hai chỉ phụ thuộc điểm trong $\mathbf{B}$, mỗi cái tính một lần rồi dùng lại. Số hạng cuối, tính cho mọi cặp cùng lúc, chính là `A @ B.T`. Broadcasting lo việc ghép ba phần lại.

## Trực quan hóa và video

![Hai ví dụ broadcasting. Trên: ma trận (2, 3) cộng vector (3,), vector được lặp lại thành 2 hàng. Dưới: cột (3, 1) cộng vector (3,), cả hai được lặp lại để thành (3, 3).](/images/broadcasting.svg)

Ô xanh dương là số có thật trong bộ nhớ. Ô viền đứt là phần NumPy lặp lại trong đầu. Ở ví dụ dưới, hai mảng nhỏ sinh ra một kết quả lớn hơn cả hai.

**Tự thử:** trước khi bấm **Chạy** ở mỗi khối code phía dưới, hãy đoán shape của từng dòng. Đoán sai cũng tốt, miễn là đoán trước.

1. `x` có shape `(3,)`. Đoán shape của `x + x[:, None]`. Viết `None` trong chỉ số là chèn thêm một trục có độ dài 1.
2. `X` có shape `(5, 3)`. Đoán shape của `X.mean(axis=1)`, rồi thử `X - X.mean(axis=1)`. Vì sao lỗi, và vì sao thêm `keepdims=True` thì hết lỗi?
3. Tìm hai shape mà `A + B` chạy được nhưng `A @ B` thì không.

````solution title="Đáp án phần Tự thử"
1. `x[:, None]` có shape `(3, 1)`. Cộng với `(3,)` thì được `(3, 3)`, đúng như ví dụ dưới của hình.
2. `X.mean(axis=1)` có shape `(5,)`. Căn phải thì nó thành `(1, 5)`, so với `(5, 3)` thì cặp cuối là 3 và 5, không khớp nên báo lỗi. `keepdims=True` giữ lại trục vừa gộp với độ dài 1, shape thành `(5, 1)`, và luật 2 cho phép lặp số 1.
3. Ví dụ `(5, 3)` với `(5, 3)`. Phép cộng cần từng cặp số bằng nhau, còn `@` cần số cuối của A bằng số áp chót của B, ở đây là 3 và 5. Một ví dụ khác là `(5, 3)` với `(5, 1)`.
````

```video
{
  "title": "Learn NumPy broadcasting in 6 minutes!",
  "source": "Bro Code",
  "youtubeId": "P67wiuTx7l0",
  "searchQuery": "Bro Code Learn NumPy broadcasting in 6 minutes",
  "length": "6:18",
  "lang": "en",
  "note": "Luật broadcasting trong 6 phút, có hình cho từng bước."
}
```

```video
{
  "title": "Learn NumPy in 1 hour",
  "source": "Bro Code",
  "youtubeId": "VXU4LSAQDSc",
  "searchQuery": "Bro Code Learn NumPy in 1 hour",
  "length": "1:00:00",
  "lang": "en",
  "note": "Một giờ đi hết những hàm NumPy hay dùng. Vừa xem vừa gõ theo."
}
```

```video
{
  "title": "Hướng Dẫn Thành Thạo NumPy | Tự Học Data Science #2",
  "source": "CodeXplore",
  "youtubeId": "1eSmR2EJjYM",
  "searchQuery": "CodeXplore Hướng Dẫn Thành Thạo NumPy Tự Học Data Science 2",
  "length": "1:17:00",
  "lang": "vi",
  "note": "Bản dài bằng tiếng Việt, xem khi muốn làm chủ NumPy chứ không chỉ biết sơ."
}
```

```video
{
  "title": "Losing your Loops: Fast Numerical Computing with NumPy",
  "source": "Jake VanderPlas, PyCon 2015",
  "searchQuery": "Jake VanderPlas PyCon 2015 Losing your Loops Fast Numerical Computing with NumPy",
  "length": "30:31",
  "lang": "en",
  "note": "Bốn cách bỏ vòng lặp, giải thích kèm ví dụ thật."
}
```

## Code thực hành

### Nhìn vào bên trong một mảng

```python title="Shape, kiểu và strides"
import numpy as np

X = np.arange(12, dtype=np.float64).reshape(3, 4)  # shape: (3, 4)
print(X)
print("shape:", X.shape, "| dtype:", X.dtype)
print("strides:", X.strides)  # (32, 8), đúng công thức (1)
print("strides của X.T:", X.T.strides)  # chỉ đảo thứ tự, không chép

# Tự tính vị trí của X[2, 1] rồi đọc thẳng từ dải bộ nhớ một chiều
offset = 2 * X.strides[0] + 1 * X.strides[1]  # byte
flat = X.ravel()  # duỗi thẳng thành (12,)
print(flat[offset // X.itemsize] == X[2, 1])
```

```output
[[ 0.  1.  2.  3.]
 [ 4.  5.  6.  7.]
 [ 8.  9. 10. 11.]]
shape: (3, 4) | dtype: float64
strides: (32, 8)
strides của X.T: (8, 32)
True
```

### Lấy một phần dữ liệu ra

```python title="View và copy"
import numpy as np

scores = np.array([[8, 5], [3, 9], [7, 7]], dtype=np.int64)  # (3, 2)

print("cột 0:", scores[:, 0])  # mọi hàng, cột 0 -> shape: (3,)
print("giữ 2 chiều:", scores[:, 0:1].shape)  # slice giữ trục -> (3, 1)

mask = scores[:, 0] >= 7  # so sánh từng phần tử -> (3,), kiểu bool
print("mask:", mask)
print("hàng đạt:", scores[mask].tolist())  # chỉ giữ hàng có True

view = scores[0]  # slice cơ bản: VIEW, dùng chung bộ nhớ
view[0] = 0  # sửa view là sửa luôn mảng gốc
picked = scores[[1, 2]]  # chọn bằng list chỉ số: COPY, bộ nhớ riêng
picked[:] = -1  # không ảnh hưởng mảng gốc
print("sau khi sửa:", scores.tolist())
```

```output
cột 0: [8 3 7]
giữ 2 chiều: (3, 1)
mask: [ True False  True]
hàng đạt: [[8, 5], [7, 7]]
sau khi sửa: [[0, 5], [3, 9], [7, 7]]
```

Ba cách lấy trong khối trên, nhớ theo cặp:

- Lấy bằng dấu `:` (**slice**) thì được một **view**: cửa sổ nhìn vào mảng gốc. Sửa qua cửa sổ là sửa luôn bản gốc.
- Lấy bằng **mask** (mảng `True`/`False`) hoặc bằng danh sách chỉ số thì được một **bản sao**, muốn sửa gì cũng được.

Khi không chắc, hỏi thẳng NumPy: `np.shares_memory(a, b)`.

### Đo xem nhanh hơn bao nhiêu

```python title="Vòng lặp và vector hóa, cùng công thức (2)"
import time

import numpy as np


def predict_loop(X: np.ndarray, w: np.ndarray, b: float) -> np.ndarray:
    """Hai vòng lặp Python, đúng theo định nghĩa."""
    n, d = X.shape
    y_hat = np.zeros(n)  # shape: (n,)
    for i in range(n):  # từng mẫu
        total = b
        for j in range(d):  # từng đặc trưng
            total += X[i, j] * w[j]
        y_hat[i] = total
    return y_hat


def predict(X: np.ndarray, w: np.ndarray, b: float) -> np.ndarray:
    """(n, d) @ (d,) -> (n,), rồi cộng vô hướng b."""
    return X @ w + b


rng = np.random.default_rng(0)  # bộ sinh số ngẫu nhiên có seed
X = rng.normal(size=(5000, 50))  # shape: (n, d)
w = rng.normal(size=50)  # shape: (d,)

start = time.perf_counter()
slow = predict_loop(X, w, 0.5)
loop_time = time.perf_counter() - start

start = time.perf_counter()
for _ in range(20):  # lặp lại vì một lần chạy quá ngắn để đo
    fast = predict(X, w, 0.5)
vector_time = (time.perf_counter() - start) / 20

print("cùng kết quả:", np.allclose(slow, fast))
print("shape:", fast.shape)
print("nhanh hơn ít nhất 10 lần:", loop_time > 10 * vector_time)
```

```output
cùng kết quả: True
shape: (5000,)
nhanh hơn ít nhất 10 lần: True
```

`np.random.default_rng(0)` tạo một bộ sinh số ngẫu nhiên. Số 0 là **seed** (hạt giống): cùng seed thì lần nào cũng ra đúng dãy số đó, nhờ vậy bạn chạy lại được kết quả giống hệt.

Khi so sánh số thực, luôn dùng `np.allclose` thay cho `==`. Hai cách tính cộng các số theo thứ tự khác nhau nên lệch nhau ở chữ số thứ 16 là chuyện bình thường. Thêm dòng `print(loop_time / vector_time)` để xem máy bạn nhanh hơn mấy lần.

### Chuẩn hóa, rồi so với thư viện

**scikit-learn** là thư viện có sẵn hầu hết các thuật toán ML cổ điển. Lớp `StandardScaler` của nó làm đúng công thức (3), nên ta dùng nó để kiểm tra code tự viết.

```python title="Công thức (3) và StandardScaler"
import numpy as np
from sklearn.preprocessing import StandardScaler


def standardize(X: np.ndarray) -> np.ndarray:
    """Đưa mỗi cột về trung bình 0 và độ lệch chuẩn 1."""
    mean = X.mean(axis=0)  # gộp trục mẫu -> shape: (d,)
    std = X.std(axis=0)  # shape: (d,)
    std = np.where(std == 0, 1.0, std)  # cột hằng: tránh chia cho 0
    return (X - mean) / std  # (n, d) với (d,) -> (n, d)


# Diện tích (m2), số phòng, và một cột không đổi
X = np.array([[50.0, 2.0, 1.0], [80.0, 3.0, 1.0], [110.0, 4.0, 1.0]])
Z = standardize(X)
print(Z.round(4))
print("trung bình:", Z.mean(axis=0).round(4))
print("khớp sklearn:", np.allclose(Z, StandardScaler().fit_transform(X)))
```

```output
[[-1.2247 -1.2247  0.    ]
 [ 0.      0.      0.    ]
 [ 1.2247  1.2247  0.    ]]
trung bình: [0. 0. 0.]
khớp sklearn: True
```

Cột thứ ba toàn số 1 nên độ lệch chuẩn bằng 0. Nếu quên dòng `np.where`, cả cột thành `nan` (không phải là số), và `nan` lây sang mọi phép tính về sau.

### Khoảng cách mọi cặp điểm

```python title="Công thức (4), không vòng lặp"
import numpy as np
from sklearn.metrics.pairwise import euclidean_distances


def pairwise_sq_dists(A: np.ndarray, B: np.ndarray) -> np.ndarray:
    """A: (n, d), B: (m, d) -> D: (n, m)."""
    a_sq = (A**2).sum(axis=1, keepdims=True)  # shape: (n, 1)
    b_sq = (B**2).sum(axis=1)  # shape: (m,), broadcast như (1, m)
    D = a_sq + b_sq - 2 * A @ B.T  # shape: (n, m)
    return np.maximum(D, 0.0)  # sai số làm tròn có thể tạo số âm nhỏ


rng = np.random.default_rng(1)
A = rng.normal(size=(4, 3))  # n = 4, d = 3
B = rng.normal(size=(2, 3))  # m = 2

D = pairwise_sq_dists(A, B)
# Kiểm chứng bằng broadcasting trực tiếp: (4, 1, 3) - (1, 2, 3)
direct = ((A[:, None, :] - B[None, :, :]) ** 2).sum(axis=2)
print("shape:", D.shape)
print("khớp cách trực tiếp:", np.allclose(D, direct))
reference = euclidean_distances(A, B, squared=True)  # scikit-learn
print("khớp sklearn:", np.allclose(D, reference))
```

```output
shape: (4, 2)
khớp cách trực tiếp: True
khớp sklearn: True
```

Cách trực tiếp dễ đọc hơn, nhưng nó tạo ra một mảng trung gian $(n \times m \times d)$. Với 10.000 điểm mỗi bên và 100 tọa độ, mảng đó cần 80 GB, trong khi kết quả chỉ cần 0,8 GB. Bỏ được vòng lặp không có nghĩa là tiết kiệm bộ nhớ.

### Gọi tên từng trục với `einsum`

Mảng có ba, bốn trục thì `@` và `sum(axis=...)` bắt đầu khó đọc: trục nào nhân với trục nào, rồi cộng theo trục nào? `np.einsum` cho bạn đặt tên mỗi trục bằng một chữ cái rồi viết thẳng công thức ra. Chỉ có hai luật:

1. Chữ nào có mặt ở nhiều mảng thì các trục đó đi cặp với nhau: ô thứ 0 nhân ô thứ 0, ô thứ 1 nhân ô thứ 1.
2. Chữ nào không còn ở bên phải mũi tên thì bị cộng dồn.

Một chuỗi có 3 quán, 4 món, ghi số ly bán được trong 7 ngày. Muốn biết doanh thu của mỗi quán mỗi ngày, ta viết `"qmn,m->qn"`: chữ `m` có ở cả bảng số ly lẫn bảng giá nên số ly của món nào nhân với giá món đó, và `m` biến mất ở vế phải nên tiền các món được cộng lại.

```python title="Doanh thu của chuỗi quán, viết bằng einsum"
import numpy as np

rng = np.random.default_rng(0)
ban = rng.integers(0, 30, size=(3, 4, 7))     # quán, món, ngày
gia = np.array([25, 30, 35, 45])              # nghìn đồng, theo món

# q = quán, m = món, n = ngày
theo_ngay = np.einsum("qmn,m->qn", ban, gia)  # mất m: cộng theo món
theo_quan = np.einsum("qmn,m->q", ban, gia)   # mất cả m lẫn n
theo_mon = np.einsum("qmn->m", ban)           # chỉ cộng, không nhân
print("mỗi quán, mỗi ngày:", theo_ngay.shape)
print("cả tuần của ba quán:", theo_quan)
print("số ly từng món:", theo_mon)

# Cùng phép tính, viết bằng broadcasting
cach_cu = (ban * gia[None, :, None]).sum(axis=1)
print("khớp broadcasting:", np.array_equal(theo_ngay, cach_cu))

# Ba phép bạn đã biết
A, B = rng.normal(size=(2, 3)), rng.normal(size=(3, 5))
print("nhân ma trận:", np.allclose(np.einsum("ij,jk->ik", A, B), A @ B))
print("chuyển vị:", np.array_equal(np.einsum("ij->ji", A), A.T))
tung_hang = np.einsum("ij,ij->i", A, A)       # hàng nhân với chính nó
print("tích từng hàng:", np.allclose(tung_hang, (A**2).sum(axis=1)))
```

```output
mỗi quán, mỗi ngày: (3, 7)
cả tuần của ba quán: [14340 13230 15265]
số ly từng món: [323 291 295 349]
khớp broadcasting: True
nhân ma trận: True
chuyển vị: True
tích từng hàng: True
```

Dòng cuối là chiêu hay dùng: tích vô hướng của **từng cặp hàng**, không phải của mọi cặp. Nếu viết `A @ A.T` rồi lấy đường chéo thì bạn tính cả bảng $(n \times n)$ chỉ để dùng $n$ ô.

Công thức attention ở Module 4 có bốn trục, và trong nhiều thư viện nó được viết đúng một dòng: `"bhqd,bhkd->bhqk"`. Đọc theo hai luật trên: mỗi câu `b`, mỗi đầu `h`, lấy tích vô hướng theo `d` của từng cặp `q`, `k`. `einsum` không biết bạn có đặt nhầm tên hay không: hai trục khác ý nghĩa mà tình cờ dài bằng nhau thì nó vẫn nhân. Đặt tên theo nghĩa (`q` là quán, `m` là món) giúp mắt bạn bắt lỗi đó.

## Bẫy thường gặp trong production

### (n,) gặp (n, 1) thì thành (n, n)

Cách chấm điểm mô hình hay gặp nhất là **MSE**: lấy dự đoán trừ đáp án, bình phương, rồi lấy trung bình. Bằng 0 là đoán đúng hết.

```python title="Đoán đúng hết mà vẫn bị chấm sai"
import numpy as np

y_true = np.array([1.0, 2.0, 3.0])  # shape: (3,)
y_pred = np.array([[1.0], [2.0], [3.0]])  # shape: (3, 1), đoán đúng hết

wrong = np.mean((y_pred - y_true) ** 2)  # hiệu có shape (3, 3)
print("shape của hiệu:", (y_pred - y_true).shape)
print("MSE sai:", wrong.round(3))

right = np.mean((y_pred.squeeze(axis=1) - y_true) ** 2)  # (3,) và (3,)
print("MSE đúng:", right)
```

```output
shape của hiệu: (3, 3)
MSE sai: 1.333
MSE đúng: 0.0
```

Mô hình đoán đúng hoàn toàn mà điểm lỗi vẫn là 1,333, và không có cảnh báo nào. Mỗi dự đoán đã bị đem so với *mọi* đáp án. Cách phòng: đặt `assert y_pred.shape == y_true.shape` ngay trước khi tính. `assert` nghĩa là "điều này phải đúng, không thì dừng lại ngay".

### Ảnh sáng quá hóa đen

Ảnh thường lưu bằng kiểu `uint8`, chỉ chứa được từ 0 tới 255. Vượt 255 thì nó quay vòng về 0, như đồng hồ quá 12 giờ.

```python title="Điểm ảnh sáng nhất thành tối nhất"
import numpy as np

image = np.array([0, 100, 250], dtype=np.uint8)
print("sai:", image + 10)  # 250 + 10 = 260, quay vòng thành 4

bright = image.astype(np.float32) + 10  # tính trên số thực
print("đúng:", np.clip(bright, 0, 255).astype(np.uint8))
```

```output
sai: [ 10 110   4]
đúng: [ 10 110 255]
```

Số nguyên thường cũng quay vòng, chỉ là ngưỡng cao hơn. Khung code trên trang này là bản Python 32 bit chạy trong trình duyệt, nên số nguyên mặc định của NumPy là `int32`, vượt khoảng 2,1 tỉ là quay sang số âm. NumPy cài trên máy thì mặc định là `int64`, rộng hơn nhiều. Khi cộng dồn những số lớn, hãy ghi rõ `dtype=np.int64` hoặc dùng số thực. Bản trong trình duyệt cũng không in `RuntimeWarning` khi bạn chia cho 0, nên nếu kết quả có `inf` hay `nan` thì tự kiểm tra bằng `np.isfinite`.

### Sửa view làm hỏng dữ liệu gốc

Bạn đã đổi ảnh sang `float32`, rồi viết hàm tiền xử lý: `batch = X[0:32]`, tiếp theo là `batch /= 255`. Dòng thứ hai sửa tại chỗ, mà `batch` chỉ là cửa sổ nhìn vào `X`, nên 32 ảnh đầu của `X` đã bị chia luôn. Lượt sau chúng bị chia thêm lần nữa, tới lượt thứ ba thì gần như đen thui. Viết `batch = batch / 255` để tạo mảng mới là xong.

### Hai định nghĩa của độ lệch chuẩn

`np.std` chia cho $n$, còn `.std()` của pandas chia cho $n - 1$ (vì sao có hai cách thì bài [thống kê suy luận](/lesson/thong-ke-suy-luan) sẽ nói). Lúc huấn luyện dùng pandas, lúc chạy thật viết lại bằng NumPy, thế là đặc trưng lệch nhau một chút mà không có gì báo cho bạn. Hãy lưu lại $\boldsymbol{\mu}$ và $\boldsymbol{\sigma}$ đã tính lúc huấn luyện rồi dùng đúng các số đó, đừng tính lại.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "sai-so-la",
    "prompt": "`y_pred` có shape `(64, 1)`, đáp án `y` có shape `(64,)`. In vài cặp ra thì thấy dự đoán gần như trùng đáp án, vậy mà `((y_pred - y) ** 2).mean()` lại rất lớn. Nên làm gì trước?",
    "options": [
      { "text": "In shape của `y_pred - y`", "explanation": "Đúng. Hiệu có shape `(64, 64)`, vì mỗi dự đoán bị so với cả 64 đáp án. Sửa bằng `y_pred.squeeze(axis=1)`.", "correct": true },
      { "text": "Huấn luyện mô hình thêm vài lượt", "explanation": "Dự đoán đã gần đúng rồi. Chỗ sai nằm ở dòng chấm điểm, học thêm không sửa được nó." },
      { "text": "Đổi từ `float32` sang `float64` cho chính xác hơn", "explanation": "Sai số làm tròn của `float32` cỡ một phần mười triệu, không thể làm con số lớn hẳn lên." },
      { "text": "Bỏ bình phương đi", "explanation": "Hiệu vẫn có shape `(64, 64)`. Bỏ bình phương chỉ làm các số âm dương triệt tiêu nhau, giấu lỗi kỹ hơn." }
    ]
  },
  {
    "id": "chuan-hoa-theo-hang",
    "prompt": "`X` có shape `(1000, 20)`, mỗi hàng là một khách hàng. Đồng nghiệp muốn chuẩn hóa từng đặc trưng, viết `X - X.mean(axis=1)` thì bị lỗi broadcasting, nên định sửa thành `X - X.mean(axis=1, keepdims=True)`. Nhận xét nào đúng?",
    "options": [
      { "text": "Sửa vậy là đúng, vì hết lỗi nghĩa là shape đã khớp", "explanation": "Shape khớp chỉ có nghĩa là phép trừ thực hiện được. Phép này trừ trung bình của từng *khách hàng*, trộn tuổi với thu nhập." },
      { "text": "Phải dùng `axis=0`. Lỗi ban đầu đã vô tình chỉ đúng chỗ sai", "explanation": "Đúng. Muốn trung bình theo đặc trưng thì gộp trục mẫu, còn lại shape `(20,)` và broadcast được ngay. Thêm `keepdims` chỉ che lỗi đi.", "correct": true },
      { "text": "Cần chuyển vị: `(X.T - X.mean(axis=1)).T`", "explanation": "Chạy được, nhưng ra đúng kết quả của `keepdims=True`, tức là vẫn trừ theo từng khách hàng." }
    ]
  },
  {
    "id": "transpose-re",
    "prompt": "`X` nặng 8 GB trên máy có 12 GB RAM, và 90% số hàng có cột đầu lớn hơn 0. Dòng nào dễ làm tràn bộ nhớ?",
    "options": [
      { "text": "`Y = X.T`", "explanation": "Chuyển vị chỉ đổi chỗ hai stride, không chép số nào." },
      { "text": "`Y = X[::2, 1:]`", "explanation": "Lấy cách một hàng thì stride của trục 0 gấp đôi lên, bỏ cột đầu thì chỉ dời điểm bắt đầu. Đây vẫn là view." },
      { "text": "`Y = X[X[:, 0] > 0]`", "explanation": "Đúng. Chọn bằng mask luôn tạo bản sao, ở đây khoảng 7,2 GB. Cộng với 8 GB có sẵn là vượt 12 GB.", "correct": true },
      { "text": "`X *= 2`", "explanation": "Nhân tại chỗ ghi đè lên chính `X`, không cần thêm chỗ cỡ 8 GB." }
    ]
  },
  {
    "id": "do-sang",
    "prompt": "Thêm bước tăng sáng `img = img + 40`, vài vùng trời trắng trong ảnh hóa đen. `img` có kiểu `uint8`. Vì sao?",
    "options": [
      { "text": "NumPy cắt mọi giá trị vượt 255 về 0", "explanation": "NumPy không cắt mà quay vòng: 250 + 40 = 290 thành 34, không phải 0. Vì vậy vùng lỗi có nhiều mức tối khác nhau." },
      { "text": "Giá trị vượt 255 quay vòng về số nhỏ", "explanation": "Đúng. Cần đổi sang số thực, cộng, `np.clip` về khoảng 0 tới 255, rồi mới đổi lại `uint8`.", "correct": true },
      { "text": "Broadcasting cộng 40 vào sai trục", "explanation": "40 là một con số đơn, được cộng vào mọi ô như nhau." }
    ]
  }
]
```

### Bài tập

Viết hàm `top_k(diem, he_so, k)`:

- `diem` có shape $(n \times d)$: điểm của $n$ học sinh ở $d$ môn.
- `he_so` có shape $(d)$: hệ số từng môn, ví dụ Toán hệ số 2.
- Trả về số thứ tự của `k` người có điểm trung bình **có hệ số** cao nhất, cao nhất đứng trước. Bằng điểm thì ai đứng trước trong danh sách được xếp trước.

Không dùng vòng lặp Python. Gợi ý: `np.argsort` trả về thứ tự sắp xếp từ nhỏ tới lớn.

````solution
Trung bình có hệ số là tổng điểm nhân hệ số, chia cho tổng hệ số. Tổng đó, tính cho mọi người cùng lúc, là `diem @ he_so`.

```python title="Top k có hệ số"
import numpy as np


def top_k(diem: np.ndarray, he_so: np.ndarray, k: int) -> np.ndarray:
    """diem: (n, d), he_so: (d,) -> k chỉ số, cao nhất trước."""
    tb = diem @ he_so / he_so.sum()                # shape: (n,)
    thu_tu = np.argsort(-tb, kind="stable")        # dấu trừ: lớn trước
    return thu_tu[:k]


diem = np.array([[8, 6, 7], [5, 9, 9], [9, 7, 6], [9, 7, 6]])
he_so = np.array([2, 1, 1])
print("trung bình:", diem @ he_so / he_so.sum())
print("hai người đầu:", top_k(diem, he_so, k=2))
```

```output
trung bình: [7.25 7.   7.75 7.75]
hai người đầu: [2 3]
```

`argsort` chỉ biết xếp từ nhỏ tới lớn, nên ta xếp theo số đối. `kind="stable"` giữ nguyên thứ tự của những người bằng điểm.
````

Đã quen tay thì sang nhóm bài [NumPy và pandas](/practice), bắt đầu với [chuẩn hóa từng cột](/practice/chuan-hoa-cot) và [khoảng cách từng cặp](/practice/khoang-cach-tung-cap).

Bài tiếp theo, [xử lý và khám phá dữ liệu](/lesson/du-lieu-voi-pandas), đặt thêm tên cột lên trên các mảng này và dạy cách sống chung với dữ liệu bị thiếu.
