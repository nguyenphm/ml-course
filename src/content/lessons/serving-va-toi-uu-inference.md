## Trực giác

Bạn đưa một mô hình 8 tỉ tham số lên GPU 24 GB. Thử một mình, nó trả lời mượt. Hôm ra mắt, 20 người dùng cùng lúc, và máy chủ báo `CUDA out of memory`. Bạn giới hạn mỗi lần một người thì hết lỗi, nhưng người thứ 20 phải chờ hơn một phút.

Hãy nghĩ tới xe buýt. Chở mỗi chuyến một khách thì khách đó đi nhanh, nhưng bến dồn đầy người. Chờ cho đầy xe mới chạy thì chở được nhiều, nhưng người lên đầu tiên sốt ruột.

- **Độ trễ** (latency): một khách mất bao lâu từ bến tới nơi.
- **Thông lượng** (throughput): mỗi giờ chở được bao nhiêu khách.
- **Bộ nhớ GPU**: xe có bao nhiêu ghế.

Đưa mô hình lên phục vụ (**serving**) là chọn điểm cân bằng giữa hai con số đầu, trong giới hạn của con số thứ ba. Còn **inference** là tên gọi của việc chạy mô hình đã học xong để lấy kết quả. Bài này trả lời ba câu theo thứ tự: khách chờ bao lâu, bộ nhớ đi đâu, và làm sao phục vụ nhiều người hơn trên cùng một GPU.

```video
{
  "title": "Expose API từ LLM bằng vLLM, siêu nhanh và mạnh, x25 tốc độ - Mì AI",
  "source": "Mì AI",
  "youtubeId": "xSt-HLkZC2I",
  "searchQuery": "Mì AI Expose API từ LLM bằng vLLM, siêu nhanh và mạnh, x25 tốc độ - Mì AI",
  "length": "21:24",
  "lang": "vi",
  "note": "Tự dựng API cho một LLM bằng vLLM, làm theo được ngay."
}
```

## Nền tảng toán học

### Đừng tin số trung bình

Trung bình che mất những người khổ nhất. Ta xếp mọi lần chờ từ nhanh tới chậm rồi đọc: **p50** là mức mà một nửa số khách nhanh hơn, **p99** là mức mà 99% khách nhanh hơn. Đoạn chậm nhất ở cuối gọi là **tail latency**, và nó ảnh hưởng nhiều người hơn bạn nghĩ. Một trang web gọi $k$ dịch vụ cùng lúc, mỗi dịch vụ chậm với xác suất $q$, thì cả trang bị chậm với xác suất:

$$
P(\mathrm{slow}) = 1 - (1 - q)^k
\tag{1}
$$

- $q$: xác suất một lời gọi bị chậm, ví dụ 0,01. $k$: số lời gọi. Kết quả là một con số.

Với $k = 30$, có 26% số trang dính ít nhất một lời gọi chậm. Chuyện "một phần trăm" của từng dịch vụ thành chuyện của một phần tư khách.

### Trong quán đang có bao nhiêu người?

Quán cà phê có 10 khách vào mỗi giờ, mỗi người ngồi nửa tiếng, vậy lúc nào trong quán cũng có khoảng 5 người. Đó là **định luật Little**:

$$
L = \lambda W
\tag{2}
$$

- $\lambda$ (đọc "lam-đa"): số yêu cầu tới mỗi giây. $W$: mỗi yêu cầu ở lại bao nhiêu giây. $L$: số yêu cầu có mặt cùng lúc.

Đơn giản mà đúng gần như mọi lúc. 5 yêu cầu mỗi giây, mỗi yêu cầu mất 8 giây, thì máy phải chứa được khoảng 40 yêu cầu cùng lúc.

Rắc rối là $W$ không cố định. Máy càng bận thì hàng đợi càng dài. Với mô hình hàng đợi đơn giản nhất (khách tới ngẫu nhiên, một máy phục vụ):

$$
W = \frac{1}{\mu - \lambda} = \frac{1}{\mu(1 - \rho)},
\qquad
\rho = \frac{\lambda}{\mu}
\tag{3}
$$

- $\mu$ (đọc "muy"): số yêu cầu máy làm được mỗi giây, $\lambda < \mu$. $\rho$ (đọc "rô"): mức bận, từ 0 tới 1.

| Mức bận $\rho$ | Thời gian so với lúc vắng |
|---|---|
| 0,5 | gấp 2 |
| 0,9 | gấp 10 |
| 0,99 | gấp 100 |

Vì vậy không ai chạy máy ở 100% công suất. Hãy nhắm 60 tới 70% và để dành phần còn lại cho lúc đông.

### Gom khách lên cùng một chuyến

Chạy mô hình một lượt tốn một phần cố định $a$ (nổ máy, đọc trọng số) và một phần tăng theo số mẫu $b$:

$$
S(B) = a + bB,
\qquad
\mathrm{throughput}(B) = \frac{B}{a + bB}
\tag{4}
$$

- $B$: số mẫu trong một lượt. $S(B)$: thời gian một lượt, tính bằng giây.

Trên GPU, $a$ thường lớn hơn $b$ nhiều, nên chạy 32 mẫu chỉ lâu hơn chạy một mẫu một chút. **Dynamic batching** gom các yêu cầu tới gần nhau thành một mẻ.

### Bộ nhớ của một LLM đi đâu?

Có hai khối lớn. Khối thứ nhất là trọng số:

$$
M_{\mathrm{weights}} = N \cdot b_w
\tag{5}
$$

- $N$: số tham số. $b_w$: số byte mỗi trọng số, bằng 2 ở FP16, 1 ở INT8, 0,5 ở INT4.

Khối thứ hai là **KV cache**: key và value của mọi token đã qua, giữ lại để khỏi tính lại, đã gặp ở [bài Transformer](/lesson/kien-truc-transformer):

$$
M_{\mathrm{kv}} = 2 \cdot L \cdot h_{\mathrm{kv}} \cdot d_h \cdot T \cdot B \cdot b_{\mathrm{kv}}
\tag{6}
$$

- Số 2 đứng đầu: một cho key, một cho value. $L$: số lớp (khác với $L$ trong (2)).
- $h_{\mathrm{kv}}$: số đầu của key và value. $d_h$: số chiều mỗi đầu.
- $T$: số token mỗi yêu cầu. $B$: số yêu cầu cùng lúc. $b_{\mathrm{kv}}$: số byte mỗi số trong cache, thường là 2.
- Cache của một lớp là hai tensor $(B \times h_{\mathrm{kv}} \times T \times d_h)$.

Với Llama 3 8B, mỗi token chiếm $2 \times 32 \times 8 \times 128 \times 2 = 131072$ byte. Một yêu cầu 8.192 token chiếm đúng 1 GiB. Trọng số là tiền thuê nhà, trả một lần cho tất cả. KV cache là chỗ ngồi, **mỗi khách một chỗ**, và chính nó quyết định bạn phục vụ được bao nhiêu người.

*Lưu ý về đơn vị:* GB là $10^9$ byte, còn GiB là $2^{30}$ byte, to hơn khoảng 7%. GPU ghi "24 GB" thật ra có khoảng 24 GiB. Bài này dùng GiB khi nói về bộ nhớ, và GB/s khi nói về tốc độ, theo cách nhà sản xuất ghi.

Llama 3 8B có 32 đầu cho query nhưng chỉ 8 đầu cho key và value. Mẹo này tên là **grouped-query attention** (GQA), giúp KV cache nhỏ đi 4 lần.

### Đọc đề và viết bài

Trả lời một câu hỏi gồm hai giai đoạn rất khác nhau:

- **Đọc đề** (prefill): xử lý cả câu hỏi trong một lượt. Nhiều phép tính làm song song, nên bị giới hạn bởi tốc độ **tính toán**. Khách cảm nhận qua **TTFT** (time to first token), tức chờ bao lâu mới thấy chữ đầu tiên.
- **Viết bài** (decode): viết từng token. Mỗi token phải đọc lại toàn bộ trọng số từ bộ nhớ mà chỉ tính rất ít, nên bị giới hạn bởi **băng thông bộ nhớ**. Khách cảm nhận qua **TPOT** (time per output token), tức chữ chạy nhanh hay chậm.

$$
W = \mathrm{TTFT} + (m - 1)\, \mathrm{TPOT},
\quad
\mathrm{TPOT} \ge \frac{M_{\mathrm{weights}} + M_{\mathrm{kv}}}{\beta}
\tag{7}
$$

- $m$: số token viết ra. $\beta$ (đọc "bê-ta"): băng thông bộ nhớ GPU, byte mỗi giây.

RTX 4090 có $\beta \approx 1008$ GB/s. Llama 3 8B ở FP16 nặng 16 GB, thêm cache 1 GiB (1,07 GB) là 17,1 GB. Vậy một khách không thể nhận quá $1008 / 17{,}1 \approx 59$ token mỗi giây, dù GPU tính nhanh tới đâu. Nhưng một lần đọc trọng số dùng chung được cho cả mẻ, nên gom khách gần như miễn phí ở giai đoạn này.

### Quantization: viết số ngắn lại

**Quantization** (lượng tử hóa) lưu trọng số bằng ít bit hơn. Giống như làm tròn giá tới nghìn đồng: mất chút chính xác, nhưng ngắn gọn hơn nhiều. Với $k$ bit:

$$
\Delta = \frac{\max_j \lvert w_j \rvert}{2^{k-1} - 1},
\qquad
q_j = \operatorname{round}\left(\frac{w_j}{\Delta}\right),
\qquad
\hat{w}_j = \Delta\, q_j
\tag{8}
$$

- $\mathbf{w}$: $(m)$, một nhóm trọng số dùng chung thang đo. $\Delta$ (đọc "đen-ta"): bước nhảy, một con số.
- $q_j$: số nguyên $k$ bit, thứ thật sự được lưu. $\hat{\mathbf{w}}$: $(m)$, giá trị khôi phục lại.

Sai số làm tròn không vượt quá nửa bước nhảy. Bớt một bit thì bước nhảy gấp đôi. Và vì $\Delta$ do phần tử **lớn nhất** quyết định, chỉ một giá trị cá biệt cũng làm hỏng cả nhóm. Cách chữa là chia nhóm nhỏ: mỗi hàng, hoặc mỗi 32 tới 128 phần tử, một $\Delta$ riêng.

## Trực quan hóa và video

```visualizer
serving-memory
```

**Thử làm gì với visualizer này?**

1. **Tìm ai ăn hết bộ nhớ.** Giữ **Llama 3 8B**, FP16, context 8.192 và batch 4: trọng số 14,9 GiB, KV cache 4,0 GiB, vừa GPU 24 GiB. Kéo batch lên 16. KV cache thành 16,0 GiB, vượt cả trọng số, và GPU báo OOM. Đây chính là sự cố ở đầu bài.
2. **Quantize thì phục vụ thêm được mấy người?** Quay về batch 4 và đổi precision từ FP16 sang INT4. Batch tối đa trên RTX 4090 tăng từ 7 lên 18. Rồi nhìn A100 80 GiB: chỉ từ 63 lên 74. Vì sao GPU lớn hưởng lợi ít hơn?
3. **Tắt GQA.** Kéo **Số head của key và value** từ 8 lên 32. KV cache gấp 4 lần, và batch tối đa trên GPU 24 GiB rơi từ 7 xuống 1.

````solution title="Vì sao GPU lớn hưởng lợi ít hơn?"
INT4 chỉ làm trọng số nhỏ đi, từ 14,9 xuống 3,7 GiB. GPU nào cũng trống thêm đúng 11,2 GiB, tức là thêm 11 chỗ ngồi, mỗi chỗ 1 GiB. RTX 4090 đang có 7 chỗ, thêm 11 là gấp hơn hai lần. A100 đang có 63 chỗ, thêm 11 chỉ là 17%.

Muốn GPU lớn phục vụ thêm nhiều người thì phải làm nhỏ chỗ ngồi, tức là KV cache: rút ngắn context, hoặc lưu cache bằng số 8 bit.
````

![Trái: static batching và continuous batching với bốn chỗ. Static để trống chỗ của yêu cầu đã xong cho tới khi yêu cầu dài nhất kết thúc, continuous đưa yêu cầu mới vào ngay. Phải: thời gian chờ theo mức sử dụng, tăng chậm tới khoảng 70% rồi dựng đứng khi gần 100%.](/images/batching-va-hang-doi.svg)

```video
{
  "title": "Tất tần tật về Docker trong 10 phút",
  "source": "Việt Nguyễn AI",
  "youtubeId": "xfBbLg6-4xY",
  "searchQuery": "Việt Nguyễn AI Tất tần tật về Docker trong 10 phút",
  "length": "14:24",
  "lang": "vi",
  "note": "Docker cho người mới, dùng để đóng gói dịch vụ ở phần code."
}
```

```video
{
  "title": "Hướng dẫn nhanh Huấn luyện mô hình phát hiện Spam & Triển khai API với FastAPI",
  "source": "Thanh Duong Huu",
  "youtubeId": "dIQjRV8S_6Q",
  "searchQuery": "Thanh Duong Huu Hướng dẫn nhanh Huấn luyện mô hình phát hiện Spam & Triển khai API với FastAPI",
  "length": "26:02",
  "lang": "vi",
  "note": "Từ huấn luyện mô hình lọc spam tới API bằng FastAPI."
}
```

```video
{
  "title": "The KV Cache: Memory Usage in Transformers",
  "source": "Efficient NLP",
  "youtubeId": "80bIUggRJf4",
  "searchQuery": "Efficient NLP The KV Cache: Memory Usage in Transformers",
  "length": "8:33",
  "lang": "en",
  "note": "KV cache tốn bao nhiêu bộ nhớ, tính từng bước."
}
```

```video
{
  "title": "What Is Quantization? How AI Models Get Smaller & Faster",
  "source": "IBM Technology",
  "youtubeId": "mmns33BsBcY",
  "searchQuery": "IBM Technology What Is Quantization How AI Models Get Smaller & Faster",
  "length": "8:01",
  "lang": "en",
  "note": "Quantization là gì, trong 8 phút."
}
```

```video
{
  "title": "Fast LLM Serving with vLLM and PagedAttention",
  "source": "Anyscale",
  "youtubeId": "5ZlavKF_98U",
  "searchQuery": "Anyscale Fast LLM Serving with vLLM and PagedAttention",
  "length": "32:07",
  "lang": "en",
  "note": "Tác giả vLLM kể vì sao nó nhanh."
}
```

## Code thực hành

### Mô phỏng: gom khách hay đi từng người?

Mỗi lượt chạy mất $20 + B$ mili giây, tức $a = 20$ và $b = 1$ trong (4). Khách tới ngẫu nhiên. So ba cách phục vụ:

```python title="Độ trễ và thông lượng khi tăng tải"
import numpy as np


def simulate(arrivals: np.ndarray, max_batch: int, max_wait: float
             ) -> tuple[np.ndarray, float]:
    """arrivals: thời điểm tới (ms), tăng dần, (n,).
    Trả về độ trễ từng yêu cầu (n,) và batch trung bình."""
    done = np.empty_like(arrivals)
    clock, i, batches = 0.0, 0, 0
    while i < len(arrivals):
        start = max(clock, arrivals[i])  # máy rảnh và có người chờ
        # Chờ thêm tới khi đủ batch, hoặc người đầu tiên chờ quá lâu
        full = i + max_batch - 1
        fills_at = arrivals[full] if full < len(arrivals) else np.inf
        start = max(start, min(arrivals[i] + max_wait, fills_at))
        end = min(np.searchsorted(arrivals, start, side="right"),
                  i + max_batch)
        clock = start + 20.0 + (end - i)  # S(B) = a + bB
        done[i:end] = clock
        i, batches = end, batches + 1
    return done - arrivals, len(arrivals) / batches


rng = np.random.default_rng(0)
print("tải (req/s)  chính sách          p50     p99  batch TB")
for rate in (10, 40, 60, 400):
    arrivals = np.cumsum(rng.exponential(1000 / rate, 20_000))
    for name, max_batch, max_wait in (("từng yêu cầu", 1, 0.0),
                                      ("gom, không chờ", 32, 0.0),
                                      ("gom, chờ 25 ms", 32, 25.0)):
        latency, size = simulate(arrivals, max_batch, max_wait)
        p50, p99 = np.percentile(latency, [50, 99])
        text = (f"{p50:6.0f}  {p99:6.0f} ms" if p99 < 10_000
                else "   quá tải     ")
        print(f"{rate:8d}     {name:15s} {text} {size:6.1f}")
```

```output
tải (req/s)  chính sách          p50     p99  batch TB
      10     từng yêu cầu        21      52 ms    1.0
      10     gom, không chờ      21      41 ms    1.0
      10     gom, chờ 25 ms      46      48 ms    1.2
      40     từng yêu cầu        55     262 ms    1.0
      40     gom, không chờ      27      43 ms    1.3
      40     gom, chờ 25 ms      46      49 ms    2.0
      60     từng yêu cầu       quá tải         1.0
      60     gom, không chờ      31      45 ms    1.6
      60     gom, chờ 25 ms      44      50 ms    2.5
     400     từng yêu cầu       quá tải         1.0
     400     gom, không chờ      51      77 ms   13.4
     400     gom, chờ 25 ms      51      78 ms   13.6
```

Làm từng người thì tối đa được $1000 / 21 \approx 48$ người mỗi giây. Ở mức 40 (bận 84%), p99 đã gấp hơn 12 lần thời gian xử lý, và quá 48 thì hàng dài ra mãi. Biết gom thì cùng máy đó chịu được 400 người mỗi giây.

Bất ngờ nằm ở dòng "chờ 25 ms": cố tình chờ thêm gần như không giúp gì, chỉ làm khách chậm đi lúc vắng. Vì khi máy bận, khách **tự dồn lại** trong lúc chuyến trước đang chạy rồi. Hãy bắt đầu với thời gian chờ bằng 0, và chỉ tăng khi đo thấy có lợi thật.

### Bộ nhớ: khớp với visualizer

```python title="Công thức (5), (6) và (7)"
from dataclasses import dataclass

GIB = 2**30


@dataclass(frozen=True)
class LLM:
    params: float
    layers: int
    kv_heads: int
    head_dim: int = 128

    def kv_per_token(self) -> int:
        """Byte KV-cache cho một token, cache ở FP16."""
        return 2 * self.layers * self.kv_heads * self.head_dim * 2


llama_8b = LLM(8e9, layers=32, kv_heads=8)
llama_70b = LLM(70.6e9, layers=80, kv_heads=8)
context, bandwidth = 8192, 1008e9  # RTX 4090, byte/giây
print("mô hình      bit  trọng số  KV/người  người trên 24 GiB  "
      "token/s 1 người")
for name, m in (("Llama 3 8B", llama_8b), ("Llama 3 70B", llama_70b)):
    for bits in (16, 8, 4):
        weights = m.params * bits / 8  # công thức (5)
        kv = m.kv_per_token() * context  # công thức (6), B = 1
        free = 24 * GIB - 1.5 * GIB - weights  # 1.5: activation, CUDA
        users = max(0, int(free // kv))
        speed = f"{bandwidth / (weights + kv):.0f}" if users else "-"
        print(f"{name:11s} {bits:4d} {weights / GIB:6.1f} GiB "
              f"{kv / GIB:5.1f} GiB {users:13d} {speed:>18s}")
```

```output
mô hình      bit  trọng số  KV/người  người trên 24 GiB  token/s 1 người
Llama 3 8B    16   14.9 GiB   1.0 GiB             7                 59
Llama 3 8B     8    7.5 GiB   1.0 GiB            15                111
Llama 3 8B     4    3.7 GiB   1.0 GiB            18                199
Llama 3 70B   16  131.5 GiB   2.5 GiB             0                  -
Llama 3 70B    8   65.8 GiB   2.5 GiB             0                  -
Llama 3 70B    4   32.9 GiB   2.5 GiB             0                  -
```

Các số trọng số, KV cache và sức chứa trùng với visualizer. Llama 3 70B không vừa GPU 24 GiB ở bất kỳ mức nào trong bảng. Cột cuối là trần lý thuyết từ (7): xuống INT4 vừa chứa thêm người, vừa giúp mỗi người nhận chữ nhanh hơn, vì có ít byte phải đọc hơn.

### Quantization từ đầu

Dòng cuối của khối code dưới đây kiểm tra một con số hay gặp trong tài liệu: phương sai của sai số làm tròn bằng $\Delta^2/12$. Lý do là sau khi làm tròn, sai số nằm rải đều từ $-\Delta/2$ tới $\Delta/2$, và [phân phối đều](/lesson/phan-phoi-xac-suat) trên một đoạn dài $\Delta$ có phương sai đúng bằng $\Delta^2/12$.

```python title="INT8 và INT4 với ba cách chia nhóm"
import numpy as np


def quantize(W: np.ndarray, bits: int, group: str) -> np.ndarray:
    """W: (m, d). Lượng tử hóa đối xứng (8) rồi khôi phục."""
    G = W.reshape(len(W), -1, 32) if group == "32 phần tử" else W
    axis = None if group == "cả ma trận" else -1
    top = 2 ** (bits - 1) - 1  # 127 với INT8, 7 với INT4
    delta = np.abs(G).max(axis=axis, keepdims=True) / top
    delta = np.where(delta == 0, 1.0, delta)  # nhóm toàn số 0
    q = np.clip(np.round(G / delta), -top, top).astype(np.int8)
    return (delta * q).reshape(W.shape)


rng = np.random.default_rng(0)
m, d = 256, 512
scale = np.exp(rng.normal(0, 0.8, (m, 1)))  # các hàng có độ lớn khác nhau
W = scale * rng.normal(size=(m, d))
W[rng.integers(0, m, 20), rng.integers(0, d, 20)] *= 15  # vài ngoại lai
x = rng.normal(size=(d, 200))
exact = W @ x  # shape: (m, 200)

print(f"{'một thang cho':14s} {'INT8':>8s} {'INT4':>8s}   (sai số đầu ra)")
for group in ("cả ma trận", "mỗi hàng", "32 phần tử"):
    errors = []
    for bits in (8, 4):
        gap = np.linalg.norm(quantize(W, bits, group) @ x - exact, axis=1)
        errors.append(np.mean(gap / np.linalg.norm(exact, axis=1)))
    print(f"{group:14s} {errors[0]:8.1%} {errors[1]:8.1%}")

w = rng.uniform(-1, 1, 100_000)[None]  # kiểm tra phương sai Δ²/12
delta = np.abs(w).max() / 127
print(f"phương sai sai số / (Δ²/12) = "
      f"{np.var(quantize(w, 8, 'mỗi hàng') - w) / (delta**2 / 12):.3f}")
```

```output
một thang cho      INT8     INT4   (sai số đầu ra)
cả ma trận        13.3%    89.2%
mỗi hàng           0.8%    15.0%
32 phần tử         0.5%    10.0%
phương sai sai số / (Δ²/12) = 1.000
```

Dùng một thang cho cả ma trận, vài giá trị cá biệt đủ làm INT4 hỏng hoàn toàn: sai số gần bằng chính tín hiệu. Chia thang theo hàng, rồi theo nhóm 32 phần tử, giảm sai số nhiều lần. Các phương pháp như GPTQ và AWQ còn dùng dữ liệu mẫu để chọn cách làm tròn sao cho *đầu ra* của mô hình lệch ít nhất.

### Ai xong thì xuống xe ngay

Câu trả lời của LLM dài ngắn rất khác nhau: người hỏi "ok không?", người xin cả bài luận. **Static batching** giữ nguyên cả xe tới khi người đi xa nhất tới nơi. **Continuous batching** xét lại sau **mỗi token**: ai xong thì xuống, người đang chờ lên ngay chỗ đó.

```python title="16 chỗ trên GPU, 2.000 yêu cầu đang chờ"
import heapq

import numpy as np

rng = np.random.default_rng(0)
length = np.clip(rng.lognormal(4.8, 0.9, 2000), 5, 2000).astype(int)
SLOTS = 16


def static(length: np.ndarray) -> tuple[np.ndarray, int]:
    """Trả về thời điểm xong của từng yêu cầu và tổng số bước."""
    done, clock = np.empty(len(length)), 0
    for i in range(0, len(length), SLOTS):
        batch = length[i : i + SLOTS]
        done[i : i + SLOTS] = clock + batch  # có thể trả lời sớm...
        clock += batch.max()  # ...nhưng chỗ trống phải chờ người dài nhất
    return done, clock


def continuous(length: np.ndarray) -> tuple[np.ndarray, int]:
    done, free_at = np.empty(len(length)), [0] * SLOTS
    for i, steps in enumerate(length):
        start = heapq.heappop(free_at)  # chỗ trống sớm nhất
        done[i] = start + steps
        heapq.heappush(free_at, start + steps)
    return done, max(free_at)


print(f"độ dài: trung vị {np.median(length):.0f}, "
      f"trung bình {length.mean():.0f}, dài nhất {length.max()} token")
for name, policy in (("static", static), ("continuous", continuous)):
    done, steps = policy(length)
    print(f"{name:10s} {steps:6d} bước, chỗ có việc "
          f"{length.sum() / (SLOTS * steps):4.0%}, "
          f"xong trung bình ở bước {done.mean():6.0f}")
```

```output
độ dài: trung vị 117, trung bình 176, dài nhất 1918 token
static      77602 bước, chỗ có việc  28%, xong trung bình ở bước  38247
continuous  22318 bước, chỗ có việc  98%, xong trung bình ở bước  10960
```

Cùng một GPU, continuous batching xong nhanh gấp khoảng 3,5 lần. Với static, 72% số ghế ngồi không. Mô phỏng này bỏ qua giai đoạn đọc đề và coi mỗi bước dài như nhau, nên con số thật sẽ khác, nhưng lý do thì giống.

### Xuất mô hình ra ONNX

**ONNX** là một định dạng file chỉ chứa mô hình, không phụ thuộc vào thư viện đã huấn luyện nó. Máy phục vụ chỉ cần ONNX Runtime, nhẹ hơn cả PyTorch rất nhiều. Chạy trên Colab thì cài thêm: `pip install onnx onnxruntime onnxscript`.

```python no-run title="export.py: xuất, quantize và kiểm tra"
import os

import numpy as np
import onnxruntime as ort
import torch
import torch.nn.functional as F
from onnxruntime.quantization import quantize_dynamic
from sklearn.datasets import load_digits
from torch import nn

digits = load_digits()
torch.manual_seed(0)
order = torch.randperm(len(digits.data))
X = torch.tensor(digits.data, dtype=torch.float32)[order]
y = torch.tensor(digits.target)[order]


class Classifier(nn.Module):
    """Chia 16 nằm trong mô hình, nên nơi gọi không thể quên."""

    def __init__(self) -> None:
        super().__init__()
        self.net = nn.Sequential(nn.Linear(64, 512), nn.ReLU(),
                                 nn.Linear(512, 512), nn.ReLU(),
                                 nn.Linear(512, 10))

    def forward(self, x: torch.Tensor) -> torch.Tensor:  # (B, 64)
        return self.net(x / 16)  # logit, shape: (B, 10)


model = Classifier()
optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)
for _ in range(300):
    batch = torch.randint(0, 1400, (64,))
    loss = F.cross_entropy(model(X[batch]), y[batch])  # học trên logit
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

# Chỉ gắn softmax khi xuất, để nơi gọi nhận thẳng xác suất
served = nn.Sequential(model, nn.Softmax(dim=-1)).eval()
torch.onnx.export(
    served, (X[:2],), "model.onnx", input_names=["pixels"],
    output_names=["probs"], external_data=False, verbose=False,
    dynamic_shapes=({0: torch.export.Dim("batch")},))  # batch tùy ý
quantize_dynamic("model.onnx", "model.int8.onnx")  # trọng số INT8

test, label = X[1400:], y[1400:].numpy()
with torch.no_grad():
    expected = served(test).numpy()
for path in ("model.onnx", "model.int8.onnx"):
    session = ort.InferenceSession(path, providers=["CPUExecutionProvider"])
    probs = session.run(None, {"pixels": test.numpy()})[0]
    print(f"{path:16s} {os.path.getsize(path) / 1024:5.0f} KiB, "
          f"accuracy {np.mean(probs.argmax(1) == label):.3f}, "
          f"lệch PyTorch nhiều nhất {np.abs(probs - expected).max():.0e}")
```

```output
model.onnx        1187 KiB, accuracy 0.977, lệch PyTorch nhiều nhất 4e-07
model.int8.onnx    306 KiB, accuracy 0.977, lệch PyTorch nhiều nhất 2e-02
```

Để ý hai chỗ. Lúc học, mô hình trả về logit và dùng `F.cross_entropy`, như đã khuyên ở [bài PyTorch](/lesson/pytorch-va-training-loop). Softmax chỉ gắn vào lúc xuất, để nơi gọi nhận thẳng xác suất. Bản ONNX khớp PyTorch tới sai số làm tròn. Bản INT8 nhỏ gần 4 lần, xác suất lệch tới 0,02 nhưng số câu đúng trên 397 ảnh không đổi. Hãy chạy hai phép so này mỗi lần xuất mô hình.

### Đóng gói thành API

```python no-run title="serve.py: API bằng FastAPI"
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Annotated

import numpy as np
import onnxruntime as ort
from fastapi import FastAPI, Request
from pydantic import BaseModel, Field

Pixel = Annotated[float, Field(ge=0, le=16)]


class Digit(BaseModel):
    """Đầu vào sai bị trả về lỗi 422, không tới được mô hình."""

    pixels: Annotated[list[Pixel], Field(min_length=64, max_length=64)]


class Prediction(BaseModel):
    digit: int
    probability: float
    model_version: str  # để lần ngược khi có sự cố


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    # Nạp mô hình một lần khi khởi động, không phải ở mỗi yêu cầu
    app.state.session = ort.InferenceSession(
        "model.onnx", providers=["CPUExecutionProvider"])
    warm = np.zeros((1, 64), dtype=np.float32)
    app.state.session.run(None, {"pixels": warm})  # làm nóng
    yield


app = FastAPI(lifespan=lifespan)


@app.get("/healthz")
def healthz() -> dict[str, str]:
    return {"status": "ok"}  # chỉ trả lời được khi mô hình đã nạp


@app.post("/predict")
def predict(body: Digit, request: Request) -> Prediction:
    # `def` thường: FastAPI chạy trong thread pool, không chặn event loop
    x = np.array([body.pixels], dtype=np.float32)  # shape: (1, 64)
    probs = request.app.state.session.run(None, {"pixels": x})[0][0]
    return Prediction(digit=int(probs.argmax()),
                      probability=round(float(probs.max()), 4),
                      model_version="digits-7")
```

```bash
$ uvicorn serve:app --port 8000
$ curl -s localhost:8000/healthz
{"status":"ok"}
$ curl -s localhost:8000/predict -H 'content-type: application/json' -d @digit.json
{"digit":0,"probability":1.0,"model_version":"digits-7"}
$ curl -s -o loi.json -w '%{http_code}\n' localhost:8000/predict \
    -H 'content-type: application/json' -d '{"pixels": [1, 2, 3]}'
422
```

Trong đó `digit.json` chứa ảnh đầu tiên của tập digits.

Dịch vụ này đang mở cho cả thế giới. Trước khi cho nó ra khỏi máy bạn, phải biết **ai đang gọi**. Cách đơn giản nhất là phát cho mỗi khách một chuỗi bí mật dài, gọi là API key, và khách gửi kèm trong mỗi yêu cầu:

```python no-run title="khoa.py: không có khóa đúng thì không cho vào"
import hashlib
import hmac
import os
from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import APIKeyHeader

# Máy chủ chỉ giữ bản băm. Lộ biến này thì khóa thật vẫn chưa lộ
BAN_BAM = os.environ["API_KEY_SHA256"]
doc_khoa = APIKeyHeader(name="X-API-Key")


def kiem_khoa(khoa: Annotated[str, Depends(doc_khoa)]) -> None:
    bam = hashlib.sha256(khoa.encode()).hexdigest()
    # compare_digest: thời gian so không lộ ra đã đúng mấy ký tự
    if not hmac.compare_digest(bam, BAN_BAM):
        raise HTTPException(status_code=401, detail="Khóa không đúng")


# Trong serve.py, đổi dòng khai báo của /predict thành:
# @app.post("/predict", dependencies=[Depends(kiem_khoa)])
```

Thiếu khóa hay sai khóa đều nhận mã 401. Tạo khóa bằng `secrets.token_urlsafe(32)`, đừng tự nghĩ ra. Khóa không được nằm trong code, trong git, hay trong JavaScript gửi xuống trình duyệt, vì ai cũng đọc được những chỗ đó. Mỗi khách một khóa thì mới khóa riêng được một người và [giới hạn số lượt gọi](/practice/gioi-han-toc-do) của từng người. Khi ứng dụng có người dùng đăng nhập, người ta dùng **JWT**: một mẩu JSON ghi "đây là ai, hết hạn lúc nào", có chữ ký của máy chủ. Ai cũng đọc được nội dung nên đừng để bí mật trong đó, nhưng sửa một ký tự là chữ ký sai ngay. Cả hai cách chỉ an toàn khi đi qua HTTPS.

**Docker** đóng gói code, thư viện và hệ điều hành thành một khối chạy giống nhau ở mọi máy:

```docker
FROM python:3.13-slim
WORKDIR /app
# Chép file phiên bản trước: đổi code thì không phải cài lại thư viện
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY serve.py model.onnx ./
# Không chạy bằng root
RUN useradd --create-home app
USER app
EXPOSE 8000
CMD ["uvicorn", "serve:app", "--host", "0.0.0.0", "--port", "8000"]
```

`requirements.txt` ghi đúng phiên bản của `fastapi`, `uvicorn`, `onnxruntime`, `numpy`. Không có PyTorch, nên khối đóng gói nhỏ và khởi động nhanh. Bạn sẽ tự làm trọn quy trình này trong [dự án tổng kết](/lesson/du-an-tong-ket).

Một máy không kham nổi thì chạy nhiều bản sao giống hệt nhau, và đặt phía trước một **load balancer** (bộ chia tải) để chia đều yêu cầu. Công cụ trông coi các bản sao đó tên là **Kubernetes**: bản nào chết thì thay, đông khách thì thêm, vắng thì bớt. Nó gọi vào những đường như `/healthz` ở trên để biết bản nào đã sẵn sàng nhận khách. Có một điều dễ quên: bản sao mới phải nạp xong mô hình mới làm việc được. Với LLM, việc đó mất từ vài chục giây tới vài phút, nên phải thêm máy *trước* lúc quá tải. Bạn sẽ thấy tên Kubernetes trong nhiều tin tuyển dụng, nhưng hãy để dành tới khi có một dịch vụ chạy tốt trên một máy.

Với LLM thì đừng tự viết vòng lặp sinh token. Các công cụ như vLLM hay SGLang đã có continuous batching, quản lý KV cache, và API giống của OpenAI. Việc của bạn là chọn mô hình, độ chính xác, giới hạn độ dài, rồi đo.

### Chạy ở đâu thì dùng gì?

| Nơi chạy | Công cụ hay gặp | Ghi chú |
|---|---|---|
| Máy chủ CPU, mô hình nhỏ | ONNX Runtime, hoặc chính scikit-learn sau FastAPI | đủ cho phần lớn mô hình dữ liệu bảng |
| GPU NVIDIA, cần nhanh nhất | TensorRT | biên dịch riêng cho từng dòng GPU |
| LLM trên GPU | vLLM, SGLang | có sẵn gom mẻ liên tục và quản lý KV cache |
| LLM trên máy cá nhân | llama.cpp, Ollama | mô hình đã nén nằm trong một file đuôi `.gguf` |
| Nhiều mô hình trên một cụm | Triton Inference Server, KServe, Ray Serve | gom mẻ, quản lý phiên bản, tự co giãn |
| Điện thoại | LiteRT (tên cũ là TensorFlow Lite), Core ML, ExecuTorch | chạy được cả khi mất mạng |
| Trình duyệt | ONNX Runtime Web, Transformers.js | không tốn máy chủ, dữ liệu không rời máy khách |

Cách gọi vào cũng có hai kiểu. **REST** gửi JSON, thử được ngay bằng `curl`, hợp với người ngoài. **gRPC** gửi dữ liệu nhị phân theo một bản mô tả viết trước, gọn và nhanh hơn, hợp khi các dịch vụ trong nhà gọi nhau liên tục hoặc phải gửi cả mảng số lớn.

## Bẫy thường gặp trong production

### Báo cáo độ trễ trung bình

```python title="Hai dịch vụ có cùng trung bình"
import numpy as np

rng = np.random.default_rng(0)
steady = rng.normal(100, 8, 100_000)
spiky = np.where(rng.random(100_000) < 0.02, 2050, 60)  # 2% rất chậm
spiky = spiky + rng.normal(0, 5, 100_000)
print("dịch vụ   trung bình   p50    p99   trang gọi 30 lần, trung vị")
for name, ms in (("đều", steady), ("giật", spiky)):
    # Mỗi trang gọi 30 lần song song và chờ lời gọi chậm nhất
    pages = ms[: 99_990].reshape(-1, 30).max(axis=1)
    print(f"{name:6s} {ms.mean():9.0f} ms {np.percentile(ms, 50):6.0f} "
          f"{np.percentile(ms, 99):6.0f} {np.median(pages):10.0f} ms")
print(f"trang gặp ít nhất một lời gọi 2 giây: {np.mean(pages > 1000):.0%}"
      f", công thức (1): {1 - 0.98**30:.0%}")
```

```output
dịch vụ   trung bình   p50    p99   trang gọi 30 lần, trung vị
đều          100 ms    100    119        116 ms
giật          99 ms     60   2050         73 ms
trang gặp ít nhất một lời gọi 2 giây: 45%, công thức (1): 45%
```

Cùng trung bình 100 ms, mà một dịch vụ dùng tốt, một dịch vụ làm gần nửa số trang chờ 2 giây. Luôn theo dõi p50, p95 và p99. Và đừng lấy trung bình các p99 của nhiều máy: phân vị không cộng trừ được, phải gộp dữ liệu lại rồi mới tính.

### Không giới hạn độ dài đầu vào

GPU vừa đủ cho 20 người, mỗi người 2.000 token. Rồi một người dán cả cuốn sách 100.000 token. Theo (6), một mình họ chiếm 12,2 GiB, và mọi người khác bị đẩy ra. Hãy đặt giới hạn cho độ dài câu hỏi, số token trả lời, và số người chờ. Khi quá tải, báo lỗi 429 ngay còn tốt hơn để mọi người cùng chờ vô hạn.

### Một người chặn cả hàng

Viết `async def predict` rồi gọi thẳng mô hình bên trong. Trong lúc mô hình tính, cả server đứng yên: không nhận thêm ai, kể cả `/healthz`. Hệ thống trông coi tưởng máy đã chết nên khởi động lại, đúng lúc đông nhất. Với việc tính toán nặng, dùng `def` thường để FastAPI chuyển sang luồng riêng như ở trên.

### Bước chuẩn bị dữ liệu nằm ngoài mô hình

Lúc học, ảnh được chia cho 16, còn ứng dụng di động gửi lên ảnh đã chia sẵn cho 255. API vẫn trả lời, chỉ là sai. Hãy đặt bước chuẩn hóa **bên trong** file mô hình như lớp `Classifier`, kiểm tra khoảng giá trị ở cửa vào, và giữ vài mẫu đã biết đáp án để chạy thử sau mỗi lần đưa lên.

### Quantize rồi chỉ nhìn perplexity

Perplexity có thể gần như đứng yên khi xuống INT4, trong khi tỉ lệ viết JSON đúng khuôn hay gọi đúng tham số tụt thấy rõ. Trung bình trên mọi token che mất vài token hiếm mà quyết định. Hãy đánh giá bản đã quantize trên **đúng công việc** của sản phẩm, có cả tiếng Việt và các đầu vào dài.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "oom-khi-dong",
    "prompt": "Llama 3 8B ở FP16 chạy ổn trên GPU 24 GiB với 5 người, nhưng hết bộ nhớ khi có 12 người, mỗi người khoảng 8.000 token. Thay đổi nào giúp nhiều nhất mà không cần thêm GPU?",
    "options": [
      { "text": "Quantize trọng số xuống INT4", "explanation": "Đúng. Trọng số giảm từ 14,9 xuống 3,7 GiB. Phần 11,2 GiB dôi ra chứa thêm khoảng 11 người ở mức 1 GiB mỗi người. Nhớ đánh giá lại chất lượng.", "correct": true },
      { "text": "Giảm temperature", "explanation": "Temperature chỉ đổi cách chọn token, không ảnh hưởng tới bộ nhớ." },
      { "text": "Tắt KV cache để tiết kiệm bộ nhớ", "explanation": "Bộ nhớ giảm thật, nhưng mỗi token mới phải tính lại cả chuỗi 8.000 token, lượng tính toán tăng hàng nghìn lần." },
      { "text": "Gom mẻ lớn hơn", "explanation": "Mẻ lớn hơn cần **nhiều** KV cache hơn, làm hết bộ nhớ sớm hơn." }
    ]
  },
  {
    "id": "gpu-manh-hon",
    "prompt": "Bạn thay RTX 3090 (936 GB/s) bằng RTX 4090 (1008 GB/s, tính nhanh hơn 2,3 lần) để chatbot một người dùng viết chữ nhanh hơn. Tốc độ chỉ tăng khoảng 8%. Vì sao?",
    "options": [
      { "text": "Driver và thư viện chưa được tối ưu cho GPU mới, chờ bản cập nhật là nhanh", "explanation": "Có thể ảnh hưởng chút ít, nhưng 8% khớp gần như hoàn hảo với một nguyên nhân khác." },
      { "text": "Giai đoạn viết nghẽn ở băng thông bộ nhớ, và băng thông chỉ tăng 8%", "explanation": "Đúng. $1008 / 936 \\approx 1{,}08$. Theo (7), mỗi token phải đọc hết trọng số một lần. Muốn nhanh hơn thì giảm số byte phải đọc bằng quantization. Phần được lợi từ GPU mới là giai đoạn đọc đề, tức TTFT.", "correct": true },
      { "text": "Mô hình quá nhỏ nên GPU không có việc để làm", "explanation": "GPU đang bận chờ bộ nhớ. Mô hình lớn hơn chỉ làm nó chậm hơn." }
    ]
  },
  {
    "id": "muc-su-dung",
    "prompt": "Dịch vụ chạy ở mức bận 90%, độ trễ trung bình 500 ms. Quản lý muốn tắt bớt máy để đạt 95% cho tiết kiệm. Theo công thức (3), điều gì xảy ra?",
    "options": [
      { "text": "Độ trễ tăng khoảng 5%, lên cỡ 525 ms", "explanation": "Quan hệ không phải đường thẳng. Độ trễ tỉ lệ với $1 / (1 - \\rho)$, không tỉ lệ với $\\rho$." },
      { "text": "Độ trễ tăng khoảng gấp đôi, lên cỡ 1 giây", "explanation": "Đúng. $1 - \\rho$ giảm từ 0,10 xuống 0,05, nên $W$ gấp đôi. Chỉ cần đông lên một chút là $\\rho$ vượt 1, và khi đó hàng dài ra không ngừng.", "correct": true },
      { "text": "Độ trễ không đổi, miễn là mức bận chưa tới 100%", "explanation": "Hàng đợi hình thành từ lâu trước mức 100%, vì khách tới không đều." }
    ]
  },
  {
    "id": "chon-batching",
    "prompt": "Chatbot dùng static batching với 16 chỗ. GPU báo bận 100%, nhưng số token mỗi giây chỉ bằng một phần ba mức kỳ vọng. Câu trả lời dài từ 5 tới 2.000 token. Nên làm gì?",
    "options": [
      { "text": "Tăng lên 32 chỗ", "explanation": "Xe càng đông thì người đi xa nhất càng xa, nên tỉ lệ ghế trống còn tăng. Bộ nhớ cũng tăng theo." },
      { "text": "Sắp xếp để mọi câu trả lời dài bằng nhau", "explanation": "Không biết trước câu trả lời dài bao nhiêu, vì mô hình tự quyết định khi nào dừng." },
      { "text": "Chuyển sang continuous batching", "explanation": "Đúng. Phần lớn thời gian các ghế đã trống vẫn phải chờ người đi xa nhất. Cho khách mới lên ngay khi có ghế trống sẽ lấp phần lãng phí đó. GPU \"bận\" chỉ nói rằng có phép tính đang chạy, không nói phép tính đó có ích.", "correct": true }
    ]
  }
]
```

### Bài tập

Bạn cần phục vụ Llama 3 8B cho $\lambda = 6$ yêu cầu mỗi giây lúc cao điểm. Mỗi yêu cầu có trung bình 1.500 token câu hỏi và 400 token trả lời, TTFT 0,5 giây, TPOT 25 ms. GPU có 24 GiB, trong đó 1,5 GiB dành cho việc khác. Viết `gpus_needed(...)`:

1. Tính $W$ theo (7) rồi số yêu cầu cùng lúc $L$ theo (2).
2. Tính mỗi GPU chứa được bao nhiêu yêu cầu theo (5) và (6).
3. Chia, với mức bận mục tiêu 70%, rồi làm tròn lên.

So sánh FP16, INT8 và INT4. Coi TPOT không đổi cho đơn giản.

````solution title="Lời giải"
Định luật Little biến câu hỏi "bao nhiêu yêu cầu mỗi giây" thành "bao nhiêu yêu cầu **cùng lúc**", và bộ nhớ trả lời câu hỏi thứ hai.

```python title="Ước lượng số GPU"
import math

GIB = 2**30


def gpus_needed(rate: float, prompt: int, output: int, ttft: float,
                tpot: float, weight_bytes: float, target: float = 0.7,
                gpu: float = 24 * GIB, reserved: float = 1.5 * GIB,
                kv_per_token: int = 131_072) -> tuple[float, int, int]:
    """Trả về (số yêu cầu cùng lúc, sức chứa mỗi GPU, số GPU)."""
    seconds = ttft + (output - 1) * tpot  # công thức (7)
    together = rate * seconds  # công thức (2)
    kv = kv_per_token * (prompt + output)  # lúc dài nhất, thận trọng
    capacity = int((gpu - reserved - weight_bytes) // kv)
    if capacity < 1:
        raise ValueError("một yêu cầu cũng không vừa")
    return together, capacity, math.ceil(together / (capacity * target))


for name, size in (("FP16", 2.0), ("INT8", 1.0), ("INT4", 0.5)):
    together, capacity, count = gpus_needed(
        6, 1500, 400, 0.5, 0.025, weight_bytes=8e9 * size)
    print(f"{name}: {together:.0f} yêu cầu cùng lúc, "
          f"{capacity} mỗi GPU -> {count} GPU")
```

```output
FP16: 63 yêu cầu cùng lúc, 32 mỗi GPU -> 3 GPU
INT8: 63 yêu cầu cùng lúc, 64 mỗi GPU -> 2 GPU
INT4: 63 yêu cầu cùng lúc, 80 mỗi GPU -> 2 GPU
```

Đây là ước lượng để biết nên thuê 2 hay 20 máy, không thay được load test. Thực tế độ dài dao động mạnh quanh trung bình, và TPOT tăng khi batch lớn lên. Hãy bắn tải thử với độ dài lấy từ log thật, không phải mọi yêu cầu dài bằng nhau.
````

Luyện thêm:

- Viết code có máy chấm: [VRAM cho LLM](/practice/vram-cho-llm), [quantize INT8](/practice/luong-tu-hoa-int8), [gom lô động](/practice/gom-lo-dong), [phân vị độ trễ](/practice/phan-vi-do-tre), [giới hạn tốc độ](/practice/gioi-han-toc-do).
- [Bộ đề ước lượng hệ thống](/problems/uoc-luong-he-thong): định luật Little, KV cache, số GPU.

API đã chạy và trả lời mã 200. Nhưng mã 200 không nói câu trả lời có **đúng** không. Bài [giám sát và drift](/lesson/giam-sat-va-drift) lo phần đó.
