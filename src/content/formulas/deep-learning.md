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

### Mixup

$$
\tilde{\mathbf{x}} = \lambda \mathbf{x}_i + (1 - \lambda) \mathbf{x}_j, \qquad \tilde{\mathbf{y}} = \lambda \mathbf{y}_i + (1 - \lambda) \mathbf{y}_j, \qquad \lambda \sim \operatorname{Beta}(\alpha, \alpha)
$$

Trộn hai ảnh và trộn luôn hai nhãn. Mô hình bớt quá tự tin ở vùng giữa hai loại. $\alpha$ thường từ 0,1 tới 0,4.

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

### Khối thắt eo

$$
\underbrace{c \cdot m}_{1 \times 1} + \underbrace{m \cdot m \cdot k^2}_{k \times k} + \underbrace{m \cdot c}_{1 \times 1}
$$

Ép $c$ kênh xuống $m$ kênh, tích chập, rồi mở ra lại. Với $c = 256$, $m = 64$, $k = 3$ thì tốn 69.632 tham số, so với 1.179.648 của hai lớp $3 \times 3$ giữ nguyên 256 kênh. [Luyện tập](/practice/dem-tham-so-cnn).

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

### Điểm của beam search

$$
s(\mathbf{y}) = \frac{1}{\lvert \mathbf{y} \rvert^{\alpha}} \sum_{t} \log p(y_t \mid y_{<t}, \mathbf{x})
$$

Giữ $k$ câu dở dang có tổng log xác suất cao nhất. Chia cho độ dài mũ $\alpha$ để câu ngắn khỏi được lợi. [Luyện tập](/practice/tim-chum).

## Mạng đồ thị

### GCN

$$
\mathbf{H}' = \sigma\!\left(\tilde{\mathbf{D}}^{-1/2}\, \tilde{\mathbf{A}}\, \tilde{\mathbf{D}}^{-1/2}\, \mathbf{H} \mathbf{W}\right), \qquad \tilde{\mathbf{A}} = \mathbf{A} + \mathbf{I}
$$

Mỗi nút lấy trung bình có chuẩn hóa của hàng xóm và của chính nó, rồi nhân $\mathbf{W}$. $\tilde{\mathbf{D}}$ là ma trận bậc của $\tilde{\mathbf{A}}$. [Luyện tập](/practice/chuan-hoa-do-thi).

### GraphSAGE

$$
\mathbf{h}_v' = \sigma\!\left(\mathbf{W} \left[\mathbf{h}_v \,\Vert\, \operatorname{mean}_{u \in N(v)} \mathbf{h}_u\right]\right)
$$

Để riêng phần của mình và phần của hàng xóm thay vì trộn lẫn. Đồ thị lớn thì chỉ bốc vài hàng xóm mỗi lượt.

### GAT

$$
\alpha_{vu} = \operatorname{softmax}_{u}\Bigl(\operatorname{LeakyReLU}\bigl(\mathbf{a}^\top [\mathbf{W}\mathbf{h}_v \,\Vert\, \mathbf{W}\mathbf{h}_u]\bigr)\Bigr), \qquad \mathbf{h}_v' = \sigma\!\left(\sum_{u} \alpha_{vu}\, \mathbf{W} \mathbf{h}_u\right)
$$

Tự học xem nên nghe hàng xóm nào nhiều hơn. $\Vert$ là phép nối hai vector.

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

## Mô hình sinh

### KL trong loss của VAE

$$
D_{\mathrm{KL}}\bigl(\mathcal{N}(\boldsymbol{\mu}, \boldsymbol{\sigma}^2) \parallel \mathcal{N}(\mathbf{0}, \mathbf{I})\bigr) = \tfrac{1}{2} \sum_j \left(\mu_j^2 + \sigma_j^2 - \log \sigma_j^2 - 1\right)
$$

Kéo mọi bản đồ ẩn về quanh gốc, để rút một điểm bất kỳ cũng vẽ ra được. [Luyện tập](/practice/loss-vae).

### GAN

$$
\min_G \max_D \ \mathbb{E}_{\mathbf{x}}[\log D(\mathbf{x})] + \mathbb{E}_{\mathbf{z}}[\log(1 - D(G(\mathbf{z})))]
$$

$D$ học phân biệt thật giả, $G$ học đánh lừa $D$. Trong thực tế $G$ làm lớn $\log D(G(\mathbf{z}))$ để gradient lúc đầu không quá nhỏ.

### FID

$$
\text{FID} = \lVert \boldsymbol{\mu}_1 - \boldsymbol{\mu}_2 \rVert^2 + \operatorname{tr}\!\left(\boldsymbol{\Sigma}_1 + \boldsymbol{\Sigma}_2 - 2 (\boldsymbol{\Sigma}_1 \boldsymbol{\Sigma}_2)^{1/2}\right)
$$

Hai đống ảnh, thật và máy vẽ, lệch nhau bao xa trong không gian đặc trưng. Càng nhỏ càng giống. Chỉ so được khi cùng số ảnh. [Luyện tập](/practice/khoang-cach-frechet).

### Một bước DDIM

$$
\hat{\mathbf{x}}_0 = \frac{\mathbf{x}_t - \sqrt{1 - \bar{\alpha}_t}\, \hat{\boldsymbol{\varepsilon}}}{\sqrt{\bar{\alpha}_t}}, \qquad \mathbf{x}_s = \sqrt{\bar{\alpha}_s}\, \hat{\mathbf{x}}_0 + \sqrt{1 - \bar{\alpha}_s}\, \hat{\boldsymbol{\varepsilon}}
$$

Đoán ảnh sạch từ nhiễu đoán được, rồi rắc lại ít nhiễu hơn. Nhảy từ $t$ tới $s < t$ bất kỳ nên chỉ cần vài chục bước. [Luyện tập](/practice/lay-mau-ddim).

### Flow matching

$$
\mathbf{x}_t = (1 - t)\, \mathbf{x}_0 + t\, \mathbf{x}_1, \qquad \mathcal{L} = \mathbb{E}\, \lVert \mathbf{v}_{\theta}(\mathbf{x}_t, t) - (\mathbf{x}_1 - \mathbf{x}_0) \rVert^2
$$

$\mathbf{x}_0$ là nhiễu, $\mathbf{x}_1$ là ảnh thật. Mạng học hướng đi thẳng từ nhiễu tới ảnh, lúc vẽ thì đi theo hướng đó.

### Tăng độ nghe lời khi vẽ

$$
\tilde{\boldsymbol{\varepsilon}} = \boldsymbol{\varepsilon}_{\varnothing} + w\, (\boldsymbol{\varepsilon}_{c} - \boldsymbol{\varepsilon}_{\varnothing})
$$

Classifier-free guidance: đoán nhiễu hai lần, có và không có câu mô tả $c$, rồi đẩy mạnh theo phần khác nhau. $w$ quá lớn thì ảnh gắt và kém đa dạng.

## Âm thanh và giọng nói

### Lấy mẫu và mốc Nyquist

$$
f_{\mathrm{max}} = \frac{f_s}{2}, \qquad f_{\mathrm{alias}} = \bigl\lvert f - f_s \cdot \operatorname{round}(f / f_s) \bigr\rvert
$$

Đo $f_s$ lần mỗi giây thì chỉ ghi đúng được các tần số dưới $f_s / 2$. Tiếng $f$ cao hơn mốc bị ghi nhầm thành $f_{\mathrm{alias}}$. [Bài học](/lesson/am-thanh-va-giong-noi).

### Biến đổi Fourier rời rạc

$$
X_k = \sum_{t=0}^{n-1} x_t\, e^{-2 \pi i k t / n}, \qquad f_k = \frac{k f_s}{n}
$$

Sóng $\mathbf{x}$ giống nốt thứ $k$ bao nhiêu. $\lvert X_k \rvert$ là độ to, $f_k$ là tần số tính bằng Hz. FFT cho đúng kết quả này với cỡ $n \log_2 n$ phép tính. [Luyện tập](/practice/not-nhac-nao).

### Số khung và độ mịn của phổ

$$
T = 1 + \left\lfloor \frac{n - w}{h} \right\rfloor, \qquad \Delta f = \frac{f_s}{w}, \qquad \Delta t = \frac{w}{f_s}
$$

Khung dài $w$ lần đo, bước nhảy $h$. $\Delta f \cdot \Delta t = 1$ nên khung dài thì rõ tần số mà mờ thời gian, khung ngắn thì ngược lại.

### Thang mel

$$
m = 2595 \log_{10}\left(1 + \frac{f}{700}\right), \qquad f = 700 \left(10^{m / 2595} - 1\right)
$$

Đổi hertz sang độ cao theo cảm nhận của tai: mịn ở phần trầm, thô ở phần bổng. Mốc dễ nhớ là 1.000 Hz bằng 1.000 mel.

### CTC

$$
P(\mathbf{y} \mid \mathbf{X}) = \sum_{\mathbf{a} \in \mathcal{A}(\mathbf{y})} \prod_{t=1}^{T} P_{t, a_t}, \qquad \mathcal{L} = -\log P(\mathbf{y} \mid \mathbf{X})
$$

Cộng xác suất của mọi dãy $T$ ký hiệu mà gộp ký hiệu liền nhau rồi bỏ ô trống thì ra $\mathbf{y}$. Tính bằng quy hoạch động. [Luyện tập](/practice/gop-ctc).

### Tỉ lệ lỗi từ (WER)

$$
\text{WER} = \frac{S + D + I}{M}
$$

Số từ bị thay, bị bỏ sót và bị chèn thêm, chia cho số từ $M$ của câu đúng. Có thể vượt 100%. [Luyện tập](/practice/ti-le-loi-tu).

### Hệ số MFCC

$$
c_k = \sum_{j=1}^{M} s_j \cos\left( \frac{\pi k \left( j - \frac{1}{2} \right)}{M} \right)
$$

$s_j$ là log-mel ở dải $j$ của một khung. Giữ chừng 13 hệ số đầu là đủ mô tả dáng chung của phổ. [Bài học](/lesson/am-thanh-va-giong-noi).
