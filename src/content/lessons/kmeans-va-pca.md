## Trực giác

Bạn quản lý một chuỗi cửa hàng có 50.000 khách và muốn gửi ưu đãi khác nhau cho từng kiểu khách. Nhưng không ai ghi sẵn "đây là khách săn khuyến mãi", "đây là khách mua sỉ". Bạn chỉ có một bảng: số lần mua, giá trị đơn, tỉ lệ mua hàng giảm giá, và hàng trăm cột khác.

Từ đầu Module 2, dữ liệu nào cũng có cột đáp án. Lần này thì không. Kiểu học này gọi là **unsupervised learning** (học không giám sát): chỉ có $\mathbf{X}$, không có $\mathbf{y}$. Bài này học hai câu hỏi hay gặp nhất:

1. **Những ai giống nhau?** Hình dung bạn phải đặt 5 kho giao hàng trong thành phố. Đặt đại 5 kho. Mỗi khách chọn kho gần nhất. Dời từng kho về giữa đám khách của nó. Lặp lại tới khi không kho nào phải dời nữa. Xong, bạn vừa chạy **K-Means**.
2. **Có thể tả gọn hơn không?** Chiều cao tính bằng cm và chiều cao tính bằng inch là hai cột nhưng chỉ có một thông tin. Trong 200 cột thật cũng đầy sự lặp lại như thế, chỉ là khó thấy hơn. **PCA** tìm một số ít cột mới giữ được nhiều thông tin nhất. Nó giống như chọn góc chụp: chụp cái ghế từ trên xuống thì chỉ thấy hình vuông, chụp chéo thì ai cũng nhận ra cái ghế.

Cái khó chung là không có đáp án để chấm. K-Means luôn trả về đủ số nhóm bạn yêu cầu, kể cả khi dữ liệu chẳng có nhóm nào. Vì vậy, biết khi nào *không* nên tin nó cũng quan trọng như biết cách chạy nó.

```video
{
  "title": "Machine Learning Cơ Bản: K-Means Clustering trong 10 PHÚT",
  "source": "Học Lập Trình cùng Phát",
  "youtubeId": "7cg9HYKYO1A",
  "searchQuery": "Học Lập Trình cùng Phát Machine Learning Cơ Bản: K-Means Clustering trong 10 PHÚT",
  "length": "9:32",
  "lang": "vi",
  "note": "K-Means trong 10 phút tiếng Việt, xem xong đọc phần toán rất nhẹ."
}
```

## Nền tảng toán học

### K-Means muốn làm nhỏ cái gì?

Tổng bình phương khoảng cách từ mỗi điểm tới tâm nhóm của nó:

$$
J(\mathbf{c}, \mathbf{M}) = \sum_{i=1}^{n} \lVert \mathbf{x}_i - \boldsymbol{\mu}_{c_i} \rVert_2^2
\tag{1}
$$

- $\mathbf{x}_i$: $(d)$, điểm thứ $i$. $\mathbf{c}$: $(n)$, với $c_i$ là số của nhóm mà điểm $i$ thuộc về.
- $\boldsymbol{\mu}_k$ (đọc "muy"): $(d)$, tâm của nhóm $k$, còn gọi là **centroid**. Xếp $K$ tâm thành hàng ta được $\mathbf{M}$: $(K \times d)$.
- $J$: một con số, scikit-learn gọi là **inertia**. Càng nhỏ thì các nhóm càng gọn.

Tìm cách chia tốt nhất trong mọi cách là quá lâu. **Thuật toán Lloyd** đi tới một lời giải khá tốt bằng cách lặp hai bước:

$$
\text{(a)}\quad c_i \leftarrow \operatorname*{arg\,min}_{k}\, \lVert \mathbf{x}_i - \boldsymbol{\mu}_k \rVert_2^2,
\qquad
\text{(b)}\quad \boldsymbol{\mu}_k \leftarrow \frac{1}{\lvert S_k \rvert}\sum_{i \in S_k} \mathbf{x}_i
\tag{2}
$$

- (a) khách chọn kho gần nhất. $\operatorname*{arg\,min}_k$ là "$k$ nào cho giá trị nhỏ nhất".
- (b) kho dời về trung bình các khách của nó. $S_k$ là tập các điểm thuộc nhóm $k$, $\lvert S_k \rvert$ là số điểm.

Làm thử với sáu khách trên một con đường, ở vị trí 1, 2, 3, 10, 11, 12, và hai kho đặt rất dở ở 1 và 2:

| Vòng | Nhóm một | Nhóm hai | Hai kho dời về |
|---|---|---|---|
| 1 | 1 | 2, 3, 10, 11, 12 | 1 và 7,6 |
| 2 | 1, 2, 3 | 10, 11, 12 | 2 và 11 |
| 3 | không đổi | không đổi | dừng, $J = 2 + 2 = 4$ |

Vì sao luôn dừng? Bước (a) chỉ làm $J$ giảm hoặc giữ nguyên. Bước (b) cũng vậy, vì trung bình chính là điểm có tổng bình phương khoảng cách nhỏ nhất, như đã thấy ở [bài MLE](/lesson/uoc-luong-mle-va-map). Số cách chia nhóm là hữu hạn, nên không thể giảm mãi.

### Đặt kho ban đầu ở đâu?

Lời giải phụ thuộc chỗ bắt đầu. Nếu hai kho cùng rơi vào một khu, chúng thường chia đôi khu đó và để một kho khác gánh hai khu. **K-Means++** rải kho ra xa nhau: kho đầu chọn bừa, mỗi kho sau chọn trong các điểm dữ liệu với xác suất

$$
P(\mathbf{x}_i) = \frac{D_i^2}{\sum_{j=1}^{n} D_j^2}
\tag{3}
$$

- $D_i$: khoảng cách từ $\mathbf{x}_i$ tới kho gần nhất đã đặt, một con số.

Càng xa các kho hiện có thì càng dễ được chọn. Vẫn có chút ngẫu nhiên để không phải lúc nào cũng chộp lấy một điểm lạc loài. Ngoài ra, hãy chạy vài lần rồi giữ lần có $J$ nhỏ nhất.

### Bao nhiêu nhóm là vừa?

Không thể chọn $K$ bằng cách làm $J$ nhỏ nhất, vì mỗi khách một kho thì $J = 0$. Hai cách hay dùng:

- **Elbow** (khuỷu tay): vẽ $J$ theo $K$, tìm chỗ đường cong đang dốc bỗng thoải ra. Nhanh, nhưng thường khó nhìn.
- **Silhouette**: hỏi từng điểm "bạn gần nhóm mình hơn nhóm hàng xóm bao nhiêu?":

$$
s_i = \frac{b_i - a_i}{\max(a_i, b_i)}
\tag{4}
$$

- $a_i$: khoảng cách trung bình từ điểm $i$ tới các bạn cùng nhóm. $b_i$: tới nhóm hàng xóm gần nhất. Mỗi cái là một con số.
- $s_i$ nằm từ $-1$ tới 1. Gần 1 là nằm gọn trong nhóm, gần 0 là đứng ở ranh giới, âm là có lẽ vào nhầm nhóm.

Silhouette phải đo khoảng cách giữa mọi cặp điểm, nên chậm khi có trăm nghìn dòng. Hai thước đo nhẹ hơn, đều có sẵn trong scikit-learn, là **Davies–Bouldin** (nhóm to và sát nhau thì điểm cao, càng *thấp* càng tốt) và **Calinski–Harabasz** (phương sai giữa các nhóm chia cho phương sai trong nhóm, càng *cao* càng tốt). Cả ba đều thiên vị nhóm hình tròn, giống K-Means.

### PCA: tìm hướng trải rộng nhất

```video
{
  "title": "PCA là gì? Hiểu nhanh Principal Component Analysis",
  "source": "Gà AI",
  "youtubeId": "gtp6u8xjEls",
  "searchQuery": "Gà AI PCA là gì Hiểu nhanh Principal Component Analysis",
  "length": "10:13",
  "lang": "vi",
  "note": "PCA giải thích nhanh trong 10 phút."
}
```

Ý tưởng: hướng nào dữ liệu trải rộng thì hướng đó nói được nhiều. Hướng nào mọi điểm gần như bằng nhau thì bỏ đi cũng chẳng mất gì. "Trải rộng" đo bằng phương sai.

Trước hết trừ trung bình của từng cột để đám mây điểm nằm quanh gốc tọa độ, được $\mathbf{X}_c$: $(n \times d)$. Rồi tính **ma trận hiệp phương sai** (covariance matrix):

$$
\mathbf{C} = \frac{1}{n - 1}\,\mathbf{X}_c^\top \mathbf{X}_c
\tag{5}
$$

- $\mathbf{C}$: $(d \times d)$, đối xứng. Ô trên đường chéo là phương sai của từng cột. Ô $(j, k)$ cho biết cột $j$ và cột $k$ tăng giảm cùng nhau tới đâu.

Lấy một hướng $\mathbf{u}$: $(d)$, dài đúng 1. Chiếu dữ liệu lên hướng đó thì phương sai là $\mathbf{u}^\top\mathbf{C}\mathbf{u}$. Ta muốn số này lớn nhất mà vẫn giữ $\mathbf{u}$ dài 1. Đây đúng là kiểu bài "lớn nhất có điều kiện" của [bài Lagrange](/lesson/ham-loi-va-lagrange). Đạo hàm của $\mathbf{u}^\top\mathbf{C}\mathbf{u}$ là $2\mathbf{C}\mathbf{u}$ (có trong bảng ở [bài gradient](/lesson/dao-ham-gradient-chain-rule)), nên:

$$
\begin{aligned}
\nabla_{\mathbf{u}}\bigl[\mathbf{u}^\top\mathbf{C}\mathbf{u} - \lambda(\mathbf{u}^\top\mathbf{u} - 1)\bigr]
&= 2\mathbf{C}\mathbf{u} - 2\lambda\mathbf{u} = \mathbf{0} \\
\Longrightarrow\quad
\mathbf{C}\mathbf{u} &= \lambda\mathbf{u}
\end{aligned}
\tag{6}
$$

- $\lambda$: nhân tử Lagrange, một con số.

Nhìn quen không? Đó là định nghĩa **vector riêng** ở [bài biến đổi tuyến tính](/lesson/bien-doi-tuyen-tinh-va-eigenvector). Phương sai theo hướng đó đúng bằng trị riêng: $\mathbf{u}^\top\mathbf{C}\mathbf{u} = \lambda\,\mathbf{u}^\top\mathbf{u} = \lambda$. Vậy chỉ cần lấy vector riêng có trị riêng lớn nhất. Đó là **thành phần chính thứ nhất**. Thành phần thứ hai là vector riêng kế tiếp, và nó vuông góc với hướng đầu vì $\mathbf{C}$ đối xứng.

### Nén, rồi khôi phục

Ghép $k$ vector riêng đầu tiên thành $\mathbf{V}_k$: $(d \times k)$. Khi đó:

$$
\mathbf{Z} = \mathbf{X}_c\mathbf{V}_k,
\qquad
\hat{\mathbf{X}} = \mathbf{Z}\mathbf{V}_k^\top + \bar{\mathbf{x}}^\top,
\qquad
\mathrm{EVR}_j = \frac{\lambda_j}{\sum_{m=1}^{d}\lambda_m}
\tag{7}
$$

- $\mathbf{Z}$: $(n \times k)$, dữ liệu đã nén. $\hat{\mathbf{X}}$: $(n \times d)$, bản khôi phục.
- $\bar{\mathbf{x}}$: $(d)$, trung bình các cột, cộng trở lại vào mọi hàng.
- $\mathrm{EVR}_j$ (**explained variance ratio**): thành phần $j$ giữ được bao nhiêu phần của tổng phương sai.

Bình phương sai số khôi phục, tính trung bình trên mỗi mẫu (chia cho $n - 1$), đúng bằng tổng các trị riêng bị bỏ. Nói cách khác, giữ được nhiều phương sai nhất và khôi phục giống nhất là cùng một bài toán.

### Máy tính bằng SVD

Trong thực tế người ta không lập $\mathbf{C}$ mà phân tích thẳng $\mathbf{X}_c = \mathbf{U}\mathbf{S}\mathbf{V}^\top$ bằng [SVD](/lesson/ma-tran-doi-xung-va-svd). Thay vào (5):

$$
\mathbf{C} = \mathbf{V}\,\frac{\mathbf{S}^2}{n - 1}\,\mathbf{V}^\top
\quad\Longrightarrow\quad
\lambda_j = \frac{s_j^2}{n - 1}
\tag{8}
$$

- $\mathbf{V}$: $(d \times r)$, các cột chính là các thành phần chính. $\mathbf{S}$: $(r \times r)$, đường chéo là các giá trị suy biến $s_j$. $r = \min(n, d)$.

Cách này chính xác hơn vì không phải nhân $\mathbf{X}_c$ với chính nó, cùng lý do nên dùng `lstsq` ở [bài hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh).

### Họ hàng của PCA

| Cách | Khác PCA ở đâu | Dùng khi |
|---|---|---|
| Kernel PCA | Làm PCA ở không gian nhiều chiều hơn, bằng [mẹo kernel](/lesson/knn-naive-bayes-svm) | dữ liệu uốn cong, vài nghìn dòng trở xuống |
| ICA | Tìm các nguồn **độc lập** thay vì các hướng vuông góc | tách tiếng nói bị trộn, lọc sóng não |
| NMF | Chỉ cho số không âm, nên các phần chỉ cộng vào chứ không trừ nhau | ảnh, số đếm, [gom chủ đề](/lesson/van-ban-va-tf-idf) |
| t-SNE, UMAP | Chỉ cố giữ hàng xóm, bỏ qua khoảng cách xa | [vẽ ra để nhìn](/lesson/tsne-va-umap) |
| Autoencoder | Thay phép chiếu thẳng bằng mạng nơ-ron | [nhiều dữ liệu, cấu trúc phức tạp](/lesson/autoencoder-vae-gan) |

Cứ bắt đầu bằng PCA. Nó nhanh, không có gì để vặn, và cho biết ngay đã giữ lại bao nhiêu phần trăm.

## Trực quan hóa và video

![K-Means trên ba nhóm điểm. Trái: ba tâm khởi tạo cùng nằm trong một nhóm. Giữa: thuật toán đã hội tụ nhưng mắc kẹt, hai tâm chia đôi một nhóm còn tâm thứ ba gánh hai nhóm. Phải: khởi tạo rải xa nhau, mỗi tâm nằm giữa một nhóm.](/images/kmeans-tung-buoc.svg)

Dấu cộng là tâm nhóm, đường mảnh là quãng đường tâm đã đi. Hình giữa đã dừng hẳn: không điểm nào muốn đổi nhóm, không tâm nào muốn dời, nhưng $J$ lớn gấp nhiều lần hình bên phải. Nó mắc kẹt ở một **cực tiểu địa phương**. Khối code thứ hai ở dưới đếm xem chuyện này hay xảy ra tới đâu.

![Hai biểu đồ PCA. Trái: đám mây điểm nghiêng với hai trục chính vuông góc, trục thứ nhất dọc theo chiều dài đám mây. Phải: tỉ lệ phương sai tích lũy theo số thành phần trên ảnh chữ số, đạt 90% ở 21 thành phần trong tổng số 64.](/images/pca-truc-chinh.svg)

**Tự thử:** nghĩ trước, rồi kiểm tra.

1. Mở [mô phỏng biến đổi tuyến tính](/playground?id=linear-transform) và chọn **Đối xứng**. Ma trận hiệp phương sai luôn đối xứng. Hai vector riêng tạo với nhau góc bao nhiêu? Nếu ma trận đó là $\mathbf{C}$ thì thành phần chính thứ nhất là hướng nào?
2. Dữ liệu có hai cột giống hệt nhau, đã chuẩn hóa. Không cần tính, hãy đoán trị riêng thứ hai và hướng của thành phần thứ nhất.
3. Vẽ hai vòng tròn lồng nhau. K-Means với $K = 2$ sẽ cắt chúng thế nào? Vì sao?

````solution title="Đáp án phần Tự thử"
1. Góc vuông, như mọi ma trận đối xứng. Hai trị riêng là 3 và 1, nên thành phần chính thứ nhất là hướng ứng với số 3, tức là phương $(1, 1)$.
2. Trị riêng thứ hai bằng 0, vì theo hướng "cột này trừ cột kia" thì mọi điểm trùng nhau. Thành phần thứ nhất là phương $(1, 1)$, chia đều cho hai cột.
3. Nó cắt đôi cả hai vòng bằng một đường thẳng. Mỗi điểm về với tâm gần hơn, nên ranh giới giữa hai nhóm luôn là đường trung trực của hai tâm. K-Means không có cách nào khoanh vòng trong ra riêng, vì hai vòng tròn có chung một tâm.
````

```video
{
  "title": "Phân tích thành phần chính (Principal Component Analysis - PCA)",
  "source": "Chuc Nguyen Van",
  "youtubeId": "DzIMPvoNM1M",
  "searchQuery": "Chuc Nguyen Van Phân tích thành phần chính (Principal Component Analysis - PCA)",
  "length": "20:29",
  "lang": "vi",
  "note": "PCA giảng kỹ hơn, có phần toán."
}
```

```video
{
  "title": "StatQuest: K-means clustering",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "4b5d3muPQmA",
  "searchQuery": "StatQuest with Josh Starmer StatQuest: K-means clustering",
  "length": "8:30",
  "lang": "en",
  "note": "K-Means của StatQuest, có cả cách chọn số nhóm."
}
```

```video
{
  "title": "StatQuest: Principal Component Analysis (PCA), Step-by-Step",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "FgakZw6K1QQ",
  "searchQuery": "StatQuest with Josh Starmer StatQuest: Principal Component Analysis (PCA), Step-by-Step",
  "length": "21:58",
  "lang": "en",
  "note": "PCA từng bước trên một bảng nhỏ."
}
```

```video
{
  "title": "Principal Component Analysis (PCA)",
  "source": "Steve Brunton",
  "youtubeId": "fkf4IBRSeEc",
  "searchQuery": "Steve Brunton Principal Component Analysis (PCA)",
  "length": "13:46",
  "lang": "en",
  "note": "PCA nhìn từ SVD, nối thẳng với công thức (8)."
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

$J$ không bao giờ tăng giữa hai vòng. Nếu tự viết K-Means mà thấy $J$ tăng thì chắc chắn có lỗi.

### Chỗ bắt đầu quyết định kết quả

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

Chín nhóm này nhìn bằng mắt là ra ngay, vậy mà đặt kho ngẫu nhiên thất bại gần 4 trên 5 lần. K-Means++ khá hơn nhiều nhưng vẫn trượt gần một nửa. Vì vậy hãy đặt `n_init=10` để chạy 10 lần và lấy lần tốt nhất.

### Chọn số nhóm bằng silhouette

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

Trên dữ liệu có bốn nhóm thật, silhouette cao nhất ở $K = 4$. Còn trên những điểm rải đều hoàn toàn không có nhóm nào, K-Means vẫn chia đủ $K$ nhóm mà không hề cảnh báo, và silhouette vẫn quanh 0,4. Vậy đừng đọc một con số silhouette đứng một mình. Hãy so nó với dữ liệu rải đều cùng kích thước.

### PCA bằng hai cách

Hàm `np.linalg.eigh` tìm trị riêng và vector riêng của ma trận đối xứng, xếp từ nhỏ tới lớn, nên phải lật ngược lại:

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
    print(f"{k:2d} thành phần: ARI = {score:.2f}")
```

```output
 2 thành phần: ARI = 0.39
10 thành phần: ARI = 0.65
21 thành phần: ARI = 0.66
64 thành phần: ARI = 0.67
```

Giữ 10 tới 21 thành phần cho kết quả ngang với dùng cả 64 cột, mà mỗi phép đo khoảng cách rẻ hơn 3 tới 6 lần. (Mình chỉ in hai chữ số thập phân, vì chữ số thứ ba nhích lên xuống tùy loại CPU.) Hai thành phần thì vẽ được lên màn hình nhưng mất quá nhiều thông tin. Đừng chia nhóm trên hình 2D chỉ vì nó dễ nhìn.

## Bẫy thường gặp trong production

### Quên chuẩn hóa thì đơn vị đo quyết định tất cả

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

Cả hai thuật toán đều dựa vào khoảng cách bình phương, nên cột nào có số lớn thì cột đó cầm trịch. Với dữ liệu gốc, thành phần chính thứ nhất chỉ là cột thu nhập. Hãy chuẩn hóa khi các cột khác đơn vị. Ngoại lệ là khi mọi cột cùng đơn vị và độ lớn có ý nghĩa, như điểm ảnh ở ví dụ trên.

### Số của nhóm đổi sau mỗi lần huấn luyện

"Nhóm 2" hôm nay có thể là "nhóm 0" sau lần chạy tối mai, vì số thứ tự chỉ phụ thuộc chỗ bắt đầu. Nếu đội marketing viết cứng `if cluster == 2`, ưu đãi sẽ tới nhầm người mà không có lỗi nào hiện ra. Hãy bắt đầu lần sau từ các tâm của lần trước, hoặc ghép nhóm mới với nhóm cũ theo tâm gần nhất.

### Coi nhóm là sự thật

K-Means ngầm giả định các nhóm tròn và to như nhau. Nó cắt đôi một nhóm dài, và nhập một nhóm nhỏ vào nhóm lớn bên cạnh. Kết quả là một **cách chia tiện dụng hoặc không**, chứ không phải phát hiện khoa học về "bốn loại khách hàng". Hãy tự hỏi ba câu: chạy lại trên một nửa dữ liệu có ra nhóm tương tự không? Người làm nghiệp vụ có đặt được tên cho từng nhóm không? Gửi ưu đãi theo nhóm có thật sự hiệu quả hơn không? Nếu nhóm có hình dạng ngoằn ngoèo, hãy thử **DBSCAN** (có sẵn trong scikit-learn): nó nối những điểm nằm sát nhau thành nhóm, nhóm hình gì cũng được, và để riêng các điểm lẻ loi.

### Trải rộng không có nghĩa là có ích

PCA không hề nhìn thấy nhãn. Nếu dấu hiệu gian lận nằm ở một hướng ít trải rộng, PCA sẽ vứt nó đi đầu tiên mà vẫn báo "đã giữ 95% phương sai". Khi có nhãn, hãy coi số thành phần là một siêu tham số, chọn bằng [cross-validation](/lesson/overfitting-va-danh-gia-mo-hinh), và luôn so với phương án không dùng PCA.

### Tính lại PCA trên dữ liệu mới

Trung bình và $\mathbf{V}_k$ là thứ **đã học**, phải lấy từ tập train và lưu cùng mô hình. Tính lại trên dữ liệu mới sẽ ra hệ trục khác: thành phần có thể đổi dấu hoặc đổi thứ tự, và mô hình phía sau đọc nhầm từng cột.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "elbow-khong-co",
    "prompt": "Bạn vẽ inertia theo $K$ từ 2 tới 15: đường giảm đều, không có khuỷu. Silhouette nằm từ 0,36 tới 0,41 với mọi $K$, và dữ liệu rải đều cùng kích thước cũng cho khoảng 0,4. Kết luận nào hợp lý nhất?",
    "options": [
      { "text": "Chọn $K$ có silhouette cao nhất, vì 0,41 vẫn hơn hẳn 0,36 của các $K$ khác", "explanation": "Dữ liệu không có nhóm nào cũng đạt mức đó, nên chênh lệch này không có ý nghĩa." },
      { "text": "Có lẽ dữ liệu không có nhóm tách biệt, cần chia thì chọn $K$ theo nhu cầu", "explanation": "Đúng. Chia khách thành nhóm vẫn có thể tiện cho công việc, miễn là đừng trình bày như những nhóm có thật.", "correct": true },
      { "text": "Tăng $K$ tiếp cho tới khi inertia bằng 0, vì càng thấp thì càng sát dữ liệu", "explanation": "Inertia bằng 0 khi mỗi điểm là một nhóm, tức là chẳng tóm tắt được gì." },
      { "text": "K-Means chạy lỗi, vì đường inertia của dữ liệu nào cũng phải có khuỷu", "explanation": "Khuỷu chỉ xuất hiện khi các nhóm tách rõ. Không có khuỷu là thông tin về dữ liệu, không phải lỗi." }
    ]
  },
  {
    "id": "pca-mot-thanh-phan-99",
    "prompt": "PCA trên 30 cột khách hàng báo thành phần đầu giữ 99,8% phương sai. Đồng nghiệp đề nghị thay cả 30 cột bằng một cột. Kiểm tra gì trước?",
    "options": [
      { "text": "Đã chuẩn hóa chưa, có cột nào mang đơn vị lớn như đồng hay mili giây không", "explanation": "Đúng. Một cột cỡ hàng triệu có phương sai lớn gấp nhiều tỉ lần cột khác, nên thành phần đầu chỉ là chính cột đó.", "correct": true },
      { "text": "Không cần kiểm tra gì, giữ được 99,8% phương sai nghĩa là gần như không mất gì", "explanation": "Phương sai phụ thuộc đơn vị đo. Tốt bất thường là lý do để nghi ngờ." },
      { "text": "Số mẫu có đủ lớn và là bội số của 30 không, vì PCA chia dữ liệu theo cột", "explanation": "PCA không có yêu cầu nào như vậy." }
    ]
  },
  {
    "id": "kmeans-hai-lan-khac",
    "prompt": "Chạy `KMeans(8, n_init=1)` hai lần với seed khác nhau: inertia lần đầu là 5.210, lần hai là 7.940, các nhóm khác hẳn. Giải thích và cách xử lý nào đúng?",
    "options": [
      { "text": "Dữ liệu đã thay đổi giữa hai lần chạy, phải đọc lại file rồi chạy từ đầu", "explanation": "Chỉ riêng việc đổi seed đã đủ cho kết quả khác, chưa có lý do nghi ngờ dữ liệu." },
      { "text": "Lần hai chưa chạy xong, phải tăng `max_iter` tới khi hai lần bằng nhau", "explanation": "Lloyd thường dừng sau vài chục vòng. Lần hai rất có thể đã dừng, nhưng ở một chỗ kém." },
      { "text": "Lần hai kẹt ở cực tiểu địa phương kém hơn, tăng `n_init` để chọn lần tốt", "explanation": "Đúng. Cùng $K$ và cùng dữ liệu thì so inertia trực tiếp được.", "correct": true }
    ]
  },
  {
    "id": "pca-lam-giam-auc",
    "prompt": "Bộ phân loại có AUC 0,86. Thêm PCA giữ 95% phương sai, AUC còn 0,74. Mọi bước đều học đúng trên tập train. Vì sao?",
    "options": [
      { "text": "PCA có lỗi, vì giữ 95% phương sai thì chỉ được mất tối đa 5% chất lượng", "explanation": "Độ trải rộng của đầu vào và thông tin về nhãn là hai thứ khác nhau." },
      { "text": "Dấu hiệu phân biệt hai lớp nằm ở hướng ít trải rộng nên đã bị bỏ đi", "explanation": "Đúng. PCA không biết tới nhãn. Hãy bỏ PCA, giữ nhiều thành phần hơn, hoặc dùng regularization.", "correct": true },
      { "text": "Cần thêm dữ liệu để PCA ổn định", "explanation": "Có thêm dữ liệu thì các hướng được ước lượng chính xác hơn, nhưng hướng ít trải rộng vẫn bị bỏ." },
      { "text": "Phải cho PCA học cả tập test để các hướng khớp nhau", "explanation": "Đó là rò rỉ dữ liệu, và cũng không cứu được phần đã vứt đi." }
    ]
  }
]
```

### Bài tập

Một dây chuyền có 20 cảm biến. Khi máy chạy bình thường, chúng chỉ thay đổi theo vài yếu tố ẩn như tải và nhiệt độ môi trường, nên liên quan chặt với nhau. Khi hỏng, từng cảm biến vẫn trong khoảng cho phép nhưng **quan hệ** giữa chúng bị phá vỡ. Hãy dùng PCA để phát hiện.

Trước hết chuẩn hóa từng cảm biến, $z_j = (x_j - \bar{x}_j)/s_j$, với $\bar{x}_j$ và $s_j$ là trung bình và độ lệch chuẩn trên dữ liệu bình thường. Rồi nén, khôi phục và đo sai số:

$$
e(\mathbf{x}) = \lVert \mathbf{z} - \hat{\mathbf{z}} \rVert_2^2,
\qquad
\hat{\mathbf{z}} = \mathbf{V}_k\mathbf{V}_k^\top\mathbf{z}
$$

- $\mathbf{x}, \mathbf{z}, \hat{\mathbf{z}}$: $(d)$. $\mathbf{V}_k$: $(d \times k)$, học từ dữ liệu đã chuẩn hóa. $e$: một con số.

1. Viết class `PCADetector` với `fit(X)` và `score(X)`. Tự chọn $k$ để giữ 95% phương sai, đặt ngưỡng báo động ở phân vị 99% của điểm trên dữ liệu bình thường **không dùng để fit**.
2. So với cách đơn giản: báo động khi có cảm biến nào vượt ngưỡng riêng của nó. Chỉnh hai cách về cùng tỉ lệ báo nhầm 1%.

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

Luyện thêm có máy chấm: [K-Means](/practice/k-means), [PCA](/practice/pca), [khoảng cách từng cặp](/practice/khoang-cach-tung-cap), [luỹ thừa lặp tìm vector riêng](/practice/luy-thua-lap), [nén ảnh bằng hạng thấp](/practice/nen-hang-thap).

Bạn đã có đủ đồ nghề của machine learning cổ điển. Giờ là lúc dùng hết trong một việc trọn vẹn: [dự án dự đoán giá thuê nhà](/lesson/du-an-du-lieu-bang).
