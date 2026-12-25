## Trực giác

Ngân hàng của bạn vừa mua một bộ phát hiện gian lận. Tài liệu quảng cáo viết: phát hiện được 99% giao dịch gian lận, và chỉ báo động nhầm 1% giao dịch thật. Một giao dịch vừa bị báo động. Khả năng nó là gian lận là bao nhiêu?

Nhiều người trả lời 99%. Câu trả lời đúng phụ thuộc vào một con số mà quảng cáo không nhắc tới: gian lận hiếm tới đâu. Giả sử cứ 1.000 giao dịch có 1 giao dịch gian lận. Hãy đếm trên 100.000 giao dịch:

| | Bị báo động | Không báo động | Tổng |
|---|---|---|---|
| Gian lận | 99 | 1 | 100 |
| Thật | 999 | 98.901 | 99.900 |
| Tổng | 1.098 | 98.902 | 100.000 |

Trong 1.098 báo động chỉ có 99 vụ thật sự gian lận, tức khoảng **9%**. Bộ phát hiện không hề tệ. Chỉ là số giao dịch thật đông gấp 999 lần, nên 1% của chúng vẫn nhiều hơn hẳn 99% của số gian lận.

Hai câu hỏi sau nghe giống nhau nhưng rất khác:

- Nếu là gian lận, khả năng bị báo động là bao nhiêu? (99%)
- Nếu bị báo động, khả năng là gian lận là bao nhiêu? (9%)

**Định lý Bayes** là cách đi từ câu thứ nhất sang câu thứ hai. Xác suất là ngôn ngữ của mọi mô hình ML: bộ phân loại trả về xác suất, LLM chọn token theo xác suất, và loss cross-entropy cũng từ xác suất mà ra. Bài này dựng bộ công cụ đó từ đầu.

## Nền tảng toán học

### Biến ngẫu nhiên và phân phối

**Biến ngẫu nhiên** (random variable) $X$ là một đại lượng có giá trị phụ thuộc vào kết quả ngẫu nhiên. Có hai loại:

- **Rời rạc**, như số mặt ngửa hoặc nhãn lớp. Mỗi giá trị có xác suất $P(X = x) \ge 0$, và $\sum_x P(X = x) = 1$.
- **Liên tục**, như chiều cao hoặc thời gian phản hồi. Ta dùng **hàm mật độ** (probability density function, PDF) $p(x) \ge 0$, với $\int p(x)\,dx = 1$. Xác suất là diện tích dưới đường cong: $P(a \le X \le b) = \int_a^b p(x)\,dx$.

Mật độ **không phải** xác suất. Nó có thể lớn hơn 1, miễn là tổng diện tích bằng 1. Ta sẽ gặp lại chuyện này ở phần bẫy.

### Kỳ vọng và phương sai

**Kỳ vọng** (expectation) là trung bình có trọng số theo xác suất. **Phương sai** (variance) đo mức phân tán quanh kỳ vọng:

$$
\mathbb{E}[X] = \sum_x x\, P(X = x),
\qquad
\operatorname{Var}(X) = \mathbb{E}\bigl[(X - \mathbb{E}[X])^2\bigr] = \mathbb{E}[X^2] - \mathbb{E}[X]^2
\tag{1}
$$

- Với biến vô hướng, cả hai đều là vô hướng. Biến liên tục thay tổng bằng tích phân.
- **Độ lệch chuẩn** $\sigma = \sqrt{\operatorname{Var}(X)}$ có cùng đơn vị với $X$, nên dễ diễn giải hơn.

Các quy tắc hay dùng, với $a, b$ là hằng số:

$$
\begin{aligned}
\mathbb{E}[aX + bY] &= a\,\mathbb{E}[X] + b\,\mathbb{E}[Y] \\
\operatorname{Var}(aX + b) &= a^2 \operatorname{Var}(X) \\
\operatorname{Var}(X + Y) &= \operatorname{Var}(X) + \operatorname{Var}(Y) + 2\operatorname{Cov}(X, Y)
\end{aligned}
\tag{2}
$$

Dòng đầu luôn đúng, kể cả khi $X$ và $Y$ phụ thuộc nhau. Ở dòng cuối, **hiệp phương sai** (covariance) $\operatorname{Cov}(X, Y) = \mathbb{E}[(X - \mathbb{E}[X])(Y - \mathbb{E}[Y])]$ bằng 0 khi hai biến độc lập.

Hệ quả quan trọng: trung bình của $n$ mẫu độc lập, mỗi mẫu có phương sai $\sigma^2$, có phương sai $\sigma^2 / n$. Độ lệch chuẩn của trung bình đó, gọi là **standard error**, là $\sigma / \sqrt{n}$. Muốn sai số giảm một nửa thì cần gấp **bốn** lần dữ liệu. Quy luật này chi phối từ A/B test tới độ nhiễu của gradient trong mini-batch.

### Phân phối Gauss

$$
\mathcal{N}(x; \mu, \sigma^2) = \frac{1}{\sqrt{2\pi\sigma^2}} \exp\!\left( -\frac{(x - \mu)^2}{2\sigma^2} \right)
\tag{3}
$$

- $x, \mu, \sigma$: vô hướng, $\sigma > 0$. $\mu$ là kỳ vọng, $\sigma^2$ là phương sai.
- Khoảng 68% giá trị nằm trong $\mu \pm \sigma$, và 95% nằm trong $\mu \pm 2\sigma$.

Phân phối Gauss xuất hiện khắp nơi nhờ **định lý giới hạn trung tâm**: trung bình của nhiều đại lượng độc lập, có phương sai hữu hạn, xấp xỉ Gauss dù từng đại lượng không phải Gauss. Với dữ liệu $d$ chiều, $\boldsymbol{\mu}$ có shape $(d)$ và phương sai được thay bằng **ma trận hiệp phương sai** $\boldsymbol{\Sigma}$ shape $(d \times d)$.

### Xác suất có điều kiện

$P(A \mid B)$ là xác suất của $A$ khi đã biết $B$ xảy ra. Ta thu hẹp thế giới về những trường hợp có $B$, rồi xem $A$ chiếm bao nhiêu phần:

$$
P(A \mid B) = \frac{P(A, B)}{P(B)},
\qquad
P(A, B) = P(A \mid B)\,P(B) = P(B \mid A)\,P(A)
\tag{4}
$$

- $P(A, B)$: xác suất cả hai cùng xảy ra. Cần $P(B) > 0$.
- Trong bảng trên, $P(\text{alarm} \mid \text{fraud}) = 99/100$ được đọc theo hàng, còn $P(\text{fraud} \mid \text{alarm}) = 99/1098$ được đọc theo cột.

$A$ và $B$ **độc lập** khi biết $B$ không làm thay đổi gì về $A$: $P(A \mid B) = P(A)$, tương đương $P(A, B) = P(A)P(B)$.

### Định lý Bayes

Hai cách viết $P(A, B)$ trong (4) bằng nhau. Chia cho $P(B)$ là xong:

$$
P(H \mid D) = \frac{P(D \mid H)\, P(H)}{P(D)},
\qquad
P(D) = \sum_{k} P(D \mid H_k)\, P(H_k)
\tag{5}
$$

- $H$ là giả thuyết (giao dịch gian lận), $D$ là dữ liệu quan sát được (có báo động).
- $P(H)$: **prior**, niềm tin trước khi thấy dữ liệu, ở đây là $0.001$.
- $P(D \mid H)$: **likelihood**, dữ liệu hợp với giả thuyết tới đâu, ở đây là $0.99$.
- $P(D)$: **evidence**, tổng trên mọi giả thuyết, đóng vai trò chuẩn hóa để các xác suất cộng lại bằng 1.
- $P(H \mid D)$: **posterior**, niềm tin sau khi thấy dữ liệu.

Thay số: $\dfrac{0.99 \cdot 0.001}{0.99 \cdot 0.001 + 0.01 \cdot 0.999} \approx 0.090$, đúng với phép đếm.

### Dạng odds: cập nhật bằng một phép nhân

**Odds** của một sự kiện là $P / (1 - P)$. Viết (5) cho $H$ và cho phủ định của nó $\bar{H}$ rồi chia hai vế, $P(D)$ biến mất:

$$
\frac{P(H \mid D)}{P(\bar{H} \mid D)}
= \frac{P(H)}{P(\bar{H})}
\cdot
\frac{P(D \mid H)}{P(D \mid \bar{H})}
\tag{6}
$$

Odds sau bằng odds trước nhân với **likelihood ratio**. Ở ví dụ này, likelihood ratio là $0.99 / 0.01 = 99$: một báo động làm odds tăng 99 lần. Bằng chứng rất mạnh, nhưng xuất phát từ odds $1/999$ nên chỉ tới $99/999$, khoảng 0,099. Nếu có thêm một báo động **độc lập** từ hệ thống khác cùng chất lượng, ta nhân tiếp với 99, được odds khoảng 9,8, tức xác suất 91%.

Lấy log hai vế thì phép nhân thành phép cộng. Đây chính là dạng của [hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy): mỗi đặc trưng cộng thêm một lượng bằng chứng vào log-odds.

## Trực quan hóa và video

![Ba thanh ngang. Thanh gian lận: 99 trong 100 bị báo động. Thanh giao dịch thật: 999 trong 99.900 bị báo động nhầm. Thanh thứ ba: trong 1.098 báo động, 9% là gian lận và 91% là báo động nhầm.](/images/bayes-tan-suat.svg)

Hai thanh trên vẽ theo tỉ lệ bên trong mỗi nhóm, còn thanh dưới gộp hai phần được tô màu. Khi gặp bài toán Bayes khó hình dung, hãy đổi xác suất thành **số đếm trên 100.000 trường hợp** như hình này. Cách đó gần như loại bỏ mọi nhầm lẫn.

**Tự thử** với hàm `posterior` ở phần code:

1. Giảm tỉ lệ báo động nhầm từ 1% xuống 0,1%. Posterior tăng lên bao nhiêu? So với việc nâng tỉ lệ phát hiện từ 99% lên 99,9%.
2. Đổi prior thành 0,5. Khi nào thì câu trả lời "99%" theo trực giác lại đúng?
3. Mở [mô phỏng MLE và MAP](/playground?id=probability-mle-map), bấm +1 vài lần và xem posterior dịch chuyển sau mỗi quan sát.

### Video tham khảo

```video
{
  "title": "Bayes theorem, the geometry of changing beliefs",
  "source": "3Blue1Brown",
  "youtubeId": "HZGCoVF3YvM",
  "searchQuery": "3Blue1Brown Bayes theorem the geometry of changing beliefs"
}
```

```video
{
  "title": "Naive Bayes, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "O2L2Uv9pdDA",
  "searchQuery": "StatQuest Naive Bayes Clearly Explained"
}
```

```video
{
  "title": "But what is the Central Limit Theorem?",
  "source": "3Blue1Brown",
  "youtubeId": "zeJD6dqJ5lo",
  "searchQuery": "3Blue1Brown but what is the central limit theorem"
}
```

## Code thực hành

### Bayes bằng công thức và bằng mô phỏng

```python title="Công thức (5), kiểm chứng bằng cách đếm"
import numpy as np


def posterior(prior: float, hit_rate: float, false_alarm: float) -> float:
    """P(gian lận | báo động) theo định lý Bayes."""
    evidence = hit_rate * prior + false_alarm * (1 - prior)  # P(D)
    return hit_rate * prior / evidence


one = posterior(prior=0.001, hit_rate=0.99, false_alarm=0.01)
# Posterior của lần trước trở thành prior của lần sau
two = posterior(prior=one, hit_rate=0.99, false_alarm=0.01)
print(f"một báo động: {one:.3f}")
print(f"hai báo động độc lập: {two:.3f}")

# Mô phỏng 5 triệu giao dịch rồi đếm, không dùng công thức
rng = np.random.default_rng(0)
n = 5_000_000
fraud = rng.random(n) < 0.001  # shape: (n,), kiểu bool
alarm_rate = np.where(fraud, 0.99, 0.01)  # tỉ lệ báo động theo từng loại
alarm = rng.random(n) < alarm_rate
print(f"đếm từ mô phỏng: {fraud[alarm].mean():.3f}")
```

```output
một báo động: 0.090
hai báo động độc lập: 0.908
đếm từ mô phỏng: 0.090
```

`fraud[alarm].mean()` đọc đúng như định nghĩa của xác suất có điều kiện: chỉ giữ các giao dịch bị báo động, rồi xem bao nhiêu phần là gian lận.

### Kỳ vọng, phương sai và standard error

```python title="Sai số của trung bình giảm theo căn n"
import numpy as np

faces = np.arange(1, 7)  # xúc xắc 6 mặt, shape: (6,)
probs = np.full(6, 1 / 6)  # xác suất từng mặt
mean = np.sum(faces * probs)  # E[X], công thức (1)
variance = np.sum(faces**2 * probs) - mean**2  # E[X^2] - E[X]^2
print(f"E[X] = {mean:.3f}, Var(X) = {variance:.3f}")

rng = np.random.default_rng(0)
for n in (25, 100, 400):
    rolls = rng.integers(1, 7, size=(20_000, n))  # 20.000 thí nghiệm
    averages = rolls.mean(axis=1)  # mỗi thí nghiệm một trung bình
    theory = np.sqrt(variance / n)  # sigma / sqrt(n)
    print(f"n = {n:3d}: đo được {averages.std():.3f}, "
          f"lý thuyết {theory:.3f}")
```

```output
E[X] = 3.500, Var(X) = 2.917
n =  25: đo được 0.342, lý thuyết 0.342
n = 100: đo được 0.171, lý thuyết 0.171
n = 400: đo được 0.085, lý thuyết 0.085
```

Mỗi lần $n$ tăng bốn lần, sai số giảm một nửa.

### Mật độ Gauss, đối chiếu với SciPy

```python title="Công thức (3)"
import numpy as np
from scipy.stats import norm


def gaussian_pdf(x: np.ndarray, mu: float, sigma: float) -> np.ndarray:
    """Mật độ của N(mu, sigma^2) tại từng phần tử của x."""
    z = (x - mu) / sigma  # cách kỳ vọng mấy độ lệch chuẩn
    return np.exp(-0.5 * z**2) / (sigma * np.sqrt(2 * np.pi))


x = np.linspace(-3, 3, 7)  # shape: (7,)
mine = gaussian_pdf(x, mu=0.0, sigma=1.0)
print(mine.round(4))
print("khớp SciPy:", np.allclose(mine, norm.pdf(x)))

# Xác suất là diện tích, lấy từ hàm phân phối tích lũy (CDF)
for k in (1, 2, 3):
    print(f"trong {k} sigma: {norm.cdf(k) - norm.cdf(-k):.4f}")
```

```output
[0.0044 0.054  0.242  0.3989 0.242  0.054  0.0044]
khớp SciPy: True
trong 1 sigma: 0.6827
trong 2 sigma: 0.9545
trong 3 sigma: 0.9973
```

### Naive Bayes từ đầu

**Naive Bayes** áp dụng (5) để phân loại văn bản. Chữ "naive" (ngây thơ) nằm ở giả định: khi đã biết lớp, các từ xuất hiện độc lập với nhau. Khi đó likelihood của cả văn bản là tích likelihood của từng từ, và ta cộng log thay vì nhân:

$$
\ln P(c \mid \mathbf{x}) = \ln P(c) + \sum_{j=1}^{V} x_j \ln P(w_j \mid c) + \text{const}
\tag{7}
$$

- $\mathbf{x}$: $(V)$, số lần xuất hiện của từng từ, $V$ là cỡ từ điển. $c$ là lớp, $w_j$ là từ thứ $j$.
- Hằng số không phụ thuộc $c$, nên không ảnh hưởng tới việc chọn lớp.

```python title="Lọc spam, đối chiếu với scikit-learn"
import numpy as np
from sklearn.naive_bayes import MultinomialNB


class NaiveBayes:
    """Naive Bayes cho dữ liệu đếm từ, có làm trơn Laplace."""

    def fit(self, X: np.ndarray, y: np.ndarray) -> "NaiveBayes":
        """X: (n, V) số lần xuất hiện, y: (n,) nhãn lớp 0..C-1."""
        classes = np.unique(y)
        priors = np.array([np.mean(y == c) for c in classes])  # (C,)
        counts = np.stack([X[y == c].sum(axis=0) for c in classes])
        counts = counts + 1.0  # Laplace: không từ nào có xác suất 0
        self.log_prior = np.log(priors)  # shape: (C,)
        totals = counts.sum(axis=1, keepdims=True)  # shape: (C, 1)
        self.log_word = np.log(counts / totals)  # shape: (C, V)
        return self

    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        """Posterior của từng lớp, shape: (n, C)."""
        scores = self.log_prior + X @ self.log_word.T  # công thức (7)
        scores -= scores.max(axis=1, keepdims=True)  # tránh exp về 0 hết
        weights = np.exp(scores)
        return weights / weights.sum(axis=1, keepdims=True)


# Cột: "khuyến mãi", "miễn phí", "họp", "báo cáo"
X = np.array([[2, 1, 0, 0], [1, 2, 0, 0], [0, 0, 2, 1], [0, 1, 1, 2],
              [0, 0, 1, 1]])
y = np.array([1, 1, 0, 0, 0])  # 1 là spam
new = np.array([[1, 1, 0, 0], [0, 1, 1, 0]])  # hai email mới

mine = NaiveBayes().fit(X, y).predict_proba(new)
print("P(spam):", mine[:, 1].round(3))
reference = MultinomialNB(alpha=1.0).fit(X, y).predict_proba(new)
print("khớp sklearn:", np.allclose(mine, reference))
```

```output
P(spam): [0.9   0.311]
khớp sklearn: True
```

Email thứ hai có cả "miễn phí" lẫn "họp". Mô hình nghiêng về không spam vì "họp" chưa từng xuất hiện trong spam. Không có dòng `+ 1.0`, từ "họp" sẽ cho spam xác suất đúng bằng 0, và không bằng chứng nào khác lật lại được.

## Bẫy thường gặp trong production

### Quên base rate khi báo cáo chất lượng

Mô hình "chính xác 99,9%" trên dữ liệu có 0,1% gian lận có thể chỉ là mô hình luôn trả lời "không gian lận". Ngược lại, đội vận hành nhận 1.098 báo động mỗi ngày mà 91% là nhầm sẽ sớm bỏ qua tất cả. Hãy báo cáo **precision** (chính là $P(\text{fraud} \mid \text{alarm})$) và **recall** (là $P(\text{alarm} \mid \text{fraud})$), đo trên dữ liệu có tỉ lệ gian lận **đúng như thực tế**.

### Cân bằng dữ liệu rồi dùng xác suất như thật

Để dễ huấn luyện, người ta thường lấy bớt mẫu âm cho tới khi hai lớp ngang nhau. Khi đó mô hình học với prior 0,5, và xác suất nó trả về bị thổi phồng rất nhiều so với thực tế. Thứ hạng giữa các giao dịch vẫn dùng được, nhưng mọi quyết định dựa trên con số, như "chặn khi xác suất trên 80%" hay "thiệt hại kỳ vọng = xác suất × số tiền", đều sai. Bài tập cuối bài hiệu chỉnh việc này bằng công thức (6).

### Nhân nhiều xác suất nhỏ thành 0

```python title="Tràn dưới (underflow) và cách chữa bằng log"
import numpy as np

word_probs = np.full(500, 0.01)  # văn bản 500 từ, mỗi từ P = 0,01
print("tích:", np.prod(word_probs))  # 1e-1000, dưới ngưỡng float64
print("tổng log:", np.sum(np.log(word_probs)).round(1))

# Chuyển hai điểm log về xác suất
log_scores = np.array([-2302.6, -2300.6])
shifted = log_scores - log_scores.max()  # trừ max, tỉ lệ không đổi
probs = np.exp(shifted) / np.exp(shifted).sum()
print("xác suất:", probs.round(3))
```

```output
tích: 0.0
tổng log: -2302.6
xác suất: [0.119 0.881]
```

Số dương nhỏ nhất của `float64` cỡ $10^{-324}$. Làm việc với log từ đầu tới cuối, và chỉ quay về xác suất sau khi đã trừ giá trị lớn nhất. Mẹo trừ max này nằm trong mọi cài đặt softmax.

### Coi các bằng chứng liên quan nhau là độc lập

Hai luật chống gian lận cùng dựa trên địa chỉ IP thường báo động cùng nhau. Nhân likelihood ratio của cả hai sẽ đếm một bằng chứng hai lần, đẩy posterior từ 9% lên 91% một cách vô căn cứ. Đây cũng là lý do Naive Bayes thường **xếp hạng** ổn nhưng trả về xác suất quá tự tin, sát 0 hoặc sát 1. Trước khi kết hợp tín hiệu, hãy đo tương quan giữa chúng **trong từng lớp**.

### Nhầm mật độ với xác suất

`norm.pdf(0, scale=0.1)` trả về khoảng 3,99. Đây không phải lỗi, vì mật độ có đơn vị là "một phần đơn vị của $x$" và thay đổi khi bạn đổi mét sang milimét. Đừng đặt ngưỡng kiểu `pdf < 0.05` để phát hiện bất thường. Hãy dùng xác suất đuôi từ CDF, hoặc khoảng cách tính theo số độ lệch chuẩn.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "precision-tut",
    "prompt": "Bộ phát hiện gian lận đạt precision 60% trên tập test có 10% gian lận. Khi triển khai, precision chỉ còn khoảng 1,5%, còn recall và tỉ lệ báo động nhầm đo lại vẫn như cũ. Giải thích nào hợp lý nhất?",
    "options": [
      { "text": "Mô hình bị overfit vào tập test", "explanation": "Nếu overfit thì recall hoặc tỉ lệ báo động nhầm cũng phải xấu đi trên dữ liệu thật, nhưng hai số này không đổi." },
      { "text": "Tỉ lệ gian lận thật thấp hơn 10% rất nhiều", "explanation": "Đúng. Recall và tỉ lệ báo động nhầm là xác suất có điều kiện theo lớp nên không đổi khi prior đổi. Precision là posterior, phụ thuộc trực tiếp vào prior: ở mức khoảng 0,1% gian lận, precision rơi xuống còn cỡ 1%.", "correct": true },
      { "text": "Ngưỡng quyết định đã bị ai đó thay đổi", "explanation": "Đổi ngưỡng làm recall và tỉ lệ báo động nhầm thay đổi theo. Ở đây cả hai vẫn như cũ." },
      { "text": "Dữ liệu triển khai có nhiều nhiễu hơn", "explanation": "Nhiễu làm hai lớp khó tách hơn, tức recall giảm hoặc báo động nhầm tăng. Quan sát không cho thấy điều đó." }
    ]
  },
  {
    "id": "ab-test-mau",
    "prompt": "A/B test với 10.000 người mỗi nhóm có standard error quá lớn, và sếp muốn khoảng tin cậy hẹp đi 3 lần. Cần khoảng bao nhiêu người mỗi nhóm?",
    "options": [
      { "text": "30.000", "explanation": "Tăng 3 lần dữ liệu chỉ làm sai số giảm $\\sqrt{3} \\approx 1.73$ lần." },
      { "text": "90.000", "explanation": "Đúng. Sai số tỉ lệ với $1/\\sqrt{n}$, nên muốn giảm 3 lần phải tăng $n$ lên $3^2 = 9$ lần.", "correct": true },
      { "text": "17.300", "explanation": "Con số này tăng $\\sqrt{3}$ lần, tức áp dụng căn bậc hai ngược chiều. Sai số chỉ giảm khoảng 1,3 lần." },
      { "text": "Không thể, vì sai số phụ thuộc phương sai chứ không phụ thuộc $n$", "explanation": "Phương sai của từng người thì cố định, nhưng phương sai của trung bình là $\\sigma^2/n$." }
    ]
  },
  {
    "id": "hai-model",
    "prompt": "Hai mô hình huấn luyện trên cùng dữ liệu, cùng đặc trưng, đều báo gian lận cho một giao dịch. Mỗi báo động riêng lẻ cho posterior 9%. Nên kết luận gì?",
    "options": [
      { "text": "Khoảng 91%, vì nhân likelihood ratio hai lần", "explanation": "Phép nhân này chỉ đúng khi hai báo động độc lập trong từng lớp. Hai mô hình giống nhau thường sai trên cùng một giao dịch." },
      { "text": "18%, vì cộng hai xác suất", "explanation": "Posterior không cộng được. Làm vậy với 12 mô hình sẽ cho hơn 100%." },
      { "text": "Từ 9% trở lên nhưng có thể thấp hơn 91% nhiều; phải đo tỉ lệ thật khi cả hai cùng báo động", "explanation": "Đúng. Báo động thứ hai chỉ thêm phần thông tin mà báo động đầu chưa có. Nếu hai mô hình gần như trùng nhau, nó gần như không thêm gì.", "correct": true }
    ]
  },
  {
    "id": "pdf-lon-hon-1",
    "prompt": "Bạn khớp phân phối Gauss cho độ trễ tính bằng giây và thấy mật độ tại kỳ vọng là 8. Đồng nghiệp nói code sai vì xác suất không thể vượt 1. Đánh giá thế nào?",
    "options": [
      { "text": "Đồng nghiệp đúng, cần chia mật độ cho tổng của chúng", "explanation": "Mật độ đã được chuẩn hóa để tích phân bằng 1. Chia tiếp sẽ làm nó sai." },
      { "text": "Mật độ bằng 8 là bình thường khi $\\sigma$ khoảng 0,05 giây", "explanation": "Đúng. Đỉnh của Gauss là $1/(\\sigma\\sqrt{2\\pi})$, với $\\sigma = 0.05$ được khoảng 7,98. Diện tích dưới đường cong vẫn bằng 1.", "correct": true },
      { "text": "Độ trễ phải là biến rời rạc nên không dùng được mật độ", "explanation": "Thời gian là đại lượng liên tục, dùng mật độ là phù hợp." }
    ]
  }
]
```

### Bài tập

Tỉ lệ gian lận thật là $\pi = 0.001$. Để huấn luyện, bạn lấy bớt mẫu âm cho tới khi tỉ lệ gian lận là $\pi_s = 0.5$. Mô hình trả về $p_s$, xác suất đúng trong "thế giới cân bằng" đó.

Dùng dạng odds (6), viết hàm `correct_prior(p_s, train_prior, true_prior)` trả về xác suất đúng ngoài thực tế. Giao dịch được chấm $p_s = 0.99$ thật ra có bao nhiêu phần trăm khả năng gian lận?

````solution title="Lời giải"
Việc lấy bớt mẫu âm **ngẫu nhiên** chỉ đổi prior, không đổi likelihood ratio, vì đặc trưng trong từng lớp vẫn có phân phối như cũ. Theo (6), odds trong mỗi thế giới bằng odds của prior nhân với cùng một likelihood ratio. Chia hai biểu thức cho nhau:

$$
\frac{p}{1 - p} = \frac{p_s}{1 - p_s} \cdot \frac{\pi / (1 - \pi)}{\pi_s / (1 - \pi_s)}
$$

```python title="Hiệu chỉnh xác suất sau khi lấy bớt mẫu âm"
import numpy as np


def odds(p: np.ndarray | float) -> np.ndarray | float:
    return p / (1 - p)


def correct_prior(
    p_s: np.ndarray, train_prior: float, true_prior: float
) -> np.ndarray:
    """Đổi xác suất từ prior lúc huấn luyện sang prior thật."""
    adjusted = odds(p_s) * odds(true_prior) / odds(train_prior)
    return adjusted / (1 + adjusted)  # đổi odds về xác suất


scores = np.array([0.5, 0.9, 0.99, 0.999])
print(correct_prior(scores, train_prior=0.5, true_prior=0.001).round(4))

# Kiểm chứng: x ~ N(2, 1) nếu gian lận, x ~ N(0, 1) nếu là giao dịch thật
rng = np.random.default_rng(0)
n = 4_000_000
fraud = rng.random(n) < 0.001
x = rng.normal(loc=2.0 * fraud)  # shape: (n,)
p_s = 1 / (1 + np.exp(-(2 * x - 2)))  # posterior đúng khi prior là 0,5
p = correct_prior(p_s, 0.5, 0.001)
group = (p_s > 0.98) & (p_s < 0.995)  # các giao dịch điểm cao
print(f"mô hình nói:       {p_s[group].mean():.3f}")
print(f"sau hiệu chỉnh:    {p[group].mean():.3f}")
print(f"tỉ lệ thật khi đếm: {fraud[group].mean():.3f}")
```

```output
[0.001  0.0089 0.0902 0.5   ]
mô hình nói:       0.987
sau hiệu chỉnh:    0.077
tỉ lệ thật khi đếm: 0.076
```

Điểm 0,99 thật ra chỉ ứng với khoảng 9%. Đây đúng là con số ở đầu bài, vì $p_s = 0.99$ trong thế giới cân bằng tương đương likelihood ratio bằng 99. Trong mô phỏng, $2x - 2$ là log của likelihood ratio giữa hai phân phối Gauss.
````

### Mang theo sang bài sau

- $P(A \mid B)$ và $P(B \mid A)$ là hai câu hỏi khác nhau. Prior là cầu nối giữa chúng.
- Posterior của hôm nay là prior của ngày mai.
- Tính trên thang log, và chỉ quay về xác suất ở bước cuối.

Bài tiếp theo, [Ước lượng tham số bằng MLE và MAP](/lesson/uoc-luong-mle-va-map), lật ngược câu hỏi: đã có dữ liệu, tham số nào của mô hình giải thích nó tốt nhất?
