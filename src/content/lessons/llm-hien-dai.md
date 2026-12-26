## Trực giác

Chiếc xe máy năm 1990 và chiếc xe năm nay vẫn là hai bánh, một yên, một tay lái. Nhưng bên trong đã đổi gần hết: phun xăng điện tử, phanh đĩa, khóa thông minh. Không ai phát minh lại cái xe. Người ta thay từng linh kiện, mỗi lần để đỡ tốn xăng hoặc chạy nhanh hơn một chút.

LLM cũng vậy. Llama, Qwen, DeepSeek vẫn là khung [Transformer](/lesson/kien-truc-transformer) bạn đã biết: attention, feed-forward, cộng tắt, xếp chồng. Vậy mà một mô hình mở bây giờ đọc được vài trăm nghìn token và viết hàng chục token mỗi giây trên một chiếc GPU. Khác biệt nằm ở các linh kiện.

Muốn hiểu vì sao người ta thay những thứ đó, hãy nhớ một điều hơi bất ngờ: khi viết văn bản, GPU **không** chậm vì tính toán. Nó chậm vì **bê dữ liệu**. Để viết ra *một* token, máy phải đọc *toàn bộ* trọng số từ bộ nhớ một lần, dù chỉ nhân cộng rất ít. Giống như đầu bếp xào một món mất hai phút, nhưng phải chạy ra kho lấy nguyên liệu mất mười phút. Gần như mọi cải tiến dưới đây đều trả lời một câu hỏi: làm sao đỡ phải chạy ra kho?

```video
{
  "title": "AI Talk Việt | Ep52 - Tổng hợp xu hướng kiến trúc LLM hiện đại trong năm 2025",
  "source": "AI Talk Việt",
  "youtubeId": "iHbn33-imIs",
  "searchQuery": "AI Talk Việt AI Talk Việt Ep52 - Tổng hợp xu hướng kiến trúc LLM hiện đại trong năm 2025",
  "length": "11:38",
  "lang": "vi",
  "note": "Điểm qua những xu hướng kiến trúc của các LLM gần đây. Xem để biết tên gọi trước khi vào chi tiết."
}
```

## Nền tảng toán học

### KV cache: cuốn sổ ngày càng dày

Khi viết token mới, mô hình cần key và value của mọi token cũ. Tính lại thì phí, nên ta ghi vào **KV cache**. Cuốn sổ này nặng bao nhiêu?

$$
M_{\mathrm{KV}} = 2 \, L \, h_{\mathrm{kv}} \, d_k \, T \, b
\tag{1}
$$

- $L$: số lớp. $h_{\mathrm{kv}}$: số đầu của key và value. $d_k$: độ dài vector mỗi đầu. $T$: số token đã đọc và viết. $b$: số byte cho một con số, FP16 là 2. Số 2 đứng đầu là vì có cả key lẫn value. Kết quả tính bằng byte.

Llama 3 8B mà để đủ 32 đầu thì mỗi token tốn 512 KB. Đoạn chat 8.000 token tốn 4 GB, chỉ cho *một* người dùng. Phục vụ mười người cùng lúc là hết sạch GPU 48 GB. Và mỗi bước viết lại phải đọc cả cuốn sổ đó.

### Nhiều câu hỏi, dùng chung bảng tên

**Grouped-query attention** (GQA) nhận xét: 32 đầu có thể đặt 32 câu hỏi khác nhau, nhưng không nhất thiết cần 32 bộ bảng tên và câu chuyện riêng. Cho mỗi nhóm 4 đầu dùng chung một bộ:

$$
\mathbf{Z}^{(r)} = \operatorname{softmax}\left(\frac{\mathbf{Q}^{(r)} \mathbf{K}^{(g)\top}}{\sqrt{d_k}} + \mathbf{M}\right) \mathbf{V}^{(g)},
\qquad
g = \left\lfloor \frac{r\, h_{\mathrm{kv}}}{h} \right\rfloor
\tag{2}
$$

- $r = 0, \dots, h - 1$: số thứ tự đầu query. $g$: nhóm key và value mà đầu đó dùng.
- $\mathbf{Q}^{(r)}, \mathbf{K}^{(g)}, \mathbf{V}^{(g)}$: $(T \times d_k)$. $\mathbf{M}$: $(T \times T)$, causal mask. $\mathbf{Z}^{(r)}$: $(T \times d_k)$.

$h_{\mathrm{kv}} = h$ là attention nhiều đầu quen thuộc. $h_{\mathrm{kv}} = 1$ gọi là **multi-query** (MQA), tiết kiệm nhất nhưng kém hơn một chút. Llama 3 8B và Qwen3 4B chọn ở giữa: 32 đầu query, 8 đầu key và value, nên KV cache nhỏ đi 4 lần. DeepSeek đi đường khác: ghi vào sổ một bản tóm tắt ngắn của key và value, lúc cần mới bung ra. Cách đó tên là **multi-head latent attention** (MLA).

### Hai linh kiện nhỏ: RMSNorm và SwiGLU

$$
\operatorname{RMSNorm}(\mathbf{x}) = \boldsymbol{\gamma} \odot \frac{\mathbf{x}}{\sqrt{\frac{1}{d}\sum_{i=1}^{d} x_i^2 + \epsilon}}
\tag{3}
$$

$$
\operatorname{FFN}(\mathbf{x}) = \mathbf{W}_3 \left( \operatorname{SiLU}(\mathbf{W}_1 \mathbf{x}) \odot \mathbf{W}_2 \mathbf{x} \right),
\qquad
\operatorname{SiLU}(z) = z\, \sigma(z)
\tag{4}
$$

- $\mathbf{x}, \boldsymbol{\gamma}$: $(d)$. $\odot$: nhân từng phần tử. $\epsilon$: số rất nhỏ để không chia cho 0.
- $\mathbf{W}_1, \mathbf{W}_2$: $(d_{\mathrm{ff}} \times d)$. $\mathbf{W}_3$: $(d \times d_{\mathrm{ff}})$.

RMSNorm là layer norm bỏ bước trừ trung bình: đỡ một phép tính, chất lượng như cũ. SwiGLU cho nhánh thứ hai làm **cánh cổng**: nó quyết định mỗi thành phần được đi qua bao nhiêu. Đổi lại có ba ma trận thay vì hai.

### FlashAttention: cùng đáp án, ít bê đồ hơn

Bảng điểm $\mathbf{S}$ của attention có $T^2$ ô. Với $T = 32.000$, chỉ một đầu đã là một tỉ ô. Cách làm thường: tính cả bảng, ghi ra bộ nhớ lớn, đọc lại để softmax, lại ghi ra, rồi đọc lại để nhân với $\mathbf{V}$. **FlashAttention** chia bảng thành ô nhỏ vừa với bộ nhớ nhanh nằm sát bộ xử lý, làm trọn từng ô rồi vứt đi. Nó cho ra **đúng** kết quả cũ, không phải xấp xỉ.

Mẹo nằm ở chỗ softmax cần tổng của cả hàng, mà ta mới thấy một phần. Ta giữ ba con số chạy dọc theo hàng: số lớn nhất tới giờ $m$, tổng $s$ và tổng có trọng số $\mathbf{z}$. Gặp khối mới có số lớn nhất $m'$ thì chỉnh lại:

$$
\begin{aligned}
m^{*} &= \max(m, m') \\
s &\leftarrow e^{m - m^{*}} s + \sum_{j \in \mathrm{block}} e^{s_j - m^{*}} \\[1.4em]
\mathbf{z} &\leftarrow e^{m - m^{*}} \mathbf{z} + \sum_{j \in \mathrm{block}} e^{s_j - m^{*}} \mathbf{v}_j
\end{aligned}
\tag{5}
$$

- $s_j$: điểm của key thứ $j$ trong khối. $\mathbf{v}_j, \mathbf{z}$: $(d_k)$. $m, m', m^{*}, s$: con số. Đi hết hàng thì đáp án là $\mathbf{z} / s$.

### MoE: phòng khám nhiều bác sĩ

Phòng khám có tám bác sĩ. Bạn đau răng thì gặp bác sĩ răng, không cần cả tám người cùng khám. **Mixture of Experts** (MoE) thay khối feed-forward bằng $E$ khối nhỏ gọi là **chuyên gia**, cộng một **bộ chia việc** chọn ra $k$ chuyên gia cho *mỗi token*:

$$
\mathbf{y} = \sum_{e \in \operatorname{top-}k(\mathbf{g})} \alpha_e \operatorname{FFN}_e(\mathbf{x}),
\qquad
\mathbf{g} = \mathbf{W}_g \mathbf{x},
\qquad
\alpha_e = \frac{e^{g_e}}{\sum_{e' \in \operatorname{top-}k} e^{g_{e'}}}
\tag{6}
$$

- $\mathbf{x}, \mathbf{y}$: $(d)$. $\mathbf{W}_g$: $(E \times d)$. $\mathbf{g}$: $(E)$, điểm của từng chuyên gia. $\alpha_e$: tỉ trọng, cộng lại bằng 1.

Kiến thức chứa trong *tất cả* tham số, còn tiền tính toán chỉ trả cho *phần được gọi*. Vì vậy MoE luôn được giới thiệu bằng hai con số:

| Mô hình | Tổng tham số | Chạy cho mỗi token |
|---|---|---|
| Mixtral 8x7B | 47 tỉ | 13 tỉ |
| Qwen3-30B-A3B | 30,5 tỉ | 3,3 tỉ |
| DeepSeek-V3 | 671 tỉ | 37 tỉ |
| DeepSeek V4-Pro ([nguồn](https://www.sebastianraschka.com/llm-architecture-gallery/active-parameter-ratio/)) | 1.600 tỉ | 49 tỉ |

Cái giá: vẫn phải có đủ bộ nhớ để chứa *tổng* tham số. Và nếu bộ chia việc cứ gửi hết cho một bác sĩ thì bảy người kia ngồi chơi, chẳng ai học được gì. Vì vậy lúc huấn luyện người ta phạt việc chia lệch, hoặc cộng thêm điểm cho chuyên gia đang rảnh.

### Speculative decoding: để người tập sự viết nháp

Một mô hình lớn chấm điểm 5 token *cùng lúc* gần như nhanh bằng chấm 1 token, vì phần lớn thời gian là bê trọng số. Nhưng khi viết, nó phải đi từng token một. **Speculative decoding** tận dụng chỗ trống đó: một mô hình nhỏ viết nháp $k$ token, mô hình lớn đọc cả $k$ token trong một lượt rồi duyệt lần lượt. Token $x$ được nhận với xác suất:

$$
\min\left(1, \frac{p(x)}{q(x)}\right)
\tag{7}
$$

- $p, q$: phân phối của mô hình lớn và mô hình nhỏ cho vị trí đó, $(V)$.

Bị từ chối thì bốc lại từ phần mà mô hình nhỏ còn thiếu, $\max(0, p - q)$ chia lại cho tổng bằng 1, rồi bỏ mọi token nháp phía sau. Điều đẹp nhất: kết quả có **đúng phân phối** của mô hình lớn, như thể mô hình nhỏ chưa từng tồn tại. Nếu mỗi token nháp được nhận với xác suất $\alpha$ thì mỗi lượt của mô hình lớn cho ra trung bình:

$$
\mathbb{E}[\mathrm{tokens}] = 1 + \alpha + \alpha^2 + \dots + \alpha^k = \frac{1 - \alpha^{k+1}}{1 - \alpha}
\tag{8}
$$

- $k$: số token viết nháp. $\alpha$: tỉ lệ được nhận, giả định vị trí nào cũng như nhau. Kết quả là một con số.

````solution title="Vì sao phân phối vẫn đúng là p?"
Xét một token $x$ bất kỳ. Nó được viết ra theo hai đường.

Đường một, được nháp rồi được nhận: $q(x) \min(1, p(x)/q(x)) = \min(q(x), p(x))$.

Đường hai, token nháp bị từ chối rồi bốc lại trúng $x$. Xác suất bị từ chối là $1 - \sum_y \min(p(y), q(y))$. Tổng của $\max(0, p - q)$ cũng đúng bằng số đó, vì $\max(0, p - q) = p - \min(p, q)$. Vậy nhân hai thứ với nhau, phần chia lại triệt tiêu, còn đúng $\max(0, p(x) - q(x))$.

Cộng hai đường: $\min(p, q) + \max(0, p - q) = p(x)$. Mô hình nhỏ kém tới đâu cũng chỉ làm *chậm*, không làm *sai*.
````

### Đọc được văn bản dài hơn

Độ dài ngữ cảnh tăng từ 1.024 token ở GPT-2 lên hàng trăm nghìn nhờ gộp nhiều thứ: RoPE được kéo giãn để chịu được vị trí xa, FlashAttention để khỏi hết bộ nhớ, và dữ liệu huấn luyện có văn bản dài thật. Một số mô hình còn cho phần lớn các lớp chỉ nhìn một **cửa sổ trượt**, ví dụ 4.096 token gần nhất, để KV cache thôi dày thêm. Nhưng *nhận được* 200.000 token không có nghĩa là *dùng tốt* cả 200.000. Thông tin nằm giữa một tài liệu rất dài thường bị bỏ sót nhiều hơn ở đầu và cuối.

### Không dùng attention thì sao?

Attention nhìn lại mọi token, nên văn bản dài gấp đôi thì việc gấp bốn, và cuốn sổ KV cứ dày lên. [RNN](/lesson/mo-hinh-chuoi-rnn-lstm) thì ngược lại: trí nhớ cố định, token nào cũng tốn công như nhau, nhưng khó tính song song và hay quên.

**Mô hình không gian trạng thái** (state space model), nổi nhất là **Mamba**, đứng ở giữa. Trí nhớ được cập nhật bằng một phép *tuyến tính*, nên lúc huấn luyện gộp cả câu lại tính song song được. Lúc viết thì nó chạy như RNN, không cần KV cache. Bù lại, nó kém hơn khi phải chép chính xác một chi tiết nằm rất xa. Vì vậy nhiều mô hình xen kẽ: vài lớp Mamba rồi một lớp attention, gọi là mô hình **lai** (hybrid).

## Trực quan hóa và video

![Trái: bộ nhớ KV cache theo độ dài văn bản của một mô hình 4 tỉ tham số, để đủ 32 đầu thì tới gần 19 GB ở 32 nghìn token, GQA với 8 đầu chỉ còn gần 5 GB. Giữa: bộ chia việc của MoE gửi mỗi token tới hai trong tám chuyên gia. Phải: số token viết được trong một lượt của mô hình lớn tăng theo tỉ lệ nhận nháp, với 2, 4 và 8 token nháp.](/images/llm-hien-dai.svg)

**Tự thử:**

1. Ở hình trái, một GPU 24 GB đang giữ mô hình 4 bit nặng 2,5 GB. Với 8 đầu key và value, phục vụ được khoảng mấy khách cùng lúc nếu mỗi khách dùng 8.000 token?
2. Ở hình phải, nếu tỉ lệ nhận nháp là 50% thì viết nháp 8 token có đáng hơn 4 token không?
3. Bạn cần chạy LLM trên laptop 32 GB RAM, không có GPU. Mô hình đặc 27 tỉ tham số hay MoE 30 tỉ có 3 tỉ tham số chạy mỗi token? Vì sao?

````solution title="Đáp án phần Tự thử"
**Câu 1.** Mỗi khách tốn khoảng 1,2 GB ở 8.000 token. Còn 21,5 GB trống, chia ra được chừng 18 khách, trên thực tế ít hơn vì còn cần chỗ cho phép tính trung gian. Nếu để đủ 32 đầu, chỉ được 4 khách.

**Câu 2.** Không. Ở 50%, công thức (8) cho 1,94 token với $k = 4$ và 1,996 với $k = 8$. Gần như bằng nhau, mà mô hình nhỏ phải viết gấp đôi. Nháp dài chỉ đáng khi mô hình nhỏ đoán trúng thường xuyên.

**Câu 3.** Chọn MoE. Cả hai chiếm bộ nhớ gần bằng nhau, khoảng 17 GB ở 4 bit. Nhưng mỗi token, mô hình đặc phải đọc cả 27 tỉ tham số còn MoE chỉ đọc 3 tỉ, nên nhanh hơn khoảng tám, chín lần trên cùng một thanh RAM.
````

```video
{
  "title": "A Visual Guide to Mixture of Experts (MoE) in LLMs",
  "source": "Maarten Grootendorst",
  "youtubeId": "sOPDGQjFcuM",
  "searchQuery": "Maarten Grootendorst A Visual Guide to Mixture of Experts MoE in LLMs",
  "length": "19:44",
  "lang": "en",
  "note": "Mixture of Experts bằng hình vẽ: bộ chia việc, chuyên gia, và chuyện chia việc cho đều."
}
```

```video
{
  "title": "How LLMs Get Faster Without Changing Their Outputs | Speculative Decoding",
  "source": "Jia-Bin Huang",
  "youtubeId": "l8gWQlrVOKQ",
  "searchQuery": "Jia-Bin Huang How LLMs Get Faster Without Changing Their Outputs Speculative Decoding",
  "length": "24:35",
  "lang": "en",
  "note": "Speculative decoding từ ý tưởng tới chứng minh vì sao kết quả không đổi."
}
```

```video
{
  "title": "How FlashAttention Accelerates Generative AI Revolution",
  "source": "Jia-Bin Huang",
  "youtubeId": "gBMO1JZav44",
  "searchQuery": "Jia-Bin Huang How FlashAttention Accelerates Generative AI Revolution",
  "length": "11:54",
  "lang": "en",
  "note": "FlashAttention làm gì với bộ nhớ, vẽ rất rõ."
}
```

```video
{
  "title": "LLaMA explained: KV-Cache, Rotary Positional Embedding, RMS Norm, Grouped Query Attention, SwiGLU",
  "source": "Umar Jamil",
  "youtubeId": "Mn_9W1nCFLo",
  "searchQuery": "Umar Jamil LLaMA explained KV-Cache Rotary Positional Embedding RMS Norm Grouped Query Attention SwiGLU",
  "length": "1:10:55",
  "lang": "en",
  "note": "Đi qua từng linh kiện của Llama: KV cache, RoPE, RMSNorm, GQA, SwiGLU."
}
```

```video
{
  "title": "Mixture of Experts MoE cho mô hình ngôn ngữ",
  "source": "InoTechViet Channel",
  "youtubeId": "HPj94s_xHTs",
  "searchQuery": "InoTechViet Channel Mixture of Experts MoE cho mô hình ngôn ngữ",
  "length": "49:13",
  "lang": "vi",
  "note": "Mixture of Experts cho mô hình ngôn ngữ, giảng chậm và đầy đủ."
}
```

## Code thực hành

### Đếm tham số từ bản thiết kế

Mỗi mô hình mở đều kèm một file cấu hình. Chỉ cần vài con số trong đó là tính ra được mọi thứ:

```python title="Từ cấu hình tới số tham số và KV cache"
from dataclasses import dataclass


@dataclass
class CauHinh:
    ten: str
    V: int  # số token trong từ điển
    d: int  # độ dài vector mỗi token
    L: int  # số lớp
    h: int  # số đầu query
    h_kv: int  # số đầu key và value
    d_k: int  # độ dài mỗi đầu
    d_ff: int  # bề rộng feed-forward
    chung_bang: bool  # lớp ra dùng lại bảng embedding
    qk_norm: bool = False  # chuẩn hóa thêm query và key


def tham_so(c: CauHinh) -> int:
    attention = c.d * c.d_k * (2 * c.h + 2 * c.h_kv)  # Q, O và K, V
    ffn = 3 * c.d * c.d_ff  # ba ma trận của SwiGLU
    chuan = 2 * c.d + 2 * c.d_k * c.qk_norm
    bang = c.V * c.d * (1 if c.chung_bang else 2)
    return c.L * (attention + ffn + chuan) + bang + c.d


def kv_cache(c: CauHinh, T: int, so_dau: int) -> float:
    """Công thức (1), tính bằng GB, mỗi số 2 byte."""
    return 2 * c.L * so_dau * c.d_k * T * 2 / 1e9


for c in (CauHinh("Llama 3 8B", 128_256, 4096, 32, 32, 8, 128, 14_336,
                  False),
          CauHinh("Qwen3 4B", 151_936, 2560, 36, 32, 8, 128, 9728, True,
                  True)):
    print(f"{c.ten}: {tham_so(c):,} tham số")
    for T in (1_000, 8_000, 32_000):
        print(f"   {T:6,d} token | đủ {c.h} đầu {kv_cache(c, T, c.h):5.2f}"
              f" GB | GQA {c.h_kv} đầu {kv_cache(c, T, c.h_kv):5.2f} GB")
```

```output
Llama 3 8B: 8,030,261,248 tham số
    1,000 token | đủ 32 đầu  0.52 GB | GQA 8 đầu  0.13 GB
    8,000 token | đủ 32 đầu  4.19 GB | GQA 8 đầu  1.05 GB
   32,000 token | đủ 32 đầu 16.78 GB | GQA 8 đầu  4.19 GB
Qwen3 4B: 4,022,468,096 tham số
    1,000 token | đủ 32 đầu  0.59 GB | GQA 8 đầu  0.15 GB
    8,000 token | đủ 32 đầu  4.72 GB | GQA 8 đầu  1.18 GB
   32,000 token | đủ 32 đầu 18.87 GB | GQA 8 đầu  4.72 GB
```

Con số của Qwen3 4B khớp từng đơn vị với tổng số phần tử trong file mô hình thật mà mình tải về để làm [bài trước](/lesson/prompt-va-llm-api). Bản nén 4 bit của nó nặng 2,5 GB, vậy mà KV cache đủ 32 đầu ở 32.000 token nặng tới gần 19 GB. Cuốn sổ nặng gấp hơn bảy lần bộ não.

### Một khối kiểu Llama

```python title="GQA, RMSNorm và SwiGLU bằng NumPy"
import numpy as np

rng = np.random.default_rng(0)


def rms_norm(x: np.ndarray) -> np.ndarray:
    return x / np.sqrt((x**2).mean(-1, keepdims=True) + 1e-6)  # (3)


def gqa(X: np.ndarray, W: dict[str, np.ndarray], h: int, h_kv: int
        ) -> np.ndarray:
    """X: (T, d). Key và value chỉ có h_kv đầu, công thức (2)."""
    T, d = X.shape
    d_k = d // h
    Q = (X @ W["q"]).reshape(T, h, d_k).transpose(1, 0, 2)
    K = (X @ W["k"]).reshape(T, h_kv, d_k).transpose(1, 0, 2)
    V = (X @ W["v"]).reshape(T, h_kv, d_k).transpose(1, 0, 2)
    K, V = (np.repeat(M, h // h_kv, axis=0) for M in (K, V))  # dùng chung
    S = Q @ K.transpose(0, 2, 1) / np.sqrt(d_k)  # (h, T, T)
    S[:, np.triu(np.ones((T, T), dtype=bool), 1)] = -np.inf
    A = np.exp(S - S.max(-1, keepdims=True))
    A /= A.sum(-1, keepdims=True)
    return (A @ V).transpose(1, 0, 2).reshape(T, d) @ W["o"]


def swiglu(X: np.ndarray, W: dict[str, np.ndarray]) -> np.ndarray:
    z = X @ W["1"]
    cong = z / (1 + np.exp(-z))  # SiLU(z) = z * sigmoid(z)
    return (cong * (X @ W["2"])) @ W["3"]  # (4)


def tao(d: int, h: int, h_kv: int, d_ff: int) -> dict[str, np.ndarray]:
    kv = d // h * h_kv
    shape = {"q": (d, d), "k": (d, kv), "v": (d, kv), "o": (d, d),
             "1": (d, d_ff), "2": (d, d_ff), "3": (d_ff, d)}
    return {ten: rng.normal(0, d**-0.5, s) for ten, s in shape.items()}


T, d, h = 6, 64, 8
X = rng.normal(size=(T, d))
for h_kv in (8, 2, 1):
    W = tao(d, h, h_kv, d_ff=160)
    H = X + gqa(rms_norm(X), W, h, h_kv)
    Y = H + swiglu(rms_norm(H), W)
    so = sum(W[k].size for k in "qkvo")
    print(f"h_kv = {h_kv}: ra {Y.shape}, attention {so:6,d} tham số, "
          f"nhớ {2 * d // h * h_kv:3d} số cho mỗi token mỗi lớp")
```

```output
h_kv = 8: ra (6, 64), attention 16,384 tham số, nhớ 128 số cho mỗi token mỗi lớp
h_kv = 2: ra (6, 64), attention 10,240 tham số, nhớ  32 số cho mỗi token mỗi lớp
h_kv = 1: ra (6, 64), attention  9,216 tham số, nhớ  16 số cho mỗi token mỗi lớp
```

### Softmax từng khối, ý tưởng lõi của FlashAttention

```python title="Không bao giờ tạo bảng T nhân T"
import numpy as np

rng = np.random.default_rng(1)
T, d_k, KHOI = 1024, 32, 128
Q, K, V = rng.normal(size=(3, T, d_k))

S = Q @ K.T / np.sqrt(d_k)  # cách thường: cả bảng 1024 x 1024
A = np.exp(S - S.max(1, keepdims=True))
chuan = A / A.sum(1, keepdims=True) @ V

m = np.full((T, 1), -np.inf)  # số lớn nhất tới giờ của từng hàng
s = np.zeros((T, 1))  # tổng exp
z = np.zeros((T, d_k))  # tổng có trọng số
for j in range(0, T, KHOI):
    khoi = Q @ K[j:j + KHOI].T / np.sqrt(d_k)  # chỉ (T, KHOI)
    moi = np.maximum(m, khoi.max(1, keepdims=True))
    co = np.exp(m - moi)  # hạ phần cũ xuống thang mới, công thức (5)
    e = np.exp(khoi - moi)
    s = co * s + e.sum(1, keepdims=True)
    z = co * z + e @ V[j:j + KHOI]
    m = moi
print("giống hệt cách thường:", np.allclose(z / s, chuan))
print(f"bảng điểm lớn nhất phải giữ: {S.size:,} so với {khoi.size:,} ô")
```

```output
giống hệt cách thường: True
bảng điểm lớn nhất phải giữ: 1,048,576 so với 131,072 ô
```

Bản thật còn chia cả theo hàng, và viết bằng CUDA để mỗi ô nằm gọn trong bộ nhớ nhanh. Trong PyTorch bạn không cần viết gì: `F.scaled_dot_product_attention` tự dùng nó khi có GPU phù hợp.

### Bộ chia việc của MoE

```python title="Mỗi token chỉ gặp hai chuyên gia"
import numpy as np

rng = np.random.default_rng(0)
d, d_ff, E, k = 32, 64, 8, 2
W1 = rng.normal(0, d**-0.5, (E, d, d_ff))
W2 = rng.normal(0, d_ff**-0.5, (E, d_ff, d))
W_g = rng.normal(0, d**-0.5, (d, E))  # bộ chia việc


def moe(X: np.ndarray, cong: np.ndarray | float = 0.0
        ) -> tuple[np.ndarray, np.ndarray]:
    """X: (T, d). `cong` là điểm cộng thêm cho từng chuyên gia, (E,)."""
    g = X @ W_g  # (T, E)
    chon = np.argsort(-(g + cong), axis=1)[:, :k]  # (T, k)
    diem = np.take_along_axis(g, chon, axis=1)
    alpha = np.exp(diem - diem.max(1, keepdims=True))
    alpha /= alpha.sum(1, keepdims=True)
    Y = np.zeros_like(X)
    for e in range(E):  # gom mọi token của chuyên gia e, tính một lượt
        t, cot = np.nonzero(chon == e)
        ra = np.maximum(X[t] @ W1[e], 0) @ W2[e]
        Y[t] += alpha[t, cot, None] * ra
    return Y, np.bincount(chon.ravel(), minlength=E)


# Văn bản thật không đều: nhiều token na ná nhau
X = rng.normal(size=(2000, d)) + 1.5 * rng.normal(size=d)
Y, tai = moe(X)
print("đầu ra:", Y.shape)
print("số token mỗi chuyên gia nhận:", tai)

cong = np.zeros(E)
for _ in range(300):  # ai đông khách thì trừ điểm, ai vắng thì cộng
    cong -= 0.02 * np.sign(moe(X, cong)[1] - len(X) * k / E)
print("sau khi cân lại:            ", moe(X, cong)[1])
```

```output
đầu ra: (2000, 32)
số token mỗi chuyên gia nhận: [1788    3  722  132   12  519  738   86]
sau khi cân lại:             [502 516 491 490 497 503 509 492]
```

Ban đầu có chuyên gia ngồi chơi, có người quá tải. Cộng trừ điểm cho tới khi đều là cách DeepSeek-V3 dùng. Điểm cộng chỉ ảnh hưởng việc *chọn ai*, không ảnh hưởng tỉ trọng $\alpha$.

### Speculative decoding vẫn đúng phân phối

Hai "mô hình" ở đây là hai bảng xác suất từ kế tiếp trên từ điển 8 token. Mô hình nhỏ là bản pha thêm nhiễu của mô hình lớn:

```python title="Viết nháp, duyệt, và kiểm tra bằng số"
import numpy as np

rng = np.random.default_rng(0)
V = 8
P = rng.dirichlet(np.full(V, 0.7), size=V)  # lớn: P[x] là phân phối sau x
Q = 0.7 * P + 0.3 * rng.dirichlet(np.ones(V), size=V)  # nhỏ, gần giống


def viet(k: int, N: int) -> tuple[list[int], int]:
    """Viết ít nhất N token. Trả về chuỗi và số lượt gọi mô hình lớn."""
    ra, luot = [0], 0
    while len(ra) < N:
        nhap = [ra[-1]]
        for _ in range(k):  # mô hình nhỏ viết nháp k token
            nhap.append(int(rng.choice(V, p=Q[nhap[-1]])))
        luot += 1  # mô hình lớn chấm cả k chỗ trong một lượt
        for x, y in zip(nhap, nhap[1:]):
            if rng.random() < P[x, y] / Q[x, y]:  # công thức (7)
                ra.append(y)
                continue
            thieu = np.maximum(P[x] - Q[x], 0)
            ra.append(int(rng.choice(V, p=thieu / thieu.sum())))
            break
        else:  # nhận hết thì được tặng thêm một token
            ra.append(int(rng.choice(V, p=P[nhap[-1]])))
    return ra, luot


for k in (1, 4, 8):
    ra, luot = viet(k, 20_000)
    dem = np.zeros((V, V))
    np.add.at(dem, (ra[:-1], ra[1:]), 1)
    hang = dem.sum(1, keepdims=True)
    nhan = float((hang[:, 0] / hang.sum()) @ np.minimum(P, Q).sum(1))
    ly_thuyet = (1 - nhan ** (k + 1)) / (1 - nhan)  # công thức (8)
    print(f"nháp {k}: {len(ra) / luot:.2f} token mỗi lượt "
          f"(lý thuyết {ly_thuyet:.2f}), "
          f"lệch xác suất nhiều nhất {np.abs(dem / hang - P).max():.3f}")
```

```output
nháp 1: 1.86 token mỗi lượt (lý thuyết 1.85), lệch xác suất nhiều nhất 0.018
nháp 4: 3.73 token mỗi lượt (lý thuyết 3.73), lệch xác suất nhiều nhất 0.016
nháp 8: 5.04 token mỗi lượt (lý thuyết 5.17), lệch xác suất nhiều nhất 0.026
```

Đếm lại từ chuỗi đã viết, xác suất trùng với mô hình lớn, chỉ lệch chút ít do may rủi. Còn số lượt gọi mô hình lớn thì giảm nhiều lần.

### KV cache trên mô hình thật

Giờ thử với Qwen3 0.6B thật, chạy trên CPU. Mình viết vòng lặp sinh chữ bằng tay để đo từng token:

```python no-run title="Có và không có KV cache"
import time

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

TEN = "Qwen/Qwen3-0.6B"
tok = AutoTokenizer.from_pretrained(TEN)
mo_hinh = AutoModelForCausalLM.from_pretrained(TEN, dtype=torch.float32)

cau = [{"role": "user",
        "content": "Kể chuyện về chú mèo ở quán cà phê, khoảng 200 chữ."}]
dau = tok.apply_chat_template(cau, add_generation_prompt=True,
                              enable_thinking=False, return_dict=False,
                              return_tensors="pt")


@torch.no_grad()
def viet(n: int, nho: bool):
    ids, kv, moc = dau, None, []
    for _ in range(n):
        bat_dau = time.perf_counter()
        # Có sổ thì chỉ đưa token mới nhất, không có thì đưa lại cả bài
        vao = ids[:, -1:] if kv is not None else ids
        ra = mo_hinh(input_ids=vao, past_key_values=kv, use_cache=nho)
        kv = ra.past_key_values if nho else None
        ids = torch.cat([ids, ra.logits[:, -1:].argmax(-1)], dim=1)
        moc.append(1000 * (time.perf_counter() - bat_dau))
    return ids, moc, kv


N = 200
co, t_co, kv = viet(N, True)
khong, t_khong, _ = viet(N, False)
print("hai bài viết giống hệt nhau:", torch.equal(co, khong))
for ten, t in (("có KV cache", t_co), ("không có", t_khong)):
    print(f"{ten:12s} token 2-21: {sum(t[1:21]) / 20:4.0f} ms mỗi token, "
          f"token 181-200: {sum(t[-20:]) / 20:4.0f} ms")

c = mo_hinh.config
so = sum(x.keys.numel() + x.values.numel() for x in kv.layers)
T = co.shape[1] - 1  # token cuối vừa viết, chưa được đọc
theo_ct = (2 * c.num_hidden_layers * c.num_key_value_heads
           * c.head_dim * T)
print(f"KV cache giữ {so:,} số, công thức (1) nói {theo_ct:,}")
print(tok.decode(co[0, dau.shape[1]:dau.shape[1] + 40]))
```

```output
hai bài viết giống hệt nhau: True
có KV cache  token 2-21:   56 ms mỗi token, token 181-200:   57 ms
không có     token 2-21:  224 ms mỗi token, token 181-200:  552 ms
KV cache giữ 13,246,464 số, công thức (1) nói 13,246,464
Chú mèo nhỏ nhí, tên là Bé, sống ở quán cà phê nhỏ. Bé thường đi dạo, ăn uống, và chơi với những chú mèo khác
```

Hai bài viết giống nhau từng chữ, chỉ khác thời gian. Có sổ thì token thứ 200 vẫn mất đúng bằng token thứ 2. Không có sổ thì mỗi token một chậm hơn, tới cuối bài đã chậm gấp 10 lần, và bài càng dài càng tệ. Đó là lý do mọi phần mềm chạy LLM đều bật KV cache mà không cần hỏi bạn.

(Bài văn thì hơi ngô nghê. Mô hình 0,6 tỉ tham số chỉ viết được tới thế.)

## Bẫy thường gặp trong production

### Chỉ tính bộ nhớ cho trọng số

Mô hình 8 tỉ tham số ở FP16 nặng 16 GB, bạn thuê GPU 24 GB và thử một mình thì chạy ngon. Mở cho mười người dùng, máy báo hết bộ nhớ. Phần thiếu là KV cache, và nó tăng theo *số người* nhân *độ dài hội thoại*. Trước khi thuê máy, tính công thức (1) cho lúc đông nhất, đặt giới hạn độ dài, và dùng phần mềm phục vụ biết quản lý KV cache như vLLM. [Bài serving](/lesson/serving-va-toi-uu-inference) nói tiếp phần này.

### Chọn máy theo con số nhỏ của MoE

"30B-A3B" nghĩa là tổng 30 tỉ tham số, mỗi token dùng 3 tỉ. Tốc độ thì theo số 3, còn bộ nhớ phải theo số 30, vì token sau có thể cần bất kỳ chuyên gia nào.

### Bật speculative decoding rồi thấy chậm đi

Mẹo này ăn vào phần sức tính toán đang rảnh. Lúc vắng khách, GPU rảnh nhiều nên lợi rõ. Lúc đông, máy đã gom hàng chục yêu cầu vào một lượt và chạy hết công suất, nên mỗi token nháp bị từ chối là phí thật. Tỉ lệ nhận cũng đổi theo việc: viết code thì dễ đoán, viết thơ thì khó. Hãy đo ở đúng mức tải thật của bạn.

### Đệm sai bên khi viết theo lô

Gộp nhiều câu dài ngắn khác nhau vào một lô thì phải thêm token đệm. Lúc huấn luyện thường đệm bên phải. Lúc *viết tiếp* phải đệm bên **trái**, vì mô hình viết ngay sau token cuối cùng, và token cuối cùng không được là miếng đệm. Quên điều này thì không có lỗi nào hiện ra, chỉ là câu trả lời của những câu ngắn trong lô bỗng ngớ ngẩn. Với Hugging Face, đặt `padding_side="left"` cho tokenizer.

### Nhét cả tài liệu vì mô hình nhận được 200.000 token

Văn bản dài làm tăng tiền, tăng thời gian chờ chữ đầu tiên, và chi tiết nằm giữa dễ bị bỏ sót. Hãy giấu một câu lạ vào nhiều vị trí khác nhau trong tài liệu thật rồi hỏi lại, xem mô hình tìm được tới đâu. Nếu chỉ vài đoạn là liên quan thì [tìm rồi mới đưa vào](/lesson/rag-va-ai-agent) vừa rẻ vừa đúng hơn.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "kv",
    "prompt": "Mô hình 8 tỉ tham số chạy tốt cho một người trên GPU 24 GB. Mười người cùng dán tài liệu dài vào thì báo hết bộ nhớ. Vì sao?",
    "options": [
      { "text": "Mỗi người dùng cần một bản sao trọng số riêng", "explanation": "Trọng số chỉ có một bản, dùng chung cho mọi yêu cầu." },
      { "text": "Mỗi cuộc trò chuyện có KV cache riêng, dài thêm theo số token", "explanation": "Đúng. Theo công thức (1), mỗi người tốn thêm hàng GB khi văn bản dài. Giảm bằng GQA, giới hạn độ dài, hoặc nén KV cache.", "correct": true },
      { "text": "Temperature cao làm mô hình phải nhớ nhiều phương án", "explanation": "Temperature chỉ chia lại điểm trước khi chọn token, không tốn thêm bộ nhớ." },
      { "text": "Tài liệu dài làm số tham số của mô hình tăng lên", "explanation": "Số tham số cố định từ lúc huấn luyện xong." }
    ]
  },
  {
    "id": "moe",
    "prompt": "Bạn có laptop 16 GB RAM. Mô hình ghi \"30B-A3B\", bản 4 bit nặng 18 GB. Nhận xét nào đúng?",
    "options": [
      { "text": "Chạy tốt, vì mỗi token chỉ dùng 3 tỉ tham số, chưa tới 2 GB", "explanation": "Đó là phần được *đọc* cho mỗi token. Phần phải *chứa* vẫn là cả 30 tỉ." },
      { "text": "Chạy được nếu tắt bớt bộ chia việc", "explanation": "Không có bộ chia việc thì mô hình không biết gửi token cho chuyên gia nào." },
      { "text": "Không đủ chỗ, vì token nào cũng có thể gọi tới bất kỳ chuyên gia nào", "explanation": "Đúng. Phải chứa đủ mọi chuyên gia. Con số 3 tỉ chỉ cho biết tốc độ.", "correct": true },
      { "text": "Không chạy được, vì MoE bắt buộc phải có GPU", "explanation": "MoE chạy trên CPU được, thậm chí hợp hơn mô hình đặc cùng cỡ, miễn là đủ bộ nhớ." }
    ]
  },
  {
    "id": "spec",
    "prompt": "Đồng nghiệp lo rằng bật speculative decoding với mô hình nháp rất kém sẽ làm câu trả lời tệ đi. Bạn nói gì?",
    "options": [
      { "text": "Đúng, nên chọn mô hình nháp gần giỏi bằng mô hình lớn", "explanation": "Mô hình nháp giỏi giúp nhanh hơn, nhưng lý do lo lắng thì sai: chất lượng không phụ thuộc vào nó." },
      { "text": "Đúng, vì khoảng một phần ba câu trả lời là do mô hình nháp viết", "explanation": "Mọi token nháp đều được mô hình lớn duyệt bằng công thức (7) trước khi được giữ." },
      { "text": "Phân phối đầu ra vẫn là của mô hình lớn, nháp kém chỉ làm giảm tốc độ", "explanation": "Đúng. Bước nhận hoặc bốc lại bù chính xác phần chênh lệch, như phần chứng minh ở trên.", "correct": true },
      { "text": "Không sao, miễn là hai mô hình có cùng số tham số", "explanation": "Mô hình nháp phải nhỏ hơn nhiều thì mới có lợi. Thứ cần giống nhau là từ điển token." }
    ]
  },
  {
    "id": "flash",
    "prompt": "Sau khi bật FlashAttention, bộ nhớ dùng khi huấn luyện giảm mạnh. Chất lượng mô hình sẽ thế nào?",
    "options": [
      { "text": "Giảm nhẹ, vì nó bỏ qua các ô có điểm thấp", "explanation": "Bỏ ô có điểm thấp là việc của các kiểu attention thưa, không phải của FlashAttention." },
      { "text": "Như cũ, vì nó tính đúng kết quả đó, chỉ đổi thứ tự làm việc", "explanation": "Đúng. Softmax từng khối cho đáp án trùng với cách thường, chỉ sai khác ở mức làm tròn.", "correct": true },
      { "text": "Tăng lên, vì nó cho phép mỗi token nhìn cả token phía sau", "explanation": "Causal mask vẫn được giữ nguyên." },
      { "text": "Chưa biết được, vì kết quả phụ thuộc vào kích thước khối", "explanation": "Cỡ khối chỉ ảnh hưởng tốc độ và bộ nhớ, không ảnh hưởng đáp án." }
    ]
  }
]
```

### Bài tập

Bạn sắp thuê GPU để phục vụ một mô hình cho cả công ty. Viết `ke_hoach(vram_gb, trong_so_gb, L, h_kv, d_k, T, byte_kv=2.0)` trả về số cuộc trò chuyện dài $T$ token phục vụ được cùng lúc, sau khi chừa 10% bộ nhớ cho việc khác. Rồi trả lời: GPU 24 GB, Qwen3 4B bản 4 bit (2,5 GB), mỗi cuộc 16.000 token thì được mấy khách? Muốn gấp đôi số khách mà không đổi máy thì làm gì?

````solution title="Lời giải"
```python title="Mấy khách một GPU?"
def ke_hoach(vram_gb: float, trong_so_gb: float, L: int, h_kv: int,
             d_k: int, T: int, byte_kv: float = 2.0) -> int:
    trong = 0.9 * vram_gb - trong_so_gb
    moi_khach = 2 * L * h_kv * d_k * T * byte_kv / 1e9
    return max(0, int(trong // moi_khach))


chuan = dict(vram_gb=24, trong_so_gb=2.5, L=36, h_kv=8, d_k=128)
print("mặc định:          ", ke_hoach(**chuan, T=16_000))
print("KV cache nén 8 bit:", ke_hoach(**chuan, T=16_000, byte_kv=1.0))
print("cắt còn 8.000 token:", ke_hoach(**chuan, T=8_000))
```

```output
mặc định:           8
KV cache nén 8 bit: 16
cắt còn 8.000 token: 16
```

Có hai cách rẻ: lưu KV cache bằng 8 bit thay vì 16 bit, hoặc tóm tắt lịch sử để cuộc trò chuyện ngắn đi một nửa. Cách đầu có thể làm chất lượng giảm chút ít nên phải đo lại. Cách sau còn làm giảm cả tiền đọc prompt. Trên thực tế không phải khách nào cũng dùng đủ 16.000 token, nên phần mềm phục vụ cấp phát từng miếng nhỏ khi cần và nhận được nhiều khách hơn con số này.
````

Luyện thêm có chấm tự động: [bộ nhớ của KV cache](/practice/bo-nho-kv-cache), [chia việc cho chuyên gia](/practice/chia-viec-moe), [duyệt bản nháp](/practice/duyet-ban-nhap), [KV cache](/practice/kv-cache). Tiếp theo, ta xem người ta dạy LLM cư xử cho đúng mực và biết nghĩ trước khi trả lời ra sao: [căn chỉnh và suy luận](/lesson/can-chinh-va-suy-luan).
