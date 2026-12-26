## Trực giác

Một phòng khám đưa bạn 50.000 ảnh X-quang và nhờ làm mô hình gợi ý ảnh nào cần xem gấp. Ảnh thì có sẵn, nhưng nhãn thì không. Bác sĩ đọc kỹ một ảnh mất 3 phút, và mỗi tuần chỉ dành cho bạn được 2 tiếng. Tức là **40 nhãn một tuần**.

Đây là hoàn cảnh thường gặp nhất ngoài đời: dữ liệu rất nhiều, nhãn rất ít và rất đắt. Bạn có thể chờ hơn hai mươi năm cho đủ nhãn, hoặc dùng những cách dưới đây:

| Cách | Ý chính | Hợp khi nào |
|---|---|---|
| **Mượn mô hình có sẵn** | dùng mô hình đã học từ dữ liệu khổng lồ của người khác | gần như luôn nên thử đầu tiên, với ảnh, chữ, âm thanh |
| **Active learning** | mô hình tự chọn ảnh nào đáng hỏi bác sĩ nhất | có người gán nhãn nhưng ít thời gian |
| **Semi-supervised** | học cả từ 49.960 ảnh chưa có nhãn | dữ liệu chưa nhãn rất nhiều và cùng nguồn |
| **Weak supervision** | viết vài luật thô thay cho gán từng cái | chuyên gia nói được "thường thì cứ thấy X là Y" |
| **Dọn nhãn sai** | tìm và sửa nhãn đã có | nhãn do nhiều người làm, hoặc làm vội |

Cách đầu tiên có bài riêng: [transfer learning cho ảnh](/lesson/mang-tich-chap-cnn) và [fine-tuning cho chữ](/lesson/llm-va-fine-tuning). Bài này nói về bốn cách còn lại. Chúng cộng dồn được với nhau và với cách đầu.

```video
{
  "title": "What is Semi-Supervised Learning?",
  "source": "IBM Technology",
  "youtubeId": "C3Lr6Waw66g",
  "searchQuery": "IBM Technology What is Semi-Supervised Learning",
  "length": "10:14",
  "lang": "en",
  "note": "Toàn cảnh học bán giám sát: nhãn giả, lan truyền nhãn, và khi nào chúng có ích."
}
```

## Nền tảng toán học

### Active learning: hỏi đúng câu cần hỏi

Nếu chỉ được hỏi thầy 40 câu, bạn sẽ không hỏi những câu mình đã biết chắc. Mô hình cũng vậy. Cho nó học trên vài nhãn đầu tiên, rồi xem nó **phân vân** nhất ở đâu. Một thước đo đơn giản là khoảng cách giữa hai lớp dẫn đầu:

$$
\mathrm{margin}(\mathbf{x}) = p_{(1)}(\mathbf{x}) - p_{(2)}(\mathbf{x})
\tag{1}
$$

- $\mathbf{x}$: $(d)$, một mẫu chưa có nhãn. $p_{(1)}, p_{(2)}$: xác suất lớn nhất và lớn nhì mà mô hình đưa ra, mỗi cái một con số.

Margin gần 0 nghĩa là "một trong hai cái này, nhưng không biết cái nào". Một nhãn ở đó giải quyết đúng chỗ mô hình đang yếu. Vòng lặp là: học, chọn vài chục mẫu có margin nhỏ nhất, xin nhãn, học lại.

### Lan truyền nhãn: gần mực thì đen

Coi mỗi mẫu là một người, nối mỗi người với vài hàng xóm giống mình nhất. Vài người biết tên lớp mình. Mỗi vòng, ai cũng lấy trung bình ý kiến của hàng xóm. Riêng người đã biết thì giữ nguyên ý mình. Sau vài chục vòng, tin tức lan khắp nơi:

$$
\mathbf{F} \leftarrow \mathbf{P}\,\mathbf{F},
\qquad
P_{ij} = \frac{W_{ij}}{\sum_{l} W_{il}}
\tag{2}
$$

- $\mathbf{W}$: $(n \times n)$, $W_{ij} = 1$ nếu $i$ và $j$ là hàng xóm, ngược lại bằng 0. $\mathbf{P}$: $(n \times n)$, mỗi hàng cộng lại bằng 1.
- $\mathbf{F}$: $(n \times C)$, hàng $i$ là ý kiến của mẫu $i$ về $C$ lớp. Sau mỗi vòng, hàng của các mẫu đã có nhãn được đặt lại về nhãn thật.

Cách này sống nhờ một giả định: **các mẫu gần nhau thì cùng lớp**. Nếu thước đo khoảng cách của bạn không đúng như vậy, nó sẽ lan cái sai đi khắp nơi cũng nhanh như thế.

### Tự học: nhãn giả

**Self-training** còn đơn giản hơn. Học trên vài nhãn thật, đoán phần còn lại, câu nào chắc hơn 90% thì coi như nhãn thật, rồi học lại. Nghe như có thêm dữ liệu miễn phí. Ở phần code bạn sẽ thấy cái giá của nó.

### Weak supervision: nhiều luật thô bỏ phiếu

Chuyên gia thường không rảnh gán 10.000 tin nhắn, nhưng nói được ngay: "có chữ *trúng thưởng* thì gần như là lừa đảo". Mỗi luật là một người bỏ phiếu $v_j$: $+1$, $-1$, hoặc $0$ khi không có ý kiến. Có luật rất chuẩn, có luật chỉ hơn tung đồng xu một chút, nên không thể đếm phiếu ngang nhau. Nếu luật $j$ đúng với xác suất $a_j$ và các luật sai độc lập với nhau, cách gộp tốt nhất là

$$
\hat{y} = \operatorname{sign}\left(\sum_{j=1}^{m} w_j v_j\right),
\qquad
w_j = \log \frac{a_j}{1 - a_j}
\tag{3}
$$

- $m$: số luật. $v_j, w_j, a_j, \hat{y}$: mỗi cái một con số.

Công thức này chính là [Naive Bayes](/lesson/knn-naive-bayes-svm). Luật đúng 50% có trọng số 0, tức là không được tính. Luật đúng 20% có trọng số âm: người hay nói sai vẫn có ích, cứ làm ngược lại.

### Mượn sức từ việc khác

Các cách ở trên đều xoay quanh *một* việc. Nhiều khi bạn có dữ liệu của những việc họ hàng, và mỗi cách mượn sức có một cái tên:

| Cách học | Ý tưởng | Ví dụ |
|---|---|---|
| [Học chuyển giao](/lesson/mang-tich-chap-cnn) (transfer learning) | học việc lớn trước, chỉnh lại cho việc nhỏ | mô hình ImageNet đem phân loại lá sâu bệnh |
| Học đa nhiệm (multi-task) | một thân chung, nhiều đầu ra, dạy cùng lúc | vừa đoán chủ đề vừa đoán cảm xúc của nhận xét |
| Thích nghi miền (domain adaptation) | dữ liệu có nhãn ở nơi này, dùng ở nơi khác | học từ ảnh chụp ban ngày, chạy camera ban đêm |
| Học theo lộ trình (curriculum) | cho học mẫu dễ trước, mẫu khó sau | nhận giọng nói trong phòng yên rồi mới tới ngoài chợ |
| Học liên tục (continual learning) | thêm việc mới mà không quên việc cũ | thêm loại sản phẩm mỗi tháng |
| Học cách học (meta-learning) | luyện trên rất nhiều việc nhỏ để gặp việc mới thì học thật nhanh | nhận mặt chữ mới chỉ từ 5 mẫu |

Học liên tục có cái bẫy tên là **quên thảm khốc** (catastrophic forgetting): dạy tiếp trên dữ liệu mới mà không trộn dữ liệu cũ thì điểm trên việc cũ rơi rất nhanh. Cách chữa rẻ tiền mà thường đủ dùng là giữ lại một ít mẫu cũ rồi trộn vào mỗi mẻ.

### Hai người gán nhãn có hiểu giống nhau không?

Trước khi trách mô hình, hãy cho hai người gán cùng 100 mẫu. Đừng chỉ đếm số lần giống nhau, vì nếu 90% là "bình thường" thì gật bừa cũng giống nhau rất nhiều. **Cohen's kappa** trừ đi phần giống nhau do may rủi:

$$
\kappa = \frac{p_o - p_e}{1 - p_e},
\qquad
p_e = \sum_{c} P_1(c)\, P_2(c)
\tag{4}
$$

- $p_o$: tỉ lệ hai người gán giống nhau. $p_e$: tỉ lệ giống nhau nếu cả hai gán bừa theo đúng thói quen của mình. $P_1(c), P_2(c)$: tỉ lệ người 1 và người 2 dùng nhãn $c$. Mỗi cái một con số.

$\kappa = 1$ là giống hệt, $\kappa = 0$ là không hơn gì gán bừa. Dưới khoảng 0,6 thì nên sửa bản hướng dẫn gán nhãn trước khi gán tiếp.

## Trực quan hóa và video

![Ba hình. Trái: active learning bằng margin đạt cùng độ chính xác với ít nhãn hơn hẳn so với chọn ngẫu nhiên. Giữa: hai vầng trăng chỉ có hai nhãn, lan truyền nhãn tô đúng cả hai. Phải: tự học làm mô hình tệ đi khi chỉ có 30 nhãn, lan truyền nhãn thì tốt lên.](/images/hoc-khi-it-nhan.svg)

**Tự thử:** trả lời trước khi chạy code.

1. Mô hình cho ba ảnh các xác suất: A (0,50; 0,45; 0,05), B (0,40; 0,30; 0,30), C (0,90; 0,05; 0,05). Theo margin nên hỏi ảnh nào trước?
2. Ba luật đúng 90%, 60%, 60%. Luật giỏi nhất nói $-1$, hai luật kia nói $+1$. Kết quả theo công thức (3)?
3. Hai bác sĩ xem 100 ảnh, giống nhau ở 90 ảnh. Cả hai đều ghi "bình thường" cho 90% số ảnh. Tính $\kappa$.

````solution title="Đáp án phần Tự thử"
1. Margin lần lượt là 0,05, 0,10 và 0,85. Hỏi ảnh A. Nếu xếp theo "xác suất lớn nhất thấp nhất" thì lại chọn B. Mỗi thước đo có một ý khác nhau về phân vân.
2. Trọng số là $\log 9 \approx 2{,}20$ và $\log 1{,}5 \approx 0{,}41$. Tổng $= -2{,}20 + 0{,}41 + 0{,}41 < 0$, kết quả là $-1$. Một người rất giỏi thắng hai người tàm tạm.
3. $p_e = 0{,}9 \times 0{,}9 + 0{,}1 \times 0{,}1 = 0{,}82$. Vậy $\kappa = (0{,}90 - 0{,}82) / 0{,}18 \approx 0{,}44$. "Giống nhau 90%" nghe rất cao, nhưng thật ra họ chưa hiểu giống nhau.
````

```video
{
  "title": "Khoá học Active Learning - Bài 1 - Tổng quan về Active Learning",
  "source": "Sun* AI Research",
  "youtubeId": "Xz_Tl2cYJls",
  "searchQuery": "Sun AI Research Khoá học Active Learning - Bài 1 - Tổng quan về Active Learning",
  "length": "27:26",
  "lang": "vi",
  "note": "Active learning từ đầu bằng tiếng Việt: vòng lặp hỏi nhãn và các cách chọn mẫu."
}
```

```video
{
  "title": "Active (Machine) Learning - Computerphile",
  "source": "Computerphile",
  "youtubeId": "ANIw1Mz1SRI",
  "searchQuery": "Computerphile Active Machine Learning - Computerphile",
  "length": "6:11",
  "lang": "en",
  "note": "Vì sao chọn đúng dữ liệu để gán nhãn lại quan trọng hơn gán thật nhiều."
}
```

```video
{
  "title": "Mô tả và hướng dẫn công việc Gán nhãn dữ liệu",
  "source": "OTM",
  "youtubeId": "_1SogakWbH8",
  "searchQuery": "OTM Mô tả và hướng dẫn công việc Gán nhãn dữ liệu",
  "length": "13:24",
  "lang": "vi",
  "note": "Công việc gán nhãn ngoài đời trông thế nào, để hiểu vì sao nhãn đắt và hay sai."
}
```

```video
{
  "title": "Semi-supervised Learning explained",
  "source": "deeplizard",
  "youtubeId": "b-yhKUINb7o",
  "searchQuery": "deeplizard Semi-supervised Learning explained",
  "length": "3:46",
  "lang": "en",
  "note": "Nhãn giả giải thích trong chưa tới 4 phút."
}
```

## Code thực hành

### Hỏi ngẫu nhiên hay hỏi chỗ phân vân?

```python title="Active learning trên ảnh chữ số viết tay"
import numpy as np
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score, train_test_split

X, y = load_digits(return_X_y=True)
X = X / 16                                      # (1797, 64)


def chay(cach: str, seed: int) -> tuple[list[float], float]:
    A, T, a, t = train_test_split(X, y, test_size=600, random_state=seed)
    rng = np.random.default_rng(seed)
    co = rng.choice(len(A), 20, replace=False)  # 20 nhãn đầu tiên
    diem = []
    for _ in range(9):
        mo_hinh = LogisticRegression(C=5, max_iter=1000).fit(A[co], a[co])
        diem.append(mo_hinh.score(T, t))        # chấm trên tập test thật
        con = np.setdiff1d(np.arange(len(A)), co)
        if cach == "margin":
            p = np.sort(mo_hinh.predict_proba(A[con]), axis=1)
            margin = p[:, -1] - p[:, -2]        # công thức (1)
            them = con[np.argsort(margin)[:20]]
        else:
            them = rng.choice(con, 20, replace=False)
        co = np.append(co, them)                # xin thêm 20 nhãn
    mo_hinh = LogisticRegression(C=5, max_iter=1000)
    tu_cham = cross_val_score(mo_hinh, A[co], a[co], cv=3).mean()
    return diem, tu_cham


print("số nhãn     ", *(f"{20 * k:6d}" for k in range(1, 10)))
for cach in ("ngẫu nhiên", "margin"):
    ket_qua = [chay(cach, seed) for seed in range(5)]
    diem = np.mean([d for d, _ in ket_qua], axis=0)
    print(f"{cach:12s}", *(f"{100 * d:6.1f}" for d in diem))
    print(f"  tự chấm trên chính các mẫu đã chọn: "
          f"{100 * np.mean([t for _, t in ket_qua]):.1f}")
```

```output
số nhãn          20     40     60     80    100    120    140    160    180
ngẫu nhiên     61.9   75.9   83.0   86.9   88.0   88.2   89.5   91.2   91.1
  tự chấm trên chính các mẫu đã chọn: 91.2
margin         61.9   81.4   87.3   88.8   91.3   92.8   93.9   94.5   94.8
  tự chấm trên chính các mẫu đã chọn: 71.1
```

Hỏi theo margin chỉ cần 100 nhãn để đạt mức mà hỏi ngẫu nhiên phải tốn 180 nhãn. Nhưng hãy nhìn dòng "tự chấm": nếu lấy chính các mẫu đã chọn để đánh giá, bạn sẽ tưởng mô hình tệ hơn thực tế rất nhiều, vì toàn là câu khó.

### Học từ mẫu chưa có nhãn: lợi và hại

```python title="Tự học và lan truyền nhãn, công thức (2)"
import numpy as np
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression

X, y = load_digits(return_X_y=True)
X = X / 16


def chi_dung_nhan(X: np.ndarray, nhan: np.ndarray) -> np.ndarray:
    co = nhan >= 0                              # -1 là chưa có nhãn
    mo_hinh = LogisticRegression(C=5, max_iter=1000)
    return mo_hinh.fit(X[co], nhan[co]).predict(X)


def tu_hoc(X: np.ndarray, nhan: np.ndarray) -> np.ndarray:
    nhan = nhan.copy()
    for _ in range(5):
        co = nhan >= 0
        mo_hinh = LogisticRegression(C=5, max_iter=1000)
        p = mo_hinh.fit(X[co], nhan[co]).predict_proba(X)
        chac = ~co & (p.max(axis=1) > 0.9)      # chắc hơn 90% thì tin
        nhan[chac] = mo_hinh.classes_[p[chac].argmax(axis=1)]
    return mo_hinh.predict(X)


def lan_truyen(X: np.ndarray, nhan: np.ndarray, k: int = 7) -> np.ndarray:
    vuong = (X**2).sum(axis=1)
    kc = vuong[:, None] + vuong - 2 * X @ X.T   # (n, n)
    np.fill_diagonal(kc, np.inf)
    W = np.zeros_like(kc)
    gan = np.argsort(kc, axis=1, kind="stable")[:, :k]
    np.put_along_axis(W, gan, 1, axis=1)
    W = np.maximum(W, W.T)                      # là hàng xóm thì hai chiều
    P = W / W.sum(axis=1, keepdims=True)
    co = nhan >= 0
    that = np.eye(nhan.max() + 1)[nhan[co]]     # one-hot
    F = np.zeros((len(X), nhan.max() + 1))      # (n, C)
    for _ in range(50):
        F[co] = that                            # người đã biết giữ ý mình
        F = P @ F                               # hỏi ý kiến hàng xóm
    return F.argmax(axis=1)


print("số nhãn  chỉ dùng nhãn   tự học  lan truyền")
for n in (30, 50, 200):
    diem = []
    for seed in range(3):
        chon = np.random.default_rng(seed).choice(len(X), n, replace=False)
        nhan = np.full(len(X), -1)
        nhan[chon] = y[chon]
        con = nhan < 0                          # chấm trên phần chưa nhãn
        diem.append([(cach(X, nhan) == y)[con].mean() for cach in
                     (chi_dung_nhan, tu_hoc, lan_truyen)])
    a, b, c = 100 * np.mean(diem, axis=0)
    print(f"{n:7d}  {a:13.1f}  {b:7.1f}  {c:10.1f}")
```

```output
số nhãn  chỉ dùng nhãn   tự học  lan truyền
     30           70.1     64.9        84.4
     50           79.8     77.7        92.6
    200           93.2     93.9        97.0
```

Với 30 nhãn, tự học làm mô hình **tệ đi**: nó đoán sai, tin vào cái sai đó, rồi càng sai chắc chắn hơn. Có 200 nhãn thì nó mới giúp được chút ít. Lan truyền nhãn thắng ở đây vì ảnh chữ số giống nhau thật sự nằm gần nhau.

### Bỏ phiếu có trọng số

```python title="Năm luật thô, công thức (3)"
import numpy as np

rng = np.random.default_rng(0)
n = 4000
y = rng.choice([-1, 1], n)                      # nhãn thật, mô phỏng
dung = np.array([0.80, 0.70, 0.65, 0.60, 0.55])  # độ chính xác từng luật
co_y_kien = rng.random((n, 5)) < 0.8            # 20% số lần luật im lặng
phieu = np.where(rng.random((n, 5)) < dung, y[:, None], -y[:, None])
phieu = phieu * co_y_kien                       # (n, 5): -1, 0 hoặc 1

# Không biết độ chính xác thật thì đo trên 200 mẫu gán tay
tay, ty = phieu[:200], y[:200]
a = np.array([(tay[:, j] == ty)[tay[:, j] != 0].mean() for j in range(5)])
w = np.log(a / (1 - a))
print("độ chính xác đo được:", a.round(2))
print("trọng số:            ", w.round(2))


def do_dung(diem: np.ndarray) -> float:
    """Điểm bằng 0 nghĩa là không quyết được, tính là đúng một nửa."""
    return np.mean((np.sign(diem) == y) + 0.5 * (diem == 0))


print(f"chỉ nghe luật giỏi nhất: {do_dung(phieu[:, 0]):.1%}")
print(f"đếm phiếu ngang nhau:    {do_dung(phieu.sum(axis=1)):.1%}")
print(f"phiếu có trọng số:       {do_dung(phieu @ w):.1%}")
```

```output
độ chính xác đo được: [0.82 0.72 0.67 0.63 0.6 ]
trọng số:             [1.49 0.93 0.73 0.54 0.39]
chỉ nghe luật giỏi nhất: 74.3%
đếm phiếu ngang nhau:    74.5%
phiếu có trọng số:       78.7%
```

Chỉ cần gán tay 200 mẫu để biết nên tin luật nào, rồi gộp phiếu cho 3.800 mẫu còn lại.

### Tìm nhãn sai

```python title="Nhãn nào mà mô hình không thể tin nổi?"
import numpy as np
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_predict

X, y = load_digits(return_X_y=True)
X = X / 16
rng = np.random.default_rng(0)
sai = rng.choice(len(y), 90, replace=False)     # cố ý gán sai 90 nhãn (5%)
nhan = y.copy()
nhan[sai] = (y[sai] + rng.integers(1, 10, 90)) % 10

# Mỗi mẫu được chấm bởi mô hình chưa từng thấy nó
p = cross_val_predict(LogisticRegression(max_iter=1000), X, nhan, cv=5,
                      method="predict_proba")   # (n, 10)
tin = p[np.arange(len(nhan)), nhan]             # xác suất của nhãn đang có
nghi = np.argsort(tin)                          # đáng ngờ nhất trước
la_sai = np.isin(nghi, sai)
for k in (50, 90, 200):
    gap = la_sai[:k].sum()
    print(f"xem lại {k:3d} mẫu đáng ngờ nhất: gặp {gap:2d} nhãn sai, "
          f"tức {gap / 90:.0%} tổng số")
```

```output
xem lại  50 mẫu đáng ngờ nhất: gặp 50 nhãn sai, tức 56% tổng số
xem lại  90 mẫu đáng ngờ nhất: gặp 81 nhãn sai, tức 90% tổng số
xem lại 200 mẫu đáng ngờ nhất: gặp 88 nhãn sai, tức 98% tổng số
```

Xem lại 200 mẫu thay vì 1.797 mẫu mà tìm được gần hết nhãn sai. Đây thường là việc có lãi nhất khi mô hình đã chững lại.

## Bẫy thường gặp trong production

### Lấy tập test từ các mẫu do active learning chọn

Bạn vừa thấy cái giá: mô hình thật sự đạt gần 95% mà tự chấm chỉ được hơn 70%. Tập test phải được **chọn ngẫu nhiên** và gán nhãn riêng, ngay từ ngày đầu. Nếu tổng cộng có 40 nhãn một tuần, hãy dành 10 cái cho tập test ngẫu nhiên.

### Nhãn giả làm mô hình tin vào định kiến của chính nó

Mô hình thiên vị lớp đông sẽ gán nhãn giả toàn lớp đông, học lại, rồi càng thiên vị hơn. Luôn so với mốc "chỉ dùng nhãn thật" trên một tập nhãn thật để riêng. Nếu không hơn thì bỏ. Có thể lấy cùng số nhãn giả cho mỗi lớp, và chỉ tin khi xác suất đã được [hiệu chỉnh](/lesson/overfitting-va-danh-gia-mo-hinh).

### Đổ lỗi cho người gán nhãn

Kappa thấp hiếm khi do người gán lười. Thường là bản hướng dẫn bỏ sót ca khó: ảnh mờ thì ghi gì, có hai bệnh thì ghi bệnh nào? Hãy ngồi cùng họ xem 20 mẫu bất đồng, viết thêm quy tắc kèm ví dụ, rồi đo lại. Mỗi ca khó được viết ra sẽ tiết kiệm hàng trăm nhãn sai.

### Nhãn của tập test cũng sai

Nếu 5% nhãn test sai, mô hình hoàn hảo cũng chỉ được khoảng 95%. Hai mô hình 94% và 95% khi đó gần như không so được. Hãy soi lại tập test kỹ hơn tập train, vì nó nhỏ hơn mà lại quyết định mọi thứ.

### Để LLM gán nhãn rồi không kiểm tra

Dùng một mô hình ngôn ngữ lớn làm người gán nhãn vừa nhanh vừa rẻ, và nhiều nhóm đang làm vậy. Hãy coi nó là một "luật" như ở trên: đo độ chính xác trên 200 mẫu gán tay, xem nó sai kiểu gì, và chuyển những câu nó phân vân cho người. Cũng cần hỏi xem dữ liệu có được phép gửi ra ngoài không.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "test-ngau-nhien",
    "prompt": "Nhóm bạn có 500 nhãn, tất cả do active learning chọn. Chia ngẫu nhiên 400 học, 100 test, accuracy trên test là 68%. Kết luận nào đúng?",
    "options": [
      { "text": "Mô hình đúng khoảng 68% khi đưa ra dùng thật, vì tập test không nằm trong tập học", "explanation": "Tập test không trùng tập học, nhưng nó toàn câu khó nên không đại diện cho dữ liệu thật." },
      { "text": "Con số 68% nói về các câu khó, cần một tập test bốc ngẫu nhiên từ dữ liệu gốc mới biết", "explanation": "Đúng. Trong thí nghiệm của bài, tự chấm kiểu này ra hơn 70% trong khi thực tế gần 95%.", "correct": true },
      { "text": "Active learning đã thất bại, nên quay lại chọn mẫu ngẫu nhiên từ đầu", "explanation": "Chưa thể kết luận khi chưa có thước đo công bằng." },
      { "text": "Cần chia lại 250 học, 250 test để con số bớt dao động", "explanation": "Tập test to hơn vẫn toàn câu khó, sai lệch vẫn còn nguyên." }
    ]
  },
  {
    "id": "nhan-gia",
    "prompt": "Bạn có 40 nhãn, mô hình đúng 65%. Dùng nhãn giả với ngưỡng 90% thì tập học tăng lên 2.000 mẫu nhưng kết quả còn 57%. Vì sao?",
    "options": [
      { "text": "2.000 mẫu là quá nhiều nên mô hình bị overfitting vào chúng", "explanation": "Thêm mẫu đúng thì giảm overfitting. Vấn đề là nhiều mẫu mang nhãn sai." },
      { "text": "Ngưỡng 90% quá cao nên bỏ sót các mẫu dễ, nên hạ xuống 50%", "explanation": "Hạ ngưỡng chỉ thêm nhiều nhãn sai hơn nữa." },
      { "text": "Mô hình yếu vẫn tự tin khi sai, nên nhãn giả sai được học như nhãn thật", "explanation": "Đúng. Cần mô hình ban đầu khá hơn, hoặc cách dựa trên khoảng cách như lan truyền nhãn.", "correct": true },
      { "text": "Nhãn giả chỉ dùng được cho mạng nơ-ron, không dùng cho hồi quy logistic", "explanation": "Self-training dùng được với mọi mô hình cho ra xác suất." }
    ]
  },
  {
    "id": "trong-so-am",
    "prompt": "Một luật thô chỉ đúng 20% số lần trên bài toán hai lớp cân bằng. Nên làm gì với nó?",
    "options": [
      { "text": "Giữ lại, vì trọng số của nó âm nên phiếu của nó được hiểu ngược lại", "explanation": "Đúng. Sai 80% số lần nghĩa là nói ngược lại thì đúng 80%.", "correct": true },
      { "text": "Bỏ đi, vì luật dưới 50% chỉ làm nhiễu kết quả gộp", "explanation": "Luật đúng 50% mới vô dụng. Luật 20% mang nhiều thông tin." },
      { "text": "Giữ lại với trọng số bằng các luật khác cho công bằng", "explanation": "Như vậy phiếu sai của nó kéo kết quả đi sai hướng." },
      { "text": "Nhân đôi số phiếu của nó để bù cho độ chính xác thấp", "explanation": "Làm vậy tăng ảnh hưởng của phiếu sai." }
    ]
  },
  {
    "id": "kappa-thap",
    "prompt": "Hai người gán nhãn 200 bình luận \"xúc phạm\" hay \"bình thường\", giống nhau 92% nhưng kappa chỉ 0,35. Nên hiểu thế nào?",
    "options": [
      { "text": "Hai người rất đồng thuận, kappa thấp do mẫu quá nhỏ nên bỏ qua", "explanation": "200 mẫu là đủ để thấy vấn đề. Kappa thấp là do lớp hiếm." },
      { "text": "Một trong hai người gán bừa, cần thay người", "explanation": "Có thể, nhưng gán bừa hoàn toàn thì kappa quanh 0. Nên xem các ca bất đồng trước." },
      { "text": "Cần tăng số lớp để hai người có nhiều lựa chọn hơn", "explanation": "Nhiều lớp hơn thường làm bất đồng tăng thêm." },
      { "text": "Đa số là \"bình thường\" nên dễ giống nhau, còn \"xúc phạm\" thì họ hiểu khác nhau", "explanation": "Đúng. Hãy lấy các ca bất đồng ra bàn và viết lại hướng dẫn cho lớp hiếm.", "correct": true }
    ]
  }
]
```

### Bài tập

Giả sử 20% nhãn trong tập học bị sai. Hãy dọn nhãn bằng cách bỏ mọi mẫu mà mô hình chấm chéo đoán khác nhãn đang có, rồi huấn luyện lại. So ba trường hợp: học trên nhãn bẩn, học sau khi dọn, học trên nhãn sạch. Thử với hồi quy logistic và với 1-NN. Mô hình nào sợ nhãn sai hơn, vì sao?

````solution title="Lời giải"
```python title="Dọn nhãn rồi học lại"
import numpy as np
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_predict, train_test_split
from sklearn.neighbors import KNeighborsClassifier

X, y = load_digits(return_X_y=True)
A, T, a, t = train_test_split(X / 16, y, test_size=600, random_state=0)
rng = np.random.default_rng(0)
sai = rng.choice(len(a), len(a) // 5, replace=False)
ban = a.copy()
ban[sai] = (a[sai] + rng.integers(1, 10, len(sai))) % 10

doan = cross_val_predict(LogisticRegression(C=0.3, max_iter=1000), A, ban)
giu = doan == ban
print(f"bỏ {(~giu).sum()} mẫu, trong đó {(~giu[sai]).sum()} mẫu sai nhãn "
      f"thật (tổng cộng có {len(sai)})")
for ten, mo_hinh in (("logistic", LogisticRegression(max_iter=1000)),
                     ("1-NN", KNeighborsClassifier(1))):
    diem = [mo_hinh.fit(A[m], nh[m]).score(T, t) for m, nh in
            ((np.full(len(a), True), ban), (giu, ban),
             (np.full(len(a), True), a))]
    print(f"{ten:9s} bẩn {diem[0]:.1%}, dọn {diem[1]:.1%}, "
          f"sạch {diem[2]:.1%}")
```

```output
bỏ 303 mẫu, trong đó 237 mẫu sai nhãn thật (tổng cộng có 239)
logistic  bẩn 93.5%, dọn 94.5%, sạch 95.8%
1-NN      bẩn 79.0%, dọn 97.8%, sạch 98.5%
```

1-NN thuộc lòng từng nhãn, nên cứ 5 hàng xóm sai 1 thì nó cũng sai chừng ấy. Hồi quy logistic chỉ có vài trăm tham số, nó lấy trung bình của rất nhiều mẫu nên nhãn sai phần nào triệt tiêu nhau. Mạng nơ-ron lớn giống 1-NN ở điểm này: đủ sức thuộc lòng cả nhãn sai.
````

Luyện thêm có chấm tự động: [chọn mẫu để hỏi nhãn](/practice/chon-mau-gan-nhan), [bỏ phiếu có trọng số](/practice/bo-phieu-co-trong-so), [Cohen's kappa](/practice/kappa-cohen). Tiếp theo là nhóm bài về các bài toán hay gặp ở công ty, mở đầu bằng [văn bản và TF-IDF](/lesson/van-ban-va-tf-idf).
