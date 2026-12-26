## Trực giác

Bạn tải về một mô hình ngôn ngữ vừa đọc xong hàng nghìn tỉ từ trên Internet, rồi hỏi: "Thủ đô của Việt Nam là gì?". Nó trả lời:

> Thủ đô của Lào là gì? Thủ đô của Campuchia là gì?

Nó không hỏng. Nó được dạy đúng một việc: **viết tiếp văn bản**. Trên mạng, sau một câu hỏi địa lý thường là những câu hỏi địa lý khác, như trong đề kiểm tra. Kiến thức thì có sẵn rồi, nhưng nó chưa biết là bạn muốn một *câu trả lời*.

Từ đó tới một trợ lý như ChatGPT cần ba giai đoạn, giống việc đào tạo một nhân viên mới:

1. **Đọc cả thư viện** (pre-training). Tốn kém nhất. Kết quả: biết ngôn ngữ, biết nhiều thứ, nhưng chưa biết cư xử.
2. **Xem mẫu** (supervised fine-tuning, viết tắt SFT). Đọc vài nghìn tới vài triệu cuộc hội thoại mẫu, để biết khi được hỏi thì phải trả lời ra sao.
3. **Nghe góp ý** (alignment, căn chỉnh). Nhận phản hồi "câu này hay hơn câu kia" rồi tự điều chỉnh.

**LLM** (large language model, mô hình ngôn ngữ lớn) là tên chung của những mô hình như vậy. Hầu hết kỹ sư không bao giờ làm giai đoạn 1. Việc thật của bạn thường là lấy một mô hình có sẵn, rồi quyết định: chỉ cần viết câu lệnh tốt, cho nó tra tài liệu, hay phải tinh chỉnh thêm? Muốn chọn đúng, bạn cần biết mỗi giai đoạn thay đổi điều gì.

```video
{
  "title": "Cẩm nang về LLMs dành cho những người không muốn tối cổ về AI | Minh Triết",
  "source": "Sâu Kén",
  "youtubeId": "ZRpgQ1vLWhI",
  "searchQuery": "Sâu Kén Cẩm nang về LLMs dành cho những người không muốn tối cổ về AI Minh Triết",
  "length": "31:11",
  "lang": "vi",
  "note": "LLM là gì, giải thích không cần nền tảng."
}
```

## Nền tảng toán học

### Token: máy đọc chữ thế nào?

Mô hình nhận số, không nhận chữ, nên phải cắt văn bản thành mảnh rồi đánh số. Cắt theo từ thì từ điển quá to, và luôn gặp từ lạ. Cắt theo chữ cái thì câu quá dài, mà [attention](/lesson/self-attention) tốn theo bình phương độ dài. **Byte pair encoding** (BPE) chọn đường giữa:

1. Bắt đầu từ các mảnh nhỏ nhất: 256 giá trị của một byte.
2. Đếm mọi cặp mảnh đứng cạnh nhau trong dữ liệu.
3. Cặp nào gặp nhiều nhất thì dán lại thành một mảnh mới.
4. Lặp lại cho tới khi đủ số mảnh mong muốn.

Mỗi mảnh gọi là một **token**. Cụm hay gặp thành một token, từ hiếm bị chia nhỏ, và không bao giờ có từ "không biết", vì tệ nhất cũng còn từng byte.

Với tiếng Việt có điều cần nhớ: một chữ có dấu chiếm 2 hoặc 3 byte. Bộ tách token học chủ yếu từ tiếng Anh sẽ chia vụn tiếng Việt. Cùng một nội dung thì tốn nhiều token hơn, nghĩa là đắt hơn và chậm hơn.

Token cũng là thước đo sức chứa. Số token nhiều nhất mà mô hình nhìn được trong một lần gọi là **context window** (độ dài ngữ cảnh), tính gộp câu hỏi, tài liệu kèm theo, lịch sử trò chuyện và cả câu trả lời. Llama 3 8B nhìn được 8.192 token, nhiều mô hình ra sau nhìn được hơn 100.000. Giữa hai lần gọi, mô hình không nhớ gì cả: app phải gửi lại cả đoạn chat mỗi lần. Vì vậy khi cuộc trò chuyện dài quá sức chứa, app đành bỏ bớt phần đầu, và bạn thấy mô hình "quên" điều mình dặn lúc mới vào.

BPE không phải cách duy nhất. Ba họ hay gặp chỉ khác nhau ở câu hỏi "dán hay bỏ mảnh nào?":

| Họ | Cách dựng từ điển | Gặp ở đâu |
|---|---|---|
| **BPE** | bắt đầu từ mảnh nhỏ, dán cặp gặp *nhiều nhất* | GPT, Llama, Qwen, PhoBERT |
| **WordPiece** | cũng dán dần, nhưng ưu tiên cặp *gắn bó* nhất, xem [bài BERT](/lesson/bert-va-hugging-face) | BERT |
| **Unigram** | bắt đầu từ từ điển thật to, bỏ dần những mảnh ít cần nhất; khi cắt câu thì chọn cách cắt có xác suất cao nhất | T5, XLM-R |

Bạn cũng sẽ nghe tên **SentencePiece**. Đó là một thư viện, làm được cả BPE lẫn Unigram. Điểm riêng của nó là coi dấu cách như một ký tự bình thường, viết thành `▁`, nên dùng được cho cả tiếng Nhật hay tiếng Thái, vốn không có dấu cách giữa các từ.

### Giai đoạn 1: đọc cả thư viện

Pre-training dùng đúng loss $\mathcal{L}$ của [bài trước](/lesson/kien-truc-transformer): đoán từ kế tiếp. Người ta hay báo cáo nó dưới dạng **perplexity** (độ phân vân), đã gặp ở [bài lý thuyết thông tin](/lesson/ly-thuyet-thong-tin):

$$
\operatorname{PPL} = e^{\mathcal{L}}
= \exp\left(-\frac{1}{T}\sum_{t=1}^{T} \log P(w_t \mid w_{<t})\right)
\tag{1}
$$

- $T$: số token được chấm. $w_{<t}$: mọi token đứng trước $w_t$. Kết quả là một con số.

Perplexity bằng 8 nghĩa là mô hình phân vân cỡ như đang chọn bừa giữa 8 token. Đoán đều trên cả từ điển thì perplexity bằng $V$. Nhớ rằng số này tính **trên mỗi token**, nên không so được hai mô hình tách token khác nhau.

Muốn nhẩm chi phí huấn luyện, dùng công thức:

$$
\mathrm{FLOPs} \approx 6 N D
\tag{2}
$$

- $N$: số tham số. $D$: số token đem học. **FLOPs**: số phép tính cộng trừ nhân chia trên số thực.

Số 6 từ đâu ra? Mỗi tham số, mỗi token: lượt xuôi cần 2 phép (một nhân, một cộng), lượt ngược cần khoảng gấp đôi. Với Llama 3 8B, $N = 8 \times 10^9$ và $D = 15 \times 10^{12}$, ta được $7{,}2 \times 10^{23}$ phép tính. Một GPU làm được khoảng $4 \times 10^{14}$ phép mỗi giây sẽ mất chừng 57 năm.

Vì vậy phải dùng hàng nghìn GPU cùng lúc. Có hai kiểu chia việc bạn sẽ hay nghe tên:

- **Chia dữ liệu** (DDP): mỗi GPU giữ một bản sao mô hình, học một phần của mẻ, rồi cùng lấy trung bình gradient.
- **Chia cả mô hình** (FSDP, ZeRO): khi một GPU không chứa nổi mô hình, người ta xé trọng số, gradient và trạng thái của Adam ra nhiều GPU.

Các **scaling law** (quy luật mở rộng) cho thấy loss giảm đều đặn khi tăng $N$ và $D$. Nghiên cứu Chinchilla ước lượng nên dùng khoảng 20 token cho mỗi tham số. Các mô hình gần đây học nhiều hơn hẳn mức đó, vì một mô hình nhỏ được học kỹ sẽ rẻ hơn suốt thời gian phục vụ.

### Lọc sách trước khi cho đọc

Trang web tải về thô thì phần lớn là rác: thanh menu, quảng cáo, trang báo lỗi, và rất nhiều bài chép lại của nhau. Các hãng lớn hiếm khi kể kỹ họ lọc ra sao, nhưng bộ dữ liệu mở [FineWeb](https://arxiv.org/abs/2406.17557) thì có. Dây chuyền của nhóm nào cũng gần giống vậy:

1. **Lọc theo luật.** Bỏ trang có quá ít dòng kết thúc bằng dấu câu, quá nhiều dòng lặp lại, hoặc toàn dòng cụt.
2. **Nhận ngôn ngữ**, chỉ giữ thứ tiếng cần học.
3. **Khử trùng lặp**, để một bản tin đăng lại nghìn lần không thành một nghìn bài học.
4. **Chấm chất lượng.** Nhóm FineWeb nhờ Llama 3 70B chấm 460.000 trang theo thang 0 tới 5 về giá trị giáo dục, dạy một mô hình nhỏ bắt chước cách chấm đó, rồi cho nó chấm cả kho. Giữ lại trang từ 3 điểm trở lên thì 15 nghìn tỉ token còn 1,3 nghìn tỉ.
5. **Gỡ đề thi và thông tin cá nhân.** Để đề thi lọt vào kho thì [điểm benchmark](/lesson/danh-gia-llm) thành vô nghĩa.

Bước 3 có một mẹo rất đẹp. Làm sao biết hai trang gần giống nhau mà không so từng cặp trong hàng tỉ trang? Trước hết cần đo độ giống. Cắt mỗi trang thành tập các cụm vài từ liền nhau, rồi lấy **độ giống Jaccard**: số cụm chung chia cho tổng số cụm khác nhau của cả hai:

$$
J(A, B) = \frac{\lvert A \cap B \rvert}{\lvert A \cup B \rvert}
\qquad\qquad
P\bigl(\min h(A) = \min h(B)\bigr) = J(A, B)
$$

- $A, B$: hai tập cụm từ. $h$: một cách đánh số ngẫu nhiên cho mọi cụm. $\min h(A)$: con số nhỏ nhất trong các cụm của $A$.

Vế phải là mẹo **MinHash**. Đánh số ngẫu nhiên mọi cụm của cả hai trang rồi nhìn cụm có số nhỏ nhất. Cụm nào cũng có cơ hội như nhau để đứng đầu, nên xác suất người đứng đầu là một cụm *chung* đúng bằng tỉ lệ cụm chung, tức $J$. Làm 112 lần với 112 cách đánh số, mỗi trang dài ngắn cỡ nào cũng thu về 112 con số. So hai trang chỉ còn là đếm xem mấy con số trùng nhau.

Vẫn còn phải tránh so từng cặp. Chia 112 số thành 14 nhóm, mỗi nhóm 8 số, và chỉ nghi ngờ hai trang khi chúng trùng trọn ít nhất một nhóm. Việc đó chỉ cần một [bảng băm](/lesson/cau-truc-du-lieu), chạy một lượt qua kho là xong.

### Giai đoạn 2: xem mẫu

Mỗi hội thoại mẫu được ghép thành một chuỗi bằng **chat template**, có các token đặc biệt đánh dấu ai đang nói. Loss vẫn như cũ, nhưng chỉ chấm điểm phần trả lời:

$$
\mathcal{L}_{\mathrm{SFT}} = -\frac{\sum_{t} m_t \log P(w_t \mid w_{<t})}{\sum_t m_t}
\tag{3}
$$

- $m_t$ bằng 1 nếu token $t$ thuộc câu trả lời, kể cả token "hết lượt", ngược lại bằng 0. $\mathbf{m}$: $(T)$.

Ta muốn mô hình học cách *trả lời*, không phải học cách đặt câu hỏi giống khách.

### LoRA: chỉ học phần chênh lệch

```video
{
  "title": "AI Talk Việt | Ep30 - Fine-Tuning LLM 2: Các kỹ thuật Adapters, LoRA, QLoRA hoạt động như thế nào?",
  "source": "AI Talk Việt",
  "youtubeId": "66R7Sk7X60o",
  "searchQuery": "AI Talk Việt AI Talk Việt Ep30 - Fine-Tuning LLM 2: Các kỹ thuật Adapters, LoRA, QLoRA hoạt động như thế nào",
  "length": "11:53",
  "lang": "vi",
  "note": "LoRA và QLoRA trong 12 phút, xem trước khi đọc công thức."
}
```

Tinh chỉnh cả 8 tỉ tham số bằng Adam cần giữ trọng số, gradient và hai trạng thái của Adam. Mỗi tham số tốn 16 byte, tức 128 GB. Không mấy ai có GPU như vậy.

**LoRA** (low-rank adaptation) để yên ma trận gốc, chỉ học một phần **cộng thêm** thật gầy. Giống như không in lại cả cuốn sách, mà chỉ dán thêm vài mẩu ghi chú:

$$
\mathbf{W}' = \mathbf{W} + \frac{\alpha}{r} \mathbf{B}\mathbf{A}
\tag{4}
$$

- $\mathbf{W}$: $(d_{\mathrm{out}} \times d_{\mathrm{in}})$, đứng yên. $\mathbf{A}$: $(r \times d_{\mathrm{in}})$ và $\mathbf{B}$: $(d_{\mathrm{out}} \times r)$, được học.
- $r$: hạng, thường từ 8 tới 64. $\alpha$ (đọc "an-pha"): một con số chỉnh độ mạnh của phần thêm.

Số tham số phải học giảm từ $d_{\mathrm{out}} d_{\mathrm{in}}$ xuống $r(d_{\mathrm{out}} + d_{\mathrm{in}})$. Với ma trận $4096 \times 4096$ và $r = 16$, đó là 131 nghìn thay cho 16,8 triệu, ít hơn 128 lần.

$\mathbf{B}$ bắt đầu bằng 0, nên lúc đầu mô hình y hệt bản gốc. $\mathbf{A}$ thì phải khác 0: gradient của ma trận này tỉ lệ với ma trận kia, cả hai cùng bằng 0 thì không gì học được.

LoRA tin rằng thay đổi cần thiết khá "đơn giản", chỉ nằm trong vài hướng, đúng tinh thần nén hạng thấp của [SVD](/lesson/ma-tran-doi-xung-va-svd). **QLoRA** đi thêm một bước: lưu phần đứng yên ở 4 bit, nên mô hình 8 tỉ tham số chỉ chiếm khoảng 4 GB.

LoRA là người nổi tiếng nhất trong một họ gọi chung là **PEFT** (parameter-efficient fine-tuning): giữ yên mô hình gốc, chỉ học thêm một ít. Đọc tài liệu bạn sẽ gặp mấy người anh em:

| Cách | Thêm gì vào mô hình | Ghi chú |
|---|---|---|
| Adapter | vài lớp nhỏ xen giữa các lớp cũ | ra đời trước LoRA, làm mỗi lượt chạy chậm hơn một chút |
| Prompt tuning | vài vector ảo đặt trước câu hỏi, học bằng gradient | rẻ nhất, cần mô hình rất lớn mới hay |
| Prefix tuning | vector ảo đặt trước ở *mọi* lớp | mạnh hơn prompt tuning |
| LoRA | hai ma trận mỏng cộng vào trọng số | trộn được vào trọng số gốc, không làm chậm |
| DoRA | như LoRA, nhưng học riêng độ dài và hướng của trọng số | thường nhỉnh hơn LoRA cùng cỡ, tốn thêm chút thời gian học |

### Giai đoạn 3: nghe góp ý

Viết ra câu trả lời hoàn hảo thì khó, nhưng chọn câu hay hơn trong hai câu thì dễ. Dữ liệu ở đây là các bộ ba: câu hỏi $x$, câu được chọn $y_w$ (thắng) và câu bị loại $y_l$ (thua).

**RLHF** (reinforcement learning from human feedback) làm hai bước. Bước một, dạy một mô hình **chấm điểm**, sao cho câu thắng có điểm cao hơn câu thua. Đây chính là [hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy) trên hiệu điểm:

$$
\mathcal{L}_{\mathrm{RM}} = -\log \sigma\left(r_{\boldsymbol{\phi}}(x, y_w) - r_{\boldsymbol{\phi}}(x, y_l)\right)
\tag{5}
$$

- $r_{\boldsymbol{\phi}}(x, y)$: điểm cho câu trả lời $y$, một con số. $\boldsymbol{\phi}$: các tham số của mô hình chấm điểm. $\sigma$: hàm sigmoid.

Bước hai, chỉnh mô hình để được điểm cao, nhưng buộc một sợi dây để nó không trôi quá xa bản gốc:

$$
\max_{\pi} \; \mathbb{E}_{y \sim \pi}\left[r_{\boldsymbol{\phi}}(x, y)\right] - \beta \operatorname{KL}\left(\pi \,\|\, \pi_{\mathrm{ref}}\right)
\tag{6}
$$

- $\pi(y \mid x)$ (đọc "pi"): xác suất mô hình đang học viết ra $y$. $\pi_{\mathrm{ref}}$: mô hình sau giai đoạn 2, đứng yên. $\beta > 0$ (đọc "bê-ta"): độ căng của sợi dây.
- $\operatorname{KL}(\pi \,\|\, \pi_{\mathrm{ref}}) = \sum_y \pi(y \mid x) \log \frac{\pi(y \mid x)}{\pi_{\mathrm{ref}}(y \mid x)}$, độ lệch giữa hai phân phối, luôn không âm và bằng 0 khi chúng trùng nhau. Đổi chỗ hai bên thì ra số khác, nên đừng coi nó là khoảng cách. Xem lại ở [bài lý thuyết thông tin](/lesson/ly-thuyet-thong-tin).

Bài toán (6) giải được bằng giấy bút. Đáp án: lấy bản gốc, rồi nhân thêm vào những câu được điểm cao:

$$
\pi^*(y \mid x) \propto \pi_{\mathrm{ref}}(y \mid x) \exp\left(\frac{r(x, y)}{\beta}\right)
\tag{7}
$$

**DPO** (direct preference optimization) có một nhận xét rất khéo: đã biết đáp án dạng (7) thì viết ngược điểm $r$ theo $\pi$, rồi thế vào (5). Mô hình chấm điểm biến mất, chỉ còn một loss phân loại bình thường:

$$
\mathcal{L}_{\mathrm{DPO}} = -\log \sigma\left(
\beta \log \frac{\pi(y_w \mid x)}{\pi_{\mathrm{ref}}(y_w \mid x)}
- \beta \log \frac{\pi(y_l \mid x)}{\pi_{\mathrm{ref}}(y_l \mid x)}
\right)
\tag{8}
$$

- Mọi thứ trong (5) tới (8) là một con số cho mỗi cặp. $\log \pi(y \mid x)$ là tổng log xác suất của mọi token trong $y$.

````solution title="Vì sao đáp án là (7), và từ (7) tới (8) đi thế nào?"
Cố định một câu hỏi $x$ và viết gọn $\pi(y)$ thay cho $\pi(y \mid x)$. Dấu $\propto$ trong (7) nghĩa là còn phải chia cho một số $Z$ để tổng xác suất bằng 1:

$$
\pi^*(y) = \frac{1}{Z}\, \pi_{\mathrm{ref}}(y)\, e^{r(y)/\beta},
\qquad
Z = \sum_{y} \pi_{\mathrm{ref}}(y)\, e^{r(y)/\beta}
$$

- $Z$: một con số, chỉ phụ thuộc vào $x$.

Lấy log hai vế rồi chuyển vế để tìm điểm $r$:

$$
r(y) = \beta \log \frac{\pi^*(y)}{\pi_{\mathrm{ref}}(y)} + \beta \log Z
$$

Thế vào (6). Hai chỗ có $\pi_{\mathrm{ref}}$ triệt tiêu nhau, còn lại:

$$
\mathbb{E}_{y \sim \pi}\left[r(y)\right] - \beta \operatorname{KL}\left(\pi \,\|\, \pi_{\mathrm{ref}}\right)
= \beta \log Z - \beta \operatorname{KL}\left(\pi \,\|\, \pi^*\right)
$$

Số hạng đầu không phụ thuộc $\pi$. KL không bao giờ âm và chỉ bằng 0 khi hai phân phối trùng nhau. Vậy vế phải lớn nhất đúng khi $\pi = \pi^*$, và đó là (7).

**Từ (7) tới (8).** Loss (5) chỉ dùng *hiệu* của hai điểm. Thế $r$ ở trên vào thì $\beta \log Z$ có mặt ở cả hai điểm nên bị trừ hết. Đây là chỗ khéo nhất của DPO: $Z$ là tổng trên mọi câu trả lời có thể có, không ai tính nổi, và ta không cần tính nó nữa. Thay $\pi^*$ bằng mô hình $\pi$ đang học, ta được (8).
````

Đọc: "hãy tăng xác suất câu thắng, giảm xác suất câu thua, so với bản gốc". DPO đơn giản nên thường là lựa chọn đầu tiên. Học tăng cường (reinforcement learning) vẫn mạnh ở những việc máy tự chấm được, như toán có đáp số hoặc code có bộ test. Các mô hình "biết suy nghĩ từng bước rồi mới trả lời" được luyện kiểu đó.

### Chọn token để viết ra

Mô hình chỉ cho điểm số. Chọn token nào là việc của bạn. **Temperature** $\tau$ (đọc "tau") chỉnh độ liều:

$$
p_i = \frac{\exp(y_i / \tau)}{\sum_{j=1}^{V} \exp(y_j / \tau)}
\tag{9}
$$

- $\mathbf{y}$: $(V)$, điểm của mọi token. $\mathbf{p}$: $(V)$, xác suất.

$\tau$ nhỏ thì luôn chọn từ chắc ăn nhất. $\tau$ lớn thì chịu thử từ lạ. **Top-k** chỉ giữ $k$ token điểm cao nhất. **Top-p** giữ vài token đầu bảng, vừa đủ để tổng xác suất đạt $p$, nên số token được giữ tự co giãn: ít khi mô hình chắc chắn, nhiều khi nó phân vân.

## Trực quan hóa và video

![Trái: ba giai đoạn tạo ra một trợ lý, pre-training trên hàng nghìn tỉ token, SFT trên các hội thoại mẫu, căn chỉnh trên các cặp so sánh. Phải: xác suất của tám token ứng viên ở temperature 0,5, 1 và 2, temperature thấp dồn vào token đầu, temperature cao trải đều hơn.](/images/ba-giai-doan-va-temperature.svg)

**Tự thử:**

1. Ở hình phải, với mỗi temperature hãy ước lượng cần bao nhiêu token để tổng xác suất đạt 0,9. Đó là số token mà top-p = 0,9 giữ lại.
2. Mở [mô phỏng Self-attention](/playground?id=self-attention) và kéo **Temperature**. Phép toán giống hệt (9), chỉ khác là ở đó nó chia điểm attention.
3. Đọc số hóa đơn từ email thì nên để temperature bao nhiêu? Đặt tên cho quán cà phê thì sao?

````solution title="Đáp án phần Tự thử"
**Câu 1.** Cộng dồn chiều cao các cột từ trái sang. Với $\tau = 0{,}5$: $0{,}77 + 0{,}16$ đã quá 0,9, nên giữ 2 token. Với $\tau = 1$ phải giữ 4 token, với $\tau = 2$ phải giữ 6 token. Cùng một ngưỡng 0,9 mà số token tự co giãn.

**Câu 2.** Kéo temperature xuống thì mỗi từ chỉ còn nhìn vào một hai từ khác. Kéo lên thì nó nhìn đều mọi từ, và cũng chẳng chú ý riêng tới từ nào.

**Câu 3.** Số hóa đơn chỉ có một đáp án đúng, nên để 0 hoặc gần 0: ta muốn chạy lại vẫn ra kết quả như cũ. Đặt tên quán thì cần bất ngờ, hãy thử quanh 1, xin hai mươi cái tên một lúc rồi tự chọn.
````

```video
{
  "title": "AI Talk Việt | Ep29 - Fine-Tuning LLM 1: Khái Niệm, Phương Pháp & Quy Trình Chuẩn",
  "source": "AI Talk Việt",
  "youtubeId": "duYB73JvOdE",
  "searchQuery": "AI Talk Việt AI Talk Việt Ep29 - Fine-Tuning LLM 1: Khái Niệm, Phương Pháp & Quy Trình Chuẩn",
  "length": "12:09",
  "lang": "vi",
  "note": "Fine-tuning là gì, có những cách nào, quy trình ra sao."
}
```

```video
{
  "title": "Finetune Large Language Model để trả lời ngon hơn, nuột hơn cùng Unsloth - Mì AI",
  "source": "Mì AI",
  "youtubeId": "b8XJrNACyUA",
  "searchQuery": "Mì AI Finetune Large Language Model để trả lời ngon hơn, nuột hơn cùng Unsloth - Mì AI",
  "length": "40:05",
  "lang": "vi",
  "note": "Tự tay tinh chỉnh một LLM bằng LoRA với thư viện Unsloth."
}
```

```video
{
  "title": "Deep Dive into LLMs like ChatGPT",
  "source": "Andrej Karpathy",
  "youtubeId": "7xTGNNLPyMI",
  "searchQuery": "Andrej Karpathy Deep Dive into LLMs like ChatGPT",
  "length": "3:31:24",
  "lang": "en",
  "note": "Toàn cảnh cách tạo ra ChatGPT, dành cho người mới. Dài nhưng rất đáng xem."
}
```

```video
{
  "title": "Let's build the GPT Tokenizer",
  "source": "Andrej Karpathy",
  "youtubeId": "zduSFxRajkE",
  "searchQuery": "Andrej Karpathy Let's build the GPT Tokenizer",
  "length": "2:13:35",
  "lang": "en",
  "note": "Viết bộ tách token từ đầu."
}
```

```video
{
  "title": "Stanford CS229 I Machine Learning I Building Large Language Models (LLMs)",
  "source": "Stanford Online",
  "searchQuery": "Stanford Online Stanford CS229 I Machine Learning I Building Large Language Models (LLMs)",
  "length": "1:44:31",
  "lang": "en",
  "note": "Bài giảng Stanford về cách xây một LLM."
}
```

## Code thực hành

### Tự viết bộ tách token

Dòng `re.findall(r"\s?\S+|\s", text)` nghĩa là: tìm mọi đoạn gồm "có thể có một dấu cách, theo sau là các ký tự không phải khoảng trắng". Nhờ vậy dấu cách dính vào từ đứng sau nó.

```python title="Huấn luyện và dùng một tokenizer BPE"
import re
from collections import Counter

Pair = tuple[int, int]


def merge(ids: list[int], pair: Pair, new: int) -> list[int]:
    """Thay mọi cặp `pair` đứng cạnh nhau bằng token `new`."""
    out, i = [], 0
    while i < len(ids):
        if i + 1 < len(ids) and (ids[i], ids[i + 1]) == pair:
            out.append(new)
            i += 2
        else:
            out.append(ids[i])
            i += 1
    return out


def split(text: str) -> list[list[int]]:
    """Tách thành từ, dấu cách dính vào từ sau. Không gộp qua ranh giới."""
    return [list(word.encode("utf-8"))  # 256 token đầu là các byte
            for word in re.findall(r"\s?\S+|\s", text)]


def train(text: str, n_merges: int) -> dict[Pair, int]:
    words = split(text)
    merges: dict[Pair, int] = {}
    for new in range(256, 256 + n_merges):
        pairs = Counter(pair for w in words for pair in zip(w, w[1:]))
        pair, times = pairs.most_common(1)[0]
        if times < 2:  # không còn gì lặp lại để gộp
            break
        words = [merge(w, pair, new) for w in words]
        merges[pair] = new
    return merges


def encode(text: str, merges: dict[Pair, int]) -> list[int]:
    words = split(text)
    for pair, new in merges.items():  # gộp đúng thứ tự đã học
        words = [merge(w, pair, new) for w in words]
    return [i for w in words for i in w]


def vocabulary(merges: dict[Pair, int]) -> dict[int, bytes]:
    vocab = {i: bytes([i]) for i in range(256)}
    for (a, b), new in merges.items():
        vocab[new] = vocab[a] + vocab[b]
    return vocab


corpus = ("học máy là học từ dữ liệu. máy học từ dữ liệu, người học từ "
          "sách. dữ liệu tốt thì mô hình tốt. mô hình học máy cần dữ liệu "
          "và cần người hiểu dữ liệu. ")
merges = train(corpus, 40)
vocab = vocabulary(merges)
for text in (" dữ liệu", "dữ liệu", " học máy", " machine"):
    ids = encode(text, merges)
    pieces = [vocab[i].decode("utf-8", errors="replace") for i in ids]
    print(f"{text!r:10s} {len(text)} ký tự, {len(text.encode()):2d} byte, "
          f"{len(ids)} token: {pieces}")
text = "một câu hoàn toàn mới, có cả emoji \N{ROCKET}"
back = b"".join(vocab[i] for i in encode(text, merges)).decode("utf-8")
print("giải mã đúng bản gốc:", back == text)
```

```output
' dữ liệu' 8 ký tự, 12 byte, 2 token: [' dữ', ' liệu']
'dữ liệu'  7 ký tự, 11 byte, 4 token: ['d', '�', '�', ' liệu']
' học máy' 8 ký tự, 11 byte, 2 token: [' học', ' máy']
' machine' 8 ký tự,  8 byte, 7 token: [' m', 'a', 'c', 'h', 'i', 'n', 'e']
giải mã đúng bản gốc: True
```

"Dữ liệu" gặp nhiều nên chỉ còn hai token. "Machine" chưa gặp bao giờ nên gần như bị xé thành từng byte. Để ý hai dòng đầu: cùng một chữ mà có hay không có dấu cách phía trước lại ra token khác nhau. Thử thay `corpus` bằng một đoạn văn của bạn xem cặp nào được dán trước.

### Cùng một ý, ba bộ tách token thật

```python no-run title="Tiếng Việt tốn thêm bao nhiêu token?"
from pyvi import ViTokenizer
from transformers import AutoTokenizer

VIET = ("Cửa hàng mở cửa từ tám giờ sáng tới chín giờ tối. Bạn có thể đổi "
        "hàng trong bảy ngày nếu còn hóa đơn và sản phẩm chưa sử dụng.")
ANH = ("The shop is open from eight in the morning to nine in the evening. "
       "You can exchange items within seven days if you still have the "
       "receipt and the product is unused.")
MO_HINH = {
    "Qwen3 (2025)": "Qwen/Qwen3-0.6B",
    "mBERT, 100 thứ tiếng":
        "nlptown/bert-base-multilingual-uncased-sentiment",
    "PhoBERT, chỉ tiếng Việt": "vinai/phobert-base",
}

so_tieng, so_tu = len(VIET.split()), len(ANH.split())
print(f"câu Việt {so_tieng} tiếng, câu Anh {so_tu} từ, cùng một ý")
for ten, duong_dan in MO_HINH.items():
    tok = AutoTokenizer.from_pretrained(duong_dan)
    v, a = (len(tok.encode(c, add_special_tokens=False))
            for c in (VIET, ANH))
    print(f"{ten:<24} Việt {v:3d} token, Anh {a:3d} token, "
          f"{v / so_tieng:.2f} token mỗi tiếng Việt")
# PhoBERT muốn chữ đã tách từ: "cửa hàng" viết thành "cửa_hàng"
dung_cach = len(tok.encode(ViTokenizer.tokenize(VIET),
                           add_special_tokens=False))
print(f"PhoBERT, có tách từ trước: {dung_cach} token")
tok = AutoTokenizer.from_pretrained(MO_HINH["Qwen3 (2025)"])
manh = [tok.decode([i]) for i in tok.encode("nghiên cứu học máy")]
print("Qwen3 cắt:", manh)
```

```output
câu Việt 30 tiếng, câu Anh 32 từ, cùng một ý
Qwen3 (2025)             Việt  36 token, Anh  34 token, 1.20 token mỗi tiếng Việt
mBERT, 100 thứ tiếng     Việt  32 token, Anh  36 token, 1.07 token mỗi tiếng Việt
PhoBERT, chỉ tiếng Việt  Việt  34 token, Anh  52 token, 1.13 token mỗi tiếng Việt
PhoBERT, có tách từ trước: 29 token
Qwen3 cắt: ['n', 'ghi', 'ên', ' cứu', ' học', ' máy']
```

Với các mô hình mới, tiếng Việt không còn đắt như xưa: 36 token so với 34 của câu tiếng Anh cùng nghĩa. Nhưng nhìn cách Qwen3 cắt chữ *nghiên* thành *n*, *ghi*, *ên* thì hiểu vì sao mô hình hay lúng túng khi bị hỏi "từ này có mấy chữ cái": nó chưa bao giờ nhìn thấy từng chữ cái. PhoBERT thì ngược lại, tiếng Việt gọn mà tiếng Anh vụn ra 52 mảnh, và chỉ gọn nhất khi câu đã được tách từ đúng cách.

### Tìm bài chép lại bằng 112 con số

```python title="MinHash từ đầu"
import re
import zlib

import numpy as np

P = (1 << 31) - 1                       # số nguyên tố 2.147.483.647


def cum(van: str, k: int = 3) -> set[int]:
    """Mọi cụm k tiếng liền nhau, mỗi cụm đổi thành một con số."""
    tu = re.findall(r"\w+", van.lower())
    return {zlib.crc32(" ".join(tu[i:i + k]).encode()) % P
            for i in range(len(tu) - k + 1)}


def jaccard(a: set[int], b: set[int]) -> float:
    return len(a & b) / len(a | b)


rng = np.random.default_rng(0)
M = 112                                 # chữ ký dài 112 số
a, b = rng.integers(1, P, M), rng.integers(0, P, M)


def chu_ky(c: set[int]) -> np.ndarray:
    """Mỗi cách xáo giữ lại con số nhỏ nhất. Trả về (M,)."""
    x = np.array(sorted(c), dtype=np.int64)
    return ((a[:, None] * x + b[:, None]) % P).min(axis=1)


GOC = ("Phở bò Nam Định nổi tiếng nhờ nước dùng ninh từ xương ống suốt "
       "mười hai tiếng, thêm gừng nướng, hành nướng và hoa hồi. Bánh phở "
       "cắt tay, sợi nhỏ, chần qua nước sôi trước khi chan.")
VAN = {
    "chép y nguyên, đổi vài chữ": GOC.replace("suốt", "trong").replace(
        "Bánh phở", "Sợi phở"),
    "chép nửa đầu": GOC.split(". ")[0] + ". Quán mở cửa từ sáu giờ sáng, "
                    "nghỉ thứ Hai, có chỗ để xe trước cửa.",
    "bài khác": "Bún chả Hà Nội dùng thịt nướng than hoa, ăn kèm nước mắm "
                "pha loãng, đu đủ xanh và rau sống.",
}
goc = cum(GOC)
print(f"{'':<28}{'Jaccard thật':>13}{'112 con số':>12}")
for ten, van in VAN.items():
    c = cum(van)
    doan = (chu_ky(goc) == chu_ky(c)).mean()
    print(f"{ten:<28}{jaccard(goc, c):13.2f}{doan:12.2f}")

print("\nBị nghi khi trùng trọn ít nhất 1 trong 14 nhóm, mỗi nhóm 8 số:")
for J in (0.3, 0.5, 0.75, 0.9):
    print(f"  giống {J:.0%}: bị nghi {1 - (1 - J**8) ** 14:.1%}")
```

```output
                             Jaccard thật  112 con số
chép y nguyên, đổi vài chữ           0.71        0.67
chép nửa đầu                         0.44        0.45
bài khác                             0.00        0.00

Bị nghi khi trùng trọn ít nhất 1 trong 14 nhóm, mỗi nhóm 8 số:
  giống 30%: bị nghi 0.1%
  giống 50%: bị nghi 5.3%
  giống 75%: bị nghi 77.2%
  giống 90%: bị nghi 100.0%
```

Ước lượng bằng 112 con số lệch chút ít so với thật. Sai số chuẩn của nó là $\sqrt{J(1 - J) / 112}$, chưa tới 0,05. Phần dưới là lý do phải chia nhóm: hai trang giống nhau một nửa hầu như không bị nghi oan, còn hai trang giống nhau 90% thì gần như không thoát. FineWeb dùng đúng cấu hình 14 nhóm 8 số này.

### Đo độ phân vân

```python title="Ba mô hình ký tự, từ đoán đều tới bigram"
import numpy as np

lines = ["trời mưa thì đường trơn", "trời nắng thì đường khô",
         "đường trơn thì đi chậm", "đường khô thì đi nhanh",
         "trời mưa thì đi chậm", "mưa to thì đường ngập"]
train = " ".join(lines[:5]) + " "
held_out = lines[5]  # câu không dùng để đếm
chars = sorted(set(" ".join(lines)))
index = {c: i for i, c in enumerate(chars)}
V = len(chars)


def ids(text: str) -> np.ndarray:
    return np.array([index[c] for c in text])


t = ids(train)
uni = np.bincount(t, minlength=V) + 0.1  # cộng 0.1 để không có số 0
uni = uni / uni.sum()  # shape: (V,)
bi = np.full((V, V), 0.1)
np.add.at(bi, (t[:-1], t[1:]), 1)  # đếm ký tự nào theo sau ký tự nào
bi = bi / bi.sum(axis=1, keepdims=True)  # mỗi hàng là một phân phối


def perplexity(p: np.ndarray) -> float:
    """p: xác suất mô hình gán cho từng ký tự đúng. Công thức (1)."""
    return float(np.exp(-np.log(p).mean()))


for name, text in (("train", train), ("câu mới", held_out)):
    x = ids(text)
    now, following = x[:-1], x[1:]
    print(f"{name:8s} đoán đều {perplexity(np.full(len(now), 1 / V)):5.1f}"
          f" | unigram {perplexity(uni[following]):5.1f}"
          f" | bigram {perplexity(bi[now, following]):5.1f}")
```

```output
train    đoán đều  21.0 | unigram  14.1 | bigram   2.9
câu mới  đoán đều  21.0 | unigram  21.1 | bigram   4.8
```

Đoán đều cho đúng $V$. Chỉ cần biết thêm *một* ký tự đứng trước, perplexity đã giảm mạnh. Ở câu mới, cả hai mô hình đếm đều kém hơn trên tập train: lại là chuyện [học vẹt](/lesson/overfitting-va-danh-gia-mo-hinh), chỉ khác tên thước đo.

### Temperature, top-k và top-p

Top-p còn có tên khác là **nucleus sampling**, gặp trong tài liệu thì biết là một.

```python title="Từ logit tới token"
import numpy as np


def sample_probs(logits: np.ndarray, temperature: float = 1.0,
                 top_k: int | None = None, top_p: float = 1.0
                 ) -> np.ndarray:
    """logits: (V,). Trả về phân phối dùng để lấy mẫu, (V,)."""
    if temperature == 0:  # không chia cho 0, luôn chọn token cao nhất
        return np.eye(len(logits))[logits.argmax()]
    s = logits / temperature
    p = np.exp(s - s.max())
    p /= p.sum()
    order = np.argsort(-p)  # từ xác suất cao tới thấp
    keep = np.ones(len(p), dtype=bool)
    if top_k is not None:
        keep[order[top_k:]] = False
    # Giữ token khi tổng của các token đứng TRƯỚC nó chưa đạt top_p
    before = np.cumsum(p[order]) - p[order]
    keep[order[before >= top_p]] = False
    p = np.where(keep, p, 0.0)
    return p / p.sum()  # chuẩn hóa lại


words = ["mai", "kia", "thứ", "chủ", "lễ", "nghỉ", "xanh", "ăn"]
sure = np.array([6.0, 3.0, 2.5, 2.0, 1.0, 0.5, -2.0, -3.0])
unsure = np.array([2.0, 1.9, 1.8, 1.6, 1.5, 1.2, -2.0, -3.0])
print(" " * 21, *(f"{w:>5s}" for w in words))
for name, logits in (("chắc chắn", sure), ("phân vân", unsure)):
    for label, options in (("t=1", {}), ("t=0", {"temperature": 0.0}),
                           ("t=0.5", {"temperature": 0.5}),
                           ("t=2", {"temperature": 2.0}),
                           ("k=3", {"top_k": 3}),
                           ("p=0.9", {"top_p": 0.9})):
        p = sample_probs(logits, **options)
        print(f"{name:10s} {label:6s} {np.sum(p > 0)} |",
              *(f"{v:5.2f}" for v in p))
```

```output
                        mai   kia   thứ   chủ    lễ  nghỉ  xanh    ăn
chắc chắn  t=1    8 |  0.90  0.04  0.03  0.02  0.01  0.00  0.00  0.00
chắc chắn  t=0    1 |  1.00  0.00  0.00  0.00  0.00  0.00  0.00  0.00
chắc chắn  t=0.5  8 |  1.00  0.00  0.00  0.00  0.00  0.00  0.00  0.00
chắc chắn  t=2    8 |  0.59  0.13  0.10  0.08  0.05  0.04  0.01  0.01
chắc chắn  k=3    3 |  0.93  0.05  0.03  0.00  0.00  0.00  0.00  0.00
chắc chắn  p=0.9  1 |  1.00  0.00  0.00  0.00  0.00  0.00  0.00  0.00
phân vân   t=1    8 |  0.22  0.20  0.18  0.15  0.14  0.10  0.00  0.00
phân vân   t=0    1 |  1.00  0.00  0.00  0.00  0.00  0.00  0.00  0.00
phân vân   t=0.5  8 |  0.29  0.23  0.19  0.13  0.10  0.06  0.00  0.00
phân vân   t=2    8 |  0.19  0.18  0.17  0.15  0.15  0.13  0.03  0.02
phân vân   k=3    3 |  0.37  0.33  0.30  0.00  0.00  0.00  0.00  0.00
phân vân   p=0.9  6 |  0.22  0.20  0.18  0.15  0.14  0.10  0.00  0.00
```

Cột số trước dấu gạch là số token còn lại. Cùng `top_p=0.9`, mô hình chỉ giữ một token khi chắc chắn, nhưng giữ sáu khi phân vân. Top-k thì lúc nào cũng giữ đúng ba, kể cả khi hai trong số đó gần như vô lý.

### LoRA: phép toán và bộ nhớ

```python title="Công thức (4) và chi phí với mô hình 8 tỉ tham số"
import numpy as np

rng = np.random.default_rng(0)
d_out, d_in, r, alpha = 64, 48, 4, 8.0
W = rng.normal(size=(d_out, d_in))  # đóng băng
A = rng.normal(size=(r, d_in)) / np.sqrt(r)
B = np.zeros((d_out, r))  # bằng 0 nên chưa đổi gì
x = rng.normal(size=(5, d_in))


def lora(x: np.ndarray, B: np.ndarray) -> np.ndarray:
    """Nhân qua r chiều, không bao giờ tạo ma trận (d_out, d_in)."""
    return x @ W.T + alpha / r * (x @ A.T) @ B.T


print("lúc đầu giống bản gốc:", np.allclose(lora(x, B), x @ W.T))
B = rng.normal(size=B.shape)  # giả sử đã học xong
merged = W + alpha / r * B @ A
print("gộp vào W cho cùng kết quả:", np.allclose(lora(x, B), x @ merged.T))
print("hạng của phần bù:", np.linalg.matrix_rank(merged - W))

# Llama 3 8B: 32 lớp, W_Q (4096, 4096), W_V (1024, 4096)
N, layers, r = 8e9, 32, 16
trainable = layers * (r * (4096 + 4096) + r * (4096 + 1024))
print(f"tham số LoRA: {trainable:,} ({trainable / N:.3%})")
adam = 4 + 4 + 8  # byte: trọng số, gradient, hai moment ở float32
for name, frozen, learned in (("full fine-tuning", 0, N),
                              ("LoRA, gốc FP16", 2 * N, trainable),
                              ("QLoRA, gốc 4 bit", 0.5 * N, trainable)):
    print(f"{name:17s} {(frozen + adam * learned) / 1e9:6.1f} GB")
```

```output
lúc đầu giống bản gốc: True
gộp vào W cho cùng kết quả: True
hạng của phần bù: 4
tham số LoRA: 6,815,744 (0.085%)
full fine-tuning   128.0 GB
LoRA, gốc FP16      16.1 GB
QLoRA, gốc 4 bit     4.1 GB
```

Các con số trên chưa tính các kết quả trung gian lúc huấn luyện. Dù vậy thứ bậc rất rõ: QLoRA đưa việc tinh chỉnh mô hình 8 tỉ tham số về một GPU phổ thông.

### LoRA bằng PyTorch

Ta mô phỏng việc tinh chỉnh trên một bài toán nhỏ. Mô hình gốc học đọc chữ số viết tay. Sau đó nó phải quen với ảnh bị **đổi hàng thành cột**, mà chỉ có 300 mẫu. Trong code, `nn.Parameter` là một tensor được ghi danh là "cái này cần học", nên `model.parameters()` tự tìm thấy nó:

```python no-run title="So sánh ba cách fine-tune"
import copy

import torch
import torch.nn.functional as F
from sklearn.datasets import load_digits
from torch import nn


class LoRALinear(nn.Module):
    def __init__(self, base: nn.Linear, r: int, alpha: float) -> None:
        super().__init__()
        self.base, self.scale = base, alpha / r
        self.A = nn.Parameter(torch.randn(r, base.in_features) / r**0.5)
        self.B = nn.Parameter(torch.zeros(base.out_features, r))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.base(x) + self.scale * (x @ self.A.T) @ self.B.T


def fit(model: nn.Module, x: torch.Tensor, y: torch.Tensor, steps: int,
        lr: float) -> None:
    learned = [p for p in model.parameters() if p.requires_grad]
    optimizer = torch.optim.Adam(learned, lr=lr)
    for _ in range(steps):
        batch = torch.randint(0, len(x), (64,))
        loss = F.cross_entropy(model(x[batch]), y[batch])
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()


def accuracy(model: nn.Module, x: torch.Tensor, y: torch.Tensor) -> float:
    with torch.no_grad():
        return (model(x).argmax(1) == y).float().mean().item()


digits = load_digits()
torch.manual_seed(0)
order = torch.randperm(len(digits.data))
x = torch.tensor(digits.data / 16, dtype=torch.float32)[order]
y = torch.tensor(digits.target)[order]
turned = x.view(-1, 8, 8).transpose(1, 2).reshape(-1, 64)  # tác vụ mới
base = nn.Sequential(nn.Linear(64, 256), nn.ReLU(), nn.Linear(256, 256),
                     nn.ReLU(), nn.Linear(256, 10))
fit(base, x[:1000], y[:1000], 800, 1e-3)  # "pre-training"
new, test = slice(1000, 1300), slice(1300, None)
print("cách học     tham số  tác vụ mới  tác vụ cũ")
before = [accuracy(base, data[test], y[test]) for data in (turned, x)]
print(f"chưa học           0      {before[0]:.2f}       {before[1]:.2f}")
for mode in ("lớp cuối", "LoRA", "toàn bộ"):
    torch.manual_seed(1)
    model = copy.deepcopy(base)
    if mode != "toàn bộ":
        model.requires_grad_(False)  # đóng băng mô hình gốc
    if mode == "lớp cuối":
        model[4].requires_grad_(True)
    if mode == "LoRA":
        for k in (0, 2, 4):
            model[k] = LoRALinear(model[k], r=4, alpha=8)
    fit(model, turned[new], y[new], 400,
        1e-3 if mode == "toàn bộ" else 3e-3)
    size = sum(p.numel() for p in model.parameters() if p.requires_grad)
    print(f"{mode:10s} {size:9d}      "
          f"{accuracy(model, turned[test], y[test]):.2f}"
          f"       {accuracy(model, x[test], y[test]):.2f}")
```

```output
cách học     tham số  tác vụ mới  tác vụ cũ
chưa học           0      0.12       0.97
lớp cuối        2570      0.85       0.33
LoRA            4392      0.91       0.29
toàn bộ        85002      0.93       0.39
```

LoRA chỉ học khoảng 5% số tham số mà gần bằng học lại toàn bộ, và hơn hẳn việc chỉ học lớp cuối. Nhìn cột cuối: cách nào cũng làm hỏng việc cũ, gọi là **catastrophic forgetting** (học trò mới, quên trò cũ). Lợi thế của LoRA là gỡ phần thêm ra thì mô hình gốc còn nguyên, và một mô hình gốc phục vụ được nhiều khách, mỗi khách một phần thêm riêng.

### DPO tìm đúng đáp án của RLHF

Một câu hỏi có bốn cách trả lời. Người chấm có điểm trong đầu là $r$ và chọn $a$ thay vì $b$ với xác suất $\sigma(r_a - r_b)$. DPO chỉ thấy ai thắng ai, không thấy $r$. Theo lý thuyết, nó phải đi tới đúng (7):

```python title="Công thức (7) và (8) gặp nhau"
import numpy as np


def sigmoid(z: np.ndarray) -> np.ndarray:
    return 1 / (1 + np.exp(-z))


def softmax(z: np.ndarray) -> np.ndarray:
    e = np.exp(z - z.max())
    return e / e.sum()


answers = ["đúng, gọn", "đúng, lan man", "sai mà tự tin", "từ chối"]
r = np.array([2.0, 1.0, -1.5, 0.0])  # điểm ẩn của người chấm
ref = np.array([0.2, 0.3, 0.4, 0.1])  # mô hình sau SFT
prefer = sigmoid(r[:, None] - r[None, :])  # P(hàng thắng cột), (4, 4)


def dpo(beta: float, steps: int = 20_000, lr: float = 0.5) -> np.ndarray:
    theta = np.log(ref)  # logit của mô hình, xuất phát từ bản SFT
    for _ in range(steps):
        u = beta * (theta - np.log(ref))  # hằng số chuẩn hóa triệt tiêu
        gap = sigmoid(u[:, None] - u[None, :]) - prefer  # (4, 4)
        # Đạo hàm của (8): theo u là gap, rồi nhân beta để ra theo theta
        grad = beta * gap.mean(axis=1)  # shape: (4,)
        theta = theta - lr / beta**2 * grad  # bước ngắn lại khi beta lớn
    return softmax(theta)


print(" " * 15, *(f"{a:>14s}" for a in answers), "     KL")
print(f"{'ban đầu':15s}", *(f"{p:14.2f}" for p in ref), "   0.00")
for beta in (5.0, 1.0, 0.3):
    learned = dpo(beta)
    theory = ref * np.exp(r / beta)  # công thức (7)
    theory /= theory.sum()
    kl = float((learned * np.log(learned / ref)).sum())
    same = np.allclose(learned, theory, atol=1e-3)
    print(f"beta = {beta:3.1f}     ", *(f"{p:14.2f}" for p in learned),
          f"{kl:7.2f}", "khớp (7)" if same else "lệch (7)")
```

```output
                     đúng, gọn  đúng, lan man  sai mà tự tin        từ chối      KL
ban đầu                   0.20           0.30           0.40           0.10    0.00
beta = 5.0                0.28           0.35           0.28           0.09    0.04 khớp (7)
beta = 1.0                0.60           0.33           0.04           0.04    0.56 khớp (7)
beta = 0.3                0.95           0.05           0.00           0.00    1.38 khớp (7)
```

$\beta$ lớn (dây căng) thì mô hình gần như đứng yên. $\beta$ nhỏ (dây chùng) thì nó dồn hết vào câu điểm cao nhất và mất đa dạng. Và nhớ rằng mô hình học đúng **điều người chấm thích**. Nếu người chấm có thói quen chọn câu dài, mô hình sẽ học viết dài.

## Bẫy thường gặp trong production

### Sai chat template

Mỗi mô hình được dạy với một khuôn hội thoại riêng: token mở lượt, tên vai, token hết lượt. Tự ghép kiểu `"User: ...\nAssistant:"` vẫn ra câu trả lời nên rất khó phát hiện, chỉ là chất lượng kém hẳn. Hãy dùng `tokenizer.apply_chat_template` của chính mô hình đó, và kiểm tra token mở đầu không bị thêm hai lần.

### Mô hình không chịu dừng

Tinh chỉnh xong, mô hình trả lời đúng, rồi tự viết luôn câu hỏi tiếp theo của khách và tự trả lời. Lý do thường gặp: token "hết lượt" bị cắt khi rút ngắn mẫu, hoặc không được tính vào loss, nên mô hình chưa từng được dạy cách dừng.

### Hai chuỗi giống hệt nhau mà khác token

Chữ tiếng Việt có hai cách lưu trong máy (NFC và NFD) trông y hệt nhau, đã nói ở [bài pandas](/lesson/du-lieu-voi-pandas). LLM gần như chỉ thấy dạng NFC lúc học, nên văn bản NFD vừa tốn token hơn vừa bị hiểu kém hơn. Chuẩn hóa NFC ngay ở cửa vào, cả lúc huấn luyện lẫn lúc phục vụ.

### Tinh chỉnh để nhồi kiến thức

Một nhóm tinh chỉnh mô hình trên 500 trang quy định công ty, rồi mong nó trả lời đúng quy định. Kết quả thường là nó nói **đúng giọng** của tài liệu nhưng bịa chi tiết. Tinh chỉnh giỏi dạy *cách cư xử*: định dạng, giọng văn, cách phân loại. Kiến thức hay thay đổi, hoặc cần trích nguồn, thì đưa thẳng tài liệu cho mô hình đọc lúc trả lời bằng [RAG](/lesson/rag-va-ai-agent). Thứ tự nên thử: viết câu lệnh tốt, rồi RAG, rồi mới tinh chỉnh.

### Đề thi đã lộ

Các bộ đề công khai nằm đầy trên mạng, nên có thể mô hình đã đọc rồi. Điểm cao trên bảng xếp hạng mà kém trên dữ liệu của bạn là chuyện bình thường. Hãy tự làm một bộ đề riêng từ tình huống thật của sản phẩm, và đừng đăng nó lên mạng.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "so-perplexity",
    "prompt": "Mô hình A có perplexity 12 với từ điển 32.000 token. Mô hình B có perplexity 20 với từ điển 200.000 token. Cả hai đo trên cùng một văn bản. Kết luận nào đúng?",
    "options": [
      { "text": "A tốt hơn, vì đo trên cùng văn bản thì perplexity thấp hơn là tốt hơn", "explanation": "Perplexity tính trên mỗi token. Token của B dài hơn, nên mỗi lần đoán khó hơn, nhưng B phải đoán ít lần hơn." },
      { "text": "Chưa so được, phải quy về cùng đơn vị, ví dụ loss trên mỗi byte", "explanation": "Đúng. Lấy tổng âm log xác suất của cả văn bản rồi chia cho số byte thì hai mô hình có chung mẫu số.", "correct": true },
      { "text": "B tốt hơn, vì 20 trên 200.000 là tỉ lệ nhỏ hơn nhiều so với 12 trên 32.000", "explanation": "Khoảng cách tới mức đoán đều cũng phụ thuộc cách tách token, nên không phải thước đo chung." }
    ]
  },
  {
    "id": "khong-dung",
    "prompt": "Sau khi tinh chỉnh, trợ lý trả lời đúng nhưng sau đó tự viết thêm một câu hỏi của khách rồi tự trả lời. Bạn kiểm tra gì trước?",
    "options": [
      { "text": "Token \"hết lượt\" có được tính vào loss không", "explanation": "Đúng. Nếu token đó bị cắt hoặc bị bỏ khỏi loss, mô hình chưa từng được dạy dừng, nên nó cứ viết tiếp hội thoại như hồi pre-training.", "correct": true },
      { "text": "Hạng $r$ của LoRA có quá thấp không", "explanation": "Câu trả lời đã đúng nên năng lực đủ. Hạng thấp không riêng gì làm hỏng việc dừng." },
      { "text": "Temperature có quá cao không", "explanation": "Temperature cao làm câu chữ lung tung. Ở đây mô hình viết mạch lạc, chỉ là không biết lúc nào nên dừng." }
    ]
  },
  {
    "id": "lora-khoi-tao",
    "prompt": "Một đồng nghiệp tự viết LoRA và cho cả $\\mathbf{A}$ lẫn $\\mathbf{B}$ bắt đầu bằng 0 \"cho an toàn\". Điều gì xảy ra?",
    "options": [
      { "text": "Học bình thường, vì mô hình gốc không bị đổi lúc đầu", "explanation": "Đúng là lúc đầu không đổi, nhưng về sau cũng không bao giờ đổi." },
      { "text": "Loss bùng nổ ngay bước đầu, vì tích của hai ma trận không ổn định", "explanation": "Phần thêm bằng 0 nên đầu ra y hệt mô hình gốc, không có gì để bùng nổ." },
      { "text": "Không học được gì, vì gradient của ma trận này tỉ lệ với ma trận kia", "explanation": "Đúng. Cả hai bằng 0 thì cả hai gradient bằng 0 mãi mãi. Chỉ cần một trong hai bằng 0 là đủ để bắt đầu từ mô hình gốc.", "correct": true },
      { "text": "Học chậm khoảng gấp đôi, vì cả hai ma trận cùng phải rời khỏi số 0", "explanation": "Gradient bằng đúng 0 chứ không phải nhỏ đi, nên chạy bao lâu cũng vậy." }
    ]
  },
  {
    "id": "chon-cach",
    "prompt": "Cửa hàng muốn chatbot trả lời giá và tồn kho, thay đổi mỗi giờ, bằng giọng thân thiện của thương hiệu. Cách nào hợp lý nhất?",
    "options": [
      { "text": "Tinh chỉnh lại mô hình mỗi đêm với bảng giá và tồn kho mới nhất", "explanation": "Giá đổi mỗi giờ nên mô hình luôn lỗi thời, và tinh chỉnh không đảm bảo nhớ đúng từng con số." },
      { "text": "Huấn luyện từ đầu một mô hình riêng, chỉ dùng dữ liệu của cửa hàng", "explanation": "Đắt hơn gấp nhiều nghìn lần, và kiến thức vẫn đóng băng ở thời điểm huấn luyện." },
      { "text": "Tăng temperature để câu trả lời linh hoạt hơn", "explanation": "Temperature chỉ đổi độ ngẫu nhiên. Nó không thêm thông tin nào về giá." },
      { "text": "Đưa giá, tồn kho và yêu cầu về giọng văn vào câu lệnh lúc trả lời", "explanation": "Đúng. Dữ liệu hay đổi thì tra lúc trả lời. Giọng văn là cách cư xử, thường viết câu lệnh tốt đã đủ, chưa đủ thì mới tinh chỉnh.", "correct": true }
    ]
  }
]
```

### Bài tập

Viết phần dữ liệu và loss của giai đoạn 2. Cho một hội thoại đã tách thành các lượt, mỗi lượt gồm vai và danh sách token:

1. `build(turns)` nối các token thành `ids` và tạo mặt nạ `mask`, bằng 1 ở token của trợ lý (kể cả token kết thúc `END`), ngược lại bằng 0.
2. `sft_loss(logits, ids, mask)` tính công thức (3), nhớ dịch một vị trí.

- `logits`: $(T \times V)$. `ids`, `mask`: $(T)$. Kết quả: một con số.

Kiểm tra rằng sửa điểm ở vị trí dự đoán token của khách không làm đổi loss.

````solution title="Lời giải"
Logit tại vị trí $t$ dự đoán token $t + 1$, nên ghép `logits[:-1]` với `ids[1:]`. Mặt nạ đi theo **token được dự đoán**, tức cũng lấy `mask[1:]`. Quên dịch mặt nạ là lỗi hay gặp nhất: mô hình sẽ bị chấm điểm ở token đầu của lượt người dùng và bỏ sót token đầu của câu trả lời.

```python title="Loss chỉ tính trên phần trả lời"
import numpy as np

END = 9
Turn = tuple[str, list[int]]


def build(turns: list[Turn]) -> tuple[np.ndarray, np.ndarray]:
    ids, mask = [], []
    for role, tokens in turns:
        tokens = tokens + [END]  # mỗi lượt có token kết thúc
        ids += tokens
        mask += [int(role == "assistant")] * len(tokens)
    return np.array(ids), np.array(mask)


def sft_loss(logits: np.ndarray, ids: np.ndarray,
             mask: np.ndarray) -> float:
    """logits: (T, V), ids và mask: (T,)."""
    s = logits[:-1]  # vị trí cuối không có gì để dự đoán
    target, weight = ids[1:], mask[1:]  # cùng dịch một vị trí
    m = s.max(axis=1, keepdims=True)
    log_p = s - m - np.log(np.exp(s - m).sum(axis=1, keepdims=True))
    picked = log_p[np.arange(len(target)), target]
    return float(-(weight * picked).sum() / weight.sum())


turns = [("user", [1, 2, 3]), ("assistant", [4, 5]),
         ("user", [6]), ("assistant", [7, 8, 2])]
ids, mask = build(turns)
print("ids: ", ids)
print("mask:", mask)

rng = np.random.default_rng(0)
logits = rng.normal(size=(len(ids), 10))
loss = sft_loss(logits, ids, mask)
print(f"loss: {loss:.4f}")

predicts_user = np.flatnonzero(mask[1:] == 0)
changed = logits.copy()
changed[predicts_user] += 50 * rng.normal(size=(len(predicts_user), 10))
print("bỏ qua lượt người dùng:",
      np.isclose(loss, sft_loss(changed, ids, mask)))

changed = logits.copy()
changed[np.flatnonzero(ids == END)[1] - 1, END] += 5  # biết cách dừng hơn
print("token kết thúc được tính:", sft_loss(changed, ids, mask) < loss)
```

```output
ids:  [1 2 3 9 4 5 9 6 9 7 8 2 9]
mask: [0 0 0 0 1 1 1 0 0 1 1 1 1]
loss: 2.7324
bỏ qua lượt người dùng: True
token kết thúc được tính: True
```

Khi gộp nhiều hội thoại, hãy chia tổng loss cho tổng số token được tính của **cả batch**. Lấy trung bình từng hội thoại rồi trung bình tiếp sẽ cho hội thoại ngắn trọng số quá lớn, và cho kết quả khác nhau khi dùng gradient accumulation.
````

Luyện thêm:

- Viết code có máy chấm: [gộp cặp BPE](/practice/bpe-gop-cap), [lấy mẫu token](/practice/lay-mau-token), [LoRA](/practice/lora), [tính VRAM cho LLM](/practice/vram-cho-llm).
- [Bộ đề attention và Transformer](/problems/attention-transformer): vặn temperature, top-p, LoRA tiết kiệm bao nhiêu.

Mô hình giờ đã biết trả lời, nhưng chỉ dựa trên những gì từng đọc. Bài [RAG và AI agent](/lesson/rag-va-ai-agent) cho nó tra tài liệu của bạn và dùng công cụ.
