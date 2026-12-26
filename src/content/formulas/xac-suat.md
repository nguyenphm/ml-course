---
title: Xác suất
description: Cách đếm, cách cộng, nhân và lật ngược xác suất, kỳ vọng, phương sai và các phân phối gặp hằng ngày.
---

## Đếm

### Hoán vị

$$
n! = n(n-1)(n-2)\cdots 1, \qquad 0! = 1
$$

Số cách xếp $n$ thứ khác nhau thành một hàng.

### Chỉnh hợp

$$
A_n^k = \frac{n!}{(n-k)!}
$$

Chọn $k$ trong $n$ thứ và **có** xét thứ tự, ví dụ trao giải nhất, nhì, ba.

### Tổ hợp

$$
\binom{n}{k} = \frac{n!}{k!\,(n-k)!}
$$

Chọn $k$ trong $n$ thứ, **không** xét thứ tự. Trong Python: `math.comb(n, k)`.

### Nhị thức Newton

$$
(a + b)^n = \sum_{k=0}^{n} \binom{n}{k} a^k b^{n-k}
$$

Khai triển lũy thừa của một tổng. Cho $a = p$, $b = 1 - p$ thì ra phân phối nhị thức.

### Nghịch lý sinh nhật

$$
P = 1 - \prod_{i=0}^{k-1}\left(1 - \frac{i}{n}\right) \approx 1 - e^{-k(k-1)/(2n)}
$$

Bốc $k$ phần tử vào $n$ ô, xác suất có ít nhất hai phần tử chung ô. Va chạm bắt đầu đáng lo khi $k \approx \sqrt{n}$. Dùng để ước lượng va chạm mã băm. [Luyện tập](/practice/trung-sinh-nhat).

### Hoán vị có phần tử giống nhau

$$
\frac{n!}{n_1!\,n_2!\cdots n_m!}, \qquad n_1 + n_2 + \cdots + n_m = n
$$

Số cách xếp $n$ thứ gồm $m$ loại, loại $i$ có $n_i$ thứ giống hệt nhau. Cũng là số cách chia $n$ mẫu thành các nhóm có cỡ cho trước.

### Chọn có lặp, không kể thứ tự

$$
\binom{n + k - 1}{k}
$$

Số cách mua $k$ ly trà từ $n$ vị, trùng vị cũng được. Cũng là số bộ số nguyên không âm $x_1 + \cdots + x_n = k$.

### Tam giác Pascal

$$
\binom{n}{k} = \binom{n - 1}{k - 1} + \binom{n - 1}{k}, \qquad \sum_{k=0}^{n} \binom{n}{k} = 2^n
$$

Nhóm được chọn hoặc có An, hoặc không có An. Tổng cả hàng là số tập con của $n$ thứ. [Luyện tập](/practice/tam-giac-pascal).

### Không ai về đúng chỗ

$$
D(n) = n! \sum_{k=0}^{n} \frac{(-1)^k}{k!}, \qquad \frac{D(n)}{n!} \to \frac{1}{e} \approx 0{,}368
$$

Số cách xáo $n$ thứ sao cho không thứ nào nằm lại chỗ cũ. Trung bình thì luôn có đúng một thứ nằm lại, dù $n$ là bao nhiêu. [Luyện tập](/practice/nham-mu).

## Quy tắc xác suất

### Phần bù

$$
P(A^c) = 1 - P(A)
$$

Hễ gặp "ít nhất một" thì tính "không có lần nào" trước cho nhanh.

### Quy tắc cộng

$$
P(A \cup B) = P(A) + P(B) - P(A \cap B)
$$

Trừ phần chung vì đã bị đếm hai lần.

### Xác suất có điều kiện

$$
P(A \mid B) = \frac{P(A \cap B)}{P(B)}, \qquad P(B) > 0
$$

Xác suất của $A$ khi đã biết $B$ xảy ra: chỉ xét những trường hợp có $B$, rồi đếm xem trong đó bao nhiêu phần có $A$.

### Quy tắc nhân

$$
P(A_1, \dots, A_n) = P(A_1)\,P(A_2 \mid A_1)\cdots P(A_n \mid A_1, \dots, A_{n-1})
$$

Mô hình ngôn ngữ dùng đúng công thức này: xác suất của câu là tích xác suất từng từ khi biết các từ trước.

### Biến cố độc lập

$$
P(A \cap B) = P(A)\,P(B) \iff P(A \mid B) = P(A)
$$

Biết cái này không giúp gì cho việc đoán cái kia.

### Độc lập có điều kiện

$$
P(A, B \mid C) = P(A \mid C)\,P(B \mid C)
$$

Độc lập sau khi đã biết $C$. Naive Bayes giả định điều này cho các từ trong từng lớp email.

### Xác suất toàn phần

$$
P(B) = \sum_i P(B \mid A_i)\,P(A_i)
$$

Chia ra từng trường hợp rồi cộng lại. Các $A_i$ không trùng nhau và phủ hết mọi khả năng.

### Công thức Bayes

$$
P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)}
$$

Đổi chiều điều kiện: từ "bệnh thì xét nghiệm dương tính" sang "dương tính thì có bệnh". Dùng khi biết tỉ lệ ban đầu $P(A)$ và độ tin cậy của bằng chứng $P(B \mid A)$.

### Bayes dạng odds

$$
\frac{P(A \mid B)}{P(A^c \mid B)} = \frac{P(A)}{P(A^c)} \cdot \frac{P(B \mid A)}{P(B \mid A^c)}
$$

Odds mới bằng odds cũ nhân với sức nặng của bằng chứng. Nhẩm trong đầu dễ hơn công thức gốc.

### Ba tiên đề của xác suất

$$
P(A) \ge 0, \qquad P(\Omega) = 1, \qquad P\Big(\bigcup_i A_i\Big) = \sum_i P(A_i)
$$

Điều cuối chỉ đúng khi các $A_i$ xung khắc từng đôi. Mọi quy tắc khác đều suy ra từ ba dòng này.

### Nguyên lý bù trừ

$$
\begin{aligned}
P(A \cup B \cup C) = \; & P(A) + P(B) + P(C) \\[0.4em]
& - P(A \cap B) - P(A \cap C) - P(B \cap C) \\[0.4em]
& + P(A \cap B \cap C)
\end{aligned}
$$

Cộng từng cái, trừ từng cặp, cộng từng bộ ba, cứ thế đổi dấu. Dùng để đếm cũng được. [Luyện tập](/practice/chia-het-it-nhat-mot).

## Kỳ vọng và phương sai

### Kỳ vọng

$$
\mathbb{E}[X] = \sum_x x\,P(X = x), \qquad \mathbb{E}[X] = \int x f(x)\,dx
$$

Trung bình về lâu dài. Công thức trái cho biến rời rạc, phải cho biến liên tục có mật độ $f$.

### Kỳ vọng của một hàm

$$
\mathbb{E}[g(X)] = \sum_x g(x)\,P(X = x)
$$

Không cần tìm phân phối của $g(X)$. Lưu ý $\mathbb{E}[g(X)]$ thường khác $g(\mathbb{E}[X])$.

### Kỳ vọng có tính tuyến tính

$$
\mathbb{E}[aX + bY + c] = a\,\mathbb{E}[X] + b\,\mathbb{E}[Y] + c
$$

Luôn đúng, kể cả khi $X$ và $Y$ phụ thuộc nhau.

### Phương sai

$$
\operatorname{Var}(X) = \mathbb{E}[(X - \mathbb{E}[X])^2] = \mathbb{E}[X^2] - (\mathbb{E}[X])^2
$$

Mức dao động quanh trung bình. Lấy căn bậc hai được độ lệch chuẩn, cùng đơn vị với dữ liệu.

### Phương sai của tổ hợp

$$
\operatorname{Var}(aX + bY) = a^2\operatorname{Var}(X) + b^2\operatorname{Var}(Y) + 2ab\operatorname{Cov}(X, Y)
$$

Độc lập thì số hạng cuối bằng 0. Trừ hai biến độc lập thì phương sai vẫn cộng.

### Hiệp phương sai

$$
\operatorname{Cov}(X, Y) = \mathbb{E}[XY] - \mathbb{E}[X]\,\mathbb{E}[Y]
$$

Dương khi hai biến cùng tăng cùng giảm. Độc lập thì bằng 0, nhưng bằng 0 chưa chắc độc lập.

### Hệ số tương quan

$$
\rho = \frac{\operatorname{Cov}(X, Y)}{\sigma_X\,\sigma_Y} \in [-1, 1]
$$

Hiệp phương sai đã bỏ đơn vị. Chỉ đo quan hệ theo đường thẳng.

### Kỳ vọng toàn phần

$$
\mathbb{E}[X] = \mathbb{E}\big[\mathbb{E}[X \mid Y]\big]
$$

Tính trung bình trong từng nhóm rồi lấy trung bình có trọng số giữa các nhóm.

### Phương sai toàn phần

$$
\operatorname{Var}(X) = \mathbb{E}\big[\operatorname{Var}(X \mid Y)\big] + \operatorname{Var}\big(\mathbb{E}[X \mid Y]\big)
$$

Dao động trong nhóm cộng dao động giữa các nhóm. Mẫu công thức này lặp lại trong phân tích bias–variance.

### Hàm sinh mô-men

$$
M_X(t) = \mathbb{E}[e^{tX}], \qquad M_X'(0) = \mathbb{E}[X], \quad M_X''(0) = \mathbb{E}[X^2], \qquad M_{X+Y}(t) = M_X(t)\,M_Y(t)
$$

Gói mọi mô-men của $X$ vào một hàm. Dấu bằng cuối cần $X$ và $Y$ độc lập. Với phân phối chuẩn, $M_X(t) = e^{\mu t + \sigma^2 t^2/2}$, từ đó thấy ngay tổng hai biến chuẩn độc lập cũng là chuẩn.

## Phân phối rời rạc

### Bernoulli

$$
P(X = 1) = p, \qquad \mathbb{E}[X] = p, \qquad \operatorname{Var}(X) = p(1 - p)
$$

Một lần thử, thành công hoặc không. Đầu ra của phân loại hai lớp là một Bernoulli.

### Nhị thức

$$
P(X = k) = \binom{n}{k}p^k(1-p)^{n-k}, \qquad \mathbb{E}[X] = np, \qquad \operatorname{Var}(X) = np(1-p)
$$

Số lần thành công trong $n$ lần thử độc lập cùng xác suất.

### Hình học

$$
P(X = k) = (1-p)^{k-1}p, \qquad \mathbb{E}[X] = \frac{1}{p}, \qquad \operatorname{Var}(X) = \frac{1-p}{p^2}
$$

Phải thử bao nhiêu lần mới thành công lần đầu, tính cả lần thành công.

### Poisson

$$
P(X = k) = \frac{\lambda^k e^{-\lambda}}{k!}, \qquad \mathbb{E}[X] = \operatorname{Var}(X) = \lambda
$$

Số sự kiện trong một khoảng thời gian khi chúng xảy ra độc lập với tốc độ đều.

### Categorical

$$
P(X = k) = p_k, \qquad \sum_{k=1}^{K} p_k = 1
$$

Một lần chọn trong $K$ khả năng. Mỗi token mô hình ngôn ngữ sinh ra là một lần lấy mẫu như vậy.

### Đa thức

$$
P(x_1, \dots, x_K) = \frac{n!}{x_1! \cdots x_K!}\, p_1^{x_1} \cdots p_K^{x_K}
$$

Tung $n$ lần một con xúc xắc $K$ mặt, đếm số lần ra từng mặt. Với $K = 2$ thì là phân phối nhị thức.

### Nhị thức âm

$$
P(X = k) = \binom{k + r - 1}{k} (1 - p)^k p^r, \qquad \mathbb{E}[X] = \frac{r(1-p)}{p}, \qquad \operatorname{Var}(X) = \frac{r(1-p)}{p^2}
$$

Số lần trượt trước khi trúng lần thứ $r$. Hay dùng thay Poisson khi số đếm có phương sai lớn hơn trung bình.

### Siêu bội

$$
P(X = k) = \frac{\binom{K}{k} \binom{N - K}{n - k}}{\binom{N}{n}}
$$

Bốc $n$ món không trả lại từ hộp $N$ món có $K$ món hỏng, được đúng $k$ món hỏng. Hộp rất lớn thì gần với nhị thức. [Bài học](/lesson/phan-phoi-xac-suat).

### Quá trình Poisson

$$
P(N_t = k) = \frac{(\lambda t)^k e^{-\lambda t}}{k!}, \qquad P(X > t) = e^{-\lambda t}
$$

$N_t$ là số khách trong $t$ giờ, $X$ là thời gian chờ khách kế tiếp, $\lambda$ là số khách trung bình mỗi giờ. Gộp hai dòng độc lập thì cộng $\lambda$. [Luyện tập](/practice/cho-den-luot).

## Phân phối liên tục

### Phân phối đều

$$
f(x) = \frac{1}{b - a}\ \ (a \le x \le b), \qquad \mathbb{E}[X] = \frac{a+b}{2}, \qquad \operatorname{Var}(X) = \frac{(b-a)^2}{12}
$$

Mọi giá trị trong khoảng đều ngang nhau.

### Phân phối mũ

$$
\begin{gathered}
f(x) = \lambda e^{-\lambda x}\ (x \ge 0), \qquad P(X > x) = e^{-\lambda x} \\[0.9em]
\mathbb{E}[X] = \frac{1}{\lambda}, \qquad \operatorname{Var}(X) = \frac{1}{\lambda^2}
\end{gathered}
$$

Thời gian chờ tới sự kiện tiếp theo. Không có trí nhớ: đã chờ lâu không làm nó tới sớm hơn.

### Phân phối chuẩn

$$
f(x) = \frac{1}{\sqrt{2\pi}\,\sigma}\exp\left(-\frac{(x - \mu)^2}{2\sigma^2}\right)
$$

Đường cong hình chuông. Khoảng 68%, 95% và 99,7% dữ liệu nằm trong 1, 2 và 3 độ lệch chuẩn.

### Chuẩn hóa về z

$$
Z = \frac{X - \mu}{\sigma} \sim \mathcal{N}(0, 1)
$$

Cách trung bình mấy độ lệch chuẩn. Dùng chung một bảng tra cho mọi phân phối chuẩn.

### Tổng của hai biến chuẩn độc lập

$$
X + Y \sim \mathcal{N}(\mu_X + \mu_Y,\ \sigma_X^2 + \sigma_Y^2)
$$

Cộng phương sai chứ không cộng độ lệch chuẩn.

### Chuẩn nhiều chiều

$$
f(\mathbf{x}) = \frac{1}{(2\pi)^{d/2}\det(\boldsymbol{\Sigma})^{1/2}}\exp\left(-\frac{1}{2}(\mathbf{x} - \boldsymbol{\mu})^\top\boldsymbol{\Sigma}^{-1}(\mathbf{x} - \boldsymbol{\mu})\right)
$$

$\boldsymbol{\mu}$: $(d)$, $\boldsymbol{\Sigma}$: $(d \times d)$. Đường đồng mức là các hình elip.

### Laplace

$$
f(x) = \frac{1}{2b}\exp\left(-\frac{\lvert x - \mu \rvert}{b}\right), \qquad \operatorname{Var}(X) = 2b^2
$$

Nhọn ở giữa, đuôi dày hơn phân phối chuẩn. Prior Laplace cho ra lasso, nhiễu Laplace cho ra MAE.

### Beta

$$
f(p) \propto p^{a-1}(1-p)^{b-1}, \qquad \mathbb{E}[p] = \frac{a}{a+b}
$$

Phân phối của một xác suất chưa biết. Thấy thêm $s$ thành công, $f$ thất bại thì thành $\text{Beta}(a + s, b + f)$.

### Gamma

$$
f(x) = \frac{\beta^\alpha}{\Gamma(\alpha)} x^{\alpha - 1} e^{-\beta x}, \qquad \mathbb{E}[X] = \frac{\alpha}{\beta}, \qquad \operatorname{Var}(X) = \frac{\alpha}{\beta^2}
$$

Thời gian chờ tới sự kiện thứ $\alpha$ khi mỗi đơn vị thời gian có trung bình $\beta$ sự kiện. Với $\alpha = 1$ là phân phối mũ.

### Log-chuẩn

$$
\log X \sim \mathcal{N}(\mu, \sigma^2) \;\Rightarrow\; \operatorname{med}(X) = e^{\mu}, \qquad \mathbb{E}[X] = e^{\mu + \sigma^2/2}
$$

Tích của nhiều yếu tố nhỏ độc lập, như thu nhập, giá nhà, độ trễ. Trung bình luôn lớn hơn trung vị.

### Khi bình phương, t và F

$$
\sum_{i=1}^{k} Z_i^2 \sim \chi^2_k, \qquad \frac{Z}{\sqrt{\chi^2_k / k}} \sim t_k, \qquad \frac{\chi^2_a / a}{\chi^2_b / b} \sim F_{a, b}
$$

$Z$ là biến chuẩn tắc, các biến ở tử và mẫu độc lập nhau. Ba phân phối này đứng sau hầu hết các kiểm định trong [chương thống kê](/formulas?chuong=thong-ke).

### Sinh mẫu bằng hàm ngược

$$
U \sim \mathcal{U}(0, 1) \;\Rightarrow\; F^{-1}(U) \sim F, \qquad X = -\frac{\log(1 - U)}{\lambda} \sim \operatorname{Exp}(\lambda)
$$

$F$ là hàm phân phối tích lũy. Với phân phối rời rạc thì cộng dồn xác suất rồi xem $U$ rơi vào ô nào. [Luyện tập](/practice/lay-mau-nghich-dao).

## Cập nhật Bayes

### Beta gặp số lần trúng trượt

$$
p \sim \operatorname{Beta}(a, b), \quad k \text{ in } n \;\Rightarrow\; p \mid k \sim \operatorname{Beta}(a + k,\ b + n - k), \qquad \mathbb{E}[p \mid k] = \frac{a + k}{a + b + n}
$$

$a$ và $b$ như số lần trúng và trượt đã thấy từ trước. $k$ là số lần trúng trong $n$ lần thử mới. [Bài học](/lesson/suy-luan-bayes).

### Gamma gặp số đếm

$$
\lambda \sim \operatorname{Gamma}(\alpha, \beta), \quad x_1, \dots, x_n \sim \operatorname{Poisson}(\lambda) \;\Rightarrow\; \lambda \mid \mathbf{x} \sim \operatorname{Gamma}\Bigl(\alpha + \sum_i x_i,\ \beta + n\Bigr)
$$

Như thể trước đó đã theo dõi $\beta$ ngày và đếm được $\alpha$ sự kiện.

### Chuẩn gặp chuẩn

$$
\mu_n = \frac{\mu_0 / \tau^2 + n\bar{x} / \sigma^2}{1 / \tau^2 + n / \sigma^2}, \qquad \frac{1}{\tau_n^2} = \frac{1}{\tau^2} + \frac{n}{\sigma^2}
$$

Niềm tin ban đầu $\mathcal{N}(\mu_0, \tau^2)$, dữ liệu có phương sai $\sigma^2$. Kết quả là trung bình có trọng số, bên nào chắc hơn thì nặng hơn.

### Bayes factor

$$
\text{BF} = \frac{P(\mathcal{D} \mid H_1)}{P(\mathcal{D} \mid H_0)}, \qquad \frac{P(H_1 \mid \mathcal{D})}{P(H_0 \mid \mathcal{D})} = \text{BF} \cdot \frac{P(H_1)}{P(H_0)}
$$

Dữ liệu dễ xảy ra dưới $H_1$ gấp mấy lần dưới $H_0$. Nhân nó vào tỉ lệ cược ban đầu là ra tỉ lệ cược mới. Dưới 3 là yếu, trên 10 là mạnh.

### Bộ lọc Kalman một chiều

$$
v \leftarrow v + q, \qquad k = \frac{v}{v + r}, \qquad m \leftarrow m + k (z - m), \qquad v \leftarrow (1 - k)\, v
$$

Giữ niềm tin $\mathcal{N}(m, v)$ về vị trí thật. Mỗi nhịp bớt chắc đi một khoảng $q$, rồi kéo về phía số đo $z$ có phương sai nhiễu $r$. Mất tín hiệu thì chỉ làm bước đầu. [Luyện tập](/practice/loc-kalman).

### Cận dưới của evidence (ELBO)

$$
\log P(D) = \mathbb{E}_{q}\bigl[ \log P(D, \theta) - \log q(\theta) \bigr] + \mathrm{KL}\bigl( q(\theta) \,\|\, P(\theta \mid D) \bigr)
$$

Số hạng đầu là ELBO. Đẩy nó lên thì $q$ tiến lại gần posterior mà không cần tính $P(D)$. [Bài học](/lesson/suy-luan-bayes).

## Mô phỏng và chuỗi Markov

### Ước lượng Monte Carlo

$$
\mathbb{E}[g(X)] \approx \frac{1}{n}\sum_{i=1}^{n} g(x_i), \qquad \text{se} = \frac{\operatorname{sd}(g(X))}{\sqrt{n}}
$$

Muốn chính xác thêm một chữ số thì cần gấp 100 lần số mẫu. [Bài học](/lesson/monte-carlo-va-chuoi-markov).

### Lấy mẫu quan trọng

$$
\mathbb{E}_{p}[g(X)] = \mathbb{E}_{q}\!\left[g(X)\, \frac{p(X)}{q(X)}\right], \qquad n_{\text{eff}} = \frac{\bigl(\sum_i w_i\bigr)^2}{\sum_i w_i^2}
$$

Lấy mẫu từ $q$ cho dễ rồi nhân trọng số $w = p/q$. $n_{\text{eff}}$ là cỡ mẫu hiệu dụng, quá nhỏ thì đừng tin kết quả.

### Phân phối dừng

$$
\boldsymbol{\pi}^\top \mathbf{P} = \boldsymbol{\pi}^\top, \qquad \sum_i \pi_i = 1
$$

$P_{ij}$ là xác suất đi từ $i$ sang $j$. Đi đủ lâu thì tỉ lệ thời gian ở từng trạng thái không đổi nữa. PageRank là một ví dụ. [Luyện tập](/practice/phan-phoi-dung).

### Metropolis–Hastings

$$
A = \min\!\left(1,\ \frac{\tilde{p}(x')\, q(x \mid x')}{\tilde{p}(x)\, q(x' \mid x)}\right)
$$

Đề nghị nhảy từ $x$ sang $x'$, chấp nhận với xác suất $A$, không thì đứng yên thêm một lượt. Chỉ cần biết $\tilde{p}$, tức là mật độ chưa chuẩn hóa.

### Viterbi

$$
\delta_t(j) = E_{j, o_t} \cdot \max_i\; \delta_{t-1}(i)\, P_{ij}
$$

Xác suất của chuỗi trạng thái tốt nhất kết thúc ở $j$, khi chỉ thấy dấu vết $o_1, \dots, o_t$. Nhớ kèm nó đi từ đâu tới rồi lần ngược lại. Chuỗi dài thì tính bằng log. [Luyện tập](/practice/doan-thoi-tiet-tu-cai-o).

### Tôi luyện mô phỏng

$$
P(\mathrm{accept}) = \min\left( 1,\; e^{-\Delta E / T} \right), \qquad T_b = T_0 \left( \frac{T_1}{T_0} \right)^{b / B}
$$

$\Delta E$ là phần xấu đi, $T_b$ là nhiệt độ ở bước $b$ trong tổng số $B$ bước, hạ dần từ $T_0$ xuống $T_1$. Dùng khi không có đạo hàm. [Bài học](/lesson/monte-carlo-va-chuoi-markov).

## Bất đẳng thức và giới hạn

### Markov

$$
P(X \ge a) \le \frac{\mathbb{E}[X]}{a}, \qquad X \ge 0,\ a > 0
$$

Chỉ biết trung bình cũng chặn được khả năng gặp giá trị quá lớn. Chặn khá lỏng.

### Chebyshev

$$
P(\lvert X - \mu \rvert \ge k\sigma) \le \frac{1}{k^2}
$$

Đúng với mọi phân phối có phương sai: ít nhất 75% dữ liệu nằm trong 2 độ lệch chuẩn.

### Hoeffding

$$
P\left(\lvert \bar{X} - \mathbb{E}[\bar{X}] \rvert \ge t\right) \le 2\exp\left(-2nt^2\right), \qquad X_i \in [0, 1]
$$

Sai số của trung bình mẫu giảm rất nhanh theo $n$. Cho biết tập test cần lớn cỡ nào để tin được accuracy.

### Jensen

$$
f(\mathbb{E}[X]) \le \mathbb{E}[f(X)], \qquad f \text{ convex}
$$

Hàm lồi của trung bình không vượt quá trung bình của hàm lồi. Chứng minh $D_{\mathrm{KL}} \ge 0$ trong một dòng.

### Luật số lớn

$$
\bar{X}_n = \frac{1}{n}\sum_{i=1}^{n} X_i \to \mathbb{E}[X]
$$

Lấy trung bình càng nhiều mẫu thì càng gần giá trị thật. Lý do mini-batch gradient dùng được.

### Định lý giới hạn trung tâm

$$
\frac{\bar{X}_n - \mu}{\sigma/\sqrt{n}} \to \mathcal{N}(0, 1)
$$

Trung bình của nhiều mẫu gần như phân phối chuẩn, dù dữ liệu gốc hình gì, miễn là phương sai hữu hạn.
