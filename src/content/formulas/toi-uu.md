---
title: Tối ưu
description: Gradient descent và họ hàng của nó, lịch learning rate, hàm lồi và bài toán có ràng buộc.
---

## Gradient descent

### Gradient descent

$$
\boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \eta\,\nabla\mathcal{L}(\boldsymbol{\theta}_t)
$$

Đi ngược hướng dốc lên, bước dài tỉ lệ với learning rate $\eta$. [Thử trên mô phỏng](/playground?id=optimizer-arena).

### Mini-batch SGD

$$
\mathbf{g}_t = \frac{1}{B}\sum_{i \in \mathcal{B}_t}\nabla\mathcal{L}_i(\boldsymbol{\theta}_t), \qquad \mathbb{E}[\mathbf{g}_t] = \nabla\mathcal{L}(\boldsymbol{\theta}_t)
$$

Ước lượng gradient bằng $B$ mẫu. Đúng về trung bình, độ lệch chuẩn của nhiễu giảm theo $\sqrt{B}$.

### Ngưỡng learning rate

$$
0 < \eta < \frac{2}{\lambda_{\mathrm{max}}}
$$

Với hàm bậc hai có Hessian lớn nhất $\lambda_{\mathrm{max}}$. Vượt ngưỡng này là loss bật lên và phân kỳ.

### Tốc độ hội tụ

$$
\lVert \boldsymbol{\theta}_t - \boldsymbol{\theta}^* \rVert \le \left(\frac{\kappa - 1}{\kappa + 1}\right)^t \lVert \boldsymbol{\theta}_0 - \boldsymbol{\theta}^* \rVert, \qquad \kappa = \frac{\lambda_{\mathrm{max}}}{\lambda_{\mathrm{min}}}
$$

Hàm bậc hai với learning rate tốt nhất. Chuẩn hóa đặc trưng làm $\kappa$ nhỏ lại nên hội tụ nhanh hơn.

### Phương pháp Newton

$$
\boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \mathbf{H}^{-1}\nabla\mathcal{L}(\boldsymbol{\theta}_t)
$$

Dùng cả độ cong để chọn bước. Rất ít bước nhưng $\mathbf{H}$ có $d^2$ phần tử, quá đắt với mạng lớn.

## Momentum và Adam

### Momentum

$$
\mathbf{v}_{t+1} = \beta\mathbf{v}_t + \mathbf{g}_t, \qquad \boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \eta\,\mathbf{v}_{t+1}
$$

Quả bóng lăn có đà. Gradient cùng hướng thì cộng dồn tới $\frac{1}{1-\beta}$ lần, đổi hướng thì triệt tiêu.

### RMSProp

$$
\mathbf{s}_{t+1} = \rho\,\mathbf{s}_t + (1-\rho)\,\mathbf{g}_t^2, \qquad \boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \frac{\eta}{\sqrt{\mathbf{s}_{t+1}} + \epsilon}\,\mathbf{g}_t
$$

Tham số nào có gradient lớn thì bước nhỏ lại. Mọi phép tính làm trên từng phần tử.

### Adam

$$
\begin{aligned}
\mathbf{m}_t &= \beta_1\mathbf{m}_{t-1} + (1-\beta_1)\mathbf{g}_t \\
\mathbf{v}_t &= \beta_2\mathbf{v}_{t-1} + (1-\beta_2)\mathbf{g}_t^2 \\
\boldsymbol{\theta}_t &= \boldsymbol{\theta}_{t-1} - \eta\,\frac{\mathbf{m}_t/(1-\beta_1^t)}{\sqrt{\mathbf{v}_t/(1-\beta_2^t)} + \epsilon}
\end{aligned}
$$

Momentum cộng RMSProp, có hiệu chỉnh cho những bước đầu. Mặc định $\beta_1 = 0{,}9$, $\beta_2 = 0{,}999$, $\epsilon = 10^{-8}$.

### AdamW

$$
\boldsymbol{\theta}_t = \boldsymbol{\theta}_{t-1} - \eta\lambda\,\boldsymbol{\theta}_{t-1} - \eta\,\frac{\hat{\mathbf{m}}_t}{\sqrt{\hat{\mathbf{v}}_t} + \epsilon}
$$

Tách weight decay khỏi gradient, nên mọi trọng số co lại cùng tỉ lệ. Lựa chọn mặc định khi huấn luyện Transformer.

### Trung bình trượt của tham số

$$
\bar{\boldsymbol{\theta}}_t = \beta\,\bar{\boldsymbol{\theta}}_{t-1} + (1-\beta)\,\boldsymbol{\theta}_t
$$

Giữ thêm một bản trọng số mượt hơn (EMA) để dùng lúc dự đoán. Hay gặp trong diffusion.

## Lịch learning rate và ổn định

### Warmup tuyến tính

$$
\eta_t = \eta_{\mathrm{max}}\cdot\frac{t + 1}{T_w}, \qquad t < T_w
$$

Tăng dần learning rate trong những bước đầu, khi gradient còn thất thường.

### Cosine decay

$$
\eta_t = \eta_{\mathrm{min}} + \frac{\eta_{\mathrm{max}} - \eta_{\mathrm{min}}}{2}\left(1 + \cos\frac{\pi t}{T}\right)
$$

Giảm chậm ở đầu và cuối, nhanh ở giữa. Đi kèm warmup là công thức quen thuộc cho Transformer.

### Cắt gradient theo chuẩn

$$
\mathbf{g} \leftarrow \mathbf{g}\cdot\min\left(1, \frac{c}{\lVert \mathbf{g} \rVert}\right)
$$

Gradient dài quá $c$ thì rút ngắn, giữ nguyên hướng. Chặn các cú nhảy làm hỏng cả lần huấn luyện.

### Quy tắc batch size tuyến tính

$$
B \to kB \;\Rightarrow\; \eta \to k\eta
$$

Kinh nghiệm cho SGD: batch gấp $k$ thì learning rate gấp $k$, kèm warmup. Với Adam người ta hay dùng $\sqrt{k}$.

## Hàm lồi và ràng buộc

### Hàm lồi

$$
f(\alpha\mathbf{x} + (1-\alpha)\mathbf{y}) \le \alpha f(\mathbf{x}) + (1-\alpha)f(\mathbf{y}), \qquad \alpha \in [0, 1]
$$

Dây cung luôn nằm trên đồ thị. Mọi đáy địa phương đều là đáy toàn cục.

### Điều kiện bậc nhất và bậc hai

$$
\nabla f(\mathbf{x}^*) = \mathbf{0}, \qquad \mathbf{H}(\mathbf{x}^*) \succ 0
$$

Gradient bằng 0 và Hessian xác định dương thì $\mathbf{x}^*$ là cực tiểu địa phương. Hessian có cả trị riêng âm và dương thì là yên ngựa.

### Nhân tử Lagrange

$$
\min f(\mathbf{x}) \ \text{s.t.}\ g(\mathbf{x}) = 0: \qquad \nabla f(\mathbf{x}) = \lambda\nabla g(\mathbf{x})
$$

Tại nghiệm, đường đồng mức của $f$ chạm ràng buộc. $\lambda$ cho biết nới ràng buộc một chút thì lợi bao nhiêu.

### Điều kiện KKT

$$
\nabla f + \sum_i \mu_i\nabla h_i = \mathbf{0}, \qquad h_i \le 0, \quad \mu_i \ge 0, \quad \mu_i h_i = 0
$$

Cho ràng buộc bất đẳng thức. Ràng buộc nào không chạm tới thì nhân tử của nó bằng 0, nhờ đó SVM chỉ giữ support vector.
