---
title: Lý thuyết thông tin
description: Entropy, cross-entropy, KL và những đại lượng họ hàng. Phần lớn hàm loss của phân loại và mô hình ngôn ngữ nằm ở đây.
---

## Entropy

### Lượng thông tin

$$
I(x) = -\log_2 P(x)
$$

Độ bất ngờ của một sự kiện, tính bằng bit. Càng hiếm càng nhiều bit.

### Entropy

$$
H(\mathbf{p}) = -\sum_{i=1}^{K} p_i\log p_i, \qquad 0 \le H(\mathbf{p}) \le \log K
$$

Độ bất ngờ trung bình. Bằng 0 khi biết chắc, lớn nhất khi mọi khả năng ngang nhau.

### Entropy nhị phân

$$
H(p) = -p\log p - (1-p)\log(1-p)
$$

Entropy của đồng xu có xác suất ngửa $p$. Cao nhất 1 bit khi $p = 0{,}5$.

### Entropy có điều kiện

$$
H(Y \mid X) = \sum_x P(x)\,H(Y \mid X = x), \qquad H(X, Y) = H(X) + H(Y \mid X)
$$

Còn phân vân bao nhiêu về $Y$ sau khi biết $X$. Biết thêm không bao giờ làm phân vân hơn, tính trung bình.

### Quy tắc chuỗi của entropy

$$
H(X, Y) = H(X) + H(Y \mid X) \le H(X) + H(Y)
$$

Bất ngờ của cả cặp bằng bất ngờ của $X$ cộng phần còn lại của $Y$ khi đã biết $X$. Dấu bằng xảy ra khi hai biến độc lập.

## So hai phân phối

### Cross-entropy

$$
H(\mathbf{p}, \mathbf{q}) = -\sum_i p_i\log q_i = H(\mathbf{p}) + D_{\mathrm{KL}}(\mathbf{p} \Vert \mathbf{q})
$$

Loss của hồi quy softmax và hầu hết mạng nơ-ron phân loại. Với nhãn one-hot chỉ còn $-\log q_y$, tức âm log xác suất của lớp đúng.

### KL divergence

$$
D_{\mathrm{KL}}(\mathbf{p} \Vert \mathbf{q}) = \sum_i p_i\log\frac{p_i}{q_i} \ge 0
$$

Phần bất ngờ thừa khi tin $\mathbf{q}$ mà sự thật là $\mathbf{p}$. Không đối xứng, nên không phải khoảng cách.

### KL giữa hai phân phối chuẩn

$$
D_{\mathrm{KL}}\big(\mathcal{N}(\mu_1, \sigma_1^2) \,\Vert\, \mathcal{N}(\mu_2, \sigma_2^2)\big) = \log\frac{\sigma_2}{\sigma_1} + \frac{\sigma_1^2 + (\mu_1 - \mu_2)^2}{2\sigma_2^2} - \frac{1}{2}
$$

Có công thức đóng nên không phải lấy mẫu. Xuất hiện trong VAE và diffusion.

### Jensen–Shannon

$$
\operatorname{JS}(\mathbf{p}, \mathbf{q}) = \frac{1}{2}D_{\mathrm{KL}}(\mathbf{p} \Vert \mathbf{m}) + \frac{1}{2}D_{\mathrm{KL}}(\mathbf{q} \Vert \mathbf{m}), \qquad \mathbf{m} = \frac{\mathbf{p} + \mathbf{q}}{2}
$$

Bản đối xứng của KL, luôn hữu hạn và không quá $\log 2$. Dùng để theo dõi dữ liệu bị lệch.

### Hai chiều của KL

$$
D_{\mathrm{KL}}(p \parallel q) = \mathbb{E}_{p}\!\left[\log \frac{p}{q}\right] \ne D_{\mathrm{KL}}(q \parallel p)
$$

Làm nhỏ chiều thứ nhất theo $q$ thì $q$ cố phủ hết mọi chỗ $p$ có. Làm nhỏ chiều thứ hai thì $q$ co về một đỉnh của $p$. Hợp lý cực đại dùng chiều thứ nhất, suy luận biến phân dùng chiều thứ hai.

## Thông tin chung

### Thông tin tương hỗ

$$
I(X; Y) = H(Y) - H(Y \mid X) = D_{\mathrm{KL}}\big(P(X, Y) \,\Vert\, P(X)P(Y)\big)
$$

Biết $X$ thì bớt phân vân về $Y$ bao nhiêu. Bằng 0 khi và chỉ khi độc lập, bắt được cả quan hệ cong.

### Information gain

$$
\text{IG} = H(\text{parent}) - \sum_{c} \frac{n_c}{n}H(\text{child}_c)
$$

Điểm của một câu hỏi trong cây quyết định. Chính là thông tin tương hỗ giữa câu trả lời và nhãn.

### Perplexity

$$
\text{PPL} = \exp\left(-\frac{1}{T}\sum_{t=1}^{T}\log P(w_t \mid w_{<t})\right)
$$

Mô hình ngôn ngữ phân vân như đang chọn giữa bao nhiêu từ. Chỉ so được khi dùng cùng bộ tách từ.

### Thông tin tương hỗ từ ba entropy

$$
I(X; Y) = H(X) + H(Y) - H(X, Y)
$$

Phần hai biến nói trùng nhau. Viết kiểu này thì thấy ngay nó đối xứng. Khi tính từ bảng đếm, đây là cách nhanh nhất.

### Bất đẳng thức xử lý dữ liệu

$$
I(g(X); Y) \le I(X; Y)
$$

Chế biến $X$ kiểu gì cũng không làm tăng thông tin về $Y$. Cột tự chế có ích vì đặt thông tin vào dạng mô hình dễ dùng, không phải vì có thêm thông tin.

## Biến liên tục

### Entropy vi phân

$$
h(X) = -\int f(x) \log f(x)\,dx, \qquad h(cX) = h(X) + \log \lvert c \rvert
$$

$f$ là mật độ. Có thể âm, và thay đổi theo đơn vị đo. Chỉ nên so hai con số đo trên cùng một đơn vị.

### Entropy của phân phối chuẩn

$$
h(X) = \frac{1}{2}\log(2\pi e\,\sigma^2)
$$

Lớn nhất trong mọi phân phối có cùng phương sai $\sigma^2$. Độ rộng tăng gấp đôi thì thêm đúng 1 bit.
