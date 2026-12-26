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

### Mô hình không gian trạng thái

$$
\mathbf{h}_t = \mathbf{A}\, \mathbf{h}_{t-1} + \mathbf{B}\, \mathbf{x}_t, \qquad \mathbf{y}_t = \mathbf{C}\, \mathbf{h}_t
$$

Trí nhớ $\mathbf{h}_t$ cập nhật tuyến tính nên lúc học tính song song được, lúc viết không cần KV cache. Mamba cho các ma trận đổi theo từ đang đọc để biết nhớ gì, quên gì. [Bài học](/lesson/llm-hien-dai).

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

### Điểm gộp của WordPiece

$$
\text{score}(a, b) = \frac{\text{count}(ab)}{\text{count}(a)\, \text{count}(b)}
$$

BPE gộp cặp gặp nhiều nhất, WordPiece gộp cặp *gắn bó* nhất so với số lần từng mảnh xuất hiện riêng. [Luyện tập](/practice/wordpiece).

### Jaccard và MinHash

$$
J(A, B) = \frac{\lvert A \cap B \rvert}{\lvert A \cup B \rvert} = P\bigl(\min h(A) = \min h(B)\bigr), \qquad P_b = 1 - (1 - J^r)^b
$$

Tìm bài chép lại trong kho dữ liệu huấn luyện. Chữ ký chia thành $b$ nhóm, mỗi nhóm $r$ số, trùng trọn một nhóm thì bị nghi. $P_b$ là xác suất một cặp bị nghi. [Luyện tập](/practice/chu-ky-minhash).

### Hỗn hợp chuyên gia

$$
\mathbf{y} = \sum_{i \in S} \frac{e^{g_i}}{\sum_{j \in S} e^{g_j}}\, E_i(\mathbf{x}), \qquad \mathbf{g} = \mathbf{W}_g \mathbf{x}, \quad S = \text{top-}k(\mathbf{g})
$$

Mỗi token chỉ đi qua $k$ trong số nhiều chuyên gia $E_i$, nên tổng tham số rất lớn mà mỗi lượt tính chỉ dùng một phần. [Luyện tập](/practice/chia-viec-moe).

### Lợi thế trong nhóm của GRPO

$$
A_i = \frac{r_i - \bar{r}}{s_r + \epsilon}
$$

Cho mô hình trả lời một câu hỏi nhiều lần, câu nào được điểm cao hơn trung bình của nhóm thì được khuyến khích. $\bar{r}$ và $s_r$ là trung bình và độ lệch chuẩn của điểm trong nhóm. [Luyện tập](/practice/loi-the-nhom).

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

### Duyệt bản nháp

$$
a(x) = \min\!\left(1,\ \frac{p(x)}{q(x)}\right), \qquad p'(x) = \frac{\max(p(x) - q(x),\ 0)}{\sum_z \max(p(z) - q(z),\ 0)}
$$

Mô hình nhỏ $q$ viết nháp, mô hình lớn $p$ duyệt cả đoạn trong một lượt. Token $x$ được nhận với xác suất $a(x)$, không được nhận thì rút lại từ $p'$. Kết quả có phân phối đúng bằng $p$. [Luyện tập](/practice/duyet-ban-nhap).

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

### Điểm MaxSim của ColBERT

$$
s(q, d) = \sum_{i} \max_{j}\; \mathbf{q}_i^\top \mathbf{d}_j
$$

Mỗi token của câu hỏi tìm token giống nó nhất trong đoạn văn, rồi cộng các điểm lại. $\mathbf{q}_i$ và $\mathbf{d}_j$ là vector của từng token, đã chia cho độ dài. [Bài học](/lesson/rag-nang-cao).

## Đánh giá LLM

### BLEU

$$
\text{BLEU} = \min\!\left(1,\ e^{1 - r/c}\right) \cdot \exp\!\left(\tfrac{1}{4} \sum_{n=1}^{4} \log p_n\right)
$$

$p_n$ là tỉ lệ cụm $n$ từ của bản dịch có trong bản mẫu, đếm có chặn. $c$ và $r$ là độ dài bản dịch và bản mẫu, dịch quá ngắn thì bị phạt.

### Elo và Bradley–Terry

$$
P(A > B) = \frac{1}{1 + 10^{(R_B - R_A)/400}}, \qquad R_A \leftarrow R_A + K\, (s - P(A > B))
$$

Xếp hạng mô hình từ các lượt so từng cặp. $s$ là 1 nếu A thắng, 0 nếu thua, 0,5 nếu hòa. Hơn 200 điểm thì thắng khoảng 76% số lượt. [Luyện tập](/practice/elo-cap-nhat).

### Sửa con số của giám khảo tự động

$$
\hat{\theta} = \frac{q + sp - 1}{se + sp - 1}
$$

$q$ là tỉ lệ giám khảo chấm đạt, $se$ là tỉ lệ nó nhận ra câu đúng, $sp$ là tỉ lệ nó nhận ra câu sai, đo trên một mẫu người chấm. [Luyện tập](/practice/sua-ti-le-cham).

## Ảnh và chữ

### Số mảnh ảnh của ViT

$$
N = \frac{H}{P} \cdot \frac{W}{P} + 1
$$

Ảnh $H \times W$ cắt thành các mảnh vuông cạnh $P$, cộng một token phân loại. Ảnh 224 với mảnh 16 cho 197 token. [Luyện tập](/practice/anh-thanh-manh).

### Loss của CLIP

$$
\mathcal{L} = \tfrac{1}{2}\left(\operatorname{CE}(\mathbf{S}, \mathbf{i}) + \operatorname{CE}(\mathbf{S}^\top, \mathbf{i})\right), \qquad S_{ij} = \frac{\mathbf{u}_i^\top \mathbf{v}_j}{\tau}
$$

$\mathbf{u}_i$ là vector ảnh, $\mathbf{v}_j$ là vector chữ, đều dài 1. Ảnh thứ $i$ phải chọn đúng câu thứ $i$ trong lô, và ngược lại. [Luyện tập](/practice/clip-loss).
