---
title: Thống kê
description: Tóm tắt dữ liệu, sai số chuẩn, khoảng tin cậy, kiểm định và cỡ mẫu cho A/B test.
---

## Mô tả dữ liệu

### Trung bình và phương sai mẫu

$$
\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i, \qquad s^2 = \frac{1}{n-1}\sum_{i=1}^{n}(x_i - \bar{x})^2
$$

Chia $n - 1$ để không bị ước lượng thấp. NumPy mặc định chia $n$, pandas mặc định chia $n - 1$.

### Trung vị và phân vị

$$
P(X \le q_\alpha) = \alpha, \qquad \text{IQR} = q_{0{,}75} - q_{0{,}25}
$$

Trung vị là $q_{0{,}5}$. Không bị giá trị ngoại lai kéo đi như trung bình.

### Luật 1,5 IQR

$$
x < q_{0{,}25} - 1{,}5\,\text{IQR} \quad \lor \quad x > q_{0{,}75} + 1{,}5\,\text{IQR}
$$

Dấu hiệu của giá trị ngoại lai, là những chấm rời trên biểu đồ hộp. Chỉ là gợi ý để xem lại, không phải lệnh xóa.

### Tương quan mẫu

$$
r = \frac{\sum_i (x_i - \bar{x})(y_i - \bar{y})}{\sqrt{\sum_i (x_i - \bar{x})^2}\sqrt{\sum_i (y_i - \bar{y})^2}}
$$

Đo quan hệ theo đường thẳng. $r = 0$ không có nghĩa là không liên quan, và $r$ lớn không có nghĩa là nguyên nhân.

### Ma trận hiệp phương sai mẫu

$$
\mathbf{S} = \frac{1}{n-1}\mathbf{X}_c^\top\mathbf{X}_c
$$

$\mathbf{X}_c$: $(n \times d)$ đã trừ trung bình từng cột, $\mathbf{S}$: $(d \times d)$. Đầu vào của PCA.

### Tương quan Spearman

$$
\rho = 1 - \frac{6 \sum_{i=1}^{n} d_i^2}{n (n^2 - 1)}
$$

$d_i$ là hiệu hai thứ hạng của dòng $i$, dùng khi không có đồng hạng. Đo việc cùng tăng cùng giảm, không cần thẳng hàng. [Luyện tập](/practice/tuong-quan-thu-hang).

### Tương quan Kendall

$$
\tau = \frac{C - D}{n (n - 1) / 2}
$$

$C$ và $D$ là số cặp dòng được hai cột xếp cùng chiều và ngược chiều. [Bài học](/lesson/chon-kiem-dinh-thong-ke).

## Vẽ dữ liệu

### Độ rộng ô của histogram

$$
h = 2\, \frac{\text{IQR}}{\sqrt[3]{n}}
$$

Quy tắc Freedman–Diaconis. IQR là khoảng từ phân vị 25% tới 75%. `bins="auto"` của NumPy lấy ô hẹp hơn giữa quy tắc này và quy tắc Sturges.

### Hệ số nói dối

$$
L = \frac{(h_2 - h_1) / h_1}{(x_2 - x_1) / x_1}
$$

Mức thay đổi nhìn thấy trên hình ($h$ là chiều cao cột) chia cho mức thay đổi thật trong số liệu $x$. Bằng 1 là trung thực. Cột không bắt đầu từ 0 thì hệ số này vọt lên. [Luyện tập](/practice/he-so-noi-doi).

### Đường mật độ (KDE)

$$
\hat{p}(x) = \frac{1}{n} \sum_{i=1}^{n} \frac{1}{h\sqrt{2\pi}} \exp\left( -\frac{(x - x_i)^2}{2h^2} \right)
$$

Đặt lên mỗi điểm một hình chuông rộng $h$ rồi lấy trung bình. $h$ đóng vai số cột của histogram. [Luyện tập](/practice/duong-mat-do).

### Bề rộng Silverman

$$
h = 0{,}9 \, \min\left( s,\; \frac{\mathrm{IQR}}{1{,}34} \right) n^{-1/5}
$$

Điểm xuất phát hợp lý cho bề rộng của đường mật độ. $s$ là độ lệch chuẩn, IQR là khoảng tứ phân vị. Dữ liệu nhiều bướu thì nên thử $h$ nhỏ hơn.

## Ước lượng

### Sai số chuẩn của trung bình

$$
\text{SE} = \frac{s}{\sqrt{n}}
$$

Trung bình mẫu dao động bao nhiêu nếu lấy mẫu lại. Chính xác gấp đôi thì cần dữ liệu gấp bốn.

### Khoảng tin cậy cho trung bình

$$
\bar{x} \pm z_{1-\alpha/2}\,\frac{s}{\sqrt{n}}, \qquad z_{0{,}975} \approx 1{,}96
$$

95% số khoảng dựng theo cách này sẽ chứa giá trị thật. Mẫu nhỏ thì thay $z$ bằng phân vị của phân phối t.

### Khoảng tin cậy cho tỉ lệ

$$
\hat{p} \pm z\sqrt{\frac{\hat{p}(1 - \hat{p})}{n}}
$$

Dùng được khi $n\hat{p}$ và $n(1 - \hat{p})$ đều từ khoảng 10 trở lên.

### Khoảng Wilson

$$
\frac{\hat{p} + \frac{z^2}{2n} \pm z\sqrt{\frac{\hat{p}(1-\hat{p})}{n} + \frac{z^2}{4n^2}}}{1 + \frac{z^2}{n}}
$$

Tốt hơn công thức trên khi mẫu nhỏ hoặc tỉ lệ sát 0 hay 1. Hay dùng để xếp hạng theo số sao đánh giá.

### Bootstrap

$$
\left[\hat{\theta}^*_{(2{,}5\%)},\ \hat{\theta}^*_{(97{,}5\%)}\right]
$$

Lấy mẫu lại có hoàn lại vài nghìn lần, tính thống kê mỗi lần, rồi lấy hai phân vị. Dùng được cho cả F1 hay AUC.

### Sai số bình phương của ước lượng

$$
\mathbb{E}[(\hat{\theta} - \theta)^2] = \operatorname{Bias}(\hat{\theta})^2 + \operatorname{Var}(\hat{\theta})
$$

Ước lượng hơi lệch mà ổn định có thể tốt hơn ước lượng đúng về trung bình nhưng dao động mạnh.

### Hợp lý cực đại

$$
\hat{\boldsymbol{\theta}}_{\mathrm{MLE}} = \operatorname*{arg\,max}_{\boldsymbol{\theta}} \sum_{i=1}^{n} \log P(x_i \mid \boldsymbol{\theta})
$$

Chọn tham số khiến dữ liệu đã thấy dễ xảy ra nhất. Hầu hết hàm loss là âm log-likelihood.

### Hậu nghiệm cực đại

$$
\hat{\boldsymbol{\theta}}_{\mathrm{MAP}} = \operatorname*{arg\,max}_{\boldsymbol{\theta}} \left[\log P(\mathcal{D} \mid \boldsymbol{\theta}) + \log P(\boldsymbol{\theta})\right]
$$

MLE cộng thêm niềm tin ban đầu. Prior chuẩn cho ra ridge, prior Laplace cho ra lasso.

### Quy tắc số ba

$$
\text{0 in } n \;\Rightarrow\; p \lesssim \frac{3}{n} \quad (95\%)
$$

Thử $n$ lần mà chưa hỏng lần nào thì tỉ lệ hỏng thật vẫn có thể tới $3/n$. Thử 60 câu không sai câu nào chưa chứng minh được tỉ lệ sai dưới 5%.

### Sai số chuẩn của một tỉ số

$$
\operatorname{Var}\!\left(\frac{\bar{Y}}{\bar{X}}\right) \approx \frac{1}{n \bar{X}^2}\left(s_Y^2 - 2R\, s_{XY} + R^2 s_X^2\right), \qquad R = \frac{\bar{Y}}{\bar{X}}
$$

Phương pháp delta, dùng cho tỉ lệ bấm, doanh thu trên mỗi lượt xem. Đơn vị $n$ là số **người**, không phải số lượt.

### Khi dữ liệu bị cắt

$$
\hat{m} = \frac{\sum_{i=1}^{n} t_i}{k}
$$

Tuổi thọ trung bình theo phân phối mũ: tổng thời gian theo dõi của **mọi** đơn vị, chia cho số đơn vị $k$ đã hỏng. Bỏ những đơn vị chưa hỏng ra là ước lượng thấp. [Luyện tập](/practice/bong-den-chua-chay).

### Khoảng dự đoán conformal

$$
\hat{y} \pm q, \qquad q = r_{(k)}, \quad k = \lceil (n + 1)(1 - \alpha) \rceil, \quad r_i = \lvert y_i - \hat{y}_i \rvert
$$

$r_{(k)}$ là phần dư lớn thứ $k$ tính từ nhỏ lên, trên $n$ mẫu mà mô hình chưa học. Bảo đảm chứa giá trị thật với tỉ lệ ít nhất $1 - \alpha$, không cần giả định về mô hình. [Luyện tập](/practice/khoang-conformal).

### Thông tin Fisher và chặn Cramér–Rao

$$
I(\theta) = -\mathbb{E}\left[\frac{d^2 \ell}{d \theta^2}\right], \qquad \operatorname{Var}(\hat{\theta}) \ge \frac{1}{I(\theta)}
$$

Đỉnh của log-likelihood $\ell$ càng nhọn thì $I$ càng lớn và ước lượng càng chắc. Chặn này đúng cho mọi cách ước lượng không lệch. Nhiều dữ liệu thì MLE chạm tới nó. [Bài học](/lesson/uoc-luong-mle-va-map).

## Kiểm định

### p-value

$$
p = P(\lvert T \rvert \ge \lvert t_{\mathrm{obs}} \rvert \mid H_0)
$$

Nếu giả thuyết không đúng thì gặp kết quả lệch cỡ này trở lên có dễ không. Không phải xác suất $H_0$ đúng.

### So hai tỉ lệ

$$
z = \frac{\hat{p}_2 - \hat{p}_1}{\sqrt{\hat{p}(1-\hat{p})\left(\frac{1}{n_1} + \frac{1}{n_2}\right)}}, \qquad \hat{p} = \frac{x_1 + x_2}{n_1 + n_2}
$$

Kiểm định cho A/B test tỉ lệ bấm, tỉ lệ mua. $\lvert z \rvert > 1{,}96$ là có ý nghĩa ở mức 5%.

### Kiểm định t của Welch

$$
t = \frac{\bar{x}_1 - \bar{x}_2}{\sqrt{\frac{s_1^2}{n_1} + \frac{s_2^2}{n_2}}}
$$

So hai trung bình mà không cần giả định phương sai bằng nhau. Trong SciPy: `ttest_ind(a, b, equal_var=False)`.

### Kiểm định theo cặp

$$
t = \frac{\bar{d}}{s_d/\sqrt{n}}, \qquad d_i = a_i - b_i
$$

Hai mô hình chấm trên cùng một tập test thì so hiệu của từng mẫu. Nhạy hơn nhiều so với coi hai nhóm độc lập.

### Kiểm định khi bình phương

$$
\chi^2 = \sum_i \frac{(O_i - E_i)^2}{E_i}
$$

So số đếm quan sát $O_i$ với số đếm kỳ vọng $E_i$. Dùng cho bảng tần số, hoặc kiểm tra A/B test có chia người đều không.

### Sai lầm loại I, loại II và power

$$
\alpha = P(\text{reject } H_0 \mid H_0), \qquad \beta = P(\text{keep } H_0 \mid H_1), \qquad \text{power} = 1 - \beta
$$

Báo động nhầm, bỏ sót, và khả năng phát hiện khi có hiệu ứng thật. Thường chọn $\alpha = 5\%$, power 80%.

### Cỡ mẫu cho hai tỉ lệ

$$
n \approx \frac{(z_{1-\alpha/2} + z_{1-\beta})^2\,\left[p_1(1-p_1) + p_2(1-p_2)\right]}{(p_1 - p_2)^2}
$$

Số người mỗi nhóm. Nhẩm nhanh: $16\,p(1-p)/\delta^2$ cho mức 5% và power 80%.

### Hiệu chỉnh Bonferroni

$$
\alpha_{\text{each}} = \frac{\alpha}{m}
$$

Làm $m$ kiểm định cùng lúc thì siết mức của từng cái. An toàn nhưng hơi quá chặt khi $m$ lớn.

### Benjamini–Hochberg

$$
k^* = \max\left\{k : p_{(k)} \le \frac{k}{m}\,q\right\}
$$

Xếp p-value tăng dần, bác bỏ $k^*$ cái đầu. Giữ tỉ lệ phát hiện giả ở mức $q$, bớt chặt hơn Bonferroni.

### Độ lớn hiệu ứng Cohen

$$
d = \frac{\bar{x}_1 - \bar{x}_2}{s_{\text{pooled}}}
$$

Chênh lệch tính theo độ lệch chuẩn. Quy ước: 0,2 là nhỏ, 0,5 là vừa, 0,8 là lớn.

### ANOVA một yếu tố

$$
F = \frac{\sum_j n_j (\bar{x}_j - \bar{x})^2 / (k - 1)}{\sum_j \sum_i (x_{ij} - \bar{x}_j)^2 / (n - k)}
$$

So trung bình của $k$ nhóm cùng lúc: dao động giữa các nhóm so với dao động bên trong nhóm. $F$ lớn thì có ít nhất một nhóm khác. [Luyện tập](/practice/f-anova).

### Mann–Whitney U

$$
U = \sum_{i, j} \left([a_i > b_j] + \tfrac{1}{2}[a_i = b_j]\right), \qquad \frac{U}{n_a n_b} = P(A > B) + \tfrac{1}{2} P(A = B)
$$

Chỉ dùng thứ hạng nên không ngại giá trị cực lớn. $U / (n_a n_b)$ chính là ROC-AUC. $[\cdot]$ bằng 1 khi điều bên trong đúng.

### Cramér's V

$$
V = \sqrt{\frac{\chi^2}{n\, (\min(r, c) - 1)}}
$$

Hai cột phân loại liên quan mạnh tới đâu, từ 0 tới 1. $r$ và $c$ là số hàng và số cột của bảng đếm. Dùng kèm kiểm định khi bình phương, vì với $n$ lớn thì liên quan bé xíu cũng có p nhỏ.

### McNemar

$$
\chi^2 = \frac{(b - c)^2}{b + c}
$$

So hai mô hình trên **cùng** các mẫu. $b$ là số mẫu chỉ mô hình A đúng, $c$ là số mẫu chỉ mô hình B đúng. Mẫu cả hai cùng đúng hoặc cùng sai không nói lên điều gì. Khi $b + c$ nhỏ thì dùng phân phối nhị thức chính xác.

### Kiểm định hoán vị

$$
p = \frac{1 + \sum_{r=1}^{R} [\, \lvert T_r \rvert \ge \lvert T \rvert \,]}{R + 1}
$$

Xáo nhãn nhóm $R$ lần, mỗi lần tính lại chênh lệch $T_r$. $p$ là tỉ lệ lần xáo ra chênh lệch lớn bằng hoặc hơn thực tế. [Luyện tập](/practice/kiem-dinh-hoan-vi).

### Kappa của Cohen

$$
\kappa = \frac{p_o - p_e}{1 - p_e}, \qquad p_e = \sum_c p_{1c}\, p_{2c}
$$

Hai người gán nhãn đồng ý bao nhiêu, sau khi trừ phần trùng do may. $p_o$ là tỉ lệ đồng ý thật, $p_{1c}$ là tỉ lệ người thứ nhất chọn nhãn $c$. [Luyện tập](/practice/kappa-cohen).
