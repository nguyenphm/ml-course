## Trực giác

Bạn cần mua quà cho một người quan trọng. Trên sàn có ba món:

| Sản phẩm | Số đánh giá | Hài lòng | Tỉ lệ |
|---|---|---|---|
| A | 3 | 3 | 100% |
| B | 200 | 190 | 95% |
| C | 50 | 45 | 90% |

Xếp theo tỉ lệ thì A đứng đầu. Nhưng bạn có dám chọn A không? Hầu hết mọi người chọn B, vì ba đánh giá chưa nói lên điều gì. Có khi đó là ba người bạn của người bán.

Bài này biến trực giác đó thành công thức. Mỗi sản phẩm có một "tỉ lệ hài lòng thật" mà ta không nhìn thấy. Ta chỉ thấy vài đánh giá sinh ra từ nó, rồi phải **đoán ngược** lại. Có hai cách đoán:

1. **MLE** (Maximum Likelihood Estimation): chỉ tin vào dữ liệu. Chọn con số nào làm cho những gì đã thấy dễ xảy ra nhất. Với A, đó là 100%.
2. **MAP** (Maximum A Posteriori): tin dữ liệu, nhưng cân thêm kinh nghiệm có sẵn. Ta biết hàng trên sàn thường được hài lòng cỡ 80%, nên ba đánh giá chưa đủ để tin vào con số 100%.

Hai cách này không chỉ dùng để xếp hạng hàng hóa. Mọi hàm loss bạn sẽ gặp, từ bình phương sai số tới cross-entropy, đều là MLE đội tên khác. Còn regularization là MAP. Học xong bài này, bạn sẽ biết chúng từ đâu ra, khỏi phải học thuộc.

```video
{
  "title": "Phương pháp ước lượng hợp lý cực đại (Maximum Likelihood Estimation)",
  "source": "Bài Học 10 Phút",
  "youtubeId": "06zuM-8287I",
  "searchQuery": "Bài Học 10 Phút Phương pháp ước lượng hợp lý cực đại (Maximum Likelihood Estimation)",
  "length": "20:13",
  "lang": "vi",
  "note": "Hợp lý cực đại giảng bằng tiếng Việt với ví dụ đồng xu và phân phối chuẩn."
}
```

## Nền tảng toán học

### Likelihood: đồng xu nào hợp lý nhất?

Bạn nhặt được một đồng xu, tung 10 lần, ra 7 lần ngửa. Đồng xu này có xác suất ra ngửa $\theta$ bằng bao nhiêu? Thử vài ứng viên, tính xem mỗi ứng viên cho ra đúng dãy vừa thấy với xác suất bao nhiêu:

| Ứng viên $\theta$ | Xác suất ra đúng dãy này | |
|---|---|---|
| 0,5 | $0{,}5^7 \cdot 0{,}5^3 \approx 0{,}00098$ | |
| 0,7 | $0{,}7^7 \cdot 0{,}3^3 \approx 0{,}00222$ | cao nhất |
| 0,9 | $0{,}9^7 \cdot 0{,}1^3 \approx 0{,}00048$ | |

Đồng xu 0,7 giải thích dữ liệu tốt nhất. Con số ở cột giữa gọi là **likelihood** (độ hợp lý). MLE là đi tìm ứng viên có likelihood cao nhất.

Viết tổng quát. Có dữ liệu $\mathcal{D} = \{x_1, \dots, x_n\}$, các mẫu độc lập và cùng sinh ra từ một nguồn (viết tắt là **i.i.d.**). Vì độc lập nên xác suất nhân với nhau:

$$
L(\theta) = p(\mathcal{D} \mid \theta) = \prod_{i=1}^{n} p(x_i \mid \theta)
\tag{1}
$$

- $\theta$: tham số cần đoán, ở đây là một con số. $n$: số mẫu.
- $\prod$ là ký hiệu nhân dồn, giống $\sum$ nhưng nhân thay vì cộng.

Để ý chiều đọc. Giữ $\theta$ cố định, hỏi "dữ liệu nào hay xảy ra?" thì đó là xác suất. Giữ dữ liệu cố định, hỏi "$\theta$ nào hợp lý?" thì đó là likelihood. Cùng một công thức, hai câu hỏi. Vì vậy cộng likelihood của mọi $\theta$ lại không ra 1, và nó **không** phải xác suất của $\theta$.

### Lấy log cho dễ thở

Nhân hàng nghìn số nhỏ thì máy làm tròn thành 0, như ta thấy ở bài [Bayes](/lesson/xac-suat-va-bayes). Hàm log luôn tăng, nên lấy log không làm đổi chỗ của đỉnh, mà lại biến tích thành tổng:

$$
\ell(\theta) = \sum_{i=1}^{n} \log p(x_i \mid \theta),
\qquad
\hat{\theta}_{\text{MLE}} = \operatorname*{arg\,max}_{\theta}\, \ell(\theta)
\tag{2}
$$

- $\ell(\theta)$: **log-likelihood**. $\operatorname*{arg\,max}$ nghĩa là "giá trị $\theta$ làm cho biểu thức lớn nhất". Dấu mũ trên $\hat{\theta}$ nhắc rằng đây là con số ước lượng.

ML quen đi tìm chỗ **thấp** nhất, nên thêm dấu trừ vào trước: $-\ell(\theta)$, tên là **negative log-likelihood** (NLL). Đây là một hàm loss.

### Giải bài đồng xu

Gọi $k$ là số lần ngửa trong $n$ lần tung. Mỗi lần ngửa góp $\log\theta$, mỗi lần sấp góp $\log(1 - \theta)$:

$$
\ell(\theta) = k \log\theta + (n - k)\log(1 - \theta)
\tag{3}
$$

Tìm đỉnh bằng cách cho đạo hàm bằng 0: $\dfrac{k}{\theta} - \dfrac{n - k}{1 - \theta} = 0$, giải ra

$$
\hat{\theta}_{\text{MLE}} = \frac{k}{n}
$$

Hóa ra MLE chỉ là tỉ lệ đếm được, 7 trên 10. Đạo hàm bậc hai luôn âm nên đây đúng là đỉnh, không phải đáy.

Đổi dấu (3) rồi chia cho $n$, bạn được đúng **binary cross-entropy**, hàm loss của hồi quy logistic và hầu hết mạng nơ-ron phân loại hai lớp. Vậy huấn luyện bằng cross-entropy chính là làm MLE.

### Dữ liệu là số đo: phân phối chuẩn

Giờ dữ liệu là chiều cao của $n$ người, giả sử theo phân phối chuẩn $\mathcal{N}(\mu, \sigma^2)$. Lấy log của [công thức hình chuông](/lesson/phan-phoi-xac-suat) rồi cộng lại:

$$
\ell(\mu, \sigma^2) = -\frac{n}{2}\log(2\pi\sigma^2) - \frac{1}{2\sigma^2}\sum_{i=1}^{n}(x_i - \mu)^2
\tag{4}
$$

Cho hai đạo hàm riêng bằng 0, ta được hai công thức quen thuộc:

$$
\hat{\mu} = \frac{1}{n}\sum_{i=1}^{n} x_i,
\qquad
\hat{\sigma}^2 = \frac{1}{n}\sum_{i=1}^{n}(x_i - \hat{\mu})^2
\tag{5}
$$

- $\mu, \sigma^2, \hat{\mu}, \hat{\sigma}^2$: đều là một con số.

### Vì sao có lúc chia cho $n - 1$?

Bạn chắc từng thấy công thức phương sai chia cho $n - 1$ thay vì $n$. Lý do: $\hat{\mu}$ được tính từ chính dữ liệu nên luôn nằm "ở giữa" chúng, gần hơn trung bình thật. Khoảng cách tới nó vì thế hơi nhỏ, và phương sai bị ước lượng thiếu.

Thiếu đúng bao nhiêu? Dùng $\mathbb{E}[x_i^2] = \sigma^2 + \mu^2$ và $\mathbb{E}[\hat{\mu}^2] = \sigma^2/n + \mu^2$:

$$
\begin{aligned}
\mathbb{E}\Bigl[\sum_{i=1}^{n} (x_i - \hat{\mu})^2\Bigr]
&= \mathbb{E}\Bigl[\sum_{i=1}^{n} x_i^2 - n\hat{\mu}^2\Bigr] \\[1.4em]
&= n(\sigma^2 + \mu^2) - n\Bigl(\frac{\sigma^2}{n} + \mu^2\Bigr) \\
&= (n - 1)\,\sigma^2
\end{aligned}
$$

Vậy chia tổng cho $n - 1$ thì đúng về trung bình, còn MLE chia cho $n$ nên trung bình chỉ được $\frac{n-1}{n}\sigma^2$. Với $n = 5$ là thiếu 20%, với $n = 1000$ thì chẳng đáng kể.

### Vì sao hồi quy dùng bình phương sai số

Bạn đoán giá nhà bằng $\mathbf{x}_i^\top\mathbf{w}$, thực tế lệch đi một chút: $y_i = \mathbf{x}_i^\top\mathbf{w} + \varepsilon_i$. Giả sử độ lệch $\varepsilon_i$ theo phân phối chuẩn quanh 0. Thay vào (4), chỉ phần tổng bình phương phụ thuộc vào $\mathbf{w}$, nên MLE trở thành

$$
\hat{\mathbf{w}}_{\text{MLE}}
= \operatorname*{arg\,min}_{\mathbf{w}} \sum_{i=1}^{n} (y_i - \mathbf{x}_i^\top \mathbf{w})^2
= \operatorname*{arg\,min}_{\mathbf{w}} \lVert \mathbf{y} - \mathbf{X}\mathbf{w} \rVert_2^2
\tag{6}
$$

- $\mathbf{X}$: $(n \times d)$, $\mathbf{x}_i$: $(d)$ là hàng $i$ viết dạng cột, $\mathbf{w}$: $(d)$, $\mathbf{y}$: $(n)$.

Vậy dùng bình phương sai số là đang ngầm nói: "tôi tin sai lệch có hình chuông". Nếu sai lệch hay có những cú rất lớn, hợp hơn là **phân phối Laplace**, nhọn ở giữa và đuôi dày hơn:

$$
p(\varepsilon) = \frac{1}{2b}\exp\!\left(-\frac{\lvert \varepsilon \rvert}{b}\right)
$$

- $b > 0$: độ rộng, một con số. Trong dấu $\exp$ là trị tuyệt đối thay vì bình phương.

Lấy log rồi làm y như trên, ta được tổng trị tuyệt đối của sai số, tức loss **MAE**. Tóm lại, **mỗi hàm loss là một lời giả định về sai lệch.**

### Đỉnh nhọn hay đỉnh tù: ước lượng chắc tới đâu?

Hai bạn cùng ước lượng $\hat{p} = 0{,}7$. Một bạn tung 10 lần, một bạn tung 1.000 lần. Đỉnh của log-likelihood nằm cùng một chỗ, chỉ khác **độ nhọn**: tung 1.000 lần thì lệch khỏi 0,7 một chút là likelihood rơi thẳng đứng. Đo độ nhọn bằng đạo hàm bậc hai:

$$
I(\theta) = -\,\mathbb{E}\!\left[ \frac{d^2 \ell}{d\theta^2} \right],
\qquad
\operatorname{Var}(\hat{\theta}) \approx \frac{1}{I(\hat{\theta})}
$$

- $I(\theta)$: **thông tin Fisher** của cả mẫu, một con số. Có $d$ tham số thì nó là ma trận $(d \times d)$.

Với đồng xu, $I(p) = \dfrac{n}{p(1 - p)}$, nên phương sai của $\hat{p}$ là $\dfrac{p(1 - p)}{n}$, đúng công thức bạn sẽ gặp lại ở [bài thống kê suy luận](/lesson/thong-ke-suy-luan). Tung 10 lần: $0{,}7 \pm 0{,}145$. Tung 1.000 lần: $0{,}7 \pm 0{,}0145$.

**Bất đẳng thức Cramér–Rao** nói thêm: mọi cách ước lượng không lệch đều có phương sai từ $1 / I(\theta)$ trở lên. Khi dữ liệu nhiều, MLE chạm tới mức đó, nên khó có cách nào chắc hơn nó. Cột "sai số chuẩn" mà phần mềm thống kê in cạnh từng hệ số cũng được tính từ đây.

### Vứt dữ liệu đi, giữ lại hai con số

Bạn tung đồng xu 1.000 lần. Để ước lượng $p$, có cần nhớ lần thứ 37 ra mặt gì không? Không. Likelihood chỉ phụ thuộc vào **số lần sấp** và **tổng số lần tung**:

$$
L(p) = \prod_{i=1}^{n} p^{x_i} (1 - p)^{1 - x_i} = p^{k} (1 - p)^{n - k}, \qquad k = \sum_{i=1}^{n} x_i
$$

- $x_i$: bằng 1 nếu lần $i$ ra sấp, bằng 0 nếu ra ngửa. $k$: số lần sấp.

Con số tóm tắt giữ lại được *mọi* điều dữ liệu nói về tham số gọi là **thống kê đủ** (sufficient statistic). Với phân phối chuẩn, chỉ cần $n$, tổng $\sum x_i$ và tổng bình phương $\sum x_i^2$ là tính được cả trung bình lẫn phương sai.

Chuyện này rất đáng tiền khi dữ liệu lớn. Mười máy, mỗi máy giữ một phần, chỉ cần gửi về ba con số rồi cộng lại, không phải gửi cả tỉ dòng. Dòng mới tới thì cộng thêm vào, không phải đọc lại từ đầu. Hồi quy tuyến tính cũng vậy: $\mathbf{X}^\top \mathbf{X}$ và $\mathbf{X}^\top \mathbf{y}$ là đủ, dù bảng có bao nhiêu dòng.

### MAP: thêm kinh nghiệm có sẵn

Theo Bayes, niềm tin sau khi thấy dữ liệu tỉ lệ với likelihood nhân với niềm tin trước (prior). MAP tìm đỉnh của nó:

$$
\hat{\theta}_{\text{MAP}}
= \operatorname*{arg\,max}_{\theta}\, p(\theta \mid \mathcal{D})
= \operatorname*{arg\,max}_{\theta}\, \bigl[\, \ell(\theta) + \log p(\theta) \,\bigr]
\tag{7}
$$

So với (2), chỉ thêm đúng một phần: $\log p(\theta)$. Nếu prior phẳng, không thiên vị giá trị nào, thì MAP trùng với MLE.

### Prior giống như dữ liệu tưởng tượng

Cách dễ hiểu nhất: trước khi xem đánh giá thật, hãy tưởng tượng sản phẩm nào cũng đã có sẵn $s$ đánh giá, trong đó tỉ lệ hài lòng là $m$. Rồi trộn với đánh giá thật và tính tỉ lệ chung:

$$
\hat{\theta}_{\text{MAP}} = \frac{s\,m + k}{s + n}
\tag{8}
$$

- $m$: tỉ lệ ta tin trước, từ 0 tới 1. $s$: niềm tin đó nặng bằng bao nhiêu mẫu. $k$, $n$: số hài lòng và tổng số đánh giá thật.

Lấy $m = 0{,}8$ và $s = 10$, tức 10 đánh giá tưởng tượng với 8 hài lòng:

- Sản phẩm A: $(8 + 3)/(10 + 3) \approx 0{,}846$. Bị kéo từ 100% xuống.
- Sản phẩm B: $(8 + 190)/(10 + 200) \approx 0{,}943$. Gần như không đổi.
- Sản phẩm C: $(8 + 45)/(10 + 50) \approx 0{,}883$.

Thứ hạng thành B, C, A. Đúng với trực giác lúc đầu. Dữ liệu ít thì prior có tiếng nói, dữ liệu nhiều thì prior tự lùi lại.

Vì sao (8) lại là đỉnh của (7)? Prior ứng với nó là **phân phối Beta**, có mật độ tỉ lệ với $\theta^{\alpha - 1}(1 - \theta)^{\beta - 1}$, với $\alpha = 1 + sm$ và $\beta = 1 + s(1 - m)$. Nhân với likelihood của đồng xu $\theta^k(1-\theta)^{n-k}$ thì số mũ cộng lại, thành ra giống hệt một đồng xu đã tung $s + n$ lần với $sm + k$ lần ngửa. Áp dụng công thức $k/n$ ở trên là xong.

### Regularization L2 chính là MAP

Quay lại hồi quy. Đặt niềm tin trước rằng các trọng số thường nhỏ: $\mathbf{w} \sim \mathcal{N}(\mathbf{0}, \tau^2\mathbf{I})$. Khi đó $\log p(\mathbf{w}) = -\frac{1}{2\tau^2}\lVert \mathbf{w} \rVert_2^2 + \text{const}$, và (7) thành

$$
\hat{\mathbf{w}}_{\text{MAP}}
= \operatorname*{arg\,min}_{\mathbf{w}}
\lVert \mathbf{y} - \mathbf{X}\mathbf{w} \rVert_2^2 + \lambda \lVert \mathbf{w} \rVert_2^2,
\qquad
\lambda = \frac{\sigma^2}{\tau^2}
\tag{9}
$$

- $\mathbf{I}$: $(d \times d)$, ma trận đơn vị. $\tau$ (đọc "tau"), $\sigma$, $\lambda$: các con số.

Đây đúng là **ridge regression** mà bạn sẽ gặp ở Module 2. Con số $\lambda$ cũng có nghĩa: dữ liệu càng nhiễu ($\sigma$ lớn), hoặc càng tin trọng số phải nhỏ ($\tau$ nhỏ), thì càng phải phạt mạnh.

## Trực quan hóa và video

```visualizer
probability-mle-map
```

**Thử làm gì với visualizer này?**

1. Chọn **3 lần tung đều ngửa**. MLE bằng 1, tức khẳng định đồng xu không bao giờ sấp. Prior mạnh 6 mẫu ảo quanh 0,5 cho MAP bằng $(6 \cdot 0{,}5 + 3) / (6 + 3) \approx 0{,}667$. Kéo "Độ mạnh của prior" về 0 rồi lên 60 và kiểm tra lại bằng công thức (8).
2. Chọn **Prior mạnh nhưng sai**. Prior tin 0,2 trong khi giá trị thật là 0,7. Bấm **+100** nhiều lần và đếm xem cần bao nhiêu mẫu để prior còn dưới 10% tiếng nói. Từ (8), với $s = 40$ thì cần $n > 360$.
3. Chuyển sang **Đo một đại lượng (Gaussian)** rồi bấm **Không có prior**. MAP và MLE trùng nhau. Bấm **+10** vài lần và xem đường log-likelihood hẹp dần: dữ liệu nhiều thì loại bỏ được nhiều giá trị $\mu$ hơn.

```video
{
  "title": "Maximum Likelihood, clearly explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "XepXtl9YKwc",
  "searchQuery": "StatQuest with Josh Starmer Maximum Likelihood, clearly explained",
  "length": "6:12",
  "lang": "en",
  "note": "Sáu phút xem MLE bằng hình: trượt cái chuông qua lại tới khi khớp dữ liệu nhất."
}
```

```video
{
  "title": "In Statistics, Probability is not Likelihood.",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "pYxNSUDSFH4",
  "searchQuery": "StatQuest with Josh Starmer In Statistics, Probability is not Likelihood.",
  "length": "5:01",
  "lang": "en",
  "note": "Xác suất và likelihood khác nhau chỗ nào. Ngắn và rất đáng xem nếu bạn còn lẫn hai từ này."
}
```

## Code thực hành

### Tìm đỉnh bằng cách thử hết

```python title="Công thức (3): thử từng theta và so với k / n"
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

MLE cho cùng con số 0,9 trong cả ba trường hợp. Nhưng nhìn khoảng "còn hợp lý": 10 đánh giá thì đi từ 0,62 tới 0,99, còn 500 đánh giá thì chỉ từ 0,87 tới 0,92. Chỉ báo cáo mỗi con số 0,9 là đã vứt đi thông tin quan trọng này. [Bài sau](/lesson/thong-ke-suy-luan) nói kỹ về nó.

### Phân phối chuẩn, và chuyện chia cho n - 1

```python title="Công thức (5) và phần bị ước lượng thiếu"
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

Phương sai thật là 4. Với $n = 5$, chia cho $n$ chỉ được khoảng 3,2, thiếu đúng 20% như đã chứng minh.

### Xếp hạng quà bằng MAP

```python title="Công thức (8), kiểm chứng bằng đỉnh của posterior"
import numpy as np
from scipy.stats import beta


def map_rate(k: int, n: int, m: float, s: float) -> float:
    """Trộn s mẫu ảo có tỉ lệ m với n mẫu thật."""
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

### Ridge regression là MAP

```python title="Công thức (9), đối chiếu với scikit-learn"
import numpy as np
from sklearn.linear_model import Ridge


def map_weights(
    X: np.ndarray, y: np.ndarray, sigma: float, tau: float
) -> np.ndarray:
    """Đỉnh của posterior: nhiễu N(0, sigma^2), prior N(0, tau^2 I)."""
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

Số mẫu chỉ nhỉnh hơn số đặc trưng thì MLE học luôn cả phần nhiễu. Một prior hợp lý giúp giảm sai số gần bốn lần. Đó là lời giải thích bằng xác suất cho câu "regularization chống học vẹt".

## Bẫy thường gặp trong production

### Coi "chưa từng thấy" là "không thể xảy ra"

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

Trong 100 người dùng đầu tiên chưa ai xài iOS, nên MLE nói xác suất bằng 0. Một người iOS xuất hiện là loss thành vô hạn. Mọi mô hình dựa trên việc đếm đều cần làm trơn, tức là cần prior.

### Chép độ mạnh regularization giữa hai thư viện

Công thức (9) dùng **tổng** bình phương sai số, như `Ridge` của scikit-learn. Vòng lặp huấn luyện tự viết thường dùng **trung bình**. Chép $\lambda = 10$ từ dạng tổng sang dạng trung bình trên 10.000 mẫu mà quên chia cho $n$ thì mức phạt mạnh gấp 10.000 lần. Trước khi chép số giữa hai thư viện, hãy viết ra công thức loss của cả hai.

### Một con số nhập nhầm kéo lệch tất cả

Chín đơn hàng 100 nghìn và một đơn nhập nhầm 100 triệu cho trung bình khoảng 10 triệu. Trung bình là MLE khi tin sai lệch có hình chuông, mà hình chuông coi giá trị quá xa là gần như không thể, nên nó phải dời hẳn đi để "giải thích" con số đó. Trung vị thì vẫn là 100 nghìn, vì nó là MLE dưới phân phối Laplace. Dữ liệu hay có giá trị rất lớn thì hãy đổi giả định: dùng MAE hoặc Huber loss.

### Đếm một bằng chứng nhiều lần

Công thức (1) nhân các xác suất vì tin rằng mẫu độc lập. Một khách gửi 50 đánh giá, hoặc 30 khung hình liên tiếp của cùng một video, không phải 50 hay 30 bằng chứng riêng. Kết quả vẫn trông bình thường nhưng độ chắc chắn bị thổi phồng. Hãy gộp theo khách hàng, theo video trước khi đếm $n$.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "ctr-quang-cao-moi",
    "prompt": "Hệ thống chọn quảng cáo theo tỉ lệ bấm $k/n$. Quảng cáo mới được 1 lượt bấm trong 2 lượt xem, nên có tỉ lệ 50% và chiếm hết chỗ, trong khi mức chung là 2%. Cách sửa nào nhắm đúng nguyên nhân?",
    "options": [
      { "text": "Dùng MAP với prior quanh 2%, nặng bằng vài trăm lượt xem", "explanation": "Đúng. Với $m = 0{,}02$ và $s = 300$, ước lượng là $(6 + 1)/(300 + 2) \\approx 2{,}3\\%$. Quảng cáo phải tích lũy đủ bằng chứng mới được xếp cao.", "correct": true },
      { "text": "Dùng log-likelihood thay cho likelihood để số bớt lệch", "explanation": "Log giúp máy tính ổn định nhưng không đổi chỗ của đỉnh. MLE vẫn là 50%." },
      { "text": "Làm tròn tỉ lệ về hai chữ số", "explanation": "Vấn đề là quá ít dữ liệu, không phải số chữ số. 0,50 vẫn đứng đầu." },
      { "text": "Loại khỏi bảng mọi quảng cáo có dưới 10.000 lượt xem", "explanation": "Quảng cáo mới sẽ không bao giờ được xem đủ để vượt ngưỡng." }
    ]
  },
  {
    "id": "doc-likelihood",
    "prompt": "Tung đồng xu 10 lần được 7 ngửa. Likelihood của $\\theta = 0{,}7$ là 0,00222. Câu nào đúng?",
    "options": [
      { "text": "Sau khi tung, xác suất để đồng xu này có $\\theta = 0{,}7$ là 0,222%", "explanation": "Likelihood không phải xác suất của $\\theta$. Muốn nói về xác suất của $\\theta$ thì phải có prior và dùng Bayes." },
      { "text": "Nếu $\\theta = 0{,}7$ thì khả năng ra đúng dãy vừa thấy là 0,222%", "explanation": "Đúng. Con số tuy nhỏ nhưng vẫn lớn hơn của mọi $\\theta$ khác, nên 0,7 là ước lượng MLE.", "correct": true },
      { "text": "0,222% là quá nhỏ, nên $\\theta = 0{,}7$ khó mà là giá trị thật", "explanation": "Dãy cụ thể nào cũng có xác suất nhỏ. Điều đáng quan tâm là *so sánh* giữa các ứng viên." }
    ]
  },
  {
    "id": "loss-va-nhieu",
    "prompt": "Dự đoán thời gian giao hàng: đa số lệch vài phút, nhưng khoảng 2% đơn trễ nhiều giờ vì sự cố. Mô hình dùng bình phương sai số luôn đoán dài hơn thời gian thường gặp. Vì sao?",
    "options": [
      { "text": "Nó ngầm giả định sai lệch hình chuông, nên bị vài đơn trễ nặng kéo đi", "explanation": "Đúng. Hình chuông coi sai lệch lớn là gần như không thể, nên mô hình phải dời về phía các đơn trễ nặng để giảm chúng. MAE hoặc Huber ít bị kéo hơn nhiều.", "correct": true },
      { "text": "Learning rate quá nhỏ nên chưa học xong, chạy lâu hơn là hết lệch", "explanation": "Học chưa xong không làm lệch đều về một phía. Nghiệm tốt nhất của bình phương sai số là trung bình, vốn đã bị kéo lên." },
      { "text": "Thiếu regularization L2, nên trọng số lớn và dự đoán cũng lớn theo", "explanation": "L2 kéo trọng số về 0, không sửa được giả định sai về hình dạng của sai lệch." },
      { "text": "Bình phương sai số không dùng được cho thời gian", "explanation": "Nó dùng được cho mọi đại lượng số. Vấn đề là hình dạng của sai lệch." }
    ]
  },
  {
    "id": "map-trung-mle",
    "prompt": "Trên 5 triệu mẫu, MLE và MAP cho kết quả giống nhau tới 4 chữ số. Có người đề nghị làm prior mạnh hơn để MAP \"có tác dụng\". Trả lời sao?",
    "options": [
      { "text": "Đồng ý, vì MAP phải khác MLE mới có ích", "explanation": "Prior để bù cho dữ liệu ít. Dữ liệu đã đủ thì ép prior mạnh hơn chỉ đưa thêm sai lệch." },
      { "text": "Không cần: dữ liệu đã lấn át prior, đúng như công thức (8) nói", "explanation": "Đúng. Với $n$ lớn, $s$ mẫu ảo chẳng đáng là bao. Prior vẫn nên giữ cho những nhóm nhỏ còn ít dữ liệu.", "correct": true },
      { "text": "Code có lỗi, vì hai công thức khác nhau không thể cho cùng kết quả", "explanation": "Hai công thức chỉ khác nhau phần $\\log p(\\theta)$, không lớn lên theo $n$, nên hai kết quả tiến lại gần nhau." }
    ]
  }
]
```

### Bài tập

Số yêu cầu gửi tới một dịch vụ mỗi phút là $x_i \in \{0, 1, 2, \dots\}$, theo **phân phối Poisson** với tốc độ $r > 0$:

$$
P(x \mid r) = \frac{r^{x} e^{-r}}{x!}
$$

1. Tìm $\hat{r}_{\text{MLE}}$ từ $n$ phút quan sát.
2. Dùng prior **Gamma**, có mật độ tỉ lệ với $r^{a - 1}e^{-br}$ ($a \ge 1$, $b > 0$), rồi tìm $\hat{r}_{\text{MAP}}$.
3. Viết code và kiểm tra cả hai bằng cách thử hết trên lưới. Dữ liệu là 0, 0, 1 yêu cầu trong 3 phút đầu của một dịch vụ mới. Các dịch vụ cũ có khoảng 5 yêu cầu mỗi phút.

````solution title="Lời giải"
Lấy log, đặt $k = \sum_i x_i$ và bỏ các phần không chứa $r$:

$$
\begin{aligned}
\ell(r) &= k \log r - n r \\
\ell(r) + \log p(r) &= (k + a - 1)\log r - (n + b)\,r
\end{aligned}
$$

Cho đạo hàm theo $r$ của từng biểu thức bằng 0:

$$
\hat{r}_{\text{MLE}} = \frac{k}{n},
\qquad
\hat{r}_{\text{MAP}} = \frac{k + a - 1}{n + b}
$$

Lại là chuyện dữ liệu tưởng tượng: prior Gamma giống như đã quan sát thêm $b$ phút và đếm được $a - 1$ yêu cầu. Muốn prior có đỉnh ở 5 và nặng bằng 2 phút, chọn $b = 2$, $a = 11$.

```python title="Ước lượng tốc độ yêu cầu"
import numpy as np
from scipy.stats import gamma, poisson


def poisson_mle(x: np.ndarray) -> float:
    return float(x.sum() / x.size)


def poisson_map(x: np.ndarray, a: float, b: float) -> float:
    """b phút ảo, trong đó có a - 1 yêu cầu ảo."""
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

Tin MLE thì bạn chuẩn bị máy chủ cho một yêu cầu mỗi ba phút. MAP cho 2,2 yêu cầu mỗi phút, an toàn hơn trong lúc chờ thêm dữ liệu.
````

Luyện thêm: [bộ đề MLE và MAP](/problems/mle-map) có bài đồng xu lệch, tuổi thọ bóng đèn, và bài nổi tiếng "đoán số xe tăng địch từ số sê-ri".

Bài tiếp theo, [thống kê suy luận](/lesson/thong-ke-suy-luan), hỏi câu còn thiếu: ước lượng này đáng tin tới đâu?
