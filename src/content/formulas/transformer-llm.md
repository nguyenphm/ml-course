---
title: Transformer và LLM
description: Attention, đếm tham số, lấy mẫu, tinh chỉnh và đo chất lượng tìm kiếm. Những công thức đứng sau ChatGPT và RAG.
---

## Attention

### Scaled dot-product attention

$$
\operatorname{Attention}(\mathbf{Q}, \mathbf{K}, \mathbf{V}) = \operatorname{softmax}\left(\frac{\mathbf{Q}\mathbf{K}^\top}{\sqrt{d_k}}\right)\mathbf{V}
$$

$\mathbf{Q}, \mathbf{K}$: $(T \times d_k)$, $\mathbf{V}$: $(T \times d_v)$. Mỗi token hỏi, so với khóa của mọi token, rồi lấy trung bình có trọng số các giá trị. [Bài học](/lesson/self-attention).

### Multi-head attention

$$
\mathbf{O} = [\mathbf{H}_1, \dots, \mathbf{H}_h]\,\mathbf{W}_O, \qquad \mathbf{H}_i = \operatorname{Attention}(\mathbf{X}\mathbf{W}_Q^{i}, \mathbf{X}\mathbf{W}_K^{i}, \mathbf{X}\mathbf{W}_V^{i}), \qquad d_k = \frac{d}{h}
$$

Nhiều đầu nhỏ chạy song song, mỗi đầu để ý một kiểu quan hệ. Tổng chi phí bằng một đầu lớn.

### Causal mask

$$
m_{ij} = \begin{cases} 0 & j \le i \\ -\infty & j > i \end{cases}, \qquad \operatorname{softmax}\left(\frac{\mathbf{Q}\mathbf{K}^\top}{\sqrt{d_k}} + \mathbf{M}\right)
$$

Không cho nhìn trước tương lai. Cộng $-\infty$ trước softmax thì trọng số thành đúng 0.

### Chi phí của attention

$$
\text{time} = O(T^2 d), \qquad \text{memory} = O(T^2)
$$

Câu dài gấp đôi thì tốn gấp bốn. FlashAttention tránh lưu ma trận $T \times T$ nhưng vẫn phải tính.

## Vị trí và khối Transformer

### Mã hóa vị trí sin–cos

$$
PE_{(pos, 2i)} = \sin\frac{pos}{10000^{2i/d}}, \qquad PE_{(pos, 2i+1)} = \cos\frac{pos}{10000^{2i/d}}
$$

Mỗi cặp chiều là một chiếc kim đồng hồ quay với tốc độ khác nhau. Cộng vào embedding của token.

### RoPE

$$
\begin{bmatrix} x_{2i}' \\ x_{2i+1}' \end{bmatrix} = \begin{bmatrix} \cos m\theta_i & -\sin m\theta_i \\ \sin m\theta_i & \cos m\theta_i \end{bmatrix}\begin{bmatrix} x_{2i} \\ x_{2i+1} \end{bmatrix}, \qquad \theta_i = 10000^{-2i/d}
$$

Xoay $\mathbf{q}$ và $\mathbf{k}$ theo vị trí $m$. Tích vô hướng sau khi xoay chỉ phụ thuộc khoảng cách giữa hai token.

### Khối pre-norm

$$
\mathbf{x} \leftarrow \mathbf{x} + \operatorname{MHA}(\operatorname{LN}(\mathbf{x})), \qquad \mathbf{x} \leftarrow \mathbf{x} + \operatorname{FFN}(\operatorname{LN}(\mathbf{x}))
$$

Attention trộn thông tin giữa các token, FFN xử lý từng token. [Bài học](/lesson/kien-truc-transformer).

### FFN và SwiGLU

$$
\operatorname{FFN}(\mathbf{x}) = g(\mathbf{x}\mathbf{W}_1)\mathbf{W}_2, \qquad \operatorname{SwiGLU}(\mathbf{x}) = \left(\operatorname{SiLU}(\mathbf{x}\mathbf{W}_1)\odot\mathbf{x}\mathbf{W}_3\right)\mathbf{W}_2
$$

$\mathbf{W}_1$: $(d \times 4d)$ trong bản gốc. SwiGLU dùng thêm một nhánh làm cổng, có trong LLaMA.

### Số tham số

$$
N \approx 12\,L\,d^2 + V d
$$

$L$ khối, mỗi khối $4d^2$ cho attention và $8d^2$ cho FFN, cộng bảng embedding của $V$ token. GPT-2 nhỏ: khoảng 124 triệu.

## Huấn luyện

### Loss của mô hình ngôn ngữ

$$
\mathcal{L} = -\frac{1}{T}\sum_{t=1}^{T}\log P(w_t \mid w_1, \dots, w_{t-1})
$$

Cross-entropy cho việc đoán token kế tiếp ở mọi vị trí. Chưa học gì thì loss khoảng $\log V$.

### Lượng tính toán khi huấn luyện

$$
C \approx 6\,N D
$$

$N$ tham số, $D$ token, đơn vị FLOP. 2 cho lượt đi xuôi, 4 cho lượt đi lùi, tính trên mỗi tham số và mỗi token.

### Tỉ lệ Chinchilla

$$
D \approx 20\,N
$$

Với một ngân sách tính toán cố định, nên có khoảng 20 token cho mỗi tham số. Mô hình thực tế hay dùng nhiều token hơn để lúc chạy rẻ hơn.

### Độ chính xác khi lượng tử hóa

$$
\hat{x} = s\cdot\operatorname{clip}\left(\operatorname{round}\left(\frac{x}{s}\right),\ -127,\ 127\right), \qquad s = \frac{\max\lvert x \rvert}{127}
$$

Lượng tử hóa đối xứng về `int8`. Sai số mỗi số không quá $s/2$, nên một giá trị quá lớn làm hỏng độ chính xác của cả nhóm.

### LoRA

$$
\mathbf{W}' = \mathbf{W} + \frac{\alpha}{r}\,\mathbf{B}\mathbf{A}, \qquad \text{params} = r\,(d_{\text{in}} + d_{\text{out}})
$$

$\mathbf{W}$ đóng băng, chỉ học $\mathbf{A}$ và $\mathbf{B}$ hạng $r$. Khởi tạo $\mathbf{B} = \mathbf{0}$ để ban đầu mô hình không đổi. [Bài học](/lesson/llm-va-fine-tuning).

### Mô hình phần thưởng

$$
P(y_w \succ y_l) = \sigma\left(r(y_w) - r(y_l)\right)
$$

Mô hình Bradley–Terry: học điểm số từ việc con người chọn câu nào hay hơn. Giống cách tính Elo trong cờ vua.

### DPO

$$
\mathcal{L} = -\log\sigma\left(\beta\left[\log\frac{\pi_\theta(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log\frac{\pi_\theta(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}\right]\right)
$$

Dạy theo sở thích mà không cần mô hình phần thưởng riêng: tăng câu được chọn, giảm câu bị loại, so với bản gốc.

### PPO với hàm mục tiêu bị chặn

$$
\mathcal{L} = -\mathbb{E}\left[\min\left(\rho\,A,\ \operatorname{clip}(\rho, 1 - \epsilon, 1 + \epsilon)\,A\right)\right], \qquad \rho = \frac{\pi_\theta(a \mid s)}{\pi_{\text{old}}(a \mid s)}
$$

$A$ là advantage: hành động tốt hơn trung bình bao nhiêu. Việc chặn $\rho$ giữ cho chính sách không đổi quá nhanh.

## Sinh văn bản

### Temperature

$$
P(w_i) = \frac{\exp(z_i/T)}{\sum_j \exp(z_j/T)}
$$

$T < 1$ thì chắc chắn hơn, $T > 1$ thì đa dạng hơn, $T \to 0$ là luôn chọn token có điểm cao nhất.

### Top-k và top-p

$$
S_k = \{k \text{ tokens with largest } P\}, \qquad S_p = \text{smallest set with } \sum_{w \in S_p} P(w) \ge p
$$

Bỏ những token quá khó xảy ra rồi chuẩn hóa lại. Top-p tự co giãn theo mức chắc chắn của mô hình.

### KV cache

$$
M = 2\,L\,n_{\text{kv}}\,d_{\text{head}}\,T\,B\cdot\text{bytes}
$$

Bộ nhớ lưu $\mathbf{K}$ và $\mathbf{V}$ của $T$ token cho $B$ câu. Tăng thẳng theo độ dài và số người dùng cùng lúc.

### Thời gian trả lời

$$
t = \text{TTFT} + (N_{\text{out}} - 1)\cdot\text{TPOT}
$$

Thời gian chờ token đầu cộng thời gian mỗi token sau. Prompt dài làm TTFT tăng, câu trả lời dài làm phần sau tăng.

## Tìm kiếm và RAG

### BM25

$$
\sum_{t \in q}\text{IDF}(t)\cdot\frac{f(t, d)\,(k_1 + 1)}{f(t, d) + k_1\left(1 - b + b\frac{\lvert d \rvert}{\text{avgdl}}\right)}
$$

Tìm theo từ khóa: từ hiếm đáng giá hơn, lặp nhiều lần thì lợi ích giảm dần, văn bản dài bị trừ bớt. Hay dùng $k_1 = 1{,}5$, $b = 0{,}75$.

### Trộn hai bảng xếp hạng (RRF)

$$
\text{RRF}(d) = \sum_{r \in R}\frac{1}{k + \text{rank}_r(d)}, \qquad k = 60
$$

Gộp kết quả tìm theo từ khóa và theo embedding mà không cần quy đổi điểm số. [Bài học](/lesson/rag-va-ai-agent).

### Recall@k và precision@k

$$
\text{Recall@}k = \frac{\lvert \text{relevant} \cap \text{top-}k \rvert}{\lvert \text{relevant} \rvert}, \qquad \text{Precision@}k = \frac{\lvert \text{relevant} \cap \text{top-}k \rvert}{k}
$$

Với RAG, recall@k là chặn trên: tài liệu không được tìm thấy thì mô hình không thể trả lời đúng từ nó.

### MRR

$$
\text{MRR} = \frac{1}{\lvert Q \rvert}\sum_{q \in Q}\frac{1}{\text{rank}_q}
$$

Kết quả đúng đầu tiên nằm ở vị trí thứ mấy. Đứng thứ nhất được 1, thứ hai được 0,5.

### nDCG

$$
\text{DCG@}k = \sum_{i=1}^{k}\frac{2^{rel_i} - 1}{\log_2(i + 1)}, \qquad \text{nDCG@}k = \frac{\text{DCG@}k}{\text{IDCG@}k}
$$

Dùng khi mức liên quan có nhiều bậc. Kết quả tốt nằm càng thấp càng bị trừ điểm.
