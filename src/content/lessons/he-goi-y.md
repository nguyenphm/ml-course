## Trực giác

Bạn mở ứng dụng đặt đồ ăn. Thành phố có 120 quán, màn hình chỉ đủ chỗ cho 10. Ai chọn 10 quán đó? Một **hệ gợi ý** (recommender system). Nó cũng quyết định video tiếp theo, bài hát tiếp theo, và món hàng nằm trên đầu trang mua sắm.

Hỏi ba người bạn, bạn sẽ nhận ba kiểu gợi ý:

- **Người theo đám đông**: "Quán này ai cũng tới." Gợi ý theo độ phổ biến.
- **Người theo nội dung**: "Bạn hay ăn phở, vậy thử quán bún bò này." Gợi ý theo đặc điểm của món.
- **Người tinh ý**: "Có mấy người ăn uống y hệt bạn, và họ đều mê quán này." Gợi ý theo **lọc cộng tác** (collaborative filtering). Không cần biết quán bán gì, chỉ cần biết ai thích gì.

Cách thứ ba nghe như phép màu, nhưng nó chỉ là bài toán **điền ô trống**. Kẻ một bảng, hàng là khách, cột là quán, ô là số sao. Mỗi khách mới tới vài quán nên hơn 85% số ô để trống. Đoán được các ô trống thì biết nên gợi ý quán nào.

Dữ liệu trong bài gồm 600 khách và 10.383 lượt chấm sao trong năm 2025, do máy sinh ra từ các sở thích ẩn. Mô hình sẽ không được cho biết các sở thích đó. Nhiệm vụ của nó là tự tìm lại.

```video
{
  "title": "Recommendation System Là Gì? Giải Thích Dễ Hiểu",
  "source": "Gà AI",
  "youtubeId": "iWGiyBen9e0",
  "searchQuery": "Gà AI Recommendation System Là Gì Giải Thích Dễ Hiểu",
  "length": "4:50",
  "lang": "vi",
  "note": "Hệ gợi ý hoạt động ra sao, kể trong 5 phút."
}
```

## Nền tảng toán học

### Mốc: người dễ tính và quán được lòng

Có người cho ai cũng 5 sao, có người khó tính. Có quán ai cũng khen. Chỉ cần hai điều đó đã đoán được kha khá:

$$
\hat{r}_{ui} = \mu + b_u + b_i
\tag{1}
$$

- $\hat{r}_{ui}$: số sao đoán cho khách $u$ ở quán $i$. $\mu$: trung bình chung. $b_u$: khách $u$ cho cao hay thấp hơn mức chung. $b_i$: quán $i$ được chấm cao hay thấp hơn. Mỗi cái một con số.

### Người thích quán này cũng thích quán kia

Bỏ đi phần dễ tính và được lòng, còn lại là *gu riêng*: $e_{ui} = r_{ui} - \mu - b_u - b_i$. Hai quán giống nhau khi cùng một người thường thích cả hai hoặc chê cả hai:

$$
s_{ij} = \frac{\sum_{u} e_{ui}\, e_{uj}}{\sqrt{\sum_{u} e_{ui}^2}\ \sqrt{\sum_{u} e_{uj}^2}},
\qquad
\hat{r}_{ui} = \mu + b_u + b_i + \frac{\sum_{j \in N(u, i)} s_{ij}\, e_{uj}}{\sum_{j \in N(u, i)} \lvert s_{ij} \rvert}
\tag{2}
$$

- $s_{ij}$: độ giống nhau của hai quán, là [cosine](/lesson/vector-va-ma-tran) tính trên những khách đã chấm cả hai.
- $N(u, i)$: vài quán giống $i$ nhất trong số quán mà $u$ đã chấm.

Cách này gọi là **item-item**. Nó dễ giải thích ("vì bạn thích quán X") và vẫn được dùng rất nhiều.

### Không có số sao, chỉ có hóa đơn: luật kết hợp

Siêu thị không biết ai thích gì, chỉ có hàng nghìn hóa đơn. Câu hỏi là: người mua bánh mì có hay mua thêm pa-tê không?

$$
\mathrm{supp}(A) = \frac{n_A}{n},
\qquad
\mathrm{conf}(A \to B) = \frac{n_{AB}}{n_A},
\qquad
\mathrm{lift}(A \to B) = \frac{\mathrm{conf}(A \to B)}{\mathrm{supp}(B)}
$$

- $n$: số hóa đơn. $n_A$, $n_{AB}$: số hóa đơn có $A$, có cả $A$ lẫn $B$. Mỗi đại lượng là một con số.

Trong 100 hóa đơn có bánh mì, 50 cái có nước lọc. **Độ tin cậy** 50% nghe rất hay. Nhưng nhìn sang những hóa đơn *không* có bánh mì, cũng đúng một nửa có nước lọc. Vậy bánh mì chẳng liên quan gì tới nước lọc, và **lift** bằng đúng 1. Chỉ những cặp có lift lớn hơn 1 rõ rệt mới đáng xếp cạnh nhau. Cách này không học gì cả, chỉ đếm, và thường là thứ đầu tiên một cửa hàng nên thử. Tự viết ở [bài tập mua gì kèm gì](/practice/mua-gi-kem-gi).

### Phân rã ma trận: sở thích ẩn

Giả sử mỗi khách có vài con số mô tả gu, ví dụ mê đồ nướng cỡ nào, thích ngọt cỡ nào. Mỗi quán cũng có đúng chừng ấy con số mô tả mình. Hợp nhau hay không là tích vô hướng:

$$
\hat{r}_{ui} = \mu + b_u + b_i + \mathbf{p}_u^\top \mathbf{q}_i
\tag{3}
$$

- $\mathbf{p}_u, \mathbf{q}_i$: $(k)$, với $k$ chừng vài con số tới vài trăm. Xếp lại thành $\mathbf{P}$: (số khách $\times\, k$) và $\mathbf{Q}$: (số quán $\times\, k$).

Không ai đặt tên cho $k$ con số đó. Mô hình tự tìm sao cho sai số trên các ô **đã biết** nhỏ nhất, kèm [regularization](/lesson/overfitting-va-danh-gia-mo-hinh):

$$
\min_{\mathbf{P}, \mathbf{Q}} \sum_{(u, i)} \left(e_{ui} - \mathbf{p}_u^\top \mathbf{q}_i\right)^2 + \lambda \left(\lVert \mathbf{P} \rVert_F^2 + \lVert \mathbf{Q} \rVert_F^2\right)
\tag{4}
$$

Giữ yên $\mathbf{Q}$ thì tìm $\mathbf{p}_u$ chỉ là hồi quy ridge trên các quán mà $u$ đã chấm. Giữ yên $\mathbf{P}$ thì ngược lại. Làm luân phiên vài vòng là xong. Đó là **ALS** (alternating least squares).

Đây chính là ý [SVD](/lesson/ma-tran-doi-xung-va-svd) nén ma trận bằng hạng thấp, chỉ khác là các ô trống không bị coi là số 0.

### Khi biết nhiều hơn là ai và quán nào

Công thức (3) chỉ biết *khách nào* và *quán nào*. Đời thật còn có giờ trong ngày, quận, giá tiền, thiết bị. **Factorization machine** cho mỗi đặc trưng một vector riêng, rồi cộng tích vô hướng của từng cặp: khách với quán, quán với giờ, giờ với quận. DeepFM và DLRM ghép thêm mạng nơ-ron lên trên.

Muốn để ý tới **thứ tự**, vừa xem lều thì nhiều khả năng sắp xem túi ngủ, người ta coi lịch sử bấm như một câu văn rồi dùng [Transformer](/lesson/kien-truc-transformer) đoán món kế tiếp. Mô hình tiêu biểu là SASRec. Hệ thống lớn thường ghép hai chặng: [hai tháp](/lesson/hoc-bieu-dien) lọc hàng triệu món còn vài trăm, rồi một mô hình nặng hơn xếp hạng vài trăm món đó.

### Chấm điểm một danh sách

Người dùng không nhìn số sao bạn đoán. Họ nhìn 10 quán đầu tiên. Vậy phải chấm cái danh sách:

$$
\mathrm{Recall@}K = \frac{\lvert \mathrm{top}_K \cap \mathrm{liked} \rvert}{\lvert \mathrm{liked} \rvert},
\qquad
\mathrm{NDCG@}K = \frac{\sum_{j=1}^{K} \frac{g_j}{\log_2(j + 1)}}{\sum_{j=1}^{K} \frac{g_j^{\ast}}{\log_2(j + 1)}}
\tag{5}
$$

- $\mathrm{liked}$: các quán người đó thật sự thích trong tương lai. $g_j$: bằng 1 nếu vị trí $j$ là quán người đó thích, ngược lại bằng 0. $g_j^{\ast}$: như trên nhưng cho danh sách xếp hoàn hảo.

Recall hỏi "có trúng không", còn NDCG hỏi thêm "có trúng ở đầu danh sách không". Chia cho $\log_2(j + 1)$ để vị trí 1 đáng giá hơn vị trí 10.

### Dạy máy xếp hạng: chấm từng món, so từng cặp, hay nhìn cả danh sách?

NDCG chỉ quan tâm *thứ tự*, và nó nhảy bậc khi hai món đổi chỗ, nên không lấy đạo hàm được. Vậy tối ưu cái gì? Có ba nhóm cách, gọi chung là **học xếp hạng** (learning to rank):

- **Từng món** (pointwise): đoán số sao của từng món rồi sắp xếp. Đơn giản, nhưng tốn sức cho những thứ chẳng ảnh hưởng tới thứ tự, như chuyện khách này chấm dễ hơn khách kia.
- **Từng cặp** (pairwise): bốc hai món của *cùng một khách*, đoán xem khách thích món nào hơn. RankNet cho mỗi món một điểm $s$, rồi phạt khi món được thích hơn lại có điểm thấp hơn:

$$
\mathcal{L} = \sum_{(i, j)\,:\, y_i > y_j} \log\left( 1 + e^{-(s_i - s_j)} \right)
$$

- **Cả danh sách** (listwise): coi điểm của mọi món là một phân phối softmax rồi so với đáp án, như ListNet.

Ở đây $y_i > y_j$ nghĩa là khách thích món $i$ hơn món $j$, còn $s_i, s_j$ là hai con số do mô hình chấm. Biểu thức này chính là [cross-entropy](/lesson/hoi-quy-logistic-va-cross-entropy) cho câu hỏi "món $i$ có hơn món $j$ không".

Mọi cặp đáng giá như nhau thì chưa đúng ý: xếp nhầm ở vị trí 1 và 2 tệ hơn nhiều so với ở vị trí 51 và 52. **LambdaRank** nhân mỗi cặp với mức NDCG thay đổi nếu đổi chỗ hai món đó. Đem ý này ghép với [gradient boosting](/lesson/cay-quyet-dinh-va-ensemble) thì ra **LambdaMART**, lựa chọn đầu tiên nên thử cho tìm kiếm và gợi ý trên dữ liệu bảng. Trong LightGBM, nó là `LGBMRanker` với `objective="lambdarank"`.

## Trực quan hóa và video

![Ba hình. Trái: bảng khách và quán, đa số ô trống. Giữa: bản đồ các quán theo vector mà mô hình tự học, quán cùng loại nằm gần nhau dù mô hình chưa từng thấy tên loại. Phải: hai bảng xếp hạng, cách đoán sao giỏi nhất không phải là cách gợi ý giỏi nhất.](/images/he-goi-y.svg)

Hình giữa là phần thú vị nhất. Mô hình chỉ biết *ai chấm quán nào mấy sao*. Vậy mà nó tự xếp các quán chay về một góc, trà sữa về một góc.

**Tự thử:** trả lời trước khi chạy code.

1. Trung bình chung 4,0 sao. Khách A khó tính, $b_u = -0{,}5$. Quán B được lòng, $b_i = 0{,}3$. Gu: $\mathbf{p} = (1;\ 0{,}5)$, $\mathbf{q} = (0{,}6;\ -0{,}2)$. Đoán số sao.
2. Danh sách 5 quán, khách thích quán ở vị trí 2 và 5, tổng cộng có 2 quán khách thích. Tính Recall@5 và NDCG@5.
3. Quán mới mở hôm nay, chưa ai chấm. Item-item và phân rã ma trận gợi ý được nó không?

````solution title="Đáp án phần Tự thử"
1. $4{,}0 - 0{,}5 + 0{,}3 + (0{,}6 - 0{,}1) = 4{,}3$ sao.
2. Recall@5 $= 2/2 = 1$. DCG $= 1/\log_2 3 + 1/\log_2 6 \approx 0{,}631 + 0{,}387 = 1{,}018$. Xếp hoàn hảo thì $1 + 0{,}631 = 1{,}631$. NDCG@5 $\approx 0{,}62$.
3. Không. Cả hai đều cần ít nhất vài lượt chấm. Đây là bài toán **khởi động lạnh** (cold start), phần Bài tập có một cách chữa.
````

```video
{
  "title": "How does Netflix recommend movies? Matrix Factorization",
  "source": "Luis Serrano Academy",
  "youtubeId": "ZspR5PZemcs",
  "searchQuery": "Luis Serrano Academy How does Netflix recommend movies Matrix Factorization",
  "length": "32:46",
  "lang": "en",
  "note": "Phân rã ma trận giảng từ con số 0 bằng ví dụ phim ảnh, rất trực quan."
}
```

```video
{
  "title": "The Math Behind Recommender Systems",
  "source": "Art of the Problem",
  "youtubeId": "n3RKsY2H-NE",
  "searchQuery": "Art of the Problem The Math Behind Recommender Systems",
  "length": "8:15",
  "lang": "en",
  "note": "Lịch sử và ý tưởng của hệ gợi ý, từ cuộc thi Netflix tới nay."
}
```

```video
{
  "title": "nDCG: the evaluation metric you've (probably) never heard of",
  "source": "ritvikmath",
  "youtubeId": "BvRMAgx0mvA",
  "searchQuery": "ritvikmath nDCG the evaluation metric you ve probably never heard of",
  "length": "8:16",
  "lang": "en",
  "note": "NDCG tính tay từng bước."
}
```

```video
{
  "title": "Two-Tower Models for Recommender Systems | Collaborative Filtering Explained",
  "source": "ML Simplified",
  "youtubeId": "FqA3cUWCsrk",
  "searchQuery": "ML Simplified Two-Tower Models for Recommender Systems Collaborative Filtering Explained",
  "length": "7:03",
  "lang": "en",
  "note": "Mô hình two-tower, bước tiếp theo của phân rã ma trận trong hệ thống lớn."
}
```

```video
{
  "title": "Learning to Rank - The ML Problem You've Probably Never Heard Of",
  "source": "ritvikmath",
  "youtubeId": "YroewVVp7SM",
  "searchQuery": "ritvikmath Learning to Rank - The ML Problem You ve Probably Never Heard Of",
  "length": "6:29",
  "lang": "en",
  "note": "Học xếp hạng là bài toán gì, và nó khác phân loại hay hồi quy ở chỗ nào."
}
```

## Code thực hành

### Đoán số sao: từ mốc tới sở thích ẩn

```python title="Công thức (1), (3) và (4): thiên vị rồi ALS"
import numpy as np
import pandas as pd

log = pd.read_csv("data/danh-gia.csv")          # đã xếp theo ngày
n, m = log["khach"].max() + 1, log["quan"].max() + 1
# 3 lượt cuối của mỗi khách để thi, phần trước để học
thi = log.groupby("khach").cumcount(ascending=False) < 3
u, i, r = log.loc[~thi, ["khach", "quan", "sao"]].to_numpy().T
u2, i2, r2 = log.loc[thi, ["khach", "quan", "sao"]].to_numpy().T
print(f"học {len(r)} lượt, thi {len(r2)} lượt, "
      f"bảng trống {1 - len(log) / (n * m):.0%}")

mu, bu, bi = r.mean(), np.zeros(n), np.zeros(m)
for _ in range(10):                             # số 5 kéo ô ít dữ liệu về 0
    bi = np.bincount(i, r - mu - bu[u], m) / (5 + np.bincount(i, None, m))
    bu = np.bincount(u, r - mu - bi[i], n) / (5 + np.bincount(u, None, n))

C, E = np.zeros((n, m)), np.zeros((n, m))
C[u, i] = 1                                     # ô nào đã biết
E[u, i] = r - mu - bu[u] - bi[i]                # gu riêng


def als(X: np.ndarray, W: np.ndarray, k: int, lam: float) -> np.ndarray:
    """X: bảng cần khớp, W: trọng số từng ô (0 là bỏ qua ô đó)."""
    rng = np.random.default_rng(0)
    P = rng.normal(0, 0.1, (X.shape[0], k))     # (khách, k)
    Q = rng.normal(0, 0.1, (X.shape[1], k))     # (quán, k)
    for _ in range(8):
        for A, B, x, w in ((P, Q, X, W), (Q, P, X.T, W.T)):
            for a in range(len(A)):             # mỗi hàng một bài ridge nhỏ
                Bw = B * w[a][:, None]
                A[a] = np.linalg.solve(Bw.T @ B + lam * np.eye(k),
                                       Bw.T @ x[a])
    return P @ Q.T                              # (khách, quán)


def rmse(doan: np.ndarray) -> float:
    return np.sqrt(np.mean((doan - r2) ** 2))


moc = mu + bu[u2] + bi[i2]
print(f"luôn đoán trung bình: {rmse(np.full(len(r2), mu)):.3f}")
print(f"thêm thiên vị (1):    {rmse(moc):.3f}")
for k, lam in ((2, 6), (4, 6), (12, 6), (12, 1)):
    print(f"ALS k={k:2d}, lambda={lam}:   "
          f"{rmse(moc + als(E, C, k, lam)[u2, i2]):.3f}")
```

```output
học 8582 lượt, thi 1800 lượt, bảng trống 86%
luôn đoán trung bình: 0.939
thêm thiên vị (1):    0.843
ALS k= 2, lambda=6:   0.818
ALS k= 4, lambda=6:   0.807
ALS k=12, lambda=6:   0.813
ALS k=12, lambda=1:   0.966
```

Phần lớn mức cải thiện tới từ hai con số thiên vị đơn giản. Sở thích ẩn thêm một chút nữa. Tăng $k$ mà quên $\lambda$ thì tệ hơn cả không dùng.

### "Người thích quán này cũng thích..."

```python title="Item-item trên lượt ghé"
import numpy as np
import pandas as pd

log = pd.read_csv("data/danh-gia.csv")
quan = pd.read_csv("data/quan-an.csv")
C = np.zeros((log["khach"].max() + 1, len(quan)))
C[log["khach"], log["quan"]] = log["sao"] >= 4  # 1 nếu khách này thích

chung = C.T @ C                                 # khách thích cả hai
dem = C.sum(axis=0)
giong = chung / np.sqrt(np.outer(dem, dem) + 1e-9)  # cosine
giong *= chung / (chung + 10)                   # ít khách chung thì bớt tin
np.fill_diagonal(giong, 0)

ten = quan["ten"] + " (" + quan["loai"] + ")"
for loai in ("chay", "trà sữa và bánh", "đồ nướng"):
    # Quán được nhiều người thích nhất trong loại đó
    q = quan.index[quan["loai"] == loai][
        np.argmax(dem[quan["loai"] == loai])]
    gan = np.argsort(-giong[q])[:4]
    print(f"thích {ten[q]} thì cũng thích:")
    for g in gan:
        print(f"   {giong[q, g]:.2f}  {ten[g]}")
```

```output
thích Bếp chay Nhà Ga (chay) thì cũng thích:
   0.56  Cơm chay Bà Tám (chay)
   0.48  Chè O Lan (trà sữa và bánh)
   0.47  Mì cay Nhà Ga (món Nhật và Hàn)
   0.44  Sushi Bờ Kè (món Nhật và Hàn)
thích Chè O Lan (trà sữa và bánh) thì cũng thích:
   0.49  Tiệm bánh Cây Bàng (trà sữa và bánh)
   0.48  Bếp chay Nhà Ga (chay)
   0.44  Kem Chú Năm (trà sữa và bánh)
   0.44  Kem Góc Phố (trà sữa và bánh)
thích Lẩu nướng Góc Phố (đồ nướng) thì cũng thích:
   0.42  Mì cay Nhà Ga (món Nhật và Hàn)
   0.36  Sườn nướng Đêm (đồ nướng)
   0.34  Nướng than Bờ Kè (đồ nướng)
   0.33  Nướng than Bà Tám (đồ nướng)
```

Máy không hề đọc cột `loai`, vậy mà phần lớn quán nó tìm ra là cùng loại, chỉ nhờ xem ai thích gì. Vài quán lạc loại lọt vào vì quá nổi tiếng: ai cũng tới thì "giống" với mọi quán.

### Gợi ý 10 quán: cuộc thi thật sự

Đoán sao chỉ dùng các ô đã chấm. Nhưng *việc khách có tới hay không* cũng là thông tin. Vẫn hàm `als` ở trên, lần này cho nó khớp cả bảng: ô có ghé là 1 với trọng số 6, ô trống là 0 với trọng số 1. Trọng số nhỏ nghĩa là "chưa tới, có thể vì không thích, có thể vì chưa biết". Cách này hợp với **phản hồi ngầm** (implicit feedback) như lượt xem, lượt bấm, thứ mà hệ thống nào cũng có rất nhiều.

```python title="Công thức (5): Recall@10 và NDCG@10"
import numpy as np
import pandas as pd

log = pd.read_csv("data/danh-gia.csv")
n, m = log["khach"].max() + 1, log["quan"].max() + 1
thi = log.groupby("khach").cumcount(ascending=False) < 3
hoc = log[~thi]
thich = log[thi & (log["sao"] >= 4)].groupby("khach")["quan"].apply(set)
C = np.zeros((n, m))
C[hoc["khach"], hoc["quan"]] = 1

u, i = hoc["khach"].to_numpy(), hoc["quan"].to_numpy()
r = hoc["sao"].to_numpy() - hoc["sao"].mean()
bu, bi = np.zeros(n), np.zeros(m)
for _ in range(10):
    bi = np.bincount(i, r - bu[u], m) / (5 + np.bincount(i, None, m))
    bu = np.bincount(u, r - bi[i], n) / (5 + np.bincount(u, None, n))
E = np.zeros((n, m))
E[u, i] = r - bu[u] - bi[i]


def als(X: np.ndarray, W: np.ndarray, k: int, lam: float) -> np.ndarray:
    rng = np.random.default_rng(0)
    P = rng.normal(0, 0.1, (X.shape[0], k))
    Q = rng.normal(0, 0.1, (X.shape[1], k))
    for _ in range(8):
        for A, B, x, w in ((P, Q, X, W), (Q, P, X.T, W.T)):
            for a in range(len(A)):
                Bw = B * w[a][:, None]
                A[a] = np.linalg.solve(Bw.T @ B + lam * np.eye(k),
                                       Bw.T @ x[a])
    return P @ Q.T


dong = (C.T @ C) / np.sqrt(np.outer(C.sum(0), C.sum(0)))
np.fill_diagonal(dong, 0)
diem = {"sao trung bình": np.tile(bi, (n, 1)),
        "ALS đoán sao": bi + als(E, C, 4, 6),
        "phổ biến": np.tile(C.sum(axis=0), (n, 1)),
        "item-item": C @ dong,
        "ALS ngầm, k=4": als(C, 1 + 5 * C, 4, 5),
        "ALS ngầm, k=16": als(C, 1 + 5 * C, 16, 5)}
giam = 1 / np.log2(np.arange(2, 12))            # trọng số vị trí 1 tới 10
print("cách              Recall@10  NDCG@10  số quán được hiện")
for ten, D in diem.items():
    con_lai = np.where(C > 0, -np.inf, D)       # bỏ quán đã tới
    top = np.argsort(-con_lai, axis=1, kind="stable")[:, :10]
    rec, ndcg = [], []
    for khach, that in thich.items():
        g = np.array([q in that for q in top[khach]])
        rec.append(g.sum() / len(that))
        ndcg.append((g * giam).sum() / giam[: len(that)].sum())
    print(f"{ten:16s}  {np.mean(rec):9.3f}  {np.mean(ndcg):7.3f}  "
          f"{len(np.unique(top)):6d}/{m}")
```

```output
cách              Recall@10  NDCG@10  số quán được hiện
sao trung bình        0.140    0.081      25/120
ALS đoán sao          0.253    0.152      55/120
phổ biến              0.307    0.196      31/120
item-item             0.356    0.230      43/120
ALS ngầm, k=4         0.391    0.251      74/120
ALS ngầm, k=16        0.303    0.192     104/120
```

Bảng này có ba bài học lớn:

- Mô hình **đoán sao** tốt nhất ở phần trước lại thua cả danh sách phổ biến. Đoán đúng "nếu tới thì bạn cho mấy sao" khác với đoán "bạn sẽ tới quán nào".
- **Phổ biến** là mốc rất khó thắng. Mọi báo cáo về hệ gợi ý phải có nó.
- ALS ngầm vừa trúng nhất vừa cho nhiều quán được thấy mặt hơn hẳn. Nhưng tăng $k$ lên 16 là hỏng, vì mỗi khách chỉ có chừng 14 lượt để học.

### Chấm từng món có thể học ngược

Khách khá giả hay vào quán đắt và cũng chấm điểm dễ tính. Nhưng đứng giữa hai quán, khách nào cũng thích quán rẻ hơn, gần hơn. Hai mô hình cùng chỉ có hai trọng số, học trên cùng dữ liệu:

```python title="Từng món và từng cặp trên cùng dữ liệu"
import numpy as np

rng = np.random.default_rng(5)
KHACH, QUAN = 400, 20

# Cột 0: giá, cột 1: khoảng cách. Khách khá giả xem toàn quán đắt
kha_gia = rng.normal(0, 1, (KHACH, 1))
X = np.stack([kha_gia + 0.5 * rng.normal(size=(KHACH, QUAN)),
              rng.normal(size=(KHACH, QUAN))], axis=2)     # (400, 20, 2)
y = (3 + 3 * kha_gia - X[:, :, 0] - 0.5 * X[:, :, 1]
     + 0.5 * rng.normal(size=(KHACH, QUAN)))
sao = np.clip(np.round(y), 1, 5)                           # (400, 20)
hoc, thi = slice(0, 300), slice(300, None)


def ndcg(diem: np.ndarray, sao: np.ndarray, k: int = 5) -> float:
    loi = 2.0**sao - 1
    giam = 1 / np.log2(np.arange(2, k + 2))
    thu_tu = np.argsort(-diem, axis=1, kind="stable")[:, :k]
    duoc = (np.take_along_axis(loi, thu_tu, axis=1) * giam).sum(axis=1)
    tot_nhat = (-np.sort(-loi, axis=1)[:, :k] * giam).sum(axis=1)
    return float(np.mean(duoc / tot_nhat))


# Từng món: hồi quy số sao
A = np.c_[X[hoc].reshape(-1, 2), np.ones(300 * QUAN)]
w_mon = np.linalg.lstsq(A, sao[hoc].ravel(), rcond=None)[0][:2]

# Từng cặp: RankNet, chỉ so hai quán của cùng một khách
hieu = X[hoc][:, :, None] - X[hoc][:, None]          # (300, 20, 20, 2)
hon = sao[hoc][:, :, None] > sao[hoc][:, None]       # (300, 20, 20)
w_cap = np.zeros(2)
for _ in range(200):
    p_sai = 1 / (1 + np.exp(hieu @ w_cap))           # khả năng xếp ngược
    day = (hieu * (p_sai * hon)[..., None]).sum(axis=(0, 1, 2))
    w_cap += 0.5 * day / hon.sum()

print("trọng số (giá, khoảng cách)")
print("  từng món:", w_mon.round(2), "  từng cặp:", w_cap.round(2))
may_rui = ndcg(rng.random((100, QUAN)), sao[thi])
print(f"NDCG@5: xếp bừa {may_rui:.2f}, "
      f"từng món {ndcg(X[thi] @ w_mon, sao[thi]):.2f}, "
      f"từng cặp {ndcg(X[thi] @ w_cap, sao[thi]):.2f}")
```

```output
trọng số (giá, khoảng cách)
  từng món: [ 0.91 -0.31]   từng cặp: [-3.11 -1.61]
NDCG@5: xếp bừa 0.60, từng món 0.56, từng cặp 0.92
```

Hồi quy số sao thấy quán đắt đi kèm nhiều sao, nên cho giá trọng số *dương*, và xếp hạng tệ hơn cả xếp bừa. So từng cặp thì mức dễ tính của khách tự triệt tiêu, vì hai món cùng một người chấm. Đây lại là [nghịch lý Simpson](/lesson/ab-test-va-nhan-qua): xu hướng chung và xu hướng trong từng nhóm chạy ngược nhau.

## Bẫy thường gặp trong production

### Vòng lặp tự khen mình

Quán được gợi ý thì có người bấm. Có người bấm thì càng được gợi ý. Sau vài tháng, mô hình chỉ còn học lại chính các quyết định của nó. Hãy dành 1–5% lượt hiện cho quán chọn ngẫu nhiên hoặc còn ít dữ liệu, và ghi lại vị trí hiện của mỗi món vì vị trí 1 luôn được bấm nhiều hơn.

### Điểm offline tăng mà doanh thu không đổi

Recall@10 chấm theo những gì khách *đã* làm khi dùng hệ thống cũ. Gợi ý một quán rất hợp mà khách chưa từng thấy thì bị tính là sai. Dùng điểm offline để loại ý tưởng tệ, còn quyết định cuối cùng phải dựa vào [A/B test](/lesson/ab-test-va-nhan-qua).

### Khách mới, quán mới

Người mới chưa có lịch sử thì cho họ danh sách phổ biến theo khu vực, hỏi ba câu về sở thích, rồi cập nhật ngay sau vài lần bấm đầu tiên. Quán mới thì dựa vào loại món, giá, vị trí.

### Mười quán phở liên tiếp

Mười món điểm cao nhất thường giống hệt nhau. Sau khi có điểm, cần một bước **xếp lại**: phạt món quá giống món đã chọn, giới hạn mỗi loại tối đa ba. Đừng quên bỏ những thứ vô lý: tủ lạnh vừa mua hôm qua, quán đã đóng cửa.

### Một triệu món thì không chấm hết được

Hệ thống lớn chia hai chặng. **Lấy ứng viên**: vector của khách và của món, tìm vài trăm món gần nhất bằng chỉ mục gần đúng, mất vài mili giây. **Xếp hạng**: một mô hình nặng hơn chấm vài trăm món đó với đủ đặc trưng về giờ, vị trí, giá. Mô hình **two-tower** ở chặng đầu là phân rã ma trận, nhưng mỗi vector do một mạng nơ-ron tính ra từ đặc trưng, nên dùng được cho cả món mới.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "rmse-vs-xep-hang",
    "prompt": "Mô hình A có RMSE đoán sao thấp hơn B. Mô hình B có NDCG@10 cao hơn A. Trang chủ hiện 10 món thì chọn cái nào để thử A/B trước?",
    "options": [
      { "text": "A, vì đoán sao đúng hơn thì xếp hạng cũng phải đúng hơn", "explanation": "Không hẳn. RMSE chỉ chấm các món khách đã chọn tới, còn danh sách phải chọn từ mọi món." },
      { "text": "B, vì NDCG@10 đo gần đúng với thứ người dùng nhìn thấy", "explanation": "Đúng. Hãy chọn thước đo giống cách sản phẩm được dùng.", "correct": true },
      { "text": "Lấy trung bình của hai mô hình rồi thử", "explanation": "Trộn hai thang điểm khác nhau mà chưa đo thì không có cơ sở." },
      { "text": "Chưa chọn được, vì cần Recall@100 mới quyết định", "explanation": "Trang chủ chỉ hiện 10 món nên Recall@100 còn xa thực tế hơn." }
    ]
  },
  {
    "id": "o-trong",
    "prompt": "Vì sao không điền 0 vào các ô trống rồi chạy SVD thường để đoán số sao?",
    "options": [
      { "text": "Vì SVD không chạy được trên ma trận lớn hơn 1.000 cột", "explanation": "SVD chạy được trên ma trận lớn hơn thế nhiều." },
      { "text": "Vì số sao phải là số nguyên từ 1 tới 5", "explanation": "Mô hình đoán số thực vẫn dùng tốt." },
      { "text": "Vì SVD cần mọi hàng có trung bình bằng 0", "explanation": "Trừ trung bình là việc dễ làm, không phải lý do chính." },
      { "text": "Vì \"chưa tới\" sẽ bị hiểu thành \"chê thậm tệ\", kéo mọi dự đoán về 0", "explanation": "Đúng. ALS chỉ tính sai số trên các ô đã biết.", "correct": true }
    ]
  },
  {
    "id": "pho-bien",
    "prompt": "Mô hình mới của bạn có Recall@10 là 0,28. Cấp trên khen. Bạn nên nói thêm điều gì?",
    "options": [
      { "text": "Danh sách phổ biến cho mọi người đã đạt bao nhiêu trên cùng tập thi", "explanation": "Đúng. Trong bài, chỉ xếp theo phổ biến đã đạt khoảng 0,3.", "correct": true },
      { "text": "Mô hình có bao nhiêu triệu tham số và học mất mấy giờ", "explanation": "Không giúp biết 0,28 là cao hay thấp." },
      { "text": "Recall@10 tối đa là 1 nên vẫn còn 72% để cải thiện", "explanation": "Đúng về số học nhưng không cho biết mô hình có hơn cách làm đơn giản hay không." },
      { "text": "RMSE của mô hình trên tập huấn luyện là bao nhiêu", "explanation": "Điểm trên tập huấn luyện không nói lên khả năng gợi ý." }
    ]
  },
  {
    "id": "chia-du-lieu",
    "prompt": "Vì sao giữ lại 3 lượt **cuối cùng** của mỗi khách để thi, thay vì 3 lượt ngẫu nhiên?",
    "options": [
      { "text": "Để mỗi khách có số lượt thi bằng nhau", "explanation": "Chọn ngẫu nhiên 3 lượt cũng bằng nhau." },
      { "text": "Để tập thi có nhiều lượt chấm 5 sao hơn", "explanation": "Lượt cuối không có lý do gì được chấm cao hơn." },
      { "text": "Để mô hình không được nhìn tương lai khi đoán quá khứ", "explanation": "Đúng. Lúc chạy thật, bạn luôn đoán lượt tiếp theo từ những lượt trước đó.", "correct": true },
      { "text": "Để ma trận bớt trống và ALS hội tụ nhanh hơn", "explanation": "Giữ lượt nào để thi cũng bớt đi chừng đó ô." }
    ]
  },
  {
    "id": "hoi-quy-sao-xep-nguoc",
    "prompt": "Mô hình đoán số sao có sai số rất thấp, nhưng danh sách gợi ý tệ hơn cả xếp bừa. Trong dữ liệu, khách hay vào quán đắt thì chấm dễ tính. Nguyên nhân hợp lý nhất là gì?",
    "options": [
      { "text": "Mô hình học chuyện khách này dễ tính hơn khách kia, thay vì quán nào hơn quán nào", "explanation": "Đúng. Nó gán công của khách dễ tính cho cột giá. So từng cặp trong cùng một khách thì mức dễ tính tự triệt tiêu.", "correct": true },
      { "text": "Sai số thấp nghĩa là mô hình đã học thuộc, nên chỉ cần thêm regularization", "explanation": "Phạt trọng số không sửa được dấu của trọng số giá. Mô hình đang học đúng thứ ta bảo nó học, chỉ là ta hỏi sai câu." },
      { "text": "NDCG chỉ dùng được khi số sao có hai mức, còn ở đây có tới năm mức", "explanation": "NDCG nhận mọi mức độ phù hợp, và phần tử số lấy đúng số sao đó để tính điểm." },
      { "text": "Danh sách quá ngắn nên may rủi quyết định gần hết kết quả", "explanation": "May rủi làm kết quả dao động quanh mức xếp bừa, không làm nó tệ hơn một cách đều đặn trên trăm khách." }
    ]
  }
]
```

### Bài tập

Chữa khởi động lạnh cho quán mới. Giả vờ 20 quán chưa có lượt nào: ẩn chúng khỏi lúc học ALS. Rồi dùng loại món và mức giá để đoán vector $\mathbf{q}_i$ của chúng bằng hồi quy ridge, học từ 100 quán còn lại. Đo xem trong 20 quán mới, cách này xếp đúng gu từng khách hơn cách xếp ngẫu nhiên bao nhiêu.

````solution title="Lời giải"
```python title="Đoán vector của quán mới từ đặc điểm"
import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge
from sklearn.metrics import roc_auc_score

log = pd.read_csv("data/danh-gia.csv")
quan = pd.read_csv("data/quan-an.csv")
n, m, k = log["khach"].max() + 1, len(quan), 4
C = np.zeros((n, m))
C[log["khach"], log["quan"]] = 1
X = pd.get_dummies(quan["loai"]).assign(gia=quan["muc_gia"]).to_numpy(float)
rng = np.random.default_rng(0)


def als(C: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    P = rng.normal(0, 0.1, (C.shape[0], k))
    Q = rng.normal(0, 0.1, (C.shape[1], k))
    for _ in range(8):
        for A, B, x in ((P, Q, C), (Q, P, C.T)):
            for a in range(len(A)):
                Bw = B * (1 + 5 * x[a])[:, None]
                A[a] = np.linalg.solve(Bw.T @ B + 5 * np.eye(k),
                                       Bw.T @ x[a])
    return P, Q


def auc(diem: np.ndarray, that: np.ndarray) -> float:
    co = np.flatnonzero(that.sum(axis=1))       # khách tới ít nhất 1 quán
    return np.mean([roc_auc_score(that[a], diem[a]) for a in co])


lanh, da_biet = [], []
P_du, Q_du = als(C)                             # nếu đã có đủ lịch sử
for _ in range(5):                              # 5 lần bốc 20 quán "mới"
    moi = np.isin(np.arange(m), rng.choice(m, 20, replace=False))
    P, Q_cu = als(C[:, ~moi])                   # chỉ học trên 100 quán cũ
    Q_moi = Ridge(1.0).fit(X[~moi], Q_cu).predict(X[moi])  # (20, k)
    lanh.append(auc(P @ Q_moi.T, C[:, moi]))
    da_biet.append(auc(P_du @ Q_du[moi].T, C[:, moi]))
print("AUC trung bình trong 20 quán mới")
print("  xếp ngẫu nhiên:            0.50")
print(f"  đoán từ loại món và giá:   {np.mean(lanh):.2f}")
print(f"  khi đã có đủ lịch sử:      {np.mean(da_biet):.2f}")
```

```output
AUC trung bình trong 20 quán mới
  xếp ngẫu nhiên:            0.50
  đoán từ loại món và giá:   0.63
  khi đã có đủ lịch sử:      0.85
```

AUC ở đây trả lời câu: "Lấy một quán khách sẽ tới và một quán khách không tới, mô hình xếp quán đầu cao hơn trong bao nhiêu phần trăm số lần?" Chỉ với loại món và giá, quán chưa có khách nào đã được giới thiệu tốt hơn ngẫu nhiên, dù còn xa mức khi đã có lịch sử. Muốn thu hẹp khoảng cách thì thêm đặc điểm (vị trí, giờ mở cửa, ảnh món), và cố ý cho quán mới vài trăm lượt hiện đầu tiên.
````

Luyện thêm có chấm tự động: [NDCG@K](/practice/ndcg), [gợi ý kiểu item-item](/practice/goi-y-item-item), [một vòng ALS](/practice/mot-vong-als), [xếp lại cho đa dạng](/practice/mmr-da-dang). Vậy là hết Module 2. Module 3 bắt đầu bằng [mạng nơ-ron và backpropagation](/lesson/mang-neural-va-backpropagation).
