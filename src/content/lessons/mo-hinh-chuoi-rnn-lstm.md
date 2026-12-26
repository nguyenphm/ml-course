## Trực giác

Một quán ăn muốn máy tự đọc đánh giá của khách. Hai câu sau dùng đúng cùng một tập từ:

- "Đồ ăn **ngon** chứ không **dở**."
- "Đồ ăn **dở** chứ không **ngon**."

Mô hình chỉ biết đếm từ sẽ thấy hai câu giống hệt nhau, nên trả lời giống hệt nhau. Thứ tự đã bị vứt đi ngay từ đầu.

Nối vector của từng từ thành một hàng dài rồi đưa vào MLP cũng không ổn. Câu có khi 5 từ, có khi 500 từ, mà MLP cần đầu vào dài cố định. Rồi cũng như chuyện ảnh ở [bài trước](/lesson/mang-tich-chap-cnn), từ "ngon" ở vị trí 3 và ở vị trí 30 rơi vào hai bộ trọng số chẳng liên quan gì nhau.

Bạn thì đọc câu thế nào? Từ trái sang phải, và sau mỗi từ, bạn cập nhật điều mình đang hiểu trong đầu. **Recurrent neural network** (RNN, mạng hồi quy) làm đúng vậy. Nó giữ một vector gọi là **hidden state** (trạng thái ẩn), như một mẩu giấy nhớ. Đọc thêm một từ thì viết lại mẩu giấy. Lúc nào cũng dùng cùng một cách viết, nên câu dài bao nhiêu cũng đọc được.

Rắc rối nằm ngay ở mẩu giấy: nó có kích thước cố định, và bị viết lại sau *mỗi* từ. Đọc tới từ thứ 200 thì từ đầu tiên còn lại gì? Câu hỏi này dẫn tới **LSTM**, rồi dẫn tới attention và ChatGPT ở Module 4.

```video
{
  "title": "RNN là gì? | Hiểu Nhanh Mạng Nơ-ron Hồi Quy [PODCAST]",
  "source": "Gà AI",
  "youtubeId": "a4G3UaDaMwQ",
  "searchQuery": "Gà AI RNN là gì Hiểu Nhanh Mạng Nơ-ron Hồi Quy [PODCAST]",
  "length": "10:41",
  "lang": "vi",
  "note": "RNN giải thích trong 11 phút, tiếng Việt, kiểu podcast."
}
```

## Nền tảng toán học

### Embedding: mỗi từ một vector

Máy chỉ hiểu số, nên trước hết đánh số mọi từ từ 0 tới $V - 1$. Nhưng con số này chỉ là số thứ tự: từ số 7 không "lớn hơn" từ số 3. Vì vậy ta gán cho mỗi từ một vector học được, gọi là **embedding**. Cất chúng thành một cái bảng, mỗi hàng một từ, cần từ nào thì tra hàng đó:

$$
\mathbf{x}_t = \mathbf{E}^\top \mathbf{o}_t = \mathbf{E}[w_t]
\tag{1}
$$

- $\mathbf{E}$: $(V \times d)$, bảng embedding. $V$ là số từ, $d$ là độ dài mỗi vector.
- $w_t$: số thứ tự của từ ở vị trí $t$. $\mathbf{o}_t$: $(V)$, vector one-hot của từ đó.
- $\mathbf{x}_t$: $(d)$, vector của từ.

Hai vế cho cùng kết quả, nhưng tra bảng thì nhanh hơn nhân ma trận nhiều.

### "Hãy cho tôi biết bạn chơi với ai"

Làm sao để "phở" và "cơm" có vector gần nhau mà không cần ai dạy? Nhìn xem từ nào hay đứng cạnh từ nào. Từ nào cũng đi cùng những "người bạn" giống nhau thì nghĩa thường gần nhau. Đo mức thân nhau của hai từ bằng **PPMI**:

$$
\mathrm{PPMI}(a, b) = \max\left(0,\ \log \frac{P(a, b)}{P(a)\,P(b)}\right)
$$

- $P(a, b)$: tỉ lệ số lần $a$ và $b$ đứng gần nhau. $P(a)$, $P(b)$: tỉ lệ xuất hiện của từng từ. Mỗi cái là một con số.

Nếu hai từ chẳng liên quan thì $P(a, b) = P(a)P(b)$, tỉ số bằng 1 và log bằng 0. Gặp nhau nhiều hơn mức tình cờ thì số này dương. Những lần gặp *ít* hơn mức tình cờ thì bỏ qua, cho bằng 0. Mỗi từ có một hàng PPMI rất dài, nén nó lại bằng [SVD](/lesson/ma-tran-doi-xung-va-svd) là ra vector ngắn.

### Word2vec: học bằng cách đoán hàng xóm

Cách đếm phải giữ một bảng $V \times V$. Với 100.000 từ, bảng đó có 10 tỉ ô. **Word2vec** bỏ cái bảng đi và học thẳng vector bằng một trò đố: đưa ra hai từ, hãy đoán chúng là hàng xóm thật hay bị ghép bừa.

Lấy câu "tôi ăn phở rất ngon". Từ đứng giữa là "phở", một hàng xóm thật là "ăn". Bốc thêm $K$ từ ngẫu nhiên trong từ điển làm hàng xóm giả, chẳng hạn "huế" và "qua". Mỗi từ có hai vector: $\mathbf{v}$ dùng khi nó đứng giữa, $\mathbf{u}$ dùng khi nó làm hàng xóm. Tích vô hướng cho biết hai từ hợp nhau tới đâu, và loss là cross-entropy của câu hỏi "thật hay giả":

$$
\mathcal{L} = -\log \sigma(\mathbf{u}_o^\top \mathbf{v}_c) - \sum_{k=1}^{K} \log \sigma(-\mathbf{u}_{n_k}^\top \mathbf{v}_c)
$$

- $\mathbf{v}_c$: $(d)$, vector của từ đứng giữa. $\mathbf{u}_o$: $(d)$, hàng xóm thật. $\mathbf{u}_{n_k}$: $(d)$, hàng xóm giả thứ $k$.
- $\sigma$: hàm sigmoid. Khi học xong thì lấy $\mathbf{v}$ làm vector của từ.

Kiểu này tên đầy đủ là **skip-gram với negative sampling**. Vì sao cần hàng xóm giả? Nếu chỉ kéo các cặp thật lại gần thì dồn mọi vector vào cùng một hướng là loss đã rất nhỏ mà chẳng học được gì. Phải vừa kéo cặp thật, vừa đẩy cặp giả. Bạn sẽ gặp lại ý này ở [học biểu diễn](/lesson/hoc-bieu-dien).

Hai con đường gặp nhau ở cuối: [Levy và Goldberg](https://proceedings.neurips.cc/paper/2014/hash/b78666971ceae55a8e87efb7cbfd9ad4-Abstract.html) chứng minh rằng khi học đủ lâu và đủ chiều, $\mathbf{u}_o^\top\mathbf{v}_c$ tiến về đúng cái log trong công thức PPMI trừ đi $\log K$. Word2vec đang ngầm nén cái bảng mà nó không hề lưu.

Hai người họ hàng nên biết tên. **GloVe** quay lại với bảng đếm, nhưng khớp tích vô hướng với log số lần gặp nhau. **fastText** coi vector của một từ là tổng vector của các mẩu chữ bên trong nó, nên từ gõ sai như "phởo" hay từ chưa từng gặp vẫn có vector. Điều đó rất hợp với bình luận trên mạng.

Cả ba có chung một điểm yếu: mỗi từ chỉ có **một** vector. "Đá" trong "đá bóng" và "đá" trong "ly nước đá" dùng chung một chỗ. Muốn vector đổi theo câu thì phải đọc cả câu, bắt đầu từ RNN ngay dưới đây và tới [BERT](/lesson/bert-va-hugging-face).

```video
{
  "title": "Word2vec - Mô hình hóa từ bằng mạng học sâu",
  "source": "ProtonX",
  "youtubeId": "akRbuXokLSo",
  "searchQuery": "ProtonX Word2vec - Mô hình hóa từ bằng mạng học sâu",
  "length": "22:24",
  "lang": "vi",
  "note": "Word2vec giảng bằng tiếng Việt: skip-gram, CBOW và cách huấn luyện."
}
```

```video
{
  "title": "Word Embedding and Word2Vec, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "viZrOnJclY0",
  "searchQuery": "StatQuest with Josh Starmer Word Embedding and Word2Vec Clearly Explained",
  "length": "16:12",
  "lang": "en",
  "note": "Từ một mạng neural nhỏ tới word2vec và negative sampling, vẽ từng con số."
}
```

### RNN: mẩu giấy nhớ được viết lại sau mỗi từ

$$
\mathbf{h}_t = \tanh\left(\mathbf{W}_x \mathbf{x}_t + \mathbf{W}_h \mathbf{h}_{t-1} + \mathbf{b}\right),
\qquad
\mathbf{z}_t = \mathbf{W}_y \mathbf{h}_t + \mathbf{c}
\tag{2}
$$

- $\mathbf{x}_t$: $(d)$, từ mới. $\mathbf{h}_{t-1}$: $(m)$, mẩu giấy cũ. $\mathbf{h}_t$: $(m)$, mẩu giấy mới. Bắt đầu với $\mathbf{h}_0 = \mathbf{0}$.
- $\mathbf{W}_x$: $(m \times d)$, $\mathbf{W}_h$: $(m \times m)$, $\mathbf{b}$: $(m)$.
- $\mathbf{z}_t$: $(K)$, điểm số đầu ra. $\mathbf{W}_y$: $(K \times m)$, $\mathbf{c}$: $(K)$.

Đọc: "mẩu giấy mới = trộn từ mới với mẩu giấy cũ, rồi ép về khoảng từ $-1$ tới 1". Muốn phân loại cả câu thì dùng $\mathbf{z}_t$ ở từ cuối. Muốn đoán từ kế tiếp thì dùng ở mọi từ. Cả mẻ câu có shape $(B \times T \times d)$, với $T$ là số từ.

### Vì sao RNN hay quên?

Huấn luyện RNN thì phải lan truyền ngược qua từng từ, về tới đầu câu. Cách làm này tên là **backpropagation through time** (BPTT). Ảnh hưởng của mẩu giấy ở bước $t$ lên mẩu giấy cuối cùng là một tích dài:

$$
\frac{\partial \mathbf{h}_T}{\partial \mathbf{h}_t}
= \prod_{k=T}^{t+1} \operatorname{diag}\left(1 - \mathbf{h}_k^2\right) \mathbf{W}_h
\tag{3}
$$

- Mỗi thừa số và cả tích: $(m \times m)$. $\operatorname{diag}(\cdot)$ là ma trận chéo. $\mathbf{h}_k^2$ là bình phương từng ô.

**Cùng một** ma trận $\mathbf{W}_h$ bị nhân đi nhân lại. Giống trò truyền tin ở [bài huấn luyện mạng sâu](/lesson/huan-luyen-mang-sau), nhưng lần này mọi người trong hàng nói cùng một kiểu. Nếu [giá trị suy biến](/lesson/ma-tran-doi-xung-va-svd) lớn nhất của $\mathbf{W}_h$ nhỏ hơn 1, tín hiệu chắc chắn tắt dần: qua 20 bước với hệ số 0,5 chỉ còn khoảng một phần triệu.

Gradient bùng nổ thì cắt bằng clipping là xong. Gradient tiêu biến thì không chữa kiểu đó được: mô hình đơn giản là không hề biết rằng từ đầu câu có liên quan gì tới lỗi ở cuối câu.

### LSTM: thêm một cuốn sổ

```video
{
  "title": "LSTM là gì? | Hiểu Nhanh LSTM [PODCAST]",
  "source": "Gà AI",
  "youtubeId": "hcKsSOQolWc",
  "searchQuery": "Gà AI LSTM là gì Hiểu Nhanh LSTM [PODCAST]",
  "length": "11:05",
  "lang": "vi",
  "note": "LSTM trong 11 phút, nghe trước rồi đọc công thức sẽ dễ hơn nhiều."
}
```

**Long short-term memory** (LSTM) giữ thêm một cuốn sổ, gọi là **cell state** $\mathbf{c}_t$. Khác mẩu giấy ở chỗ: sổ không bị viết lại toàn bộ, mà chỉ gạch bớt và ghi thêm. Ba **cổng** (gate) có giá trị từ 0 tới 1 điều khiển việc đó. Đặt $\mathbf{u}_t$ là $\mathbf{h}_{t-1}$ và $\mathbf{x}_t$ nối lại:

$$
\begin{aligned}
\mathbf{f}_t &= \sigma(\mathbf{W}_f \mathbf{u}_t + \mathbf{b}_f),
& \mathbf{i}_t &= \sigma(\mathbf{W}_i \mathbf{u}_t + \mathbf{b}_i) \\
\mathbf{o}_t &= \sigma(\mathbf{W}_o \mathbf{u}_t + \mathbf{b}_o),
& \mathbf{g}_t &= \tanh(\mathbf{W}_g \mathbf{u}_t + \mathbf{b}_g) \\
\mathbf{c}_t &= \mathbf{f}_t \odot \mathbf{c}_{t-1} + \mathbf{i}_t \odot \mathbf{g}_t,
& \mathbf{h}_t &= \mathbf{o}_t \odot \tanh(\mathbf{c}_t)
\end{aligned}
\tag{4}
$$

- $\mathbf{u}_t$: $(m + d)$. Bốn ma trận $\mathbf{W}$: $(m \times (m + d))$. Mọi vector còn lại: $(m)$.
- $\mathbf{f}_t$, **cổng quên** (forget gate): giữ lại bao nhiêu phần của sổ cũ. Bằng 1 là giữ hết, bằng 0 là xóa.
- $\mathbf{g}_t$: nội dung định ghi thêm. $\mathbf{i}_t$, **cổng vào** (input gate): ghi vào bao nhiêu phần.
- $\mathbf{o}_t$, **cổng ra** (output gate): mang bao nhiêu phần của sổ ra dùng ngay lúc này.

Trông nhiều chữ, nhưng chỉ dòng cuối là quan trọng: sổ mới = phần giữ lại + phần ghi thêm. Nhờ **dấu cộng** đó, gradient đi thẳng qua cuốn sổ gần như nguyên vẹn khi cổng quên gần 1:

$$
\frac{\partial \mathbf{c}_t}{\partial \mathbf{c}_{t-1}} \approx \operatorname{diag}(\mathbf{f}_t)
\tag{5}
$$

- Ma trận chéo $(m \times m)$. Dấu xấp xỉ vì ta bỏ qua các đường vòng qua $\mathbf{h}_{t-1}$.

Lại là ý tưởng residual connection: mở cho tín hiệu một đường cộng. LSTM nhớ lâu hơn RNN rất nhiều, nhưng $0{,}95^{100} \approx 0{,}006$, nên vẫn có giới hạn. **GRU** là bản gọn hơn, gộp sổ với giấy nhớ và chỉ dùng hai cổng, thường tốt ngang LSTM.

### Dịch máy và cái phễu

Dịch máy nhận một câu và trả về một câu khác, dài ngắn khác nhau. Mô hình **sequence-to-sequence** (seq2seq) dùng hai RNN: **encoder** đọc câu gốc, rồi đưa mẩu giấy cuối cùng cho **decoder** viết câu dịch:

$$
\mathbf{s}_0 = \mathbf{h}_T,
\qquad
\mathbf{s}_j = \operatorname{RNN}(\mathbf{y}_{j-1}, \mathbf{s}_{j-1})
\tag{6}
$$

- $\mathbf{h}_T, \mathbf{s}_j$: $(m)$. $\mathbf{y}_{j-1}$: $(d)$, embedding của từ vừa viết trước đó.

Hãy tưởng tượng bạn phải nghe hết một đoạn văn, tóm tắt vào đúng một mẩu giấy nhỏ, rồi người khác chỉ nhìn mẩu giấy đó mà dịch. Câu 5 từ thì ổn, câu 50 từ thì chịu. Đây là **nút cổ chai**.

**Attention** gỡ nút này: trong lúc dịch, decoder được phép nhìn lại **toàn bộ** câu gốc, cần từ nào nhìn từ đó. Transformer đi thêm một bước nữa: bỏ luôn RNN. Module 4 bắt đầu từ đây.

### Viết câu ra thế nào: tham lam hay giữ nhiều đường?

Decoder cho xác suất của từ kế tiếp, còn chọn từ nào để viết là việc của ta. Cách đơn giản nhất là **tham lam**: bước nào cũng lấy từ có xác suất cao nhất. Nhưng từ hay nhất lúc này có thể dẫn vào ngõ cụt. Giống như đi đường: ngã tư đầu tiên rẽ vào con phố rộng nhất chưa chắc đã tới nơi nhanh nhất.

Thứ ta thật sự muốn là **cả câu** có xác suất cao nhất, tức tích của mọi bước. Thử hết mọi câu thì không xuể: từ điển 30.000 từ, câu 10 từ là $30.000^{10}$ câu. **Beam search** (tìm theo chùm) đi đường giữa: lúc nào cũng giữ $k$ câu dở dang tốt nhất. Mỗi bước, nối thêm mọi từ có thể vào cả $k$ câu, rồi lại chỉ giữ $k$ câu tốt nhất. $k = 1$ chính là tham lam.

Có một chỗ phải chỉnh. Mỗi từ thêm vào nhân thêm một số nhỏ hơn 1, nên câu càng dài điểm càng thấp, và beam search mê những câu cụt. Vì vậy người ta chia bớt cho độ dài:

$$
\operatorname{score}(\mathbf{y}) = \frac{1}{T^{\alpha}} \sum_{t=1}^{T} \log P(y_t \mid y_1, \dots, y_{t-1}, \mathbf{x})
\tag{7}
$$

- $\mathbf{y}$: câu viết ra, dài $T$ từ. $\mathbf{x}$: câu gốc. $\alpha$ từ 0 (không chỉnh) tới 1 (lấy trung bình mỗi từ), hay dùng khoảng $0{,}6$ tới $1$.

Dịch máy và nhận dạng giọng nói hay dùng beam search với $k$ từ 4 tới 10, vì chúng có gần như một đáp án đúng. Trò chuyện và viết văn thì không: câu có xác suất cao nhất thường nhạt và hay lặp, nên các chatbot [bốc thăm](/lesson/llm-va-fine-tuning) thay vì tìm câu tốt nhất.

## Trực quan hóa và video

![Trái: độ lớn ảnh hưởng của trạng thái cách đây k bước, thang log. RNN với trọng số nhỏ tắt rất nhanh, trọng số lớn hơn tắt chậm hơn, còn đường cell state của LSTM với cổng quên 0,98 gần như đi ngang. Phải: sơ đồ sequence-to-sequence, encoder đọc bốn từ rồi dồn tất cả vào một vector duy nhất nối sang decoder.](/images/tri-nho-rnn-va-nut-co-chai.svg)

**Tự thử:**

1. Ở hình trái, đường RNN tắt nhanh nhất còn khoảng bao nhiêu phần ảnh hưởng sau 20 bước? Với cổng quên 0,98, tính $0{,}98^{20}$ rồi so hai con số.
2. "Đóng ngoặc đã mở cách đó 3 ký tự" và "đóng ngoặc đã mở cách đó 200 ký tự": kiểu nào RNN thường học được, kiểu nào cần LSTM?
3. Xem trước Module 4: mở [trang Mô phỏng](/playground?id=self-attention) và chọn một câu mẫu. Trong attention, từ đầu câu và từ cuối câu cách nhau bao nhiêu bước?

````solution title="Đáp án phần Tự thử"
**Câu 1.** Đường RNN dốc nhất chạm khoảng $10^{-4}$, tức là còn một phần mười nghìn. LSTM còn $0{,}98^{20} \approx 0{,}67$, nhiều hơn gần năm nghìn lần.

**Câu 2.** Cách 3 ký tự thì RNN thường học được, vì gradient chỉ phải nhân qua vài bước. Cách 200 ký tự thì cần LSTM, và cổng quên phải rất gần 1: $0{,}98^{200} \approx 0{,}02$, còn $0{,}999^{200} \approx 0{,}82$.

**Câu 3.** Một bước. Từ nào cũng nhìn thẳng được tới mọi từ khác, xa hay gần như nhau, nên không có tích dài nào làm tín hiệu tắt dần. Đổi lại, bản thân attention không biết từ nào đứng trước, nên [Transformer](/lesson/kien-truc-transformer) phải thêm vị trí vào.
````

```video
{
  "title": "Recurrent Neural Networks (RNNs), Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "AsNTP8Kwu80",
  "searchQuery": "StatQuest with Josh Starmer Recurrent Neural Networks (RNNs), Clearly Explained",
  "length": "16:37",
  "lang": "en",
  "note": "RNN tính tay từng bước, dễ thấy vì sao gradient tiêu biến."
}
```

```video
{
  "title": "Long Short-Term Memory (LSTM), Clearly Explained",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "YCzL96nL7j0",
  "searchQuery": "StatQuest with Josh Starmer Long Short-Term Memory (LSTM), Clearly Explained",
  "length": "20:45",
  "lang": "en",
  "note": "LSTM với từng cổng một, có ví dụ số."
}
```

```video
{
  "title": "CS224N: NLP with Deep Learning | Spring 2024 | Lecture 5 - Recurrent Neural Networks",
  "source": "Stanford Online",
  "searchQuery": "Stanford Online CS224N NLP with Deep Learning Spring 2024 Lecture 5 - Recurrent Neural Networks",
  "length": "1:18:52",
  "lang": "en",
  "note": "Bài giảng của Stanford, nối từ mô hình ngôn ngữ tới RNN."
}
```

## Code thực hành

### Tra bảng, và chuyện thứ tự từ

```python title="Tra bảng bằng nhân one-hot, và túi từ mất thứ tự"
import numpy as np

first = "đồ ăn ngon chứ không dở".split()
second = "đồ ăn dở chứ không ngon".split()
vocab = {word: i for i, word in enumerate(sorted(set(first)))}
a = np.array([vocab[word] for word in first])  # shape: (6,)
b = np.array([vocab[word] for word in second])

rng = np.random.default_rng(0)
E = rng.normal(size=(len(vocab), 4))  # shape: (V, d) = (6, 4)
one_hot = np.eye(len(vocab))[a]  # shape: (6, 6)
print("tra bảng bằng nhân one-hot:", np.allclose(E[a], one_hot @ E))
print("trung bình từ giống nhau:  ", np.allclose(E[a].mean(0),
                                                 E[b].mean(0)))

Wx, Wh = rng.normal(size=(5, 4)), rng.normal(0, 0.4, (5, 5))


def read(ids: np.ndarray) -> np.ndarray:
    """Trạng thái cuối của RNN, công thức (2) với b = 0."""
    h = np.zeros(5)
    for x in E[ids]:  # từng từ, từ trái sang phải
        h = np.tanh(Wx @ x + Wh @ h)
    return h


print("trạng thái RNN giống nhau: ", np.allclose(read(a), read(b)))
```

```output
tra bảng bằng nhân one-hot: True
trung bình từ giống nhau:   True
trạng thái RNN giống nhau:  False
```

Cộng trung bình các từ thì hai câu trái nghĩa cho ra cùng một vector. RNN đọc theo thứ tự nên phân biệt được.

### Học nghĩa của từ mà không cần nhãn

Ta đếm xem từ nào hay đứng cạnh từ nào trong 9.000 câu mô phỏng, tính PPMI, rồi nén bằng SVD:

```python title="Vector từ bằng đồng xuất hiện và SVD"
import numpy as np

food, drink = ["phở", "cơm", "bánh_mì"], ["trà", "cà_phê", "sữa"]
city = ["huế", "đà_nẵng", "hà_nội"]
rng = np.random.default_rng(0)
sentences = []
for _ in range(3000):  # văn bản mô phỏng: ba kiểu câu
    who = rng.choice(["tôi", "anh", "chị", "bạn"])
    sentences += [[who, "ăn", rng.choice(food), "rất", "ngon"],
                  [who, "uống", rng.choice(drink), "rất", "ngon"],
                  [who, "đi", rng.choice(city), "hôm", "qua"]]

vocab = sorted({word for sentence in sentences for word in sentence})
index = {word: i for i, word in enumerate(vocab)}
counts = np.zeros((len(vocab), len(vocab)))
for sentence in sentences:
    ids = [index[word] for word in sentence]
    for i, center in enumerate(ids):
        for j in range(max(0, i - 2), min(len(ids), i + 3)):  # cửa sổ 2
            if i != j:
                counts[center, ids[j]] += 1

p = counts / counts.sum()
expected = p.sum(1, keepdims=True) * p.sum(0, keepdims=True)
ppmi = np.log(np.maximum(p / expected, 1))  # công thức PPMI
U, s, _ = np.linalg.svd(ppmi)
E = U[:, :8] * np.sqrt(s[:8])  # vector 8 chiều, shape: (V, 8)
E /= np.linalg.norm(E, axis=1, keepdims=True)  # để tích là cosine


def cosine(a: str, b: str) -> float:
    return float(E[index[a]] @ E[index[b]])


for pair in (("phở", "cơm"), ("phở", "trà"), ("phở", "huế"),
             ("trà", "cà_phê")):
    print(f"{pair[0]:3s} và {pair[1]:6s}: {cosine(*pair):.2f}")
```

```output
phở và cơm   : 1.00
phở và trà   : 0.30
phở và huế   : 0.10
trà và cà_phê: 1.00
```

"Phở" và "cơm" chưa bao giờ đứng cùng câu, nhưng có chung những người bạn "ăn", "rất ngon", nên vector gần trùng nhau. "Phở" và "trà" giống nhau một phần. Đây là văn bản mô phỏng rất sạch. Với văn bản thật, bạn cần hàng triệu câu và kết quả nhiễu hơn.

### Word2vec từ đầu, cũng trên những câu đó

```python title="Skip-gram với negative sampling"
import numpy as np

food, drink = ["phở", "cơm", "bánh_mì"], ["trà", "cà_phê", "sữa"]
city = ["huế", "đà_nẵng", "hà_nội"]
rng = np.random.default_rng(0)
sentences = []
for _ in range(3000):  # đúng những câu của khối trước
    who = rng.choice(["tôi", "anh", "chị", "bạn"])
    sentences += [[who, "ăn", rng.choice(food), "rất", "ngon"],
                  [who, "uống", rng.choice(drink), "rất", "ngon"],
                  [who, "đi", rng.choice(city), "hôm", "qua"]]
vocab = sorted({w for s in sentences for w in s})
index = {w: i for i, w in enumerate(vocab)}
pairs = np.array([(index[s[i]], index[s[j]]) for s in sentences
                  for i in range(len(s))
                  for j in range(max(0, i - 2), min(len(s), i + 3))
                  if i != j])  # (số cặp, 2): từ giữa và hàng xóm thật
freq = np.bincount(pairs[:, 1], minlength=len(vocab)) ** 0.75
freq /= freq.sum()  # bốc hàng xóm giả theo tần suất, đã làm phẳng bớt

V = rng.normal(0, 0.1, (len(vocab), 8))  # vector khi đứng giữa
U = np.zeros((len(vocab), 8))            # vector khi làm hàng xóm
K, epochs = 5, 3
for epoch in range(epochs):
    lr = 0.05 * (1 - epoch / epochs)  # giảm dần learning rate
    rng.shuffle(pairs)
    total = 0.0
    for batch in np.array_split(pairs, len(pairs) // 64):
        c, o = batch[:, 0], batch[:, 1]
        fake = rng.choice(len(vocab), (len(c), K), p=freq)
        cand = np.column_stack([o, fake])  # (B, 1 + K), cột 0 là thật
        y = np.zeros(cand.shape)
        y[:, 0] = 1
        score = np.einsum("bkd,bd->bk", U[cand], V[c])
        p = 1 / (1 + np.exp(-score))
        total -= np.log(np.where(y == 1, p, 1 - p)).sum()
        err = p - y  # gradient theo điểm số, như ở hồi quy logistic
        grad_v = np.einsum("bk,bkd->bd", err, U[cand])
        np.add.at(U, cand, -lr * err[..., None] * V[c][:, None])
        np.add.at(V, c, -lr * grad_v)
    print(f"vòng {epoch + 1}: loss {total / len(pairs):.2f}")

E = V / np.linalg.norm(V, axis=1, keepdims=True)
for a, b in (("phở", "cơm"), ("phở", "trà"), ("phở", "huế"),
             ("trà", "cà_phê")):
    print(f"{a:3s} và {b:6s}: {E[index[a]] @ E[index[b]]:.2f}")
```

```output
vòng 1: loss 2.05
vòng 2: loss 1.94
vòng 3: loss 1.88
phở và cơm   : 1.00
phở và trà   : 0.54
phở và huế   : 0.06
trà và cà_phê: 0.99
```

Không có bảng đếm nào, không có SVD, mà bức tranh vẫn vậy: hai món ăn trùng nhau, món ăn và đồ uống giống một phần, món ăn và thành phố thì xa. `np.add.at` cần thiết vì một từ có thể xuất hiện nhiều lần trong cùng một lô, và mọi lần đều phải được cộng vào.

### RNN và lan truyền ngược qua thời gian

Trong khối dưới, `np.linalg.qr` được dùng để tạo một ma trận trực giao $\mathbf{Q}$, xem [bài trực giao](/lesson/truc-giao-va-hinh-chieu). Ma trận này chỉ xoay, không kéo dài hay làm ngắn vector, nên mọi giá trị suy biến của nó bằng 1. Nhân nó với 0,5 thì mọi giá trị suy biến bằng 0,5: ta chỉnh được chính xác "mỗi bước giữ lại bao nhiêu".

```python title="Công thức (2), (3) và gradient check"
import numpy as np

Params = dict[str, np.ndarray]


def run(p: Params, X: np.ndarray, target: np.ndarray
        ) -> tuple[float, Params, np.ndarray]:
    """X: (T, d). Loss = nửa bình phương sai số ở bước cuối."""
    T, m = len(X), len(p["b"])
    H = np.zeros((T + 1, m))  # H[0] là trạng thái ban đầu
    for t in range(T):
        H[t + 1] = np.tanh(p["Wx"] @ X[t] + p["Wh"] @ H[t] + p["b"])
    error = H[T] - target  # shape: (m,)

    grads = {name: np.zeros_like(value) for name, value in p.items()}
    norms = np.zeros(T)  # độ lớn gradient của loss theo từng h_t
    dh = error  # gradient của loss theo h_T
    for t in reversed(range(T)):
        norms[t] = np.linalg.norm(dh)
        delta = dh * (1 - H[t + 1] ** 2)  # đi qua tanh, shape: (m,)
        grads["Wx"] += np.outer(delta, X[t])  # cộng dồn qua mọi bước
        grads["Wh"] += np.outer(delta, H[t])
        grads["b"] += delta
        dh = p["Wh"].T @ delta  # lùi một bước thời gian
    return 0.5 * float(error @ error), grads, norms


rng = np.random.default_rng(0)
d, m = 3, 16
X, target = rng.normal(0, 0.3, (40, d)), rng.normal(size=m)
Q = np.linalg.qr(rng.normal(size=(m, m)))[0]  # ma trận trực giao

params = {"Wx": rng.normal(0, 0.3, (m, d)), "Wh": 0.9 * Q,
          "b": np.zeros(m)}
_, grads, _ = run(params, X, target)
worst, h = 0.0, 1e-6
for name, value in params.items():
    for at in list(np.ndindex(value.shape))[::7]:  # thử một phần
        original, sides = value[at], []
        for sign in (1, -1):
            value[at] = original + sign * h
            sides.append(run(params, X, target)[0])
        value[at] = original
        numeric = (sides[0] - sides[1]) / (2 * h)
        worst = max(worst, abs(numeric - grads[name][at]))
print("gradient check, lệch dưới 1e-7:", worst < 1e-7)

print("độ lớn W_h    h_40      h_30      h_1")
for scale in (0.5, 0.9, 1.0):
    params["Wh"] = scale * Q  # mọi giá trị suy biến bằng scale
    _, _, norms = run(params, X, target)
    print(f"{scale:8.1f}   {norms[39]:.1e}   {norms[29]:.1e}   "
          f"{norms[0]:.1e}")
```

```output
gradient check, lệch dưới 1e-7: True
độ lớn W_h    h_40      h_30      h_1
     0.5   3.4e+00   2.6e-03   1.8e-12
     0.9   3.2e+00   5.0e-01   2.6e-03
     1.0   3.2e+00   1.0e+00   7.5e-02
```

Với 0,5, gradient về tới từ đầu tiên chỉ còn cỡ $10^{-12}$. Ngay cả khi hệ số đúng bằng 1, đạo hàm của tanh vẫn làm nó co lại dần.

### LSTM từ đầu, đối chiếu với PyTorch

```python no-run title="Công thức (4) khớp với nn.LSTM"
import numpy as np
import torch
from torch import nn


def sigmoid(z: np.ndarray) -> np.ndarray:
    return 1 / (1 + np.exp(-z))


def lstm(X: np.ndarray, W: np.ndarray, b: np.ndarray) -> np.ndarray:
    """X: (T, d), W: (4m, d + m), b: (4m,). Trả về mọi h_t, (T, m)."""
    m = len(b) // 4
    h, c = np.zeros(m), np.zeros(m)
    outputs = []
    for x in X:
        # Một phép nhân cho cả bốn khối, rồi cắt ra. Thứ tự của PyTorch
        i, f, g, o = np.split(W @ np.concatenate([x, h]) + b, 4)
        c = sigmoid(f) * c + sigmoid(i) * np.tanh(g)  # quên và ghi
        h = sigmoid(o) * np.tanh(c)  # đọc
        outputs.append(h)
    return np.array(outputs)


torch.manual_seed(0)
d, m, T = 3, 5, 7
layer = nn.LSTM(d, m, batch_first=True).double()
x = torch.randn(1, T, d, dtype=torch.float64)  # (B, T, d)
expected, (h_n, c_n) = layer(x)
W = torch.cat([layer.weight_ih_l0, layer.weight_hh_l0], dim=1)
b = layer.bias_ih_l0 + layer.bias_hh_l0  # PyTorch tách bias làm hai
mine = lstm(x[0].numpy(), W.detach().numpy(), b.detach().numpy())
print("output:", tuple(expected.shape), "| h_n:", tuple(h_n.shape))
print("khớp:", np.allclose(mine, expected[0].detach().numpy()))
for kind in (nn.RNN, nn.GRU, nn.LSTM):
    size = sum(p.numel() for p in kind(100, 128).parameters())
    print(f"{kind.__name__:4s}: {size} tham số")
```

```output
output: (1, 7, 5) | h_n: (1, 1, 5)
khớp: True
RNN : 29440 tham số
GRU : 88320 tham số
LSTM: 117760 tham số
```

### Ai nhớ được từ đầu tiên?

Một bài thử trí nhớ đơn giản: phần tử đầu tiên là đáp án (một trong bốn loại), mọi thứ phía sau chỉ là nhiễu. Đoán bừa thì đúng 25%:

```python no-run title="RNN và LSTM khi khoảng cách tăng dần"
import torch
from torch import nn


class Reader(nn.Module):
    def __init__(self, kind: str, m: int = 32) -> None:
        super().__init__()
        self.embed = nn.Embedding(8, 16)  # 4 nhãn và 4 loại nhiễu
        layer = {"RNN": nn.RNN, "LSTM": nn.LSTM}[kind]
        self.rnn = layer(16, m, batch_first=True)
        if kind == "LSTM":  # cổng quên mở sẵn: tổng hai bias bằng 2
            with torch.no_grad():
                self.rnn.bias_ih_l0[m : 2 * m] = 1.0
                self.rnn.bias_hh_l0[m : 2 * m] = 1.0
        self.head = nn.Linear(m, 4)

    def forward(self, ids: torch.Tensor) -> torch.Tensor:
        output, _ = self.rnn(self.embed(ids))  # (B, T, m)
        return self.head(output[:, -1])  # chỉ dùng bước cuối


def make(n: int, T: int) -> tuple[torch.Tensor, torch.Tensor]:
    ids = torch.randint(4, 8, (n, T))  # nhiễu
    ids[:, 0] = torch.randint(0, 4, (n,))  # nhãn nằm ở đầu
    return ids, ids[:, 0]


def score(kind: str, T: int) -> float:
    """Huấn luyện 500 bước rồi đo trên 2.000 chuỗi mới."""
    torch.manual_seed(0)
    model = Reader(kind)
    optimizer = torch.optim.Adam(model.parameters(), lr=3e-3)
    for _ in range(500):
        ids, y = make(64, T)
        loss = nn.functional.cross_entropy(model(ids), y)
        optimizer.zero_grad()
        loss.backward()
        nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        optimizer.step()
    ids, y = make(2000, T)
    with torch.no_grad():
        return (model(ids).argmax(1) == y).float().mean().item()


lengths = (5, 20, 60, 120)
print("độ dài", *(f"{T:6d}" for T in lengths))
for kind in ("RNN", "LSTM"):
    print(f"{kind:6s}", *(f"{score(kind, T):6.2f}" for T in lengths))
```

```output
độ dài      5     20     60    120
RNN      1.00   0.23   0.26   0.25
LSTM     1.00   1.00   0.50   0.24
```

Từ độ dài 20, RNN thường đã đoán bừa. LSTM nhớ hoàn hảo ở độ dài 20, bắt đầu đuối ở 60, và cũng đoán bừa ở 120. Nó đẩy giới hạn ra xa chứ không xóa bỏ.

### Tham lam thua ở đâu?

Một mô hình tí hon với xác suất do mình đặt, chỉ để nhìn rõ hai cách viết:

```python title="Beam search với k = 1 và k = 2"
import math

# Xác suất từ kế tiếp, chỉ phụ thuộc từ đứng trước (số do mình đặt)
SAU = {
    "<đầu>": {"tôi": 0.55, "trời": 0.45},
    "tôi": {"đang": 0.4, "rất": 0.35, "không": 0.25},
    "đang": {"ăn": 0.35, "chờ": 0.35, "nghĩ": 0.3},
    "rất": {"vui": 0.4, "mệt": 0.3, "bận": 0.3},
    "không": {"biết": 0.6, "rõ": 0.4},
    "trời": {"mưa": 0.9, "nắng": 0.1},
    "mưa": {"to": 0.85, "nhỏ": 0.15},
    "nắng": {"gắt": 1.0},
}


def tim_chum(k: int) -> list[tuple[float, list[str]]]:
    """Beam search: mỗi bước giữ lại k câu dở dang tốt nhất."""
    chum = [(0.0, ["<đầu>"])]
    for _ in range(3):                      # câu dài đúng ba từ
        moi = [(diem + math.log(p), cau + [tu])
               for diem, cau in chum
               for tu, p in SAU[cau[-1]].items()]
        chum = sorted(moi, reverse=True)[:k]
        print("   giữ:", " | ".join(
            f"{' '.join(c[1:])} {math.exp(d):.3f}" for d, c in chum))
    return chum


for k in (1, 2):
    print(f"k = {k}")
    diem, cau = tim_chum(k)[0]
    print(f"   chọn: {' '.join(cau[1:])}, xác suất {math.exp(diem):.3f}")
```

```output
k = 1
   giữ: tôi 0.550
   giữ: tôi đang 0.220
   giữ: tôi đang ăn 0.077
   chọn: tôi đang ăn, xác suất 0.077
k = 2
   giữ: tôi 0.550 | trời 0.450
   giữ: trời mưa 0.405 | tôi đang 0.220
   giữ: trời mưa to 0.344 | tôi đang ăn 0.077
   chọn: trời mưa to, xác suất 0.344
```

Tham lam chọn *tôi* vì 0,55 lớn hơn 0,45, rồi mắc kẹt trong những nhánh chia đều. Giữ thêm một đường nữa thì thấy *trời mưa to*: từ đầu tiên kém hơn một chút, nhưng cả câu có xác suất cao gấp hơn bốn lần. Beam search cũng không bảo đảm tìm được câu tốt nhất: nếu đường đúng rơi khỏi $k$ chỗ ngay từ sớm thì nó mất luôn.

## Bẫy thường gặp trong production

### Phần đệm làm bẩn mẩu giấy cuối

Để gom câu dài ngắn vào chung một mẻ, ta thêm số 0 vào cuối câu ngắn, gọi là **padding**. RNN không biết đó là phần đệm, nên cứ tiếp tục viết lại mẩu giấy:

```python no-run title="Cùng một câu, kết quả phụ thuộc câu đi kèm"
import torch
from torch import nn
from torch.nn.utils.rnn import pack_padded_sequence

torch.manual_seed(0)
embed = nn.Embedding(10, 8, padding_idx=0)  # số 0 là phần đệm
rnn = nn.GRU(8, 6, batch_first=True)
short = torch.tensor([[3, 7, 2]])
alone = rnn(embed(short))[1][0, 0]  # trạng thái cuối khi đứng một mình

batch = torch.tensor([[3, 7, 2, 0, 0, 0, 0], [5, 1, 4, 9, 8, 6, 2]])
lengths = torch.tensor([3, 7])
naive = rnn(embed(batch))[0][0, -1]  # lấy bước cuối của batch
packed = pack_padded_sequence(embed(batch), lengths, batch_first=True,
                              enforce_sorted=False)
fixed = rnn(packed)[1][0, 0]  # dừng đúng ở độ dài thật
print("lấy bước cuối, khớp:", torch.allclose(naive, alone, atol=1e-6))
print("dùng packed, khớp:  ", torch.allclose(fixed, alone, atol=1e-6))
```

```output
lấy bước cuối, khớp: False
dùng packed, khớp:   True
```

Lỗi này làm dự đoán của một câu thay đổi theo câu dài nhất trong cùng mẻ. Trên server, mỗi lần chỉ có một câu, nên kết quả khác hẳn lúc đánh giá. Transformer cũng có lỗi này, cách sửa ở đó là attention mask.

### Quên cắt đồ thị giữa các đoạn

Với chuỗi rất dài, ta chia thành đoạn và mang trạng thái từ đoạn này sang đoạn sau. Mang nguyên xi thì PyTorch cố lan gradient về đoạn trước và báo lỗi "Trying to backward through the graph a second time". Thêm `retain_graph=True` theo gợi ý thì hết báo lỗi, nhưng bộ nhớ tăng mãi. Cách đúng là giữ giá trị nhưng cắt đồ thị: `h = h.detach()` ở đầu mỗi đoạn. Và nhớ đặt trạng thái về 0 khi sang tài liệu mới, nếu không chuyện của khách này sẽ lẫn vào dự đoán cho khách khác.

### Từ mới và từ vựng lệch phiên bản

Ngoài đời luôn có từ chưa gặp: tên món mới, gõ sai, viết tắt. Cần dành một chỗ gọi là `<unk>` cho chúng. Nguy hiểm hơn là dựng lại từ vựng lúc triển khai: thứ tự đổi thì số 7 không còn là từ cũ, embedding bị tra nhầm hàng mà không có lỗi nào. Hãy lưu từ vựng **cùng file** với trọng số.

### Lúc học thì có người nhắc bài

Lúc huấn luyện, decoder luôn được đưa từ *đúng* ở bước trước, gọi là **teacher forcing**. Lúc dùng thật, nó phải dùng từ do chính mình viết ra. Sai một từ là rơi vào tình huống lạ, rồi sai tiếp. Dấu hiệu: loss trên validation rất đẹp mà câu viết ra thì lặp hoặc lạc đề. Hãy đánh giá bằng cách cho mô hình **tự chạy** như lúc dùng thật.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "nho-30-buoc",
    "prompt": "RNN dự báo lượng điện theo giờ học tốt ảnh hưởng của 3 giờ gần nhất, nhưng bỏ qua quy luật lặp lại sau 168 giờ (một tuần). Gradient không hề bùng nổ. Cách nào nhắm đúng nguyên nhân?",
    "options": [
      { "text": "Thêm gradient clipping để gradient từ xa không bị lấn át", "explanation": "Clipping chỉ xử lý gradient quá lớn. Ở đây gradient từ 168 bước trước đã tắt gần hết." },
      { "text": "Đưa thẳng giá trị cách đây 168 giờ vào làm một cột đầu vào", "explanation": "Đúng. Theo (3), ảnh hưởng tắt rất nhanh theo khoảng cách. Thêm cột đó thì khoảng cách từ 168 bước còn 0. LSTM cũng giúp, nhưng 168 bước vẫn là xa.", "correct": true },
      { "text": "Tăng learning rate để gradient nhỏ có tác dụng", "explanation": "Phần gradient từ các bước gần cũng tăng theo, nên tỉ lệ giữa gần và xa không đổi." },
      { "text": "Tăng độ dài của hidden state để nó nhớ được đủ một tuần", "explanation": "Mẩu giấy to hơn chứa được nhiều hơn, nhưng gradient vẫn đi qua cùng số phép nhân." }
    ]
  },
  {
    "id": "batch-size-doi-ket-qua",
    "prompt": "Mô hình GRU phân loại câu đúng 91% khi chạy từng câu, nhưng chỉ 84% khi chạy mẻ 64 câu. Mô hình đã ở chế độ `eval()`. Nguyên nhân khả dĩ nhất?",
    "options": [
      { "text": "Dropout vẫn đang bật nên mẻ càng lớn thì càng nhiễu", "explanation": "`eval()` đã tắt dropout, và dropout không phụ thuộc batch size." },
      { "text": "Mẻ lớn làm GPU phải làm tròn nhiều hơn nên kém chính xác", "explanation": "Sai số làm tròn cỡ một phần triệu, không thể đổi 7 điểm phần trăm." },
      { "text": "Mô hình lấy trạng thái ở bước cuối của mẻ, gồm cả phần đệm", "explanation": "Đúng. Chạy từng câu thì không có phần đệm. Dùng `pack_padded_sequence`, hoặc lấy đầu ra tại vị trí `lengths - 1`.", "correct": true }
    ]
  },
  {
    "id": "cong-quen",
    "prompt": "Trong LSTM, nếu cổng quên luôn bằng 1 và cổng vào luôn bằng 0 thì cuốn sổ (cell state) thế nào?",
    "options": [
      { "text": "Giữ nguyên nội dung cũ mãi mãi, và gradient đi qua không đổi", "explanation": "Đúng. Theo (4), $\\mathbf{c}_t = \\mathbf{c}_{t-1}$. Vì vậy người ta hay khởi tạo bias của cổng quên là số dương.", "correct": true },
      { "text": "Bị xóa về 0 sau mỗi bước, vì cổng quên mở hết cỡ", "explanation": "Tên gọi dễ gây nhầm: $\\mathbf{f}_t$ là tỉ lệ được **giữ lại**. Bằng 0 mới là xóa." },
      { "text": "Được viết lại từ đầu ở mỗi bước, giống hệt một RNN thường", "explanation": "RNN thường viết lại toàn bộ mẩu giấy ở mỗi bước. Ở đây chẳng có gì được viết." }
    ]
  },
  {
    "id": "dich-cau-dai",
    "prompt": "Mô hình seq2seq LSTM dịch tốt câu dưới 15 từ, nhưng tệ hẳn khi câu dài hơn 40 từ, dù tập train có nhiều câu dài. Thay đổi nào nhắm đúng chỗ?",
    "options": [
      { "text": "Huấn luyện thêm với nhiều câu ngắn", "explanation": "Câu ngắn đã làm tốt rồi. Vấn đề nằm ở câu dài." },
      { "text": "Bỏ embedding và dùng one-hot để giữ đủ thông tin từng từ", "explanation": "Thông tin mất ở vector tóm tắt cuối encoder, không phải ở lớp embedding." },
      { "text": "Thêm attention để decoder nhìn lại mọi trạng thái của encoder", "explanation": "Đúng. Câu dài hay ngắn đều phải chui qua một vector $m$ chiều. Attention mở đường nhìn thẳng tới từng từ.", "correct": true }
    ]
  }
]
```

### Bài tập

Viết RNN xử lý cả mẻ có phần đệm mà không cần tách từng câu. Ý tưởng: ở mỗi bước, câu nào đã hết thì **giữ nguyên** trạng thái cũ.

$$
\mathbf{H}_t = \mathbf{m}_t \odot \tanh\left(\mathbf{X}_t \mathbf{W}_x^\top + \mathbf{H}_{t-1}\mathbf{W}_h^\top + \mathbf{b}^\top\right)
+ (1 - \mathbf{m}_t) \odot \mathbf{H}_{t-1}
$$

- $\mathbf{X}_t$: $(B \times d)$, $\mathbf{H}_t$: $(B \times m)$. $\mathbf{m}_t$: $(B \times 1)$, bằng 1 nếu câu còn từ ở bước $t$, ngược lại bằng 0.
- $\mathbf{W}_x$: $(m \times d)$, $\mathbf{W}_h$: $(m \times m)$, $\mathbf{b}$: $(m)$, như trong (2).

Viết `last_states(X, lengths, Wx, Wh, b)` và kiểm tra rằng kết quả trùng với việc chạy riêng từng câu, đồng thời không đổi khi phần đệm chứa giá trị bất kỳ.

````solution title="Lời giải"
Mặt nạ của mọi bước tính được bằng một phép broadcasting: so `np.arange(T)` với `lengths` thành ma trận $(B \times T)$. Hai vế của công thức là cách viết lựa chọn từng hàng, và `np.where` làm đúng việc đó.

```python title="RNN có mặt nạ, xử lý cả batch"
import numpy as np


def last_states(X: np.ndarray, lengths: np.ndarray, Wx: np.ndarray,
                Wh: np.ndarray, b: np.ndarray) -> np.ndarray:
    """X: (B, T, d), lengths: (B,). Trả về (B, m)."""
    B, T, _ = X.shape
    alive = np.arange(T) < lengths[:, None]  # shape: (B, T)
    H = np.zeros((B, len(b)))
    for t in range(T):
        new = np.tanh(X[:, t] @ Wx.T + H @ Wh.T + b)  # (B, m)
        H = np.where(alive[:, t : t + 1], new, H)  # hết câu thì giữ
    return H


rng = np.random.default_rng(0)
d, m = 4, 6
Wx, b = rng.normal(size=(m, d)), rng.normal(size=m)
Wh = rng.normal(0, 0.3, (m, m))
lengths = np.array([3, 8, 1, 5])
X = rng.normal(size=(4, 8, d))  # phần đệm đang là số ngẫu nhiên
batched = last_states(X, lengths, Wx, Wh, b)

alone = np.concatenate([  # chạy riêng từng câu, đã cắt phần đệm
    last_states(X[i : i + 1, :n], np.array([n]), Wx, Wh, b)
    for i, n in enumerate(lengths)])
print("shape:", batched.shape, "| khớp chạy riêng:",
      np.allclose(batched, alone))

X[np.arange(8) >= lengths[:, None]] = 1e6  # đổi phần đệm
print("không phụ thuộc phần đệm:",
      np.allclose(batched, last_states(X, lengths, Wx, Wh, b)))
```

```output
shape: (4, 6) | khớp chạy riêng: True
không phụ thuộc phần đệm: True
```

Phép thử thứ hai đáng đưa vào bộ test của mọi mô hình chuỗi: thay phần đệm bằng giá trị vô lý, và đầu ra không được đổi. Nó bắt được lỗi padding ở RNN, và cả lỗi thiếu mask ở Transformer.
````

Luyện thêm:

- Viết code có máy chấm: [một ô RNN](/practice/o-rnn), [cosine từng cặp](/practice/cosine-tung-cap), [TF-IDF](/practice/tf-idf).
- [Bộ đề mạng nơ-ron](/problems/mang-neural): đếm tham số của RNN và LSTM.

RNN còn một nhược điểm: phải đọc lần lượt từng từ, nên GPU phần lớn thời gian ngồi chơi. Bài [self-attention](/lesson/self-attention) mở đầu Module 4 có ý tưởng táo bạo hơn: để mỗi từ nhìn thẳng vào mọi từ khác, cùng một lúc.

Trước đó, Module 3 còn vài chuyên đề về ảnh, mô hình sinh, học tăng cường, đồ thị, rồi một dự án. Học lần lượt thì bài kế là [phát hiện vật thể](/lesson/phat-hien-vat-the-va-phan-vung). Đi theo lộ trình chính thì sang [học biểu diễn](/lesson/hoc-bieu-dien).
