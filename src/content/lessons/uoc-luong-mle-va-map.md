## Trực giác

Một sàn thương mại điện tử muốn xếp hạng ba sản phẩm theo tỉ lệ khách hài lòng:

| Sản phẩm | Số đánh giá | Hài lòng | Tỉ lệ |
|---|---|---|---|
| A | 3 | 3 | 100% |
| B | 200 | 190 | 95% |
| C | 50 | 45 | 90% |

Xếp theo tỉ lệ thì A đứng đầu. Nhưng nếu phải chọn quà cho một người quan trọng, bạn chọn A hay B? Hầu hết mọi người chọn B, vì ba đánh giá chưa nói lên điều gì. Có thể đó là ba người bạn của người bán.

Trực giác đó có thể viết thành toán. Mỗi sản phẩm có một "tỉ lệ hài lòng thật" $\theta$ mà ta không nhìn thấy. Ta chỉ thấy dữ liệu sinh ra từ nó, và phải **ước lượng** $\theta$. Có hai cách:

1. **MLE** (Maximum Likelihood Estimation, ước lượng hợp lý cực đại): chọn $\theta$ khiến dữ liệu đã thấy có khả năng xảy ra cao nhất. Với sản phẩm A, đó là $\theta = 1$.
2. **MAP** (Maximum A Posteriori, ước lượng hậu nghiệm cực đại): cũng vậy, nhưng cân thêm niềm tin có từ trước. Ta biết sản phẩm trên sàn thường có tỉ lệ hài lòng quanh 80%, nên ba đánh giá không đủ để tin vào con số 100%.

Hai cách này không chỉ dùng để xếp hạng sản phẩm. Loss MSE, loss cross-entropy và regularization L2 đều là MLE hoặc MAP dưới một cái tên khác. Sau bài này, bạn sẽ biết chúng từ đâu mà ra thay vì phải thuộc lòng.

## Nền tảng toán học

### Likelihood: đọc cùng một công thức theo chiều khác

Có dữ liệu $\mathcal{D} = \{x_1, \dots, x_n\}$, giả sử các mẫu **độc lập và cùng phân phối** (i.i.d.). Xác suất (hoặc mật độ) của cả bộ dữ liệu là tích của từng mẫu:

$$
L(\theta) = p(\mathcal{D} \mid \theta) = \prod_{i=1}^{n} p(x_i \mid \theta)
\tag{1}
$$

- $\theta$: tham số cần tìm, ở đây là vô hướng. $n$ là số mẫu.
- Khi cố định $\theta$ và để $x$ thay đổi, $p(x \mid \theta)$ là một phân phối. Khi cố định dữ liệu và để $\theta$ thay đổi, cũng biểu thức đó gọi là **likelihood** (độ hợp lý).
- Likelihood **không** phải là phân phối xác suất của $\theta$: tích phân của nó theo $\theta$ không cần bằng 1.

Tích của nhiều số nhỏ sẽ tràn dưới, như ta thấy ở [bài trước](/lesson/xac-suat-va-bayes). Vì $\ln$ là hàm tăng nên lấy log không đổi vị trí của đỉnh, và tích thành tổng:

$$
\ell(\theta) = \sum_{i=1}^{n} \ln p(x_i \mid \theta),
\qquad
\hat{\theta}_{\text{MLE}} = \operatorname*{arg\,max}_{\theta}\, \ell(\theta)
\tag{2}
$$

Trong ML ta quen **cực tiểu hóa**, nên thường viết thành **negative log-likelihood** (NLL): $-\ell(\theta)$.

### MLE cho đồng xu (Bernoulli)

Mỗi mẫu $x_i \in \{0, 1\}$, với $P(x_i = 1) = \theta$. Gọi $k = \sum_i x_i$ là số lần ra 1:

$$
\ell(\theta) = k \ln\theta + (n - k)\ln(1 - \theta)
\tag{3}
$$

Cho đạo hàm bằng 0: $\dfrac{k}{\theta} - \dfrac{n - k}{1 - \theta} = 0$, giải ra $\hat{\theta}_{\text{MLE}} = k / n$. Tỉ lệ đếm được chính là MLE. Tính đạo hàm bậc hai sẽ thấy nó luôn âm, nên đây đúng là đỉnh chứ không phải đáy.

Nhìn lại (3): đổi dấu và chia cho $n$, ta được đúng **binary cross-entropy**. Huấn luyện bộ phân loại bằng cross-entropy là làm MLE.

### MLE cho phân phối Gauss

Với $x_i \sim \mathcal{N}(\mu, \sigma^2)$, log-likelihood là

$$
\ell(\mu, \sigma^2) = -\frac{n}{2}\ln(2\pi\sigma^2) - \frac{1}{2\sigma^2}\sum_{i=1}^{n}(x_i - \mu)^2
\tag{4}
$$

Cho hai đạo hàm riêng bằng 0:

$$
\hat{\mu} = \frac{1}{n}\sum_{i=1}^{n} x_i,
\qquad
\hat{\sigma}^2 = \frac{1}{n}\sum_{i=1}^{n}(x_i - \hat{\mu})^2
\tag{5}
$$

- $\mu, \sigma^2, \hat{\mu}, \hat{\sigma}^2$: vô hướng.

$\hat{\sigma}^2$ hơi nhỏ hơn thực tế: kỳ vọng của nó là $\frac{n-1}{n}\sigma^2$, vì $\hat{\mu}$ được chọn để nằm gần dữ liệu nhất. Đó là lý do có phiên bản chia cho $n - 1$. MLE là cách chọn tham số hợp lý, nhưng không hứa rằng kết quả không bị lệch.

### Vì sao hồi quy dùng MSE

Giả sử nhãn bằng dự đoán tuyến tính cộng nhiễu Gauss: $y_i = \mathbf{x}_i^\top\mathbf{w} + \varepsilon_i$, với $\varepsilon_i \sim \mathcal{N}(0, \sigma^2)$. Áp dụng (4) với $\mu$ là $\mathbf{x}_i^\top\mathbf{w}$, chỉ số hạng thứ hai phụ thuộc $\mathbf{w}$:

$$
\hat{\mathbf{w}}_{\text{MLE}}
= \operatorname*{arg\,min}_{\mathbf{w}} \sum_{i=1}^{n} (y_i - \mathbf{x}_i^\top \mathbf{w})^2
= \operatorname*{arg\,min}_{\mathbf{w}} \lVert \mathbf{y} - \mathbf{X}\mathbf{w} \rVert_2^2
\tag{6}
$$

- $\mathbf{X}$: $(n \times d)$, $\mathbf{x}_i$: $(d)$ là hàng $i$ viết dạng cột, $\mathbf{w}$: $(d)$, $\mathbf{y}$: $(n)$.

Vậy chọn MSE là ngầm giả định nhiễu có dạng Gauss. Nếu nhiễu có đuôi dày (phân phối Laplace), cùng cách làm cho ra sai số tuyệt đối MAE. **Mỗi hàm loss là một giả định về nhiễu.**

### MAP: thêm prior

Theo định lý Bayes, posterior tỉ lệ với likelihood nhân prior. MAP tìm đỉnh của posterior:

$$
\hat{\theta}_{\text{MAP}}
= \operatorname*{arg\,max}_{\theta}\, p(\theta \mid \mathcal{D})
= \operatorname*{arg\,max}_{\theta}\, \bigl[\, \ell(\theta) + \ln p(\theta) \,\bigr]
\tag{7}
$$

Evidence $p(\mathcal{D})$ biến mất vì không phụ thuộc $\theta$. So với (2), MAP chỉ thêm đúng một số hạng $\ln p(\theta)$. Nếu prior phẳng, tức không ưu tiên giá trị nào, MAP trùng với MLE.

### Prior như dữ liệu ảo

Prior tiện nhất cho $\theta \in [0, 1]$ là **phân phối Beta**, có mật độ tỉ lệ với $\theta^{\alpha - 1}(1 - \theta)^{\beta - 1}$. Dạng này giống hệt likelihood của Bernoulli, nên posterior vẫn là Beta (prior như vậy gọi là **liên hợp**, conjugate).

Để dễ đọc, ta mô tả prior bằng hai con số: $m$ là tỉ lệ ta tin trước, và $s$ là độ mạnh của niềm tin. Đặt $\alpha = 1 + sm$ và $\beta = 1 + s(1 - m)$. Khi đó (7) cho

$$
\hat{\theta}_{\text{MAP}} = \frac{s\,m + k}{s + n}
= \frac{s}{s + n}\, m + \frac{n}{s + n}\, \hat{\theta}_{\text{MLE}}
\tag{8}
$$

- $m \in [0, 1]$, $s \ge 0$, $k$, $n$: vô hướng.

Đọc bằng lời: prior tương đương với $s$ **quan sát ảo** có trung bình $m$, trộn chung với $n$ quan sát thật. Với $n$ nhỏ, prior giữ ước lượng khỏi đi quá xa. Với $n$ lớn, dữ liệu lấn át. Công thức này cũng đúng khi ước lượng trung bình $\mu$ của Gauss đã biết $\sigma$, với prior $\mathcal{N}(m, \sigma^2 / s)$.

### Regularization L2 chính là MAP

Quay lại hồi quy và đặt prior $\mathbf{w} \sim \mathcal{N}(\mathbf{0}, \tau^2\mathbf{I})$: ta tin rằng các trọng số nhỏ. Khi đó $\ln p(\mathbf{w}) = -\frac{1}{2\tau^2}\lVert \mathbf{w} \rVert_2^2 + \text{const}$, và (7) thành

$$
\hat{\mathbf{w}}_{\text{MAP}}
= \operatorname*{arg\,min}_{\mathbf{w}}
\lVert \mathbf{y} - \mathbf{X}\mathbf{w} \rVert_2^2 + \lambda \lVert \mathbf{w} \rVert_2^2,
\qquad
\lambda = \frac{\sigma^2}{\tau^2}
\tag{9}
$$

- $\mathbf{I}$: $(d \times d)$; $\tau$, $\sigma$, $\lambda$: vô hướng.

Đây đúng là **ridge regression**. Giá trị $\lambda$ cũng có nghĩa: nhiễu càng lớn hoặc càng tin trọng số nhỏ thì càng phải phạt mạnh. Thay prior Gauss bằng prior Laplace, ta được regularization L1.

## Trực quan hóa và video

```visualizer
probability-mle-map
```

**Thử làm gì với visualizer này?**

1. Chọn **3 lần tung đều ngửa**. MLE bằng 1, tức khẳng định đồng xu không bao giờ sấp. Prior mạnh 6 mẫu ảo quanh 0,5 cho MAP bằng $(6 \cdot 0.5 + 3) / (6 + 3) \approx 0.667$. Kéo "Độ mạnh của prior" về 0 rồi lên 60 và kiểm tra lại bằng công thức (8).
2. Chọn **Prior mạnh nhưng sai**. Prior tin 0,2 trong khi giá trị thật là 0,7. Bấm **+100** nhiều lần và đếm xem cần bao nhiêu mẫu để prior còn dưới 10% tiếng nói. Từ (8), với $s = 40$ thì cần $n > 360$.
3. Chuyển sang **Đo một đại lượng (Gaussian)** rồi bấm **Không có prior**. MAP và MLE trùng nhau. Bấm **+10** vài lần và xem đường log-likelihood hẹp dần: dữ liệu nhiều thì loại bỏ được nhiều giá trị $\mu$ hơn.

### Video tham khảo

```video
{
  "title": "Maximum Likelihood, clearly explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "XepXtl9YKwc",
  "searchQuery": "StatQuest Maximum Likelihood clearly explained"
}
```

```video
{
  "title": "In Statistics, Probability is not Likelihood.",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "pYxNSUDSFH4",
  "searchQuery": "StatQuest Probability is not Likelihood find out why"
}
```

```video
{
  "title": "Binomial distributions, probabilities of probabilities, part 1",
  "source": "3Blue1Brown",
  "youtubeId": "8idr1WZ1A7Q",
  "searchQuery": "3Blue1Brown binomial distributions probabilities of probabilities"
}
```

## Code thực hành

### Tìm đỉnh của log-likelihood

```python title="Công thức (3): quét lưới và so với k / n"
import numpy as np


def bernoulli_loglik(theta: np.ndarray, k: int, n: int) -> np.ndarray:
    """Log-likelihood tại từng giá trị theta, cùng shape với theta."""
    return k * np.log(theta) + (n - k) * np.log(1 - theta)


k, n = 45, 50  # sản phẩm C
grid = np.linspace(0.001, 0.999, 999)  # tránh log(0) ở hai đầu
loglik = bernoulli_loglik(grid, k, n)  # shape: (999,)
print("đỉnh trên lưới:", grid[np.argmax(loglik)].round(3))
print("công thức k/n: ", k / n)

# Cùng tỉ lệ 90% nhưng ít dữ liệu hơn thì đường cong phẳng hơn
for k_i, n_i in ((9, 10), (45, 50), (450, 500)):
    values = bernoulli_loglik(grid, k_i, n_i)
    plausible = grid[values > values.max() - 2]  # kém đỉnh dưới 2 đơn vị
    print(f"n = {n_i:3d}: còn hợp lý trong "
          f"[{plausible[0]:.2f}, {plausible[-1]:.2f}]")
```

```output
đỉnh trên lưới: 0.9
công thức k/n:  0.9
n =  10: còn hợp lý trong [0.62, 0.99]
n =  50: còn hợp lý trong [0.80, 0.96]
n = 500: còn hợp lý trong [0.87, 0.92]
```

MLE cho cùng một con số 0,9 trong cả ba trường hợp. Độ rộng của vùng quanh đỉnh mới cho biết nên tin con số đó tới đâu. Khi chỉ báo cáo điểm cao nhất, bạn đã vứt bỏ thông tin này.

### MLE cho Gauss, đối chiếu với SciPy

```python title="Công thức (5) và độ lệch của phương sai"
import numpy as np
from scipy.stats import norm


def gaussian_mle(x: np.ndarray) -> tuple[float, float]:
    """Trả về (mu, sigma) theo công thức (5). x: (n,)."""
    mu = x.sum() / x.size
    sigma = np.sqrt(((x - mu) ** 2).sum() / x.size)  # chia cho n
    return float(mu), float(sigma)


rng = np.random.default_rng(0)
x = rng.normal(loc=5.0, scale=2.0, size=1000)
mine = gaussian_mle(x)
print("mu, sigma:", np.round(mine, 3))
print("khớp SciPy:", np.allclose(mine, norm.fit(x)))

# Lặp lại thí nghiệm nhỏ 100.000 lần, mỗi lần n = 5, phương sai thật 4
small = rng.normal(loc=5.0, scale=2.0, size=(100_000, 5))
print("chia cho n:    ", small.var(axis=1, ddof=0).mean().round(2))
print("chia cho n - 1:", small.var(axis=1, ddof=1).mean().round(2))
```

```output
mu, sigma: [4.904 1.954]
khớp SciPy: True
chia cho n:     3.21
chia cho n - 1: 4.01
```

Với $n = 5$, MLE ước lượng phương sai thấp hơn khoảng 20%, đúng bằng tỉ lệ $\frac{n-1}{n} = 0.8$. Với $n = 1000$, chênh lệch không còn đáng kể.

### Xếp hạng sản phẩm bằng MAP

```python title="Công thức (8), kiểm chứng bằng đỉnh của posterior"
import numpy as np
from scipy.stats import beta


def map_rate(k: int, n: int, m: float, s: float) -> float:
    """Trộn s quan sát ảo có trung bình m với n quan sát thật."""
    return (s * m + k) / (s + n)


reviews = {"A": (3, 3), "B": (190, 200), "C": (45, 50)}
m, s = 0.8, 10.0  # sản phẩm trên sàn thường đạt 80%, nặng bằng 10 mẫu
grid = np.linspace(0, 1, 100_001)
for name, (k, n) in reviews.items():
    # Posterior là Beta(1 + s*m + k, 1 + s*(1 - m) + n - k)
    density = beta.pdf(grid, 1 + s * m + k, 1 + s * (1 - m) + n - k)
    peak = grid[np.argmax(density)]  # đỉnh tìm bằng quét lưới
    value = map_rate(k, n, m, s)
    assert abs(peak - value) < 1e-4  # công thức khớp với đỉnh
    print(f"{name}: MLE = {k / n:.3f}, MAP = {value:.3f}")
```

```output
A: MLE = 1.000, MAP = 0.846
B: MLE = 0.950, MAP = 0.943
C: MLE = 0.900, MAP = 0.883
```

Thứ hạng theo MAP là B, C, A, khớp với trực giác ban đầu. Sản phẩm B gần như không bị kéo về 0,8 vì có 200 đánh giá thật.

### Ridge regression là MAP

```python title="Công thức (9), đối chiếu với scikit-learn"
import numpy as np
from sklearn.linear_model import Ridge


def map_weights(
    X: np.ndarray, y: np.ndarray, sigma: float, tau: float
) -> np.ndarray:
    """Đỉnh của posterior khi nhiễu N(0, sigma^2), prior N(0, tau^2 I)."""
    lam = sigma**2 / tau**2
    d = X.shape[1]
    # Đạo hàm bằng 0 cho (X^T X + lam I) w = X^T y
    return np.linalg.solve(X.T @ X + lam * np.eye(d), X.T @ y)


rng = np.random.default_rng(0)
sigma, tau, n, d = 2.0, 0.5, 30, 20  # ít mẫu, nhiều đặc trưng
trials = {"MLE": [], "MAP": []}
for _ in range(200):  # lặp lại để kết luận không phụ thuộc may rủi
    w_true = rng.normal(scale=tau, size=d)  # đúng như prior
    X = rng.normal(size=(n, d))
    y = X @ w_true + rng.normal(scale=sigma, size=n)
    w_mle = np.linalg.lstsq(X, y)[0]
    w_map = map_weights(X, y, sigma, tau)
    trials["MLE"].append(np.sum((w_mle - w_true) ** 2))
    trials["MAP"].append(np.sum((w_map - w_true) ** 2))

for name, errors in trials.items():
    print(f"{name}: sai số bình phương trung bình {np.mean(errors):.1f}")

ridge = Ridge(alpha=sigma**2 / tau**2, fit_intercept=False).fit(X, y)
print("khớp sklearn:", np.allclose(w_map, ridge.coef_))
```

```output
MLE: sai số bình phương trung bình 8.9
MAP: sai số bình phương trung bình 2.3
khớp sklearn: True
```

Khi số mẫu chỉ nhỉnh hơn số đặc trưng, MLE bám theo nhiễu. Prior hợp lý giúp giảm sai số gần bốn lần. Đây là lời giải thích theo xác suất cho việc regularization chống overfitting.

## Bẫy thường gặp trong production

### MLE gán xác suất 0 cho điều chưa từng thấy

```python title="Một sự kiện mới làm log loss thành vô hạn"
import numpy as np

counts = np.array([60, 40, 0])  # ba thiết bị: web, android, ios
new_users = np.array([5, 4, 1])  # tuần sau có một người dùng ios

mle = counts / counts.sum()
smoothed = (counts + 1) / (counts + 1).sum()  # thêm 1 mẫu ảo mỗi loại
with np.errstate(divide="ignore"):  # log(0) là -inf, ta chủ ý xem nó
    print("NLL của MLE:", -np.sum(new_users * np.log(mle)))
print("NLL khi làm trơn:", -np.sum(new_users * np.log(smoothed)).round(2))
```

```output
NLL của MLE: inf
NLL khi làm trơn: 10.94
```

"Chưa thấy trong 100 mẫu" khác với "không thể xảy ra". Mọi mô hình đếm (n-gram, Naive Bayes, target encoding) đều cần làm trơn, tức cần prior. Với bộ phân loại, cùng vấn đề này khiến người ta chặn xác suất trong khoảng $[\varepsilon, 1 - \varepsilon]$ trước khi lấy log.

### Độ mạnh regularization đổi nghĩa khi đổi cách viết loss

Công thức (9) dùng **tổng** bình phương sai số, như `Ridge` của scikit-learn. Vòng lặp huấn luyện thường dùng **trung bình**. Chuyển $\lambda = 10$ từ dạng tổng sang dạng trung bình trên 10.000 mẫu mà quên chia cho $n$ thì mức phạt mạnh gấp 10.000 lần. Tương tự, scikit-learn dùng `C` cho hồi quy logistic, và `C` là **nghịch đảo** của độ mạnh. Trước khi chép siêu tham số giữa hai thư viện, hãy viết ra công thức loss của cả hai.

### Một điểm ngoại lai kéo lệch cả ước lượng

MSE giả định nhiễu Gauss, mà theo Gauss thì giá trị cách trung bình 100 độ lệch chuẩn coi như không tồn tại. Khi nó xuất hiện, MLE phải dời hẳn trung bình để "giải thích" nó. Chín đơn hàng 100 nghìn và một đơn nhập nhầm 100 triệu cho trung bình khoảng 10 triệu, còn trung vị vẫn là 100 nghìn. Trung vị chính là MLE dưới nhiễu Laplace. Nếu dữ liệu có đuôi dày, hãy đổi giả định: dùng MAE hoặc Huber loss.

### Coi dữ liệu lặp là bằng chứng mới

Công thức (1) nhân likelihood vì giả định các mẫu độc lập. Một khách hàng gửi 50 đánh giá, hoặc 30 khung hình liên tiếp của cùng một video, không phải là 50 hay 30 bằng chứng độc lập. Ước lượng vẫn trông bình thường, nhưng độ chắc chắn bị thổi phồng: posterior hẹp hơn thực tế, prior bị lấn át quá sớm, và khoảng tin cậy trong báo cáo quá hẹp. Hãy gộp theo khách hàng hoặc theo video trước khi đếm $n$.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "ctr-quang-cao-moi",
    "prompt": "Hệ thống chọn quảng cáo theo tỉ lệ click $k/n$. Quảng cáo mới được 1 click trong 2 lượt hiển thị nên có tỉ lệ 50% và chiếm hết lưu lượng, trong khi tỉ lệ trung bình là 2%. Cách sửa nào nhắm đúng nguyên nhân?",
    "options": [
      { "text": "Dùng MAP với prior quanh 2%, độ mạnh vài trăm lượt hiển thị", "explanation": "Đúng. Với $m = 0.02$ và $s = 300$, ước lượng là $(6 + 1)/(300 + 2) \\approx 2.3\\%$. Quảng cáo phải tích lũy đủ bằng chứng mới được xếp cao.", "correct": true },
      { "text": "Dùng log-likelihood thay cho likelihood", "explanation": "Log giúp ổn định số học nhưng không đổi vị trí của đỉnh. MLE vẫn là 50%." },
      { "text": "Làm tròn tỉ lệ về hai chữ số thập phân", "explanation": "Vấn đề là quá ít dữ liệu, không phải số chữ số. 0,50 vẫn đứng đầu." },
      { "text": "Loại mọi quảng cáo có dưới 10.000 lượt hiển thị", "explanation": "Quảng cáo mới sẽ không bao giờ được hiển thị đủ để vượt ngưỡng. Prior giải quyết việc này mượt hơn, không cần cắt cứng." }
    ]
  },
  {
    "id": "lambda-khi-du-lieu-tang",
    "prompt": "Bạn dùng `Ridge(alpha=10)`, tức loss dạng **tổng**. Dữ liệu tăng từ 1.000 lên 1.000.000 mẫu, giữ nguyên `alpha`. Ảnh hưởng của regularization thay đổi thế nào?",
    "options": [
      { "text": "Giữ nguyên vì `alpha` không đổi", "explanation": "Số hạng phạt giữ nguyên, nhưng tổng bình phương sai số tăng khoảng 1.000 lần, nên tỉ trọng giữa hai bên thay đổi." },
      { "text": "Yếu đi khoảng 1.000 lần, và điều này hợp lý theo góc nhìn MAP", "explanation": "Đúng. Prior chỉ nặng bằng một lượng dữ liệu cố định. Dữ liệu thật nhiều hơn thì tiếng nói của prior giảm, như $s/(s+n)$ trong công thức (8).", "correct": true },
      { "text": "Mạnh lên 1.000 lần, dễ gây underfitting", "explanation": "Ngược chiều. Điều này chỉ xảy ra khi bạn chép `alpha` từ dạng tổng sang dạng trung bình mà quên chia cho $n$." }
    ]
  },
  {
    "id": "loss-va-nhieu",
    "prompt": "Dự đoán thời gian giao hàng: đa số sai lệch vài phút, nhưng khoảng 2% đơn trễ nhiều giờ vì sự cố ngẫu nhiên. Mô hình dùng MSE luôn dự đoán dài hơn thời gian điển hình. Giải thích nào đúng?",
    "options": [
      { "text": "MSE ứng với giả định nhiễu Gauss, nên vài đơn trễ nặng kéo dự đoán về phía chúng", "explanation": "Đúng. Gauss coi sai lệch lớn là gần như không thể, nên mô hình dời dự đoán để giảm chúng. MAE (nhiễu Laplace) hoặc Huber ít nhạy hơn nhiều.", "correct": true },
      { "text": "Learning rate quá nhỏ nên mô hình chưa hội tụ", "explanation": "Chưa hội tụ không tạo ra độ lệch có hệ thống về phía dài hơn. Nghiệm tối ưu của MSE là trung bình, vốn đã bị kéo lên." },
      { "text": "Cần thêm regularization L2 để giảm trọng số", "explanation": "L2 kéo trọng số về 0, không xử lý giả định sai về phân phối của nhiễu trong nhãn." },
      { "text": "MSE không dùng được cho đại lượng thời gian", "explanation": "MSE dùng được cho mọi đại lượng số. Vấn đề nằm ở hình dạng phân phối của nhiễu." }
    ]
  },
  {
    "id": "map-trung-mle",
    "prompt": "Trên 5 triệu mẫu, đội của bạn thấy MLE và MAP cho kết quả giống nhau tới 4 chữ số. Có người đề xuất làm prior mạnh hơn để MAP \"có tác dụng\". Nên phản hồi thế nào?",
    "options": [
      { "text": "Đồng ý, vì MAP phải khác MLE mới có ích", "explanation": "Prior nhằm bù cho dữ liệu ít. Khi dữ liệu đã đủ, ép prior mạnh hơn chỉ đưa thêm sai lệch." },
      { "text": "Không cần: dữ liệu đã lấn át prior, đúng như công thức (8) dự đoán", "explanation": "Đúng. Với $n$ lớn, tỉ trọng $s/(s+n)$ gần bằng 0. Prior vẫn đáng giữ cho những nhóm con còn ít dữ liệu.", "correct": true },
      { "text": "Có lỗi trong code, vì hai công thức khác nhau không thể cho cùng kết quả", "explanation": "Hai công thức chỉ khác nhau ở số hạng $\\ln p(\\theta)$, vốn không tăng theo $n$, nên hai kết quả hội tụ về nhau." }
    ]
  }
]
```

### Bài tập

Số request tới một API trong mỗi phút là $x_i \in \{0, 1, 2, \dots\}$, mô hình hóa bằng **phân phối Poisson** với tốc độ $r > 0$:

$$
P(x \mid r) = \frac{r^{x} e^{-r}}{x!}
$$

1. Suy ra $\hat{r}_{\text{MLE}}$ từ $n$ phút quan sát.
2. Với prior Gamma có mật độ tỉ lệ với $r^{a - 1}e^{-br}$ ($a \ge 1$, $b > 0$), suy ra $\hat{r}_{\text{MAP}}$.
3. Viết code, rồi kiểm chứng cả hai bằng cách quét lưới. Dữ liệu là 0, 0, 1 request trong 3 phút đầu của một dịch vụ mới; các dịch vụ cũ có khoảng 5 request mỗi phút.

````solution title="Lời giải"
Đặt $k = \sum_i x_i$. Bỏ các số hạng không chứa $r$:

$$
\ell(r) = k \ln r - n r,
\qquad
\ell(r) + \ln p(r) = (k + a - 1)\ln r - (n + b)\,r
$$

Cho đạo hàm theo $r$ bằng 0 ở từng biểu thức:

$$
\hat{r}_{\text{MLE}} = \frac{k}{n},
\qquad
\hat{r}_{\text{MAP}} = \frac{k + a - 1}{n + b}
$$

Prior Gamma tương đương với đã quan sát thêm $b$ phút và đếm được $a - 1$ request. Muốn prior có đỉnh ở 5 và nặng bằng 2 phút, chọn $b = 2$, $a = 11$.

```python title="Ước lượng tốc độ request"
import numpy as np
from scipy.stats import gamma, poisson


def poisson_mle(x: np.ndarray) -> float:
    return float(x.sum() / x.size)


def poisson_map(x: np.ndarray, a: float, b: float) -> float:
    """b phút ảo, trong đó có a - 1 request ảo."""
    return float((x.sum() + a - 1) / (x.size + b))


x = np.array([0, 0, 1])  # 3 phút đầu tiên
a, b = 11.0, 2.0  # prior có đỉnh tại (a - 1) / b = 5

grid = np.linspace(0.001, 15, 15_000)  # các giá trị r cần thử
# (3, 1) với (15000,) broadcast thành (3, 15000), gộp mẫu còn (15000,)
loglik = poisson.logpmf(x[:, None], grid).sum(axis=0)
log_post = loglik + gamma.logpdf(grid, a, scale=1 / b)
print("MLE:", round(poisson_mle(x), 3),
      "| lưới:", grid[np.argmax(loglik)].round(3))
print("MAP:", round(poisson_map(x, a, b), 3),
      "| lưới:", grid[np.argmax(log_post)].round(3))
```

```output
MLE: 0.333 | lưới: 0.333
MAP: 2.2 | lưới: 2.2
```

Nếu dùng MLE để cấp phát máy chủ, bạn chuẩn bị cho một request mỗi ba phút. MAP cho 2,2 request mỗi phút, an toàn hơn trong lúc chờ thêm dữ liệu.
````

### Mang theo sang bài sau

- MLE chọn tham số khiến dữ liệu dễ xảy ra nhất. MAP cộng thêm log của prior.
- MSE, cross-entropy và L2 lần lượt là nhiễu Gauss, nhãn Bernoulli và prior Gauss.
- Prior đáng giá bằng một số mẫu cố định, nên nó quan trọng khi dữ liệu ít.

Ở bài này, đỉnh của log-likelihood có công thức sẵn. Đa số mô hình không được như vậy, và ta phải đi tìm nó từng bước. Đó là nội dung của [Tối ưu với Gradient Descent và Adam](/lesson/toi-uu-voi-gradient-descent).
