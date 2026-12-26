## Trực giác

Bạn mở quán cà phê và muốn biết trước vài điều. Trong 100 khách, bao nhiêu người gọi thêm bánh? Giờ tới có mấy khách bước vào? Khách kế tiếp phải chờ bao lâu mới tới? Một ly đong tay nặng lệch bao nhiêu gam?

Không ai trả lời được chính xác. Nhưng mỗi câu có một **hình dạng** riêng: số nào hay gặp, số nào hiếm, có bị lệch về một phía không. Hình dạng đó gọi là **phân phối xác suất** (probability distribution).

Điều hay là chỉ cần khoảng nửa tá hình dạng là mô tả được phần lớn mọi thứ quanh ta. Nhận ra "à, đây là kiểu Poisson" thì bạn có ngay trung bình, độ dao động, và cách tính những câu như "xác suất có hơn 20 khách là bao nhiêu". Chọn sai hình dạng thì mọi con số phía sau đều sai theo.

Trong ML, chọn phân phối chính là chọn hàm loss. Giả định sai số có dạng chuẩn thì ra bình phương sai số. Giả định đáp án là có hoặc không thì ra cross-entropy. Bài [MLE và MAP](/lesson/uoc-luong-mle-va-map) sẽ nói rõ mối liên hệ này.

```video
{
  "title": "Phân phối chuẩn là gì? Tại sao các phân phối khác chưa \"chuẩn\"?",
  "source": "Bài Học 10 Phút",
  "youtubeId": "hRbPKMFK9Ns",
  "searchQuery": "Bài Học 10 Phút Phân phối chuẩn là gì Tại sao các phân phối khác chưa chuẩn",
  "length": "6:23",
  "lang": "vi",
  "note": "Phân phối chuẩn là gì và vì sao gọi là \"chuẩn\", sáu phút tiếng Việt."
}
```

## Nền tảng toán học

### Rời rạc và liên tục

**Biến ngẫu nhiên** (random variable) $X$ là một con số mà giá trị phụ thuộc vào may rủi.

- **Rời rạc:** đếm được, như số khách. Mô tả bằng **hàm khối xác suất** $P(X = k)$, tổng mọi giá trị bằng 1.
- **Liên tục:** đo được, như thời gian chờ. Mô tả bằng **hàm mật độ** $p(x)$, diện tích dưới đường cong bằng 1. Xác suất rơi đúng vào một điểm là 0, chỉ có xác suất rơi vào một khoảng.

Cả hai loại đều có **hàm phân phối tích lũy** $F(x) = P(X \le x)$, đi từ 0 lên 1. Nhờ nó, xác suất rơi vào khoảng $(a, b]$ là $F(b) - F(a)$.

Hai con số tóm tắt mọi phân phối:

$$
\mathbb{E}[X] = \mu
\qquad
\operatorname{Var}(X) = \mathbb{E}\big[(X - \mu)^2\big] = \mathbb{E}[X^2] - \mu^2 = \sigma^2
$$

Kỳ vọng $\mu$ là trung bình về lâu dài. Phương sai $\sigma^2$ đo độ dao động. Căn bậc hai của nó, $\sigma$, là **độ lệch chuẩn**, cùng đơn vị với $X$ nên dễ hình dung hơn.

### Sáu phân phối gặp nhiều nhất

**Bernoulli** $(p)$: một lần thử có hoặc không. Khách có gọi bánh không, thư này có phải rác không.

$$
\begin{gathered}
P(X = 1) = p, \qquad P(X = 0) = 1 - p \\
\mathbb{E}[X] = p, \qquad \operatorname{Var}(X) = p(1-p)
\end{gathered}
$$

**Nhị thức** (binomial) $(n, p)$: số lần "có" trong $n$ lần thử độc lập. Trong 100 khách, bao nhiêu người gọi bánh.

$$
\begin{gathered}
P(X = k) = \binom{n}{k} p^k (1-p)^{n-k} \\
\mathbb{E}[X] = np, \qquad \operatorname{Var}(X) = np(1-p)
\end{gathered}
$$

Đọc công thức: chọn xem $k$ lần "có" nằm ở đâu, nhân với xác suất của một dãy cụ thể như vậy.

**Poisson** $(\lambda)$: số sự kiện trong một khoảng thời gian, khi chúng xảy ra độc lập với tốc độ trung bình $\lambda$. Số khách mỗi giờ, số lỗi mỗi ngày.

$$
P(X = k) = \frac{\lambda^k e^{-\lambda}}{k!}
\qquad \mathbb{E}[X] = \operatorname{Var}(X) = \lambda
$$

Kỳ vọng **bằng** phương sai là dấu hiệu nhận dạng rất tiện. Đếm thử dữ liệu của bạn mà thấy phương sai lớn gấp nhiều lần trung bình thì không phải Poisson.

**Đều** (uniform) $(a, b)$: mọi giá trị trong đoạn có khả năng như nhau. Mật độ $\frac{1}{b-a}$, kỳ vọng $\frac{a+b}{2}$, phương sai $\frac{(b-a)^2}{12}$.

**Mũ** (exponential) $(\lambda)$: thời gian chờ tới sự kiện kế tiếp, khi các sự kiện theo kiểu Poisson.

$$
\begin{gathered}
p(x) = \lambda e^{-\lambda x} \;\; (x \ge 0), \qquad P(X > t) = e^{-\lambda t} \\[0.9em]
\mathbb{E}[X] = \frac{1}{\lambda}, \qquad \operatorname{Var}(X) = \frac{1}{\lambda^2}
\end{gathered}
$$

Nó **không có trí nhớ**: đã chờ 10 phút rồi thì thời gian phải chờ thêm vẫn có phân phối y như lúc mới bắt đầu.

**Chuẩn** (normal, Gaussian) $\mathcal{N}(\mu, \sigma^2)$: hình cái chuông đối xứng, là kết quả của rất nhiều tác động nhỏ cộng lại.

$$
p(x) = \frac{1}{\sigma\sqrt{2\pi}}\exp\!\left(-\frac{(x - \mu)^2}{2\sigma^2}\right)
$$

Phần trong dấu $\exp$ nói rằng xác suất giảm theo **bình phương** khoảng cách tới trung tâm, còn phân số đứng trước chỉ để diện tích bằng 1. Quy tắc nhẩm: khoảng 68% nằm trong $\mu \pm \sigma$, 95% trong $\mu \pm 2\sigma$, 99,7% trong $\mu \pm 3\sigma$.

````solution title="Vì sao kỳ vọng và phương sai lại như vậy?"
Phần này đọc sau cũng được, nhưng đọc rồi thì khỏi phải học thuộc công thức nào.

**Nhị thức.** Gọi $X_i$ bằng 1 nếu lần thử thứ $i$ ra "có", bằng 0 nếu ra "không". Mỗi $X_i$ là một Bernoulli, và $X = X_1 + \dots + X_n$. Kỳ vọng của tổng bằng tổng kỳ vọng, nên được $np$. Các lần thử độc lập nên phương sai cũng cộng được, thành $np(1-p)$.

**Poisson.** Chia một giờ thành $n$ khoảng rất ngắn, mỗi khoảng có một khách với xác suất $\lambda / n$. Số khách khi đó là nhị thức, kỳ vọng $n \cdot \frac{\lambda}{n} = \lambda$, phương sai $\lambda\left(1 - \frac{\lambda}{n}\right)$. Chia càng nhỏ thì $\frac{\lambda}{n}$ càng gần 0, và phương sai tiến về $\lambda$. Vì vậy Poisson có kỳ vọng bằng phương sai.

**Đều.** Kỳ vọng nằm chính giữa đoạn vì hai bên đối xứng. Với đoạn từ 0 tới 1:

$$
\operatorname{Var}(X) = \mathbb{E}[X^2] - \mathbb{E}[X]^2 = \int_0^1 x^2 \, dx - \left(\frac{1}{2}\right)^2 = \frac{1}{3} - \frac{1}{4} = \frac{1}{12}
$$

Kéo đoạn dài ra $b - a$ lần thì mọi khoảng cách cũng dài ra chừng ấy lần, nên phương sai nhân với $(b - a)^2$.

**Mũ.** Với một biến không âm, kỳ vọng bằng diện tích dưới đường $P(X > t)$: ở mỗi thời điểm $t$ mà bạn vẫn còn phải chờ, thời gian chờ dài thêm một chút. Vậy:

$$
\begin{aligned}
\mathbb{E}[X] &= \int_0^\infty P(X > t) \, dt = \int_0^\infty e^{-\lambda t} \, dt = \frac{1}{\lambda} \\[0.9em]
\mathbb{E}[X^2] &= \int_0^\infty 2t \, P(X > t) \, dt = \frac{2}{\lambda} \int_0^\infty t \, \lambda e^{-\lambda t} \, dt = \frac{2}{\lambda} \, \mathbb{E}[X] = \frac{2}{\lambda^2}
\end{aligned}
$$

Lấy dòng dưới trừ bình phương của dòng trên: $\frac{2}{\lambda^2} - \frac{1}{\lambda^2} = \frac{1}{\lambda^2}$.
````

### Đếm khách và chờ khách là một chuyện: quá trình Poisson

Poisson trả lời *bao nhiêu khách trong một giờ*. Phân phối mũ trả lời *phải chờ bao lâu tới khách kế tiếp*. Thật ra cả hai cùng kể về một dòng khách, gọi là **quá trình Poisson** (Poisson process): khách tới lắt nhắt, người này không liên quan người kia, tốc độ trung bình $\lambda$ khách mỗi giờ giữ nguyên.

- Trong một khoảng dài $t$ giờ, số khách $N_t$ theo phân phối Poisson với trung bình $\lambda t$.
- Khoảng cách giữa hai khách liền nhau theo phân phối mũ với tốc độ $\lambda$.

Nối hai câu đó chỉ cần một nhận xét: "chờ quá $t$ giờ mà chưa thấy ai" cũng chính là "trong $t$ giờ có 0 khách".

$$
P(X > t) = P(N_t = 0) = \frac{(\lambda t)^0 e^{-\lambda t}}{0!} = e^{-\lambda t}
$$

**Ví dụ.** Quán có 20 khách mỗi giờ, pha một ly mất 3 phút. Nghe thì vừa khít: trung bình cứ 3 phút một người. Nhưng xác suất có ít nhất một người mới bước vào *trong lúc bạn đang pha* là $1 - e^{-1} \approx 63\%$. Vì khách tới lắt nhắt nên hàng vẫn dài ra, dù tính trung bình thì bạn làm vừa kịp.

Hai tính chất rất tiện khi tính toán cho một dịch vụ:

- **Gộp lại vẫn là Poisson.** Mỗi giờ có 12 đơn qua ứng dụng và 8 khách vào tận nơi, thì cả quán có một dòng Poisson 20 lượt mỗi giờ.
- **Tách ra vẫn là Poisson.** Mỗi khách có 30% khả năng gọi trà sữa, không ai nhìn ai, thì riêng dòng trà sữa là Poisson 6 ly mỗi giờ.

Giả định gãy khi khách rủ nhau tới, như giờ ra chơi cả lớp cùng ùa vào, hoặc khi tốc độ thay đổi theo giờ trong ngày. Lúc đó số đếm dao động mạnh hơn Poisson nói nhiều.

### Chuẩn hóa: đưa về cùng một thước

$$
z = \frac{x - \mu}{\sigma} \tag{1}
$$

**z-score** cho biết giá trị cách trung bình mấy độ lệch chuẩn. Bạn được 8 điểm Toán (trung bình 6, lệch chuẩn 1) và 9 điểm Văn (trung bình 8, lệch chuẩn 2). Môn nào giỏi hơn so với cả lớp? Toán có $z = 2$, Văn có $z = 0{,}5$. Toán.

Dấu $\sim$ đọc là "có phân phối". Nếu $X \sim \mathcal{N}(\mu, \sigma^2)$ thì $z \sim \mathcal{N}(0, 1)$. Chuẩn hóa đặc trưng trước khi huấn luyện chính là công thức (1).

### Định lý giới hạn trung tâm

Lấy $n$ giá trị độc lập từ **bất kỳ** phân phối nào có trung bình $\mu$ và phương sai $\sigma^2$ hữu hạn. Tính trung bình của chúng. Khi $n$ lớn dần:

$$
\bar{X} = \frac{1}{n}\sum_{i=1}^{n} X_i \;\approx\; \mathcal{N}\!\left(\mu, \frac{\sigma^2}{n}\right) \tag{2}
$$

Phân phối gốc méo mó cỡ nào cũng được, trung bình của nhiều mẫu vẫn ra hình chuông. Đây là lý do phân phối chuẩn có mặt khắp nơi, và là nền của mọi khoảng tin cậy ở [bài thống kê](/lesson/thong-ke-suy-luan).

### Hai biến cùng lúc: hiệp phương sai và tương quan

$$
\operatorname{Cov}(X, Y) = \mathbb{E}\big[(X - \mu_X)(Y - \mu_Y)\big]
\qquad
\rho = \frac{\operatorname{Cov}(X, Y)}{\sigma_X\,\sigma_Y} \in [-1, 1]
$$

Dương nghĩa là hai biến hay cùng cao cùng thấp, âm nghĩa là cái này cao thì cái kia thấp. **Tương quan** $\rho$ là hiệp phương sai đã bỏ đơn vị.

Hai công thức cộng cần nhớ. Kỳ vọng của tổng luôn bằng tổng kỳ vọng. Phương sai thì phải thêm phần chung:

$$
\operatorname{Var}(X + Y) = \operatorname{Var}(X) + \operatorname{Var}(Y) + 2\operatorname{Cov}(X, Y)
$$

Với $d$ biến, gom mọi hiệp phương sai vào ma trận $\boldsymbol{\Sigma}$ $(d \times d)$, trong đó $\boldsymbol{\Sigma}_{ij} = \operatorname{Cov}(X_i, X_j)$. **Phân phối chuẩn nhiều chiều** với trung bình $\boldsymbol{\mu}$ $(d)$ có mật độ

$$
p(\mathbf{x}) = \frac{1}{\sqrt{(2\pi)^d \lvert\boldsymbol{\Sigma}\rvert}}
\exp\!\left(-\frac{1}{2}(\mathbf{x} - \boldsymbol{\mu})^\top \boldsymbol{\Sigma}^{-1} (\mathbf{x} - \boldsymbol{\mu})\right)
$$

So với bản một chiều: $\sigma^2$ được thay bằng $\boldsymbol{\Sigma}$, phép chia được thay bằng nghịch đảo. Các đường đồng mức của nó là hình elip, trục của elip là vector riêng của $\boldsymbol{\Sigma}$. Bài về PCA sẽ dùng đúng ý này.

### Kỳ vọng có điều kiện: tính trong từng nhóm rồi gộp lại

Quán cà phê có ngày mưa và ngày nắng. Gọi $X$ là số ly bán được, $Y = 1$ là ngày mưa, $Y = 0$ là ngày nắng. Trung bình của **riêng những ngày mưa** là 40 ly, viết là $\mathbb{E}[X \mid Y = 1] = 40$, đọc là "kỳ vọng của X khi biết Y bằng 1". Đó là **kỳ vọng có điều kiện** (conditional expectation). Ngày nắng thì $\mathbb{E}[X \mid Y = 0] = 90$.

Cứ 10 ngày có 3 ngày mưa. Trung bình chung là bao nhiêu? Không phải $(40 + 90)/2 = 65$, vì ngày nắng nhiều hơn. Phải nhân mỗi trung bình với tỉ lệ của nhóm: $0{,}3 \cdot 40 + 0{,}7 \cdot 90 = 75$ ly. Viết tổng quát thì đó là **công thức kỳ vọng toàn phần** (law of total expectation):

$$
\mathbb{E}[X] = \sum_y P(Y = y)\,\mathbb{E}[X \mid Y = y] = \mathbb{E}\big[\,\mathbb{E}[X \mid Y]\,\big]
$$

Vế cuối đọc từ trong ra ngoài: tính trung bình trong từng nhóm, rồi lấy trung bình của các con số đó theo tỉ lệ nhóm.

Phương sai cũng tách được, nhưng phải đếm hai nguồn dao động:

$$
\operatorname{Var}(X) = \underbrace{\mathbb{E}\big[\operatorname{Var}(X \mid Y)\big]}_{(a)} + \underbrace{\operatorname{Var}\big(\mathbb{E}[X \mid Y]\big)}_{(b)}
$$

- Phần (a) là dao động **bên trong** nhóm: cùng là ngày mưa mà hôm bán 32 ly, hôm bán 47 ly.
- Phần (b) là dao động **giữa** các nhóm: trung bình nhảy từ 40 lên 90 khi trời nắng.

Giả sử độ lệch chuẩn là 10 ly ở ngày mưa và 15 ly ở ngày nắng. Phần (a) là $0{,}3 \cdot 10^2 + 0{,}7 \cdot 15^2 = 187{,}5$. Phần (b) là $0{,}3 \cdot (40 - 75)^2 + 0{,}7 \cdot (90 - 75)^2 = 525$. Tổng cộng 712,5, tức độ lệch chuẩn chung khoảng 26,7 ly.

Đọc hai con số này thật kỹ: $525 / 712{,}5 \approx 74\%$ dao động là do thời tiết. Biết trước trời mưa hay nắng thì bạn gỡ được 74% phương sai, phần còn lại phải nhờ thông tin khác. Đó cũng chính là ý nghĩa của $R^2$ mà bạn sẽ gặp ở [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh).

Vì sao ML quan tâm tới kỳ vọng có điều kiện? Vì nếu đã biết $Y$ mà phải đoán $X$ bằng một con số, và bị phạt theo bình phương độ lệch, thì $\mathbb{E}[X \mid Y]$ là câu trả lời tốt nhất, không cách đoán nào khác thắng được. Huấn luyện một mô hình với loss MSE chính là dạy nó bắt chước $\mathbb{E}[y \mid \mathbf{x}]$.

```video
{
  "title": "Understanding Conditional Expectation: Iterated Expectation,Adam's Law, and Eve's Law",
  "source": "Harvard Online",
  "youtubeId": "_gRQ67i7yL8",
  "searchQuery": "Harvard Online Understanding Conditional Expectation Iterated Expectation Adam s Law and Eve s Law",
  "length": "6:15",
  "lang": "en",
  "note": "Kỳ vọng và phương sai có điều kiện, kể bằng hai cái tên vui là luật Adam và luật Eve. Xem để nhớ hai công thức trên."
}
```

```video
{
  "title": "MAI391 | Chương 6 – Bài 05: Kỳ vọng, phương sai và kỳ vọng có điều kiện",
  "source": "Lớp toán thầy Phương",
  "youtubeId": "672KrPJnr64",
  "searchQuery": "Lớp toán thầy Phương MAI391 Chương 6 Bài 05 Kỳ vọng phương sai và kỳ vọng có điều kiện",
  "length": "29:32",
  "lang": "vi",
  "note": "Kỳ vọng, phương sai và kỳ vọng có điều kiện theo kiểu bài giảng, có ví dụ tính tay."
}
```

### Họ hàng của sáu phân phối ấy

Đọc tài liệu ML, bạn sẽ gặp thêm chừng mười cái tên nữa: Gamma, log-chuẩn, khi bình phương, t, đa thức... Không cần học thuộc. Gần như tất cả đều sinh ra từ sáu phân phối ở trên bằng một thao tác đơn giản, nên chỉ cần nhớ **câu chuyện** của từng cái:

![Sơ đồ họ hàng các phân phối. Hàng trên là nhóm đếm: Bernoulli đếm qua n lần thử thành nhị thức; n rất lớn và p rất nhỏ thì thành Poisson; tốc độ mỗi ngày mỗi khác thì thành nhị thức âm. Bernoulli thử tới khi có thì ra hình học, nhị thức có hơn hai kết quả thì ra đa thức. Poisson chờ lần kế tiếp thì ra phân phối mũ, chờ đủ a lần thì ra Gamma. Cộng rất nhiều thứ nhỏ lại thì ra chuẩn; lấy e mũ thì ra log-chuẩn, cộng bình phương k số thì ra khi bình phương, từ đó ra F và t.](/images/ho-hang-phan-phoi.svg)

| Phân phối | Câu chuyện | Trung bình | Phương sai |
|---|---|---|---|
| **Hình học** $(p)$ | Thử mấy lần mới có lần đầu | $\frac{1}{p}$ | $\frac{1-p}{p^2}$ |
| **Nhị thức âm** $(\mu, r)$ | Đếm, nhưng tốc độ mỗi ngày mỗi khác | $\mu$ | $\mu + \frac{\mu^2}{r}$ |
| **Siêu bội** $(N, K, n)$ | Bốc $n$ món từ hộp $N$ món có $K$ món hỏng, không trả lại | $n\frac{K}{N}$ | $n\frac{K}{N}\left(1 - \frac{K}{N}\right)\frac{N - n}{N - 1}$ |
| **Đa thức** $(n, \mathbf{p})$ | $n$ lượt chọn trong $K$ món, món $k$ được mấy lượt | $n p_k$ | $n p_k (1 - p_k)$ |
| **Gamma** $(a, b)$ | Chờ đủ $a$ khách, mỗi giờ trung bình $b$ khách | $\frac{a}{b}$ | $\frac{a}{b^2}$ |
| **Log-chuẩn** $(\mu, \sigma^2)$ | Nhân rất nhiều thay đổi nhỏ với nhau | $e^{\mu + \sigma^2/2}$ | $(e^{\sigma^2} - 1)\,e^{2\mu + \sigma^2}$ |
| **Khi bình phương** $(k)$ | Cộng bình phương của $k$ số chuẩn $\mathcal{N}(0, 1)$ | $k$ | $2k$ |
| **t** $(\nu)$ | Như chuẩn, nhưng độ lệch chuẩn chỉ là ước lượng từ ít mẫu | $0$ | $\frac{\nu}{\nu - 2}$ |
| **Beta** $(a, b)$ | Một tỉ lệ chưa biết, nằm giữa 0 và 1 | $\frac{a}{a+b}$ | $\frac{ab}{(a+b)^2(a+b+1)}$ |

Bốn cái đáng dừng lại một chút.

**Siêu bội** (hypergeometric) là nhị thức khi bốc xong *không bỏ lại*. Hộp 10 ly có 3 ly nứt, lấy ra 4 ly. Số cách lấy toàn ly lành là $\binom{7}{4} = 35$ trên tổng số $\binom{10}{4} = 210$ cách, nên xác suất là $\frac{1}{6}$. Nhị thức thì nói $0{,}7^4 = 0{,}24$, vì nó tưởng mỗi lần bốc hộp vẫn còn nguyên 10 ly. Hộp càng lớn so với số món lấy ra thì hai con số càng sát nhau. Đây cũng là phân phối nằm sau [kiểm định chính xác của Fisher](/lesson/chon-kiem-dinh-thong-ke).

**Log-chuẩn** giải thích vì sao thu nhập, giá nhà, độ trễ của máy chủ đều có đuôi dài. Lương không *cộng thêm* 500 nghìn mỗi năm mà *nhân* với 1,05 hay 1,1. Lấy log thì phép nhân thành phép cộng, cộng nhiều thứ nhỏ lại thì ra hình chuông. Vì vậy với loại dữ liệu này, lấy log trước là bước rất tự nhiên. Trung vị của nó là $e^\mu$, còn trung bình $e^{\mu + \sigma^2/2}$ luôn lớn hơn, do vài giá trị khổng lồ kéo lên.

**Đa thức** là nhị thức khi có nhiều hơn hai kết quả:

$$
P(N_1 = n_1, \dots, N_K = n_K) = \frac{n!}{n_1!\, n_2! \cdots n_K!}\; p_1^{n_1}\, p_2^{n_2} \cdots p_K^{n_K} \tag{3}
$$

- $\mathbf{p}$: $(K)$, xác suất của từng món, cộng lại bằng 1. $n_1 + \dots + n_K = n$.

Khi $n = 1$, nó có tên riêng là phân phối **nhiều lớp** (categorical). Đó chính là thứ mà softmax tạo ra ở cuối mọi mô hình phân loại, và mỗi lần ChatGPT hay Claude viết thêm một từ là một lần bốc thăm từ phân phối này.

**t** trông y hệt hình chuông nhưng đuôi dày hơn nhiều. Xác suất rơi xa quá 4 đơn vị là 0,006% với phân phối chuẩn, còn với t có 5 bậc tự do là 1%, gấp khoảng 160 lần. Mô hình giả định sai số theo phân phối chuẩn coi một điểm lệch 4 đơn vị là chuyện gần như không thể, nên nó sẽ bẻ cong mọi thứ để chiều điểm đó. Đổi sang t là một cách làm mô hình bớt hoảng trước dữ liệu lạ.

Phân phối **F** là tỉ số của hai phương sai, bạn sẽ gặp khi [so sánh nhiều nhóm cùng lúc](/lesson/chon-kiem-dinh-thong-ke). **Beta** và **Gamma** là hai nhân vật chính của [suy luận Bayes](/lesson/suy-luan-bayes).

## Trực quan hóa và video

![Sáu ô, mỗi ô một phân phối: nhị thức, Poisson, đều, mũ, chuẩn, và ô cuối là định lý giới hạn trung tâm: trung bình của 1, 5 và 30 giá trị lấy từ phân phối mũ, càng nhiều giá trị càng giống hình chuông.](/images/cac-phan-phoi.svg)

Nhìn hình rồi tự gán câu chuyện cho từng ô: số bánh bán được trên 20 khách, số khách mỗi giờ, thời điểm xe buýt tới, thời gian chờ khách kế tiếp, trọng lượng ly cà phê. Ô cuối cho thấy phân phối mũ lệch hẳn về một bên, vậy mà trung bình của 30 giá trị đã gần đối xứng.

```video
{
  "title": "Binomial distributions | Probabilities of probabilities, part 1",
  "source": "3Blue1Brown",
  "youtubeId": "8idr1WZ1A7Q",
  "searchQuery": "3Blue1Brown Binomial distributions Probabilities of probabilities, part 1",
  "length": "12:34",
  "lang": "en",
  "note": "Phân phối nhị thức qua câu hỏi: nên tin người bán có 10 đánh giá tốt hay 200 đánh giá?"
}
```

```video
{
  "title": "But what is the Central Limit Theorem?",
  "source": "3Blue1Brown",
  "youtubeId": "zeJD6dqJ5lo",
  "searchQuery": "3Blue1Brown But what is the Central Limit Theorem",
  "length": "31:15",
  "lang": "en",
  "note": "Định lý giới hạn trung tâm bằng hình động tuyệt đẹp."
}
```

```video
{
  "title": "Định lý giới hạn trung tâm (Central Limit Theorem) | Phân Tích Thống Kê 12 | Learn to do SCIENCE",
  "source": "Learn to do SCIENCE",
  "youtubeId": "Lf-xdLt_DPI",
  "searchQuery": "Learn to do SCIENCE Định lý giới hạn trung tâm (Central Limit Theorem) Phân Tích Thống Kê 12 Learn to do SCIENCE",
  "length": "21:34",
  "lang": "vi",
  "note": "Định lý giới hạn trung tâm giải thích chậm bằng tiếng Việt, có ví dụ nghiên cứu."
}
```

```video
{
  "title": "An Introduction to the Poisson Distribution",
  "source": "jbstatistics",
  "youtubeId": "jmqZG6roVqU",
  "searchQuery": "jbstatistics An Introduction to the Poisson Distribution",
  "length": "9:03",
  "lang": "en",
  "note": "Phân phối Poisson và điều kiện để dùng nó."
}
```

```video
{
  "title": "Multivariate Normal (Gaussian) Distribution Explained",
  "source": "DataMListic",
  "youtubeId": "UVvuwv-ne1I",
  "searchQuery": "DataMListic Multivariate Normal (Gaussian) Distribution Explained",
  "length": "7:08",
  "lang": "en",
  "note": "Phân phối chuẩn nhiều chiều và ý nghĩa của ma trận hiệp phương sai."
}
```

```video
{
  "title": "The Connection Between the Exponential Distribution and the Poisson Process",
  "source": "Steve Brunton",
  "youtubeId": "OWYGlwy0lkI",
  "searchQuery": "Steve Brunton The Connection Between the Exponential Distribution and the Poisson Process",
  "length": "10:13",
  "lang": "en",
  "note": "Vì sao thời gian chờ theo phân phối mũ và số khách theo Poisson là hai mặt của cùng một dòng khách."
}
```

## Code thực hành

### Công thức đối chiếu với mô phỏng

```python title="Poisson: công thức và mô phỏng"
import math
import numpy as np

rng = np.random.default_rng(0)
lam = 12                                       # trung bình 12 khách mỗi giờ


def poisson(k: int, lam: float) -> float:
    return lam**k * math.exp(-lam) / math.factorial(k)


khach = rng.poisson(lam, size=200_000)
print(f"Trung bình {khach.mean():.2f}, phương sai {khach.var():.2f}")

hon_20 = 1 - sum(poisson(k, lam) for k in range(21))
print(f"P(hơn 20 khách): công thức {hon_20:.4f},"
      f" mô phỏng {(khach > 20).mean():.4f}")
```

```output
Trung bình 11.99, phương sai 11.99
P(hơn 20 khách): công thức 0.0116, mô phỏng 0.0116
```

Trung bình 12 khách mà có giờ lên tới hơn 20 khách thì có cần thuê thêm người không? Giờ bạn có con số để quyết định: chuyện đó xảy ra khoảng 1% số giờ.

### Kiểm tra sơ đồ họ hàng bằng mô phỏng

Mỗi mũi tên trong sơ đồ là một câu chuyện, và câu chuyện nào cũng diễn lại được bằng số ngẫu nhiên. Trong mỗi cặp số dưới đây, số bên trái là kết quả diễn lại 200.000 lần, số bên phải là công thức:

```python title="Diễn lại câu chuyện, rồi so với công thức"
import numpy as np
from scipy import stats

rng = np.random.default_rng(0)
n = 200_000


def so_sanh(ten, mau, ly_thuyet):
    """So mô phỏng với công thức: trung bình, phương sai, mốc 90%."""
    mo_phong = (mau.mean(), mau.var(), np.quantile(mau, 0.9))
    cong_thuc = (*ly_thuyet.stats("mv"), ly_thuyet.ppf(0.9))
    print(f"{ten:<16}" + "".join(f"{a:8.2f} {b:7.2f}"
                                 for a, b in zip(mo_phong, cong_thuc)))


print(f"{'':<16}{'trung bình':>16}{'phương sai':>16}{'mốc 90%':>16}")
# Chờ đủ 3 khách, trung bình 2 khách mỗi giờ: cộng ba lần chờ
cho = rng.exponential(1 / 2, size=(n, 3)).sum(axis=1)
so_sanh("Gamma(3, 2)", cho, stats.gamma(3, scale=1 / 2))
# Tung tới khi ra "có" lần đầu, xác suất có là 0,2
tung = (rng.random((n, 100)) < 0.2).argmax(axis=1) + 1
so_sanh("Hình học", tung, stats.geom(0.2))
# Mỗi ngày tăng giảm vài phần trăm, sau 50 ngày
gia = np.exp(rng.normal(0, 0.1, size=(n, 50)).sum(axis=1))
so_sanh("Log-chuẩn", gia, stats.lognorm(s=0.1 * np.sqrt(50)))
# Cộng bình phương của 4 số chuẩn
binh = (rng.normal(size=(n, 4)) ** 2).sum(axis=1)
so_sanh("Khi bình phương", binh, stats.chi2(4))
# Chia một số chuẩn cho độ lệch chuẩn ước lượng từ 5 bậc tự do
t = rng.normal(size=n) / np.sqrt(rng.chisquare(5, n) / 5)
so_sanh("t(5)", t, stats.t(5))
# Tốc độ đông khách mỗi ngày mỗi khác, rồi mới đếm khách
dem = rng.poisson(rng.gamma(4, 12 / 4, size=n))
so_sanh("Nhị thức âm", dem, stats.nbinom(4, 4 / (4 + 12)))
```

```output
                      trung bình      phương sai         mốc 90%
Gamma(3, 2)         1.50    1.50    0.75    0.75    2.66    2.66
Hình học            5.01    5.00   20.09   20.00   11.00   11.00
Log-chuẩn           1.29    1.28    1.09    1.07    2.48    2.47
Khi bình phương     4.01    4.00    8.08    8.00    7.79    7.78
t(5)               -0.00    0.00    1.67    1.67    1.47    1.48
Nhị thức âm        12.03   12.00   48.33   48.00   21.00   21.00
```

Dòng cuối đáng nhớ nhất. Trung bình vẫn là 12 khách như quán ở đầu bài, nhưng phương sai là 48 chứ không phải 12. Chỉ cần tốc độ đông khách thay đổi từ ngày này sang ngày khác là số khách "vón cục" lên gấp bốn lần Poisson. Khi dữ liệu đếm của bạn có phương sai lớn hơn trung bình nhiều, nhị thức âm thường hợp hơn.

### Một dòng khách, hai cách nhìn

Đoạn này chỉ sinh ra *khoảng cách* giữa các khách bằng phân phối mũ, rồi đếm xem mỗi giờ có bao nhiêu người:

```python title="Quá trình Poisson: chờ là mũ, đếm là Poisson"
import numpy as np

rng = np.random.default_rng(3)
TOC_DO = 20                     # khách mỗi giờ
GIO = 20_000                    # mô phỏng bấy nhiêu giờ

cho = rng.exponential(1 / TOC_DO, size=int(TOC_DO * GIO * 1.05))
luc_toi = np.cumsum(cho)        # giờ mà từng khách bước vào
luc_toi = luc_toi[luc_toi < GIO]

moi_gio = np.bincount(luc_toi.astype(int), minlength=GIO)
print(f"khách mỗi giờ:   trung bình {moi_gio.mean():.2f}, "
      f"phương sai {moi_gio.var():.2f}")

# Tách: mỗi khách có 30% khả năng gọi trà sữa
tra_sua = luc_toi[rng.random(len(luc_toi)) < 0.3]
dem = np.bincount(tra_sua.astype(int), minlength=GIO)
print(f"trà sữa mỗi giờ: trung bình {dem.mean():.2f}, "
      f"phương sai {dem.var():.2f}")

# Pha một ly mất 3 phút: có ai tới trong lúc đó không?
co_nguoi = (np.diff(luc_toi) < 3 / 60).mean()
print(f"có người tới trong 3 phút: {co_nguoi:.1%}, "
      f"công thức {1 - np.exp(-TOC_DO * 3 / 60):.1%}")
```

```output
khách mỗi giờ:   trung bình 19.95, phương sai 20.04
trà sữa mỗi giờ: trung bình 5.99, phương sai 6.00
có người tới trong 3 phút: 63.1%, công thức 63.2%
```

Trung bình và phương sai gần như bằng nhau, đúng dấu hiệu của Poisson, dù trong code không có dòng nào nhắc tới Poisson.

### Tách dao động theo nhóm

```python title="Kỳ vọng và phương sai toàn phần trên 200.000 ngày mô phỏng"
import numpy as np

rng = np.random.default_rng(0)
n = 200_000
mua = rng.random(n) < 0.3                       # 30% là ngày mưa
ban = np.where(mua, rng.normal(40, 10, n), rng.normal(90, 15, n))

ti_le = np.array([mua.mean(), 1 - mua.mean()])
tb = np.array([ban[mua].mean(), ban[~mua].mean()])
ps = np.array([ban[mua].var(), ban[~mua].var()])

chung = ti_le @ tb                              # kỳ vọng toàn phần
trong = ti_le @ ps                              # dao động trong nhóm
giua = ti_le @ (tb - chung) ** 2                # dao động giữa hai nhóm
print(f"trung bình: gộp nhóm {chung:.3f}, tính thẳng {ban.mean():.3f}")
print(f"phương sai: {trong:.1f} + {giua:.1f} = {trong + giua:.1f}, "
      f"tính thẳng {ban.var():.1f}")
print(f"thời tiết giải thích {giua / ban.var():.0%} dao động")

# Đoán số ly của một ngày: biết thời tiết và không biết
doan = np.where(mua, tb[0], tb[1])
print(f"MSE khi đoán {chung:.0f} ly mỗi ngày:  "
      f"{((ban - chung) ** 2).mean():.1f}")
print(f"MSE khi đoán theo thời tiết: {((ban - doan) ** 2).mean():.1f}")
```

```output
trung bình: gộp nhóm 75.044, tính thẳng 75.044
phương sai: 187.7 + 526.6 = 714.3, tính thẳng 714.3
thời tiết giải thích 74% dao động
MSE khi đoán 75 ly mỗi ngày:  714.3
MSE khi đoán theo thời tiết: 187.7
```

Hai cách tính trùng nhau tới từng chữ số, vì công thức này đúng cho mọi bảng dữ liệu chứ không chỉ đúng về lâu dài. Hai dòng cuối là lý do người ta đi tìm thêm đặc trưng: mỗi đặc trưng tốt chuyển bớt dao động từ "không biết vì sao" sang "đã giải thích được".

### Giới hạn trung tâm và mẫu chuẩn nhiều chiều

```python title="Trung bình của phân phối méo vẫn thành hình chuông"
import numpy as np

rng = np.random.default_rng(0)
for n in (1, 5, 30, 200):
    tb = rng.exponential(1.0, size=(50_000, n)).mean(axis=1)
    xien = ((tb - tb.mean()) ** 3).mean() / tb.std() ** 3
    trong = (np.abs(tb - 1) < 1 / np.sqrt(n)).mean()
    print(f"n = {n:>3}: độ xiên {xien:4.2f},"
          f" {trong:.1%} nằm trong 1 độ lệch chuẩn")
```

```output
n =   1: độ xiên 2.02, 86.3% nằm trong 1 độ lệch chuẩn
n =   5: độ xiên 0.89, 69.6% nằm trong 1 độ lệch chuẩn
n =  30: độ xiên 0.37, 68.9% nằm trong 1 độ lệch chuẩn
n = 200: độ xiên 0.14, 68.3% nằm trong 1 độ lệch chuẩn
```

**Độ xiên** (skewness) đo phân phối nghiêng về một bên bao nhiêu, đối xứng thì bằng 0. Đừng nhầm nó với độ lệch chuẩn. Càng gộp nhiều giá trị, độ xiên càng gần 0 và tỉ lệ ở cột cuối càng gần con số 68% của phân phối chuẩn.

```python title="Lấy mẫu chuẩn nhiều chiều từ số ngẫu nhiên thường"
import numpy as np

rng = np.random.default_rng(0)
mu = np.array([165.0, 60.0])                    # chiều cao, cân nặng
Sigma = np.array([[49.0, 42.0], [42.0, 81.0]])  # (2, 2)

L = np.linalg.cholesky(Sigma)                   # Sigma = L L^T
z = rng.normal(size=(100_000, 2))               # các biến độc lập N(0, 1)
x = mu + z @ L.T                                # (100000, 2)

print("Trung bình:", x.mean(axis=0).round(1))
print("Hiệp phương sai:\n", np.cov(x, rowvar=False).round(0))
print("Tương quan:", np.corrcoef(x, rowvar=False)[0, 1].round(2))
```

```output
Trung bình: [165.  60.]
Hiệp phương sai:
 [[49. 42.]
 [42. 81.]]
Tương quan: 0.66
```

Nhân với $\mathbf{L}$ là kéo giãn và nghiêng đám mây tròn thành elip. Mô hình sinh ảnh cũng bắt đầu từ nhiễu $\mathcal{N}(0, 1)$ rồi biến đổi dần như vậy, chỉ là phép biến đổi phức tạp hơn nhiều.

## Bẫy thường gặp trong production

**1. Mặc định mọi thứ là phân phối chuẩn.** Thu nhập, lượt xem, giá trị đơn hàng, độ trễ của máy chủ đều có **đuôi dài**: phần lớn nhỏ, vài cái khổng lồ. Trung bình bị vài giá trị đó kéo lên. Với độ trễ, hãy báo cáo phân vị 50, 95 và 99 thay vì trung bình và độ lệch chuẩn. Với tiền, thử lấy log trước.

```python title="Trung bình nói dối khi đuôi dài"
import numpy as np

ms = np.random.default_rng(0).lognormal(mean=3.5, sigma=1.0, size=100_000)
p50, p95, p99 = np.percentile(ms, [50, 95, 99])
print(f"Trung bình {ms.mean():.0f} ms, trung vị {p50:.0f} ms")
print(f"p95 {p95:.0f} ms, p99 {p99:.0f} ms")
print(f"Chậm hơn trung bình: {(ms > ms.mean()).mean():.0%} số lần gọi")
```

```output
Trung bình 55 ms, trung vị 33 ms
p95 170 ms, p99 341 ms
Chậm hơn trung bình: 31% số lần gọi
```

**2. Hiểu nhầm mật độ là xác suất.** Mật độ có thể lớn hơn 1. Nó chỉ thành xác suất sau khi nhân với bề rộng của khoảng. Thấy `norm.pdf(...)` trả về 3,9 đừng vội đi tìm lỗi.

**3. Tương quan bằng 0 mà vẫn phụ thuộc.** Tương quan chỉ đo quan hệ **theo đường thẳng**. Nếu $X$ đối xứng quanh 0 và $Y = X^2$ thì tương quan bằng 0 dù biết $X$ là biết chắc $Y$. Loại bỏ đặc trưng chỉ vì tương quan thấp có thể vứt đi thông tin quý. Hãy vẽ biểu đồ.

**4. Chia cho $n$ hay $n - 1$?** `np.var` và `np.std` chia cho $n$, còn pandas `.var()` và `.std()` chia cho $n - 1$. Tính cùng một cột bằng hai thư viện ra hai số khác nhau là vì vậy. Với mẫu, $n - 1$ cho ước lượng không lệch, ghi `ddof=1` trong NumPy. Dữ liệu lớn thì khác biệt không đáng kể, nhưng phải thống nhất giữa lúc huấn luyện và lúc chạy thật.

## Kiểm tra hiểu bài

```quiz id="phan-phoi"
[
  {
    "id": "chon-phan-phoi",
    "prompt": "Muốn mô hình hóa **số** cuộc gọi tới tổng đài trong một phút. Bắt đầu từ phân phối nào?",
    "options": [
      { "text": "Chuẩn, vì nó phổ biến nhất", "explanation": "Số cuộc gọi là số nguyên không âm, thường nhỏ, nên hình chuông liên tục không hợp." },
      { "text": "Mũ", "explanation": "Phân phối mũ mô tả thời gian giữa hai cuộc gọi, không phải số cuộc gọi." },
      { "text": "Poisson", "explanation": "Đúng. Đếm sự kiện độc lập trong một khoảng thời gian. Nhớ kiểm tra phương sai có gần bằng trung bình không.", "correct": true },
      { "text": "Bernoulli", "explanation": "Bernoulli chỉ có hai kết quả là 0 và 1." }
    ]
  },
  {
    "id": "cong-phuong-sai",
    "prompt": "Tổng của 100 biến độc lập, mỗi biến có độ lệch chuẩn 2. Độ lệch chuẩn của tổng là?",
    "options": [
      { "text": "200", "explanation": "Phương sai cộng với nhau, còn độ lệch chuẩn thì không." },
      { "text": "20", "explanation": "Đúng. Phương sai của tổng là 100 × 4 = 400, lấy căn được 20.", "correct": true },
      { "text": "2", "explanation": "Đó là của một biến." },
      { "text": "0,2", "explanation": "Đó là độ lệch chuẩn của **trung bình** 100 biến." }
    ]
  },
  {
    "id": "z-score",
    "prompt": "Chiều cao có trung bình 165 cm, độ lệch chuẩn 7 cm, gần chuẩn. Khoảng bao nhiêu phần trăm người cao hơn 179 cm?",
    "options": [
      { "text": "5%", "explanation": "5% là cả hai đuôi cộng lại, tính cả người thấp dưới 151 cm." },
      { "text": "2,5%", "explanation": "Đúng. 179 là $z = 2$. Ngoài hai độ lệch chuẩn có 5%, chia đều hai bên.", "correct": true },
      { "text": "16%", "explanation": "Đó là phần cao hơn một độ lệch chuẩn." },
      { "text": "32%", "explanation": "Đó là cả hai đuôi ngoài một độ lệch chuẩn." }
    ]
  },
  {
    "id": "clt",
    "prompt": "Thời gian một yêu cầu có phân phối lệch rất mạnh. Trung bình của mỗi nhóm 500 yêu cầu có dạng gì?",
    "options": [
      { "text": "Lệch mạnh y như phân phối gốc, vì vẫn là dữ liệu đó", "explanation": "Trung bình của nhiều giá trị làm hình dạng gốc mờ đi." },
      { "text": "Gần phân phối chuẩn, tập trung quanh trung bình thật", "explanation": "Đúng, theo định lý giới hạn trung tâm, miễn là phương sai hữu hạn.", "correct": true },
      { "text": "Phân phối đều, vì nhóm nào cũng có 500 yêu cầu", "explanation": "Không có cơ chế nào tạo ra phân phối đều ở đây." },
      { "text": "Không biết được, trừ khi biết rõ dạng phân phối gốc", "explanation": "Định lý giới hạn trung tâm áp dụng cho mọi phân phối có phương sai hữu hạn." }
    ]
  },
  {
    "id": "ky-vong-toan-phan",
    "prompt": "Lớp A có 40 bạn, điểm trung bình 6. Lớp B có 10 bạn, điểm trung bình 9. Điểm trung bình của cả 50 bạn là bao nhiêu?",
    "options": [
      { "text": "7,5 điểm", "explanation": "Đó là trung bình của hai trung bình, chỉ đúng khi hai lớp đông bằng nhau." },
      { "text": "6,6 điểm", "explanation": "Đúng. Nhân mỗi trung bình với tỉ lệ của lớp: 0,8 × 6 + 0,2 × 9 = 6,6. Lớp đông kéo kết quả về phía mình.", "correct": true },
      { "text": "8,4 điểm", "explanation": "Bạn đã gán nhầm tỉ lệ: lớp A chiếm 80% chứ không phải lớp B." },
      { "text": "Chưa đủ dữ liệu để tính", "explanation": "Muốn tính trung bình chung thì chỉ cần trung bình và sĩ số của từng lớp." }
    ]
  }
]
```

**Bài tập nhỏ.** Trung bình cứ 4 phút có một khách vào quán. Bạn vừa đi rửa tay 3 phút. Xác suất có ít nhất một khách phải chờ là bao nhiêu? Tính bằng hai cách: phân phối mũ và phân phối Poisson.

````solution
Tốc độ là $\frac{1}{4}$ khách mỗi phút.

- **Mũ:** không có ai tới trong 3 phút nghĩa là thời gian chờ lớn hơn 3, xác suất $e^{-3/4}$.
- **Poisson:** trong 3 phút trung bình có $0{,}75$ khách, xác suất có 0 khách là $\frac{0{,}75^0 e^{-0{,}75}}{0!} = e^{-0{,}75}$.

Hai cách trùng nhau, vì chúng là hai góc nhìn của cùng một quá trình.

```python title="Kiểm tra bằng mô phỏng"
import math
import numpy as np

rng = np.random.default_rng(0)
print("Công thức:", round(1 - math.exp(-3 / 4), 3))
print("Mũ:       ", (rng.exponential(4, 200_000) <= 3).mean().round(3))
print("Poisson:  ", (rng.poisson(3 / 4, 200_000) >= 1).mean().round(3))
```

```output
Công thức: 0.528
Mũ:        0.53
Poisson:   0.527
```

NumPy nhận tham số của phân phối mũ là **trung bình** (4), không phải tốc độ (1/4). Nhầm chỗ này rất phổ biến.
````

Bài tính tay: [bộ đề phân phối xác suất](/problems/phan-phoi). Bài sau đi ngược lại: có dữ liệu rồi, làm sao [đoán ra tham số](/lesson/uoc-luong-mle-va-map) của phân phối?
