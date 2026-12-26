## Trực giác

[K-Means](/lesson/kmeans-va-pca) gom nhóm bằng một câu hỏi duy nhất: "bạn gần tâm nào nhất?". Câu hỏi đó hỏng trong ba tình huống rất đời thường.

**Người ngồi giữa hai bàn.** Trong quán cà phê, có người nói chuyện với cả bàn trái lẫn bàn phải. Ép họ vào một bàn thì mất thông tin. Hợp lý hơn là nói "70% bàn trái, 30% bàn phải". Đó là **phân cụm mềm**, và công cụ là **GMM** (Gaussian mixture model).

**Dòng người dài ngoằn ngoèo.** Hàng người mua vé uốn cong như con rắn rõ ràng là *một* nhóm, dù người đầu và người cuối cách nhau 50 mét. Người đứng một mình bên kia đường thì không thuộc nhóm nào. **DBSCAN** gom theo ý đó: ai đứng sát nhau thì nối vào nhau.

**Gia phả.** Hỏi "có bao nhiêu nhóm" nhiều khi vô nghĩa. Anh em ruột là một nhóm, họ hàng xa là nhóm lớn hơn, cả làng là nhóm lớn nữa. **Phân cụm phân cấp** (hierarchical clustering) trả về cả cái cây, bạn muốn cắt ở tầng nào thì cắt.

Không có thuật toán nào tốt nhất. Mỗi cái mang sẵn một định nghĩa "thế nào là một nhóm", và việc của bạn là chọn định nghĩa hợp với câu hỏi.

```video
{
  "title": "Phân cụm dữ liệu dựa trên mật độ không gian với thuật toán DBSCAN - Mì AI",
  "source": "Mì AI",
  "youtubeId": "_cLje7QCCYU",
  "searchQuery": "Mì AI Phân cụm dữ liệu dựa trên mật độ không gian với thuật toán DBSCAN - Mì AI",
  "length": "28:55",
  "lang": "vi",
  "note": "Mì AI giải thích DBSCAN và chạy code từng bước. Xem khoảng 10 phút đầu để nắm ý \"điểm lõi\"."
}
```

## Nền tảng toán học

### GMM: dữ liệu là nhiều quả chuông chồng lên nhau

Tưởng tượng có người sinh dữ liệu như sau. Tung một con xúc xắc lệch để chọn nhóm $k$ với xác suất $\pi_k$. Rồi rút một điểm từ quả chuông Gauss của nhóm đó. Bạn chỉ thấy các điểm, không thấy xúc xắc. Mật độ của một điểm là

$$
p(\mathbf{x}) = \sum_{k=1}^{K} \pi_k\, \mathcal{N}(\mathbf{x} \mid \boldsymbol{\mu}_k, \boldsymbol{\Sigma}_k),
\qquad
\sum_{k=1}^{K} \pi_k = 1
\tag{1}
$$

- $\mathbf{x}, \boldsymbol{\mu}_k$: $(d)$, điểm đang xét và tâm nhóm $k$. $\pi_k$ (đọc "pi"): độ đông của nhóm, một con số.
- $\boldsymbol{\Sigma}_k$ (đọc "xích-ma"): $(d \times d)$, ma trận hiệp phương sai, quyết định quả chuông tròn, dẹt hay nằm nghiêng.
- $\mathcal{N}(\mathbf{x} \mid \boldsymbol{\mu}, \boldsymbol{\Sigma})$: mật độ của phân phối chuẩn nhiều chiều, một con số.

Nhờ $\boldsymbol{\Sigma}_k$, nhóm có thể là hình bầu dục nằm chéo. K-Means chỉ hiểu hình tròn.

### EM: gà có trước hay trứng có trước?

Nếu biết điểm nào thuộc nhóm nào thì tính tâm rất dễ. Nếu biết các tâm thì đoán điểm thuộc nhóm nào cũng dễ. Ta không biết cả hai, nên cứ đoán bừa một bên rồi sửa qua sửa lại. Đó là thuật toán **EM** (expectation-maximization), và nó chính là K-Means phiên bản mềm.

**Bước E:** với mỗi điểm, tính xác suất nó thuộc từng nhóm bằng [định lý Bayes](/lesson/xac-suat-va-bayes):

$$
r_{ik} = \frac{\pi_k\, \mathcal{N}(\mathbf{x}_i \mid \boldsymbol{\mu}_k, \boldsymbol{\Sigma}_k)}{\sum_{j=1}^{K} \pi_j\, \mathcal{N}(\mathbf{x}_i \mid \boldsymbol{\mu}_j, \boldsymbol{\Sigma}_j)}
\tag{2}
$$

**Bước M:** tính lại tâm, hình dạng và độ đông, trong đó điểm thuộc 70% thì tính 0,7 phiếu:

$$
\begin{aligned}
n_k &= \sum_{i=1}^{n} r_{ik},
\qquad
\boldsymbol{\mu}_k = \frac{1}{n_k}\sum_{i=1}^{n} r_{ik}\,\mathbf{x}_i,
\qquad
\pi_k = \frac{n_k}{n} \\[1.4em]
\boldsymbol{\Sigma}_k &= \frac{1}{n_k}\sum_{i=1}^{n} r_{ik}\,(\mathbf{x}_i - \boldsymbol{\mu}_k)(\mathbf{x}_i - \boldsymbol{\mu}_k)^\top
\end{aligned}
\tag{3}
$$

- $r_{ik}$: phần của điểm $i$ thuộc nhóm $k$, tên là **responsibility**. Xếp lại thành $\mathbf{R}$: $(n \times K)$, mỗi hàng cộng bằng 1.
- $n_k$: số phiếu của nhóm $k$, không nhất thiết là số nguyên.

Mỗi vòng E rồi M làm log-likelihood $\sum_i \log p(\mathbf{x}_i)$ tăng hoặc đứng yên, nên chắc chắn dừng. Giống K-Means, nó có thể dừng ở chỗ chưa tốt nhất, nên hãy chạy từ vài chỗ bắt đầu.

K-Means là trường hợp riêng: ép mọi $\boldsymbol{\Sigma}_k$ thành hình tròn bằng nhau và cho $r_{ik}$ chỉ được là 0 hoặc 1.

### Chọn số nhóm bằng BIC

GMM là mô hình xác suất nên chấm được bằng likelihood. Nhưng thêm nhóm thì likelihood luôn tăng, nên phải phạt số tham số. **BIC** (Bayesian information criterion):

$$
\mathrm{BIC} = q \log n - 2 \sum_{i=1}^{n} \log p(\mathbf{x}_i)
\tag{4}
$$

- $q$: số tham số tự do. Với $K$ nhóm trong $d$ chiều, $q = (K - 1) + Kd + K\frac{d(d+1)}{2}$. Mọi đại lượng đều là một con số. **BIC nhỏ là tốt.**

### DBSCAN: nối những người đứng sát nhau

Hai con số cần chọn: $\varepsilon$ (đọc "ép-xi-lon"), thế nào là "sát", và `min_samples`, bao nhiêu người thì gọi là đông. Mỗi điểm rơi vào một trong ba loại:

| Loại | Định nghĩa | Số phận |
|---|---|---|
| **Điểm lõi** (core) | trong bán kính $\varepsilon$ có ít nhất `min_samples` điểm, tính cả nó | là thân của nhóm |
| **Điểm rìa** (border) | không đủ đông, nhưng nằm sát một điểm lõi | theo nhóm của điểm lõi đó |
| **Điểm nhiễu** (noise) | không phải hai loại trên | không thuộc nhóm nào, nhãn $-1$ |

Hai điểm lõi cách nhau không quá $\varepsilon$ thì cùng nhóm. Cứ thế nối dài mãi, nên nhóm có hình gì cũng được. Bạn không phải nói trước có mấy nhóm. Đổi lại, bạn phải chọn $\varepsilon$.

### Phân cụm phân cấp: gộp dần từ dưới lên

Bắt đầu với mỗi điểm là một nhóm riêng. Mỗi bước gộp hai nhóm **gần nhau nhất**, ghi lại khoảng cách lúc gộp, cho tới khi còn một nhóm. Mấu chốt là "khoảng cách giữa hai nhóm" $A$ và $B$ tính thế nào:

$$
\begin{aligned}
d_{\mathrm{single}} &= \min_{\mathbf{a} \in A,\, \mathbf{b} \in B} \lVert \mathbf{a} - \mathbf{b} \rVert,
\qquad
d_{\mathrm{complete}} = \max_{\mathbf{a} \in A,\, \mathbf{b} \in B} \lVert \mathbf{a} - \mathbf{b} \rVert \\[0.9em]
d_{\mathrm{average}} &= \frac{1}{\lvert A \rvert \lvert B \rvert}\sum_{\mathbf{a} \in A}\sum_{\mathbf{b} \in B} \lVert \mathbf{a} - \mathbf{b} \rVert
\end{aligned}
\tag{5}
$$

- $\mathbf{a}, \mathbf{b}$: $(d)$. $\lvert A \rvert$: số điểm của nhóm $A$. Mỗi khoảng cách là một con số.

Kiểu **single** (hai người gần nhau nhất) bám được hình rắn nhưng dễ bị một cây cầu mỏng nối hai nhóm thành một. Kiểu **complete** (hai người xa nhau nhất) cho nhóm gọn và tròn. **Ward** chọn cặp nào gộp lại làm tổng bình phương khoảng cách tăng ít nhất, gần tinh thần K-Means, và là lựa chọn mặc định tốt.

### Phân cụm phổ: cắt mạng bạn bè ở chỗ mỏng nhất

Hình dung mỗi điểm là một người, và mỗi người chơi thân với 10 người đứng gần nhất. Vẽ hết các dây bạn bè ra, bạn được một mạng lưới. Hai hội bạn khác nhau thì giữa hai hội rất ít dây. **Phân cụm phổ** (spectral clustering) tìm chỗ cắt sao cho đứt ít dây nhất, mà hai nửa không quá lệch nhau.

Phát cho mỗi người một con số $f_i$, và phạt khi hai người bạn cầm hai số khác nhau:

$$
\mathbf{f}^\top \mathbf{L}\, \mathbf{f} = \frac{1}{2} \sum_{i=1}^{n} \sum_{j=1}^{n} W_{ij} (f_i - f_j)^2, \qquad \mathbf{L} = \mathbf{D} - \mathbf{W}
$$

- $\mathbf{W}$: $(n \times n)$, bằng 1 nếu hai người là bạn, bằng 0 nếu không. $\mathbf{D}$: $(n \times n)$, đường chéo là số bạn của từng người.
- $\mathbf{L}$: $(n \times n)$, gọi là **ma trận Laplace** của mạng. $\mathbf{f}$: $(n)$.

Phát cho mọi người cùng một số thì không ai bị phạt, nhưng cũng chẳng chia được nhóm nào. Cách ít bị phạt *thứ nhì* chính là [vector riêng](/lesson/bien-doi-tuyen-tinh-va-eigenvector) ứng với trị riêng nhỏ thứ hai của $\mathbf{L}$. Trong một hội, các con số gần như bằng nhau. Đi qua chỗ ít dây, chúng nhảy sang một giá trị khác. Cắt ở chỗ đổi dấu là ra hai nhóm. Cần $k$ nhóm thì lấy $k$ vector riêng đầu làm tọa độ mới, rồi chạy K-Means trên đó.

Ưu điểm là bám được mọi hình thù, kể cả hai vòng tròn lồng nhau. Nhược điểm là phải lưu một mạng $n$ người và tính vector riêng, nên quá vài chục nghìn điểm thì chậm, và bạn vẫn phải cho biết $k$.

Nếu muốn khỏi chọn cả $k$ thì còn **mean shift**: thả mỗi điểm một viên bi, viên bi nào cũng leo dần về phía đông người hơn, những viên dừng ở cùng một đỉnh là một nhóm. Nó chính là đi ngược dốc trên [đường mật độ](/lesson/truc-quan-hoa-du-lieu), và cái phải chọn bây giờ là bề rộng của chuông.

## Trực quan hóa và video

![Ba hình. Trái: ba nhóm hình bầu dục nằm chéo, GMM vẽ ba elip ôm đúng từng nhóm. Giữa: hai vầng trăng lồng nhau được DBSCAN tách đúng, các điểm nhiễu tô xám. Phải: cây phân cấp của mười điểm với một đường cắt ngang cho ra ba nhóm.](/images/phan-cum-nang-cao.svg)

Hình phải gọi là **dendrogram**. Trục dọc là khoảng cách lúc gộp. Đường cắt ngang gặp bao nhiêu nhánh thì được bấy nhiêu nhóm. Khoảng trống dọc dài nhất thường là chỗ cắt hợp lý.

**Tự thử:** trả lời trước khi chạy code.

1. Trên trục số có các điểm 1, 2, 3, 7, 8, 20. Chạy DBSCAN với $\varepsilon = 1$ và `min_samples = 2`. Có mấy nhóm, điểm nào là nhiễu?
2. Cùng các điểm đó, phân cấp kiểu single. Hai nhóm {1, 2, 3} và {7, 8} gộp ở độ cao bao nhiêu? Kiểu complete thì sao?
3. GMM có $K = 3$ nhóm trong 10 chiều. Có bao nhiêu tham số? Có 100 mẫu thì đủ không?

````solution title="Đáp án phần Tự thử"
1. Hai nhóm: {1, 2, 3} và {7, 8}. Điểm 20 là nhiễu vì trong bán kính 1 chỉ có chính nó.
2. Single: từ 3 tới 7 là 4. Complete: từ 1 tới 8 là 7.
3. $q = 2 + 30 + 3 \times 55 = 197$ tham số, nhiều hơn cả số mẫu. Không đủ. Hãy ép $\boldsymbol{\Sigma}_k$ thành đường chéo (`covariance_type="diag"`) để còn $2 + 30 + 30 = 62$ tham số, hoặc giảm chiều trước.
````

```video
{
  "title": "Clustering with DBSCAN, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "RDZUdRSDOok",
  "searchQuery": "StatQuest with Josh Starmer Clustering with DBSCAN Clearly Explained",
  "length": "9:30",
  "lang": "en",
  "note": "StatQuest minh họa DBSCAN bằng hình: điểm lõi, điểm rìa và điểm nhiễu."
}
```

```video
{
  "title": "Clustering (4): Gaussian Mixture Models and EM",
  "source": "Alexander Ihler",
  "youtubeId": "qMTuMa86NzU",
  "searchQuery": "Alexander Ihler Clustering 4 Gaussian Mixture Models and EM",
  "length": "17:11",
  "lang": "en",
  "note": "GMM và EM được dựng từ công thức, khớp với (2) và (3) ở trên."
}
```

```video
{
  "title": "Gaussian Mixture Models (GMM) Explained",
  "source": "DataMListic",
  "youtubeId": "wT2yLNUfyoM",
  "searchQuery": "DataMListic Gaussian Mixture Models GMM Explained",
  "length": "4:49",
  "lang": "en",
  "note": "GMM trong 5 phút, xem trước nếu thấy phần toán hơi nặng."
}
```

```video
{
  "title": "StatQuest: Hierarchical Clustering",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "7xHsRkOdVwo",
  "searchQuery": "StatQuest with Josh Starmer StatQuest Hierarchical Clustering",
  "length": "11:19",
  "lang": "en",
  "note": "Phân cụm phân cấp và cách đọc dendrogram."
}
```

```video
{
  "title": "Spectral Clustering - Explained",
  "source": "DataMListic",
  "youtubeId": "KanQwD8h89w",
  "searchQuery": "DataMListic Spectral Clustering - Explained",
  "length": "3:36",
  "lang": "en",
  "note": "Phân cụm phổ trong vài phút: từ mạng bạn bè tới vector riêng."
}
```

## Code thực hành

### EM từ đầu

Ta kéo xiên ba nhóm tròn thành ba nhóm dẹt nằm chéo, rồi cho K-Means và GMM thi với nhau. **ARI** (adjusted Rand index) là điểm so hai cách chia nhóm: 1 là trùng khớp, 0 là ngang với chia bừa.

```python title="Công thức (2) và (3) trên ba nhóm nằm chéo"
import numpy as np
from scipy.special import logsumexp
from scipy.stats import multivariate_normal
from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs
from sklearn.metrics import adjusted_rand_score
from sklearn.mixture import GaussianMixture

X, nhom = make_blobs(600, centers=3, random_state=170)
X = X @ np.array([[0.6, -0.63], [-0.4, 0.85]])  # kéo xiên, (600, 2)


def em(X: np.ndarray, K: int, so_vong: int, seed: int) -> tuple:
    n, d = X.shape
    rng = np.random.default_rng(seed)
    mu = X[rng.choice(n, K, replace=False)]     # K tâm bừa, (K, d)
    sigma = np.stack([np.cov(X.T)] * K)         # (K, d, d)
    pi, lich_su = np.full(K, 1 / K), []
    for _ in range(so_vong):
        # Bước E, tính trên thang log để số nhỏ không thành 0
        log_p = np.stack([np.log(pi[k]) + multivariate_normal(
            mu[k], sigma[k]).logpdf(X) for k in range(K)], axis=1)
        tong = logsumexp(log_p, axis=1)         # log p(x_i), (n,)
        r = np.exp(log_p - tong[:, None])       # (n, K)
        lich_su.append(tong.sum())
        # Bước M
        nk = r.sum(axis=0)                      # (K,)
        pi, mu = nk / n, r.T @ X / nk[:, None]
        for k in range(K):
            lech = X - mu[k]                    # (n, d)
            sigma[k] = (r[:, k, None] * lech).T @ lech / nk[k]
            sigma[k] += 1e-6 * np.eye(d)        # chống ma trận suy biến
    return r, lich_su


r, lich_su = em(X, K=3, so_vong=60, seed=1)
print("log-likelihood:", np.round(lich_su[::12], 1))
tang = np.all(np.diff(lich_su) > -1e-6)
print("không bao giờ giảm:", tang)

km = KMeans(3, n_init=10, random_state=0).fit_predict(X)
gmm = GaussianMixture(3, random_state=0).fit(X)
print(f"ARI: K-Means {adjusted_rand_score(nhom, km):.2f}, "
      f"EM tự viết {adjusted_rand_score(nhom, r.argmax(axis=1)):.2f}, "
      f"sklearn {adjusted_rand_score(nhom, gmm.predict(X)):.2f}")
print("BIC theo K:", {k: int(GaussianMixture(k, n_init=3, random_state=0)
                             .fit(X).bic(X)) for k in range(1, 6)})
```

```output
log-likelihood: [-2507.1 -1722.9 -1536.8 -1520.  -1520. ]
không bao giờ giảm: True
ARI: K-Means 0.59, EM tự viết 1.00, sklearn 1.00
BIC theo K: {1: 4359, 2: 3596, 3: 3148, 4: 3176, 5: 3205}
```

BIC thấp nhất ở $K = 3$, đúng số nhóm thật. Nhớ rằng điều này chỉ đáng tin khi các nhóm thật sự gần giống hình bầu dục.

### Người ngồi giữa hai bàn

```python title="Xác suất thuộc nhóm nói được điều nhãn cứng giấu đi"
import numpy as np
from sklearn.mixture import GaussianMixture

rng = np.random.default_rng(0)
# Hai kiểu khách theo số lần mua mỗi tháng, mô phỏng
mua = np.concatenate([rng.normal(3, 1, 300), rng.normal(8, 1.5, 200)])
gmm = GaussianMixture(2, random_state=0).fit(mua[:, None])
it = int(gmm.means_.argmin())                   # nhóm mua ít
for x in (2, 5, 5.5, 6, 9):
    p = gmm.predict_proba([[x]])[0, it]
    print(f"mua {x:3} lần: {p:.0%} thuộc nhóm mua ít")

moi = np.array([[4.0], [30.0]])                 # khách mới
print("log mật độ:", gmm.score_samples(moi).round(1))
```

```output
mua   2 lần: 100% thuộc nhóm mua ít
mua   5 lần: 68% thuộc nhóm mua ít
mua 5.5 lần: 28% thuộc nhóm mua ít
mua   6 lần: 6% thuộc nhóm mua ít
mua   9 lần: 0% thuộc nhóm mua ít
log mật độ: [  -2.  -123.4]
```

Dòng cuối là món quà kèm theo. GMM cho biết một điểm *lạ* tới mức nào: khách mua 30 lần có mật độ gần bằng 0. Bài [phát hiện bất thường](/lesson/phat-hien-bat-thuong) sẽ dùng ý này.

### DBSCAN từ đầu

```python title="Hai vầng trăng lồng nhau và 20 điểm lạc"
import numpy as np
from sklearn.cluster import DBSCAN, KMeans
from sklearn.datasets import make_moons
from sklearn.metrics import adjusted_rand_score


def dbscan(X: np.ndarray, eps: float, min_samples: int) -> np.ndarray:
    """Trả về nhãn nhóm (n,), điểm nhiễu mang nhãn -1."""
    kc = np.linalg.norm(X[:, None] - X[None], axis=2)      # (n, n)
    hang_xom = [np.flatnonzero(hang <= eps) for hang in kc]
    la_loi = np.array([len(h) >= min_samples for h in hang_xom])
    nhan, so_nhom = np.full(len(X), -1), 0
    for i in np.flatnonzero(la_loi):
        if nhan[i] != -1:                       # đã thuộc nhóm nào đó
            continue
        nhan[i], cho_xet = so_nhom, [i]
        while cho_xet:                          # loang ra như vết dầu
            j = cho_xet.pop()
            if not la_loi[j]:                   # điểm rìa thì không loang
                continue
            for k in hang_xom[j]:
                if nhan[k] == -1:
                    nhan[k] = so_nhom
                    cho_xet.append(k)
        so_nhom += 1
    return nhan


rng = np.random.default_rng(0)
trang, nhom = make_moons(300, noise=0.06, random_state=0)
lac = rng.uniform([-1.5, -1], [2.5, 1.5], (20, 2))
X, nhom = np.vstack([trang, lac]), np.append(nhom, [2] * 20)
km = KMeans(2, n_init=10, random_state=0).fit_predict(X)
print(f"K-Means:       ARI {adjusted_rand_score(nhom, km):.2f}")
for eps in (0.05, 0.15, 0.3):
    nhan = dbscan(X, eps, 5)
    khop = np.array_equal(nhan == -1, DBSCAN(eps=eps).fit(X).labels_ == -1)
    print(f"DBSCAN {eps:.2f}:   ARI {adjusted_rand_score(nhom, nhan):.2f}, "
          f"{nhan.max() + 1:2d} nhóm, {np.sum(nhan == -1):3d} nhiễu, "
          f"nhiễu khớp sklearn: {khop}")

# Mẹo chọn eps: khoảng cách tới hàng xóm thứ 5, tính cả chính nó
kc = np.sort(np.linalg.norm(X[:, None] - X[None], axis=2), axis=1)[:, 4]
for p in (50, 90, 95, 99):
    print(f"phân vị {p}% của khoảng cách tới hàng xóm: "
          f"{np.percentile(kc, p):.2f}")
```

```output
K-Means:       ARI 0.20
DBSCAN 0.05:   ARI -0.02, 10 nhóm, 263 nhiễu, nhiễu khớp sklearn: True
DBSCAN 0.15:   ARI 0.95,  2 nhóm,  17 nhiễu, nhiễu khớp sklearn: True
DBSCAN 0.30:   ARI 0.08,  1 nhóm,   9 nhiễu, nhiễu khớp sklearn: True
phân vị 50% của khoảng cách tới hàng xóm: 0.08
phân vị 90% của khoảng cách tới hàng xóm: 0.13
phân vị 95% của khoảng cách tới hàng xóm: 0.17
phân vị 99% của khoảng cách tới hàng xóm: 0.79
```

Chọn $\varepsilon$ quá nhỏ thì vỡ vụn, quá lớn thì dính thành một. Bốn dòng cuối là cách chọn thường dùng: phần lớn điểm có hàng xóm ở rất gần, rồi khoảng cách vọt lên ở vài phần trăm cuối. Lấy $\varepsilon$ ở ngay trước chỗ vọt.

### Phân cấp: dựng cây rồi chọn chỗ cắt

```python title="Dendrogram của mười món ăn"
import matplotlib.pyplot as plt
import numpy as np
from scipy.cluster.hierarchy import dendrogram, fcluster, linkage

mon = ["phở", "bún bò", "hủ tiếu", "chè", "bánh flan", "kem",
       "gỏi cuốn", "salad", "trà sữa", "sinh tố"]
# Cột: độ nóng, độ ngọt, độ no, độ lỏng (chấm bằng tay từ 0 tới 10)
X = np.array([[9, 1, 8, 7], [9, 1, 9, 6], [8, 2, 8, 6], [2, 9, 3, 6],
              [1, 9, 3, 2], [0, 9, 2, 3], [1, 2, 4, 1], [0, 1, 3, 1],
              [1, 9, 3, 9], [0, 8, 3, 9]], dtype=float)
Z = linkage(X, method="ward")                   # mỗi hàng là một lần gộp
for a, b, cao, so in Z[-3:]:
    print(f"gộp ở độ cao {cao:5.1f}, nhóm mới có {int(so)} món")
nhan = fcluster(Z, t=3, criterion="maxclust")   # cắt để còn 3 nhóm
for k in np.unique(nhan):
    print(f"nhóm {k}:", ", ".join(np.array(mon)[nhan == k]))

dendrogram(Z, labels=mon, orientation="right", color_threshold=9)
plt.xlabel("khoảng cách lúc gộp")
plt.tight_layout()
plt.show()
```

```output
gộp ở độ cao   8.6, nhóm mới có 5 món
gộp ở độ cao  14.8, nhóm mới có 7 món
gộp ở độ cao  22.8, nhóm mới có 10 món
nhóm 1: phở, bún bò, hủ tiếu
nhóm 2: gỏi cuốn, salad
nhóm 3: chè, bánh flan, kem, trà sữa, sinh tố
```

### Phân cụm phổ trong ba mươi dòng

Hai vòng tròn lồng nhau, có nhiễu, và đúng hai sợi dây nối vòng trong với vòng ngoài:

```python title="Cắt mạng bạn bè bằng vector riêng thứ hai"
import numpy as np
from sklearn.cluster import KMeans
from sklearn.datasets import make_circles

X, that = make_circles(400, noise=0.08, factor=0.45, random_state=0)
n, SO_BAN = len(X), 10

# Mạng bạn bè: mỗi điểm nối với 10 điểm gần nhất
d2 = ((X[:, None] - X[None]) ** 2).sum(axis=2)       # (n, n)
gan = np.argsort(d2, axis=1, kind="stable")[:, 1:SO_BAN + 1]
W = np.zeros((n, n))
W[np.arange(n)[:, None], gan] = 1
W = np.maximum(W, W.T)                               # bạn bè hai chiều

so_ban = W.sum(axis=1)
L = np.diag(so_ban) - W
# Chia cho căn số bạn, để người đông bạn không lấn át
can = np.sqrt(so_ban)
tri_rieng, vec = np.linalg.eigh(L / np.outer(can, can))
f = vec[:, 1] / can                                  # vector riêng thứ hai


def dung(nhom: np.ndarray) -> float:
    khop = (nhom == that).mean()
    return max(khop, 1 - khop)       # tên nhóm 0 và 1 có thể đổi chỗ


km = KMeans(2, n_init=10, random_state=0).fit_predict(X)
print("dây nối hai vòng:", int(W[that == 0][:, that == 1].sum()))
print("bốn trị riêng nhỏ nhất:", np.abs(tri_rieng[:4]).round(4))
print(f"K-Means đúng {dung(km):.0%}, theo dấu của f đúng {dung(f > 0):.0%}")
```

```output
dây nối hai vòng: 2
bốn trị riêng nhỏ nhất: [0.     0.0012 0.0063 0.0071]
K-Means đúng 52%, theo dấu của f đúng 100%
```

Trị riêng đầu tiên luôn bằng 0. Cái thứ hai nhỏ hơn hẳn các cái sau: đó là dấu hiệu mạng sắp rời thành hai mảnh. Nếu không có sợi dây nào nối hai vòng, trị riêng thứ hai cũng bằng 0. Đếm số trị riêng sát 0 là một cách đoán số nhóm. Trong scikit-learn, lớp này tên là `SpectralClustering`.

### Khi mật độ mỗi nơi một khác

Một $\varepsilon$ duy nhất không hợp với dữ liệu có chỗ dày chỗ thưa. **HDBSCAN** thử mọi $\varepsilon$ cùng lúc, dựng cây như phân cấp, rồi giữ những nhóm sống dai nhất:

```python title="Hai nhóm dày và một nhóm thưa"
import numpy as np
from sklearn.cluster import DBSCAN, HDBSCAN

rng = np.random.default_rng(0)
X = np.vstack([rng.normal([0, 0], 0.15, (200, 2)),
               rng.normal([1.2, 0], 0.15, (200, 2)),
               rng.normal([6, 0], 1.2, (200, 2))])
thua = np.arange(600) >= 400                    # 200 điểm của nhóm thưa
for ten, m in (("DBSCAN eps 0,2", DBSCAN(eps=0.2, min_samples=10)),
               ("DBSCAN eps 0,5", DBSCAN(eps=0.5, min_samples=10)),
               ("HDBSCAN", HDBSCAN(min_cluster_size=20, copy=True))):
    nhan = m.fit_predict(X)
    dinh = nhan[0] == nhan[200]                 # hai nhóm dày bị nhập một?
    print(f"{ten:15s} {nhan.max() + 1} nhóm, bỏ rơi "
          f"{np.mean(nhan[thua] == -1):4.0%} nhóm thưa, "
          f"hai nhóm dày {'bị dính' if dinh else 'tách được'}")
```

```output
DBSCAN eps 0,2  3 nhóm, bỏ rơi  95% nhóm thưa, hai nhóm dày tách được
DBSCAN eps 0,5  2 nhóm, bỏ rơi  27% nhóm thưa, hai nhóm dày bị dính
HDBSCAN         3 nhóm, bỏ rơi  10% nhóm thưa, hai nhóm dày tách được
```

## Bẫy thường gặp trong production

### GMM dồn cả quả chuông vào một điểm

Nếu một nhóm chỉ còn đúng một điểm, phương sai của nó về 0 và likelihood vọt lên vô cùng. Thuật toán báo "tuyệt vời" trong khi kết quả vô nghĩa. Dấu hiệu là một $\pi_k$ cực nhỏ. Cách chữa: cộng một lượng nhỏ vào đường chéo (`reg_covar`), dùng `covariance_type="diag"` khi có nhiều chiều, và chạy với `n_init` lớn hơn 1.

### Nhóm "−1" không phải là một nhóm

Báo cáo ghi "nhóm −1 có 1.200 khách, chi tiêu trung bình 3 triệu". Đó là đống điểm nhiễu, chúng chẳng giống gì nhau. Hãy tách riêng ra, và theo dõi tỉ lệ nhiễu theo thời gian. Tỉ lệ này tăng đột ngột nghĩa là dữ liệu đang đổi hoặc $\varepsilon$ không còn hợp.

### DBSCAN không biết đoán cho người mới

K-Means và GMM có `predict`. DBSCAN thì không: nó chỉ chia những điểm đã có. Muốn xếp khách mới, cách thường dùng là gán theo điểm lõi gần nhất nếu trong bán kính $\varepsilon$, còn không thì là nhiễu. Hoặc huấn luyện một mô hình phân loại trên nhãn nhóm.

### Quên chuẩn hóa, quên số chiều

Mọi thuật toán ở đây đều đo khoảng cách. Cột thu nhập tính bằng đồng sẽ nuốt hết các cột khác, như đã thấy ở bài K-Means. Và khi có vài trăm chiều, mọi khoảng cách gần bằng nhau, DBSCAN thấy ai cũng xa ai. Giảm còn 10 tới 50 chiều bằng PCA hoặc [UMAP](/lesson/tsne-va-umap) trước.

### Phân cấp cần bộ nhớ bình phương

Ma trận khoảng cách của 50.000 điểm có 1,25 tỉ cặp, tức 10 GB số thực. Lấy mẫu vài nghìn điểm để dựng cây, hoặc gom sơ bằng K-Means thành 500 nhóm nhỏ rồi phân cấp 500 tâm đó.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "chon-thuat-toan",
    "prompt": "Bạn có tọa độ GPS của 40.000 chuyến xe và muốn tìm các điểm đón khách đông, bỏ qua những chuyến lẻ tẻ. Không biết trước có bao nhiêu điểm đón. Chọn gì trước?",
    "options": [
      { "text": "K-Means với K = 50, vì con số này đủ lớn để không sót điểm nào", "explanation": "K-Means ép mọi chuyến lẻ tẻ vào một nhóm, làm tâm lệch đi, và 50 là đoán mò." },
      { "text": "DBSCAN với bán kính cỡ 50 mét, vì nó tự ra số nhóm và để riêng chuyến lẻ", "explanation": "Đúng. Bán kính ở đây có nghĩa ngoài đời thật nên dễ chọn, và chuyến lẻ thành điểm nhiễu.", "correct": true },
      { "text": "Phân cấp kiểu complete trên toàn bộ dữ liệu rồi cắt ở tầng 50 nhóm", "explanation": "Ma trận khoảng cách có 800 triệu cặp, và vẫn phải đoán số nhóm khi cắt." },
      { "text": "GMM với ma trận hiệp phương sai đầy đủ, rồi chọn số nhóm bằng AUC", "explanation": "AUC cần nhãn, ở đây không có. GMM cũng không để riêng chuyến lẻ một cách tự nhiên." }
    ]
  },
  {
    "id": "responsibility",
    "prompt": "Bước E cho một điểm có responsibility 0,5 và 0,5 với hai nhóm. Điều đó nói lên gì?",
    "options": [
      { "text": "Thuật toán chưa hội tụ, cần chạy thêm vài vòng để điểm này nghiêng hẳn về một bên", "explanation": "Sau khi hội tụ vẫn có những điểm nằm đúng giữa hai nhóm." },
      { "text": "Điểm đó là nhiễu, nên loại ra trước khi tính lại tâm ở bước M", "explanation": "Nằm giữa hai nhóm không có nghĩa là lạ. Mật độ ở đó có thể vẫn cao." },
      { "text": "Mô hình không chắc điểm này thuộc nhóm nào, và ở bước M nó góp nửa phiếu cho mỗi bên", "explanation": "Đúng. Đây chính là thông tin mà nhãn cứng của K-Means làm mất.", "correct": true },
      { "text": "Hai nhóm này thật ra là một, nên giảm K đi một rồi chạy lại từ đầu", "explanation": "Một điểm ở giữa không đủ để kết luận. Phải xem BIC hoặc xem phần lớn các điểm." }
    ]
  },
  {
    "id": "eps-lon",
    "prompt": "Bạn tăng dần eps của DBSCAN và thấy số nhóm đi từ 0 lên 14 rồi xuống 1. Vì sao cuối cùng còn 1?",
    "options": [
      { "text": "Bán kính lớn làm các nhóm với tay được tới nhau, nối dần thành một khối duy nhất", "explanation": "Đúng. Chỉ cần một chuỗi điểm lõi bắc cầu là hai nhóm nhập làm một.", "correct": true },
      { "text": "Bán kính lớn khiến không điểm nào còn đủ hàng xóm để làm điểm lõi", "explanation": "Ngược lại, bán kính càng lớn thì càng nhiều hàng xóm." },
      { "text": "Thuật toán chỉ trả về nhóm đông nhất khi bán kính vượt ngưỡng cho phép", "explanation": "DBSCAN không có quy tắc nào như vậy." },
      { "text": "Các điểm nhiễu bị dồn lại thành một nhóm chung mang nhãn trừ một", "explanation": "Bán kính lớn thì gần như không còn điểm nhiễu, và nhãn trừ một không được tính là nhóm." }
    ]
  },
  {
    "id": "bic-chon-9",
    "prompt": "Dữ liệu có hai vầng trăng lồng nhau. BIC của GMM chọn K = 9. Hiểu thế nào cho đúng?",
    "options": [
      { "text": "Dữ liệu có đúng 9 nhóm, vì BIC đã phạt số tham số nên đáng tin", "explanation": "BIC chọn số quả chuông cần để vẽ lại hình dạng, không phải số nhóm có ý nghĩa." },
      { "text": "BIC tính sai vì dữ liệu chưa được chuẩn hóa trước khi chạy GMM", "explanation": "Với ma trận hiệp phương sai đầy đủ, chuẩn hóa từng cột gần như không đổi kết quả." },
      { "text": "Chạy chưa đủ số vòng, tăng lên thì BIC sẽ chọn đúng K bằng 2", "explanation": "Hai quả chuông không uốn cong được theo vầng trăng, chạy bao lâu cũng vậy." },
      { "text": "GMM ghép nhiều quả chuông nhỏ để vẽ đường cong, 9 không phải số nhóm thật", "explanation": "Đúng. Giả định \"mỗi nhóm là một quả chuông\" sai ở đây. DBSCAN hợp với hình này hơn.", "correct": true }
    ]
  }
]
```

### Bài tập

Viết hàm `phan_cap_single(X, so_nhom)` gộp dần theo kiểu single linkage cho tới khi còn `so_nhom` nhóm, trả về mảng nhãn. Kiểm tra với `scipy` trên hai vầng trăng không có điểm lạc. Sau đó thêm một "cây cầu" gồm vài điểm nối hai vầng trăng và xem chuyện gì xảy ra.

````solution title="Lời giải"
Single linkage giống thuật toán Kruskal: xét các cặp điểm từ gần tới xa, cặp nào nối hai nhóm khác nhau thì gộp.

```python title="Gộp cặp gần nhất, và điểm yếu của cây cầu"
import numpy as np
from scipy.cluster.hierarchy import fcluster, linkage
from sklearn.datasets import make_moons
from sklearn.metrics import adjusted_rand_score


def phan_cap_single(X: np.ndarray, so_nhom: int) -> np.ndarray:
    n = len(X)
    kc = np.linalg.norm(X[:, None] - X[None], axis=2)
    a, b = np.triu_indices(n, k=1)              # mỗi cặp xét một lần
    nhan, con_lai = np.arange(n), n
    for i in np.argsort(kc[a, b]):              # từ gần tới xa
        if con_lai == so_nhom:
            break
        u, v = nhan[a[i]], nhan[b[i]]
        if u != v:
            nhan[nhan == v] = u                 # nhập nhóm v vào nhóm u
            con_lai -= 1
    return nhan


X, y = make_moons(200, noise=0.05, random_state=0)
cua_toi = phan_cap_single(X, 2)
scipy_ = fcluster(linkage(X, "single"), 2, "maxclust")
print(f"khớp scipy: {adjusted_rand_score(cua_toi, scipy_) == 1}, "
      f"ARI với nhãn thật {adjusted_rand_score(y, cua_toi):.2f}")

cau = np.column_stack([np.linspace(0, 0.1, 6), np.linspace(0.5, 1.0, 6)])
co_cau = phan_cap_single(np.vstack([X, cau]), 2)[:200]
print(f"thêm cây cầu 6 điểm: ARI {adjusted_rand_score(y, co_cau):.2f}")
```

```output
khớp scipy: True, ARI với nhãn thật 1.00
thêm cây cầu 6 điểm: ARI 0.00
```

Sáu điểm lạc đủ làm hai nhóm 100 điểm dính vào nhau. DBSCAN đỡ bị hơn vì cây cầu mỏng không đủ đông để thành điểm lõi.
````

Luyện thêm có chấm tự động: [một vòng EM](/practice/mot-vong-em), [DBSCAN](/practice/dbscan), [k-means](/practice/k-means). Tiếp theo: làm sao nhìn được 64 chiều trên màn hình phẳng bằng [t-SNE và UMAP](/lesson/tsne-va-umap).
