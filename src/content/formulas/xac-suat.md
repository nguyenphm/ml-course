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
