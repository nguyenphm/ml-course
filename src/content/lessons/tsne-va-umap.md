## Trực giác

Bạn có 1.800 ảnh chữ số viết tay, mỗi ảnh là 64 con số. Bạn muốn *nhìn* chúng. Nhưng mắt chỉ thấy được hai chiều, tối đa là ba.

[PCA](/lesson/kmeans-va-pca) chiếu dữ liệu lên hai hướng trải rộng nhất, giống như chiếu đèn pin rồi nhìn bóng trên tường. Bóng của một khu phố nhìn từ trên xuống thì đẹp, nhưng bóng của một cuộn len thì chỉ là một đốm tròn: những sợi ở xa nhau trên cuộn len bị đè lên nhau hết.

Có cách khác. Hãy tưởng tượng bạn tổ chức tiệc cưới cho 1.800 khách trong một hội trường phẳng. Mỗi khách đưa bạn danh sách "30 người thân nhất của tôi". Bạn không quan tâm khách từ tỉnh nào tới, bạn chỉ cố xếp sao cho **ai thân nhau thì ngồi gần nhau**. Ban đầu cho mọi người đứng lộn xộn. Rồi người thân kéo nhau lại, người lạ đẩy nhau ra, nhích từng chút, cho tới khi ai cũng tạm hài lòng. Nhìn từ trên xuống, bạn thấy các nhóm bạn hiện ra như những hòn đảo.

Đó chính là **t-SNE**. **UMAP** làm gần giống vậy nhưng nhanh hơn và xếp thêm được khách tới muộn.

Tấm bản đồ này rất đẹp, và vì đẹp nên rất dễ bị đọc sai. Người ta chỉ hứa với bạn một điều: ai ngồi *sát nhau* thì có lẽ thân nhau. Không ai hứa gì về khoảng cách giữa hai hòn đảo, hay hòn đảo to nghĩa là gì. Một nửa bài này nói về cách làm, nửa còn lại nói về cách đọc cho đúng.

```video
{
  "title": "giới thiệu thuật toán t-SNE (t-Distributed Stochastic Neighbor Embedding)",
  "source": "B20DCCN318_Nguyễn Quang Huy",
  "youtubeId": "nZ22yEc4NsU",
  "searchQuery": "B20DCCN318_Nguyễn Quang Huy giới thiệu thuật toán t-SNE t-Distributed Stochastic Neighbor Embedding",
  "length": "8:53",
  "lang": "vi",
  "note": "Giới thiệu t-SNE bằng tiếng Việt, đi từ ý tưởng giữ hàng xóm."
}
```

## Nền tảng toán học

### Bước 1: ai thân với ai trong không gian gốc

Đứng ở điểm $\mathbf{x}_i$, hỏi: nếu phải chọn một người bạn theo quả chuông Gauss đặt tại mình, tôi chọn $\mathbf{x}_j$ với xác suất bao nhiêu?

$$
p_{j \mid i} = \frac{\exp\bigl(-\lVert \mathbf{x}_i - \mathbf{x}_j \rVert^2 / 2\sigma_i^2\bigr)}{\sum_{k \ne i} \exp\bigl(-\lVert \mathbf{x}_i - \mathbf{x}_k \rVert^2 / 2\sigma_i^2\bigr)},
\qquad
p_{ij} = \frac{p_{j \mid i} + p_{i \mid j}}{2n}
\tag{1}
$$

- $\mathbf{x}_i$: $(d)$, điểm gốc. $\sigma_i$: bán kính quả chuông của riêng điểm $i$, một con số.
- $p_{ij}$: mức thân giữa $i$ và $j$, một con số. Cả bảng $\mathbf{P}$: $(n \times n)$, cộng lại bằng 1.

Nhìn công thức đầu quen không? Đó là [softmax](/lesson/hoi-quy-logistic-va-cross-entropy) của âm khoảng cách bình phương.

### Perplexity: mỗi người có bao nhiêu bạn thân

Ở chỗ đông thì quả chuông nên hẹp, ở chỗ thưa thì nên rộng. Bạn không chọn $\sigma_i$ mà chọn **perplexity**, đọc là "số bạn thân hiệu dụng". Máy tự tìm $\sigma_i$ sao cho

$$
\mathrm{Perp}_i = 2^{H_i},
\qquad
H_i = -\sum_{j \ne i} p_{j \mid i} \log_2 p_{j \mid i}
\tag{2}
$$

- $H_i$: [entropy](/lesson/ly-thuyet-thong-tin) của phân phối $p_{\cdot \mid i}$, một con số.

Nếu điểm $i$ thân đều với đúng 30 người thì $H_i = \log_2 30$ và perplexity bằng 30. Giá trị hay dùng từ 5 tới 50.

### Bước 2: ai ngồi gần ai trên bản đồ

Gọi $\mathbf{y}_i$: $(2)$ là chỗ ngồi của điểm $i$. Mức gần trên bản đồ dùng [phân phối $t$](/lesson/thong-ke-suy-luan) một bậc tự do thay cho quả chuông:

$$
q_{ij} = \frac{\bigl(1 + \lVert \mathbf{y}_i - \mathbf{y}_j \rVert^2\bigr)^{-1}}{\sum_{k \ne l} \bigl(1 + \lVert \mathbf{y}_k - \mathbf{y}_l \rVert^2\bigr)^{-1}}
\tag{3}
$$

- $\mathbf{Q}$: $(n \times n)$, cộng lại bằng 1. Chữ "t" trong t-SNE chính là phân phối này.

Vì sao đổi? Trong 64 chiều, một người có thể có rất nhiều hàng xóm cách đều mình. Mặt phẳng không đủ chỗ cho tất cả cùng ngồi sát, đó là **crowding problem**. Phân phối $t$ có đuôi dày: hai điểm hơi xa nhau trong không gian gốc được phép ngồi *rất xa* trên bản đồ mà không bị phạt mấy. Nhờ vậy các hòn đảo tách ra.

### Bước 3: kéo và đẩy

Muốn $\mathbf{Q}$ giống $\mathbf{P}$, ta làm nhỏ [KL divergence](/lesson/ly-thuyet-thong-tin) bằng gradient descent:

$$
C = \sum_{i \ne j} p_{ij} \log \frac{p_{ij}}{q_{ij}},
\qquad
\frac{\partial C}{\partial \mathbf{y}_i} = 4\sum_{j \ne i} \frac{(p_{ij} - q_{ij})(\mathbf{y}_i - \mathbf{y}_j)}{1 + \lVert \mathbf{y}_i - \mathbf{y}_j \rVert^2}
\tag{4}
$$

- $C$: một con số. Gradient theo $\mathbf{y}_i$: $(2)$.

Đọc gradient như lò xo. Khi $p_{ij} > q_{ij}$ (thân nhau mà ngồi xa), hai điểm bị kéo lại. Khi $p_{ij} < q_{ij}$ (không thân mà ngồi gần), chúng bị đẩy ra.

KL không đối xứng, và đó là chìa khóa để đọc bản đồ. Hai người *thân mà bị xếp xa* thì $p_{ij}$ lớn, $q_{ij}$ nhỏ, phạt rất nặng. Hai người *lạ mà lỡ xếp gần* thì $p_{ij}$ gần 0 nên hầu như không bị phạt. Vậy t-SNE giữ **hàng xóm gần** rất tốt, còn cấu trúc ở xa thì gần như không quan tâm.

### UMAP khác ở đâu?

UMAP cũng dựng "ai thân với ai" rồi kéo và đẩy. Ba khác biệt đáng nhớ:

| | t-SNE | UMAP |
|---|---|---|
| Mức thân | mọi cặp điểm | chỉ `n_neighbors` hàng xóm gần nhất |
| Hàm mất mát | KL, tổng trên mọi cặp | cross-entropy trên từng cạnh, lấy mẫu vài cặp để đẩy |
| Điểm mới | phải chạy lại từ đầu | có `transform` |
| Núm chính | `perplexity` | `n_neighbors` (nhìn xa hay gần), `min_dist` (đảo chặt hay lỏng) |

Hàm mất mát của UMAP phạt cả hai chiều, nên cấu trúc ở xa thường được giữ khá hơn một chút. Nhưng "khá hơn một chút" không có nghĩa là đo khoảng cách trên bản đồ được.

## Trực quan hóa và video

![Ba bản đồ. Trái: PCA chiếu ảnh chữ số xuống hai chiều, mười chữ số chồng lên nhau. Giữa: t-SNE trên cùng dữ liệu tách thành các đảo riêng cho từng chữ số. Phải: t-SNE với perplexity bằng 2 trên dữ liệu nhiễu hoàn toàn ngẫu nhiên vẫn hiện ra hàng trăm cụm nhỏ.](/images/tsne-va-umap.svg)

Hình giữa là lý do ai cũng mê t-SNE. Hình phải là lý do phải cẩn thận: dữ liệu ở đó là nhiễu thuần, không có nhóm nào, mà nhìn vẫn như có cả trăm cụm.

**Tự thử:** trả lời trước khi chạy code.

1. Điểm $i$ có $p_{j \mid i} = 0{,}25$ với bốn người và bằng 0 với những người còn lại. Perplexity bằng bao nhiêu?
2. Trên bản đồ t-SNE, đảo A cách đảo B 10 đơn vị, cách đảo C 40 đơn vị. Có thể nói A giống B hơn C không?
3. Chạy t-SNE hai lần với hai seed khác nhau, bản đồ xoay ngược và các đảo đổi chỗ. Lần nào đúng?

````solution title="Đáp án phần Tự thử"
1. $H = -4 \times 0{,}25 \times \log_2 0{,}25 = 2$ bit, nên perplexity là $2^2 = 4$. Đúng là có bốn bạn thân.
2. Không. Khoảng cách giữa các đảo hầu như không mang thông tin. Khối code thứ hai ở dưới cho thấy điều này bằng số.
3. Cả hai. Hàm mất mát chỉ phụ thuộc khoảng cách giữa các điểm, nên xoay hay lật bản đồ thì $C$ không đổi. Điều đáng tin là những gì xuất hiện ở *mọi* lần chạy, ví dụ chữ số 0 luôn thành một đảo riêng.
````

```video
{
  "title": "StatQuest: t-SNE, Clearly Explained",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "NEaUSP4YerM",
  "searchQuery": "StatQuest with Josh Starmer StatQuest t-SNE Clearly Explained",
  "length": "11:48",
  "lang": "en",
  "note": "StatQuest dựng t-SNE từng bước trên ví dụ một chiều. Dễ hiểu nhất để bắt đầu."
}
```

```video
{
  "title": "Latent Space Visualisation: PCA, t-SNE, UMAP | Deep Learning Animated",
  "source": "Deepia",
  "youtubeId": "o_cAOa5fMhE",
  "searchQuery": "Deepia Latent Space Visualisation PCA t-SNE UMAP Deep Learning Animated",
  "length": "18:46",
  "lang": "en",
  "note": "Hoạt hình so sánh PCA, t-SNE và UMAP, có cảnh các điểm kéo đẩy nhau."
}
```

```video
{
  "title": "UMAP Dimension Reduction, Main Ideas!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "eN0wFzBA4Sc",
  "searchQuery": "StatQuest with Josh Starmer UMAP Dimension Reduction Main Ideas",
  "length": "18:52",
  "lang": "en",
  "note": "StatQuest về UMAP: n_neighbors và min_dist làm gì."
}
```

```video
{
  "title": "AI Engineering từ số 0 – Bài 01.10: Giảm Chiều Dữ Liệu: PCA, t-SNE và UMAP",
  "source": "Phongfoxyd",
  "youtubeId": "_Xe8v2OYyUo",
  "searchQuery": "Phongfoxyd AI Engineering từ số 0 Bài 01 10 Giảm Chiều Dữ Liệu PCA t-SNE và UMAP",
  "length": "3:31",
  "lang": "vi",
  "note": "Tóm tắt PCA, t-SNE và UMAP bằng tiếng Việt trong gần 4 phút."
}
```

## Code thực hành

### t-SNE từ đầu

Bốn mảnh: tìm $\sigma_i$ bằng [chia đôi](/lesson/tu-duy-thuat-toan), tính $\mathbf{P}$, tính $\mathbf{Q}$, rồi gradient descent có momentum. Trong 100 bước đầu, $\mathbf{P}$ được nhân 12 lần để các nhóm tụ lại sớm, mẹo này tên là **early exaggeration**:

```python title="Công thức (1) tới (4) trên 500 ảnh chữ số"
import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE

X, so = load_digits(return_X_y=True)
X, so = X[:500], so[:500]


def binh_phuong(A: np.ndarray) -> np.ndarray:
    """Khoảng cách bình phương mọi cặp, (n, n)."""
    t = (A**2).sum(axis=1)
    return np.maximum(t[:, None] + t - 2 * A @ A.T, 0)


def bang_p(X: np.ndarray, perplexity: float) -> np.ndarray:
    D, n = binh_phuong(X), len(X)
    P = np.zeros((n, n))
    for i in range(n):
        d = np.delete(D[i], i)
        thap, cao = 1e-10, 1e3                  # khoảng của 1 / (2 sigma^2)
        for _ in range(60):                     # chia đôi trên thang log
            beta = np.sqrt(thap * cao)
            p = np.exp(-beta * (d - d.min()))
            p /= p.sum()
            H = -np.sum(p * np.log2(p + 1e-300))
            if H > np.log2(perplexity):         # đông bạn quá: thu hẹp lại
                thap = beta
            else:
                cao = beta
        P[i, np.arange(n) != i] = p
    return (P + P.T) / (2 * n)                  # công thức (1)


def tsne(X: np.ndarray, perplexity: float = 30, buoc: int = 400,
         seed: int = 0) -> np.ndarray:
    P = bang_p(X, perplexity)
    Y = np.random.default_rng(seed).normal(0, 1e-2, (len(X), 2))
    v, lr = np.zeros_like(Y), 100.0
    for b in range(buoc):
        W = 1 / (1 + binh_phuong(Y))            # (n, n)
        np.fill_diagonal(W, 0)
        Q = W / W.sum()                         # công thức (3)
        phong_dai = 12 if b < 100 else 1        # early exaggeration
        F = (phong_dai * P - Q) * W             # lực giữa từng cặp
        g = 4 * (F.sum(axis=1)[:, None] * Y - F @ Y)  # công thức (4)
        v = (0.5 if b < 100 else 0.8) * v - lr * g
        Y = (Y + v).round(8)                    # máy nào cũng ra một bản
    KL = np.sum(P * np.log((P + 1e-12) / (Q + 1e-12)))
    print(f"KL cuối cùng: {KL:.2f}")
    return Y


def cung_so(Y: np.ndarray) -> float:
    """Tỉ lệ điểm có hàng xóm gần nhất trên bản đồ mang cùng chữ số."""
    D = binh_phuong(Y)
    np.fill_diagonal(D, np.inf)
    return float(np.mean(so[D.argmin(axis=1)] == so))


cua_toi = tsne(X)
sk = TSNE(perplexity=30, random_state=0).fit_transform(X)
print(f"64 chiều gốc:  {cung_so(X):.2f}")
print(f"PCA 2 chiều:   {cung_so(PCA(2).fit_transform(X)):.2f}")
print(f"t-SNE tự viết: {cung_so(cua_toi):.2f}")
print(f"t-SNE sklearn: {cung_so(sk):.2f}")
```

```output
KL cuối cùng: 0.58
64 chiều gốc:  0.99
PCA 2 chiều:   0.65
t-SNE tự viết: 0.98
t-SNE sklearn: 0.99
```

Nén từ 64 xuống còn 2 con số mà hàng xóm gần như còn nguyên. Còn trên bản đồ PCA, hơn một phần ba số điểm có hàng xóm gần nhất là một chữ số khác.

### Hai điều bản đồ không nói cho bạn

```python title="Khoảng cách giữa các đảo và độ to của đảo"
import numpy as np
from sklearn.manifold import TSNE


def do_tam(Y: np.ndarray, k: int) -> np.ndarray:
    return Y[k * 100:(k + 1) * 100].mean(axis=0)


rng = np.random.default_rng(0)
# Ba nhóm trong 10 chiều: B cách A 10 đơn vị, C cách B tới 50 đơn vị
X = rng.normal(0, 1, (300, 10))
X[100:200, 0] += 10
X[200:, 0] += 60
Y = TSNE(perplexity=30, random_state=0).fit_transform(X)
ab = np.linalg.norm(do_tam(Y, 0) - do_tam(Y, 1))
bc = np.linalg.norm(do_tam(Y, 1) - do_tam(Y, 2))
print(f"thật: B-C xa gấp 5,0 lần A-B, trên bản đồ: gấp {bc / ab:.1f} lần")

# Hai nhóm: nhóm sau rộng gấp 5 lần nhóm trước
X = np.vstack([rng.normal(0, 1, (100, 10)), rng.normal(0, 5, (100, 10))])
X[100:, 0] += 60
Y = TSNE(perplexity=20, random_state=0).fit_transform(X)
rong = [np.linalg.norm(Y[a:a + 100] - do_tam(Y, a // 100), axis=1).mean()
        for a in (0, 100)]
print(f"thật: rộng gấp 5,0 lần, "
      f"trên bản đồ: gấp {rong[1] / rong[0]:.1f} lần")
```

```output
thật: B-C xa gấp 5,0 lần A-B, trên bản đồ: gấp 1.0 lần
thật: rộng gấp 5,0 lần, trên bản đồ: gấp 1.0 lần
```

Khoảng cách giữa các đảo và độ to của đảo đều bị san phẳng. Đây không phải lỗi. Perplexity chỉnh quả chuông theo mật độ từng nơi, nên chỗ dày và chỗ thưa trông như nhau.

### Perplexity đổi thì chuyện kể cũng đổi

```python title="Cùng dữ liệu, bốn perplexity"
import matplotlib.pyplot as plt
import numpy as np
from sklearn.manifold import TSNE

rng = np.random.default_rng(0)
nhieu = rng.normal(size=(300, 20))              # nhiễu thuần, không có nhóm
goc = rng.normal(size=(300, 20))
goc[:150, 0] += 9                               # hai nhóm thật
fig, truc = plt.subplots(2, 4, figsize=(10, 5))
for cot, p in enumerate((2, 10, 30, 100)):
    for hang, X in enumerate((nhieu, goc)):
        Y = TSNE(perplexity=p, random_state=0).fit_transform(X)
        truc[hang, cot].scatter(*Y.T, s=4)
        truc[hang, cot].set(xticks=[], yticks=[], title=f"perplexity {p}")
truc[0, 0].set_ylabel("nhiễu")
truc[1, 0].set_ylabel("hai nhóm thật")
plt.tight_layout()
plt.show()
print("đã vẽ 8 bản đồ")
```

```output
đã vẽ 8 bản đồ
```

Hàng trên: với perplexity 2, nhiễu thuần cũng vỡ thành cụm. Hàng dưới: hai nhóm thật thì hiện ra ở mọi perplexity từ 10 trở lên. Quy tắc rút ra: chạy ít nhất ba perplexity, và chỉ tin những gì **có mặt ở mọi bản đồ**.

### UMAP cho dữ liệu lớn và điểm mới

Trên máy bạn, cài bằng `pip install umap-learn`. Khác biệt lớn nhất là `transform`: học bản đồ một lần rồi đặt điểm mới vào.

```python no-run title="UMAP: học trên 1.200 ảnh, đặt thêm 597 ảnh mới"
import umap
from sklearn.datasets import load_digits
from sklearn.neighbors import KNeighborsClassifier

X, so = load_digits(return_X_y=True)
ban_do = umap.UMAP(n_neighbors=15, min_dist=0.1, n_components=2,
                   random_state=0)
Y_hoc = ban_do.fit_transform(X[:1200])          # (1200, 2)
Y_moi = ban_do.transform(X[1200:])              # (597, 2)
knn = KNeighborsClassifier(5).fit(Y_hoc, so[:1200])
print(f"đoán chữ số của ảnh mới từ 2 con số: "
      f"{knn.score(Y_moi, so[1200:]):.3f}")
knn64 = KNeighborsClassifier(5).fit(X[:1200], so[:1200])
print(f"đoán từ cả 64 con số:               "
      f"{knn64.score(X[1200:], so[1200:]):.3f}")
```

```output
đoán chữ số của ảnh mới từ 2 con số: 0.956
đoán từ cả 64 con số:               0.965
```

Hai con số giữ được gần hết thông tin của 64 con số, ít nhất là cho việc nhận ra chữ số.

## Bẫy thường gặp trong production

### Phân cụm trên bản đồ t-SNE rồi báo cáo số nhóm

Bản đồ đã bóp méo mật độ và tự tạo ra cụm giả. Chạy K-Means trên hai cột đó rồi kết luận "có 7 loại khách" là xây nhà trên cát. Hãy phân cụm trên dữ liệu gốc (hoặc PCA 10 tới 50 chiều), rồi dùng bản đồ để *tô màu* xem nhóm có hợp lý không.

UMAP với `n_components` từ 5 tới 20 và `min_dist = 0` rồi chạy [HDBSCAN](/lesson/phan-cum-gmm-dbscan) là một công thức hay gặp cho văn bản. Dùng được, nhưng phải kiểm tra bằng cách đọc thử từng nhóm và chạy lại với seed khác.

### Đưa hai cột t-SNE vào mô hình dự đoán

t-SNE không có `transform`. Ngày mai có khách mới, bạn phải chạy lại từ đầu và **mọi** tọa độ cũ đều đổi. Mô hình phía sau đọc nhầm hết. Cần đặc trưng nén thì dùng PCA hoặc [autoencoder](/lesson/autoencoder-vae-gan).

### So hai bản đồ cạnh nhau

Bản đồ tháng này và tháng trước có đảo "khách VIP" ở hai góc khác nhau. Điều đó không có nghĩa là khách VIP đã thay đổi. Muốn so theo thời gian, hãy học một bản đồ UMAP rồi `transform` dữ liệu của các tháng, hoặc khởi tạo bản đồ mới từ tọa độ cũ.

### Quên PCA và quên chuẩn hóa

Với vài nghìn chiều, tính khoảng cách mọi cặp vừa chậm vừa nhiễu. Cách làm chuẩn: chuẩn hóa nếu các cột khác đơn vị, PCA còn khoảng 50 chiều, rồi mới t-SNE hay UMAP. Thời gian giảm nhiều lần mà bản đồ thường còn sạch hơn.

### Chỉ cho sếp xem bản đồ đẹp nhất

Thử 20 cặp tham số rồi chọn bản đồ có các đảo tách đẹp nhất là một kiểu tự lừa mình, giống hệt chuyện [chọn điểm cao nhất trong 200 lần thử](/lesson/chon-mo-hinh-va-do-sieu-tham-so). Ghi rõ tham số, seed và số lần đã thử dưới mỗi hình.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "doc-ban-do",
    "prompt": "Trên bản đồ t-SNE, đảo \"khách trẻ\" to gấp ba đảo \"khách lớn tuổi\". Trưởng phòng kết luận khách trẻ đa dạng hơn. Bạn nói gì?",
    "options": [
      { "text": "Đồng ý, vì đảo to nghĩa là các điểm trong nhóm cách xa nhau trong không gian gốc", "explanation": "t-SNE tự chỉnh quả chuông theo mật độ từng nơi, nên độ rộng thật bị san phẳng." },
      { "text": "Chưa kết luận được, vì độ to của đảo phụ thuộc số điểm và perplexity hơn là độ rộng thật", "explanation": "Đúng. Muốn biết nhóm nào đa dạng hơn, hãy đo độ phân tán trên các cột gốc.", "correct": true },
      { "text": "Không đồng ý, vì đảo to nghĩa là nhóm đó bị nhiễu nhiều hơn các nhóm khác", "explanation": "Độ to của đảo cũng không nói lên mức nhiễu." },
      { "text": "Đồng ý một nửa, cần chạy lại với seed khác để lấy trung bình độ to của hai đảo", "explanation": "Trung bình của nhiều lần chạy vẫn là con số bị san phẳng theo cùng một cách." }
    ]
  },
  {
    "id": "cum-nhieu",
    "prompt": "Bạn chạy t-SNE với perplexity 3 trên 800 khách và thấy khoảng 100 cụm nhỏ. Bước tiếp theo nào đúng nhất?",
    "options": [
      { "text": "Đặt tên cho 100 cụm, vì t-SNE giữ hàng xóm rất tốt nên cụm nào cũng thật", "explanation": "Perplexity quá nhỏ làm nhiễu thuần cũng vỡ thành cụm nhỏ." },
      { "text": "Giảm perplexity xuống 2 để các cụm tách ra rõ hơn nữa rồi mới đếm", "explanation": "Càng nhỏ thì cụm giả càng nhiều." },
      { "text": "Chạy thêm với perplexity 30 và 50, rồi xem cụm nào còn lại ở cả ba bản đồ", "explanation": "Đúng. Cấu trúc thật thường còn nguyên khi đổi tham số, cụm giả thì tan ra.", "correct": true },
      { "text": "Chuyển sang PCA hai chiều, vì PCA không bao giờ tạo ra cụm giả", "explanation": "PCA không tạo cụm giả nhưng dễ che mất cụm thật, nên không thay thế được." }
    ]
  },
  {
    "id": "kl-phat",
    "prompt": "Vì sao t-SNE giữ hàng xóm gần tốt nhưng gần như bỏ qua cấu trúc ở xa?",
    "options": [
      { "text": "Cặp thân mà xếp xa thì bị phạt nặng, cặp lạ mà xếp gần thì gần như không bị phạt", "explanation": "Đúng. Mỗi số hạng của KL được nhân với mức thân, nên cặp lạ có mức thân gần 0 hầu như không góp gì.", "correct": true },
      { "text": "Khoảng cách xa bị làm tròn về 0 do số thực trong máy tính có hạn", "explanation": "Vấn đề nằm ở hàm mất mát, không phải ở độ chính xác của số." },
      { "text": "Gradient descent dừng quá sớm, chạy lâu hơn thì cấu trúc ở xa sẽ hiện đúng", "explanation": "Chạy bao lâu thì hàm mất mát vẫn không thưởng cho việc xếp đúng ở xa." },
      { "text": "Hai chiều chỉ chứa được khoảng cách ngắn, nên khoảng cách dài luôn bị cắt bỏ", "explanation": "Hai chiều chứa được khoảng cách dài bất kỳ. Không ai cắt chúng, chỉ là không được tính vào điểm." }
    ]
  },
  {
    "id": "dac-trung",
    "prompt": "Bạn cần 10 đặc trưng nén từ 500 cột cho mô hình chấm điểm chạy mỗi giờ với khách mới. Chọn cách nào?",
    "options": [
      { "text": "t-SNE còn 10 chiều, vì nó giữ quan hệ hàng xóm tốt nhất trong các cách", "explanation": "t-SNE không đặt được khách mới vào bản đồ cũ, mỗi giờ phải chạy lại và mọi tọa độ đều đổi." },
      { "text": "Chạy t-SNE một lần mỗi đêm, ban ngày khách mới dùng tọa độ của khách cũ gần nhất", "explanation": "Tọa độ đổi sau mỗi đêm, trong khi mô hình phía sau đã học theo tọa độ của đêm trước." },
      { "text": "UMAP hai chiều rồi nhân bản thành 10 cột để mô hình có nhiều thông tin hơn", "explanation": "Nhân bản không thêm thông tin nào." },
      { "text": "PCA còn 10 chiều, lưu trung bình và các hướng lại rồi áp dụng cho khách mới", "explanation": "Đúng. Phép chiếu cố định, tính rất nhanh, và giống hệt nhau giữa lúc học và lúc chạy.", "correct": true }
    ]
  }
]
```

### Bài tập

Viết hàm `trustworthiness(X, Y, k)` đo xem bản đồ có bịa ra hàng xóm không. Với mỗi điểm $i$, xét $k$ hàng xóm gần nhất trên bản đồ. Hàng xóm nào không nằm trong $k$ hàng xóm thật thì bị phạt theo hạng thật $r(i, j)$ của nó:

$$
T = 1 - \frac{2}{nk(2n - 3k - 1)}\sum_{i=1}^{n}\sum_{j \in U_i} \bigl(r(i, j) - k\bigr)
$$

$U_i$ là tập các hàng xóm giả của $i$, $r(i, j)$ là hạng của $j$ trong không gian gốc (hàng xóm gần nhất có hạng 1). So với `sklearn.manifold.trustworthiness`.

````solution title="Lời giải"
```python title="Bản đồ có bịa hàng xóm không?"
import numpy as np
from sklearn import manifold
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA


def trustworthiness(X: np.ndarray, Y: np.ndarray, k: int) -> float:
    n = len(X)
    kc_x = np.linalg.norm(X[:, None] - X[None], axis=2)
    kc_y = np.linalg.norm(Y[:, None] - Y[None], axis=2)
    np.fill_diagonal(kc_x, -1)                  # chính nó luôn có hạng 0
    np.fill_diagonal(kc_y, np.inf)
    hang = kc_x.argsort(axis=1).argsort(axis=1)  # r(i, j), (n, n)
    gan = kc_y.argsort(axis=1)[:, :k]           # k hàng xóm trên bản đồ
    r = np.take_along_axis(hang, gan, axis=1)   # (n, k)
    phat = np.maximum(r - k, 0).sum()           # hàng xóm thật thì phạt 0
    return float(1 - 2 * phat / (n * k * (2 * n - 3 * k - 1)))


X = load_digits().data[:300]
for ten, Y in (("PCA", PCA(2).fit_transform(X)),
               ("t-SNE", manifold.TSNE(random_state=0).fit_transform(X))):
    cua_sk = manifold.trustworthiness(X, Y, n_neighbors=10)
    print(f"{ten:6s} tự viết {trustworthiness(X, Y, k=10):.3f}, "
          f"sklearn {cua_sk:.3f}")
```

```output
PCA    tự viết 0.875, sklearn 0.875
t-SNE  tự viết 0.988, sklearn 0.988
```

PCA bịa ra nhiều hàng xóm hơn hẳn. Gọi `argsort` hai lần để đổi từ khoảng cách sang hạng là một mẹo đáng nhớ. Lần đầu cho biết "ai đứng thứ mấy", lần hai cho biết "người này đứng thứ mấy".
````

Luyện thêm có chấm tự động: [perplexity của một phân phối](/practice/perplexity-hang-xom), [PCA](/practice/pca), [khoảng cách từng cặp](/practice/khoang-cach-tung-cap). Tiếp theo: tìm những điểm *không giống ai* trong bài [phát hiện bất thường](/lesson/phat-hien-bat-thuong).
