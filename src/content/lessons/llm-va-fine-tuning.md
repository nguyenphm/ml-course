## Trực giác

Bạn tải về một mô hình ngôn ngữ vừa huấn luyện xong trên hàng nghìn tỉ từ và hỏi: "Thủ đô của Việt Nam là gì?". Nó trả lời:

> Thủ đô của Lào là gì? Thủ đô của Campuchia là gì?

Mô hình không hỏng. Nó được dạy đúng một việc: **viết tiếp văn bản**. Trên mạng, sau một câu hỏi địa lý thường là các câu hỏi địa lý khác, như trong một đề kiểm tra. Kiến thức đã có sẵn trong trọng số, nhưng mô hình chưa biết rằng bạn muốn một câu trả lời.

Hành trình từ đó tới một trợ lý dùng được có ba giai đoạn, giống việc đào tạo một nhân viên:

1. **Pre-training:** đọc cả thư viện. Tốn kém nhất, cho kiến thức và ngôn ngữ.
2. **Supervised fine-tuning** (SFT): xem vài nghìn tới vài triệu ví dụ mẫu về cách trả lời.
3. **Alignment** (căn chỉnh): nhận phản hồi "câu này tốt hơn câu kia" và điều chỉnh theo.

Phần lớn kỹ sư không bao giờ làm giai đoạn 1. Công việc thật của bạn thường là lấy một mô hình có sẵn rồi quyết định: chỉ cần viết prompt tốt, cần cho nó tra tài liệu, hay cần fine-tune? Muốn quyết định đúng thì phải biết mỗi giai đoạn thay đổi điều gì.

## Nền tảng toán học

### Tokenization và BPE

Mô hình nhận số, không nhận chữ. Tách theo từ thì từ vựng quá lớn và luôn gặp từ mới. Tách theo ký tự thì chuỗi quá dài, mà [chi phí attention](/lesson/self-attention) tăng theo bình phương độ dài. **Byte pair encoding** (BPE) đứng ở giữa:

1. Bắt đầu với 256 token, mỗi token là một byte của mã UTF-8.
2. Đếm mọi cặp token đứng cạnh nhau trong dữ liệu.
3. Gộp cặp xuất hiện nhiều nhất thành một token mới.
4. Lặp lại tới khi đủ cỡ từ vựng $V$.

Chuỗi hay gặp thành một token, chuỗi hiếm bị chia nhỏ, và không bao giờ có từ "không biết" vì tệ nhất cũng còn từng byte.

Với tiếng Việt có một điều cần nhớ: chữ cái có dấu chiếm 2 hoặc 3 byte trong UTF-8. Nếu tokenizer được huấn luyện chủ yếu trên tiếng Anh, tiếng Việt bị chia vụn, và cùng một nội dung sẽ tốn nhiều token hơn, tức đắt hơn, chậm hơn và nhanh đầy context hơn.

### Pre-training, perplexity và quy mô

Pre-training tối thiểu hóa đúng loss cross-entropy $\mathcal{L}$ của [bài trước](/lesson/kien-truc-transformer). Người ta thường báo cáo nó dưới dạng **perplexity**:

$$
\operatorname{PPL} = e^{\mathcal{L}}
= \exp\left(-\frac{1}{T}\sum_{t=1}^{T} \log P(w_t \mid w_{<t})\right)
\tag{1}
$$

- $T$: số token được chấm. $\mathcal{L}$ dùng log tự nhiên. Cả hai vế là vô hướng.

Perplexity bằng 8 nghĩa là mô hình phân vân ở mức như đang chọn đều giữa 8 token. Đoán đều trên cả từ vựng cho perplexity bằng $V$. Lưu ý: perplexity tính **trên mỗi token**, nên không so được giữa hai mô hình dùng tokenizer khác nhau.

Chi phí huấn luyện ước lượng rất nhanh được. Lượt xuôi cần khoảng 2 phép tính cho mỗi tham số trên mỗi token (một nhân, một cộng), lượt ngược cần khoảng gấp đôi lượt xuôi:

$$
\text{FLOPs} \approx 6 N D
\tag{2}
$$

- $N$: số tham số. $D$: số token huấn luyện.

Với $N = 8 \times 10^9$ và $D = 15 \times 10^{12}$, cỡ của Llama 3 8B, ta được $7.2 \times 10^{23}$ phép tính. Một GPU đạt $4 \times 10^{14}$ phép tính mỗi giây trong thực tế sẽ cần khoảng 57 năm. Vì thế pre-training chạy trên hàng nghìn GPU.

Các **scaling law** cho thấy loss giảm đều đặn theo hàm lũy thừa khi tăng $N$ và $D$. Nghiên cứu Chinchilla ước lượng rằng với ngân sách tính toán cố định, nên dùng khoảng 20 token cho mỗi tham số. Các mô hình gần đây dùng nhiều dữ liệu hơn hẳn mức đó, vì một mô hình nhỏ được học kỹ sẽ rẻ hơn trong suốt thời gian phục vụ.

### Supervised fine-tuning

Dữ liệu SFT là các hội thoại, ghép thành một chuỗi bằng **chat template** với các token đặc biệt đánh dấu ai đang nói. Loss vẫn là cross-entropy, nhưng chỉ tính trên phần trả lời:

$$
\mathcal{L}_{\text{SFT}} = -\frac{\sum_{t} m_t \log P(w_t \mid w_{<t})}{\sum_t m_t}
\tag{3}
$$

- $m_t$ bằng 1 nếu token $t$ thuộc câu trả lời của trợ lý, kể cả token kết thúc lượt, ngược lại bằng 0. $\mathbf{m}$: $(T)$.

Ta muốn mô hình học cách trả lời, không phải học cách đặt câu hỏi giống người dùng.

### LoRA

Fine-tune toàn bộ mô hình 8 tỉ tham số bằng Adam cần giữ trọng số, gradient và hai moment. Ở `float32` là 16 byte mỗi tham số, tức 128 GB trước khi tính activation. **LoRA** (low-rank adaptation) đóng băng ma trận gốc và chỉ học một phần bù có hạng thấp:

$$
\mathbf{W}' = \mathbf{W} + \frac{\alpha}{r} \mathbf{B}\mathbf{A}
\tag{4}
$$

- $\mathbf{W}$: $(d_{out} \times d_{in})$, đóng băng. $\mathbf{A}$: $(r \times d_{in})$, $\mathbf{B}$: $(d_{out} \times r)$, được học. $r$ là hạng, thường từ 8 tới 64. $\alpha$: vô hướng, chỉnh độ lớn của phần bù.

Số tham số phải học giảm từ $d_{out} d_{in}$ xuống $r(d_{out} + d_{in})$. Với ma trận $4096 \times 4096$ và $r = 16$, đó là 131 nghìn thay cho 16,8 triệu, ít hơn 128 lần.

$\mathbf{B}$ khởi tạo bằng 0 nên lúc đầu $\mathbf{W}' = \mathbf{W}$: mô hình bắt đầu đúng từ chỗ cũ. $\mathbf{A}$ phải khác 0, vì gradient của $\mathbf{B}$ tỉ lệ với $\mathbf{A}$ và ngược lại. Nếu cả hai bằng 0 thì không gì học được.

Giả định của LoRA là thay đổi cần thiết để thích nghi nằm trong một không gian ít chiều, đúng tinh thần của [SVD và PCA](/lesson/kmeans-va-pca). **QLoRA** đi thêm một bước: lưu $\mathbf{W}$ đóng băng ở 4 bit, nên mô hình 8 tỉ tham số chỉ chiếm khoảng 4 GB.

### Căn chỉnh theo phản hồi: RLHF và DPO

Viết câu trả lời hoàn hảo rất khó, còn chọn câu tốt hơn trong hai câu thì dễ. Dữ liệu ở giai đoạn này là các bộ ba: prompt $x$, câu được chọn $y_w$ và câu bị loại $y_l$.

**RLHF** (reinforcement learning from human feedback) làm hai bước. Trước hết học một **reward model** $r_{\boldsymbol{\phi}}$ chấm điểm sao cho câu được chọn có điểm cao hơn. Đây chính là [hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy) trên hiệu điểm:

$$
\mathcal{L}_{\text{RM}} = -\log \sigma\left(r_{\boldsymbol{\phi}}(x, y_w) - r_{\boldsymbol{\phi}}(x, y_l)\right)
\tag{5}
$$

Sau đó dùng reinforcement learning (thường là thuật toán PPO) để tối đa hóa điểm, kèm một dây neo giữ mô hình không trôi xa bản gốc:

$$
\max_{\pi} \; \mathbb{E}_{y \sim \pi}\left[r_{\boldsymbol{\phi}}(x, y)\right] - \beta \operatorname{KL}\left(\pi \,\|\, \pi_{\text{ref}}\right)
\tag{6}
$$

- $\pi(y \mid x)$: xác suất mô hình đang học sinh ra $y$. $\pi_{\text{ref}}$: mô hình sau SFT, đóng băng. $\beta > 0$: độ mạnh của dây neo. $\operatorname{KL}$ là khoảng cách giữa hai phân phối, bằng 0 khi chúng trùng nhau.

Bài toán (6) có nghiệm đóng:

$$
\pi^*(y \mid x) \propto \pi_{\text{ref}}(y \mid x) \exp\left(\frac{r(x, y)}{\beta}\right)
\tag{7}
$$

**DPO** (direct preference optimization) nhận ra rằng có thể đảo (7) để viết $r$ theo $\pi$, rồi thế vào (5). Reward model và reinforcement learning cùng biến mất, chỉ còn một loss phân loại:

$$
\mathcal{L}_{\text{DPO}} = -\log \sigma\left(
\beta \log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)}
- \beta \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}
\right)
\tag{8}
$$

- Mọi đại lượng trong (5) tới (8) là vô hướng cho mỗi cặp. $\log \pi(y \mid x)$ là tổng log xác suất của các token trong $y$.

DPO đơn giản và ổn định hơn nên là lựa chọn khởi đầu phổ biến. Reinforcement learning vẫn mạnh ở những việc chấm được tự động, ví dụ lời giải toán có đáp số hoặc code có bộ test.

### Sinh văn bản

Mô hình trả về logit $\mathbf{y}$, còn chọn token nào là việc của bạn. **Temperature** $\tau$ chỉnh độ nhọn của phân phối:

$$
p_i = \frac{\exp(y_i / \tau)}{\sum_{j=1}^{V} \exp(y_j / \tau)}
\tag{9}
$$

- $\mathbf{y}, \mathbf{p}$: $(V)$. $\tau \to 0$ thành chọn token lớn nhất (greedy). $\tau > 1$ làm phân phối phẳng hơn.

**Top-k** chỉ giữ $k$ token có xác suất cao nhất. **Top-p** (nucleus sampling) giữ tập nhỏ nhất có tổng xác suất đạt $p$, nên số token được giữ tự co giãn: ít khi mô hình chắc chắn, nhiều khi nó phân vân.

## Trực quan hóa và video

![Trái: ba giai đoạn tạo ra một trợ lý, pre-training trên hàng nghìn tỉ token, SFT trên các hội thoại mẫu, căn chỉnh trên các cặp so sánh. Phải: xác suất của tám token ứng viên ở temperature 0,5, 1 và 2, temperature thấp dồn vào token đầu, temperature cao trải đều hơn.](/images/ba-giai-doan-va-temperature.svg)

**Tự thử:**

1. Ở hình phải, với mỗi temperature hãy ước lượng cần bao nhiêu token để đạt tổng xác suất 0,9. Đó là số token mà top-p = 0,9 giữ lại.
2. Mở [Self-attention lab](/playground?id=self-attention) và kéo **Temperature**. Phép toán giống hệt (9), nhưng ở đó nó chia điểm attention, còn ở đây nó chia logit của từ vựng.
3. Trích xuất số hóa đơn từ email nên dùng temperature nào? Đặt tên cho quán cà phê thì sao?

### Video tham khảo

```video
{
  "title": "Deep Dive into LLMs like ChatGPT",
  "source": "Andrej Karpathy",
  "searchQuery": "Andrej Karpathy Deep Dive into LLMs like ChatGPT",
  "youtubeId": "7xTGNNLPyMI"
}
```

```video
{
  "title": "Let's build the GPT Tokenizer",
  "source": "Andrej Karpathy",
  "searchQuery": "Andrej Karpathy Let's build the GPT Tokenizer",
  "youtubeId": "zduSFxRajkE"
}
```

```video
{
  "title": "Stanford CS229: Building Large Language Models (LLMs)",
  "source": "Stanford Online, Yann Dubois",
  "searchQuery": "Stanford CS229 Building Large Language Models Yann Dubois"
}
```

## Code thực hành

### BPE từ đầu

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

"Dữ liệu" gặp nhiều nên chỉ còn hai token, còn "machine" chưa từng gặp nên gần như bị chia thành từng byte. Hàng thứ hai cho thấy một chi tiết dễ bỏ qua: dấu cách thuộc về token, nên cùng một từ có hoặc không có dấu cách đứng trước cho kết quả khác nhau. Giải mã luôn trả lại đúng bản gốc. Tokenizer thật dùng cùng ý tưởng trên lượng văn bản lớn hơn rất nhiều, với hàng chục tới hàng trăm nghìn phép gộp.

### Perplexity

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

Đoán đều cho đúng $V$. Biết thêm một ký tự ngữ cảnh làm perplexity giảm mạnh. Trên câu mới, bigram kém hẳn so với trên tập train vì vài cặp ký tự chưa từng gặp, còn unigram không hơn gì đoán đều: cùng một câu chuyện [overfitting](/lesson/overfitting-va-danh-gia-mo-hinh), chỉ khác tên metric.

### Temperature, top-k và top-p

```python title="Từ logit tới token"
import numpy as np


def sample_probs(logits: np.ndarray, temperature: float = 1.0,
                 top_k: int | None = None, top_p: float = 1.0
                 ) -> np.ndarray:
    """logits: (V,). Trả về phân phối dùng để lấy mẫu, (V,)."""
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
    for label, options in (("t=1", {}), ("t=0.5", {"temperature": 0.5}),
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
chắc chắn  t=0.5  8 |  1.00  0.00  0.00  0.00  0.00  0.00  0.00  0.00
chắc chắn  t=2    8 |  0.59  0.13  0.10  0.08  0.05  0.04  0.01  0.01
chắc chắn  k=3    3 |  0.93  0.05  0.03  0.00  0.00  0.00  0.00  0.00
chắc chắn  p=0.9  1 |  1.00  0.00  0.00  0.00  0.00  0.00  0.00  0.00
phân vân   t=1    8 |  0.22  0.20  0.18  0.15  0.14  0.10  0.00  0.00
phân vân   t=0.5  8 |  0.29  0.23  0.19  0.13  0.10  0.06  0.00  0.00
phân vân   t=2    8 |  0.19  0.18  0.17  0.15  0.15  0.13  0.03  0.02
phân vân   k=3    3 |  0.37  0.33  0.30  0.00  0.00  0.00  0.00  0.00
phân vân   p=0.9  6 |  0.22  0.20  0.18  0.15  0.14  0.10  0.00  0.00
```

Cột số trước dấu gạch là số token còn lại. Cùng `top_p=0.9`, mô hình chỉ giữ một token khi chắc chắn nhưng giữ nhiều token khi phân vân. Top-k luôn giữ đúng ba, kể cả khi hai trong số đó gần như vô lý.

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

Các con số trên chưa gồm activation, phần tăng theo batch và độ dài chuỗi. Dù vậy thứ bậc rất rõ: QLoRA đưa việc fine-tune mô hình 8 tỉ tham số về một GPU phổ thông.

### LoRA bằng PyTorch

Ta mô phỏng fine-tuning trên bài toán nhỏ: mô hình gốc học đọc chữ số viết tay, rồi phải thích nghi với ảnh bị **chuyển vị** (đổi hàng và cột) mà chỉ có 300 mẫu.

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

LoRA học khoảng 5% số tham số mà gần bằng fine-tune toàn bộ, và hơn hẳn việc chỉ học lớp cuối. Cột cuối cho thấy **catastrophic forgetting**: mọi cách đều làm hỏng tác vụ cũ. Lợi thế của LoRA là tháo adapter ra thì mô hình gốc còn nguyên, và một mô hình gốc có thể phục vụ nhiều adapter cho nhiều khách hàng.

### DPO tìm đúng nghiệm của RLHF

Cho một prompt có bốn câu trả lời khả dĩ. Người chấm chọn theo điểm ẩn $r$: xác suất $a$ thắng $b$ là $\sigma(r_a - r_b)$. DPO chỉ thấy kết quả so sánh, không thấy $r$. Theo lý thuyết, nó phải hội tụ về (7).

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
        # Gradient của (8), lấy kỳ vọng trên mọi cặp và mọi kết quả
        theta = theta - lr / beta * gap.mean(axis=1)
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

$\beta$ lớn thì mô hình gần như đứng yên. $\beta$ nhỏ thì nó dồn hết vào câu được điểm cao nhất và mất đa dạng. Mô hình học đúng **điều người chấm thích**, nên nếu người chấm có thói quen chọn câu dài, mô hình sẽ học viết dài.

## Bẫy thường gặp trong production

### Sai chat template

Mỗi mô hình được fine-tune với một định dạng hội thoại riêng: token mở lượt, tên vai, token kết thúc. Tự ghép chuỗi kiểu `"User: ...\nAssistant:"` vẫn cho ra câu trả lời nên lỗi rất khó thấy, chỉ là chất lượng kém hẳn so với công bố. Dùng `tokenizer.apply_chat_template` của chính mô hình đó, và kiểm tra token bắt đầu chuỗi không bị thêm hai lần.

### Mô hình không chịu dừng

Sau khi fine-tune, mô hình trả lời đúng rồi viết tiếp luôn câu hỏi của người dùng kế tiếp. Nguyên nhân thường gặp: token kết thúc lượt bị cắt khi rút ngắn mẫu, hoặc bị mask khỏi loss, nên mô hình chưa từng học cách dừng. Một biến thể: dùng token kết thúc làm token đệm, rồi mask mọi token đệm và vô tình mask luôn token kết thúc thật.

### Hai chuỗi trông giống hệt nhau nhưng khác token

Chữ tiếng Việt có hai cách mã hóa trong Unicode: dựng sẵn (NFC) và tổ hợp (NFD), tách dấu thành ký tự riêng. Mắt thường không phân biệt được.

```python title="NFC và NFD"
import unicodedata

nfc = unicodedata.normalize("NFC", "tiếng Việt")
nfd = unicodedata.normalize("NFD", nfc)  # hay gặp ở tên file từ macOS
print("trông giống nhau:", nfc, "|", nfd)
print("so sánh bằng ==: ", nfc == nfd)
print("số ký tự:", len(nfc), "và", len(nfd))
print("số byte: ", len(nfc.encode()), "và", len(nfd.encode()))
print("sau khi chuẩn hóa:", nfc == unicodedata.normalize("NFC", nfd))
```

```output
trông giống nhau: tiếng Việt | tiếng Việt
so sánh bằng ==:  False
số ký tự: 10 và 14
số byte:  14 và 18
sau khi chuẩn hóa: True
```

Mô hình gần như chỉ thấy NFC lúc huấn luyện, nên văn bản NFD vừa tốn token hơn vừa bị hiểu kém hơn. Hãy chuẩn hóa NFC ở cửa vào của mọi pipeline, cả lúc huấn luyện lẫn lúc phục vụ.

### Fine-tune để thêm kiến thức

Nhóm phát triển fine-tune mô hình trên 500 trang quy định nội bộ rồi mong nó trả lời đúng quy định. Kết quả thường là mô hình nói **đúng giọng** của tài liệu nhưng bịa chi tiết. Fine-tuning giỏi dạy hành vi: định dạng, giọng văn, cách phân loại. Với kiến thức hay thay đổi hoặc cần trích nguồn, hãy đưa tài liệu vào context bằng [RAG](/lesson/rag-va-ai-agent). Thứ tự nên thử: prompt tốt, rồi RAG, rồi mới tới fine-tuning.

### Điểm benchmark bị rò rỉ

Đề thi công khai nằm đầy trên mạng, nên có thể đã nằm trong dữ liệu pre-training. Mô hình đạt điểm cao trên benchmark mà kém trên dữ liệu của bạn là chuyện bình thường. Hãy tự xây một bộ đánh giá riêng, không đăng công khai, lấy từ tình huống thật của sản phẩm.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "so-perplexity",
    "prompt": "Mô hình A có perplexity 12 với từ vựng 32.000 token. Mô hình B có perplexity 20 với từ vựng 200.000 token. Hai số đo trên cùng văn bản. Kết luận nào đúng?",
    "options": [
      { "text": "A tốt hơn vì perplexity thấp hơn", "explanation": "Perplexity tính trên mỗi token. Token của B dài hơn, nên mỗi lần đoán của B khó hơn nhưng B phải đoán ít lần hơn." },
      { "text": "Chưa so được, cần quy về cùng đơn vị như loss trên mỗi byte", "explanation": "Đúng. Lấy tổng âm log xác suất của cả văn bản rồi chia cho số byte thì hai mô hình có chung mẫu số.", "correct": true },
      { "text": "B tốt hơn vì 20 nhỏ hơn nhiều so với 200.000", "explanation": "Khoảng cách tới mức đoán đều cũng phụ thuộc tokenizer, nên không phải thước đo chung." }
    ]
  },
  {
    "id": "khong-dung",
    "prompt": "Sau khi fine-tune, trợ lý trả lời đúng nhưng sau đó tự viết thêm một câu hỏi của người dùng rồi tự trả lời. Bạn kiểm tra gì trước?",
    "options": [
      { "text": "Token kết thúc lượt có nằm trong phần được tính loss không", "explanation": "Đúng. Nếu token đó bị cắt hoặc bị mask, mô hình chưa từng được dạy dừng, nên nó viết tiếp hội thoại như khi pre-training.", "correct": true },
      { "text": "Hạng $r$ của LoRA có quá thấp không", "explanation": "Câu trả lời đã đúng nên năng lực đủ. Hạng thấp không riêng gì làm hỏng việc dừng." },
      { "text": "Temperature có quá cao không", "explanation": "Temperature cao làm câu chữ lung tung. Ở đây mô hình viết mạch lạc, chỉ là không biết lúc nào nên dừng." }
    ]
  },
  {
    "id": "lora-khoi-tao",
    "prompt": "Một đồng nghiệp tự cài LoRA và khởi tạo cả $\\mathbf{A}$ lẫn $\\mathbf{B}$ bằng 0 \"cho an toàn\". Điều gì xảy ra?",
    "options": [
      { "text": "Học bình thường, vì mô hình gốc không bị đổi lúc đầu", "explanation": "Đúng là lúc đầu không đổi, nhưng về sau cũng không bao giờ đổi." },
      { "text": "Loss bùng nổ ngay bước đầu", "explanation": "Phần bù bằng 0 nên đầu ra y hệt mô hình gốc, không có gì để bùng nổ." },
      { "text": "Không học được gì, vì gradient của mỗi ma trận tỉ lệ với ma trận kia", "explanation": "Đúng. Đạo hàm theo $\\mathbf{B}$ có thừa số $\\mathbf{A}$, và ngược lại. Cả hai bằng 0 thì cả hai gradient bằng 0 mãi mãi. Chỉ cần một trong hai bằng 0 là đủ để bắt đầu từ mô hình gốc.", "correct": true },
      { "text": "Học chậm hơn hai lần", "explanation": "Gradient bằng đúng 0 chứ không phải nhỏ đi, nên chạy bao lâu cũng không khác." }
    ]
  },
  {
    "id": "chon-cach",
    "prompt": "Cửa hàng muốn chatbot trả lời giá và tồn kho, thay đổi mỗi giờ, theo giọng văn thân thiện của thương hiệu. Cách nào hợp lý nhất?",
    "options": [
      { "text": "Fine-tune lại mỗi ngày với bảng giá mới nhất", "explanation": "Giá đổi mỗi giờ nên mô hình luôn lỗi thời, và fine-tuning không đảm bảo nhớ chính xác từng con số." },
      { "text": "Pre-train một mô hình riêng cho cửa hàng", "explanation": "Tốn kém gấp nhiều bậc, và kiến thức vẫn đóng băng tại thời điểm huấn luyện." },
      { "text": "Tăng temperature để câu trả lời linh hoạt hơn", "explanation": "Temperature chỉ đổi độ ngẫu nhiên. Nó không thêm thông tin nào về giá." },
      { "text": "Đưa giá và tồn kho vào context lúc trả lời, giọng văn chỉnh bằng prompt, chỉ fine-tune nếu prompt không đủ", "explanation": "Đúng. Dữ liệu thay đổi thì tra cứu lúc trả lời. Giọng văn là hành vi, thường prompt đã đủ, và fine-tuning là bước sau nếu cần.", "correct": true }
    ]
  }
]
```

### Bài tập

Viết phần dữ liệu và loss của SFT. Cho một hội thoại đã tách thành các lượt, mỗi lượt gồm vai và danh sách token:

1. `build(turns)` nối các token thành `ids` và tạo mặt nạ `mask`, bằng 1 ở token của trợ lý (kể cả token kết thúc `END`), ngược lại bằng 0.
2. `sft_loss(logits, ids, mask)` tính công thức (3), nhớ dịch một vị trí.

- `logits`: $(T \times V)$. `ids`, `mask`: $(T)$. Kết quả: vô hướng.

Kiểm tra rằng sửa logit tại vị trí dự đoán token của người dùng không làm đổi loss.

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

### Mang theo sang bài sau

- BPE gộp dần các cặp byte hay gặp. Tiếng Việt cần nhiều byte hơn, và phải chuẩn hóa NFC.
- Pre-training cho kiến thức, SFT cho cách trả lời, RLHF hoặc DPO cho sở thích của người chấm.
- LoRA học phần bù hạng thấp với chưa tới 1% số tham số.
- Fine-tuning dạy hành vi. Kiến thức hay thay đổi nên nằm trong context.

Gạch đầu dòng cuối là điểm xuất phát của bài [RAG, AI agent và đánh giá](/lesson/rag-va-ai-agent).
