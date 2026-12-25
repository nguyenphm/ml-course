## Trực giác

Một trang bất động sản cần định giá lại 200.000 căn nhà mỗi đêm. Mỗi căn có 50 đặc trưng, và giá dự đoán là tổng của từng đặc trưng nhân với trọng số của nó. Tức là 10 triệu phép nhân. CPU hiện đại làm hàng tỉ phép nhân mỗi giây, vậy việc này phải xong trong vài mili giây. Viết bằng vòng `for` của Python thì mất khoảng nửa giây tới vài giây. Chênh lệch hàng trăm lần đó đi đâu?

Nó không nằm ở phép nhân. Với mỗi cặp số, Python phải lần theo con trỏ tới từng đối tượng `float`, xem nó thuộc kiểu gì, tìm hàm nhân ứng với kiểu đó, rồi tạo một đối tượng mới để chứa kết quả. Phép nhân thật chỉ là phần rất nhỏ trong cả chuỗi thủ tục.

NumPy bỏ thủ tục bằng hai quyết định:

1. **Mọi phần tử cùng một kiểu và nằm liền nhau trong bộ nhớ.** Chỉ cần kiểm tra kiểu một lần cho cả mảng.
2. **Vòng lặp chạy trong code C đã biên dịch**, xử lý nhiều số trong một lệnh CPU.

Cách viết code tận dụng điều này gọi là **vectorization**: mô tả phép tính trên cả mảng thay vì trên từng phần tử. Bạn viết `X @ w` thay cho hai vòng `for` lồng nhau. Code ngắn hơn, nhanh hơn, và giống công thức toán hơn.

Đổi lại, bạn phải luôn biết **shape** của mọi mảng. Phần lớn lỗi trong code ML là lỗi shape, và loại nguy hiểm nhất là loại không báo lỗi.

## Nền tảng toán học

### Mảng nhiều chiều là một dải bộ nhớ kèm quy tắc đọc

Đối tượng trung tâm của NumPy là **ndarray**. Shape của nó là một tuple $(n_0, n_1, \dots, n_{K-1})$; mỗi vị trí trong tuple gọi là một **axis** (trục). Bộ nhớ máy tính chỉ có một chiều, nên NumPy lưu thêm **strides**: số byte phải nhảy khi tăng chỉ số của mỗi trục lên 1. Phần tử có chỉ số $(i_0, \dots, i_{K-1})$ nằm ở vị trí

$$
\operatorname{offset} = \sum_{k=0}^{K-1} i_k \, s_k,
\qquad
s_k = \operatorname{itemsize} \cdot \prod_{j=k+1}^{K-1} n_j
\tag{1}
$$

- $n_k$: số phần tử trên trục $k$; $s_k$: stride của trục $k$, tính bằng byte. Tất cả là vô hướng.
- $\operatorname{itemsize}$: số byte của một phần tử, ví dụ 8 với `float64`, 4 với `float32`.

Công thức của $s_k$ ứng với cách xếp mặc định, hàng nọ nối tiếp hàng kia (C order). Với $\mathbf{X}$: $(3 \times 4)$ kiểu `float64`, strides là $(32, 8)$: xuống một hàng nhảy 32 byte, sang một cột nhảy 8 byte.

Hệ quả thực tế: chuyển vị $\mathbf{X}^\top$ chỉ cần đảo hai con số stride, không phải chép dữ liệu. Vì vậy `X.T` gần như miễn phí, nhưng kết quả vẫn **dùng chung bộ nhớ** với `X`.

### Tích ma trận với vector

Dự đoán cho $n$ mẫu, mỗi mẫu $d$ đặc trưng:

$$
\hat{\mathbf{y}} = \mathbf{X}\mathbf{w} + b,
\qquad
\hat{y}_i = \sum_{j=1}^{d} X_{ij} w_j + b
\tag{2}
$$

- $\mathbf{X}$: $(n \times d)$, mỗi hàng là một mẫu.
- $\mathbf{w}$: $(d)$, $b$: vô hướng, $\hat{\mathbf{y}}$: $(n)$.

Quy tắc nhớ: trong `X @ w`, chiều cuối của mảng bên trái phải bằng chiều gần cuối của mảng bên phải (hoặc chiều duy nhất, nếu bên phải là vector), và chiều đó biến mất. $(n \times d)$ với $(d)$ còn $(n)$. Ý nghĩa hình học của phép này nằm ở bài [Vector, ma trận và tích vô hướng](/lesson/vector-va-ma-tran).

### Gộp theo trục

`X.mean(axis=0)` nghĩa là "chạy dọc theo trục 0 và gộp trục đó lại". Trục bị nêu tên là trục **biến mất**:

$$
\mu_j = \frac{1}{n}\sum_{i=1}^{n} X_{ij},
\qquad
\sigma_j = \sqrt{\frac{1}{n}\sum_{i=1}^{n} (X_{ij} - \mu_j)^2},
\qquad
Z_{ij} = \frac{X_{ij} - \mu_j}{\sigma_j}
\tag{3}
$$

- $\boldsymbol{\mu}, \boldsymbol{\sigma}$: $(d)$, vì trục mẫu đã bị gộp.
- $\mathbf{Z}$: $(n \times d)$. Phép biến đổi này tên là **chuẩn hóa** (standardization).

### Broadcasting

Trong công thức (3) ta lấy $\mathbf{X}$ shape $(n \times d)$ trừ $\boldsymbol{\mu}$ shape $(d)$. Hai shape khác nhau, vậy mà `X - mu` vẫn chạy nhờ **broadcasting**. Luật chỉ có ba bước:

1. Căn hai shape theo **bên phải**. Shape ngắn hơn được thêm số 1 vào bên trái.
2. Từng cặp chiều phải bằng nhau, hoặc một trong hai bằng 1.
3. Chiều bằng 1 được lặp lại cho khớp, không tốn thêm bộ nhớ.

| Shape A | Shape B | Kết quả | Vì sao |
|---|---|---|---|
| `(5, 3)` | `(3,)` | `(5, 3)` | B thành `(1, 3)`, lặp 5 hàng |
| `(5, 3)` | `(5,)` | Lỗi | B thành `(1, 5)`; 3 và 5 không khớp |
| `(5, 3)` | `(5, 1)` | `(5, 3)` | Cột của B lặp 3 lần |
| `(5,)` | `(5, 1)` | `(5, 5)` | A thành `(1, 5)`, cả hai cùng bị lặp |

Hãy nhìn kỹ hàng cuối. Đó là lỗi đắt giá nhất trong bài này, và ta sẽ gặp lại nó ở phần bẫy.

### Khoảng cách giữa mọi cặp điểm

Một ví dụ cho thấy đại số giúp bỏ vòng lặp thế nào. Cho $\mathbf{A}$: $(n \times d)$ và $\mathbf{B}$: $(m \times d)$, cần bình phương khoảng cách giữa mọi cặp hàng. Khai triển hằng đẳng thức:

$$
D_{ij} = \lVert \mathbf{a}_i - \mathbf{b}_j \rVert_2^2
= \lVert \mathbf{a}_i \rVert_2^2 + \lVert \mathbf{b}_j \rVert_2^2 - 2\, \mathbf{a}_i^\top \mathbf{b}_j
\tag{4}
$$

- $\mathbf{a}_i, \mathbf{b}_j$: $(d)$, là hàng $i$ của $\mathbf{A}$ và hàng $j$ của $\mathbf{B}$, viết dạng cột.
- $\mathbf{D}$: $(n \times m)$. Số hạng cuối, tính cho mọi cặp cùng lúc, chính là $-2\mathbf{A}\mathbf{B}^\top$ với shape $(n \times d)(d \times m) = (n \times m)$.

Hai số hạng đầu có shape $(n \times 1)$ và $(1 \times m)$, broadcasting tự ghép chúng thành $(n \times m)$.

## Trực quan hóa và video

![Hai ví dụ broadcasting. Trên: ma trận (2, 3) cộng vector (3,), vector được lặp lại thành 2 hàng. Dưới: cột (3, 1) cộng vector (3,), cả hai được lặp lại để thành (3, 3).](/images/broadcasting.svg)

Ô màu xanh dương là dữ liệu thật trong bộ nhớ. Ô viền đứt là phần NumPy lặp lại về mặt logic. Ví dụ dưới cho thấy hai mảng nhỏ có thể sinh ra một kết quả lớn hơn cả hai.

**Tự thử:** trước khi bấm Chạy ở các khối code phía dưới, hãy đoán shape của từng dòng.

1. Với `x` shape `(3,)`, đoán shape của `x + x[:, None]`. `None` trong chỉ số chèn thêm một trục có độ dài 1.
2. Với `X` shape `(5, 3)`, đoán shape của `X.mean(axis=1)` rồi thử `X - X.mean(axis=1)`. Vì sao thêm `keepdims=True` thì hết lỗi?
3. Tìm hai shape mà `A + B` chạy được nhưng `A @ B` thì không.

### Video tham khảo

```video
{
  "title": "Learn NumPy in 1 hour",
  "source": "Bro Code",
  "youtubeId": "VXU4LSAQDSc",
  "searchQuery": "Bro Code learn NumPy in 1 hour broadcasting"
}
```

```video
{
  "title": "Losing your Loops: Fast Numerical Computing with NumPy",
  "source": "Jake VanderPlas, PyCon 2015",
  "searchQuery": "Jake VanderPlas Losing your Loops Fast Numerical Computing with NumPy PyCon 2015"
}
```

## Code thực hành

### Shape, dtype và strides

```python title="Bên trong một ndarray"
import numpy as np

X = np.arange(12, dtype=np.float64).reshape(3, 4)  # shape: (3, 4)
print(X)
print("shape:", X.shape, "| dtype:", X.dtype)
print("strides:", X.strides)  # (32, 8), đúng công thức (1)
print("strides của X.T:", X.T.strides)  # chỉ đảo thứ tự, không chép

# Tự tính vị trí của X[2, 1] rồi đọc thẳng từ dải bộ nhớ một chiều
offset = 2 * X.strides[0] + 1 * X.strides[1]  # tính bằng byte
flat = X.ravel()  # shape: (12,), cùng dữ liệu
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

### Lấy dữ liệu ra: slice, mask và chỉ số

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

Slice bằng `:` trả về view. Chọn bằng mask hoặc danh sách chỉ số trả về copy. Khi không chắc, `np.shares_memory(a, b)` cho câu trả lời.

### Dự đoán: vòng lặp so với vector hóa

```python title="Công thức (2) viết hai cách"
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

So sánh số thực luôn dùng `np.allclose` thay cho `==`: hai cách tính cộng các số theo thứ tự khác nhau nên lệch nhau ở chữ số thứ 16 là bình thường. Thêm `print(loop_time / vector_time)` để xem tỉ lệ trên máy bạn; con số thay đổi theo từng máy.

### Chuẩn hóa, đối chiếu với scikit-learn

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

Cách trực tiếp dễ đọc hơn nhưng tạo mảng trung gian $(n \times m \times d)$. Với $n = m = 10^4$ và $d = 100$ ở `float64`, mảng đó cần 80 GB, còn $\mathbf{D}$ chỉ cần 0,8 GB. Vector hóa không tự động đồng nghĩa với tiết kiệm bộ nhớ.

## Bẫy thường gặp trong production

### Cặp shape (n,) và (n, 1) âm thầm thành (n, n)

```python title="Loss sai mà không có lỗi nào"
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

Dự đoán hoàn hảo mà loss vẫn khác 0. Khi huấn luyện, gradient từ loss này kéo mọi dự đoán về trung bình của `y_true`; loss vẫn giảm một chút nên trông như mô hình "học kém". Cách phòng: đặt `assert y_pred.shape == y_true.shape` ngay trước khi tính loss. PyTorch in cảnh báo ở `MSELoss` trong trường hợp này, còn NumPy thì không nói gì.

### Tràn số nguyên với ảnh uint8

Ảnh thường được lưu bằng `uint8`, chỉ chứa 0 tới 255. Tăng sáng thêm 10 bằng `image + 10` biến điểm ảnh 250 thành 4, vì phép cộng quay vòng ở 256. Đổi sang `float32` trước khi tính, và dùng `np.clip` trước khi đổi ngược lại.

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

### Sửa view làm hỏng dữ liệu gốc

Hàm tiền xử lý viết `batch = X[0:32]` rồi `batch /= 255` đã sửa luôn `X`. Epoch sau, cùng những ảnh đó bị chia cho 255 lần nữa, tới epoch thứ ba thì gần như toàn số 0. Viết `batch = batch / 255` để tạo mảng mới, hoặc gọi `.copy()` khi bạn chủ ý muốn sửa tại chỗ.

### Hai định nghĩa độ lệch chuẩn

`np.std` chia cho $n$, còn `Series.std` của pandas chia cho $n - 1$. Nếu pipeline huấn luyện dùng pandas mà service dự đoán viết lại bằng NumPy, đặc trưng lệch nhau một hệ số nhỏ và không có gì báo cho bạn biết. Lưu lại $\boldsymbol{\mu}$ và $\boldsymbol{\sigma}$ đã tính lúc huấn luyện rồi dùng đúng các số đó khi dự đoán; đừng tính lại.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "mse-khong-ve-0",
    "prompt": "Mô hình trả về `y_pred` shape `(64, 1)`, nhãn `y` shape `(64,)`. Loss `((y_pred - y) ** 2).mean()` giảm rồi đứng yên ở đúng bằng phương sai của `y`. Bạn nên làm gì trước?",
    "options": [
      { "text": "In shape của `y_pred - y`", "explanation": "Đúng. Hiệu có shape `(64, 64)`: mỗi dự đoán bị so với mọi nhãn. Cách tốt nhất của mô hình khi đó là đoán trung bình của `y`, và loss dừng ở phương sai của `y`.", "correct": true },
      { "text": "Tăng số lớp của mô hình", "explanation": "Mô hình mạnh hơn vẫn tối ưu một hàm loss sai, nên vẫn hội tụ về việc đoán trung bình." },
      { "text": "Giảm learning rate 10 lần", "explanation": "Loss dừng đúng ở phương sai của `y` là dấu hiệu mô hình đoán hằng số, không phải dấu hiệu dao động do learning rate." },
      { "text": "Chuyển từ `float32` sang `float64`", "explanation": "Sai số `float32` ở cỡ $10^{-7}$, quá nhỏ để giữ loss ở mức phương sai của nhãn." }
    ]
  },
  {
    "id": "chuan-hoa-theo-hang",
    "prompt": "`X` có shape `(1000, 20)`, mỗi hàng là một khách hàng. Đồng nghiệp viết `X - X.mean(axis=1)` và nhận lỗi broadcasting. Họ định sửa thành `X - X.mean(axis=1, keepdims=True)`. Mục tiêu là chuẩn hóa từng đặc trưng. Nhận xét nào đúng?",
    "options": [
      { "text": "Cách sửa đúng, vì hết lỗi nghĩa là shape đã khớp", "explanation": "Shape khớp chỉ có nghĩa là phép trừ thực hiện được. Phép tính này trừ trung bình của từng khách hàng, trộn tuổi với thu nhập." },
      { "text": "Phải dùng `axis=0`; lỗi ban đầu đã vô tình báo đúng chỗ sai", "explanation": "Đúng. Trung bình theo đặc trưng phải gộp trục mẫu, cho shape `(20,)` và broadcast được ngay. Thêm `keepdims` chỉ che đi lỗi logic.", "correct": true },
      { "text": "Cần chuyển vị: `(X.T - X.mean(axis=1)).T`", "explanation": "Cách này chạy được nhưng cho đúng kết quả của `keepdims=True`, tức vẫn trừ trung bình theo từng khách hàng." }
    ]
  },
  {
    "id": "transpose-re",
    "prompt": "`X` nặng 8 GB trên máy có 12 GB RAM. Dòng nào có nguy cơ làm tràn bộ nhớ?",
    "options": [
      { "text": "`Y = X.T`", "explanation": "Chuyển vị chỉ đảo strides và trả về view, không chép 8 GB dữ liệu." },
      { "text": "`Y = X[::2]`", "explanation": "Slice có bước nhảy chỉ nhân đôi stride của trục 0. Đây vẫn là view." },
      { "text": "`Y = X[X[:, 0] > 0]`, khi 90% số hàng thỏa điều kiện", "explanation": "Đúng. Boolean mask luôn tạo copy, ở đây khoảng 7,2 GB, cộng với 8 GB có sẵn là vượt 12 GB.", "correct": true },
      { "text": "`X *= 2`", "explanation": "Phép nhân tại chỗ ghi đè lên chính `X`, không cấp phát mảng mới cỡ 8 GB." }
    ]
  },
  {
    "id": "do-sang",
    "prompt": "Sau khi thêm bước tăng sáng `img = img + 40` vào pipeline, một số vùng trời trắng trong ảnh chuyển thành đen. `img` có dtype `uint8`. Vì sao?",
    "options": [
      { "text": "NumPy cắt mọi giá trị vượt 255 về 0", "explanation": "NumPy không cắt mà quay vòng theo modulo 256: 250 + 40 = 290 thành 34, không phải 0. Vì vậy vùng lỗi có nhiều mức tối khác nhau." },
      { "text": "Giá trị vượt 255 quay vòng về số nhỏ", "explanation": "Đúng. `uint8` tính theo modulo 256, nên điểm sáng nhất trở thành điểm tối. Cần đổi sang số thực, cộng, `np.clip`, rồi mới đổi về `uint8`.", "correct": true },
      { "text": "Broadcasting cộng 40 vào sai trục", "explanation": "40 là vô hướng nên được cộng vào mọi phần tử như nhau, không có chuyện sai trục." }
    ]
  }
]
```

### Bài tập

**Cosine similarity** đo mức cùng hướng của hai vector: $\cos(\mathbf{q}, \mathbf{x}) = \dfrac{\mathbf{q}^\top \mathbf{x}}{\lVert \mathbf{q} \rVert_2 \lVert \mathbf{x} \rVert_2}$, với $\lVert \mathbf{x} \rVert_2 = \sqrt{\sum_j x_j^2}$. Đây là phép tính cốt lõi của tìm kiếm ngữ nghĩa trong bài [RAG và AI agent](/lesson/rag-va-ai-agent).

Viết hàm `top_k(Q, X, k)` nhận câu truy vấn `Q` shape $(m \times d)$ và kho tài liệu `X` shape $(n \times d)$, trả về chỉ số của `k` tài liệu giống nhất với mỗi truy vấn, shape $(m \times k)$, giống nhất đứng trước. Không dùng vòng lặp Python, và không được chia cho 0 khi có vector toàn số 0.

````solution title="Lời giải"
Chuẩn hóa độ dài từng hàng về 1 thì cosine similarity chỉ còn là tích ma trận: $\mathbf{S} = \mathbf{Q}'\mathbf{X}'^\top$ với shape $(m \times d)(d \times n) = (m \times n)$. Ở đây $\mathbf{Q}'$ và $\mathbf{X}'$ là hai ma trận đã chuẩn hóa.

```python title="Tìm k tài liệu giống nhất"
import numpy as np


def normalize_rows(M: np.ndarray) -> np.ndarray:
    """Chia mỗi hàng cho độ dài của nó."""
    norms = np.linalg.norm(M, axis=1, keepdims=True)  # shape: (n, 1)
    return M / np.maximum(norms, 1e-12)  # hàng toàn 0 vẫn là hàng 0


def top_k(Q: np.ndarray, X: np.ndarray, k: int) -> np.ndarray:
    """Q: (m, d), X: (n, d) -> chỉ số (m, k), giống nhất trước."""
    S = normalize_rows(Q) @ normalize_rows(X).T  # shape: (m, n)
    order = np.argsort(-S, axis=1, kind="stable")  # giảm dần theo hàng
    return order[:, :k]  # shape: (m, k)


X = np.array([[1.0, 0.0], [0.0, 2.0], [3.0, 3.0], [0.0, 0.0]])  # (4, 2)
Q = np.array([[5.0, 1.0], [0.0, 1.0]])  # (2, 2)
print(top_k(Q, X, k=2))
```

```output
[[0 2]
 [1 2]]
```

`keepdims=True` giữ shape $(n \times 1)$ để phép chia broadcast theo hàng. Nếu quên nó, `M / norms` báo lỗi khi $n \neq d$, và âm thầm chia sai trục khi $n = d$. Khi $n$ lên tới hàng triệu, thay `argsort` bằng `np.argpartition` để không phải sắp xếp toàn bộ.
````

### Mang theo sang bài sau

- Nói được shape trước khi chạy code là kỹ năng quan trọng nhất của bài này.
- Trục được nêu trong `axis` là trục biến mất.
- Broadcasting giúp code ngắn, và cũng là nơi lỗi im lặng ẩn náu. Dùng `assert` cho shape.

Bài tiếp theo, [Xử lý và khám phá dữ liệu](/lesson/du-lieu-voi-pandas), thêm tên cột và xử lý giá trị thiếu lên trên các mảng này.
