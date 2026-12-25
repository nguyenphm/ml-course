## Trực giác

Một chuỗi cửa hàng có 50.000 khách và muốn gửi ưu đãi khác nhau cho từng kiểu khách. Không ai gán nhãn sẵn "khách săn khuyến mãi" hay "khách mua sỉ". Bạn chỉ có một bảng: số lần mua, giá trị đơn, tỉ lệ mua hàng giảm giá, và hàng trăm cột khác.

Đây là **unsupervised learning** (học không giám sát): có $\mathbf{X}$ nhưng không có $\mathbf{y}$. Bài này học hai câu hỏi thường gặp nhất và công cụ cơ bản nhất cho mỗi câu:

1. **Những ai giống nhau?** Hãy tưởng tượng phải đặt 5 trạm giao hàng cho một thành phố. Đặt thử 5 trạm, mỗi khách chọn trạm gần nhất, rồi dời từng trạm về giữa các khách của nó, và lặp lại. Đó đúng là thuật toán **K-Means**.
2. **Có thể mô tả gọn hơn không?** Chiều cao tính bằng cm và chiều cao tính bằng inch là hai cột nhưng chỉ có một thông tin. Trong 200 cột thật cũng có rất nhiều sự lặp lại như thế, chỉ là khó thấy hơn. **PCA** (Principal Component Analysis, phân tích thành phần chính) tìm một số ít trục mới giữ được nhiều thông tin nhất, giống như chọn góc chụp để bức ảnh phẳng vẫn cho thấy rõ nhất hình dạng của vật thể.

Khó khăn chung là không có đáp án để chấm điểm. K-Means luôn trả về đúng $K$ nhóm, kể cả khi dữ liệu không có nhóm nào. Vì vậy phần quan trọng không kém thuật toán là biết khi nào **không** nên tin nó.

## Nền tảng toán học

### Mục tiêu của K-Means

Chia $n$ điểm thành $K$ cụm sao cho mỗi điểm gần tâm cụm của nó:

$$
J(\mathbf{c}, \mathbf{M}) = \sum_{i=1}^{n} \lVert \mathbf{x}_i - \boldsymbol{\mu}_{c_i} \rVert_2^2
\tag{1}
$$

- $\mathbf{x}_i$: $(d)$, điểm thứ $i$. $\mathbf{M}$: $(K \times d)$, hàng $k$ là tâm $\boldsymbol{\mu}_k$ (**centroid**).
- $\mathbf{c}$: $(n)$, với $c_i \in \{1, \dots, K\}$ là cụm của điểm $i$.
- $J$: vô hướng, gọi là **inertia** hay tổng bình phương trong cụm.

Tìm cực tiểu toàn cục của $J$ là bài toán NP-khó. **Thuật toán Lloyd** đi tới một cực tiểu địa phương bằng cách luân phiên hai bước:

$$
\text{(a)}\quad c_i \leftarrow \operatorname*{arg\,min}_{k}\, \lVert \mathbf{x}_i - \boldsymbol{\mu}_k \rVert_2^2,
\qquad
\text{(b)}\quad \boldsymbol{\mu}_k \leftarrow \frac{1}{\lvert S_k \rvert}\sum_{i \in S_k} \mathbf{x}_i
\tag{2}
$$

- $S_k$: tập các điểm đang thuộc cụm $k$, $\lvert S_k \rvert$ là số phần tử.

Vì sao nó luôn dừng? Bước (a) chọn tâm gần nhất cho từng điểm nên $J$ không tăng. Bước (b) dời tâm về trung bình, mà trung bình chính là điểm có tổng bình phương khoảng cách nhỏ nhất (cùng lý do MLE của Gauss là trung bình, xem [bài 1.5](/lesson/uoc-luong-mle-va-map)), nên $J$ cũng không tăng. Số cách chia $n$ điểm là hữu hạn, nên quá trình phải kết thúc. Mỗi vòng tốn $O(nKd)$.

Ví dụ một chiều với các điểm 1, 2, 3, 10, 11, 12 và $K = 2$, bắt đầu từ hai tâm tệ là 1 và 2:

1. Gán: $\{1\}$ và $\{2, 3, 10, 11, 12\}$. Dời tâm: 1 và 7,6.
2. Gán lại (điểm giữa hai tâm là 4,3): $\{1, 2, 3\}$ và $\{10, 11, 12\}$. Dời tâm: 2 và 11.
3. Không điểm nào đổi cụm nên dừng, với $J = 2 + 2 = 4$.

### Khởi tạo: K-Means++

Lloyd chỉ tới cực tiểu địa phương, nên điểm bắt đầu quyết định kết quả. Nếu hai tâm rơi vào cùng một cụm thật, chúng thường mắc kẹt ở đó. **K-Means++** rải các tâm ra xa nhau: chọn tâm đầu ngẫu nhiên, rồi chọn mỗi tâm tiếp theo trong số các điểm dữ liệu với xác suất

$$
P(\mathbf{x}_i) = \frac{D_i^2}{\sum_{j=1}^{n} D_j^2}
\tag{3}
$$

- $D_i$: khoảng cách từ $\mathbf{x}_i$ tới tâm gần nhất đã chọn, vô hướng.

Điểm càng xa các tâm hiện có càng dễ được chọn, nhưng vẫn ngẫu nhiên để không luôn chộp lấy outlier. Ngoài ra nên chạy vài lần với seed khác nhau và giữ lần có $J$ nhỏ nhất.

### Chọn số cụm

$J$ luôn giảm khi $K$ tăng, và bằng 0 khi $K = n$, nên không thể chọn $K$ bằng cách cực tiểu hóa $J$. Hai cách thường dùng:

- **Elbow:** vẽ $J$ theo $K$, tìm chỗ đường cong chuyển từ dốc sang thoải. Nhanh nhưng thường mơ hồ.
- **Silhouette score:** với mỗi điểm $i$, so độ gần với cụm của mình và với cụm lân cận:

$$
s_i = \frac{b_i - a_i}{\max(a_i, b_i)} \in [-1, 1]
\tag{4}
$$

- $a_i$: khoảng cách trung bình từ điểm $i$ tới các điểm khác cùng cụm. $b_i$: khoảng cách trung bình tới các điểm của cụm gần nhất trong những cụm còn lại. Cả hai là vô hướng.

Gần 1 là nằm gọn trong cụm, gần 0 là nằm ở ranh giới, âm là có lẽ đã vào nhầm cụm. Điểm silhouette của cả cách chia là trung bình các $s_i$.

### PCA: tìm hướng trải rộng nhất

Trước hết trừ trung bình từng cột để được $\mathbf{X}_c$: $(n \times d)$. **Ma trận hiệp phương sai** (covariance matrix) là

$$
\mathbf{C} = \frac{1}{n - 1}\,\mathbf{X}_c^\top \mathbf{X}_c
\tag{5}
$$

- $\mathbf{C}$: $(d \times d)$, đối xứng. $C_{jj}$ là phương sai của cột $j$, $C_{jk}$ đo cột $j$ và cột $k$ biến thiên cùng nhau tới đâu.

Chiếu dữ liệu lên hướng đơn vị $\mathbf{u}$: $(d)$ được $n$ con số $\mathbf{X}_c\mathbf{u}$, có phương sai $\mathbf{u}^\top\mathbf{C}\mathbf{u}$. PCA tìm hướng có phương sai lớn nhất, với ràng buộc $\lVert \mathbf{u} \rVert_2 = 1$. Dùng nhân tử Lagrange $\lambda$:

$$
\begin{aligned}
\nabla_{\mathbf{u}}\bigl[\mathbf{u}^\top\mathbf{C}\mathbf{u} - \lambda(\mathbf{u}^\top\mathbf{u} - 1)\bigr]
&= 2\mathbf{C}\mathbf{u} - 2\lambda\mathbf{u} = \mathbf{0} \\
\Longrightarrow\quad
\mathbf{C}\mathbf{u} &= \lambda\mathbf{u}
\end{aligned}
\tag{6}
$$

Hướng cần tìm là **eigenvector** của $\mathbf{C}$, đã học ở [bài 1.2](/lesson/bien-doi-tuyen-tinh-va-eigenvector). Phương sai theo hướng đó bằng $\mathbf{u}^\top\mathbf{C}\mathbf{u} = \lambda$, đúng bằng eigenvalue, nên ta chọn eigenvalue lớn nhất. Vì $\mathbf{C}$ đối xứng, các eigenvector vuông góc với nhau, và thành phần thứ hai, thứ ba là các eigenvector tiếp theo.

### Nén, khôi phục và explained variance

Ghép $k$ eigenvector đầu thành $\mathbf{V}_k$: $(d \times k)$. Khi đó

$$
\mathbf{Z} = \mathbf{X}_c\mathbf{V}_k,
\qquad
\hat{\mathbf{X}} = \mathbf{Z}\mathbf{V}_k^\top + \bar{\mathbf{x}}^\top,
\qquad
\text{EVR}_j = \frac{\lambda_j}{\sum_{m=1}^{d}\lambda_m}
\tag{7}
$$

- $\mathbf{Z}$: $(n \times k)$, dữ liệu đã nén. $\hat{\mathbf{X}}$: $(n \times d)$, bản khôi phục. $\bar{\mathbf{x}}$: $(d)$, trung bình các cột.
- $\lambda_j$: eigenvalue thứ $j$, xếp giảm dần. $\text{EVR}_j$: **explained variance ratio**, tỉ lệ phương sai mà thành phần $j$ giữ được.

Phần bị mất cũng có công thức: trung bình bình phương khoảng cách khôi phục, tính với mẫu số $n - 1$, đúng bằng tổng các eigenvalue bị bỏ. Giữ phương sai lớn nhất và khôi phục chính xác nhất là cùng một bài toán.

### Tính bằng SVD

Trong thực tế người ta không tạo $\mathbf{C}$ mà dùng SVD trực tiếp: $\mathbf{X}_c = \mathbf{U}\mathbf{S}\mathbf{V}^\top$, với $\mathbf{U}$: $(n \times r)$, $\mathbf{S}$: $(r \times r)$ chéo, $\mathbf{V}$: $(d \times r)$ và $r = \min(n, d)$. Thay vào (5):

$$
\mathbf{C} = \mathbf{V}\,\frac{\mathbf{S}^2}{n - 1}\,\mathbf{V}^\top
\quad\Longrightarrow\quad
\lambda_j = \frac{s_j^2}{n - 1}
\tag{8}
$$

- $s_j$: singular value thứ $j$, vô hướng.

Các cột của $\mathbf{V}$ chính là các thành phần chính. Cách này chính xác hơn vì không bình phương condition number, cùng lý do nên dùng `lstsq` thay cho normal equation ở [bài 2.1](/lesson/hoi-quy-tuyen-tinh).

## Trực quan hóa và video

![K-Means trên ba nhóm điểm. Trái: ba tâm khởi tạo cùng nằm trong một nhóm. Giữa: thuật toán đã hội tụ nhưng mắc kẹt, hai tâm chia đôi một nhóm còn tâm thứ ba gánh hai nhóm. Phải: khởi tạo rải xa nhau, mỗi tâm nằm giữa một nhóm.](/images/kmeans-tung-buoc.svg)

Dấu cộng là tâm cụm, đường mảnh là quãng đường tâm đã đi. Hình giữa đã hội tụ: không điểm nào muốn đổi cụm và không tâm nào muốn dời đi, nhưng $J$ lớn gấp nhiều lần hình bên phải. Đó là một cực tiểu địa phương. Khối code thứ hai ở dưới đếm xem chuyện này xảy ra thường xuyên tới đâu.

![Hai biểu đồ PCA. Trái: đám mây điểm nghiêng với hai trục chính vuông góc, trục thứ nhất dọc theo chiều dài đám mây. Phải: tỉ lệ phương sai tích lũy theo số thành phần trên ảnh chữ số, đạt 90% ở 21 thành phần trong tổng số 64.](/images/pca-truc-chinh.svg)

**Tự thử:** suy nghĩ trước, rồi kiểm tra bằng các khối code.

1. Mở [Linear Transform Lab](/playground?id=linear-transform) và chọn **Đối xứng**. Ma trận hiệp phương sai luôn đối xứng. Hai eigenvector tạo với nhau góc bao nhiêu? Nếu ma trận đó là $\mathbf{C}$, thành phần chính thứ nhất là hướng nào?
2. Dữ liệu có hai cột giống hệt nhau, đã chuẩn hóa. Không cần tính, hãy đoán eigenvalue thứ hai và hướng của thành phần thứ nhất.
3. Vẽ hai vòng tròn đồng tâm. K-Means với $K = 2$ sẽ cắt chúng thế nào? Vì sao?

### Video tham khảo

```video
{
  "title": "StatQuest: K-means clustering",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "4b5d3muPQmA",
  "searchQuery": "StatQuest K-means clustering"
}
```

```video
{
  "title": "StatQuest: Principal Component Analysis (PCA), Step-by-Step",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "FgakZw6K1QQ",
  "searchQuery": "StatQuest Principal Component Analysis PCA Step-by-Step"
}
```

```video
{
  "title": "Principal Component Analysis (PCA)",
  "source": "Steve Brunton",
  "youtubeId": "fkf4IBRSeEc",
  "searchQuery": "Steve Brunton Principal Component Analysis PCA singular value decomposition"
}
```

## Code thực hành

### K-Means từ đầu

```python title="Công thức (2), đối chiếu với scikit-learn"
import numpy as np
from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs


def assign(X: np.ndarray, centers: np.ndarray) -> tuple[np.ndarray, float]:
    """Bước (a). Trả về nhãn cụm (n,) và inertia J."""
    # (n, 1, d) - (1, K, d) broadcast thành (n, K, d)
    squared = ((X[:, None] - centers[None]) ** 2).sum(axis=2)  # (n, K)
    return squared.argmin(axis=1), float(squared.min(axis=1).sum())


def kmeans(
    X: np.ndarray, centers: np.ndarray, max_iter: int = 100
) -> tuple[np.ndarray, np.ndarray, list[float]]:
    """X: (n, d), centers: (K, d). Trả về nhãn, tâm và J từng vòng."""
    centers, history = centers.copy(), []
    for _ in range(max_iter):
        labels, inertia = assign(X, centers)
        history.append(inertia)
        updated = np.array([
            X[labels == k].mean(axis=0) if np.any(labels == k)
            else centers[k]  # cụm rỗng: giữ nguyên tâm cũ
            for k in range(len(centers))
        ])  # bước (b)
        if np.allclose(updated, centers):  # tâm đứng yên thì dừng
            break
        centers = updated
    return labels, centers, history


line = np.array([[1.0], [2], [3], [10], [11], [12]])
_, centers, history = kmeans(line, np.array([[1.0], [2.0]]))
print("ví dụ một chiều: tâm", centers.ravel(), "J =", history[-1])

X, _ = make_blobs(n_samples=600, centers=4, random_state=3)  # (600, 2)
start = X[np.random.default_rng(0).choice(600, 4, replace=False)]
labels, centers, history = kmeans(X, start)
print("J giảm dần:", np.round(history, 1))
sk = KMeans(4, init=start, n_init=1, tol=0).fit(X)
print("khớp sklearn:", np.isclose(history[-1], sk.inertia_),
      np.array_equal(labels, sk.labels_))
```

```output
ví dụ một chiều: tâm [ 2. 11.] J = 4.0
J giảm dần: [9054.6 1656.7 1205.4 1205.2]
khớp sklearn: True True
```

$J$ không bao giờ tăng giữa hai vòng. Nếu tự viết K-Means mà thấy $J$ tăng, chắc chắn có lỗi.

### Khởi tạo quyết định kết quả

```python title="Khởi tạo ngẫu nhiên và K-Means++, 200 lần chạy"
import numpy as np
from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs


def plus_plus(
    X: np.ndarray, K: int, rng: np.random.Generator
) -> np.ndarray:
    """Công thức (3). Trả về K tâm, shape: (K, d)."""
    centers = [X[rng.integers(len(X))]]  # tâm đầu tiên: ngẫu nhiên
    for _ in range(K - 1):
        gaps = X[:, None] - np.array(centers)[None]  # (n, đã chọn, d)
        d2 = (gaps**2).sum(axis=2).min(axis=1)  # D_i bình phương, (n,)
        centers.append(X[rng.choice(len(X), p=d2 / d2.sum())])
    return np.array(centers)


grid = np.array([[i, j] for i in range(3) for j in range(3)]) * 6.0
X, _ = make_blobs(n_samples=900, centers=grid, cluster_std=0.8,
                  random_state=0)  # 9 nhóm tách rời rõ ràng
rng = np.random.default_rng(0)
results = {"ngẫu nhiên": [], "K-Means++": []}
for _ in range(200):
    random_start = X[rng.choice(len(X), 9, replace=False)]
    for name, start in (("ngẫu nhiên", random_start),
                        ("K-Means++", plus_plus(X, 9, rng))):
        model = KMeans(9, init=start, n_init=1).fit(X)
        results[name].append(model.inertia_)

best = min(min(values) for values in results.values())
for name, values in results.items():
    success = np.mean(np.array(values) < 1.01 * best)
    print(f"{name:10s}: tìm đúng 9 nhóm trong {success:.0%} số lần, "
          f"J trung bình {np.mean(values):.0f} (tốt nhất {best:.0f})")
```

```output
ngẫu nhiên: tìm đúng 9 nhóm trong 22% số lần, J trung bình 2665 (tốt nhất 1099)
K-Means++ : tìm đúng 9 nhóm trong 55% số lần, J trung bình 1913 (tốt nhất 1099)
```

Chín nhóm này mắt thường nhìn ra ngay, vậy mà khởi tạo ngẫu nhiên thất bại gần 4 trên 5 lần. K-Means++ khá hơn nhiều nhưng vẫn trượt gần một nửa, nên cần đặt `n_init=10` để chạy nhiều lần và lấy kết quả tốt nhất.

### Chọn số cụm bằng silhouette

```python title="Công thức (4) từ đầu"
import numpy as np
from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs
from sklearn.metrics import silhouette_score


def silhouette(X: np.ndarray, labels: np.ndarray) -> float:
    """Trung bình s_i. Tốn O(n^2) bộ nhớ, chỉ dùng cho n nhỏ."""
    diff = X[:, None] - X[None]  # shape: (n, n, d)
    D = np.sqrt((diff**2).sum(axis=2))  # khoảng cách mọi cặp, (n, n)
    ids, sizes = np.unique(labels, return_counts=True)
    own = np.searchsorted(ids, labels)  # vị trí cụm của từng điểm
    # sums[i, k]: tổng khoảng cách từ điểm i tới cụm k
    sums = np.stack([D[:, labels == k].sum(axis=1) for k in ids], axis=1)
    rows = np.arange(len(X))
    a = sums[rows, own] / np.maximum(sizes[own] - 1, 1)  # bỏ chính nó
    means = sums / sizes
    means[rows, own] = np.inf  # không xét cụm của mình khi tìm b
    b = means.min(axis=1)
    s = (b - a) / np.maximum(a, b)
    s[sizes[own] == 1] = 0  # quy ước cho cụm chỉ có một điểm
    return float(s.mean())


blobs, _ = make_blobs(n_samples=400, centers=4, random_state=3)
noise = np.random.default_rng(0).uniform(size=(400, 2))  # không có cụm
print(" K   J (4 nhóm)  silhouette   silhouette (nhiễu đều)")
for K in range(2, 8):
    model = KMeans(K, n_init=10, random_state=0).fit(blobs)
    mine = silhouette(blobs, model.labels_)
    assert np.isclose(mine, silhouette_score(blobs, model.labels_))
    on_noise = KMeans(K, n_init=10, random_state=0).fit_predict(noise)
    print(f"{K:2d}   {model.inertia_:9.0f}   {mine:9.3f}"
          f"   {silhouette(noise, on_noise):12.3f}")
```

```output
 K   J (4 nhóm)  silhouette   silhouette (nhiễu đều)
 2        6329       0.627          0.373
 3        2732       0.621          0.382
 4         802       0.725          0.413
 5         703       0.628          0.394
 6         637       0.515          0.404
 7         559       0.433          0.403
```

Trên dữ liệu có bốn nhóm, silhouette cao nhất ở $K = 4$. Trên nhiễu đều, K-Means vẫn trả về đủ $K$ cụm mà không hề cảnh báo, và silhouette quanh 0,4 dù chẳng có cấu trúc gì. Vì vậy đừng đọc một con số silhouette riêng lẻ, hãy so với kết quả trên dữ liệu nhiễu cùng kích thước.

### PCA bằng hai cách

```python title="Công thức (5) tới (8), đối chiếu với scikit-learn"
import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA


def pca_eig(X: np.ndarray, k: int) -> tuple[np.ndarray, np.ndarray]:
    """Trả về (V_k: (d, k), mọi eigenvalue giảm dần: (d,))."""
    centered = X - X.mean(axis=0)
    C = centered.T @ centered / (len(X) - 1)  # shape: (d, d)
    values, vectors = np.linalg.eigh(C)  # eigh trả về tăng dần
    return vectors[:, ::-1][:, :k], values[::-1]


def pca_svd(X: np.ndarray, k: int) -> tuple[np.ndarray, np.ndarray]:
    """Cùng kết quả mà không tạo ma trận hiệp phương sai."""
    centered = X - X.mean(axis=0)
    _, s, Vt = np.linalg.svd(centered, full_matrices=False)
    return Vt[:k].T, s**2 / (len(X) - 1)  # công thức (8)


X = load_digits().data  # ảnh chữ số 8x8, shape: (1797, 64)
V, values = pca_eig(X, k=10)
V_svd, values_svd = pca_svd(X, k=10)
sk = PCA(n_components=10).fit(X)
print("eigenvalue khớp:", np.allclose(values, values_svd),
      np.allclose(values[:10], sk.explained_variance_))
# Dấu của eigenvector là tùy ý, nên so trị tuyệt đối của tích vô hướng
print("hướng khớp:", np.allclose(np.abs((V * V_svd).sum(axis=0)), 1),
      np.allclose(np.abs((V.T * sk.components_).sum(axis=1)), 1))

ratio = np.cumsum(values) / values.sum()  # EVR tích lũy
for target in (0.5, 0.8, 0.9, 0.95):
    k = int(np.searchsorted(ratio, target)) + 1
    print(f"giữ {target:.0%} phương sai: cần {k} trong 64 thành phần")

mean = X.mean(axis=0)
restored = (X - mean) @ V @ V.T + mean  # công thức (7)
lost = ((X - restored) ** 2).sum() / (len(X) - 1)
print(f"mất khi khôi phục {lost:.2f}, "
      f"tổng eigenvalue bị bỏ {values[10:].sum():.2f}")
```

```output
eigenvalue khớp: True True
hướng khớp: True True
giữ 50% phương sai: cần 5 trong 64 thành phần
giữ 80% phương sai: cần 13 trong 64 thành phần
giữ 90% phương sai: cần 21 trong 64 thành phần
giữ 95% phương sai: cần 29 trong 64 thành phần
mất khi khôi phục 314.69, tổng eigenvalue bị bỏ 314.69
```

### Ghép hai công cụ

```python title="Nén bằng PCA rồi phân cụm ảnh chữ số"
import numpy as np
from sklearn.cluster import KMeans
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.metrics import adjusted_rand_score

X, digit = load_digits(return_X_y=True)  # nhãn chỉ dùng để kiểm tra
for k in (2, 10, 21, 64):
    Z = PCA(n_components=k, random_state=0).fit_transform(X)
    labels = KMeans(10, n_init=10, random_state=0).fit_predict(Z)
    # ARI: 1 là trùng khớp hoàn toàn, 0 là ngang với gán ngẫu nhiên
    score = adjusted_rand_score(digit, labels)
    print(f"{k:2d} thành phần: ARI = {score:.3f}")
```

```output
 2 thành phần: ARI = 0.393
10 thành phần: ARI = 0.652
21 thành phần: ARI = 0.663
64 thành phần: ARI = 0.666
```

Giữ 10 tới 21 thành phần cho kết quả ngang với dùng cả 64 cột, trong khi mỗi khoảng cách rẻ hơn 3 tới 6 lần. Hai thành phần thì vẽ được lên màn hình nhưng mất quá nhiều thông tin. Đừng phân cụm trên hình 2D chỉ vì nó dễ nhìn.

## Bẫy thường gặp trong production

### Quên chuẩn hóa: đơn vị quyết định tất cả

```python title="Thu nhập tính bằng đồng lấn át mọi thứ"
import numpy as np
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.metrics import adjusted_rand_score
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(0)
group = np.repeat([0, 1], 300)  # hai kiểu khách thật sự khác nhau
visits = np.where(group == 0, 3.0, 12.0) + rng.normal(0, 1.5, 600)
income = rng.normal(15e6, 5e6, 600)  # đồng, không liên quan tới nhóm
X = np.column_stack([visits, income])  # shape: (600, 2)

for name, data in (("gốc", X),
                   ("chuẩn hóa", StandardScaler().fit_transform(X))):
    labels = KMeans(2, n_init=10, random_state=0).fit_predict(data)
    first = np.abs(PCA(1).fit(data).components_[0])
    print(f"{name:9s}: ARI = {adjusted_rand_score(group, labels):.2f}, "
          f"thành phần 1 = {first.round(2)}")
```

```output
gốc      : ARI = -0.00, thành phần 1 = [0. 1.]
chuẩn hóa: ARI = 0.98, thành phần 1 = [0.71 0.71]
```

Cả hai thuật toán đều dựa trên khoảng cách bình phương, nên cột có số lớn thống trị. Với dữ liệu gốc, thành phần chính thứ nhất chỉ là cột thu nhập. Chuẩn hóa là mặc định nên làm khi các cột khác đơn vị. Ngoại lệ là khi mọi cột cùng đơn vị và độ lớn có ý nghĩa, như điểm ảnh ở ví dụ trên.

### Số thứ tự cụm đổi sau mỗi lần huấn luyện

"Cụm 2" hôm nay có thể là "cụm 0" sau lần huấn luyện tối mai, vì số thứ tự chỉ phụ thuộc khởi tạo. Nếu chiến dịch marketing viết cứng `if cluster == 2`, ưu đãi sẽ tới nhầm người mà không có lỗi nào. Hãy khởi tạo lần sau bằng các tâm của lần trước, hoặc ghép cụm mới với cụm cũ theo tâm gần nhất rồi mới cập nhật. Đồng thời theo dõi tỉ lệ khách đổi cụm giữa hai lần.

### Coi cụm là sự thật

K-Means giả định cụm tròn, kích thước tương đương. Nó cắt đôi một cụm dài, và nhập một cụm nhỏ vào cụm lớn bên cạnh. Các cụm nó trả về là một **cách chia hữu ích hoặc không**, không phải phát hiện khoa học về "bốn loại khách hàng". Kiểm tra bằng ba câu: chạy lại trên một nửa dữ liệu có ra cụm tương tự không? Người làm nghiệp vụ có đặt tên được cho từng cụm không? Hành động theo cụm có tốt hơn không, khi đo bằng A/B test? Nếu cụm có hình dạng phức tạp, thử DBSCAN hoặc Gaussian mixture.

### Phương sai lớn không có nghĩa là hữu ích cho nhãn

PCA không hề nhìn thấy $\mathbf{y}$. Nếu tín hiệu phân biệt gian lận nằm ở một hướng có phương sai nhỏ, PCA sẽ vứt nó đi đầu tiên mà vẫn báo "giữ 95% phương sai". Trong một pipeline có giám sát, hãy coi số thành phần là siêu tham số và chọn bằng [cross-validation](/lesson/overfitting-va-danh-gia-mo-hinh), luôn kèm phương án không dùng PCA. Với mô hình cây, PCA thường gây hại vì trộn các đặc trưng đang dễ chia thành tổ hợp khó đọc.

### Fit PCA trên toàn bộ dữ liệu, hoặc fit lại lúc phục vụ

Trung bình và $\mathbf{V}_k$ là tham số đã học, phải lấy từ tập train và lưu cùng mô hình. Fit lại PCA trên dữ liệu mới tạo ra hệ trục khác: thành phần có thể đổi dấu hoặc đổi thứ tự, và mô hình phía sau đọc nhầm từng cột. Nếu cập nhật PCA thì phải huấn luyện lại mọi mô hình dùng đầu ra của nó, và tính lại mọi embedding đã lưu.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "elbow-khong-co",
    "prompt": "Bạn vẽ inertia theo $K$ từ 2 tới 15: đường giảm đều, không có khuỷu. Silhouette nằm trong khoảng 0,36 tới 0,41 với mọi $K$, và nhiễu đều cùng kích thước cũng cho khoảng 0,4. Kết luận nào hợp lý nhất?",
    "options": [
      { "text": "Chọn $K$ có silhouette cao nhất là 0,41", "explanation": "Chênh lệch 0,05 không có ý nghĩa khi nhiễu không có cụm cũng đạt mức đó." },
      { "text": "Dữ liệu có lẽ không có cụm tách biệt trên các đặc trưng này. Nếu vẫn cần chia nhóm thì chọn $K$ theo nhu cầu sử dụng", "explanation": "Đúng. Kết quả ngang với nhiễu đều nghĩa là không có bằng chứng về cấu trúc cụm. Chia khách thành nhóm vẫn có thể tiện cho vận hành, miễn là không trình bày chúng như các nhóm có thật.", "correct": true },
      { "text": "Tăng $K$ tới khi inertia bằng 0", "explanation": "Inertia bằng 0 khi mỗi điểm là một cụm, tức không còn tóm tắt được gì." },
      { "text": "K-Means bị lỗi vì inertia phải có khuỷu", "explanation": "Khuỷu chỉ xuất hiện khi dữ liệu có các nhóm tách rõ. Không có khuỷu là thông tin về dữ liệu, không phải lỗi." }
    ]
  },
  {
    "id": "pca-mot-thanh-phan-99",
    "prompt": "PCA trên 30 đặc trưng khách hàng báo thành phần đầu giữ 99,8% phương sai. Đồng nghiệp đề nghị thay cả 30 cột bằng một cột. Kiểm tra gì trước?",
    "options": [
      { "text": "Các cột đã được chuẩn hóa chưa, có cột nào mang đơn vị lớn như đồng hay mili giây không", "explanation": "Đúng. Một cột cỡ hàng triệu có phương sai lớn gấp nhiều tỉ lần các cột khác, nên thành phần đầu chỉ là chính cột đó. Chuẩn hóa rồi xem lại tỉ lệ.", "correct": true },
      { "text": "Không cần kiểm tra, 99,8% là quá tốt", "explanation": "Con số này đo phần phương sai được giữ, mà phương sai phụ thuộc đơn vị. Tốt bất thường là lý do để nghi ngờ." },
      { "text": "Số mẫu có là bội số của 30 không", "explanation": "PCA không có yêu cầu nào như vậy." }
    ]
  },
  {
    "id": "kmeans-hai-lan-khac",
    "prompt": "Chạy `KMeans(8, n_init=1)` hai lần với seed khác nhau: inertia lần đầu là 5.210, lần hai là 7.940, và các cụm khác hẳn. Giải thích và cách xử lý nào đúng?",
    "options": [
      { "text": "Dữ liệu đã thay đổi giữa hai lần chạy", "explanation": "Chỉ riêng việc đổi seed đã đủ để ra kết quả khác, nên chưa có lý do nghi ngờ dữ liệu." },
      { "text": "Thuật toán chưa hội tụ, cần tăng `max_iter`", "explanation": "Lloyd thường hội tụ sau vài chục vòng. Lần thứ hai rất có thể đã hội tụ, nhưng vào một cực tiểu địa phương kém." },
      { "text": "Lần hai kẹt ở cực tiểu địa phương kém hơn. Tăng `n_init` và giữ lần có inertia nhỏ nhất", "explanation": "Đúng. Với cùng $K$ và cùng dữ liệu, inertia so sánh được trực tiếp. Nếu các lần chạy tốt nhất vẫn cho cụm khác nhau, hãy nghi ngờ rằng cấu trúc cụm không rõ ràng.", "correct": true }
    ]
  },
  {
    "id": "pca-lam-giam-auc",
    "prompt": "Mô hình phân loại có AUC 0,86. Thêm PCA giữ 95% phương sai vào pipeline, AUC còn 0,74. Mọi bước đều fit đúng trên tập train. Giải thích nào khả dĩ nhất?",
    "options": [
      { "text": "PCA có lỗi, vì giữ 95% phương sai thì chỉ được mất tối đa 5% chất lượng", "explanation": "Phương sai của đầu vào và thông tin về nhãn là hai thứ khác nhau. Không có quan hệ tỉ lệ nào giữa chúng." },
      { "text": "Tín hiệu phân biệt hai lớp nằm ở hướng có phương sai nhỏ nên đã bị bỏ đi", "explanation": "Đúng. PCA chọn hướng theo độ trải rộng của $\\mathbf{X}$ mà không biết tới $\\mathbf{y}$. Hãy bỏ PCA, giữ nhiều thành phần hơn, hoặc dùng regularization.", "correct": true },
      { "text": "Cần thêm dữ liệu để PCA ổn định", "explanation": "Thêm dữ liệu giúp ước lượng hướng chính xác hơn, nhưng hướng có phương sai nhỏ vẫn bị bỏ." },
      { "text": "Phải fit PCA trên cả tập test để các hướng khớp nhau", "explanation": "Đó là data leakage, và cũng không cứu được tín hiệu đã bị vứt bỏ." }
    ]
  }
]
```

### Bài tập

Một dây chuyền có 20 cảm biến, nhưng máy chạy bình thường chỉ thay đổi theo vài yếu tố ẩn (tải, nhiệt độ môi trường, tốc độ), nên các cảm biến liên quan chặt với nhau. Khi hỏng, từng cảm biến vẫn trong khoảng cho phép nhưng **quan hệ** giữa chúng bị phá vỡ. Dùng PCA để phát hiện: fit trên dữ liệu bình thường, rồi đo sai số khôi phục

$$
e(\mathbf{x}) = \lVert \mathbf{x} - \hat{\mathbf{x}} \rVert_2^2,
\qquad
\hat{\mathbf{x}} = \bar{\mathbf{x}} + \mathbf{V}_k\mathbf{V}_k^\top(\mathbf{x} - \bar{\mathbf{x}})
$$

- $\mathbf{x}, \hat{\mathbf{x}}, \bar{\mathbf{x}}$: $(d)$. $\mathbf{V}_k$: $(d \times k)$. $e$: vô hướng.

1. Viết class `PCADetector` với `fit(X)` và `score(X)`. Tự chọn $k$ để giữ 95% phương sai, đặt ngưỡng báo động ở phân vị 99% của điểm trên dữ liệu bình thường **không dùng để fit**.
2. So với cách đơn giản: báo động khi có cảm biến nào vượt ngưỡng riêng của nó. Chỉnh hai cách về cùng tỉ lệ báo động nhầm 1%.

````solution title="Lời giải"
Dữ liệu bình thường nằm gần một mặt phẳng $k$ chiều. Điểm hỏng lệch khỏi mặt phẳng đó nên có sai số khôi phục lớn, dù từng tọa độ trông vẫn bình thường. Ngưỡng phải lấy từ dữ liệu không dùng để fit, vì PCA đã được chọn để làm sai số trên tập fit nhỏ nhất.

```python title="Phát hiện bất thường bằng sai số khôi phục"
import numpy as np


class PCADetector:
    """Học quan hệ bình thường giữa các cảm biến."""

    def __init__(self, keep: float = 0.95) -> None:
        self.keep = keep

    def fit(self, X: np.ndarray) -> "PCADetector":
        """X: (n, d), chỉ gồm dữ liệu bình thường."""
        self.mean, self.std = X.mean(axis=0), X.std(axis=0)  # (d,)
        Z = (X - self.mean) / self.std
        _, s, Vt = np.linalg.svd(Z, full_matrices=False)
        ratio = np.cumsum(s**2) / np.sum(s**2)  # EVR tích lũy
        k = int(np.searchsorted(ratio, self.keep)) + 1
        self.V = Vt[:k].T  # shape: (d, k)
        return self

    def score(self, X: np.ndarray) -> np.ndarray:
        """Sai số khôi phục của từng mẫu, shape: (n,)."""
        Z = (X - self.mean) / self.std
        return ((Z - Z @ self.V @ self.V.T) ** 2).sum(axis=1)


rng = np.random.default_rng(0)
mixing = rng.normal(size=(3, 20))  # 3 yếu tố ẩn ra 20 cảm biến


def normal_data(n: int) -> np.ndarray:
    hidden = rng.normal(size=(n, 3))
    return hidden @ mixing + rng.normal(0, 0.1, size=(n, 20))


train, calibration, healthy = (normal_data(2000) for _ in range(3))
broken = normal_data(500)
# Cảm biến số 7 kẹt ở giá trị của một thời điểm khác
broken[:, 7] = rng.permutation(broken[:, 7])

detector = PCADetector().fit(train)
print("số thành phần giữ lại:", detector.V.shape[1])


def largest_z(X: np.ndarray) -> np.ndarray:
    """Cách đơn giản: cảm biến lệch xa trung bình nhất."""
    return np.abs((X - detector.mean) / detector.std).max(axis=1)


for name, score in (("từng cảm biến", largest_z),
                    ("PCA", detector.score)):
    limit = np.quantile(score(calibration), 0.99)
    print(f"{name:13s}: báo nhầm {np.mean(score(healthy) > limit):.1%}, "
          f"bắt được {np.mean(score(broken) > limit):.1%}")
```

```output
số thành phần giữ lại: 3
từng cảm biến: báo nhầm 1.1%, bắt được 1.0%
PCA          : báo nhầm 0.9%, bắt được 69.8%
```

Giá trị của cảm biến 7 vẫn có phân phối y như cũ, nên cách nhìn từng cảm biến gần như mù. PCA nhìn vào quan hệ nên bắt được phần lớn. Những mẫu lọt lưới là khi giá trị sai tình cờ gần giá trị đúng.
````

### Mang theo sang Module 3

- K-Means luân phiên gán và dời tâm, chỉ tới cực tiểu địa phương, và luôn trả về đủ $K$ cụm dù có hay không.
- PCA chọn các eigenvector của ma trận hiệp phương sai có eigenvalue lớn nhất. Tính bằng SVD.
- Cả hai nhạy với đơn vị đo, và không biết gì về nhãn.

Hết Module 2, bạn đã tự viết hồi quy, phân loại, cây, boosting, phân cụm và giảm chiều. Các mô hình tuyến tính cần bạn tự nghĩ ra đặc trưng tốt. Module 3 để mô hình tự học đặc trưng, bắt đầu với [Mạng nơ-ron và backpropagation](/lesson/mang-neural-va-backpropagation): nhiều hồi quy logistic xếp chồng lên nhau.
