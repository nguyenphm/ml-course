## Trực giác

Quán của bạn có 36.000 bình luận trên các ứng dụng đặt đồ ăn. Sếp hỏi hai câu: "Khách hay nói về chuyện gì? Khen hay chê?" Không ai đọc nổi chừng đó. Mà mô hình thì chỉ hiểu số.

Vậy biến chữ thành số kiểu gì? Cách cổ nhất, và tới giờ vẫn được dùng khắp nơi, là **đếm từ**. Câu có chữ *shipper*, *trễ*, *nguội* thì chắc nói về giao hàng. Câu có *giá*, *nghìn*, *đắt* thì chắc nói về tiền. Không cần hiểu ngữ pháp, chỉ cần đếm.

Có hai chỗ cần khéo hơn một chút:

- Từ nào cũng đếm như nhau thì *thì*, *mà*, *là* sẽ thắng hết, vì câu nào cũng có. Cần giảm trọng số của những từ xuất hiện khắp nơi. Đó là **TF-IDF**.
- Tiếng Việt viết rời từng tiếng, nên *nhân viên* bị xé thành *nhân* và *viên*. Người gõ vội thì viết *nhan vien* không dấu.

Bài này dùng 360 bình luận quán ăn do mình tự soạn để học, không lấy của ai. Mỗi bình luận có hai nhãn: nói về **khía cạnh** nào trong năm khía cạnh, và **khen** hay **chê**. Bạn sẽ thấy đếm từ làm rất tốt câu hỏi thứ nhất, và gần như bó tay ở câu thứ hai. Hiểu vì sao thì bạn sẽ biết khi nào cần tới mô hình ngôn ngữ lớn.

```video
{
  "title": "Bài 5.5 Lại mô tả cách tính trọng số TF-IDF theo cách khác, Vector Semantics and Embeddings CS124",
  "source": "Le Hoang Long Long",
  "youtubeId": "JvyDDbY2Z0U",
  "searchQuery": "Le Hoang Long Long Bài 5 5 Lại mô tả cách tính trọng số TF-IDF theo cách khác Vector Semantics and Embeddings CS124",
  "length": "5:10",
  "lang": "vi",
  "note": "TF-IDF tính tay từng bước bằng tiếng Việt."
}
```

## Nền tảng toán học

### Tách từ và túi từ

Bước đầu tiên là cắt câu thành các **token**. Đơn giản nhất là cắt theo khoảng trắng và dấu câu. Rồi dựng một cuốn từ điển gồm mọi token từng gặp, và mỗi câu thành một hàng đếm:

| | giao | nhanh | món | ngon | không |
|---|---|---|---|---|---|
| Giao nhanh, món ngon | 1 | 1 | 1 | 1 | 0 |
| Món không ngon | 0 | 0 | 1 | 1 | 1 |

Đây là **túi từ** (bag of words): đổ hết từ vào túi rồi lắc, mất luôn thứ tự. "Không ngon" và "ngon không" thành một. Muốn giữ lại chút thứ tự, đếm thêm các cặp từ liền nhau, gọi là **bigram**: *giao nhanh*, *nhân viên*, *không ngon*. Với tiếng Việt, bigram còn gom được từ ghép mà không cần bộ tách từ.

Tiếng Anh có thêm một việc mà tiếng Việt không có: *run*, *runs*, *running* là ba token khác nhau. **Stemming** cắt đuôi theo luật, nhanh nhưng đôi khi cắt cụt. **Lemmatization** tra từ điển để đưa về dạng gốc, chậm hơn mà sạch hơn. Tiếng Việt không chia đuôi, bù lại phải lo chỗ khác: *xe đạp* là một từ nhưng viết thành hai tiếng, và một chữ có thể gõ ra nhiều chuỗi ký tự như bạn sẽ thấy ở phần code.

### TF-IDF: từ hiếm mới đáng nghe

$$
\mathrm{idf}(t) = \log \frac{1 + n}{1 + \mathrm{df}(t)} + 1,
\qquad
u_{dt} = \mathrm{tf}(d, t)\,\mathrm{idf}(t),
\qquad
\mathbf{x}_d = \frac{\mathbf{u}_d}{\lVert \mathbf{u}_d \rVert_2}
\tag{1}
$$

- $n$: số văn bản. $\mathrm{df}(t)$: số văn bản có chứa từ $t$. $\mathrm{tf}(d, t)$: số lần $t$ xuất hiện trong văn bản $d$. Mỗi cái một con số.
- $\mathbf{u}_d, \mathbf{x}_d$: $(V)$, với $V$ là số từ trong từ điển. Xếp mọi văn bản thành ma trận $\mathbf{X}$: $(n \times V)$.

Từ có mặt ở mọi văn bản thì idf bằng 1, từ hiếm thì idf lớn. Chia cho độ dài để câu dài không tự động thắng câu ngắn. Đây là công thức của scikit-learn. Trong sách bạn có thể gặp bản không cộng 1, ý nghĩa giống nhau.

### So hai văn bản

Vì mọi hàng đã có độ dài 1, độ giống nhau chỉ còn là một [tích vô hướng](/lesson/vector-va-ma-tran):

$$
\cos(\mathbf{x}_a, \mathbf{x}_b) = \mathbf{x}_a^\top \mathbf{x}_b
\tag{2}
$$

- $\mathbf{x}_a, \mathbf{x}_b$: $(V)$. Kết quả là một con số từ 0 (không chung từ nào) tới 1.

Thế là có một công cụ tìm kiếm: biến câu hỏi thành vector theo cùng từ điển, nhân với $\mathbf{X}$, lấy vài hàng điểm cao nhất. Hệ thống tìm kiếm thật dùng BM25, một phiên bản cải tiến của ý này, bạn sẽ gặp ở [bài RAG](/lesson/rag-va-ai-agent).

### Gom chủ đề khi không có nhãn

Giả sử có $k$ chủ đề, mỗi chủ đề là một danh sách từ kèm trọng số, và mỗi văn bản là một hỗn hợp chủ đề. Viết ra thành ma trận:

$$
\mathbf{X} \approx \mathbf{W}\mathbf{H},
\qquad
\mathbf{W} \ge 0,\ \mathbf{H} \ge 0
\tag{3}
$$

- $\mathbf{X}$: $(n \times V)$. $\mathbf{W}$: $(n \times k)$, hàng $d$ cho biết văn bản $d$ nói về mỗi chủ đề bao nhiêu. $\mathbf{H}$: $(k \times V)$, hàng $j$ là các từ của chủ đề $j$.

Đây là **NMF** (non-negative matrix factorization). Bắt mọi số không âm thì chủ đề chỉ được *cộng* vào nhau, nên đọc hiểu được. Cách tìm là khởi tạo ngẫu nhiên rồi lặp hai bước, mỗi bước chỉ có nhân và chia nên không bao giờ ra số âm:

$$
\mathbf{H} \leftarrow \mathbf{H} \odot \frac{\mathbf{W}^\top \mathbf{X}}{\mathbf{W}^\top \mathbf{W} \mathbf{H}},
\qquad
\mathbf{W} \leftarrow \mathbf{W} \odot \frac{\mathbf{X} \mathbf{H}^\top}{\mathbf{W} \mathbf{H} \mathbf{H}^\top}
\tag{4}
$$

- $\odot$ và dấu chia ở đây là nhân, chia từng phần tử. Shape của $\mathbf{W}$ và $\mathbf{H}$ không đổi.

## Trực quan hóa và video

![Hai hình. Trái: bảng TF-IDF của năm bình luận, cùng một câu thì từ hiếm như wifi, chậm được điểm cao hơn từ gặp khắp nơi như quán, giao. Phải: độ chính xác theo số câu đã học, đoán khía cạnh tăng từ 46% lên hơn 70%, đoán khen chê chỉ nhích từ 51% lên khoảng 62%.](/images/van-ban-va-tf-idf.svg)

Hình phải là câu chuyện của cả bài. Có thêm dữ liệu, đoán khía cạnh bỏ xa mức đoán bừa. Còn đoán khen chê thì nhích rất chậm, tới cuối vẫn chỉ hơn tung đồng xu một chút.

**Tự thử:** trả lời trước khi chạy code.

1. Có 4 văn bản. Từ *ngon* có ở cả 4, từ *ốc* có ở 1. Tính idf của hai từ theo công thức (1).
2. Từ điển có 50.000 từ, mỗi bình luận dùng 15 từ khác nhau. Một triệu bình luận lưu thành ma trận đầy đủ số thực 8 byte thì tốn bao nhiêu? Nếu chỉ lưu các ô khác 0, mỗi ô 12 byte?
3. "Quán này ngon không?" và "Quán này không ngon" khác nhau ở chỗ nào khi dùng túi từ? Khi thêm bigram?

````solution title="Đáp án phần Tự thử"
1. *ngon*: $\log(5/5) + 1 = 1$. *ốc*: $\log(5/2) + 1 \approx 1{,}92$.
2. Đầy đủ: $10^6 \times 50.000 \times 8 = 4 \times 10^{11}$ byte, tức 400 GB. Chỉ lưu ô khác 0: $10^6 \times 15 \times 12 = 180$ MB. Vì vậy thư viện luôn dùng **ma trận thưa**.
3. Túi từ: giống hệt nhau. Bigram: câu đầu có *ngon không*, câu sau có *không ngon*, nên khác nhau.
````

```video
{
  "title": "[underthesea] Hướng dẫn sử dụng chức năng tách từ",
  "source": "Underthesea NLP",
  "youtubeId": "hzVHepxkRL8",
  "searchQuery": "Underthesea NLP underthesea Hướng dẫn sử dụng chức năng tách từ",
  "length": "3:30",
  "lang": "vi",
  "note": "Tách từ ghép tiếng Việt bằng thư viện Underthesea."
}
```

```video
{
  "title": "Term Frequency Inverse Document Frequency (TF-IDF) Explained",
  "source": "DataMListic",
  "youtubeId": "zLMEnNbdh4Q",
  "searchQuery": "DataMListic Term Frequency Inverse Document Frequency TF-IDF Explained",
  "length": "8:59",
  "lang": "en",
  "note": "TF-IDF giải thích bằng hình, kèm vì sao cần phần log."
}
```

```video
{
  "title": "Intuition behind Latent Dirichlet Allocation (LDA) for Topic Modeling",
  "source": "Bhavesh Bhatt",
  "youtubeId": "Cpt97BpI-t4",
  "searchQuery": "Bhavesh Bhatt Intuition behind Latent Dirichlet Allocation LDA for Topic Modeling",
  "length": "6:01",
  "lang": "en",
  "note": "LDA, một cách gom chủ đề khác rất nổi tiếng, cùng ý \"văn bản là hỗn hợp chủ đề\"."
}
```

## Code thực hành

### Trước hết: chữ giống nhau mà máy thấy khác nhau

```python title="Chuẩn hóa Unicode và tách token"
import re
import unicodedata

a = unicodedata.normalize("NFC", "Phở")         # chữ ở là một ký tự
b = unicodedata.normalize("NFD", "Phở")         # o, râu, dấu hỏi rời nhau
print(a, b, "| giống nhau?", a == b, "| độ dài", len(a), len(b))


def tach(s: str) -> list[str]:
    s = unicodedata.normalize("NFC", s).lower()
    return re.findall(r"\w+", s)                # chuỗi chữ cái và chữ số


def n_gram(tu: list[str], n: int) -> list[str]:
    return [" ".join(tu[i : i + n]) for i in range(len(tu) - n + 1)]


tu = tach("Nhân viên KHÔNG thân thiện, giao chậm!!!")
print(tu)
print(n_gram(tu, 2))
```

```output
Phở Phở | giống nhau? False | độ dài 3 5
['nhân', 'viên', 'không', 'thân', 'thiện', 'giao', 'chậm']
['nhân viên', 'viên không', 'không thân', 'thân thiện', 'thiện giao', 'giao chậm']
```

Hai chữ "Phở" nhìn y hệt nhau. File từ máy Mac hay từ một số ứng dụng điện thoại thường ở dạng rời. Quên chuẩn hóa thì từ điển có hai chữ "phở", và tìm chữ này không ra chữ kia.

### TF-IDF từ đầu

```python title="Công thức (1), so với scikit-learn"
import re

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer

van_ban = ["giao nhanh món ngon", "món không ngon", "món đắt giao chậm",
           "món ngon ngon ngon"]


def tf_idf(van_ban: list[str]) -> tuple[np.ndarray, list[str]]:
    tach = [re.findall(r"\w+", v.lower()) for v in van_ban]
    tu_dien = sorted({t for v in tach for t in v})
    vi_tri = {t: j for j, t in enumerate(tu_dien)}
    X = np.zeros((len(van_ban), len(tu_dien)))  # (n, V)
    for d, v in enumerate(tach):
        for t in v:
            X[d, vi_tri[t]] += 1                # tf
    df = (X > 0).sum(axis=0)                    # (V,)
    X *= np.log((1 + len(X)) / (1 + df)) + 1    # idf
    return X / np.linalg.norm(X, axis=1, keepdims=True), tu_dien


X, tu_dien = tf_idf(van_ban)
sk = TfidfVectorizer(token_pattern=r"\w+").fit_transform(van_ban)
print("khớp scikit-learn:", np.allclose(X, sk.toarray()))
print(" ".join(f"{t:>6s}" for t in tu_dien))
for hang in X:
    print(" ".join(f"{o:6.2f}" for o in hang))
print("câu 1 giống câu 2, 3, 4:", (X[0] @ X[1:].T).round(2))
```

```output
khớp scikit-learn: True
  chậm   giao  không    món   ngon  nhanh    đắt
  0.00   0.52   0.00   0.34   0.42   0.66   0.00
  0.00   0.00   0.77   0.40   0.49   0.00   0.00
  0.59   0.46   0.00   0.31   0.00   0.00   0.59
  0.00   0.00   0.00   0.26   0.96   0.00   0.00
câu 1 giống câu 2, 3, 4: [0.35 0.35 0.5 ]
```

### Một công cụ tìm kiếm trong 10 dòng

```python title="Tìm bình luận giống câu hỏi nhất, công thức (2)"
import unicodedata

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer

df = pd.read_csv("data/binh-luan-quan-an.csv")


def bo_dau(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return s.replace("đ", "d")                  # chữ đ phải xử lý riêng


for ten, xu_ly in (("giữ dấu", str.lower), ("bỏ dấu", bo_dau)):
    vec = TfidfVectorizer(token_pattern=r"\w+", ngram_range=(1, 2),
                          preprocessor=xu_ly)
    X = vec.fit_transform(df["noi_dung"])       # (360, V), ma trận thưa
    print(f"== {ten}, từ điển {X.shape[1]} mục, "
          f"{X.nnz / X.shape[0]:.0f} ô khác 0 mỗi câu")
    for hoi in ("quán yên tĩnh để làm việc", "thái độ nhân viên"):
        diem = (X @ vec.transform([hoi]).T).toarray().ravel()
        print("tìm:", hoi)
        for i in diem.argsort()[::-1][:3]:
            print(f"   {diem[i]:.2f}  {df['noi_dung'][i]}")
```

```output
== giữ dấu, từ điển 3509 mục, 17 ô khác 0 mỗi câu
tìm: quán yên tĩnh để làm việc
   0.56  Không gian yên tĩnh, hợp ngồi làm việc
   0.36  Gọi là quán yên tĩnh mà ầm ầm tiếng xe
   0.08  Ly chén sáng bóng, nhìn là yên tâm
tìm: thái độ nhân viên
   0.36  Thái độ rất chuyên nghiệp, không chèo kéo
   0.32  Shipper gọi giục như đòi nợ, thái độ khó chịu
   0.20  Nhân viên tư vấn món rất nhiệt tình
== bỏ dấu, từ điển 3028 mục, 17 ô khác 0 mỗi câu
tìm: quán yên tĩnh để làm việc
   0.55  Không gian yên tĩnh, hợp ngồi làm việc
   0.34  Gọi là quán yên tĩnh mà ầm ầm tiếng xe
   0.12  phuc vu tot, nhan vien de thuong lam
tìm: thái độ nhân viên
   0.30  Thái độ rất chuyên nghiệp, không chèo kéo
   0.28  Shipper gọi giục như đòi nợ, thái độ khó chịu
   0.28  thai do phuc vu qua te, khong bao gio den nua
```

Khi bỏ dấu, câu gõ vội "thai do phuc vu qua te" cũng được tìm thấy. Đổi lại, *bàn*, *bán*, *bạn* gộp làm một. Nhiều hệ thống lưu cả hai dạng.

### Phân loại: nói về chuyện gì, khen hay chê?

```python title="TF-IDF cộng hồi quy logistic"
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_predict
from sklearn.pipeline import make_pipeline

df = pd.read_csv("data/binh-luan-quan-an.csv")


def tao(**tuy_chon) -> object:
    # Vectorizer nằm TRONG pipeline nên mỗi fold tự học từ điển riêng
    return make_pipeline(TfidfVectorizer(**tuy_chon),
                         LogisticRegression(C=10, max_iter=2000))


tu = {"token_pattern": r"\w+"}
kieu = {"từ đơn": tu, "từ đơn + bigram": {**tu, "ngram_range": (1, 2)},
        "cụm 2-5 ký tự": {"analyzer": "char_wb", "ngram_range": (2, 5)}}
print("accuracy (5-fold)   khía cạnh  khen/chê")
for ten, tuy_chon in kieu.items():
    diem = [np.mean(cross_val_predict(tao(**tuy_chon), df["noi_dung"],
                                      df[cot], cv=5) == df[cot])
            for cot in ("khia_canh", "khen")]
    print(f"{ten:18s}  {diem[0]:9.1%}  {diem[1]:8.1%}")
print(f"{'đoán bừa':18s}  {1 / 5:9.1%}  {1 / 2:8.1%}")

mo_hinh = tao(**tu).fit(df["noi_dung"], df["khia_canh"])
ten_tu = mo_hinh[0].get_feature_names_out()
print()
for lop, w in zip(mo_hinh[1].classes_, mo_hinh[1].coef_):
    print(f"{lop:10s}:", ", ".join(ten_tu[np.argsort(-w)[:7]]))
```

```output
accuracy (5-fold)   khía cạnh  khen/chê
từ đơn                  73.9%     59.2%
từ đơn + bigram         75.6%     58.3%
cụm 2-5 ký tự           77.2%     56.9%
đoán bừa                20.0%     50.0%

giao hàng : giao, shipper, đồ, túi, hộp, đơn, đặt
giá cả    : giá, nghìn, rẻ, mua, tiền, phí, cộng
không gian: ngồi, xe, mùi, trí, đèn, bàn, bẩn
món ăn    : chua, mì, ngọt, ngon, thịt, bánh, nấu
phục vụ   : khách, viên, nhân, món, bàn, vào, xin
```

Đoán khía cạnh rất ổn, và danh sách từ quan trọng đọc là hiểu ngay. Còn khen chê thì chỉ hơn tung đồng xu chừng 10 điểm. Vì sao?

- **Khía cạnh** được báo hiệu bằng một nhóm từ nhỏ lặp đi lặp lại: *giao, shipper, đơn*.
- **Khen chê** thì mỗi người nói một kiểu: *húp cạn tô*, *hết sảy*, *cứng như đá*, *nhai mỏi cả hàm*. Mỗi cách nói chỉ gặp một lần trong 360 câu. Với túi từ, từ chưa gặp là số 0 tròn trĩnh.
- *Không* vừa có trong "không chê vào đâu được" vừa có trong "không bao giờ quay lại".

Con người hiểu ngay vì đã đọc tiếng Việt cả đời. Bài [BERT và Hugging Face](/lesson/bert-va-hugging-face) làm đúng điều đó: mượn một mô hình đã đọc hàng tỉ chữ, rồi thử lại trên chính 360 câu này.

### Gom chủ đề không cần nhãn

```python title="NMF từ đầu, công thức (3) và (4)"
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer

df = pd.read_csv("data/binh-luan-quan-an.csv")
tu_dem = """và là thì mà cho của có không ở như cũng được nào mình rồi vẫn
đến với lại ra tới lên các một những này đó khi vào hết thấy quá rất ngay
chẳng còn nên hơn cả luôn chưa mới bị món quán ăn đồ người sẽ
từng""".split()
vec = TfidfVectorizer(token_pattern=r"\w+", min_df=3, stop_words=tu_dem)
X = vec.fit_transform(df["noi_dung"]).toarray()  # (360, V) còn nhỏ nên được


def nmf(X: np.ndarray, k: int, vong: int = 300) -> tuple:
    rng = np.random.default_rng(0)
    W, H = rng.random((len(X), k)), rng.random((k, X.shape[1]))
    for _ in range(vong):
        H *= (W.T @ X) / (W.T @ W @ H + 1e-9)   # công thức (4)
        W *= (X @ H.T) / (W @ H @ H.T + 1e-9)
    return W, H


W, H = nmf(X, 5)
ten = vec.get_feature_names_out()
chinh = W.argmax(axis=1)                        # chủ đề chính của mỗi câu
for j in range(5):
    trong = df["khia_canh"][chinh == j].value_counts()
    print(f"chủ đề {j}: {', '.join(ten[np.argsort(-H[j])[:6]])}")
    print(f"   {trong.sum()} câu, nhiều nhất là '{trong.index[0]}' "
          f"({trong.iloc[0] / trong.sum():.0%})")
```

```output
chủ đề 0: tiền, trả, đơn, tính, phí, thêm
   59 câu, nhiều nhất là 'giá cả' (46%)
chủ đề 1: giao, phút, gọi, bàn, nhanh, xe
   120 câu, nhiều nhất là 'không gian' (36%)
chủ đề 2: nhân, viên, khách, lần, thích, đổi
   41 câu, nhiều nhất là 'phục vụ' (63%)
chủ đề 3: giá, hai, nhà, suất, sinh, giảm
   40 câu, nhiều nhất là 'giá cả' (60%)
chủ đề 4: nước, bánh, nghìn, để, trà, uống
   100 câu, nhiều nhất là 'món ăn' (53%)
```

Vài chủ đề hiện ra rõ, vài chủ đề lẫn lộn. Câu ngắn chừng mười từ thì gom chủ đề luôn khó. Với bài báo hay thư khiếu nại dài, cách này tốt hơn hẳn.

## Bẫy thường gặp trong production

### Bỏ từ đệm và bỏ luôn chữ "không"

Nhiều danh sách từ đệm (stop words) tải trên mạng có cả *không*, *chưa*, *chẳng*. Bỏ chúng đi thì "không ngon" thành "ngon". Với bài toán cảm xúc, hãy giữ lại, hoặc nối luôn thành một token *không_ngon*. TF-IDF đã tự giảm trọng số từ phổ biến, nên thường không cần danh sách từ đệm.

### Học từ điển trên toàn bộ dữ liệu

`fit_transform` trên mọi văn bản rồi mới chia train/test là [rò rỉ](/lesson/dac-trung-va-du-lieu-bang): mô hình biết trước những từ chỉ có trong tập test. Đặt vectorizer trong pipeline như ở trên thì mỗi fold tự học từ điển riêng.

### Gọi `.toarray()` trên dữ liệu thật

Một triệu văn bản, từ điển nửa triệu mục, đổi sang ma trận đầy đủ là 4 TB. Giữ ma trận thưa từ đầu tới cuối: hồi quy logistic, SVM tuyến tính và Naive Bayes của scikit-learn đều nhận trực tiếp.

### Cùng một câu nằm ở cả hai bên

Bình luận mẫu, tin rác, tin sao chép lặp lại hàng trăm lần. Nếu bản sao nằm ở cả train lẫn test, điểm số đẹp giả tạo. Hãy bỏ trùng trước khi chia, kể cả gần trùng: so cosine, trên 0,95 thì coi là một.

### Thông tin riêng tư nằm trong chữ

Bình luận và tin nhắn hay chứa số điện thoại, địa chỉ, tên người. Hãy che chúng trước khi lưu và trước khi huấn luyện. Từ điển của TF-IDF có thể vô tình chứa nguyên một số điện thoại.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "nfc",
    "prompt": "Bạn lọc các bình luận có chữ \"phở\" thì ra 0 dòng, dù mở file thấy hàng chục dòng có chữ đó. Nguyên nhân dễ gặp nhất?",
    "options": [
      { "text": "File bị hỏng, cần xuất lại từ hệ thống nguồn", "explanation": "Mở lên vẫn đọc được bình thường thì file không hỏng." },
      { "text": "File lưu dấu ở dạng rời (NFD) còn chữ bạn gõ ở dạng liền (NFC)", "explanation": "Đúng. Gọi `unicodedata.normalize(\"NFC\", ...)` cho cả hai phía trước khi so.", "correct": true },
      { "text": "Python không so sánh được chuỗi có dấu tiếng Việt", "explanation": "Python so sánh được, miễn là hai chuỗi cùng một dạng." },
      { "text": "Chữ \"phở\" quá phổ biến nên bị TF-IDF bỏ đi", "explanation": "TF-IDF không tham gia vào việc lọc chuỗi, và nó chỉ giảm trọng số chứ không bỏ." }
    ]
  },
  {
    "id": "khen-che",
    "prompt": "Cùng 360 câu, TF-IDF đoán khía cạnh đúng 75% mà đoán khen chê chỉ khoảng 60%. Giải thích nào hợp lý nhất?",
    "options": [
      { "text": "Khen chê chỉ có hai lớp nên khó hơn bài toán năm lớp", "explanation": "Ít lớp hơn thì đoán bừa đã đúng 50%, thường là dễ hơn." },
      { "text": "Hồi quy logistic chỉ hợp với bài toán có nhiều hơn hai lớp", "explanation": "Nó làm tốt cả hai loại bài toán." },
      { "text": "Dữ liệu khen chê bị lệch lớp nặng", "explanation": "Hai lớp bằng nhau, mỗi lớp 180 câu." },
      { "text": "Mỗi người khen chê một kiểu, đa số cách nói chỉ gặp một lần", "explanation": "Đúng. Túi từ không biết \"hết sảy\" và \"tuyệt vời\" gần nghĩa nhau, nên không học được từ ví dụ này sang ví dụ kia.", "correct": true }
    ]
  },
  {
    "id": "stop-words",
    "prompt": "Sau khi bỏ từ đệm, mô hình cảm xúc xếp \"món này không ngon chút nào\" vào nhóm khen. Nên làm gì?",
    "options": [
      { "text": "Bỏ các từ phủ định khỏi danh sách từ đệm, thêm bigram", "explanation": "Đúng. Chữ \"không\" đã bị xóa, câu chỉ còn \"món ngon\".", "correct": true },
      { "text": "Thêm chữ \"ngon\" vào danh sách từ đệm", "explanation": "Làm vậy mất luôn từ khen quan trọng nhất." },
      { "text": "Tăng `max_iter` để hồi quy logistic hội tụ kỹ hơn nữa", "explanation": "Thông tin đã mất từ trước khi vào mô hình, chạy lâu hơn không lấy lại được." },
      { "text": "Chia thêm dữ liệu cho tập test", "explanation": "Tập test không ảnh hưởng tới điều mô hình học được." }
    ]
  },
  {
    "id": "bo-nho",
    "prompt": "Chương trình báo hết bộ nhớ ở dòng `X.toarray()` với 800.000 văn bản. Cách sửa đúng?",
    "options": [
      { "text": "Đổi số thực 8 byte sang 4 byte để giảm một nửa", "explanation": "Vài TB giảm một nửa vẫn là vài TB." },
      { "text": "Chia văn bản thành từng phần, mỗi phần một mô hình riêng", "explanation": "Mỗi mô hình chỉ thấy một phần từ điển, và vẫn phí bộ nhớ như cũ." },
      { "text": "Bỏ dòng đó, đưa thẳng ma trận thưa vào mô hình tuyến tính", "explanation": "Đúng. Hơn 99,9% số ô bằng 0, ma trận thưa chỉ lưu phần còn lại.", "correct": true },
      { "text": "Chỉ giữ 100 từ phổ biến nhất trong từ điển", "explanation": "100 từ phổ biến nhất đa phần là từ đệm, mất hết thông tin." }
    ]
  }
]
```

### Bài tập

Có nên thuê người gán thêm nhãn không? Vẽ **đường học** bằng số: huấn luyện với 60, 120 và 288 câu, chấm trên 72 câu khác, lặp 10 lần cho đỡ may rủi, cho cả hai bài toán. Từ kết quả, bạn khuyên gì cho từng bài toán?

````solution title="Lời giải"
```python title="Đường học cho hai bài toán trên cùng dữ liệu"
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline

df = pd.read_csv("data/binh-luan-quan-an.csv")
print("số câu học  khía cạnh  khen/chê")
for n in (60, 120, 288):
    diem = {"khia_canh": [], "khen": []}
    for seed in range(10):
        for cot in diem:
            hoc, thi = train_test_split(df, train_size=n, test_size=72,
                                        stratify=df[cot], random_state=seed)
            mo_hinh = make_pipeline(TfidfVectorizer(token_pattern=r"\w+"),
                                    LogisticRegression(C=10, max_iter=2000))
            mo_hinh.fit(hoc["noi_dung"], hoc[cot])
            diem[cot].append(mo_hinh.score(thi["noi_dung"], thi[cot]))
    print(f"{n:10d}  {np.mean(diem['khia_canh']):9.1%}  "
          f"{np.mean(diem['khen']):8.1%}")
```

```output
số câu học  khía cạnh  khen/chê
        60      52.4%     54.0%
       120      62.5%     59.3%
       288      71.9%     62.5%
```

Từ 120 lên 288 câu, khía cạnh tăng thêm hơn 9 điểm, nên gán thêm nhãn vẫn có lãi. Nhưng ở hình phía trên, đà tăng đã chậm lại từ khoảng 180 câu, vậy hãy gán từng đợt nhỏ rồi đo lại. Khen chê thì gán hơn gấp đôi mà chỉ thêm khoảng 3 điểm. Ở đó nên đổi cách biểu diễn chữ trước, rồi hãy tính chuyện thêm nhãn.
````

Luyện thêm có chấm tự động: [chuẩn hóa văn bản](/practice/chuan-hoa-van-ban), [tạo n-gram](/practice/tao-n-gram), [công cụ tìm kiếm nhỏ](/practice/tim-kiem-cosine), [TF-IDF](/practice/tf-idf). Tiếp theo: dữ liệu có thứ tự thời gian, trong bài [chuỗi thời gian](/lesson/chuoi-thoi-gian).
