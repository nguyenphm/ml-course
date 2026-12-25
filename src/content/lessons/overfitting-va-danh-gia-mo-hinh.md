## Trực giác

Hai sinh viên ôn thi bằng cùng một bộ 200 câu hỏi cũ. An học thuộc lòng đáp án từng câu. Bình làm bài, sai khoảng 10%, nhưng hiểu cách giải. Kiểm tra lại trên đúng 200 câu đó, An được 100 điểm, Bình được 90. Đến kỳ thi thật với câu hỏi mới, An đoán bừa còn Bình vẫn được gần 90.

Mô hình ML cũng vậy. Một mô hình đủ linh hoạt có thể nhớ từng mẫu huấn luyện, kể cả phần nhiễu, và cho loss gần bằng 0 mà không học được quy luật nào. Hiện tượng này gọi là **overfitting** (quá khớp). Ngược lại, mô hình quá đơn giản không nắm được cả quy luật rõ ràng thì gọi là **underfitting** (chưa khớp).

Từ câu chuyện này có hai câu hỏi, và bài học này trả lời cả hai:

1. **Đo thế nào cho đúng?** Không bao giờ chấm điểm bằng câu hỏi đã dùng để học. Nghe hiển nhiên, nhưng trong thực tế thông tin từ tập kiểm tra rò rỉ vào mô hình qua rất nhiều con đường khó thấy.
2. **Đo cái gì?** Giả sử cứ 100 giao dịch có 1 giao dịch gian lận. Một "mô hình" luôn trả lời "không gian lận" đạt độ chính xác 99% và hoàn toàn vô dụng. Con số 99% đúng, nhưng ta đã hỏi sai câu hỏi.

Phần giữa bài là công cụ để can thiệp khi mô hình học thuộc: **regularization**.

## Nền tảng toán học

### Sai số trên dữ liệu mới

Thứ ta thật sự quan tâm là loss trung bình trên mọi dữ liệu mà mô hình sẽ gặp, gọi là **generalization error** (sai số tổng quát hóa). Ta không tính được nó, chỉ ước lượng được bằng một tập mẫu mà mô hình chưa từng thấy. Loss trên tập train không dùng được cho việc này, vì tham số đã được chọn chính để làm nó nhỏ.

Cách làm chuẩn là chia dữ liệu thành ba phần, mỗi phần một nhiệm vụ:

| Tập | Dùng để | Được nhìn bao nhiêu lần |
|---|---|---|
| Train | Học tham số (trọng số) | Thoải mái |
| Validation | Chọn siêu tham số, chọn mô hình, chọn ngưỡng | Nhiều lần, có kiểm soát |
| Test | Báo cáo con số cuối cùng | Một lần |

### Bias và variance

Giả sử nhãn sinh ra từ $y = f(x) + \varepsilon$, với nhiễu $\varepsilon$ có trung bình 0 và phương sai $\sigma^2$. Gọi $\hat{f}_{\mathcal{D}}$ là mô hình học được từ tập train $\mathcal{D}$. Nếu lấy tập train khác, ta được mô hình khác. Lấy trung bình trên mọi tập train có thể có, sai số tại một điểm $x$ tách thành ba phần:

$$
\mathbb{E}\bigl[(y - \hat{f}_{\mathcal{D}}(x))^2\bigr]
= \underbrace{\bigl(\mathbb{E}[\hat{f}_{\mathcal{D}}(x)] - f(x)\bigr)^2}_{\text{bias}^2}
+ \underbrace{\operatorname{Var}\bigl(\hat{f}_{\mathcal{D}}(x)\bigr)}_{\text{variance}}
+ \sigma^2
\tag{1}
$$

- Mọi đại lượng đều là vô hướng, xét tại một điểm $x$ cố định.
- **Bias** (độ chệch): trung bình các mô hình lệch khỏi sự thật bao nhiêu. Mô hình quá cứng có bias lớn.
- **Variance** (phương sai): mô hình thay đổi bao nhiêu khi đổi tập train. Mô hình quá linh hoạt có variance lớn.
- $\sigma^2$: nhiễu của chính dữ liệu, không mô hình nào giảm được.

Tăng độ phức tạp thường làm bias giảm và variance tăng. Điểm tốt nhất nằm ở giữa. Bảng dưới là cách chẩn đoán từ hai con số mà bạn đo được:

| Train loss | Validation loss | Chẩn đoán | Thử trước |
|---|---|---|---|
| Cao | Cao, gần bằng train | Bias lớn, underfitting | Thêm đặc trưng, mô hình mạnh hơn, giảm regularization |
| Thấp | Cao hơn hẳn train | Variance lớn, overfitting | Thêm dữ liệu, tăng regularization, mô hình đơn giản hơn |
| Thấp | Thấp | Ổn | Kiểm tra leakage trước khi ăn mừng |

### Regularization L2 và L1

Ý tưởng: cộng vào loss một khoản phạt cho trọng số lớn, buộc mô hình chỉ dùng trọng số lớn khi dữ liệu thật sự ủng hộ.

$$
\begin{aligned}
\mathcal{L}_{\text{reg}}(\mathbf{w}) &= \mathcal{L}(\mathbf{w}) + \lambda\, \Omega(\mathbf{w}) \\
\Omega_{2}(\mathbf{w}) &= \frac{1}{2}\lVert \mathbf{w} \rVert_2^2,
\qquad
\Omega_{1}(\mathbf{w}) = \lVert \mathbf{w} \rVert_1 = \sum_{j=1}^{d} \lvert w_j \rvert
\end{aligned}
\tag{2}
$$

- $\mathbf{w}$: $(d)$. $\lambda \ge 0$: độ mạnh, vô hướng. Không phạt bias $b$, vì nó chỉ dịch mức chung chứ không làm mô hình phức tạp hơn.
- L2 là **ridge**, L1 là **lasso**. [Bài MLE và MAP](/lesson/uoc-luong-mle-va-map) đã cho thấy chúng ứng với prior Gauss và prior Laplace.

Điểm khác nhau quan trọng nhất: L1 cho ra nhiều trọng số **đúng bằng 0**, L2 thì không. Để thấy vì sao, xét trường hợp đơn giản nhất với một trọng số và loss $\frac{1}{2}(w - a)^2$, trong đó $a$ là nghiệm khi không phạt:

$$
w_{\text{L2}} = \frac{a}{1 + \lambda},
\qquad
w_{\text{L1}} = S(a, \lambda) = \operatorname{sign}(a)\,\max(\lvert a \rvert - \lambda,\ 0)
\tag{3}
$$

L2 **nhân** với một thừa số nhỏ hơn 1, nên $w$ nhỏ đi nhưng không bao giờ chạm 0. L1 **trừ** đi một lượng cố định $\lambda$, nên trọng số nào có $\lvert a \rvert \le \lambda$ sẽ bị đưa hẳn về 0. Hàm $S$ gọi là **soft-thresholding**. Vì vậy L1 còn được dùng để chọn đặc trưng.

### Cross-validation

Với vài trăm mẫu, một tập validation 50 mẫu cho con số rất nhiễu. **K-fold cross-validation** chia dữ liệu thành $K$ phần bằng nhau (fold). Lần lượt mỗi phần làm validation một lần, $K - 1$ phần còn lại để huấn luyện:

$$
\text{CV} = \frac{1}{K}\sum_{k=1}^{K} m_k
\tag{4}
$$

- $m_k$: điểm số đo trên fold $k$ của mô hình huấn luyện **không có** fold $k$, vô hướng.

Mọi mẫu đều được dùng để đánh giá đúng một lần. Giá phải trả là huấn luyện $K$ lần, thường $K = 5$ hoặc $10$. Hãy báo cáo cả độ lệch chuẩn của các $m_k$: chênh 0,5% giữa hai mô hình không có nghĩa gì khi các fold dao động 2%. Nếu lớp mất cân bằng, dùng **stratified** K-fold để mỗi fold giữ nguyên tỉ lệ lớp.

### Confusion matrix, precision và recall

Với bài toán hai lớp, mỗi dự đoán rơi vào một trong bốn ô. Ví dụ 10.000 giao dịch, trong đó 100 gian lận:

| | Đoán gian lận | Đoán bình thường |
|---|---|---|
| **Thật sự gian lận** | TP = 80 | FN = 20 |
| **Thật sự bình thường** | FP = 300 | TN = 9.600 |

Accuracy là $(80 + 9600)/10000 = 96.8\%$, **thấp hơn** con số 99% của mô hình luôn đoán "bình thường". Hai chỉ số sau mới nói lên giá trị thật:

$$
\begin{aligned}
\text{precision} &= \frac{TP}{TP + FP} = \frac{80}{380} \approx 0.21 \\
\text{recall} &= \frac{TP}{TP + FN} = \frac{80}{100} = 0.80
\end{aligned}
\tag{5}
$$

- **Precision:** trong số bị báo động, bao nhiêu phần là thật. Precision thấp thì đội kiểm tra mất công vô ích.
- **Recall:** trong số gian lận thật, bắt được bao nhiêu phần. Recall thấp thì mất tiền.

Hai chỉ số kéo ngược nhau: hạ ngưỡng thì recall tăng, precision thường giảm. **F1** là trung bình điều hòa của chúng, $F_1 = \frac{2PR}{P + R}$, chỉ cao khi cả hai cùng cao. Ở ví dụ này $F_1 \approx 0.33$.

### ROC-AUC

Mô hình trả về điểm số, và mỗi ngưỡng cho một confusion matrix khác nhau. **Đường ROC** vẽ mọi ngưỡng cùng lúc, với trục tung là $\text{TPR} = \text{recall}$ và trục hoành là $\text{FPR} = \frac{FP}{FP + TN}$. Diện tích dưới đường này, **ROC-AUC**, có cách hiểu rất đẹp:

$$
\text{AUC} = P(s^{+} > s^{-}) + \tfrac{1}{2} P(s^{+} = s^{-})
\tag{6}
$$

- $s^{+}, s^{-}$: điểm của một mẫu dương và một mẫu âm chọn ngẫu nhiên, vô hướng.

AUC bằng 0,5 là xếp hạng ngẫu nhiên, bằng 1 là mọi mẫu dương đứng trên mọi mẫu âm. AUC chỉ phụ thuộc **thứ tự**, nên không cho biết xác suất có đáng tin hay không.

Khi lớp dương rất hiếm, AUC dễ gây ảo tưởng, vì FPR chia cho số mẫu âm khổng lồ. Gọi $\pi$ là tỉ lệ mẫu dương, từ (5) ta có

$$
\text{precision} = \frac{\text{TPR}\cdot\pi}{\text{TPR}\cdot\pi + \text{FPR}\cdot(1 - \pi)}
\tag{7}
$$

Cùng TPR 0,8 và FPR 0,05: khi $\pi = 50\%$ precision là 94%, khi $\pi = 1\%$ chỉ còn 14%. Đây chính là định lý Bayes với base rate thấp. Với dữ liệu mất cân bằng, hãy xem thêm **đường precision-recall** và diện tích của nó, gọi là **average precision** (AP).

## Trực quan hóa và video

```visualizer
decision-boundary
```

Mô phỏng này là [hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy) trên các đặc trưng đa thức của hai tọa độ. Điểm đặc là train, điểm rỗng là validation.

**Thử làm gì với visualizer này?**

1. Bấm lần lượt **Underfitting**, **Vừa đủ**, **Overfitting** và đọc hai loss. Bạn sẽ thấy train loss giảm đều, từ khoảng 0,67 xuống 0,19 rồi 0,014. Validation loss thì giảm từ 0,71 xuống 0,13 rồi vọt lên 1,9. Nhìn ranh giới ở trường hợp cuối: nó uốn theo từng điểm lẻ.
2. Bấm **Bậc cao nhưng có L2**. Mô hình vẫn có 45 trọng số như trường hợp overfitting, nhưng $\lambda = 10^{-2}$ kéo validation loss từ 1,9 xuống khoảng 0,27. Chuyển biểu đồ sang **Hệ số λ** và kéo $\lambda$ từ nhỏ tới lớn: đường validation có hình chữ U, đường train chỉ đi lên.
3. Chọn bộ dữ liệu **Moons**, đặt $\lambda = 10^{-3}$ và tăng bậc từ 1. Loss gần như không đổi từ bậc 1 sang bậc 2, rồi giảm mạnh ở bậc 3. Từ bậc 3 trở đi, tăng thêm bậc gần như không giúp gì. Nếu phải chọn một bậc để triển khai, bạn chọn bậc nào?

![Hai biểu đồ của cùng một mô hình trên dữ liệu có 50% và 1% mẫu dương. Trái: hai đường ROC gần trùng nhau. Phải: đường precision-recall của dữ liệu 1% nằm thấp hơn hẳn.](/images/roc-va-precision-recall.svg)

Hình trên dùng cùng một phân phối điểm số, chỉ đổi tỉ lệ mẫu dương. ROC gần như không nhận ra khác biệt. Đường precision-recall thì cho thấy ngay rằng bài toán 1% khó dùng hơn nhiều.

### Video tham khảo

```video
{
  "title": "Machine Learning Fundamentals: Bias and Variance",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "EuBBz3bI-aA",
  "searchQuery": "StatQuest Machine Learning Fundamentals Bias and Variance"
}
```

```video
{
  "title": "ROC and AUC, Clearly Explained!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "4jRBRDbJemM",
  "searchQuery": "StatQuest ROC and AUC Clearly Explained"
}
```

```video
{
  "title": "CS229 Lecture 8: Data Splits, Models & Cross-Validation",
  "source": "Stanford University, Andrew Ng",
  "searchQuery": "Stanford CS229 Lecture 8 Data Splits Models Cross-Validation"
}
```

## Code thực hành

### Đo bias và variance

```python title="Công thức (1): huấn luyện 500 lần trên 500 tập train"
import numpy as np
from numpy.polynomial import Chebyshev


def truth(x: np.ndarray) -> np.ndarray:
    """Quy luật thật, trong thực tế ta không biết."""
    return np.sin(3 * x)


rng = np.random.default_rng(0)
sigma, n, repeats = 0.3, 40, 500
x_new = np.linspace(-0.8, 0.8, 50)  # các điểm để đánh giá

print("bậc  train  bias^2  variance  tổng + nhiễu  đo trên dữ liệu mới")
for degree in (1, 3, 5, 12):  # số bậc của đa thức
    predictions = np.empty((repeats, x_new.size))  # shape: (500, 50)
    train_errors = []
    for r in range(repeats):
        x = rng.uniform(-1, 1, n)
        y = truth(x) + rng.normal(0, sigma, n)
        model = Chebyshev.fit(x, y, degree, domain=[-1, 1])
        predictions[r] = model(x_new)
        train_errors.append(np.mean((y - model(x)) ** 2))
    bias2 = np.mean((predictions.mean(axis=0) - truth(x_new)) ** 2)
    variance = predictions.var(axis=0).mean()
    y_new = truth(x_new) + rng.normal(0, sigma, predictions.shape)
    measured = np.mean((y_new - predictions) ** 2)
    print(f"{degree:3d}  {np.mean(train_errors):.3f}  {bias2:.3f}   "
          f"{variance:7.3f}   {bias2 + variance + sigma**2:10.3f}   "
          f"{measured:10.3f}")
```

```output
bậc  train  bias^2  variance  tổng + nhiễu  đo trên dữ liệu mới
  1  0.239  0.124     0.013        0.227        0.226
  3  0.083  0.002     0.008        0.100        0.101
  5  0.078  0.000     0.012        0.102        0.102
 12  0.061  0.000     0.112        0.202        0.202
```

Cột "tổng + nhiễu" và cột đo trực tiếp khớp nhau, đúng như công thức (1). Train loss giảm đều theo bậc, nên nếu chỉ nhìn nó, bạn sẽ chọn bậc 12, dù sai số trên dữ liệu mới của nó gấp đôi bậc 3.

### Lasso từ đầu bằng coordinate descent

```python title="L1 đưa trọng số thừa về đúng 0, L2 thì không"
import numpy as np
from sklearn.linear_model import Lasso, Ridge


def soft_threshold(a: float, lam: float) -> float:
    """Hàm S trong công thức (3)."""
    return float(np.sign(a) * max(abs(a) - lam, 0.0))


def lasso(
    X: np.ndarray, y: np.ndarray, lam: float, sweeps: int = 200
) -> np.ndarray:
    """Cực tiểu ||y - Xw||^2 / (2n) + lam * ||w||_1. X: (n, d)."""
    n, d = X.shape
    w = np.zeros(d)
    residual = y.copy()  # y - Xw, shape: (n,)
    scale = (X**2).sum(axis=0) / n  # shape: (d,)
    for _ in range(sweeps):
        for j in range(d):  # tối ưu từng trọng số, giữ nguyên phần còn lại
            residual += X[:, j] * w[j]  # bỏ đóng góp cũ của cột j
            w[j] = soft_threshold(X[:, j] @ residual / n, lam) / scale[j]
            residual -= X[:, j] * w[j]  # thêm lại đóng góp mới
    return w


rng = np.random.default_rng(0)
n, d = 60, 20
X = rng.normal(size=(n, d))
w_true = np.zeros(d)
w_true[:3] = [3.0, -2.0, 1.0]  # chỉ 3 trong 20 đặc trưng có ích
y = X @ w_true + rng.normal(size=n)

w_l1 = lasso(X, y, lam=0.25)
w_l2 = Ridge(alpha=0.25 * n, fit_intercept=False).fit(X, y).coef_
reference = Lasso(alpha=0.25, fit_intercept=False, tol=1e-10).fit(X, y)
print("khớp sklearn:", np.allclose(w_l1, reference.coef_, atol=1e-6))
for name, w in (("L1", w_l1), ("L2", w_l2)):
    print(f"{name}: 3 trọng số đầu {w[:3].round(2)}, "
          f"số trọng số bằng 0: {np.sum(w == 0)}/{d}")
```

```output
khớp sklearn: True
L1: 3 trọng số đầu [ 2.92 -1.56  0.75], số trọng số bằng 0: 17/20
L2: 3 trọng số đầu [ 2.45 -1.24  0.71], số trọng số bằng 0: 0/20
```

Lasso loại đúng cả 17 đặc trưng thừa. Cái giá là những trọng số có ích cũng bị kéo nhỏ đi so với giá trị thật $(3, -2, 1)$, vì hàm $S$ trừ đều tất cả. Một cách làm phổ biến là dùng lasso để chọn cột, rồi huấn luyện lại trên các cột được chọn.

### K-fold cross-validation đúng cách

```python title="Bộ chuẩn hóa nằm bên trong từng fold"
import numpy as np
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler


def kfold_indices(n: int, k: int, seed: int) -> list[np.ndarray]:
    """Xáo trộn 0..n-1 rồi cắt thành k phần gần bằng nhau."""
    return np.array_split(np.random.default_rng(seed).permutation(n), k)


def cross_validate(
    X: np.ndarray, y: np.ndarray, C: float, folds: list[np.ndarray]
) -> np.ndarray:
    """Accuracy của từng fold, shape: (k,)."""
    scores = []
    for k, held_out in enumerate(folds):
        rest = np.concatenate(folds[:k] + folds[k + 1 :])
        mean, std = X[rest].mean(axis=0), X[rest].std(axis=0)  # chỉ từ rest
        model = LogisticRegression(C=C, max_iter=5000)
        model.fit((X[rest] - mean) / std, y[rest])
        predicted = model.predict((X[held_out] - mean) / std)
        scores.append(np.mean(predicted == y[held_out]))
    return np.array(scores)


X, y = load_breast_cancer(return_X_y=True)  # (569, 30), (569,)
folds = kfold_indices(len(y), k=5, seed=0)
for C in (0.001, 0.1, 1.0, 1000.0):
    scores = cross_validate(X, y, C, folds)
    print(f"C = {C:<7g} accuracy {scores.mean():.3f} "
          f"± {scores.std(ddof=1):.3f}")

# Pipeline gói bộ chuẩn hóa với mô hình, nên sklearn tự làm đúng như trên
model = LogisticRegression(max_iter=5000)  # C mặc định bằng 1
pipeline = make_pipeline(StandardScaler(), model)
splitter = KFold(5, shuffle=True, random_state=0)
theirs = cross_val_score(pipeline, X, y, cv=splitter)
print(f"sklearn, C = 1: {theirs.mean():.3f} ± {theirs.std(ddof=1):.3f}")
```

```output
C = 0.001   accuracy 0.898 ± 0.044
C = 0.1     accuracy 0.977 ± 0.015
C = 1       accuracy 0.979 ± 0.008
C = 1000    accuracy 0.961 ± 0.010
sklearn, C = 1: 0.972 ± 0.019
```

Kết quả của scikit-learn không trùng từng chữ số vì cách xáo trộn khác nhau, nhưng nằm trong khoảng dao động. Quá nhỏ ($C = 0.001$) thì underfitting, quá lớn ($C = 1000$) thì gần như không còn regularization. Giữa hai giá trị $0.1$ và $1$, chênh lệch nhỏ hơn độ lệch chuẩn, nên đừng quá tin vào thứ hạng.

### Precision, recall và ROC-AUC từ đầu

```python title="Công thức (5), (6), đối chiếu với scikit-learn"
import numpy as np
from scipy.stats import rankdata
from sklearn.metrics import (average_precision_score, precision_score,
                             recall_score, roc_auc_score)


def confusion(y: np.ndarray, flagged: np.ndarray) -> tuple[int, ...]:
    """y: nhãn 0/1, flagged: dự đoán bool, cùng shape (n,)."""
    positive = y == 1
    tp = int(np.sum(flagged & positive))
    fp = int(np.sum(flagged & ~positive))
    fn = int(np.sum(~flagged & positive))
    return tp, fp, fn, len(y) - tp - fp - fn


def roc_auc(y: np.ndarray, scores: np.ndarray) -> float:
    """Tính (6) qua thứ hạng, O(n log n) thay vì so mọi cặp."""
    ranks = rankdata(scores)  # hạng từ 1, điểm bằng nhau lấy trung bình
    n_pos = int(np.sum(y == 1))
    n_neg = len(y) - n_pos
    # Tổng hạng của mẫu dương, trừ phần nhỏ nhất có thể có
    wins = ranks[y == 1].sum() - n_pos * (n_pos + 1) / 2
    return float(wins / (n_pos * n_neg))


rng = np.random.default_rng(0)
y = (rng.random(20_000) < 0.01).astype(int)  # 1% gian lận
scores = rng.normal(loc=2.0 * y)  # mẫu dương có điểm cao hơn 2 đơn vị

print(f"luôn đoán 0: accuracy = {np.mean(y == 0):.3f}")
for threshold in (1.0, 2.0, 3.0):
    flagged = scores > threshold
    tp, fp, fn, tn = confusion(y, flagged)
    precision, recall = tp / (tp + fp), tp / (tp + fn)
    assert np.isclose(precision, precision_score(y, flagged))
    assert np.isclose(recall, recall_score(y, flagged))
    print(f"ngưỡng {threshold}: accuracy = {(tp + tn) / len(y):.3f}, "
          f"precision = {precision:.2f}, recall = {recall:.2f}")

auc = roc_auc(y, scores)
print(f"ROC-AUC = {auc:.3f}, khớp sklearn:",
      np.isclose(auc, roc_auc_score(y, scores)))
print(f"average precision = {average_precision_score(y, scores):.3f}")
```

```output
luôn đoán 0: accuracy = 0.990
ngưỡng 1.0: accuracy = 0.842, precision = 0.05, recall = 0.83
ngưỡng 2.0: accuracy = 0.971, precision = 0.17, recall = 0.48
ngưỡng 3.0: accuracy = 0.990, precision = 0.47, recall = 0.14
ROC-AUC = 0.911, khớp sklearn: True
average precision = 0.220
```

ROC-AUC trên 0,9 trông rất tốt, nhưng ở ngưỡng bắt được phần lớn gian lận thì chỉ vài phần trăm báo động là thật. Average precision phản ánh điều đó. Mốc so sánh của AP không phải 0,5 mà là tỉ lệ mẫu dương, ở đây là 0,01.

## Bẫy thường gặp trong production

### Chọn đặc trưng trước khi chia dữ liệu

**Data leakage** (rò rỉ dữ liệu) xảy ra khi thông tin từ phần đánh giá lọt vào quá trình huấn luyện. Khối dưới dùng nhãn **hoàn toàn ngẫu nhiên**, nên không mô hình nào có thể đạt hơn 50% một cách trung thực.

```python title="Đạt điểm cao trên dữ liệu không có quy luật"
import numpy as np
from sklearn.feature_selection import SelectKBest
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

rng = np.random.default_rng(0)
X = rng.normal(size=(100, 5000))  # 5000 cột nhiễu
y = np.tile([0, 1], 50)  # nhãn không liên quan gì tới X

# SAI: chọn 20 cột "tốt nhất" bằng nhãn của toàn bộ dữ liệu
selected = SelectKBest(k=20).fit_transform(X, y)
wrong = cross_val_score(LogisticRegression(), selected, y, cv=5)

# ĐÚNG: việc chọn cột làm lại trong từng fold, không thấy fold đánh giá
pipeline = make_pipeline(SelectKBest(k=20), LogisticRegression())
right = cross_val_score(pipeline, X, y, cv=5)
print(f"chọn cột trước khi chia: {wrong.mean():.2f}")
print(f"chọn cột trong từng fold: {right.mean():.2f}")
```

```output
chọn cột trước khi chia: 0.84
chọn cột trong từng fold: 0.42
```

Trong 5.000 cột nhiễu, luôn có vài chục cột tình cờ khớp với nhãn trên cả 100 mẫu, kể cả các mẫu sẽ dùng để đánh giá. Con số làm đúng cách không bằng chính xác 0,5 vì chỉ có 100 mẫu, nhưng nó không còn tạo ra ảo tưởng. Quy tắc: **mọi bước có gọi `fit`** (chuẩn hóa, điền giá trị thiếu, chọn cột, target encoding, oversampling) đều phải nằm trong `Pipeline`.

### Chia ngẫu nhiên khi dữ liệu có nhóm hoặc có thời gian

Nếu một bệnh nhân có 20 ảnh và chúng nằm rải ở cả train lẫn test, mô hình chỉ cần nhận ra bệnh nhân. Nếu dự đoán nhu cầu tuần sau mà tập train có cả dữ liệu của tuần sau nữa, mô hình đang nhìn trộm tương lai. Điểm offline rất đẹp, rồi rơi thẳng khi triển khai. Hãy chia sao cho giống lúc dùng thật: `GroupKFold` theo bệnh nhân hoặc khách hàng, `TimeSeriesSplit` hoặc một mốc thời gian cắt cứng cho dữ liệu theo thời gian.

### Dùng tập test để chọn mô hình

Thử 200 cấu hình và chọn cái có điểm test cao nhất thì con số đó không còn là ước lượng trung thực. Phần may mắn của cấu hình thắng cuộc đã bị tính vào, giống như chọn seed đẹp nhất ở [bài hệ sinh thái MLE](/lesson/he-sinh-thai-mle). Chọn bằng validation hoặc cross-validation, mở tập test một lần khi đã chốt. Nếu xem test xong lại quay về sửa mô hình, tập đó đã trở thành validation và bạn cần một tập test mới.

### Đánh giá trên dữ liệu đã cân bằng lại

Để huấn luyện dễ hơn, người ta thường lấy bớt mẫu âm cho tỉ lệ thành 50/50. Nếu tập test cũng bị cân bằng theo, precision báo cáo sẽ cao hơn thực tế rất nhiều: theo (7), 94% trên giấy có thể là 14% khi chạy thật. Chỉ cân bằng lại **tập train**, còn validation và test phải giữ đúng tỉ lệ ngoài đời.

### Leakage nằm ngay trong một cột

Mô hình dự đoán khách hủy dịch vụ có AUC 0,99 nhờ cột `ly_do_huy`, chỉ được điền sau khi khách đã hủy. Không cách chia dữ liệu nào phát hiện được lỗi này. Với mỗi đặc trưng, hãy hỏi: tại thời điểm cần dự đoán, giá trị này đã có chưa? Kết quả tốt đến khó tin là lý do để điều tra, không phải để triển khai.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "them-du-lieu-hay-khong",
    "prompt": "Train accuracy 72%, validation accuracy 71%, trong khi con người đạt 95%. Sếp đề nghị chi tiền gán nhãn thêm gấp đôi dữ liệu. Bạn khuyên thế nào?",
    "options": [
      { "text": "Đồng ý, nhiều dữ liệu hơn luôn tốt hơn", "explanation": "Thêm dữ liệu chủ yếu giảm variance. Ở đây hai con số gần bằng nhau nên variance đã nhỏ." },
      { "text": "Chưa nên: mô hình đang underfitting, hãy thử đặc trưng tốt hơn hoặc mô hình mạnh hơn trước", "explanation": "Đúng. Mô hình không khớp nổi cả dữ liệu đã thấy, tức bias lớn. Dữ liệu cùng loại gấp đôi vẫn sẽ cho kết quả quanh 71 tới 72%.", "correct": true },
      { "text": "Tăng regularization", "explanation": "Regularization giảm variance và tăng bias, nên sẽ làm underfitting nặng thêm." },
      { "text": "Có leakage, vì hai con số quá gần nhau", "explanation": "Leakage làm điểm cao bất thường. Hai con số thấp và gần nhau là dấu hiệu kinh điển của bias lớn." }
    ]
  },
  {
    "id": "precision-rot-khi-deploy",
    "prompt": "Mô hình phát hiện gian lận có precision 92% và recall 80% trên tập test, nơi hai lớp được cân bằng 50/50. Chạy thật, recall vẫn khoảng 80% nhưng precision chỉ còn 10%. Nguyên nhân khả dĩ nhất?",
    "options": [
      { "text": "Kẻ gian đã đổi chiến thuật nên mô hình lỗi thời", "explanation": "Khi đó recall sẽ giảm trước tiên, vì mô hình bỏ sót kiểu gian lận mới. Recall ở đây vẫn giữ nguyên." },
      { "text": "Ngưỡng bị cấu hình sai trên server", "explanation": "Ngưỡng khác đi thì recall cũng thay đổi theo. Recall không đổi cho thấy ngưỡng vẫn như cũ." },
      { "text": "Gian lận ngoài đời hiếm hơn nhiều so với tập test, nên cùng FPR sinh ra rất nhiều báo động nhầm", "explanation": "Đúng. TPR và FPR không phụ thuộc tỉ lệ lớp nhưng precision thì có. Từ (7), 92% và 80% ứng với FPR khoảng 7%. Với tỉ lệ gian lận 1%, precision chỉ còn khoảng 10%.", "correct": true }
    ]
  },
  {
    "id": "scaler-truoc-khi-chia",
    "prompt": "Đồng nghiệp chạy `StandardScaler().fit_transform(X)` trên toàn bộ dữ liệu rồi mới `train_test_split`. Bạn góp ý, họ nói: \"có dùng nhãn đâu mà rò rỉ\". Phản hồi nào chính xác nhất?",
    "options": [
      { "text": "Vẫn là leakage: trung bình và độ lệch chuẩn đã chứa thông tin của tập test. Ảnh hưởng thường nhỏ với bộ chuẩn hóa, nhưng thói quen này gây hại lớn khi bước đó dùng nhãn hoặc khi dữ liệu thay đổi theo thời gian", "explanation": "Đúng. Nên đánh giá đúng mức độ, và sửa bằng cách đưa vào `Pipeline`. Với dữ liệu có xu hướng, thống kê của tương lai làm kết quả đẹp giả thấy rõ.", "correct": true },
      { "text": "Họ đúng, không dùng nhãn thì không phải leakage", "explanation": "Thông tin về phân phối đầu vào của tập test cũng là thông tin mà lúc triển khai bạn không có." },
      { "text": "Kết quả hoàn toàn vô giá trị và chắc chắn cao hơn thực tế rất nhiều", "explanation": "Nói quá. Với dữ liệu i.i.d. đủ lớn, trung bình của toàn bộ và của tập train gần như bằng nhau, nên sai lệch thường rất nhỏ." }
    ]
  },
  {
    "id": "chon-chi-so",
    "prompt": "Bác sĩ chỉ xem được 50 ca mỗi ngày trong 10.000 ca được chấm điểm, trong đó khoảng 40 ca có bệnh. Cần so sánh hai mô hình. Chỉ số nào sát nhất với giá trị thực tế?",
    "options": [
      { "text": "Accuracy tại ngưỡng 0,5", "explanation": "Luôn đoán \"không bệnh\" đã đạt 99,6%. Chỉ số này gần như không phân biệt được hai mô hình." },
      { "text": "ROC-AUC", "explanation": "AUC tính cả những thay đổi thứ hạng ở vị trí 3.000 hay 8.000, nơi không bác sĩ nào nhìn tới. Hai mô hình có cùng AUC vẫn có thể khác hẳn ở 50 ca đầu." },
      { "text": "Recall trong 50 ca có điểm cao nhất", "explanation": "Đúng. Nó đo trực tiếp số ca bệnh được tìm thấy với nguồn lực có thật. Precision trong 50 ca đầu cũng cho cùng thứ hạng.", "correct": true },
      { "text": "Cross-entropy trên tập train", "explanation": "Chỉ số trên tập train không cho biết khả năng tổng quát, và cross-entropy cũng không gắn với giới hạn 50 ca." }
    ]
  }
]
```

### Bài tập

Bỏ sót một giao dịch gian lận thiệt hại $c_{FN}$, chặn nhầm một giao dịch thật tốn $c_{FP}$. Với tập validation có nhãn $\mathbf{y}$: $(n)$ và xác suất dự đoán $\mathbf{p}$: $(n)$, tổng chi phí tại ngưỡng $\tau$ là

$$
\text{cost}(\tau) = c_{FP}\cdot FP(\tau) + c_{FN}\cdot FN(\tau)
$$

1. Chứng minh rằng nếu xác suất đáng tin, nên chặn khi $p > \dfrac{c_{FP}}{c_{FP} + c_{FN}}$.
2. Viết hàm `best_threshold(y, p, cost_fp, cost_fn)` tìm ngưỡng rẻ nhất trên validation với độ phức tạp $O(n \log n)$, xử lý đúng khi nhiều mẫu có cùng điểm.
3. So chi phí trên một tập test riêng với ngưỡng 0,5.

````solution title="Lời giải"
**Câu 1.** Với một giao dịch có xác suất gian lận $p$: nếu chặn, chi phí kỳ vọng là $(1 - p)\,c_{FP}$; nếu cho qua, là $p\,c_{FN}$. Chặn khi $(1 - p)\,c_{FP} < p\,c_{FN}$, tức $p > \frac{c_{FP}}{c_{FP} + c_{FN}}$.

**Câu 2.** Sắp xếp điểm giảm dần. Chặn $k$ mẫu đầu tiên thì $TP$ và $FP$ là hai tổng tích lũy, nên mọi giá trị $k$ được tính trong một lượt. Các mẫu có cùng điểm phải được chặn cùng nhau, nên chỉ xét $k$ tại vị trí cuối của mỗi nhóm điểm bằng nhau.

```python title="Ngưỡng rẻ nhất trong O(n log n)"
import numpy as np


def cost(
    y: np.ndarray, p: np.ndarray, tau: float, cost_fp: float, cost_fn: float
) -> float:
    """Tổng chi phí khi chặn mọi mẫu có p >= tau."""
    blocked = p >= tau
    fp = np.sum(blocked & (y == 0))
    fn = np.sum(~blocked & (y == 1))
    return float(cost_fp * fp + cost_fn * fn)


def best_threshold(
    y: np.ndarray, p: np.ndarray, cost_fp: float, cost_fn: float
) -> float:
    """Ngưỡng tau rẻ nhất, dùng với quy tắc p >= tau."""
    order = np.argsort(-p)  # điểm giảm dần
    p_sorted, y_sorted = p[order], y[order]
    # Phần tử k là số liệu khi chặn đúng k mẫu đầu, k = 0..n
    tp = np.concatenate([[0], np.cumsum(y_sorted == 1)])
    fp = np.concatenate([[0], np.cumsum(y_sorted == 0)])
    total = cost_fp * fp + cost_fn * (tp[-1] - tp)  # shape: (n + 1,)
    # k hợp lệ khi mẫu thứ k + 1 có điểm khác mẫu thứ k
    valid = np.concatenate([[True], p_sorted[1:] != p_sorted[:-1], [True]])
    k = int(np.argmin(np.where(valid, total, np.inf)))
    return float("inf") if k == 0 else float(p_sorted[k - 1])


def sample(rng: np.random.Generator, n: int) -> tuple[np.ndarray, ...]:
    """Xác suất đáng tin: nhãn được tung đúng theo p."""
    p = 1 / (1 + np.exp(-rng.normal(-4, 2, n))).round(3)
    return (rng.random(n) < p).astype(int), p


rng = np.random.default_rng(0)
y_val, p_val = sample(rng, 20_000)
y_test, p_test = sample(rng, 20_000)
c_fp, c_fn = 1.0, 20.0

tau = best_threshold(y_val, p_val, c_fp, c_fn)
found = cost(y_val, p_val, tau, c_fp, c_fn)
brute = min(cost(y_val, p_val, t, c_fp, c_fn) for t in np.unique(p_val))
print("khớp vét cạn:", np.isclose(found, brute))
print(f"ngưỡng tìm được {tau:.3f}, lý thuyết {c_fp / (c_fp + c_fn):.3f}")
for name, t in (("0,5", 0.5), ("tìm được", tau)):
    total = cost(y_test, p_test, t, c_fp, c_fn)
    print(f"chi phí test, ngưỡng {name}: {total:.0f}")
```

```output
khớp vét cạn: True
ngưỡng tìm được 0.044, lý thuyết 0.048
chi phí test, ngưỡng 0,5: 20904
chi phí test, ngưỡng tìm được: 8495
```

Ngưỡng tìm được không trùng hẳn với lý thuyết vì tập validation hữu hạn và đường chi phí khá phẳng quanh đáy. Khi mô hình **không** cho xác suất đáng tin (dữ liệu đã bị cân bằng lại, hoặc mô hình quá tự tin), công thức ở câu 1 sai, còn cách tìm trên validation vẫn dùng được.
````

### Mang theo sang bài sau

- So train với validation để biết sai số đến từ bias hay từ variance, rồi mới chọn cách sửa.
- Mọi bước có `fit` phải nằm trong pipeline. Cách chia dữ liệu phải giống lúc dùng thật.
- Lớp hiếm thì xem precision, recall và chi phí, đừng xem accuracy.

Hai mô hình vừa học đều cho ranh giới trơn và cần chuẩn hóa. [Cây quyết định và ensemble](/lesson/cay-quyet-dinh-va-ensemble) đi theo hướng hoàn toàn khác, và giảm variance bằng một mẹo rất đáng nhớ: lấy ý kiến của nhiều mô hình.
