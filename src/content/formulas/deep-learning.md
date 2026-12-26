---
title: Deep learning
description: Forward, backprop, khởi tạo, chuẩn hóa, tích chập, mạng hồi quy và các hàm loss hay dùng.
---

## Mạng nơ-ron

### Một lớp của mạng

$$
\mathbf{Z}^{[l]} = \mathbf{A}^{[l-1]}\mathbf{W}^{[l]} + \mathbf{b}^{[l]}, \qquad \mathbf{A}^{[l]} = g(\mathbf{Z}^{[l]})
$$

$\mathbf{A}^{[l-1]}$: $(n \times d_{l-1})$, $\mathbf{W}^{[l]}$: $(d_{l-1} \times d_l)$. Mỗi hàng là một mẫu, giống cách PyTorch xếp dữ liệu.

### Backpropagation

$$
\boldsymbol{\delta}^{[l]} = \left(\boldsymbol{\delta}^{[l+1]}\mathbf{W}^{[l+1]\top}\right) \odot g'(\mathbf{Z}^{[l]}), \qquad \frac{\partial\mathcal{L}}{\partial\mathbf{W}^{[l]}} = \mathbf{A}^{[l-1]\top}\boldsymbol{\delta}^{[l]}
$$

$\boldsymbol{\delta}^{[l]}$: $(n \times d_l)$ là gradient theo $\mathbf{Z}^{[l]}$, tính từ lớp cuối ngược về. $\odot$ là nhân từng phần tử.

### Số tham số của lớp tuyến tính

$$
d_{\text{in}} \cdot d_{\text{out}} + d_{\text{out}}
$$

Trọng số cộng bias. Lớp đầu của mạng nhận ảnh duỗi phẳng thường chiếm gần hết tham số.

## Hàm kích hoạt

### ReLU và Leaky ReLU

$$
\max(0, z), \qquad \max(\alpha z, z)\ \ (\alpha \approx 0{,}01)
$$

Leaky ReLU vẫn cho gradient nhỏ đi qua khi $z < 0$, nên nơ-ron không bị chết hẳn.

### GELU và SiLU

$$
\operatorname{GELU}(z) = z\,\Phi(z), \qquad \operatorname{SiLU}(z) = z\,\sigma(z)
$$

Bản trơn của ReLU. GELU dùng trong BERT và GPT, SiLU (còn gọi là Swish) dùng trong LLaMA.

## Khởi tạo và chuẩn hóa

### Khởi tạo Xavier

$$
\operatorname{Var}(w) = \frac{2}{n_{\text{in}} + n_{\text{out}}}
$$

Giữ phương sai tín hiệu ổn định qua các lớp khi dùng tanh hoặc sigmoid.

### Khởi tạo He

$$
\operatorname{Var}(w) = \frac{2}{n_{\text{in}}}
$$

Dành cho ReLU: số 2 bù cho một nửa giá trị bị cắt về 0.

### Batch normalization

$$
\hat{z}_{ij} = \frac{z_{ij} - \mu_j}{\sqrt{\sigma_j^2 + \epsilon}}, \qquad y_{ij} = \gamma_j\hat{z}_{ij} + \beta_j
$$

$\mu_j$, $\sigma_j^2$ tính theo từng cột trên cả batch. Lúc dự đoán dùng giá trị trung bình trượt đã lưu, nhớ gọi `model.eval()`.

### Layer normalization

$$
\hat{z}_{ij} = \frac{z_{ij} - \mu_i}{\sqrt{\sigma_i^2 + \epsilon}}
$$

Tính theo từng mẫu nên không phụ thuộc batch size. Lựa chọn mặc định trong Transformer.

### RMSNorm

$$
\hat{\mathbf{z}} = \frac{\mathbf{z}}{\sqrt{\frac{1}{d}\sum_j z_j^2 + \epsilon}}\odot\boldsymbol{\gamma}
$$

LayerNorm bỏ bước trừ trung bình, nhanh hơn một chút mà chất lượng tương đương.

### Dropout

$$
\tilde{a}_j = \frac{m_j}{1 - p}\,a_j, \qquad m_j \sim \text{Bernoulli}(1 - p)
$$

Tắt ngẫu nhiên khi huấn luyện, nhân bù ngay lúc đó để kỳ vọng không đổi. Lúc dự đoán thì tắt dropout.

### Kết nối tắt

$$
\mathbf{y} = \mathbf{x} + F(\mathbf{x}), \qquad \frac{\partial\mathbf{y}}{\partial\mathbf{x}} = \mathbf{I} + \frac{\partial F}{\partial\mathbf{x}}
$$

Luôn có số 1 trong đạo hàm nên gradient đi thẳng về lớp đầu. Ý chính của ResNet và Transformer.

## Tích chập

### Kích thước đầu ra

$$
n_{\text{out}} = \left\lfloor \frac{n + 2p - d(k - 1) - 1}{s} \right\rfloor + 1
$$

$k$: kernel, $s$: stride, $p$: padding, $d$: dilation. Khi $d = 1$ là $\lfloor (n + 2p - k)/s \rfloor + 1$.

### Phép tích chập 2D

$$
y[i, j] = \sum_{u=0}^{k-1}\sum_{v=0}^{k-1} w[u, v]\,x[i + u,\ j + v] + b
$$

Trượt một khuôn nhỏ trên ảnh. Các thư viện thực ra tính tương quan chéo, tức không lật kernel. [Thử trên mô phỏng](/lesson/mang-tich-chap-cnn).

### Số tham số của lớp tích chập

$$
C_{\text{out}}\,(k^2 C_{\text{in}} + 1)
$$

Không phụ thuộc cỡ ảnh, nhờ dùng chung trọng số ở mọi vị trí.

### Trường nhìn

$$
r_l = r_{l-1} + (k_l - 1)\prod_{i < l} s_i, \qquad r_0 = 1
$$

Một ô ở lớp $l$ nhìn thấy vùng rộng bao nhiêu pixel của ảnh gốc. Stride lớn ở các lớp đầu làm nó tăng nhanh.

### Tích chập chuyển vị

$$
n_{\text{out}} = (n - 1)s - 2p + d(k - 1) + p_{\text{out}} + 1
$$

Phóng to bản đồ đặc trưng, dùng trong phân vùng ảnh và sinh ảnh.

### Tích chập tách theo chiều sâu

$$
\frac{k^2 C_{\text{in}} + C_{\text{in}}C_{\text{out}}}{k^2 C_{\text{in}}C_{\text{out}}} = \frac{1}{C_{\text{out}}} + \frac{1}{k^2}
$$

Tỉ lệ tham số so với tích chập thường. Với $k = 3$ thì rẻ hơn 8–9 lần, là ý chính của MobileNet.

## Mạng hồi quy

### RNN

$$
\mathbf{h}_t = \tanh(\mathbf{W}_{xh}\mathbf{x}_t + \mathbf{W}_{hh}\mathbf{h}_{t-1} + \mathbf{b})
$$

Cùng một bộ trọng số dùng cho mọi bước. $\mathbf{h}_t$ là bản tóm tắt những gì đã đọc. Mục này viết mỗi vector thành một **cột** nên ma trận đứng bên trái, khác với mục Mạng nơ-ron ở trên, nơi mỗi mẫu là một hàng. [Bài học](/lesson/mo-hinh-chuoi-rnn-lstm).

### LSTM

$$
\begin{aligned} \mathbf{f}_t &= \sigma(\mathbf{W}_f[\mathbf{h}_{t-1}, \mathbf{x}_t] + \mathbf{b}_f), \quad \mathbf{i}_t = \sigma(\mathbf{W}_i[\mathbf{h}_{t-1}, \mathbf{x}_t] + \mathbf{b}_i), \quad \mathbf{o}_t = \sigma(\mathbf{W}_o[\mathbf{h}_{t-1}, \mathbf{x}_t] + \mathbf{b}_o) \\ \tilde{\mathbf{c}}_t &= \tanh(\mathbf{W}_c[\mathbf{h}_{t-1}, \mathbf{x}_t] + \mathbf{b}_c), \quad \mathbf{c}_t = \mathbf{f}_t\odot\mathbf{c}_{t-1} + \mathbf{i}_t\odot\tilde{\mathbf{c}}_t, \quad \mathbf{h}_t = \mathbf{o}_t\odot\tanh(\mathbf{c}_t) \end{aligned}
$$

Cổng quên (forget), cổng vào (input), cổng ra (output). Bộ nhớ $\mathbf{c}_t$ được cộng thêm chứ không nhân liên tục nên gradient sống lâu hơn.

### GRU

$$
\begin{aligned} \mathbf{z}_t &= \sigma(\mathbf{W}_z[\mathbf{h}_{t-1}, \mathbf{x}_t]), \quad \mathbf{r}_t = \sigma(\mathbf{W}_r[\mathbf{h}_{t-1}, \mathbf{x}_t]) \\ \mathbf{h}_t &= (1 - \mathbf{z}_t)\odot\mathbf{h}_{t-1} + \mathbf{z}_t\odot\tanh(\mathbf{W}[\mathbf{r}_t\odot\mathbf{h}_{t-1}, \mathbf{x}_t]) \end{aligned}
$$

Hai cổng thay vì ba, không có bộ nhớ riêng. Ít tham số hơn LSTM mà thường cho kết quả ngang nhau.

### Gradient qua thời gian

$$
\frac{\partial\mathbf{h}_T}{\partial\mathbf{h}_t} = \prod_{k=t+1}^{T}\operatorname{diag}\left(\tanh'(\cdot)\right)\mathbf{W}_{hh}
$$

Tích của rất nhiều ma trận: chuẩn nhỏ hơn 1 thì tắt, lớn hơn 1 thì nổ.

## Các hàm loss khác

### Label smoothing

$$
y_k' = (1 - \varepsilon)\,y_k + \frac{\varepsilon}{K}
$$

Không bắt mô hình tự tin tuyệt đối. Loss thấp nhất khi đó lớn hơn 0.

### Chưng cất tri thức

$$
\mathcal{L} = (1 - \alpha)\,\text{CE}(\mathbf{y}, \mathbf{p}_s) + \alpha\,T^2\,D_{\mathrm{KL}}\left(\mathbf{p}_t^{(T)} \Vert \mathbf{p}_s^{(T)}\right)
$$

Mô hình nhỏ học theo xác suất của mô hình lớn, làm mềm ở nhiệt độ $T$.

### Triplet loss

$$
\mathcal{L} = \max\left(0,\ \lVert \mathbf{a} - \mathbf{p} \rVert^2 - \lVert \mathbf{a} - \mathbf{n} \rVert^2 + m\right)
$$

Kéo mẫu cùng loại lại gần, đẩy mẫu khác loại ra xa ít nhất $m$. Dùng cho nhận diện khuôn mặt.

### InfoNCE

$$
\mathcal{L}_i = -\log\frac{\exp(\operatorname{sim}(\mathbf{q}_i, \mathbf{k}_i)/\tau)}{\sum_{j}\exp(\operatorname{sim}(\mathbf{q}_i, \mathbf{k}_j)/\tau)}
$$

Cross-entropy trong đó lớp đúng là cặp của mình, các lớp khác là những mẫu còn lại trong batch. Dùng để huấn luyện CLIP và các mô hình embedding.

### IoU và Dice

$$
\text{IoU} = \frac{\lvert A \cap B \rvert}{\lvert A \cup B \rvert}, \qquad \text{Dice} = \frac{2\lvert A \cap B \rvert}{\lvert A \rvert + \lvert B \rvert}
$$

Hai vùng trùng nhau bao nhiêu. Độ đo của phát hiện vật thể và phân vùng ảnh.

### ELBO của VAE

$$
\log P(\mathbf{x}) \ge \mathbb{E}_{q(\mathbf{z} \mid \mathbf{x})}\left[\log P(\mathbf{x} \mid \mathbf{z})\right] - D_{\mathrm{KL}}\left(q(\mathbf{z} \mid \mathbf{x}) \Vert P(\mathbf{z})\right)
$$

Dựng lại cho giống, đồng thời giữ mã ẩn gần phân phối chuẩn để còn sinh được mẫu mới.

### Khuếch tán

$$
\mathbf{x}_t = \sqrt{\bar{\alpha}_t}\,\mathbf{x}_0 + \sqrt{1 - \bar{\alpha}_t}\,\boldsymbol{\epsilon}, \qquad \mathcal{L} = \lVert \boldsymbol{\epsilon} - \boldsymbol{\epsilon}_\theta(\mathbf{x}_t, t) \rVert^2
$$

Thêm nhiễu theo từng mức rồi dạy mạng đoán ra nhiễu đã thêm. Sinh ảnh là gỡ nhiễu từng bước.
