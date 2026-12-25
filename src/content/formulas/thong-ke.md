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
