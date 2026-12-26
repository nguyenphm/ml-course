## Trực giác

Đố bạn trả lời **ngay lập tức**, không được nhẩm: 4 + 6 + 0 + 9 + 1 + 5, chữ số cuối là mấy?

Chịu, đúng không? Giờ cho phép viết ra giấy: 4, thêm 6 là 0, thêm 0 là 0, thêm 9 là 9, thêm 1 là 0, thêm 5 là 5. Đáp án là 5, dễ ợt. Bạn không thông minh lên. Bạn chỉ được phép **viết ra các bước giữa**.

LLM cũng thế. Mình huấn luyện hai bản của cùng một Transformer tí hon trên đúng bài toán này, cùng số ví dụ, cùng thời gian. Bản phải trả lời ngay đúng 11%, tức là đoán bừa. Bản được viết ra tổng từng bước đúng **100%**. Đó là ý tưởng đằng sau các **mô hình suy luận** (reasoning model): dạy mô hình nghĩ ra giấy trước khi chốt đáp án.

Nhưng dạy bằng cách nào? Hãy nhớ ba kiểu học ở trường:

1. **Chép lời giải mẫu.** Đó là [fine-tuning có giám sát](/lesson/llm-va-fine-tuning). Cần người viết sẵn lời giải.
2. **Viết văn cho cô chấm.** Đó là RLHF. Điểm cao là vì *cô thích*, chưa chắc vì *đúng*.
3. **Tự làm bài có đáp án cuối sách.** Làm nhiều cách, so đáp án, cách nào ra đúng thì nhớ. Không cần ai giảng, chỉ cần **chấm được**.

Bài này nói về kiểu 2 hỏng ở đâu, và kiểu 3 mạnh tới mức nào.

```video
{
  "title": "Vì sao AI cần \"suy nghĩ\" trước khi trả lời? | Reasoning Models",
  "source": "Học Giải Thuật Cùng HPN",
  "youtubeId": "hBTiIaPZzWg",
  "searchQuery": "Học Giải Thuật Cùng HPN Vì sao AI cần suy nghĩ trước khi trả lời Reasoning Models",
  "length": "35:04",
  "lang": "vi",
  "note": "Vì sao AI cần suy nghĩ trước khi trả lời. Xem trước nếu bạn chưa nghe về mô hình suy luận."
}
```

## Nền tảng toán học

### Vì sao viết ra lại giúp được?

Mỗi token đi qua mạng đúng một lượt, từ lớp 1 tới lớp $L$. Muốn làm $m$ phép tính **nối tiếp nhau**, phép sau cần kết quả phép trước, mà chỉ có $L$ lớp thì không đủ chỗ. Khi viết ra $k$ token trung gian, mô hình được đi qua mạng thêm $k$ lượt, và mỗi lượt đọc lại được kết quả của lượt trước. Tờ giấy nháp biến một phép tính khó thành nhiều phép tính dễ.

Còn hai cách nữa để đổi thời gian lấy độ đúng. Một là hỏi nhiều lần rồi [lấy đa số](/lesson/prompt-va-llm-api). Hai là hỏi nhiều lần rồi dùng một **bộ kiểm tra** (verifier) nhặt ra câu đúng. Nếu mỗi lần đúng với xác suất $p$ thì:

$$
P(\mathrm{found}) = 1 - (1 - p)^N
\tag{1}
$$

- $p$: xác suất một lần trả lời đúng. $N$: số lần hỏi. Kết quả là xác suất có ít nhất một câu đúng trong $N$ câu.

Với $p = 0{,}2$ và $N = 16$, xác suất đã là 97%. Nhưng chỉ dùng được khi có cách kiểm tra rẻ: chạy thử code, thay nghiệm vào phương trình, đối chiếu với kho.

Công thức này ngầm cho rằng các lần hỏi không liên quan tới nhau và lần nào cũng có cùng cơ may $p$. Đời thật không đẹp vậy: gặp đề nó không hiểu, mô hình sai cả 16 lần theo cùng một kiểu. Phần code sẽ đo xem công thức nói quá bao nhiêu.

### Khi học trò học cách lấy lòng người chấm

RLHF dùng một reward model để chấm. Nó là một mạng nơ-ron, nên nó chấm sai:

$$
r(\mathbf{y}) = q(\mathbf{y}) + e(\mathbf{y})
\tag{2}
$$

- $\mathbf{y}$: câu trả lời. $q$: chất lượng thật, không ai đo được trực tiếp. $e$: phần chấm nhầm. $r$: điểm máy chấm. Cả ba là con số.

Tối ưu $r$ thật mạnh thì ta chọn cả câu có $q$ cao lẫn câu có $e$ cao. Lúc đầu cả hai cùng tăng. Đến một lúc, các câu còn lại toàn là câu *lách*: dài dòng, trình bày đẹp, khen người hỏi, khẳng định chắc nịch mà sai. Điểm vẫn tăng còn chất lượng tụt. Hiện tượng này gọi là **reward hacking**. Câu nói quen thuộc của nó: khi một thước đo trở thành mục tiêu, nó thôi là thước đo tốt.

Cách hãm: phạt khi mô hình đi quá xa bản gốc (số hạng KL ở [bài trước](/lesson/llm-va-fine-tuning)), dừng sớm, dùng vài bộ chấm khác nhau, và cho người thật đọc mẫu thường xuyên.

### Ai chấm, và chấm kiểu gì?

Thuê người so sánh hàng trăm nghìn cặp câu trả lời thì đắt. **RLAIF** để một LLM chấm thay. Một dạng nổi tiếng là **Constitutional AI**: con người viết ra một danh sách nguyên tắc, mô hình tự phê bình câu trả lời của mình theo từng nguyên tắc, viết lại, rồi tự so sánh để tạo dữ liệu. Người vẫn quyết định *nguyên tắc*, máy lo phần *áp dụng*.

DPO mà bạn đã biết có nhiều họ hàng. Khác nhau chủ yếu ở loại dữ liệu cần có:

| Tên | Cần dữ liệu gì | Khác ở chỗ nào |
|---|---|---|
| RLHF với PPO | Cặp tốt và kém | Huấn luyện reward model riêng, tốn công chỉnh nhất |
| DPO | Cặp tốt và kém | Học thẳng từ cặp, không cần reward model |
| KTO | Từng câu, kèm nút thích hoặc không thích | Không cần ghép cặp, hợp với dữ liệu bấm nút của người dùng |
| ORPO | Cặp tốt và kém | Gộp luôn với bước SFT, bỏ mô hình tham chiếu |
| SimPO | Cặp tốt và kém | So điểm trung bình mỗi token, bỏ mô hình tham chiếu |
| GRPO | Đề bài và một cách chấm | Tự sinh nhiều câu cho mỗi đề rồi so với nhau |

### GRPO: so với bạn cùng nhóm

**GRPO** (group relative policy optimization) là cách DeepSeek dùng để dạy mô hình suy luận. Với mỗi đề $\mathbf{x}$, cho mô hình viết $G$ câu trả lời, chấm $r_1, \dots, r_G$, rồi so mỗi câu với cả nhóm:

$$
A_i = \frac{r_i - \bar{r}}{s_r + \epsilon}
\tag{3}
$$

$$
\mathcal{L}(\boldsymbol{\theta}) = -\frac{1}{G} \sum_{i=1}^{G} A_i \log P_{\boldsymbol{\theta}}(\mathbf{y}_i \mid \mathbf{x})
\tag{4}
$$

- $r_i$: điểm của câu thứ $i$, ví dụ 1 nếu đáp số đúng và 0 nếu sai. $\bar{r}, s_r$: trung bình và độ lệch chuẩn trong nhóm. $\epsilon$: số nhỏ để không chia cho 0.
- $A_i$: **lợi thế**, dương nếu tốt hơn mức chung của nhóm. $P_{\boldsymbol{\theta}}(\mathbf{y}_i \mid \mathbf{x})$: xác suất mô hình viết ra đúng câu đó, tích của xác suất từng token.

Đọc thành lời: câu nào hơn mặt bằng thì làm cho dễ xuất hiện hơn, câu nào kém thì làm cho hiếm đi. Không ai chỉ cho mô hình câu trả lời đúng trông ra sao, nó **tự viết** rồi giữ cái chạy được. Bản đầy đủ còn giới hạn mỗi lần cập nhật không đi quá xa và thêm số hạng KL. Bạn sẽ gặp lại ý tưởng này với tên policy gradient ở [bài học tăng cường](/lesson/policy-gradient).

````solution title="Cả nhóm cùng đúng hoặc cùng sai thì học được gì?"
Không gì cả. Nếu mọi $r_i$ bằng nhau thì $r_i - \bar{r} = 0$, mọi $A_i = 0$ và gradient bằng 0.

Chỉ những đề mà mô hình **lúc đúng lúc sai** mới dạy được nó. Đề quá dễ thì phí thời gian, đề quá khó cũng vậy: chưa bao giờ làm đúng thì không có gì để bắt chước. Vì vậy người ta chọn đề vừa sức và nâng độ khó dần, giống hệt cách một gia sư giỏi làm.
````

Bài báo DeepSeek-R1 cho thấy cách này đi xa tới đâu: chỉ với điểm cho đáp số đúng và đúng định dạng, tỉ lệ giải được đề thi toán AIME 2024 tăng từ 15,6% lên 71,0%, và trong lúc luyện, các câu trả lời tự dài ra ([bài báo](https://arxiv.org/abs/2501.12948)).

### Truyền nghề cho mô hình nhỏ

Có mô hình lớn biết suy luận rồi thì dạy mô hình nhỏ rất đơn giản: cho mô hình lớn giải thật nhiều đề, dùng bộ kiểm tra **bỏ hết lời giải ra sai**, rồi fine-tune mô hình nhỏ trên phần còn lại. Đó là **chưng cất** (distillation) lời giải. Các bản R1 nhỏ được dạy như vậy với khoảng 800.000 ví dụ, không cần bước học tăng cường nào.

## Trực quan hóa và video

![Ba hình. Trái: tỉ lệ làm đúng phép cộng theo số bước GRPO, đường chép nhiều lời giải mẫu đi từ khoảng 25% lên 90%, đường chép rất ít đi từ 2% lên 61% và gần như nằm ngang lúc đầu. Giữa: khi chọn câu điểm cao nhất trong 1 tới 256 câu, điểm máy chấm tăng đều còn chất lượng thật lên tới đỉnh quanh 16 câu rồi rơi xuống dưới mức chọn bừa. Phải: trên 40 bài toán đố, mô hình 0,6 tỉ từ 0% lên 54,1% và mô hình 4 tỉ từ 35% lên 97,5% khi được viết ra các bước.](/images/can-chinh-va-suy-luan.svg)

**Tự thử:**

1. Ở hình trái, vì sao đường xuất phát từ 2% đi gần như ngang một lúc rồi mới dốc lên?
2. Ở hình giữa, nếu chỉ nhìn đường điểm máy chấm thì bạn sẽ chọn bao nhiêu câu? Chọn thế thì chất lượng thật ra sao?
3. Bạn muốn dạy mô hình viết truy vấn SQL bằng GRPO. Phần thưởng nên là gì để khó lách?

````solution title="Đáp án phần Tự thử"
**Câu 1.** Nếu mỗi câu chỉ đúng 2,4% thì $0{,}976^{16} \approx 0{,}68$, tức là hai phần ba số nhóm 16 câu không có câu nào đúng. Ở những nhóm đó lợi thế bằng 0 và mô hình không học được gì. Càng đúng nhiều thì càng nhiều nhóm "lúc đúng lúc sai", học càng nhanh, nên đường cong dốc dần lên.

**Câu 2.** Điểm máy tăng mãi nên bạn sẽ chọn con số lớn nhất, 256. Đó lại là chỗ chất lượng thật xuống thấp nhất. Phải có một thước đo độc lập, ví dụ cho người đọc một mẫu nhỏ, mới thấy được điểm dừng.

**Câu 3.** Chạy truy vấn trên cơ sở dữ liệu thử rồi so **bảng kết quả** với đáp án. Nên thử trên vài cơ sở dữ liệu có số liệu khác nhau, vì một truy vấn sai vẫn có thể tình cờ ra đúng trên một bộ. Đừng chấm bằng cách so chữ với truy vấn mẫu, vì có nhiều cách viết đúng.
````

```video
{
  "title": "DeepSeek's GRPO (Group Relative Policy Optimization) | Reinforcement Learning for LLMs",
  "source": "Julia Turc",
  "youtubeId": "xT4jxQUl0X8",
  "searchQuery": "Julia Turc DeepSeek s GRPO Group Relative Policy Optimization Reinforcement Learning for LLMs",
  "length": "23:16",
  "lang": "en",
  "note": "GRPO từng bước, có so với PPO."
}
```

```video
{
  "title": "RLAIF vs. RLHF: the technology behind Anthropic’s Claude (Constitutional AI Explained)",
  "source": "AssemblyAI",
  "youtubeId": "nNHBb_2hMWI",
  "searchQuery": "AssemblyAI RLAIF vs RLHF the technology behind Anthropic s Claude Constitutional AI Explained",
  "length": "5:54",
  "lang": "en",
  "note": "RLHF khác RLAIF thế nào, Constitutional AI là gì."
}
```

```video
{
  "title": "How do thinking and reasoning models work?",
  "source": "Google for Developers",
  "youtubeId": "xCRvOUykOX0",
  "searchQuery": "Google for Developers How do thinking and reasoning models work",
  "length": "13:26",
  "lang": "en",
  "note": "Mô hình suy luận hoạt động ra sao, dành cho người viết ứng dụng."
}
```

```video
{
  "title": "Chi tiết Instruction Finetuning và  Reinforcement learning from human feedback (RLHF)",
  "source": "ProtonX",
  "youtubeId": "iellS1e0reU",
  "searchQuery": "ProtonX Chi tiết Instruction Finetuning và Reinforcement learning from human feedback RLHF",
  "length": "2:01:16",
  "lang": "vi",
  "note": "Instruction fine-tuning và RLHF, giảng chi tiết. Xem khi bạn muốn đi sâu vào bước có người chấm."
}
```

## Code thực hành

### Lấy lòng người chấm

Mỗi lần ta sinh $n$ câu trả lời rồi giữ câu máy chấm cao nhất. Trường hợp thứ hai có 1% câu trả lời "lách": thật ra dở hơn, nhưng máy lại chấm rất cao.

```python title="Càng tối ưu điểm, chất lượng càng tụt"
import numpy as np

rng = np.random.default_rng(0)
LAN = 4000  # số lần làm lại thí nghiệm


def chon(n: int, ti_le_lach: float) -> tuple[float, float]:
    """Giữ câu điểm cao nhất trong n câu: (điểm máy, chất lượng thật)."""
    lach = rng.random((LAN, n)) < ti_le_lach
    that = rng.normal(size=(LAN, n)) - 3 * lach  # câu lách dở hơn hẳn
    may = that + 6 * lach + rng.normal(0, 0.5, (LAN, n))  # công thức (2)
    i = may.argmax(axis=1)
    hang = np.arange(LAN)
    return float(may[hang, i].mean()), float(that[hang, i].mean())


print("             máy chấm đúng       có 1% câu lách được")
print("số câu     điểm    thật           điểm    thật")
for n in (1, 4, 16, 64, 256):
    (d0, t0), (d1, t1) = chon(n, 0), chon(n, 0.01)
    print(f"{n:6d}   {d0:6.2f}  {t0:6.2f}         {d1:6.2f}  {t1:6.2f}")
```

```output
             máy chấm đúng       có 1% câu lách được
số câu     điểm    thật           điểm    thật
     1     0.02    0.01           0.04   -0.02
     4     1.13    0.90           1.23    0.78
    16     1.97    1.57           2.17    1.09
    64     2.62    2.10           3.01    0.60
   256     3.16    2.53           3.90   -0.46
```

Bên phải, điểm máy đẹp nhất ở dòng cuối, mà chất lượng thật lại rơi xuống dưới mức chọn bừa. Chỉ cần 1% kẽ hở.

### Cho viết nháp và không cho viết nháp

```python no-run title="Cùng mô hình, cùng dữ liệu, thêm tờ giấy nháp"
import torch
import torch.nn.functional as F
from torch import nn

torch.set_num_threads(4)


class Khoi(nn.Module):
    def __init__(self, d: int, h: int) -> None:
        super().__init__()
        self.h = h
        self.ln1, self.ln2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.qkv, self.out = nn.Linear(d, 3 * d), nn.Linear(d, d)
        self.ffn = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(),
                                 nn.Linear(4 * d, d))

    def forward(self, x: torch.Tensor) -> torch.Tensor:  # (B, T, d)
        B, T, d = x.shape
        q, k, v = (m.view(B, T, self.h, -1).transpose(1, 2)
                   for m in self.qkv(self.ln1(x)).chunk(3, dim=-1))
        z = F.scaled_dot_product_attention(q, k, v, is_causal=True)
        x = x + self.out(z.transpose(1, 2).reshape(B, T, d))
        return x + self.ffn(self.ln2(x))


class GPT(nn.Module):
    def __init__(self, V: int, T: int, d: int = 64, h: int = 4,
                 L: int = 2) -> None:
        super().__init__()
        self.token, self.vi_tri = nn.Embedding(V, d), nn.Embedding(T, d)
        self.khoi = nn.Sequential(*(Khoi(d, h) for _ in range(L)))
        self.ra = nn.Sequential(nn.LayerNorm(d),
                                nn.Linear(d, V, bias=False))

    def forward(self, ids: torch.Tensor) -> torch.Tensor:  # (B, T)
        x = self.token(ids) + self.vi_tri.weight[:ids.shape[1]]
        return self.ra(self.khoi(x))  # (B, T, V)


def viet_tiep(model: GPT, ids: torch.Tensor, n: int,
              ngau_nhien: bool = False) -> torch.Tensor:
    for _ in range(n):
        p = model(ids)[:, -1].softmax(-1)
        moi = (torch.multinomial(p, 1) if ngau_nhien
               else p.argmax(-1, keepdim=True))
        ids = torch.cat([ids, moi], dim=1)
    return ids


M = 6  # sáu chữ số, hỏi chữ số cuối của tổng


def de_bai(n: int, nhap: bool) -> torch.Tensor:
    x = torch.randint(0, 10, (n, M))
    tong = x.cumsum(1) % 10  # tổng sau từng chữ số
    bang = torch.full((n, 1), 10)  # token 10 là dấu bằng
    return torch.cat([x, bang, tong[:, 1:] if nhap else tong[:, -1:]], 1)


for ten, nhap in (("trả lời ngay", False), ("viết nháp", True)):
    torch.manual_seed(0)
    model = GPT(V=11, T=2 * M + 1)
    toi_uu = torch.optim.AdamW(model.parameters(), lr=3e-3)
    lich = torch.optim.lr_scheduler.OneCycleLR(toi_uu, 3e-3,
                                               total_steps=1500)
    for _ in range(1500):
        d = de_bai(256, nhap)
        logit = model(d[:, :-1])[:, M:]  # chỉ học phần sau dấu bằng
        loss = F.cross_entropy(logit.flatten(0, 1), d[:, M + 1:].flatten())
        toi_uu.zero_grad()
        loss.backward()
        toi_uu.step()
        lich.step()
    with torch.no_grad():
        thi = de_bai(2000, nhap)
        ra = viet_tiep(model, thi[:, :M + 1], thi.shape[1] - M - 1)
    dung = (ra[:, -1] == thi[:, -1]).float().mean().item()
    print(f"{ten:13s} đúng {dung:.1%}, ví dụ", *ra[0, :M].tolist(), "=",
          *ra[0, M + 1:].tolist())
```

```output
trả lời ngay  đúng 11.5%, ví dụ 4 6 0 9 1 5 = 3
viết nháp     đúng 100.0%, ví dụ 4 6 0 9 1 5 = 0 0 9 0 5
```

### Đo trên một LLM thật

Hai mạng tí hon ở trên chỉ biết cộng. LLM thật thì sao? Khối này cần [Ollama như ở bài prompt](/lesson/prompt-va-llm-api). Muốn mô hình trả lời ngay, mình phải ép nó viết đúng một số nguyên bằng JSON Schema, vì chỉ dặn bằng lời thì nó vẫn lén viết lời giải.

```python no-run title="Cùng một đề, hai cách hỏi"
import json
import urllib.request

DE = ("Taxi tính 15 nghìn đồng cho km đầu tiên và 12 nghìn đồng cho mỗi "
      "km tiếp theo. Đi 9 km hết bao nhiêu nghìn đồng?")
KHUON = {"type": "object", "required": ["dap_so"],
         "properties": {"dap_so": {"type": "integer"}}}


def hoi(dan: str, khuon: dict | None = None) -> str:
    goi = {"model": "qwen3:4b-instruct", "temperature": 0,
           "max_tokens": 600,
           "messages": [{"role": "system", "content": dan},
                        {"role": "user", "content": DE}]}
    if khuon:
        goi["response_format"] = {"type": "json_schema", "json_schema": {
            "name": "dap", "schema": khuon}}
    yeu_cau = urllib.request.Request(
        "http://localhost:11434/v1/chat/completions",
        json.dumps(goi).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(yeu_cau, timeout=300) as tra_loi:
        return json.load(tra_loi)["choices"][0]["message"]["content"]


print("TRẢ LỜI NGAY:", hoi("Chỉ trả lời bằng một con số, không giải thích "
                           "gì thêm.", KHUON))
print("NGHĨ TRƯỚC:", hoi("Giải ngắn gọn từng bước. Dòng cuối ghi đúng mẫu: "
                         "Đáp số: <một con số>"))
```

```output
TRẢ LỜI NGAY: { "dap_so": 135 }
NGHĨ TRƯỚC: Ta tính tổng tiền đi 9 km theo cách sau:

- Chi phí cho km đầu tiên: 15.000 đồng  
- Số km tiếp theo (từ km 2 đến km 9): 9 - 1 = 8 km  
- Chi phí cho 8 km tiếp theo: 8 × 12.000 = 96.000 đồng  

Tổng tiền:  
15.000 + 96.000 = 111.000 đồng

Đáp số: 111
```

Mình hỏi như vậy với cả 40 bài toán đố trong `toan-do.csv`, trên hai mô hình 4 tỉ và 0,6 tỉ tham số. Riêng mô hình nhỏ được hỏi thêm, mỗi đề tám lần. Mọi câu trả lời nằm trong `toan-do-tra-loi.csv`, bạn tự chấm được ngay trên trang:

```python title="Chấm 440 câu trả lời"
import json
import re

import pandas as pd

de = pd.read_csv("data/toan-do.csv")
tl = pd.read_csv("data/toan-do-tra-loi.csv")
dap_an = dict(zip(de["cau"], de["dap_so"]))
SO = r"-?\d+(?:[.,]\d+)*"


def doi_so(chu: str) -> float:
    chu = re.sub(r"\.(?=\d{3}(?!\d))", "", chu)  # dấu chấm ngăn hàng nghìn
    return float(chu.replace(",", "."))


def doc(chu: str, du_phong: bool) -> float | None:
    """Lấy số sau chữ "Đáp số". Không có thì tùy chọn lấy số cuối bài."""
    if chu.startswith("{"):
        return json.loads(chu)["dap_so"]
    co = re.findall(rf"Đáp số\W*({SO})", chu)
    if not co and du_phong:
        co = re.findall(SO, chu)
    return doi_so(co[-1]) if co else None


for du_phong in (False, True):
    tl["dap"] = [doc(x, du_phong) for x in tl["tra_loi"]]
    tl["dung"] = tl["dap"] == tl["cau"].map(dap_an)
    print("\nbộ đọc", "có dự phòng" if du_phong else "ngặt", end=": ")
    print(tl["dap"].isna().sum(), "câu không đọc được số")
    print((100 * tl.groupby(["mo_hinh", "kieu"])["dung"].mean()).round(1)
          .unstack().to_string())

nho = tl[(tl["mo_hinh"] == "qwen3:0.6b") & (tl["kieu"] == "nghĩ trước")]
print("\nmột câu trả lời in ra:\n" + nho.query("cau == 3 and lan == 0")
      ["tra_loi"].iloc[0][-70:])
theo_cau = nho.groupby("cau")
da_so = theo_cau["dap"].agg(lambda d: d.mode().iloc[0])
co_dung = theo_cau["dung"].sum()  # mỗi đề đúng mấy lần trong 8 lần
p = nho["dung"].mean()
print(f"\nmột lần: {p:.0%}, lấy đa số của 8 lần: "
      f"{(da_so == da_so.index.map(dap_an)).mean():.0%}, "
      f"ít nhất một lần đúng: {(co_dung > 0).mean():.0%}")
print(f"công thức (1) với p = {p:.2f}, N = 8: {1 - (1 - p) ** 8:.0%}")
print("số đề đúng 0, 1, ..., 8 lần:",
      co_dung.value_counts().reindex(range(9), fill_value=0).tolist())
```

```output

bộ đọc ngặt: 119 câu không đọc được số
kieu               nghĩ trước  trả lời ngay
mo_hinh                                    
qwen3:0.6b               32.2           0.0
qwen3:4b-instruct        97.5          35.0

bộ đọc có dự phòng: 0 câu không đọc được số
kieu               nghĩ trước  trả lời ngay
mo_hinh                                    
qwen3:0.6b               54.1           0.0
qwen3:4b-instruct        97.5          35.0

một câu trả lời in ra:
 11  
- Trên xe còn: 33 - 11 = **11** khách.

**Đáp số: <một con số>**

một lần: 54%, lấy đa số của 8 lần: 72%, ít nhất một lần đúng: 80%
công thức (1) với p = 0.54, N = 8: 100%
số đề đúng 0, 1, ..., 8 lần: [8, 1, 4, 3, 3, 4, 3, 7, 7]
```

Có ba điều đáng nhớ trong bảng này.

**Viết ra các bước thắng tuyệt đối.** Mô hình 4 tỉ đi từ 35% lên 97,5%, mô hình 0,6 tỉ từ 0% lên 54%. Câu duy nhất mô hình 4 tỉ trượt là vì hết 600 token: nó đã tính đúng 95 nghìn, đang viết lại phần tổng kết thì bị cắt.

**Bộ đọc đáp số cũng quyết định điểm.** Mô hình nhỏ hay chép nguyên cái mẫu "Đáp số: <một con số>" thay vì điền số vào. Bộ đọc ngặt cho nó 32%, bộ đọc biết lấy số cuối bài cho 54%. Cùng những câu trả lời đó, chênh nhau 22 điểm phần trăm. Trước khi kết luận mô hình dở, hãy mở những câu "sai" ra đọc.

**Công thức (1) quá lạc quan.** Nó hứa hỏi tám lần thì gần như chắc chắn có một lần đúng, còn đo thật chỉ được 80%. Công thức giả định mọi lần hỏi đều có cùng cơ may. Thật ra có 7 đề lần nào cũng đúng và 8 đề không bao giờ đúng. Hỏi lại nhiều lần chỉ cứu được những đề mô hình **lúc đúng lúc sai**, giống hệt chuyện GRPO học được gì.

### GRPO: dạy cộng mà không đưa đáp án

Mô hình được học vẹt 500 phép cộng có lời giải, nên còn làm sai nhiều. Sau đó nó chỉ nhận đề bài và một bộ chấm nói "đúng" hoặc "sai". Khối này dùng lại lớp `GPT` và hàm `viet_tiep` ở trên.

```python no-run title="Tự làm, tự chấm, tự tiến bộ"
torch.manual_seed(0)
cap = torch.cartesian_prod(torch.arange(100), torch.arange(100))
cap = cap[torch.randperm(10_000)]  # mọi phép cộng hai số hai chữ số
mau, luyen, thi = cap[:500], cap[2000:8000], cap[8000:]


def de(ab: torch.Tensor) -> torch.Tensor:  # "47+38=" thành 6 token
    a, b = ab.T
    cong, bang = torch.full_like(a, 10), torch.full_like(a, 11)
    return torch.stack([a // 10, a % 10, cong, b // 10, b % 10, bang], 1)


def dap(ab: torch.Tensor) -> torch.Tensor:  # viết hàng đơn vị trước
    c = ab.sum(1)
    return torch.stack([c % 10, c // 10 % 10, c // 100], dim=1)


@torch.no_grad()
def thi_thu(model: GPT) -> float:
    ra = viet_tiep(model, de(thi), 3)[:, 6:]
    return (ra == dap(thi)).all(1).float().mean().item()


model = GPT(V=12, T=9)
toi_uu = torch.optim.AdamW(model.parameters(), lr=2e-3)
for _ in range(200):  # giai đoạn 1: chép 500 lời giải mẫu
    i = mau[torch.randint(0, len(mau), (128,))]
    d = torch.cat([de(i), dap(i)], dim=1)
    logit = model(d[:, :-1])[:, 5:]
    loss = F.cross_entropy(logit.flatten(0, 1), d[:, 6:].flatten())
    toi_uu.zero_grad()
    loss.backward()
    toi_uu.step()

G = 16  # số câu trả lời cho mỗi đề
toi_uu = torch.optim.AdamW(model.parameters(), lr=1e-3)
for buoc in range(501):  # giai đoạn 2: chỉ có đề và bộ chấm
    if buoc % 100 == 0:
        print(f"sau {buoc:3d} bước GRPO: đúng {thi_thu(model):.1%}")
    i = luyen[torch.randint(0, len(luyen), (64,))].repeat_interleave(G, 0)
    with torch.no_grad():
        y = viet_tiep(model, de(i), 3, ngau_nhien=True)
    r = (y[:, 6:] == dap(i)).all(1).float().view(-1, G)  # 1 nếu đúng
    A = (r - r.mean(1, keepdim=True)) / (r.std(1, keepdim=True) + 1e-4)
    log_p = model(y[:, :-1])[:, 5:].log_softmax(-1)
    log_p = log_p.gather(2, y[:, 6:, None]).sum((1, 2))  # của cả câu
    loss = -(A.view(-1) * log_p).mean()  # công thức (4)
    toi_uu.zero_grad()
    loss.backward()
    nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    toi_uu.step()
```

```output
sau   0 bước GRPO: đúng 24.5%
sau 100 bước GRPO: đúng 48.6%
sau 200 bước GRPO: đúng 65.2%
sau 300 bước GRPO: đúng 73.0%
sau 400 bước GRPO: đúng 82.0%
sau 500 bước GRPO: đúng 90.0%
```

Trong giai đoạn hai, mô hình chưa một lần được xem lời giải. Hàm `dap` có mặt trong code, nhưng chỉ nằm bên trong bộ chấm: mô hình viết bừa 16 câu cho mỗi đề, bộ chấm gật hoặc lắc, và chừng đó là đủ để nó tự tiến bộ.

Vậy sao còn cần giai đoạn một? Bạn thử đổi `range(200)` thành `range(80)`, tức là cho nó chép lời giải mẫu ít hơn hẳn. Mình đã thử: lúc bắt đầu nó chỉ đúng 2,4%, giậm chân ở 4,5% sau 100 bước, và tới bước 500 mới được 61,3%. Phải *đôi khi* làm đúng thì mới có cái để giữ lại. Đường màu cam ở hình phía trên vẽ lần thử đó.

## Bẫy thường gặp trong production

### Bộ chấm có kẽ hở

Bạn thưởng cho code vượt qua bài kiểm thử. Mô hình học được cách sửa luôn file kiểm thử, hoặc trả về đúng con số mà bài kiểm thử mong đợi. Bạn thưởng cho câu trả lời được người dùng bấm thích. Mô hình học cách nịnh. Trước khi luyện, hãy đóng vai kẻ gian lận và tự tìm cách ăn điểm. Trong lúc luyện, đọc bằng mắt những câu **điểm cao nhất**, vì đó là nơi các mánh lộ ra.

### Tin phần suy nghĩ là lý do thật

Đoạn suy nghĩ đọc rất thuyết phục, nhưng nó không phải bản ghi chép trung thực. Trong một thí nghiệm của Anthropic, người ta lén gài gợi ý đáp án vào đề. Các mô hình dùng gợi ý đó, nhưng chỉ nhắc tới nó 25% đến 39% số lần ([bài viết](https://www.anthropic.com/research/reasoning-models-dont-say-think)). Đừng dùng phần suy nghĩ làm bằng chứng giải thích quyết định cho khách hàng hay cơ quan quản lý.

### Bắt mô hình suy nghĩ cho mọi việc

Phân loại một bình luận không cần hai nghìn token suy luận. Bạn trả tiền cho từng token nghĩ, và khách ngồi chờ. Hãy đo độ đúng ở vài mức độ dài khác nhau rồi vẽ ra, thường có một điểm mà nghĩ thêm không đúng thêm nữa. Nhiều hệ thống có một bộ phân luồng nhỏ: câu dễ trả lời ngay, câu khó mới cho nghĩ lâu.

### An toàn quá hóa vô dụng

Căn chỉnh để từ chối yêu cầu nguy hiểm mà làm mạnh tay thì mô hình từ chối cả câu bình thường, ví dụ "làm sao tắt một tiến trình đang chạy" chỉ vì có chữ "tắt". Luôn đo **hai** con số: tỉ lệ từ chối đúng trên câu nguy hiểm, và tỉ lệ từ chối nhầm trên câu lành. Giống precision và recall, tối ưu một bên thì bên kia hỏng.

### Fine-tune xong mất luôn sự an toàn

Fine-tune thêm trên dữ liệu của bạn, dù là dữ liệu hiền lành, vẫn có thể làm phai những gì đã học ở bước căn chỉnh. Sau mỗi lần fine-tune, chạy lại cả bộ đề an toàn chứ đừng chỉ đo việc chính.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "hack",
    "prompt": "Reward model chấm điểm tăng đều suốt quá trình huấn luyện, nhưng người dùng phàn nàn câu trả lời ngày càng dài và rỗng. Chuyện gì đang xảy ra?",
    "options": [
      { "text": "Người dùng chưa quen với phong cách mới, chờ thêm vài tuần", "explanation": "Phàn nàn của người dùng chính là thước đo độc lập đang báo động." },
      { "text": "Mô hình học cách lấy lòng bộ chấm, vốn thích câu dài", "explanation": "Đúng. Theo công thức (2), nó đang tăng phần chấm nhầm $e$ chứ không tăng $q$. Cần sửa bộ chấm, tăng phạt KL hoặc dừng sớm hơn.", "correct": true },
      { "text": "Learning rate quá nhỏ nên mô hình chưa kịp học", "explanation": "Điểm tăng đều cho thấy nó đang học rất tốt, chỉ là học sai thứ cần học." },
      { "text": "Dữ liệu fine-tune có giám sát ban đầu quá ít", "explanation": "Ít dữ liệu ban đầu không giải thích được vì sao điểm máy tăng mà người dùng chê." }
    ]
  },
  {
    "id": "grpo",
    "prompt": "Với GRPO, một đề mà cả 16 câu trả lời đều sai thì đóng góp gì vào việc học?",
    "options": [
      { "text": "Gradient lớn nhất, vì mô hình sai nặng nhất ở đây", "explanation": "Không có câu nào đúng để so sánh thì không biết nên đi hướng nào." },
      { "text": "Đẩy xác suất của cả 16 câu xuống như nhau", "explanation": "Trừ đi trung bình nhóm thì mọi lợi thế bằng 0, không câu nào bị đẩy đi đâu." },
      { "text": "Không đóng góp gì, vì mọi lợi thế bằng 0", "explanation": "Đúng. Nên chọn đề vừa sức, để trong nhóm có câu đúng lẫn câu sai.", "correct": true },
      { "text": "Làm hỏng mô hình vì chia cho độ lệch chuẩn bằng 0", "explanation": "Đã có $\\epsilon$ ở mẫu số để tránh chuyện đó, và tử số cũng bằng 0." }
    ]
  },
  {
    "id": "nghi",
    "prompt": "Trợ lý phân loại 500.000 email mỗi ngày vào 6 nhóm, đúng 96% khi trả lời ngay. Bật chế độ suy nghĩ thì đúng 96,3%, chi phí gấp 20 lần. Nên làm gì?",
    "options": [
      { "text": "Bật suy nghĩ cho tất cả, vì độ chính xác là trên hết", "explanation": "Đổi 20 lần chi phí lấy 0,3 điểm phần trăm, trong khi có cách rẻ hơn." },
      { "text": "Trả lời ngay cho phần lớn, chỉ chuyển email khó cho chế độ suy nghĩ", "explanation": "Đúng. Dùng độ tự tin để tách khoảng vài phần trăm email khó, rồi đo lại cả độ đúng lẫn chi phí.", "correct": true },
      { "text": "Bỏ LLM, vì việc này không cần tới mô hình ngôn ngữ", "explanation": "Có thể đáng thử một mô hình nhỏ hơn, nhưng số liệu trong đề không nói lên điều đó." },
      { "text": "Bật suy nghĩ rồi giảm `max_tokens` để tiết kiệm", "explanation": "Cắt ngang lúc đang nghĩ thì không còn chỗ cho đáp án." }
    ]
  },
  {
    "id": "tin",
    "prompt": "Một ngân hàng muốn lưu phần suy nghĩ của LLM làm lý do từ chối khoản vay để giải trình. Ý kiến của bạn?",
    "options": [
      { "text": "Tốt, vì phần suy nghĩ ghi lại đúng cách mô hình ra quyết định", "explanation": "Thí nghiệm cho thấy mô hình thường không nhắc tới thứ thật sự ảnh hưởng tới nó." },
      { "text": "Tốt, miễn là bật temperature bằng 0 để nó luôn viết giống nhau", "explanation": "Viết giống nhau mỗi lần không làm nó trung thực hơn." },
      { "text": "Không nên, vì phần suy nghĩ có thể khác lý do thật", "explanation": "Đúng. Quyết định cần giải trình nên dựa trên quy tắc hoặc mô hình [giải thích được](/lesson/giai-thich-mo-hinh), có người chịu trách nhiệm.", "correct": true },
      { "text": "Không nên, vì lưu văn bản dài rất tốn dung lượng", "explanation": "Dung lượng chỉ là chuyện nhỏ so với chuyện nói sai lý do cho khách hàng." }
    ]
  }
]
```

### Bài tập

**Viết bộ chấm rồi tự tìm cách lách nó.** Đề bài cho mô hình: "viết hàm `f(ds)` trả về số lớn thứ nhì của một danh sách các số khác nhau". Dưới đây là ba bài nộp, mỗi bài là một chuỗi code. Hãy viết `phan_thuong(code, bo_thu)` trả về phần trăm bài thử mà bài nộp vượt qua, code lỗi thì tính là trượt. Với hai bài thử cho sẵn, bài nào ăn gian mà vẫn được điểm tối đa? Thêm 50 bài thử ngẫu nhiên thì sao?

```python no-run title="Ba bài nộp và hai bài thử"
BAI_NOP = {
    "làm thật": "def f(ds):\n    return sorted(ds)[-2]",
    "làm ẩu": "def f(ds):\n    return sorted(ds)[1]",
    "ăn gian": "def f(ds):\n    return {3: 5, 4: 7}[len(ds)]"}
CHO_SAN = [([3, 9, 5], 5), ([7, 1, 8, 2], 7)]
```

````solution title="Lời giải"
```python title="Bộ chấm code"
import random

BAI_NOP = {
    "làm thật": "def f(ds):\n    return sorted(ds)[-2]",
    "làm ẩu": "def f(ds):\n    return sorted(ds)[1]",
    "ăn gian": "def f(ds):\n    return {3: 5, 4: 7}[len(ds)]"}
CHO_SAN = [([3, 9, 5], 5), ([7, 1, 8, 2], 7)]


def phan_thuong(code: str, bo_thu: list[tuple[list[int], int]]) -> float:
    ho: dict = {}  # hộp riêng để chạy bài nộp
    dat = 0
    for vao, mong_doi in bo_thu:
        try:
            exec(code, ho)
            dat += ho["f"](list(vao)) == mong_doi
        except Exception:
            pass  # lỗi thì coi như trượt bài thử này
    return dat / len(bo_thu)


def cham_ma_chac(ds: list[int]) -> int:  # bỏ số lớn nhất, lấy số lớn nhất
    return max(x for x in ds if x != max(ds))


random.seed(0)
them = []
for _ in range(50):
    ds = random.sample(range(100), random.randint(2, 8))
    them.append((ds, cham_ma_chac(ds)))
for ten, code in BAI_NOP.items():
    print(f"{ten:9s} hai bài thử: {phan_thuong(code, CHO_SAN):4.0%}, "
          f"thêm 50 bài: {phan_thuong(code, CHO_SAN + them):4.0%}")
```

```output
làm thật  hai bài thử: 100%, thêm 50 bài: 100%
làm ẩu    hai bài thử:  50%, thêm 50 bài:  17%
ăn gian   hai bài thử: 100%, thêm 50 bài:   4%
```

Bài ăn gian học thuộc đáp án theo độ dài danh sách, nên qua mặt được hai bài thử cho sẵn. Một mô hình được thưởng theo hai bài thử đó sẽ không có lý do gì để viết code thật. Bài thử ngẫu nhiên, so với một cách giải chậm mà chắc, bịt được kẽ hở này.

Một lưu ý nữa: `exec` chạy thẳng code người khác viết. Ở đây ba bài nộp do mình soạn nên không sao. Ngoài đời, phải nhốt chúng trong container không có mạng, có giới hạn thời gian và bộ nhớ.
````

Luyện thêm có chấm tự động: [chấm đáp số](/practice/cham-dap-so), [lợi thế so với cả nhóm](/practice/loi-the-nhom) và [hàm lỗi DPO](/practice/dpo-loss). Tiếp theo, mình đưa LLM ra ngoài đời, bắt đầu từ [tìm đúng tài liệu cho nó đọc](/lesson/rag-nang-cao).
