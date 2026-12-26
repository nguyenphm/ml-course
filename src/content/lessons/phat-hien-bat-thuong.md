## Trực giác

Máy giặt nhà bạn chạy năm năm nay. Một hôm bạn nghe tiếng nó kêu là lạ. Bạn không biết gì về động cơ, cũng chưa từng nghe tiếng máy giặt sắp hỏng. Bạn chỉ biết tiếng *bình thường* ra sao, và tiếng này không giống.

Đó là **phát hiện bất thường** (anomaly detection): học xem bình thường trông thế nào, rồi báo khi gặp thứ không giống. Nó khác [bài toán phân loại](/lesson/hoi-quy-logistic-va-cross-entropy) ở chỗ bạn hầu như không có ví dụ của lớp cần tìm. Kẻ gian tháng này dùng chiêu chưa ai thấy tháng trước, máy móc thì có cả trăm kiểu hỏng khác nhau.

Bất thường có ba dạng, và mỗi dạng cần một cách nhìn:

| Dạng | Ví dụ | Vì sao khó |
|---|---|---|
| **Điểm** (point) | một hóa đơn 500 triệu ở quán phở | dễ nhất, một con số quá lớn hay quá nhỏ |
| **Ngữ cảnh** (contextual) | 32 độ ở Hà Nội vào tháng 1 | con số không lạ, chỉ lạ *vào lúc đó* |
| **Tập thể** (collective) | nhịp tim đều tăm tắp 5 phút liền | từng giá trị đều bình thường, cả chuỗi thì không |

Còn một dạng rất hay bị bỏ sót: **tổ hợp lạ**. Cao 1m55 là bình thường. Nặng 95 kg là bình thường. Cao 1m55 *và* nặng 95 kg thì hiếm. Nhìn từng cột riêng sẽ không bao giờ thấy.

```video
{
  "title": "Tổng Quan Project Phát Hiện Gian Lận Thẻ Tín Dụng",
  "source": "Gà AI",
  "youtubeId": "rey2Dk9_rv4",
  "searchQuery": "Gà AI Tổng Quan Project Phát Hiện Gian Lận Thẻ Tín Dụng",
  "length": "6:33",
  "lang": "vi",
  "note": "Toàn cảnh một dự án phát hiện gian lận thẻ, để biết phần kỹ thuật ở dưới nằm ở đâu trong công việc thật."
}
```

## Nền tảng toán học

### Một cột: đừng để kẻ lạ tự làm chứng cho mình

Cách đầu tiên ai cũng nghĩ tới là [z-score](/lesson/phan-phoi-xac-suat): cách trung bình bao nhiêu độ lệch chuẩn. Vấn đề là chính các giá trị lạ đã kéo trung bình và làm phình độ lệch chuẩn. Nếu tỉ lệ $p$ dữ liệu là lạ và chúng dồn về một chỗ rất xa, thì z-score của chúng chỉ là

$$
z = \sqrt{\frac{1 - p}{p}}
\tag{1}
$$

dù chúng có xa tới đâu đi nữa. Với $p = 12\%$ thì $z \approx 2{,}7$. Quy tắc "báo khi vượt 3" không bắt được *cái nào*. Hiện tượng này gọi là **masking**, kẻ lạ che cho nhau.

Cách chữa: thay trung bình bằng trung vị, thay độ lệch chuẩn bằng **MAD** (median absolute deviation, trung vị của độ lệch tuyệt đối). Phải hỏng quá nửa dữ liệu thì chúng mới lệch:

$$
z_{\mathrm{rob}} = \frac{0{,}6745\,(x - m)}{\mathrm{MAD}},
\qquad
\mathrm{MAD} = \operatorname{median}_i \lvert x_i - m \rvert
\tag{2}
$$

- $m$: trung vị của cột. $x, m, \mathrm{MAD}$: mỗi cái một con số. Hệ số 0,6745 để $z_{\mathrm{rob}}$ bằng z-score thường khi dữ liệu có hình quả chuông. Ngưỡng hay dùng là 3,5.

### Nhiều cột: khoảng cách có tính tới tương quan

**Khoảng cách Mahalanobis** đo xem một điểm cách tâm bao xa, theo thước đo của chính đám mây dữ liệu:

$$
D^2(\mathbf{x}) = (\mathbf{x} - \boldsymbol{\mu})^\top \boldsymbol{\Sigma}^{-1} (\mathbf{x} - \boldsymbol{\mu})
\tag{3}
$$

- $\mathbf{x}, \boldsymbol{\mu}$: $(d)$. $\boldsymbol{\Sigma}$: $(d \times d)$, ma trận hiệp phương sai. $D^2$: một con số.

Đi dọc theo chiều dài đám mây thì bước dài vẫn tính là gần. Đi ngang ra khỏi đám mây thì bước ngắn đã là xa. Khi dữ liệu gần giống phân phối chuẩn nhiều chiều, $D^2$ có phân phối chi bình phương $d$ bậc tự do, nên ta có sẵn ngưỡng: với $d = 2$, chỉ 0,1% điểm bình thường vượt 13,8.

### Isolation forest: kẻ lạ rất dễ bị cô lập

Chơi trò đoán số với luật "mỗi lần chỉ được chia đôi ở chỗ bất kỳ". Muốn tách riêng một người đứng giữa đám đông thì phải chia rất nhiều lần. Người đứng lẻ loi ngoài rìa thì một hai lần là tách được. **Isolation forest** biến ý đó thành thuật toán: dựng nhiều cây với cột và ngưỡng chọn *hoàn toàn ngẫu nhiên*, rồi đếm số lần chia cần để cô lập từng điểm.

$$
s(\mathbf{x}) = 2^{-\,\bar{h}(\mathbf{x}) / c(m)},
\qquad
c(m) = 2\sum_{i=1}^{m-1}\frac{1}{i} - \frac{2(m - 1)}{m}
\tag{4}
$$

- $\bar{h}(\mathbf{x})$: số lần chia trung bình trên mọi cây. $m$: số mẫu dùng cho mỗi cây, thường là 256.
- $c(m)$: số lần chia trung bình của một cây ngẫu nhiên với $m$ mẫu, dùng làm mốc. $s$: điểm lạ, một con số.

$s$ gần 1 là rất dễ cô lập, tức rất lạ. Quanh 0,5 là bình thường. Cách này nhanh, chịu được nhiều cột, và không cần chuẩn hóa vì mỗi lần chỉ chia một cột.

### LOF: lạ so với hàng xóm

Có dữ liệu với khu dày và khu thưa. Một điểm cách khu dày nửa bước đã là lạ, còn ở khu thưa thì cách nhau một bước là chuyện thường. **LOF** (local outlier factor) so mật độ quanh một điểm với mật độ quanh các hàng xóm của nó:

$$
\mathrm{LOF}(\mathbf{x}) = \frac{1}{k}\sum_{\mathbf{o} \in N_k(\mathbf{x})} \frac{\mathrm{lrd}(\mathbf{o})}{\mathrm{lrd}(\mathbf{x})}
\tag{5}
$$

- $N_k(\mathbf{x})$: $k$ hàng xóm gần nhất. $\mathrm{lrd}$ (local reachability density): mật độ quanh một điểm, tức là 1 chia cho khoảng cách trung bình tới hàng xóm. Mỗi cái một con số.

Gần 1 nghĩa là "chỗ tôi đông như chỗ hàng xóm". Bằng 5 nghĩa là hàng xóm sống ở nơi dày gấp 5 lần chỗ tôi: tôi đứng lẻ.

### One-class SVM: dựng hàng rào quanh đám đông

[SVM](/lesson/knn-naive-bayes-svm) tìm đường chia hai lớp. Ở đây chỉ có một lớp, là những thứ bình thường. **One-class SVM** dùng cùng mẹo kernel để dựng một hàng rào ôm sát đám đông, và cho phép một phần nhỏ đứng ngoài. Phần nhỏ đó do núm $\nu$ (đọc "nu") quyết định: $\nu = 0{,}05$ nghĩa là không quá khoảng 5% dữ liệu huấn luyện nằm ngoài rào.

```python title="Núm nu là tỉ lệ bị để ngoài hàng rào"
import numpy as np
from sklearn.svm import OneClassSVM

rng = np.random.default_rng(0)
# Dữ liệu quen nằm trên một cái vành khăn bán kính 3
goc = rng.uniform(0, 2 * np.pi, 1000)
quen = 3 * np.c_[np.cos(goc), np.sin(goc)]
quen += rng.normal(0, 0.25, (1000, 2))
# Ba điểm thử: giữa lỗ, ngoài xa, ngay trên vành
la = np.array([[0.0, 0.0], [5.0, 0.0], [3.0, 0.1]])

for nu in (0.01, 0.05, 0.2):
    rao = OneClassSVM(nu=nu, gamma=0.5).fit(quen)
    ngoai = (rao.predict(quen) == -1).mean()
    print(f"nu = {nu:.2f}: {ngoai:5.1%} nằm ngoài rào, "
          f"ba điểm thử: {rao.predict(la)}")
```

```output
nu = 0.01:  1.6% nằm ngoài rào, ba điểm thử: [-1 -1  1]
nu = 0.05:  5.1% nằm ngoài rào, ba điểm thử: [-1 -1  1]
nu = 0.20: 20.1% nằm ngoài rào, ba điểm thử: [-1 -1  1]
```

Số −1 là "ngoài rào". Điểm $(0, 0)$ nằm đúng tâm của dữ liệu, mọi cách đo khoảng cách tới trung bình đều coi nó là bình thường nhất, còn hàng rào thì biết ở giữa có cái lỗ. Đổi lại, one-class SVM chậm khi có quá vài chục nghìn dòng, bắt buộc phải chuẩn hóa các cột, và rất nhạy với `gamma`. Với dữ liệu bảng nhiều dòng, hãy thử isolation forest trước.

### Sai số khôi phục: thứ mô hình chưa từng thấy

Huấn luyện một mô hình nén rồi khôi phục, chỉ trên dữ liệu bình thường, ví dụ [PCA](/lesson/kmeans-va-pca) hay autoencoder. Gặp dữ liệu quen thì nó vẽ lại giống. Gặp thứ lạ thì vẽ lại sai bét:

$$
e(\mathbf{x}) = \lVert \mathbf{x} - \hat{\mathbf{x}} \rVert_2^2
\tag{6}
$$

- $\hat{\mathbf{x}}$: $(d)$, bản khôi phục. $e$: điểm lạ, một con số. Cách này hợp với cảm biến, âm thanh và ảnh, nơi các cột liên quan chặt với nhau.

## Trực quan hóa và video

![Hai hình. Trái: đám mây chiều cao và cân nặng nằm nghiêng, hai điểm lạ có từng tọa độ đều bình thường nhưng nằm ngoài elip Mahalanobis, một điểm cao và nặng thì nằm trong. Phải: isolation forest tách điểm đứng lẻ chỉ sau vài lần chia, điểm giữa đám đông phải chia nhiều lần.](/images/phat-hien-bat-thuong.svg)

Hình trái là "tổ hợp lạ": chiếu hai điểm cam xuống trục nào cũng thấy bình thường. Chỉ khi nhìn cả hai trục cùng lúc mới thấy chúng nằm ngoài đám mây.

**Tự thử:** trả lời trước khi chạy code.

1. Dữ liệu: 10, 11, 9, 10, 12, 10, 95. Tính trung vị và MAD. Giá trị 95 có $z_{\mathrm{rob}}$ bằng bao nhiêu?
2. Trong 100.000 giao dịch có 50 vụ gian lận. Mô hình bắt được 80% số gian lận và chỉ báo nhầm 1% số giao dịch thường. Trong các báo động, bao nhiêu phần là thật?
3. Isolation forest: một điểm bị cô lập sau trung bình 4 lần chia, mốc $c(256) \approx 10{,}2$. Điểm lạ là bao nhiêu?

````solution title="Đáp án phần Tự thử"
1. Trung vị 10. Độ lệch tuyệt đối là 0, 1, 1, 0, 2, 0, 85, trung vị của chúng là 1. Vậy $z_{\mathrm{rob}} = 0{,}6745 \times 85 / 1 \approx 57$.
2. Bắt đúng 40, báo nhầm 999. Chỉ 3,8% báo động là thật. Tỉ lệ báo nhầm "chỉ 1%" nghe nhỏ, nhưng 1% của một con số khổng lồ vẫn là rất nhiều.
3. $2^{-4 / 10{,}2} \approx 0{,}76$, khá lạ.
````

```video
{
  "title": "Isolation Forests: Identify Outliers in Data",
  "source": "Elder Research, a MANTECH company",
  "youtubeId": "Y1x51i1936M",
  "searchQuery": "Elder Research a MANTECH company Isolation Forests Identify Outliers in Data",
  "length": "4:41",
  "lang": "en",
  "note": "Isolation forest bằng hình vẽ, chưa tới 5 phút."
}
```

```video
{
  "title": "What is the Local Outlier Factor",
  "source": "Aric LaBarr",
  "youtubeId": "Ymvq6JHjoBY",
  "searchQuery": "Aric LaBarr What is the Local Outlier Factor",
  "length": "5:02",
  "lang": "en",
  "note": "LOF giải thích ý \"so với hàng xóm\", có ví dụ khu dày khu thưa."
}
```

```video
{
  "title": "AI Engineering từ số 0 – Bài 02.16: Phát hiện bất thường: Bắt 'kẻ lạ' không cần nhãn",
  "source": "Phongfoxyd",
  "youtubeId": "aKB5JHAzbTQ",
  "searchQuery": "Phongfoxyd AI Engineering từ số 0 Bài 02 16 Phát hiện bất thường Bắt kẻ lạ không cần nhãn",
  "length": "5:02",
  "lang": "vi",
  "note": "Bài giảng ngắn tiếng Việt về bắt kẻ lạ không cần nhãn."
}
```

```video
{
  "title": "Isolation Forest for Outlier Detection within Python",
  "source": "Andy McDonald",
  "youtubeId": "O9VvmWj-JAk",
  "searchQuery": "Andy McDonald Isolation Forest for Outlier Detection within Python",
  "length": "14:40",
  "lang": "en",
  "note": "Chạy isolation forest trên dữ liệu đo giếng dầu thật, có phần chọn tỉ lệ bất thường."
}
```

```video
{
  "title": "One-Class SVM for Outlier Detection",
  "source": "MachineLearningInterview",
  "youtubeId": "vmE9ScCb2KY",
  "searchQuery": "MachineLearningInterview One-Class SVM for Outlier Detection",
  "length": "6:05",
  "lang": "en",
  "note": "One-class SVM dựng hàng rào quanh dữ liệu bình thường như thế nào và chỉnh tham số ra sao."
}
```

## Code thực hành

### Khi kẻ lạ che cho nhau

```python title="Công thức (1) và (2): z-score thường và z-score bền"
import numpy as np

rng = np.random.default_rng(0)
binh_thuong = rng.normal(50, 2, 88)             # nhiệt độ máy, độ C
x = np.append(binh_thuong, rng.normal(500, 5, 12))  # 12 lần cảm biến lỗi


def z_thuong(x: np.ndarray) -> np.ndarray:
    return (x - x.mean()) / x.std()


def z_ben(x: np.ndarray) -> np.ndarray:
    m = np.median(x)
    mad = np.median(np.abs(x - m))
    return 0.6745 * (x - m) / mad               # công thức (2)


la = np.arange(100) >= 88
print(f"trung bình {x.mean():.0f}, độ lệch chuẩn {x.std():.0f}")
print(f"trung vị   {np.median(x):.0f}")
for ten, z, nguong in (("z thường", z_thuong(x), 3),
                       ("z bền", z_ben(x), 3.5)):
    bao = np.abs(z) > nguong
    print(f"{ten:9s} z của lỗi khoảng {z[la].mean():6.1f}, "
          f"bắt được {bao[la].sum():2d}/12, báo nhầm {bao[~la].sum()}")
print(f"công thức (1): {np.sqrt(0.88 / 0.12):.1f}")
```

```output
trung bình 104, độ lệch chuẩn 146
trung vị   51
z thường  z của lỗi khoảng    2.7, bắt được  0/12, báo nhầm 0
z bền     z của lỗi khoảng  165.1, bắt được 12/12, báo nhầm 0
công thức (1): 2.7
```

Cảm biến báo 500 độ, gấp mười lần bình thường, mà quy tắc "3 độ lệch chuẩn" cho qua hết.

### Tổ hợp lạ

```python title="Từng cột bình thường, ghép lại thì không"
import numpy as np
from scipy.stats import chi2

rng = np.random.default_rng(0)
cao = rng.normal(162, 8, 1000)                  # cm, mô phỏng
nang = 56 + 0.9 * (cao - 162) + rng.normal(0, 4, 1000)  # kg
X = np.column_stack([cao, nang])


def mahalanobis2(X: np.ndarray, diem: np.ndarray) -> np.ndarray:
    lech = diem - X.mean(axis=0)                # (m, d)
    nghich_dao = np.linalg.inv(np.cov(X.T))     # (d, d)
    return np.einsum("ij,jk,ik->i", lech, nghich_dao, lech)  # công thức (3)


nguong = chi2.ppf(0.999, df=2)
nguoi = np.array([[178.0, 70.0], [150.0, 66.0], [174.0, 50.0]])
z = np.abs((nguoi - X.mean(axis=0)) / X.std(axis=0))
print(f"ngưỡng D2 = {nguong:.1f}")
for (c, n), zz, d2 in zip(nguoi, z, mahalanobis2(X, nguoi)):
    print(f"cao {c:.0f}, nặng {n:.0f}: z từng cột {zz.round(1)}, "
          f"D2 = {d2:5.1f} {'LẠ' if d2 > nguong else 'bình thường'}")
print(f"báo nhầm trên 1.000 người: {(mahalanobis2(X, X) > nguong).sum()}")
```

```output
ngưỡng D2 = 13.8
cao 178, nặng 70: z từng cột [2.1 1.7], D2 =   4.4 bình thường
cao 150, nặng 66: z từng cột [1.5 1.2], D2 =  29.1 LẠ
cao 174, nặng 50: z từng cột [1.6 0.7], D2 =  20.1 LẠ
báo nhầm trên 1.000 người: 2
```

Người đầu tiên lệch nhiều nhất trên *từng* cột nhưng hoàn toàn hợp lý. Hai người sau thì không cột nào quá 2 độ lệch chuẩn, vậy mà tổ hợp rất hiếm.

### Isolation forest từ đầu

```python title="Công thức (4): đếm số lần chia để cô lập"
import numpy as np
from sklearn.ensemble import IsolationForest


def c(m: int) -> float:
    if m <= 1:
        return 0.0
    return 2 * np.sum(1 / np.arange(1, m)) - 2 * (m - 1) / m


def dem_lan_chia(X: np.ndarray, Z: np.ndarray, tang: int, toi_da: int,
                 rng: np.random.Generator) -> np.ndarray:
    """Số lần chia của từng điểm trong Z trên một cây dựng từ X."""
    if len(Z) == 0:
        return np.zeros(0)
    j = rng.integers(X.shape[1])                # cột ngẫu nhiên
    if tang == toi_da or len(X) <= 1 or np.ptp(X[:, j]) == 0:
        return np.full(len(Z), tang + c(len(X)))  # cộng phần chưa chia nốt
    t = rng.uniform(X[:, j].min(), X[:, j].max())  # ngưỡng ngẫu nhiên
    trai = Z[:, j] < t
    ket_qua = np.empty(len(Z))
    ben_trai = X[:, j] < t
    ket_qua[trai] = dem_lan_chia(X[ben_trai], Z[trai], tang + 1,
                                 toi_da, rng)
    ket_qua[~trai] = dem_lan_chia(X[~ben_trai], Z[~trai], tang + 1,
                                  toi_da, rng)
    return ket_qua


def rung_co_lap(X: np.ndarray, Z: np.ndarray, so_cay: int = 200,
                m: int = 128, seed: int = 0) -> np.ndarray:
    rng = np.random.default_rng(seed)
    tong = np.zeros(len(Z))
    for _ in range(so_cay):
        mau = X[rng.choice(len(X), m, replace=False)]  # mỗi cây ít mẫu
        tong += dem_lan_chia(mau, Z, 0, int(np.ceil(np.log2(m))), rng)
    return 2 ** (-tong / so_cay / c(m))


rng = np.random.default_rng(0)
X = rng.normal(size=(1000, 2)) * [1.0, 3.0]
hoi = np.array([[0.0, 0.0], [2.0, 0.0], [4.5, 0.0], [5.0, 14.0]])
rung = IsolationForest(n_estimators=200, max_samples=128, random_state=0)
sk = -rung.fit(X).score_samples(hoi)
for diem, a, b in zip(hoi, rung_co_lap(X, hoi), sk):
    print(f"{str(diem):11s} tự viết {a:.2f}, sklearn {b:.2f}")
```

```output
[0. 0.]     tự viết 0.40, sklearn 0.41
[2. 0.]     tự viết 0.54, sklearn 0.56
[4.5 0. ]   tự viết 0.60, sklearn 0.62
[ 5. 14.]   tự viết 0.73, sklearn 0.74
```

### Khu dày, khu thưa, và cảm biến chậm nhịp

```python title="Isolation forest, LOF và PCA: mỗi cách bắt một kiểu lạ"
import numpy as np
from sklearn.decomposition import PCA
from sklearn.ensemble import IsolationForest
from sklearn.metrics import average_precision_score
from sklearn.neighbors import LocalOutlierFactor

rng = np.random.default_rng(0)


def cham(X: np.ndarray, y: np.ndarray) -> str:
    rung = -IsolationForest(random_state=0).fit(X).score_samples(X)
    lof = -LocalOutlierFactor(20).fit(X).negative_outlier_factor_
    pca = PCA(2).fit(X)
    khoi_phuc = pca.inverse_transform(pca.transform(X))
    loi = ((X - khoi_phuc) ** 2).sum(axis=1)    # công thức (6)
    loi = loi.round(9)                          # bỏ sai số làm tròn
    diem = [average_precision_score(y, s) for s in (rung, lof, loi)]
    return "  ".join(f"{d:10.2f}" for d in diem)


# A: khu dày cạnh khu thưa, 5 điểm lảng vảng quanh khu dày
day, thua = rng.normal(0, 0.1, (300, 2)), rng.normal(5, 1.2, (300, 2))
quanh = np.array([[0.8, 0.8], [0.9, -0.7], [-1, 0.5], [-0.7, -0.9],
                  [0, 1.1]])
A, ya = np.vstack([day, thua, quanh]), np.repeat([0, 1], [600, 5])

# B: 10 cảm biến dao động cùng nhịp, máy lúc chạy nặng lúc chạy nhẹ.
# 10 lần đo cuối: tải bình thường nhưng cảm biến số 4 chậm nhịp
tai = np.append(rng.lognormal(0, 0.6, 590), np.ones(10))
nhip = rng.uniform(0, 2 * np.pi, (600, 1)) + np.arange(10) / 3
nhip[590:, 4] += np.pi / 2
B = tai[:, None] * np.sin(nhip) + rng.normal(0, 0.1, (600, 10))
yb = np.repeat([0, 1], [590, 10])

print("average precision      iso forest         LOF  PCA khôi phục")
print("khu dày, khu thưa  ", cham(A, ya))
print("cảm biến chậm nhịp ", cham(B, yb))
```

```output
average precision      iso forest         LOF  PCA khôi phục
khu dày, khu thưa         0.55        1.00        0.01
cảm biến chậm nhịp        0.02        0.05        0.76
```

Hàng đầu: LOF thắng tuyệt đối vì nó so với hàng xóm, còn PCA mù hẳn. Hàng sau thì ngược lại. Isolation forest và LOF mải báo những lúc máy chạy nặng, vì các con số lúc đó to và hiếm. Chỉ PCA nhận ra "mười cảm biến không còn cùng nhịp".

Không có cách nào thắng ở mọi nơi. Trước khi chọn thuật toán, hãy tả bằng lời "cái lạ" bạn muốn bắt trông thế nào.

### Lạ vào lúc đó: dữ liệu theo giờ

```python title="Bất thường theo ngữ cảnh"
import numpy as np

rng = np.random.default_rng(0)
gio = np.arange(24 * 28)                        # bốn tuần, từng giờ
trong_ngay = gio % 24
luot = 200 + 150 * np.sin((trong_ngay - 8) / 24 * 2 * np.pi)
luot = luot + rng.normal(0, 12, len(gio))       # lượt truy cập, mô phỏng
i = 24 * 20 + 2                                 # 2 giờ sáng ngày 20
luot[i] = 230                                   # đông như buổi trưa


def z_ben(x: np.ndarray) -> np.ndarray:
    m = np.median(x)
    return 0.6745 * (x - m) / np.median(np.abs(x - m))


chung = np.abs(z_ben(luot))
theo_gio = np.empty(len(luot))
for h in range(24):                             # so với cùng giờ
    cung = trong_ngay == h
    theo_gio[cung] = np.abs(z_ben(luot[cung]))
print(f"2 giờ sáng ngày 20: {luot[i]:.0f} lượt")
print(f"  so với cả tháng:       z = {chung[i]:.1f}")
print(f"  so với 2 giờ sáng khác: z = {theo_gio[i]:.1f}")
print("đáng ngờ nhất theo cách so cùng giờ:", int(theo_gio.argmax()) == i)
```

```output
2 giờ sáng ngày 20: 230 lượt
  so với cả tháng:       z = 0.2
  so với 2 giờ sáng khác: z = 14.6
đáng ngờ nhất theo cách so cùng giờ: True
```

## Bẫy thường gặp trong production

### Đặt ngưỡng theo cảm tính, đội trực chết chìm

Hệ thống có 2.000 máy chủ, mỗi phút chấm một lần, báo nhầm 0,1%. Nghe rất ổn, cho tới khi nhân lên: 2.880 báo động giả mỗi ngày. Sau một tuần không ai đọc nữa, kể cả báo động thật. Hãy đi ngược: đội trực xử lý được 20 vụ một ngày thì lấy đúng 20 điểm lạ nhất. Gộp các báo động liền nhau thành một sự việc, và chỉ báo khi lạ *kéo dài* vài phút.

### Học "bình thường" từ dữ liệu có lẫn thứ lạ

Isolation forest và LOF chịu được một ít tạp chất. Autoencoder thì không: cho nó học cả gian lận, nó khôi phục gian lận rất đẹp và điểm lạ bằng 0. Phân biệt hai bài toán: **outlier detection** (dữ liệu học đã lẫn thứ lạ) và **novelty detection** (dữ liệu học sạch, tìm thứ mới). Với LOF, bài sau phải bật `novelty=True`.

### "Bình thường" thay đổi theo thời gian

Mở thêm chi nhánh, vào mùa Tết, đổi giá: mọi thứ đều "lạ" so với tháng trước. Học lại mốc bình thường theo cửa sổ trượt, nhưng đừng để cửa sổ quá ngắn. Kẻ gian tăng tiền rút từ từ mỗi tuần 5% sẽ dạy cho mô hình rằng số tiền lớn là bình thường.

### Không có nhãn nên không chấm được

Không ai biết recall thật là bao nhiêu. Vẫn làm được ba việc: đưa 50 điểm lạ nhất cho chuyên gia xem để đo **precision@50**; tự cấy vài chục ca lạ giả định rồi xem bắt được mấy ca; giữ lại nhãn từ mỗi lần điều tra. Khi đã có vài trăm nhãn, một mô hình phân loại thường sẽ vượt xa mọi cách không nhãn. Lúc đó hãy dùng điểm lạ làm một đặc trưng.

### Báo động không kèm lý do

"Giao dịch 8841 có điểm 0,83" không giúp được ai. Kèm theo các cột lệch nhiều nhất so với bình thường, vài giao dịch gần đây của cùng tài khoản, và việc nên làm. Có thể dùng [SHAP](/lesson/giai-thich-mo-hinh) cho isolation forest.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "masking",
    "prompt": "Cột \"số tiền\" có 15% giá trị bị nhập nhầm thêm ba số 0. Quy tắc \"báo khi vượt 3 độ lệch chuẩn\" không báo gì cả. Vì sao?",
    "options": [
      { "text": "Các giá trị sai quá lớn nên bị tràn số và z-score trả về giá trị rỗng", "explanation": "Số thực chứa được giá trị lớn hơn thế rất nhiều, không có gì tràn ở đây." },
      { "text": "Chính các giá trị sai làm độ lệch chuẩn phình to, nên z-score của chúng chỉ quanh 2,4", "explanation": "Đúng: căn của 0,85 / 0,15 xấp xỉ 2,4. Dùng trung vị và MAD thì các giá trị sai không làm chứng cho nhau được.", "correct": true },
      { "text": "Quy tắc 3 độ lệch chuẩn chỉ dùng được khi có trên 1.000 mẫu", "explanation": "Thêm mẫu không giúp gì khi tỉ lệ giá trị sai vẫn là 15%." },
      { "text": "Cột số tiền không có hình quả chuông nên phải lấy căn bậc hai trước", "explanation": "Đổi thang đo có thể hữu ích, nhưng nguyên nhân chính là kẻ lạ che cho nhau." }
    ]
  },
  {
    "id": "chon-cach",
    "prompt": "Nhà máy có 40 cảm biến luôn dao động cùng nhịp. Khi sắp hỏng, một cảm biến lệch nhịp nhưng giá trị vẫn trong khoảng thường ngày. Cách nào hợp nhất?",
    "options": [
      { "text": "Đặt ngưỡng trên và dưới cho từng cảm biến theo phân vị 0,1% và 99,9%", "explanation": "Giá trị vẫn nằm trong khoảng thường ngày nên không ngưỡng nào báo." },
      { "text": "Isolation forest trên 40 cột, vì nó xử lý được nhiều chiều", "explanation": "Nó chia theo từng cột một, trong khi từng cột đều trông bình thường." },
      { "text": "PCA học trên dữ liệu lúc chạy tốt, rồi báo khi sai số khôi phục tăng cao", "explanation": "Đúng. PCA học được \"cùng nhịp nghĩa là gì\", nên cảm biến lệch nhịp bị khôi phục sai.", "correct": true },
      { "text": "K-Means với hai nhóm, coi nhóm nhỏ hơn là nhóm sắp hỏng", "explanation": "Không có gì bảo đảm các lúc hỏng tụ lại thành một nhóm, và hai nhóm có thể chỉ là ngày và đêm." }
    ]
  },
  {
    "id": "precision-bao-dong",
    "prompt": "Hệ thống bắt 95% vụ gian lận và báo nhầm 2% giao dịch thường. Tỉ lệ gian lận là 1 trên 5.000. Trong 1.000 báo động, khoảng bao nhiêu là thật?",
    "options": [
      { "text": "Khoảng 950, vì hệ thống bắt được 95%", "explanation": "95% là phần gian lận bắt được, không phải phần báo động đúng." },
      { "text": "Khoảng 500, vì hai loại sai cân bằng nhau", "explanation": "Giao dịch thường đông gấp 5.000 lần nên 2% của chúng áp đảo hoàn toàn." },
      { "text": "Khoảng 100, vì tỉ lệ báo nhầm nhỏ hơn 2%", "explanation": "Vẫn cao hơn thực tế khoảng mười lần. Hãy tính bằng cách đếm trên 5.000 giao dịch." },
      { "text": "Khoảng 10, vì cứ 1 vụ thật thì có tới 100 báo nhầm", "explanation": "Đúng: 0,95 / (0,95 + 100) xấp xỉ 0,9%, tức 9 tới 10 trong 1.000.", "correct": true }
    ]
  },
  {
    "id": "autoencoder-gian-lan",
    "prompt": "Bạn huấn luyện mô hình khôi phục trên toàn bộ giao dịch năm ngoái, có lẫn 3% gian lận. Nó không bắt được gian lận nào. Sửa gì trước?",
    "options": [
      { "text": "Bỏ các giao dịch đã biết là gian lận khỏi tập học rồi học lại", "explanation": "Đúng. Mô hình đã học cách khôi phục cả gian lận nên sai số của chúng không cao. Nó chỉ nên thấy cái bình thường.", "correct": true },
      { "text": "Tăng số lớp để mô hình khôi phục mọi giao dịch chính xác hơn", "explanation": "Khôi phục tốt hơn mọi thứ thì gian lận càng khó lộ." },
      { "text": "Hạ ngưỡng báo động xuống cho tới khi bắt được một số vụ", "explanation": "Khi sai số của gian lận không cao hơn bình thường, hạ ngưỡng chỉ thêm báo nhầm." },
      { "text": "Nhân bản gian lận lên cho đủ 50% để mô hình chú ý tới chúng", "explanation": "Mô hình này học cái bình thường, thêm gian lận càng làm nó coi gian lận là bình thường." }
    ]
  }
]
```

### Bài tập

Viết hàm `lof(X, k)` theo công thức (5) và so với scikit-learn. Các bước:

1. Tìm $k$ hàng xóm gần nhất của mỗi điểm. Gọi $k\text{-dist}(\mathbf{o})$ là khoảng cách từ $\mathbf{o}$ tới hàng xóm thứ $k$ của nó.
2. Khoảng cách tiếp cận: $\mathrm{reach}(\mathbf{x}, \mathbf{o}) = \max(k\text{-dist}(\mathbf{o}),\ \lVert \mathbf{x} - \mathbf{o} \rVert)$.
3. $\mathrm{lrd}(\mathbf{x})$ là 1 chia cho trung bình $\mathrm{reach}$ tới $k$ hàng xóm.

````solution title="Lời giải"
```python title="LOF từ đầu, khớp với scikit-learn"
import numpy as np
from sklearn.neighbors import LocalOutlierFactor


def lof(X: np.ndarray, k: int) -> np.ndarray:
    kc = np.linalg.norm(X[:, None] - X[None], axis=2)  # (n, n)
    np.fill_diagonal(kc, np.inf)                # không tính chính mình
    gan = np.argsort(kc, axis=1)[:, :k]         # (n, k)
    kc_gan = np.take_along_axis(kc, gan, axis=1)
    k_dist = kc_gan[:, -1]                      # (n,)
    reach = np.maximum(k_dist[gan], kc_gan)     # (n, k)
    lrd = 1 / reach.mean(axis=1)                # (n,)
    return lrd[gan].mean(axis=1) / lrd          # công thức (5)


rng = np.random.default_rng(0)
X = np.vstack([rng.normal(0, 0.1, (100, 2)), rng.normal(5, 1, (100, 2)),
               [[0.8, 0.8]]])
cua_toi = lof(X, 15)
sk = -LocalOutlierFactor(15).fit(X).negative_outlier_factor_
print("khớp sklearn:", np.allclose(cua_toi, sk))
print(f"điểm lảng vảng gần khu dày: LOF = {cua_toi[-1]:.1f}")
print(f"cao nhất trong 200 điểm còn lại: {cua_toi[:-1].max():.1f}")
```

```output
khớp sklearn: True
điểm lảng vảng gần khu dày: LOF = 10.0
cao nhất trong 200 điểm còn lại: 3.0
```

Lấy $\max$ ở bước 2 để những điểm nằm rất sát nhau không làm mật độ vọt lên vô cùng.
````

Luyện thêm có chấm tự động: [tìm số lạ bằng trung vị](/practice/z-ben-vung), [khoảng cách Mahalanobis](/practice/khoang-cach-mahalanobis), [điểm lạ của isolation forest](/practice/diem-co-lap). Tiếp theo: chỉ có 100 nhãn và 100.000 mẫu chưa nhãn thì làm gì? Xem bài [học khi ít nhãn](/lesson/hoc-khi-it-nhan).
