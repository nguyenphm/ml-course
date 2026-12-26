## Trực giác

Hồi học tiếng Anh, chắc bạn từng làm bài **điền vào chỗ trống**:

> Anh ấy là một \_\_\_\_ giỏi, bệnh nhân nào cũng quý.

Bạn điền *bác sĩ* ngay. Để ý xem bạn vừa làm gì: bạn đọc cả phần **sau** chỗ trống. Chữ quyết định là *bệnh nhân*, và nó nằm phía sau. Đổi thành *học sinh nào cũng quý* thì đáp án thành *giáo viên*.

GPT không được luyện kiểu này. Nó đọc từ trái sang phải và đoán chữ kế tiếp. **BERT** thì luyện đúng bài điền chỗ trống, hàng tỉ lần, nên nó quen nhìn cả hai phía. Nó không biết viết văn, nhưng đọc hiểu rất tốt. Mà rất nhiều việc ở công ty là việc *đọc*: xếp email vào đúng hộp, tìm tên người trong hợp đồng, đoán khách khen hay chê.

Tin vui là phần luyện tập tốn tiền nhất đã có người làm rồi. **PhoBERT** đọc khoảng 20 GB văn bản tiếng Việt và được phát miễn phí. Bạn tải về, chỉ thêm vài trăm ví dụ của mình là dùng được. Giống như tuyển một người đã đọc hết thư viện: bạn chỉ cần chỉ việc ở quán, không phải dạy họ tiếng Việt.

Ở [bài văn bản và TF-IDF](/lesson/van-ban-va-tf-idf), cách đếm từ chỉ đoán đúng khen hay chê chừng 60%. Cũng trên 360 bình luận đó, bài này sẽ đưa con số lên gần 90%.

```video
{
  "title": "BERT điền chỗ trống, GPT viết tiếp. Hai cách AI học ngôn ngữ",
  "source": "Huu Khang Nguyen",
  "youtubeId": "SGJA61lESoA",
  "searchQuery": "Huu Khang Nguyen BERT điền chỗ trống GPT viết tiếp Hai cách AI học ngôn ngữ",
  "length": "11:32",
  "lang": "vi",
  "note": "So hai cách học ngôn ngữ: điền chỗ trống và viết tiếp. Xem trước cho dễ hình dung."
}
```

## Nền tảng toán học

### Che từ rồi bắt đoán

BERT là phần encoder ở [bài kiến trúc Transformer](/lesson/kien-truc-transformer): self-attention **không có** causal mask, từ nào cũng nhìn được mọi từ khác. Nhưng nhìn được hết rồi thì không thể bắt nó đoán từ kế tiếp, vì đáp án nằm ngay trước mắt. Phải che đáp án đi:

$$
\mathcal{L}_{\mathrm{MLM}} = -\frac{1}{\lvert \mathcal{M} \rvert} \sum_{t \in \mathcal{M}} \log P(w_t \mid \tilde{\mathbf{w}})
\tag{1}
$$

- $\mathcal{M}$: các vị trí bị chọn để đoán, khoảng 15% số token. $\lvert \mathcal{M} \rvert$: có bao nhiêu vị trí như vậy.
- $\tilde{\mathbf{w}}$: $(T)$, câu sau khi đã che. $w_t$: token thật ở vị trí $t$.

Cách học này tên là **masked language modeling** (MLM). Trong các vị trí được chọn, 80% thay bằng token `[MASK]`, 10% thay bằng một từ bốc bừa, 10% để nguyên.

Sao phải rắc rối vậy? Vì lúc dùng thật chẳng câu nào có `[MASK]`. Nếu chỗ nào cần đoán cũng bị che, mô hình sẽ học được rằng từ trông bình thường thì khỏi để tâm. Hai phần 10% kia buộc nó phải hiểu *mọi* từ, vì từ nào cũng có thể là câu hỏi.

### Từ nhiều token thành một câu

BERT thêm hai token đặc biệt: `[CLS]` ở đầu câu và `[SEP]` ở cuối. PhoBERT viết chúng là `<s>` và `</s>`. Đầu ra là một vector cho mỗi token. Cần một vector cho cả câu thì có hai cách: lấy vector của `[CLS]`, hoặc lấy trung bình mọi token **thật**:

$$
\bar{\mathbf{h}} = \frac{\sum_{t=1}^{T} m_t\, \mathbf{h}_t}{\sum_{t=1}^{T} m_t}
\tag{2}
$$

- $\mathbf{h}_t$: $(d)$, vector của token $t$. Bản base có $d = 768$. $\bar{\mathbf{h}}$: $(d)$.
- $m_t$: bằng 1 nếu là token thật, bằng 0 nếu là phần đệm (**padding**), tức những token giả thêm vào để các câu trong cùng một lô dài bằng nhau.

### Dạy thêm việc mới

Muốn phân loại, gắn thêm đúng một lớp tuyến tính lên vector câu:

$$
\hat{\mathbf{p}} = \operatorname{softmax}(\mathbf{W}\mathbf{h} + \mathbf{b})
\tag{3}
$$

- $\mathbf{h}$: $(d)$. $\mathbf{W}$: $(C \times d)$ và $\mathbf{b}$: $(C)$, với $C$ là số lớp. $\hat{\mathbf{p}}$: $(C)$.

Rồi chọn học tới đâu:

- **Đóng băng** (feature extraction): giữ nguyên BERT, chỉ học $\mathbf{W}$ và $\mathbf{b}$. Với hai lớp thì đó là 1.538 con số, học xong trong vài giây.
- **Tinh chỉnh** (fine-tuning): học tiếp cả 135 triệu tham số, với learning rate rất nhỏ, thường từ $2 \times 10^{-5}$ tới $5 \times 10^{-5}$. Bước to quá thì mô hình quên những gì đã đọc, và vài trăm ví dụ của bạn không đủ để dạy lại nó tiếng Việt.

### Gắn nhãn cho từng từ

Tìm tên người, địa chỉ, số tiền trong văn bản gọi là **nhận diện thực thể** (named entity recognition, NER). Lần này áp dụng (3) cho vector của *từng* token. Nhãn thường viết theo kiểu **BIO**: `B-` mở đầu một thực thể, `I-` là phần tiếp theo, `O` là không thuộc thực thể nào.

| Chị | Trần | Thu | Hà | đặt | bàn | ở | Quận | 3 |
|---|---|---|---|---|---|---|---|---|
| O | B-PER | I-PER | I-PER | O | O | O | B-LOC | I-LOC |

`B-` có việc riêng: tách hai thực thể đứng sát nhau. Khi chấm điểm thì chấm theo **cả cụm**: tên phải đúng cả đầu lẫn đuôi mới được tính. Đừng tính accuracy theo từng token, vì hầu hết token là `O`, đoán toàn `O` cũng được điểm cao.

Tìm câu trả lời trong một đoạn văn cũng cùng kiểu đó. Mỗi token nhận hai điểm, "là chỗ bắt đầu" và "là chỗ kết thúc", rồi chọn cặp có tổng lớn nhất:

$$
(i^*, j^*) = \operatorname*{arg\,max}_{i \le j} \; (s_i + e_j)
\tag{4}
$$

- $\mathbf{s}, \mathbf{e}$: $(T)$, điểm bắt đầu và điểm kết thúc. $i^*, j^*$: hai vị trí trong đoạn văn.

### Cắt từ kiểu BERT, và chuyện riêng của tiếng Việt

BERT gốc cắt từ bằng **WordPiece**, họ hàng gần của [BPE](/lesson/llm-va-fine-tuning). BPE dán cặp gặp *nhiều nhất*, còn WordPiece dán cặp có điểm này cao nhất:

$$
\operatorname{score}(a, b) = \frac{\operatorname{count}(ab)}{\operatorname{count}(a)\,\operatorname{count}(b)}
\tag{5}
$$

- $\operatorname{count}$: số lần xuất hiện trong dữ liệu. Mọi thứ ở đây đều là một con số.

Điểm cao nghĩa là hai mảnh này gần như chỉ đi với nhau. Mảnh nằm giữa từ được viết kèm `##`, ví dụ `play` và `##ing`. Bạn cũng sẽ gặp **SentencePiece**: nó coi cả câu là một dải ký tự liền, tính luôn dấu cách, nên dùng được cho cả những thứ tiếng viết không có dấu cách như tiếng Nhật hay tiếng Thái.

Tiếng Việt thì oái oăm theo kiểu khác: dấu cách nằm giữa các *tiếng*, không phải giữa các *từ*. *Sinh viên* là **một** từ hai tiếng. PhoBERT được dạy trên văn bản đã **tách từ**, viết là `sinh_viên`. Đưa cho nó `sinh viên` thì nó vẫn chạy, không báo lỗi gì, chỉ là bạn đang nói với nó bằng một kiểu chữ nó ít gặp.

### Họ hàng nhà BERT

| Mô hình | Có gì khác | Nên thử khi |
|---|---|---|
| BERT (2018) | bản base 110 triệu tham số, ngoài điền chỗ trống còn học đoán hai câu có liền nhau không | tiếng Anh, làm mốc so sánh |
| RoBERTa (2019) | cùng kiến trúc, bỏ bài đoán câu liền, học lâu hơn trên nhiều dữ liệu hơn | tiếng Anh |
| DistilBERT (2019) | nhỏ hơn BERT 40%, được BERT dạy lại | cần nhanh, chạy bằng CPU |
| XLM-R (2019) | học 100 thứ tiếng cùng lúc, dùng SentencePiece | câu trộn Anh và Việt |
| ELECTRA (2020) | thay vì đoán chữ bị che, học soi xem chữ nào đã bị tráo, nên học được từ *mọi* vị trí | ít dữ liệu, ít máy |
| PhoBERT (2020) | RoBERTa cho tiếng Việt, cần tách từ trước | tiếng Việt |
| DeBERTa-v3 (2021) | học kiểu ELECTRA, tách riêng nghĩa của từ và vị trí của từ | cần điểm phân loại tiếng Anh cao nhất |
| ModernBERT (2024) | thay linh kiện mới như RoPE, đọc được 8.192 token | văn bản tiếng Anh rất dài |

Các mô hình trong bảng chỉ *đọc*. Có một nhánh họ hàng vừa đọc vừa *viết*, dùng cấu trúc [encoder-decoder](/lesson/kien-truc-transformer). **BART** học bằng cách sửa lại một đoạn văn đã bị xáo câu và che chữ. **T5** đưa mọi việc về một kiểu duy nhất là chữ vào, chữ ra: muốn dịch thì ghi "dịch:" ở đầu, muốn tóm tắt thì ghi "tóm tắt:". Tiếng Việt có BARTpho và ViT5. Chúng nhỏ hơn LLM nhiều, nên khi chỉ cần *một* việc như tóm tắt tin hay sửa chính tả, tinh chỉnh một mô hình loại này thường rẻ và nhanh hơn gọi LLM.

Các mô hình này nằm trên **Hugging Face Hub**, giống GitHub nhưng để chứa mô hình và dữ liệu. Thư viện `transformers` tải chúng về bằng một dòng lệnh. Trước khi tải, đọc trang của mô hình (**model card**) và tìm bốn thứ: học từ dữ liệu gì, cần tiền xử lý thế nào, đọc được dài bao nhiêu, và **giấy phép** có cho dùng thương mại không.

## Trực quan hóa và video

![Trái: năm từ PhoBERT điền vào câu "Anh ấy là một ... giỏi" khi phần sau là "bệnh nhân nào cũng quý" thì bác sĩ dẫn đầu với 70%, khi phần sau là "học sinh nào cũng quý" thì giáo viên và thầy giáo dẫn đầu. Phải: độ chính xác trên 360 bình luận của ba cách, TF-IDF, PhoBERT đóng băng và PhoBERT tinh chỉnh, cho hai việc đoán khen chê và đoán khía cạnh.](/images/bert-va-hugging-face.svg)

**Tự thử:**

1. Trước khi chạy code, tự điền năm từ vào câu "Trời mưa to nên tôi mang theo \_\_\_\_". Rồi so với PhoBERT ở khối code thứ ba.
2. Câu "Phở ở đây \_\_\_\_ lắm, tôi không bao giờ quay lại" được PhoBERT điền *ngon* với xác suất 85%. Theo bạn vì sao?
3. Ở hình phải, việc nào được lợi nhiều nhất khi chuyển từ đếm từ sang PhoBERT? Giải thích bằng khác biệt giữa hai việc.

````solution title="Đáp án phần Tự thử"
**Câu 1.** PhoBERT dồn 39% cho *áo mưa*. Các từ còn lại chỉ vài phần trăm mỗi từ: *nước*, *đồ đạc*, *áo khoác*.

**Câu 2.** Mô hình học từ thói quen của văn bản. Cụm "phở ở đây ngon lắm" gặp rất nhiều, và ba chữ sát chỗ trống nặng ký hơn chữ *không* nằm xa phía sau. BERT giỏi nhận ra từ nào hay đi với nhau, còn suy luận từ "không bao giờ quay lại" ngược về "vậy là dở" thì yếu. Khen chê có phủ định là chỗ luôn phải thử riêng.

**Câu 3.** Đoán khen hay chê. Muốn biết câu nói về giá hay về giao hàng, chỉ cần thấy vài từ khóa như *shipper*, *nghìn*, nên đếm từ đã làm tốt. Còn khen chê nằm ở cách nói: "chờ hơn 40 phút" không có chữ nào xấu mà vẫn là chê. Phải hiểu nghĩa cả câu mới đoán được, và đó là thứ PhoBERT mang sẵn.
````

```video
{
  "title": "Encoder-Only Transformers (like BERT) for RAG, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "GDN649X_acE",
  "searchQuery": "StatQuest with Josh Starmer Encoder-Only Transformers like BERT for RAG Clearly Explained",
  "length": "18:52",
  "lang": "en",
  "note": "Vì sao bỏ causal mask đi thì được một mô hình đọc hiểu, và dùng nó để tìm tài liệu ra sao."
}
```

```video
{
  "title": "BERT Neural Network - EXPLAINED!",
  "source": "CodeEmporium",
  "youtubeId": "xI0HHN5XKDo",
  "searchQuery": "CodeEmporium BERT Neural Network - EXPLAINED",
  "length": "11:37",
  "lang": "en",
  "note": "BERT được huấn luyện hai pha thế nào, từ đầu vào tới đầu ra."
}
```

```video
{
  "title": "Getting Started With Hugging Face in 15 Minutes | Transformers, Pipeline, Tokenizer, Models",
  "source": "AssemblyAI",
  "youtubeId": "QEaBAZQCtwE",
  "searchQuery": "AssemblyAI Getting Started With Hugging Face in 15 Minutes Transformers Pipeline Tokenizer Models",
  "length": "14:49",
  "lang": "en",
  "note": "Dạo một vòng thư viện `transformers`: pipeline, tokenizer, model, lưu và tải."
}
```

```video
{
  "title": "Nhận diện thực thể tên riêng trong văn bản - Named Entity Recognition with deeplearning",
  "source": "Phan Minh Toan",
  "youtubeId": "1nXC5YV-7-I",
  "searchQuery": "Phan Minh Toan Nhận diện thực thể tên riêng trong văn bản - Named Entity Recognition with deeplearning",
  "length": "32:22",
  "lang": "vi",
  "note": "Nhận diện tên riêng trong văn bản, từ nhãn BIO tới mô hình."
}
```

## Code thực hành

### Nhìn hai phía hơn nhìn một phía bao nhiêu?

Trước khi tin BERT, hãy thử ý tưởng của nó bằng thứ đơn giản nhất: đếm. Ta che từng chữ trong bình luận, rồi đoán nó bằng chữ đứng ngay trước, hoặc bằng cả chữ trước lẫn chữ sau:

```python title="Đoán chữ bị che bằng phép đếm"
import re
from collections import Counter

import numpy as np
import pandas as pd

d = pd.read_csv("data/binh-luan-quan-an.csv")
cau = [["<"] + re.findall(r"\w+", s.lower()) + [">"] for s in d.noi_dung]
thu_tu = np.random.default_rng(0).permutation(len(cau))
hoc, thi = thu_tu[:288], thu_tu[288:]  # 80% để đếm, 20% để thi

mot = Counter(w for i in hoc for w in cau[i])
cap = Counter(p for i in hoc for p in zip(cau[i], cau[i][1:]))
tu_dien = [w for w in mot if w not in "<>"]
u = np.array([mot[w] for w in tu_dien], dtype=float)
nen = u / u.sum()  # tần suất chung, cộng vào để không có số 0


def diem(truoc: str, sau: str) -> dict[str, np.ndarray]:
    trai = np.array([cap[truoc, w] for w in tu_dien]) + nen
    phai = np.array([cap[w, sau] for w in tu_dien]) + nen
    return {"không nhìn gì": u, "chữ trước": trai,
            "cả hai phía": trai * phai / u}


dung, so_cho = Counter(), 0
for i in thi:
    c = cau[i]
    for t in range(1, len(c) - 1):
        if c[t] not in mot:
            continue  # chữ chưa gặp bao giờ thì không cách nào đoán ra
        so_cho += 1
        for ten, s in diem(c[t - 1], c[t + 1]).items():
            dung[ten] += tu_dien[s.argmax()] == c[t]
print(f"{len(tu_dien)} chữ trong từ điển, thi ở {so_cho} chỗ")
for ten, k in dung.items():
    print(f"{ten:14s} đúng {k / so_cho:.1%}")
```

```output
887 chữ trong từ điển, thi ở 541 chỗ
không nhìn gì  đúng 3.0%
chữ trước      đúng 11.3%
cả hai phía    đúng 18.1%
```

Phép chia cho `u` là [công thức Bayes](/lesson/xac-suat-va-bayes): xác suất của chữ $w$ khi biết hai bên tỉ lệ với $P(w \mid a)\,P(b \mid w)$, với $a$ là chữ đứng trước và $b$ là chữ đứng sau. Chỉ thêm một chữ phía sau mà số câu đúng tăng rõ. BERT nhìn cả câu ở cả hai phía.

### Chuẩn bị bài điền chỗ trống

```python title="Che theo tỉ lệ 80, 10, 10"
import numpy as np

CLS, SEP, MASK, PAD = 0, 1, 2, 3  # token đặc biệt, không bao giờ che


def che(ids: np.ndarray, V: int, rng: np.random.Generator,
        ti_le: float = 0.15) -> tuple[np.ndarray, np.ndarray]:
    """ids: (n, T). Trả về câu đã che và nhãn, -100 là không chấm."""
    chon = (rng.random(ids.shape) < ti_le) & (ids > PAD)
    nhan = np.where(chon, ids, -100)
    u, vao = rng.random(ids.shape), ids.copy()
    vao[chon & (u < 0.8)] = MASK
    bua = chon & (u >= 0.9)  # khoảng 0,8 tới 0,9 thì để nguyên
    vao[bua] = rng.integers(PAD + 1, V, bua.sum())
    return vao, nhan


chu = ["[CLS]", "[SEP]", "[MASK]", "[PAD]"] + (
    "anh ấy là một bác_sĩ giỏi , bệnh_nhân nào cũng quý").split()
so = {w: i for i, w in enumerate(chu)}
cau = [so[w] for w in "anh ấy là một bác_sĩ giỏi , bệnh_nhân nào cũng quý"
       .split()]
ids = np.array([[CLS] + cau + [SEP, PAD, PAD]])
rng = np.random.default_rng(5)
for _ in range(3):
    vao, nhan = che(ids, len(chu), rng)
    print(" ".join(chu[i] for i in vao[0]))
    print("   phải đoán:", [chu[i] for i in nhan[0] if i >= 0])

nhieu = rng.integers(4, 5000, (2000, 64))
vao, nhan = che(nhieu, 5000, rng)
chon = nhan >= 0
print(f"\n2.000 câu: chọn {chon.mean():.1%} số token, trong đó",
      f"thành [MASK] {(vao[chon] == MASK).mean():.0%},",
      f"giữ nguyên {(vao[chon] == nhan[chon]).mean():.0%}")
```

```output
[CLS] anh ấy là [MASK] bác_sĩ giỏi , [MASK] nào cũng quý [SEP] [PAD] [PAD]
   phải đoán: ['một', ',', 'bệnh_nhân']
[CLS] [MASK] ấy là một bác_sĩ giỏi , quý nào cũng quý [SEP] [PAD] [PAD]
   phải đoán: ['anh', 'bệnh_nhân']
[CLS] anh ấy [MASK] một bác_sĩ giỏi , bệnh_nhân nào cũng quý [SEP] [PAD] [PAD]
   phải đoán: ['là']

2.000 câu: chọn 15.1% số token, trong đó thành [MASK] 80%, giữ nguyên 10%
```

Nhãn $-100$ là quy ước của PyTorch: `cross_entropy` tự bỏ qua những vị trí đó, đúng như tổng trong (1) chỉ chạy trên $\mathcal{M}$.

### Hỏi PhoBERT

Từ đây các khối cần PyTorch và tải một mô hình vài trăm MB, nên trang web không chạy được. Bạn mở [Google Colab](https://colab.research.google.com), chạy `!pip install transformers pyvi` rồi dán vào. `pyvi` là một bộ tách từ tiếng Việt nhỏ gọn. Nhóm làm PhoBERT dùng bộ tách từ của VnCoreNLP, chính xác hơn nhưng cần cài Java.

```python no-run title="Điền chỗ trống với PhoBERT"
import torch
from pyvi import ViTokenizer
from transformers import AutoModelForMaskedLM, AutoTokenizer

TEN = "vinai/phobert-base"
tok = AutoTokenizer.from_pretrained(TEN)
model = AutoModelForMaskedLM.from_pretrained(TEN).eval()


def dien(cau: str, k: int = 5) -> str:
    """Dấu ___ là chỗ trống. Tách từ hai bên rồi hỏi mô hình."""
    cau = " <mask> ".join(ViTokenizer.tokenize(p)
                          for p in cau.split("___"))
    b = tok(cau, return_tensors="pt")  # input_ids: (1, T)
    cho = (b.input_ids[0] == tok.mask_token_id).nonzero()[0, 0]
    with torch.inference_mode():
        p = model(**b).logits[0, cho].softmax(-1)  # (64001,)
    top = p.topk(k)
    tu = tok.convert_ids_to_tokens(top.indices.tolist())
    return ", ".join(f"{w} {v:.0%}" for w, v in zip(tu, top.values))


print(tok.tokenize(ViTokenizer.tokenize("Tôi là sinh viên năm nhất")))
for cau in ("Anh ấy là một ___ giỏi, bệnh nhân nào cũng quý.",
            "Anh ấy là một ___ giỏi, học sinh nào cũng quý.",
            "Trời mưa to nên tôi mang theo ___.",
            "Phở ở đây ___ lắm, tôi sẽ quay lại.",
            "Phở ở đây ___ lắm, tôi không bao giờ quay lại."):
    print(cau, "\n   ", dien(cau))
```

```output
['Tôi', 'là', 'sinh_viên', 'năm', 'nhất']
Anh ấy là một ___ giỏi, bệnh nhân nào cũng quý. 
    bác_sĩ 70%, bác_sỹ 10%, thầy_thuốc 3%, y_tá 1%, người 1%
Anh ấy là một ___ giỏi, học sinh nào cũng quý. 
    giáo_viên 48%, thầy_giáo 34%, học_sinh 4%, thầy 2%, người 2%
Trời mưa to nên tôi mang theo ___. 
    áo_mưa 39%, nước 5%, " 3%, được 3%, đồ_đạc 2%
Phở ở đây ___ lắm, tôi sẽ quay lại. 
    ngon 95%, tuyệt 1%, nhiều 1%, thơm 1%, cay 0%
Phở ở đây ___ lắm, tôi không bao giờ quay lại. 
    ngon 85%, tuyệt 2%, cay 2%, đặc_biệt 2%, nhiều 2%
```

Hai câu đầu giống hệt nhau cho tới sau chỗ trống, vậy mà đáp án đổi hẳn. Hai câu cuối cho thấy giới hạn của nó: chữ *không* nằm xa thì bị ngó lơ.

### Đóng băng: PhoBERT làm máy đổi câu thành vector

```python no-run title="Vector câu rồi hồi quy logistic"
import numpy as np
import pandas as pd
import torch
from pyvi import ViTokenizer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from transformers import AutoModel, AutoTokenizer

TEN = "vinai/phobert-base"
tok = AutoTokenizer.from_pretrained(TEN)
model = AutoModel.from_pretrained(TEN).eval()
d = pd.read_csv("data/binh-luan-quan-an.csv")
cau = [ViTokenizer.tokenize(s) for s in d.noi_dung]


@torch.inference_mode()
def vector_cau(cau: list[str], lo: int = 32) -> np.ndarray:
    """Trung bình các token thật, công thức (2). Trả về (n, 768)."""
    H = []
    for i in range(0, len(cau), lo):
        b = tok(cau[i:i + lo], padding=True, truncation=True,
                max_length=64, return_tensors="pt")
        h = model(**b).last_hidden_state  # (lô, T, 768)
        m = b.attention_mask.unsqueeze(-1)  # (lô, T, 1)
        H.append((h * m).sum(1) / m.sum(1))
    return torch.cat(H).numpy()


H = vector_cau(cau)
cv = StratifiedKFold(5, shuffle=True, random_state=0)
dem = make_pipeline(TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True),
                    LogisticRegression(C=10, max_iter=2000))
bert = make_pipeline(StandardScaler(),
                     LogisticRegression(C=0.01, max_iter=2000))
print("H:", H.shape)
for cot in ("khen", "khia_canh"):
    a = cross_val_score(dem, d.noi_dung, d[cot], cv=cv).mean()
    b = cross_val_score(bert, H, d[cot], cv=cv).mean()
    print(f"{cot:10s} TF-IDF {a:.1%}   PhoBERT đóng băng {b:.1%}")
```

```output
H: (360, 768)
khen       TF-IDF 61.7%   PhoBERT đóng băng 83.9%
khia_canh  TF-IDF 74.7%   PhoBERT đóng băng 81.9%
```

### Tinh chỉnh cả mô hình

Vòng lặp này không có gì mới so với [bài PyTorch](/lesson/pytorch-va-training-loop). Chỉ có learning rate rất nhỏ, vài bước đầu tăng dần (warmup) rồi giảm về 0:

```python no-run title="Tinh chỉnh PhoBERT trên 288 bình luận"
import numpy as np
import pandas as pd
import torch
import torch.nn.functional as F
from pyvi import ViTokenizer
from sklearn.model_selection import StratifiedKFold
from transformers import (AutoModelForSequenceClassification,
                          AutoTokenizer)

TEN, SO_VONG, LO = "vinai/phobert-base", 6, 16
tok = AutoTokenizer.from_pretrained(TEN)
d = pd.read_csv("data/binh-luan-quan-an.csv")
cau = np.array([ViTokenizer.tokenize(s) for s in d.noi_dung], dtype=object)
y = torch.tensor(d.khen.to_numpy()).long()


def dong_goi(i: np.ndarray) -> dict[str, torch.Tensor]:
    return tok(list(cau[i]), padding=True, truncation=True, max_length=64,
               return_tensors="pt")


chia = StratifiedKFold(5, shuffle=True, random_state=0)
hoc, thi = next(chia.split(cau, y))  # phần thứ nhất: 288 học, 72 thi
torch.manual_seed(0)
# Lớp cuối 2 đầu ra được khởi tạo mới, phần còn lại lấy từ PhoBERT
model = AutoModelForSequenceClassification.from_pretrained(
    TEN, num_labels=2)
opt = torch.optim.AdamW(model.parameters(), lr=3e-5, weight_decay=0.01)
tong = SO_VONG * -(-len(hoc) // LO)  # tổng số bước
lich = torch.optim.lr_scheduler.LambdaLR(
    opt, lambda s: min(1, (s + 1) / (0.1 * tong)) * (1 - s / tong))
rng = np.random.default_rng(0)
print(f"{sum(p.numel() for p in model.parameters()):,} tham số được học")
for vong in range(SO_VONG):
    model.train()
    thu_tu, mat = rng.permutation(hoc), []
    for k in range(0, len(hoc), LO):
        i = thu_tu[k:k + LO]
        loss = F.cross_entropy(model(**dong_goi(i)).logits, y[i])
        opt.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step()
        lich.step()
        mat.append(loss.item())
    model.eval()
    with torch.inference_mode():
        doan = model(**dong_goi(thi)).logits.argmax(1)
    print(f"vòng {vong + 1}: loss {np.mean(mat):.3f}, "
          f"đúng {(doan == y[thi]).float().mean():.1%}")
```

```output
134,999,810 tham số được học
vòng 1: loss 0.677, đúng 69.4%
vòng 2: loss 0.594, đúng 83.3%
vòng 3: loss 0.399, đúng 90.3%
vòng 4: loss 0.241, đúng 88.9%
vòng 5: loss 0.157, đúng 88.9%
vòng 6: loss 0.118, đúng 90.3%
```

Mỗi lần chia chỉ có 72 câu để thi, một câu đã đáng 1,4 điểm phần trăm, nên đừng vội tin con số 90,3%. Mình chạy đủ năm phần, rồi làm y như vậy cho việc thứ hai là đoán bình luận nói về khía cạnh nào trong năm loại:

| Cách làm | Khen hay chê | Khía cạnh nào |
|---|---|---|
| Đoán bừa | 50% | 20% |
| Đếm từ (TF-IDF) rồi logistic | 61,7% | 74,7% |
| PhoBERT đóng băng rồi logistic | 83,9% | 81,9% |
| Tinh chỉnh PhoBERT, 6 vòng | 89,7% | 79,7% |
| Tinh chỉnh PhoBERT, 12 vòng | không đo | 84,7% |

Đọc bảng này kỹ một chút, vì nó không đơn giản là "mô hình to hơn thì thắng":

- **Khía cạnh thì đếm từ đã khá.** Cả 13 câu có chữ *nhân viên* đều nói về phục vụ, cả 8 câu có *shipper* đều nói về giao hàng. Khen chê mới khó: chữ *ngon* có trong 12 câu, đúng 6 câu khen và 6 câu chê, kiểu "Đồ ăn không ngon như quảng cáo, thất vọng". Đây là chỗ hiểu ngữ cảnh đáng tiền.
- **6 vòng là quá ít cho việc năm loại.** Lớp cuối phải học từ con số 0, mà mỗi loại chỉ có chừng 58 câu. Hết vòng 6, loss trên tập học vẫn còn 0,56 tới 0,87, tức mô hình chưa học xong, và nó thua cả bản đóng băng. Cho học 12 vòng thì vượt lên.
- **Nhưng đừng tuyên bố thắng lớn.** 84,7% so với 81,9% là hơn 10 câu trên 360. Điểm của năm phần trải từ 77,8% tới 90,3%, dao động còn to hơn khoảng cách đó. Mình lại chọn số 12 *sau khi* đã xem kết quả của 6 vòng trên chính năm phần này, nên con số hơi lạc quan. Muốn chắc thì cần một tập thi để riêng.

Lời khuyên rút ra: bắt đầu bằng **đóng băng**. Nó chỉ cần chạy PhoBERT đúng một lượt, vài giây là xong, và đã lấy được phần lớn lợi ích. Tinh chỉnh khi bạn thật sự cần thêm vài điểm và có tập thi đủ lớn để thấy vài điểm đó.

Còn chuyện tách từ có đáng công không? Mình bỏ bước đó ở cả lúc học lẫn lúc thi: bản đóng băng tụt từ 83,9% xuống 79,2%, bản tinh chỉnh từ 89,7% xuống 86,4%.

### Trích thực thể từ nhãn BIO

Mô hình NER trả về một nhãn cho mỗi token. Gom chúng thành thực thể, rồi chấm theo cả cụm:

```python title="Từ nhãn BIO tới F1 theo thực thể"
ThucThe = tuple[str, int, int]  # loại, đầu, cuối (không tính cuối)


def gom(nhan: list[str]) -> set[ThucThe]:
    """Gom các nhãn B-, I- liền nhau thành thực thể."""
    ra, dau, loai = set(), 0, ""
    for i, n in enumerate([*nhan, "O"]):  # thêm O để chốt cụm cuối
        if loai and n != f"I-{loai}":
            ra.add((loai, dau, i))
            loai = ""
        if n.startswith("B-"):
            dau, loai = i, n[2:]
    return ra


tu = "Chị Trần Thu Hà đặt bàn ở Quận 3 lúc 19 giờ".split()
that = "O B-PER I-PER I-PER O O O B-LOC I-LOC O B-TIME I-TIME".split()
bo_sot = "O B-PER I-PER O O O O B-LOC I-LOC O O O".split()
toan_o = ["O"] * len(tu)
print("đáp án:", [(l, " ".join(tu[a:b])) for l, a, b in
                  sorted(gom(that), key=lambda e: e[1])])
for ten, doan in (("mô hình", bo_sot), ("toàn O", toan_o)):
    dung_token = sum(a == b for a, b in zip(that, doan)) / len(tu)
    A, B = gom(that), gom(doan)
    f1 = 2 * len(A & B) / (len(A) + len(B))
    print(f"{ten:8s} đúng {dung_token:.0%} số token, F1 thực thể {f1:.2f}")
```

```output
đáp án: [('PER', 'Trần Thu Hà'), ('LOC', 'Quận 3'), ('TIME', '19 giờ')]
mô hình  đúng 75% số token, F1 thực thể 0.40
toàn O   đúng 42% số token, F1 thực thể 0.00
```

Mô hình thiếu chữ *Hà* trong tên và bỏ sót giờ hẹn, vậy mà vẫn được 75% số token. Chấm theo thực thể thì chỉ còn 0,40, vì một cái tên thiếu chữ bị tính là sai cả cụm. Nghe khắt khe, nhưng hợp đồng ghi thiếu một chữ trong tên thì đúng là sai thật. Còn kẻ đoán bừa toàn `O` vẫn đúng 42% số token, và lộ mặt ngay ở cột F1.

## Bẫy thường gặp trong production

### Bộ tách token xóa mất dấu tiếng Việt

Nhiều mô hình "đa ngôn ngữ" bản *uncased* chuyển hết về chữ thường và **bỏ luôn dấu**. Đây là một mô hình chấm sao bình luận khá nổi tiếng trên Hub:

```python no-run title="Nhìn tận mắt tokenizer làm gì với tiếng Việt"
from transformers import AutoTokenizer

tok = AutoTokenizer.from_pretrained(
    "nlptown/bert-base-multilingual-uncased-sentiment")
print(tok.tokenize("bò bơ bố bỏ"))
print(tok.tokenize("Nhân viên dễ thương"))
```

```output
['bo', 'bo', 'bo', 'bo']
['nhan', 'vien', 'de', 'thuong']
```

*Bò*, *bơ*, *bố*, *bỏ* thành một. Mô hình không báo lỗi gì, chỉ đoán kém: trên 360 bình luận của bài này nó chỉ đúng 64%. Việc đầu tiên khi thử một mô hình mới là in kết quả của `tokenize` ra và đọc.

### Lúc học thì tách từ, lúc phục vụ thì quên

Đội dữ liệu tách từ trước khi huấn luyện. Đội backend không biết, gửi thẳng câu gốc vào API. Không có lỗi nào hiện ra, chỉ là điểm thấp hơn lúc thử nghiệm. Hãy để bước tách từ nằm **trong** hàm dự đoán, đi cùng mô hình thành một gói, và ghi rõ phiên bản bộ tách từ.

### Văn bản dài bị cắt cụt trong im lặng

PhoBERT chỉ đọc được 256 token. Với `truncation=True`, phần sau bị bỏ mà không ai hay. Một email khiếu nại kể lể ba đoạn rồi mới nói điều quan trọng ở cuối thì mô hình chỉ đọc phần kể lể. Hãy đếm xem bao nhiêu phần trăm văn bản của bạn vượt giới hạn. Nếu nhiều, cắt thành đoạn chồng nhau, chấm từng đoạn rồi gộp lại.

### Tải mô hình về là đang tải code về

File trọng số kiểu cũ (`.bin`, `.pt`, `.pkl`) dùng định dạng pickle của Python, và mở một file pickle có thể chạy code bất kỳ bên trong nó. PyTorch bản mới mặc định từ chối mở kiểu đó. Hãy ưu tiên file `.safetensors`, chỉ chứa số. Tham số `trust_remote_code=True` cũng nguy hiểm tương tự: nó cho phép chạy code do người đăng mô hình viết. Chỉ bật khi bạn đã đọc code đó.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "chon-ho",
    "prompt": "Cần gán một trong 8 phòng ban cho 200.000 email tiếng Việt mỗi ngày, có 5.000 email đã gán sẵn, máy chủ chỉ có CPU. Bắt đầu bằng gì?",
    "options": [
      { "text": "Gọi một LLM lớn qua API cho từng email, kèm mô tả 8 phòng ban trong câu lệnh", "explanation": "Làm được, nhưng trả tiền cho 200.000 lần gọi mỗi ngày và chậm hơn nhiều, trong khi đã có sẵn 5.000 mẫu để dạy một mô hình nhỏ." },
      { "text": "TF-IDF với hồi quy logistic làm mốc, rồi so với PhoBERT đóng băng hoặc tinh chỉnh", "explanation": "Đúng. Mốc rẻ cho biết bài toán khó tới đâu. Nếu PhoBERT hơn hẳn thì mới đáng trả thêm chi phí chạy, và cả hai đều chạy được trên CPU.", "correct": true },
      { "text": "Huấn luyện một BERT mới từ đầu trên 5.000 email để nó hiểu đúng ngôn ngữ của công ty", "explanation": "5.000 email quá ít để học một ngôn ngữ. Lợi ích của BERT nằm ở chỗ nó đã đọc hàng chục GB văn bản trước đó." },
      { "text": "Dùng GPT nhỏ rồi bắt nó viết tiếp tên phòng ban", "explanation": "Được, nhưng đây là việc đọc và phân loại, encoder hợp hơn và nhanh hơn ở cùng cỡ mô hình." }
    ]
  },
  {
    "id": "padding",
    "prompt": "Cùng một câu, gửi một mình thì ra vector A, gửi chung lô với một câu rất dài thì ra vector B khác hẳn. Code lấy `h.mean(dim=1)`. Lỗi ở đâu?",
    "options": [
      { "text": "Dropout còn bật nên mỗi lần chạy cho một kết quả khác", "explanation": "Dropout làm mọi lần chạy đều khác nhau, kể cả khi gửi một mình hai lần. Ở đây khác biệt chỉ xuất hiện khi đổi lô." },
      { "text": "Self-attention cho phép câu này nhìn sang câu khác trong cùng lô", "explanation": "Các câu trong lô được tính riêng. Attention chỉ chạy trong một câu." },
      { "text": "Trung bình đã tính cả những token đệm thêm vào cho đủ độ dài", "explanation": "Đúng. Câu ngắn nằm cạnh câu dài thì phần lớn là token đệm. Phải nhân với attention mask rồi chia cho số token thật, như công thức (2).", "correct": true },
      { "text": "Tokenizer cắt câu khác đi khi chạy theo lô", "explanation": "Tokenizer cắt từng câu độc lập. Chỉ số token đệm thêm vào là thay đổi." }
    ]
  },
  {
    "id": "lr",
    "prompt": "Tinh chỉnh PhoBERT với learning rate `1e-3`. Loss kẹt quanh 0,69 với bài toán hai lớp cân bằng. Hiểu thế nào?",
    "options": [
      { "text": "Bước quá lớn phá hỏng trọng số đã học, giờ chỉ đoán bừa", "explanation": "Đúng. $\\log 2 \\approx 0{,}69$ là loss của kẻ tung đồng xu. Hạ learning rate xuống khoảng 2e-5 tới 5e-5 và thêm vài bước warmup.", "correct": true },
      { "text": "Dữ liệu quá ít nên phải thu thập thêm nhãn", "explanation": "Cùng lượng dữ liệu đó, learning rate nhỏ học được. Phải loại trừ nguyên nhân rẻ tiền này trước." },
      { "text": "Mô hình đã học xong, 0,69 là loss thấp nhất có thể", "explanation": "Loss thấp nhất là 0. Con số 0,69 trùng với đoán đều hai lớp nên phải nghi ngờ." },
      { "text": "Cần thêm lớp ẩn vào phần đầu ra để mô hình đủ mạnh", "explanation": "135 triệu tham số là quá đủ. Vấn đề nằm ở tối ưu, không phải ở sức chứa." }
    ]
  },
  {
    "id": "ner",
    "prompt": "Mô hình NER báo accuracy 96% theo token, nhưng nhân viên than là tên khách sai liên tục. Nên xem gì?",
    "options": [
      { "text": "Tăng số vòng huấn luyện cho tới khi accuracy đạt 99%", "explanation": "Đang nhìn sai thước đo thì tối ưu thêm cũng không giúp được người dùng." },
      { "text": "Đổi sang nhãn không có `B-` để mô hình đỡ phải phân biệt", "explanation": "Bỏ `B-` thì hai tên đứng sát nhau sẽ dính làm một, càng khó dùng." },
      { "text": "Không sao, nhân viên chỉ nhớ những lần sai", "explanation": "96% có thể chủ yếu tới từ token `O`. Lời than của người dùng là dữ liệu, hãy kiểm tra." },
      { "text": "F1 theo cả thực thể, tính riêng cho từng loại tên, địa chỉ, ngày giờ", "explanation": "Đúng. Phần lớn token là `O` nên accuracy luôn đẹp. F1 theo thực thể đếm đúng thứ nhân viên cần: trọn vẹn một cái tên.", "correct": true }
    ]
  }
]
```

### Bài tập

Bạn nhận được `H` là đầu ra của BERT, `mask` là attention mask. Hãy viết `trung_binh(H, mask)` theo công thức (2) mà không dùng vòng lặp.

- `H`: $(n \times T \times d)$. `mask`: $(n \times T)$ gồm 0 và 1. Kết quả: $(n \times d)$.

Sau đó chứng minh bằng số rằng thêm token đệm vào không làm đổi kết quả của bạn, nhưng làm đổi kết quả của `H.mean(axis=1)`.

````solution title="Lời giải"
Thêm một chiều vào `mask` để nó nhân được với từng thành phần của vector.

```python title="Trung bình có mặt nạ"
import numpy as np


def trung_binh(H: np.ndarray, mask: np.ndarray) -> np.ndarray:
    m = mask[..., None]  # (n, T, 1)
    return (H * m).sum(axis=1) / m.sum(axis=1)


rng = np.random.default_rng(0)
H = rng.normal(size=(3, 5, 8))
mask = np.array([[1, 1, 1, 0, 0], [1, 1, 1, 1, 1], [1, 1, 0, 0, 0]])
A = trung_binh(H, mask)

dem = rng.normal(size=(3, 7, 8))  # đệm thêm 7 token, vector là rác
H2 = np.concatenate([H, dem], axis=1)
mask2 = np.concatenate([mask, np.zeros((3, 7), dtype=int)], axis=1)
print("có mặt nạ, đệm thêm vẫn y hệt:",
      np.allclose(A, trung_binh(H2, mask2)))
print("không mặt nạ, đệm thêm vẫn y hệt:",
      np.allclose(H.mean(axis=1), H2.mean(axis=1)))
```

```output
có mặt nạ, đệm thêm vẫn y hệt: True
không mặt nạ, đệm thêm vẫn y hệt: False
```

Token đệm vẫn có vector đầu ra như ai, và vector đó không bằng 0. Vì vậy "cộng vào cũng chẳng sao" là sai.
````

Luyện thêm có chấm tự động: [che từ để học](/practice/mat-na-mlm), [tách từ tiếng Việt](/practice/tach-tu-dai-nhat), [gom nhãn BIO](/practice/gom-bio). Tiếp theo là cách làm việc với những mô hình bạn không tải về mà gọi qua mạng: [prompt và API của LLM](/lesson/prompt-va-llm-api).
