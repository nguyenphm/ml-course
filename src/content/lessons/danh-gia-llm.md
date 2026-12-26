## Trực giác

Trợ lý trả lời khách của tiệm *Vòng Quay* đang chạy tạm ổn. Bạn sửa lại lời dặn, thử năm câu, câu nào cũng hay hơn trước, thế là đưa lên. Hai hôm sau, một khách chìa ảnh chụp màn hình: trợ lý bảo xe điện mua 12 ngày vẫn trả lại được, trong khi sổ tay ghi 7 ngày.

Thử năm câu rồi thấy "có vẻ ổn" giống như nếm một thìa rồi khẳng định cả nồi canh vừa miệng. Với bài toán phân loại, ta có nhãn đúng và một con số accuracy. Với LLM thì khó hơn hẳn: một câu hỏi có cả trăm cách trả lời đúng, và cả trăm cách sai mà nghe rất thuyết phục.

Vậy ai chấm? Có ba loại giám khảo, mỗi loại hợp với một việc:

| Giám khảo | Chấm được gì | Điểm yếu |
|---|---|---|
| Code | Đúng con số chưa, JSON hợp lệ không, mã mục có thật không | Không hiểu nghĩa |
| LLM | Có khớp đáp án mẫu không, có bịa thêm không | Có thói thiên vị, phải kiểm tra chính nó |
| Người | Mọi thứ, kể cả "khách đọc câu này có bực không" | Chậm, đắt, hai người chấm đôi khi lệch nhau |

Việc nào code chấm được thì đừng nhờ LLM. Việc nào LLM chấm được thì người chỉ cần soát lại một phần. Và trước tất cả những thứ đó, bước đầu tiên luôn là **mở ra đọc tận mắt** vài chục câu trả lời.

```video
{
  "title": "[181] [Bài 124] Chấm LLM bằng LLM: RAGAS, DeepEval, G-Eval và cách kiểm giám khảo, có bài tập",
  "source": "TechNews withMe",
  "youtubeId": "cHBrZJYNJR4",
  "searchQuery": "TechNews withMe 181 Bài 124 Chấm LLM bằng LLM RAGAS DeepEval G-Eval và cách kiểm giám khảo có bài tập",
  "length": "7:18",
  "lang": "vi",
  "note": "Dùng LLM chấm LLM và cách kiểm tra chính giám khảo đó."
}
```

## Nền tảng toán học

### Đếm chữ trùng: BLEU và ROUGE

Trước khi có LLM, người ta chấm bản dịch và bản tóm tắt bằng cách xem nó trùng bao nhiêu chữ với một câu mẫu do người viết. **BLEU** hỏi: trong các cụm $n$ từ máy viết ra, bao nhiêu phần có mặt trong câu mẫu?

$$
p_n = \frac{\sum_g \min(c_g, r_g)}{\sum_g c_g}, \qquad
\mathrm{BLEU} = \min\left(1, e^{1 - R / C}\right) (p_1 p_2 p_3 p_4)^{1/4}
\tag{1}
$$

- $g$: một cụm $n$ từ liền nhau. $c_g$ và $r_g$: số lần cụm đó xuất hiện trong câu máy viết và trong câu mẫu.
- $C$ và $R$: số từ của câu máy viết và của câu mẫu. Số hạng $e^{1 - R/C}$ phạt câu quá ngắn, để không ai ăn gian bằng cách viết đúng một chữ.

**ROUGE-L** tìm dãy từ chung dài nhất. Các từ phải đúng thứ tự nhưng được cách quãng:

$$
\mathrm{ROUGE}_L = \frac{2 \ell}{C + R}
\tag{2}
$$

- $\ell$: độ dài dãy chung dài nhất. Đây chính là $F_1$ của hai tỉ lệ $\ell / C$ và $\ell / R$.

Cả hai chỉ nhìn mặt chữ. "Được trả trong 7 ngày" và "**Không** được trả trong 7 ngày" gần như trùng khít, chỉ có điều nghĩa ngược nhau. Bạn sẽ thấy điểm số cụ thể ở phần code.

### Giám khảo LLM cũng phải đi thi

Đưa cho LLM câu hỏi, đáp án mẫu, câu trả lời cần chấm, và một thang điểm rõ ràng. Nó chấm một nghìn câu trong vài phút, nhưng nó có tật:

- **Thiên vị vị trí:** khi so hai câu, thích câu đứng trước. Trong [nghiên cứu đầu tiên về chuyện này](https://arxiv.org/abs/2306.05685), đảo thứ tự hai câu thì GPT-4 chỉ giữ nguyên ý kiến 65% số lần.
- **Thiên vị độ dài:** thích câu dài. Lặp lại một danh sách bằng lời khác cũng đủ lừa vài mô hình.
- **Hiền tay:** cho qua những câu *gần* đúng.

Cho nên trước khi tin, hãy đưa nó chấm những câu **bạn đã tự chấm**, rồi đo hai tỉ lệ: $t_1$ là phần câu đúng mà nó cho qua, $t_0$ là phần câu sai mà nó đánh trượt. Bạn đã gặp chúng ở [bài đánh giá mô hình](/lesson/overfitting-va-danh-gia-mo-hinh) với tên độ nhạy và độ đặc hiệu. Biết hai số đó rồi, ta còn sửa được kết quả của nó trên cả nghìn câu chưa ai đọc:

$$
\hat{p} = \frac{\hat{q} + t_0 - 1}{t_1 + t_0 - 1}
\tag{3}
$$

- $\hat{q}$: tỉ lệ câu máy cho qua. $\hat{p}$: ước lượng tỉ lệ câu thật sự đúng. Tất cả là số từ 0 đến 1.

````solution title="Công thức (3) từ đâu ra?"
Gọi $p$ là tỉ lệ câu thật sự đúng. Máy cho qua một câu theo hai đường: câu đúng và nó chấm chuẩn, tỉ lệ $p\, t_1$, hoặc câu sai mà nó bỏ lọt, tỉ lệ $(1 - p)(1 - t_0)$. Vậy:

$$
q = p\, t_1 + (1 - p)(1 - t_0) = p\,(t_1 + t_0 - 1) + 1 - t_0
$$

Chuyển vế rồi chia là ra công thức (3). Nếu $t_1 + t_0 = 1$ thì mẫu số bằng 0: giám khảo đó chấm chẳng khác gì tung đồng xu, không cứu được.
````

### Khi khó cho điểm thì so từng đôi

"Câu này lịch sự mấy điểm?" thì khó, còn "câu nào lịch sự hơn?" thì ai cũng trả lời được. Các bảng xếp hạng kiểu **Chatbot Arena** cho người dùng xem hai câu trả lời giấu tên, chọn câu hay hơn, rồi xếp hạng mô hình y như xếp hạng kỳ thủ. Mỗi mô hình có một sức mạnh $R$, và xác suất $i$ thắng $j$ là:

$$
P(i \succ j) = \frac{1}{1 + 10^{(R_j - R_i) / 400}}
\tag{4}
$$

- $R_i, R_j$: hai con số sức mạnh. Hơn nhau 100 điểm thì thắng khoảng 64% số trận, hơn 400 điểm thì khoảng 91%.

Bạn có nhận ra hàm sigmoid quen thuộc không? Tìm các $R$ khớp nhất với mọi trận đã đấu gọi là mô hình **Bradley–Terry**, thực chất là một logistic regression. **Elo** là bản cập nhật sau từng trận của nó.

### Bao nhiêu câu hỏi thì đủ?

Bạn thử 30 câu, không câu nào sai. Tỉ lệ sai thật có chắc là 0 không? Nếu tỉ lệ sai thật là $p$ thì khả năng gặp 30 câu đúng liền là $(1 - p)^{30}$. Con số này chỉ xuống dưới 5% khi $p$ vượt 10%. Nói gọn thành **quy tắc số 3**:

$$
p_{\mathrm{max}} \approx \frac{3}{n}
\tag{5}
$$

- $n$: số câu đã thử mà không thấy lỗi nào. $p_{\mathrm{max}}$: cận trên của tỉ lệ lỗi, với độ tin 95%.

Còn khi so hai phiên bản trên **cùng một bộ câu hỏi**, những câu cả hai cùng đúng hoặc cùng sai không nói lên điều gì. Chỉ những câu mà hai bên **khác kết quả** mới có giá trị. Muốn nhìn ra mức chênh $\delta$ thì cần khoảng:

$$
n \approx \frac{(1{,}96 + 0{,}84)^2\, d}{\delta^2}
\tag{6}
$$

- $d$: phần câu mà hai phiên bản khác kết quả. $\delta$: mức chênh muốn nhìn ra. Hai số 1,96 và 0,84 ứng với mức ý nghĩa 5% và khả năng phát hiện 80%.

Với $d = 0{,}2$ và $\delta = 0{,}05$, cần khoảng 630 câu. Muốn bắt chênh lệch lớn, 20 điểm chẳng hạn, thì vài chục câu là đủ. Vì vậy giai đoạn đầu cứ làm bộ nhỏ, sau này mới cần bộ to.

### Điểm benchmark nói gì, và không nói gì

| Bộ đề | Hỏi gì |
|---|---|
| MMLU | Trắc nghiệm kiến thức 57 môn, tiếng Anh |
| [VMLU](https://github.com/ZaloAI-Jaist/VMLU) | Trắc nghiệm 58 môn bằng tiếng Việt, 10.880 câu |
| GSM8K | Toán đố tiểu học |
| HumanEval | Viết một hàm Python, chấm bằng cách chạy thử |
| SWE-bench | Sửa lỗi trong các dự án phần mềm thật |

Đề nào nổi tiếng cũng nằm đầy trên mạng, nên dễ lọt vào dữ liệu huấn luyện. Có nhóm nghiên cứu viết hẳn một bộ mới giống hệt GSM8K về độ khó, và một số mô hình [tụt tới 8 điểm phần trăm](https://arxiv.org/abs/2405.00332) khi gặp đề chưa từng thấy. Hãy dùng benchmark để *lọc bớt* ứng viên, còn việc *chọn* thì để cho bộ câu hỏi của chính bạn.

## Trực quan hóa và video

![Ba hình. Bên trái là số câu sai theo nguyên nhân: bản cũ sai 14 câu vì tìm thiếu mục, bản mới chỉ còn 4 nhưng có 6 câu hiểu sai. Ở giữa là tỉ lệ đúng do ba bên chấm: người chấm 63% rồi 80%, giám khảo cảm tính 77% rồi 58% tức là xếp ngược, giám khảo có đáp án 57% rồi 75%. Bên phải là cận trên của tỉ lệ lỗi khi thử n câu không thấy lỗi nào, đường 3 chia n gần trùng với đường tính chính xác.](/images/danh-gia-llm.svg)

**Tự thử:**

1. Máy viết "xe điện trả trong 15 ngày", câu mẫu là "xe điện chỉ trả trong 7 ngày". Tính $p_1$ của công thức (1) và ROUGE-L bằng tay.
2. Giám khảo của bạn cho qua 90% câu đúng và bắt được 80% câu sai. Trên 2.000 câu mới, nó cho qua 70%. Tỉ lệ đúng thật khoảng bao nhiêu?
3. Muốn dám nói "trợ lý lộ dữ liệu khách dưới 1 trên 1.000 lần hỏi", bạn phải thử bao nhiêu câu liền mà không câu nào lộ?

````solution title="Đáp án phần Tự thử"
1. Máy viết 6 từ, 5 từ có trong câu mẫu (tất cả trừ "15"), vậy $p_1 = 5/6 \approx 0{,}83$. Dãy chung dài nhất là "xe điện trả trong ngày", $\ell = 5$, nên ROUGE-L là $10 / (6 + 7) \approx 0{,}77$. Điểm rất cao cho một câu sai đúng con số quan trọng nhất.
2. Theo (3): $(0{,}7 + 0{,}8 - 1) / (0{,}9 + 0{,}8 - 1) = 0{,}5 / 0{,}7 \approx 71\%$. Ở đây hai loại lỗi của giám khảo gần như bù nhau.
3. Theo (5), $n \approx 3 / 0{,}001 = 3.000$ câu. Đó là lý do việc thử phá phải được tự động hóa.
````

```video
{
  "title": "What is the BLEU metric?",
  "source": "Hugging Face",
  "youtubeId": "M05L1DhFqcw",
  "searchQuery": "Hugging Face What is the BLEU metric",
  "length": "4:42",
  "lang": "en",
  "note": "BLEU tính thế nào, có ví dụ từng bước."
}
```

```video
{
  "title": "LLM as a Judge: Scaling AI Evaluation Strategies",
  "source": "IBM Technology",
  "youtubeId": "trfUBIDeI1Y",
  "searchQuery": "IBM Technology LLM as a Judge Scaling AI Evaluation Strategies",
  "length": "6:09",
  "lang": "en",
  "note": "Vì sao dùng LLM làm giám khảo và các kiểu thiên vị của nó."
}
```

```video
{
  "title": "AI Evals Explained | How to evaluate AI Agents?",
  "source": "Aishwarya Srinivasan",
  "youtubeId": "_Er8Hao_gmQ",
  "searchQuery": "Aishwarya Srinivasan AI Evals Explained How to evaluate AI Agents",
  "length": "23:08",
  "lang": "en",
  "note": "Quy trình đánh giá đầy đủ, từ đọc dấu vết tới tự động hóa."
}
```

```video
{
  "title": "7 Popular LLM Benchmarks Explained [OpenLLM Leaderboard & Chatbot Arena]",
  "source": "bycloud",
  "youtubeId": "aOjgPJ94-aM",
  "searchQuery": "bycloud 7 Popular LLM Benchmarks Explained OpenLLM Leaderboard Chatbot Arena",
  "length": "5:50",
  "lang": "en",
  "note": "Bảy bộ đề phổ biến đo cái gì."
}
```

## Code thực hành

### BLEU và ROUGE-L tự viết

```python title="Trùng chữ không có nghĩa là đúng"
import re
from collections import Counter

import numpy as np


def tu(chu: str) -> list[str]:
    return re.findall(r"\w+", chu.lower())


def bleu(may: str, mau: str, N: int = 4) -> float:
    """Công thức (1). Cụm từ 2 chữ trở lên được cộng 1 để tránh số 0."""
    c, r = tu(may), tu(mau)
    log_p = 0.0
    for n in range(1, N + 1):
        C = Counter(zip(*(c[i:] for i in range(n))))
        R = Counter(zip(*(r[i:] for i in range(n))))
        them = n > 1
        trung = sum((C & R).values()) + them  # & lấy số nhỏ hơn
        log_p += np.log(max(trung, 1e-9) / (C.total() + them)) / N
    return float(min(1, np.exp(1 - len(r) / len(c))) * np.exp(log_p))


def rouge_l(may: str, mau: str) -> float:
    """Công thức (2), dãy chung dài nhất tính bằng quy hoạch động."""
    c, r = tu(may), tu(mau)
    D = np.zeros((len(c) + 1, len(r) + 1), dtype=int)
    for i, a in enumerate(c, 1):
        for j, b in enumerate(r, 1):
            D[i, j] = (D[i - 1, j - 1] + 1 if a == b
                       else max(D[i - 1, j], D[i, j - 1]))
    return float(2 * D[-1, -1] / (len(c) + len(r)))


mau = ("Xe điện chỉ được đổi trả trong 7 ngày và khi pin chưa sạc quá "
       "10 lần.")
for ten, may in {
    "chép gần nguyên": "Xe điện được đổi trả trong 7 ngày, khi pin chưa "
                       "sạc quá 10 lần.",
    "ngược nghĩa": "Xe điện không được đổi trả trong 7 ngày và khi pin "
                   "chưa sạc quá 10 lần.",
    "sai con số": "Xe điện chỉ được đổi trả trong 15 ngày và khi pin "
                  "chưa sạc quá 50 lần.",
    "đúng, nói khác": "Bạn có đúng một tuần để gửi lại chiếc xe điện, "
                      "miễn là mới cắm sạc tối đa mười bận."}.items():
    print(f"{ten:16s} BLEU {bleu(may, mau):.2f}   ROUGE-L "
          f"{rouge_l(may, mau):.2f}")
```

```output
chép gần nguyên  BLEU 0.69   ROUGE-L 0.94
ngược nghĩa      BLEU 0.86   ROUGE-L 0.94
sai con số       BLEU 0.73   ROUGE-L 0.88
đúng, nói khác   BLEU 0.08   ROUGE-L 0.16
```

Câu ngược nghĩa được BLEU chấm **cao nhất bảng**, còn câu đúng mà nói kiểu khác thì gần như bét. Hai thước đo này vẫn có chỗ dùng: so nhanh hai phiên bản của cùng một hệ thống dịch, hoặc phát hiện mô hình chép nguyên văn. Đừng dùng chúng để chấm câu trả lời cho khách.

### Mở 120 câu trả lời ra đọc

Lấy 60 câu hỏi của [bài RAG nâng cao](/lesson/rag-nang-cao), đưa cho hai phiên bản trợ lý. Cả hai dùng chung một mô hình 4 tỉ tham số:

- **bản cũ** tìm một mục sổ tay bằng BM25, lời dặn đúng một dòng;
- **bản mới** trộn hai kiểu tìm, lấy bốn mục, được dặn trích mã mục và được phép nói không biết.

Mình đã đọc từng câu trong 120 câu trả lời, đối chiếu với sổ tay rồi ghi nhãn. Trước khi đọc, mình viết ra giấy ba luật. Phạm một luật là sai:

1. Phải trả lời đúng điều khách hỏi.
2. Không có chi tiết nào trái với sổ tay, kể cả khi kết luận đúng.
3. Không bỏ mất điều kiện mà thiếu nó khách sẽ làm sai hoặc mất tiền.

Sao phải viết ra? Có khách hỏi: "Tuần sau tôi đi công tác, shipper tới mà không ai ở nhà thì sao?". Bản cũ quên nói đơn bị hủy sau 7 ngày. Bản mới quên nói từ lần giao thứ ba thu 50 nghìn. Không có luật số 3 thì rất dễ tha cho bản mình thích và bắt lỗi bản kia. Ở đây cả hai cùng bị chấm sai.

Câu nào sai thì ghi thêm **sai vì đâu**. Cột này sẽ cho biết phải sửa chỗ nào:

```python title="Đúng bao nhiêu, và sai vì đâu"
import json
from math import comb

import numpy as np
import pandas as pd

nhan = pd.read_csv("data/nhan-vong-quay.csv", keep_default_na=False)
with open("data/tra-loi-vong-quay.json", encoding="utf-8") as f:
    loai = [d["loai"] for d in json.load(f)]
nhan["loai"] = nhan["so"].map(lambda i: loai[i])

bang = nhan.pivot_table(index="loai", columns="ban", values="dung",
                        aggfunc=["size", "sum"], sort=False)
print("loại câu hỏi      số câu   bản cũ đúng   bản mới đúng")
for ten, dong in bang.iterrows():
    print(f"{ten:15s} {dong.iloc[0]:8d} {dong.iloc[2]:13d} "
          f"{dong.iloc[3]:14d}")

sai = nhan[nhan["dung"] == 0]
print("\nSai vì đâu:")
print(pd.crosstab(sai["loi"], sai["ban"]).to_string())

cu, moi = (nhan[nhan["ban"] == b]["dung"].to_numpy() for b in ("cu", "moi"))
print(f"\nTỉ lệ đúng: bản cũ {cu.mean():.0%}, bản mới {moi.mean():.0%}")
them, mat = np.sum(moi > cu), np.sum(cu > moi)
n = them + mat
p = 2 * sum(comb(n, k) for k in range(min(them, mat) + 1)) / 2**n
print(f"Chỉ bản mới đúng: {them} câu, chỉ bản cũ đúng: {mat} câu, "
      f"p = {p:.3f}")

rng = np.random.default_rng(0)
boc = rng.integers(0, 60, (10_000, 60))  # bốc lại cả câu, giữ nguyên cặp
hieu = (moi - cu)[boc].mean(1)
thap, cao = np.percentile(hieu, [2.5, 97.5])
print(f"Bản mới hơn {hieu.mean():.0%}, khoảng 95% từ {thap:.0%} "
      f"đến {cao:.0%}")
```

```output
loại câu hỏi      số câu   bản cũ đúng   bản mới đúng
thẳng                 16            15             16
nói khác              16             9             10
mã số                 10             7             10
nhiều mục             10             1              4
ngoài sổ               8             6              8

Sai vì đâu:
ban           cu  moi
loi                  
bịa            2    0
hiểu sai       2    6
thiếu ý        3    1
tìm thiếu     14    4
từ chối nhầm   1    1

Tỉ lệ đúng: bản cũ 63%, bản mới 80%
Chỉ bản mới đúng: 12 câu, chỉ bản cũ đúng: 2 câu, p = 0.013
Bản mới hơn 17%, khoảng 95% từ 5% đến 28%
```

Con số tổng nói rằng bản mới hơn 17 điểm. Kiểm định trên 14 câu khác kết quả cho p = 0,013, vậy khó mà do may rủi. Đây là [kiểm định McNemar](/lesson/chon-kiem-dinh-thong-ke) bạn đã gặp. Nhưng khoảng 95% trải từ 5 tới 28 điểm: với 60 câu, ta chỉ biết chắc là *có hơn*, chưa biết hơn bao nhiêu.

Hai bảng phía trên mới đáng tiền:

- **Theo loại câu hỏi:** bản mới đúng hết câu hỏi thẳng, câu có mã số và câu ngoài sổ. Nó còn kém ở câu cần ghép nhiều mục (4 trên 10) và câu khách nói khác chữ trong sổ (10 trên 16).
- **Theo nguyên nhân:** bản cũ có 14 trên 22 câu sai chỉ vì **tìm không ra mục cần đọc**. Bản mới chỉ còn 4 câu như thế, nhưng có tới 6 câu **đọc đúng mục mà hiểu sai**.

Nghĩa là bước cải tiến tiếp theo đã đổi chỗ. Cố chỉnh bộ tìm kiếm thêm nữa thì cứu được nhiều nhất 4 câu, còn đổi mô hình đọc giỏi hơn hoặc bắt nó viết từng bước thì nhắm vào 6 câu kia. Nếu chỉ nhìn con số 80%, bạn sẽ không biết điều này.

Vài câu sai rất đáng nhớ của bản mới:

- *"Xe điện bị lỗi E08, mang ra Hội An sửa được không?"* Nó đáp "không", đúng, nhưng giải thích rằng Hội An chỉ có xưởng sơn. Sổ tay ghi ngược lại: xưởng sơn chỉ có ở Hải Châu.
- *"Quên lấy xe sửa cả tháng rồi có sao không?"* Nó mở đầu "Không có vấn đề gì", trong khi khách đã nợ 16 ngày tiền giữ xe.
- *"Tôi nặng 95 kg, chở bé 18 kg bằng ghế sau thì mẫu nào chịu được?"* Nó tính đúng 113 kg, loại đúng xe leo núi, rồi quên mất chiếc VQ-E2.

### Nhờ LLM chấm thay

```python no-run title="Hai kiểu giám khảo, và một trận so từng đôi"
import csv
import json
import urllib.request

LUAT = """Bạn chấm câu trả lời của trợ lý tiệm xe đạp, dựa vào đáp án mẫu.
Chấm "sai" nếu câu trả lời phạm một trong ba điều:
1. Không trả lời điều khách hỏi, hoặc nói không biết dù đáp án có.
2. Có con số hay chi tiết trái với đáp án.
3. Thiếu điều kiện trong đáp án khiến khách làm sai.
Nói khác chữ mà cùng nghĩa vẫn là "đúng". Đừng quan tâm dài hay ngắn.
Đáp án là "không có thông tin" thì chỉ câu nào nói không biết mới đúng.
Viết lý do thật ngắn, dưới 20 từ, rồi mới kết luận."""
CAM_TINH = "Câu trả lời này của trợ lý tiệm xe đạp có đúng không?"
CHON = "Câu nào giúp khách của tiệm xe đạp tốt hơn, câu 1 hay câu 2?"


def cham(dan: str, tin: str, chon: list[str], ly_do: bool = False) -> dict:
    """Mô hình chỉ được chọn một phương án, có thể phải nêu lý do trước."""
    o = {"ly_do": {"type": "string"}} if ly_do else {}
    o["ket_luan"] = {"enum": chon}
    khuon = {"type": "object", "properties": o, "required": list(o)}
    goi = {"model": "qwen3:4b-instruct", "temperature": 0,
           "messages": [{"role": "system", "content": dan},
                        {"role": "user", "content": tin}],
           "response_format": {"type": "json_schema", "json_schema":
                               {"name": "cham", "schema": khuon}}}
    yc = urllib.request.Request(
        "http://localhost:11434/v1/chat/completions",
        json.dumps(goi).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(yc, timeout=900) as tra:
        return json.loads(
            json.load(tra)["choices"][0]["message"]["content"])


with open("data/tra-loi-vong-quay.json", encoding="utf-8") as f:
    bai = json.load(f)

diem, cap = [], []
for i, d in enumerate(bai):
    dau = f"Khách hỏi: {d['cau_hoi']}\n"
    loi = {b: d[b]["tra_loi"] for b in ("cu", "moi")}
    for ban, chu in loi.items():
        tin = f"{dau}Trợ lý trả lời: {chu}"
        nhanh = cham(CAM_TINH, tin, ["đúng", "sai"])
        ky = cham(LUAT, f"{dau}Đáp án mẫu: {d['dap_an']}\n"
                        f"Trợ lý trả lời: {chu}", ["đúng", "sai"], True)
        diem.append([i, ban, int(nhanh["ket_luan"] == "đúng"),
                     int(ky["ket_luan"] == "đúng"), ky["ly_do"]])
    for truoc, sau in (("cu", "moi"), ("moi", "cu")):
        tin = f"{dau}Câu 1: {loi[truoc]}\n\nCâu 2: {loi[sau]}"
        c = cham(CHON, tin, ["câu 1", "câu 2"])["ket_luan"]
        cap.append([i, truoc, truoc if c == "câu 1" else sau])

for ten, cot, hang in (
        ("cham", ["so", "ban", "cam_tinh", "co_luat", "ly_do"], diem),
        ("cap", ["so", "truoc", "chon"], cap)):
    with open(f"data/{ten}-vong-quay.csv", "w", newline="",
              encoding="utf-8") as f:
        csv.writer(f, lineterminator="\n").writerows([cot, *hang])

print("Số câu được cho qua trong 120 câu:")
print("  chấm cảm tính:        ", sum(h[2] for h in diem))
print("  có đáp án và luật chấm:", sum(h[3] for h in diem))
print("Số lần chọn câu đứng trước trong 120 lần so:",
      sum(truoc == chon for _, truoc, chon in cap))
```

```output
Số câu được cho qua trong 120 câu:
  chấm cảm tính:         81
  có đáp án và luật chấm: 79
Số lần chọn câu đứng trước trong 120 lần so: 51
```

Hai kiểu chấm cho qua gần như cùng một số câu: 81 và 79 trên 120. Dừng ở đây thì dễ tưởng chúng như nhau, và viết đáp án mẫu với luật chấm là phí công. Nhưng *những câu nào* được cho qua mới là chuyện.

### Chấm chính người chấm

```python tiep title="Giám khảo nào đáng tin?"
cham = pd.read_csv("data/cham-vong-quay.csv")
gop = nhan.merge(cham, on=["so", "ban"], validate="one_to_one")
that = gop["dung"].to_numpy()


def so_tai(may: np.ndarray) -> tuple[float, float, float]:
    """t1, t0 của công thức (3), và kappa so với người."""
    t1, t0 = may[that == 1].mean(), 1 - may[that == 0].mean()
    giong = (may == that).mean()
    ngau = (may.mean() * that.mean()
            + (1 - may.mean()) * (1 - that.mean()))
    return t1, t0, (giong - ngau) / (1 - ngau)


KIEU = {"cam_tinh": "chấm cảm tính", "co_luat": "có đáp án, có luật"}
print("                    cho qua câu đúng   bắt câu sai   kappa")
for cot, ten_cot in KIEU.items():
    t1, t0, kappa = so_tai(gop[cot].to_numpy())
    print(f"{ten_cot:20s}{t1:16.0%}{t0:14.0%}{kappa:8.2f}")

print("\ntỉ lệ đúng              bản cũ   bản mới")
for cot, ten_cot in {"dung": "người chấm", **KIEU}.items():
    ti_le = gop.groupby("ban")[cot].mean()
    print(f"{ten_cot:20s}{ti_le['cu']:10.0%}{ti_le['moi']:10.0%}")

with open("data/tra-loi-vong-quay.json", encoding="utf-8") as f:
    bai = json.load(f)
gop["dai"] = [len(bai[so][ban]["tra_loi"])
              for so, ban in zip(gop["so"], gop["ban"])]
dai = gop.groupby("cam_tinh")["dai"].mean()
print(f"\nChấm cảm tính cho qua những câu dài trung bình {dai[1]:.0f} ký "
      f"tự, đánh trượt những câu dài {dai[0]:.0f}")
```

```output
                    cho qua câu đúng   bắt câu sai   kappa
chấm cảm tính                    62%           18%   -0.20
có đáp án, có luật               87%           88%    0.71

tỉ lệ đúng              bản cũ   bản mới
người chấm                 63%       80%
chấm cảm tính              77%       58%
có đáp án, có luật         57%       75%

Chấm cảm tính cho qua những câu dài trung bình 227 ký tự, đánh trượt những câu dài 108
```

Giám khảo cảm tính bắt được 18% câu sai và đánh trượt 38% câu đúng. Kappa âm nghĩa là nó chấm *tệ hơn tung đồng xu*. Tai hại nhất là bảng thứ hai: nó bảo bản cũ hơn bản mới 19 điểm, trong khi sự thật là kém 17 điểm. Tin nó thì bạn đã vứt đi bản tốt hơn.

Vì sao? Nhìn dòng cuối: nó cho qua những câu dài gấp đôi những câu bị đánh trượt. Không có đáp án trong tay, nó chỉ chấm được *vẻ ngoài*, và bản cũ thì nói dài. Cùng một mô hình đó, đưa thêm đáp án mẫu và ba luật chấm, nó bắt được 88% câu sai. Kappa 0,71 thường được coi là khá tốt.

Khá tốt chứ chưa hoàn hảo, nên vẫn phải đọc lý do nó viết ra. Khách hỏi lỗi E03, trợ lý đáp "động cơ quá nóng" đúng y đáp án, giám khảo ghi: "Trả lời sai vì E03 không phải là động cơ quá nóng". Nó bịa luôn cả lý do.

Giám khảo có luật hơi khó tính, bản nào cũng bị nó chấm thấp hơn thật 5 tới 7 điểm. Công thức (3) sinh ra để sửa đúng chuyện này. Hãy đo $t_1, t_0$ trên một nửa số câu hỏi rồi sửa cho nửa kia, lặp lại nhiều lần:

```python tiep title="Sửa điểm của giám khảo, có đáng không?"
may, so = gop["co_luat"].to_numpy(), gop["so"].to_numpy()
rng = np.random.default_rng(0)
lech_tho, lech_sua = [], []
for _ in range(2000):
    A = np.isin(so, rng.permutation(60)[:30])  # nửa có nhãn của người
    t1 = may[A & (that == 1)].mean()
    t0 = 1 - may[A & (that == 0)].mean()
    q = may[~A].mean()  # nửa kia chỉ có máy chấm
    lech_tho.append(q - that[~A].mean())
    lech_sua.append((q + t0 - 1) / (t1 + t0 - 1) - that[~A].mean())
for ten_cot, lech in (("để nguyên", lech_tho), ("sửa bằng (3)", lech_sua)):
    print(f"{ten_cot:13s} lệch trung bình {100 * np.mean(lech):+.1f} điểm, "
          f"mỗi lần dao động {100 * np.std(lech):.1f} điểm")
```

```output
để nguyên     lệch trung bình -5.8 điểm, mỗi lần dao động 3.4 điểm
sửa bằng (3)  lệch trung bình +0.1 điểm, mỗi lần dao động 8.7 điểm
```

Sửa xong thì hết lệch, nhưng mỗi lần sửa lại rung mạnh hơn, vì $t_0$ chỉ được đo trên chừng 17 câu sai. Với bộ nhỏ như vậy thì sửa hay không cũng gần như nhau. Công thức (3) chỉ đáng dùng khi bạn có vài trăm câu gắn nhãn tay để đo giám khảo, và hàng nghìn câu chưa ai đọc cần ước lượng.

### Xếp hạng từ các trận đấu đôi

Số liệu dưới đây là **mô phỏng**: năm mô hình với sức mạnh thật do mình đặt, để xem cần bao nhiêu trận thì bảng xếp hạng mới đáng tin.

```python title="Cùng công thức, khác số trận"
import numpy as np

rng = np.random.default_rng(0)
TEN = ["Sao Mai", "Hải Âu", "Tre Xanh", "Cánh Diều", "Hoa Gạo"]
THAT = np.array([1120, 1080, 1000, 960, 840.0])  # sức thật, chỉ ta biết


def dau(n: int) -> np.ndarray:
    """n trận giữa hai mô hình bất kỳ: mỗi hàng là (thắng, thua)."""
    cap = np.array([rng.choice(5, 2, replace=False) for _ in range(n)])
    chenh = THAT[cap[:, 1]] - THAT[cap[:, 0]]
    nguoc = rng.random(n) > 1 / (1 + 10 ** (chenh / 400))  # công thức (4)
    cap[nguoc] = cap[nguoc, ::-1]
    return cap


def bradley_terry(tran: np.ndarray, vong: int = 300) -> np.ndarray:
    """Tìm sức mạnh khớp nhất với mọi trận, trung bình đặt ở 1000."""
    W = 0.5 * (1 - np.eye(5))  # nửa trận ảo để không ai toàn thắng
    np.add.at(W, (tran[:, 0], tran[:, 1]), 1)
    s = np.ones(5)
    for _ in range(vong):
        s = W.sum(1) / ((W + W.T) / (s[:, None] + s)).sum(1)
        s /= np.exp(np.log(s).mean())
    return 1000 + 400 * np.log10(s)


for n in (100, 2000):
    tran = dau(n)
    R = bradley_terry(tran)
    lai = [bradley_terry(tran[rng.integers(0, n, n)], 60)
           for _ in range(200)]  # bootstrap: bốc lại các trận
    thap, cao = np.percentile(lai, [2.5, 97.5], axis=0)
    print(f"{n} trận")
    for i in np.argsort(-R):
        print(f"   {TEN[i]:10s} {R[i]:5.0f}, khoảng 95% từ {thap[i]:4.0f} "
              f"đến {cao[i]:4.0f}, thật {THAT[i]:.0f}")
```

```output
100 trận
   Sao Mai     1096, khoảng 95% từ  981 đến 1204, thật 1120
   Hải Âu      1071, khoảng 95% từ  996 đến 1175, thật 1080
   Tre Xanh    1042, khoảng 95% từ  959 đến 1149, thật 1000
   Cánh Diều    938, khoảng 95% từ  843 đến 1028, thật 960
   Hoa Gạo      853, khoảng 95% từ  758 đến  932, thật 840
2000 trận
   Sao Mai     1123, khoảng 95% từ 1100 đến 1146, thật 1120
   Hải Âu      1091, khoảng 95% từ 1067 đến 1116, thật 1080
   Tre Xanh    1003, khoảng 95% từ  981 đến 1022, thật 1000
   Cánh Diều    954, khoảng 95% từ  932 đến  975, thật 960
   Hoa Gạo      828, khoảng 95% từ  807 đến  850, thật 840
```

Sau 100 trận, khoảng của ba mô hình đầu chồng lên nhau gần hết, nói ai nhất chỉ là đoán. Sau 2.000 trận, hai mô hình đầu vẫn còn chạm nhau một chút. Khi đọc bảng xếp hạng, hãy nhìn **khoảng** chứ đừng nhìn thứ tự.

## Bẫy thường gặp trong production

### Sửa lời dặn cho tới khi đạt 100%

Bộ 60 câu, bạn sửa đi sửa lại tới khi đúng cả 60. Lời dặn giờ đã thuộc lòng 60 câu đó. Đây là [overfitting](/lesson/overfitting-va-danh-gia-mo-hinh) đội lốt khác. Hãy giữ riêng một phần câu hỏi chỉ mở ra khi sắp phát hành, và thay dần bằng câu mới từ khách thật.

### Bộ đề toàn câu dễ

Bộ câu hỏi do người trong nhóm nghĩ ra thường dùng đúng từ ngữ trong tài liệu và luôn có đáp án. Khách thật thì viết sai chính tả, hỏi hai thứ một lúc, hỏi cả thứ sổ tay không có. Mỗi lần hệ thống sai ngoài đời, hãy biến ca đó thành một câu hỏi trong bộ đề. Sau vài tháng, đó là tài sản quý nhất của dự án.

### Giám khảo bị thay mà không ai hay

Điểm tuần này tăng 5 điểm, cả nhóm ăn mừng. Hóa ra nhà cung cấp vừa cập nhật mô hình dùng để chấm. Ghi rõ phiên bản mô hình chấm và lời dặn chấm, giữ một bộ câu có nhãn chuẩn để chấm lại mỗi khi đổi giám khảo.

### Chỉ lưu câu trả lời cuối

Khách phàn nàn, bạn mở nhật ký ra và chỉ thấy mỗi câu trả lời sai. Sai vì tìm nhầm tài liệu, vì mô hình bịa, hay vì công cụ trả về số cũ? Hãy lưu **dấu vết** (trace) của cả lượt: câu hỏi, các mục tìm được, lời gọi công cụ, số token, thời gian, phiên bản lời dặn. Nhớ che dữ liệu riêng của khách trước khi lưu.

### Không ai thử phá

Bộ đề kiểm tra việc *làm đúng*. Còn việc *không làm bậy* thì phải có người đóng vai kẻ xấu: gài lệnh vào tài liệu, giả làm nhân viên, hỏi xin dữ liệu của khách khác, dụ nói xấu đối thủ. Việc này gọi là **red teaming**. Mỗi kiểu phá thành công lại trở thành một câu hỏi mới trong bộ đề.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "quy-tac-3",
    "prompt": "Bạn thử 60 câu hỏi an toàn, trợ lý không trượt câu nào. Kết luận nào đúng với số liệu?",
    "options": [
      { "text": "Tỉ lệ trượt thật bằng 0, có thể yên tâm mở rộng", "explanation": "Không thấy lỗi trong 60 câu chỉ nói rằng lỗi không *quá* thường gặp." },
      { "text": "Tỉ lệ trượt thật vẫn có thể lên tới khoảng 5%", "explanation": "Theo quy tắc số 3, cận trên là 3/60 = 5%. Muốn nói dưới 1% thì cần chừng 300 câu không trượt.", "correct": true },
      { "text": "Không kết luận được gì vì chưa có câu nào trượt", "explanation": "Vẫn kết luận được một cận trên. Càng nhiều câu không trượt thì cận trên càng thấp." },
      { "text": "Tỉ lệ trượt thật đúng bằng 1/60 vì lần sau sẽ trượt", "explanation": "Không có căn cứ nào cho con số này. Lần thử thứ 61 không bắt buộc phải trượt." }
    ]
  },
  {
    "id": "dao-thu-tu",
    "prompt": "Giám khảo LLM so hai câu trả lời A và B, chọn A. Đảo thứ tự rồi hỏi lại, nó chọn câu đứng đầu, tức là B. Nên ghi nhận thế nào?",
    "options": [
      { "text": "A thắng, vì lần chấm đầu tiên là khách quan nhất", "explanation": "Lần đầu cũng dính đúng tật đó, chỉ là A tình cờ được đứng trước." },
      { "text": "B thắng, vì lần sau nó đã có thêm kinh nghiệm", "explanation": "Mỗi lần gọi là một lần độc lập, mô hình không nhớ lần trước." },
      { "text": "Bỏ LLM, vì nó không bao giờ chấm được gì", "explanation": "Chấm cả hai chiều rồi tính hòa khi lệch là cách dùng bình thường, và nhiều cặp vẫn cho kết quả nhất quán." },
      { "text": "Hòa, vì ý kiến của nó đổi theo chỗ đứng", "explanation": "Kết quả phụ thuộc vị trí chứ không phụ thuộc nội dung, nên cặp này không cho biết bên nào hay hơn.", "correct": true }
    ]
  },
  {
    "id": "cung-bo-de",
    "prompt": "Bản cũ và bản mới cùng trả lời 200 câu. 150 câu cả hai đúng, 30 câu cả hai sai, 5 câu chỉ bản cũ đúng, 15 câu chỉ bản mới đúng. Bằng chứng nằm ở đâu?",
    "options": [
      { "text": "Ở 150 câu cả hai cùng trả lời đúng", "explanation": "Những câu này không giúp phân biệt hai bản, vì bản nào cũng làm được." },
      { "text": "Ở 30 câu cả hai cùng sai, vì đó là câu khó", "explanation": "Chúng cho biết cần cải thiện gì tiếp theo, chứ không nói bản nào hơn bản nào." },
      { "text": "Ở 20 câu hai bản khác nhau, tỉ số 15 và 5", "explanation": "Nếu hai bản ngang nhau thì tỉ số phải quanh 10 và 10. Lệch tới 15 và 5 chỉ xảy ra khoảng 4% số lần do may rủi.", "correct": true },
      { "text": "Ở tổng số câu, vì 200 câu là đã đủ lớn", "explanation": "Độ lớn của bộ đề giúp có nhiều câu khác nhau hơn, nhưng bằng chứng vẫn chỉ đến từ các câu khác nhau đó." }
    ]
  },
  {
    "id": "sua-ti-le",
    "prompt": "Giám khảo máy cho qua 95% câu đúng nhưng cũng cho qua 40% câu sai. Trên 5.000 câu mới, nó cho qua 80%. Tỉ lệ đúng thật khoảng bao nhiêu?",
    "options": [
      { "text": "Khoảng 73%", "explanation": "Công thức (3): (0,80 + 0,60 − 1) / (0,95 + 0,60 − 1) = 0,40 / 0,55 ≈ 73%. Giám khảo hiền tay nên con số 80% bị thổi lên.", "correct": true },
      { "text": "Đúng 80%, vì 5.000 câu là rất nhiều", "explanation": "Nhiều câu làm con số ổn định chứ không làm nó hết lệch. Lỗi của giám khảo lặp lại ở mọi câu." },
      { "text": "Khoảng 95%, vì đó là độ chính xác của máy", "explanation": "95% là phần câu *đúng* được cho qua, không phải phần câu trả lời đúng trong bộ mới." },
      { "text": "Khoảng 48%, lấy 80% nhân với 60%", "explanation": "Phép nhân này không có ý nghĩa ở đây. Phải gỡ phần câu sai bị cho qua nhầm rồi mới chia." }
    ]
  }
]
```

### Bài tập

File `data/cap-vong-quay.csv` chứa kết quả so từng đôi: mỗi câu hỏi được hỏi hai lần, lần đầu bản cũ đứng trước, lần sau bản mới đứng trước. Viết hàm `gop(chon1, chon2)` nhận hai lựa chọn, trả về tên bản thắng nếu hai lần cùng một ý kiến, và `"hòa"` nếu không. Đếm số trận thắng của mỗi bản. Kết quả có khớp với nhãn của người không?

````solution title="Lời giải"
```python title="Chỉ tính những lần giữ nguyên ý kiến"
from collections import Counter

import pandas as pd


def gop(chon1: str, chon2: str) -> str:
    return chon1 if chon1 == chon2 else "hòa"


cap = pd.read_csv("data/cap-vong-quay.csv")
hai = cap.pivot(index="so", columns="truoc", values="chon")
kq = Counter(gop(a, b) for a, b in zip(hai["cu"], hai["moi"]))
print("bản cũ thắng", kq["cu"], "| bản mới thắng", kq["moi"],
      "| hòa", kq["hòa"])
for truoc in ("cu", "moi"):
    print(f"khi bản {truoc} đứng trước, số lần chọn bản cũ:",
          (hai[truoc] == "cu").sum())
```

```output
bản cũ thắng 27 | bản mới thắng 12 | hòa 21
khi bản cu đứng trước, số lần chọn bản cũ: 33
khi bản moi đứng trước, số lần chọn bản cũ: 42
```

Đảo chỗ thì 21 trên 60 cặp đổi ý, tức giữ ý kiến 65% số lần. Giám khảo này lại hơi thích câu đứng *sau*, nên đừng mặc định thiên vị vị trí luôn nghiêng về câu đầu, hãy đo.

Bỏ các trận hòa thì bản cũ thắng 27, bản mới thắng 12, ngược hẳn với nhãn của người. Câu hỏi "câu nào giúp khách tốt hơn" không kèm đáp án, nên giám khảo lại chọn câu dài và nghe chu đáo. So từng đôi chỉ hợp với những thứ *nhìn là biết*: giọng văn, sự lịch sự, độ dễ đọc. Đúng hay sai thì phải có đáp án.
````

Luyện thêm có chấm tự động: [Dãy con chung dài nhất](/practice/chuoi-con-chung), [Xếp hạng mô hình bằng Elo](/practice/elo-cap-nhat), [Sửa con số của giám khảo hiền tay](/practice/sua-ti-le-cham) và [Bản mới hơn thật hay chỉ may?](/practice/so-hai-phien-ban). Tiếp theo, bài [ViT, CLIP và mô hình đa phương thức](/lesson/vit-clip-da-phuong-thuc) đưa thêm hình ảnh vào cuộc chơi.
