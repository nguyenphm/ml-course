## Trực giác

Mô hình của bạn cần 20 ngày để học xong trên một GPU. Sếp duyệt mua thêm ba cái nữa. Bạn cắm vào, chạy lại, và nó vẫn mất 20 ngày: một GPU nóng ran, ba cái kia nằm mát rượi. GPU không tự chia việc cho nhau.

Hình dung bốn cô giáo chấm 400 bài thi với cùng một đáp án. Mỗi cô nhận 100 bài, chấm riêng, xong thì họp lại, gộp ý kiến, sửa đáp án cho rõ hơn, rồi mỗi cô cầm **bản đáp án mới giống hệt nhau** đi chấm tiếp. Đó là **chia dữ liệu** (data parallelism). Nó nhanh gần gấp bốn, nếu các buổi họp ngắn.

Giờ đổi đề: đáp án là bộ sách 40 quyển, không cô nào ôm nổi. Lúc này phải chia chính bộ sách: mỗi cô giữ mười quyển, cần quyển nào thì hỏi mượn. Đó là **chia mô hình**.

Vậy có hai lý do rất khác nhau để dùng nhiều GPU, và cách chữa cũng khác:

- **Chậm quá:** mô hình vừa một GPU, nhưng học lâu. Chia dữ liệu.
- **Không vừa:** báo lỗi `CUDA out of memory` ngay ở bước đầu. Tiết kiệm bộ nhớ trước, chia mô hình sau.

```video
{
  "title": "How DDP works || Distributed Data Parallel || Quick explained",
  "source": "Developers Hutt",
  "youtubeId": "bwNtfxEDjGA",
  "searchQuery": "Developers Hutt How DDP works Distributed Data Parallel Quick explained",
  "length": "3:21",
  "lang": "en",
  "note": "Chia dữ liệu trong ba phút: mỗi GPU một bản sao, họp nhau sau mỗi bước."
}
```

## Nền tảng toán học

### Chia dữ liệu: vì sao kết quả không đổi?

Bài [Vòng lặp huấn luyện](/lesson/pytorch-va-training-loop) tính gradient trung bình trên cả lô $B$ mẫu. Chia lô thành $p$ phần **bằng nhau**, mỗi máy tính trung bình phần của mình rồi lấy trung bình của các trung bình:

$$
\mathbf{g} = \frac{1}{B} \sum_{i=1}^{B} \nabla \ell_i
= \frac{1}{p} \sum_{k=1}^{p} \mathbf{g}_k
\tag{1}
$$

- $\ell_i$: loss của mẫu $i$. $\mathbf{g}_k$: $(S)$, gradient trung bình của máy $k$, với $S$ là số trọng số. $\mathbf{g}$: $(S)$, gradient chung.

Mọi máy bắt đầu từ cùng trọng số, cập nhật bằng cùng một $\mathbf{g}$, nên sau mỗi bước trọng số vẫn giống hệt nhau. Kết quả đúng như một máy chạy lô to. Các phần **không bằng nhau** thì phải nhân trọng số theo số mẫu, nếu không là sai.

### Họp mà không nghẽn ở một chỗ

Mỗi bước phải cộng $p$ gradient lại rồi phát cho mọi máy, việc này tên là **all-reduce**. Cách dễ nghĩ nhất là cử một máy đứng giữa: gom hết về rồi gửi ra. Máy đó phải gửi $(p - 1)$ bản gradient, càng đông càng nghẽn.

Cách hay hơn là **ngồi vòng tròn**. Mỗi máy cắt gradient của mình thành $p$ khúc. Ở mỗi nhịp, ai cũng gửi một khúc cho người bên phải và nhận một khúc từ người bên trái. Đi một vòng là cộng xong, đi thêm một vòng là ai cũng có đủ. Mỗi máy gửi tổng cộng:

$$
V = 2\,\frac{p - 1}{p}\, S \;<\; 2S
\tag{2}
$$

- $V$: số con số mà mỗi máy phải gửi. Dù có 4 hay 4.000 máy, không máy nào gửi quá hai lần cỡ gradient của chính nó.

### Thêm máy thì nhanh lên bao nhiêu?

Gọi $T_1$ là thời gian tính toán của một bước trên một máy, $T_s$ là thời gian họp:

$$
T(p) = \frac{T_1}{p} + T_s,
\qquad
E(p) = \frac{T_1}{p\, T(p)}
\tag{3}
$$

- $T(p)$: thời gian một bước với $p$ máy. $E(p)$: hiệu suất, 100% nghĩa là mỗi đồng mua GPU đều đáng.

Thử với một mô hình 7 tỉ trọng số: gradient FP16 nặng 14 GB, mỗi máy phải gửi khoảng 25 GB. Dây nối 100 GB mỗi giây thì họp mất 0,25 giây. Mạng văn phòng 1,25 GB mỗi giây thì họp mất **20 giây**, và mua thêm GPU chỉ để có thêm người ngồi chờ. Vì vậy GPU cho huấn luyện lớn bao giờ cũng bán kèm dây nối đắt tiền.

### Lô to gấp bốn thì learning rate phải đổi

Bốn máy, mỗi máy lô 64, là lô 256. Cùng số epoch thì số bước giảm còn một phần tư. Giữ nguyên learning rate, mô hình đi được quãng đường ngắn hơn hẳn. **Quy tắc nhân đều** (linear scaling rule):

$$
\eta' = \eta \cdot \frac{B'}{B},
\qquad
B' = b \cdot k \cdot p
\tag{4}
$$

- $B$, $\eta$: lô và learning rate cũ. $B'$, $\eta'$: lô thật sự và learning rate mới. $b$: số mẫu mỗi GPU mỗi lần. $k$: số lần tích lũy gradient (ngay dưới đây). $p$: số GPU.

Nhóm của Facebook dùng quy tắc này kèm vài epoch khởi động (warmup) để huấn luyện ResNet-50 trên ImageNet trong một giờ với 256 GPU, lô 8.192 ảnh, mà không mất độ chính xác ([bài báo](https://arxiv.org/abs/1706.02677)). Lô to hơn nữa thì quy tắc bắt đầu gãy. Với Adam, nhiều người chỉ nhân với $\sqrt{B'/B}$. Hãy coi đây là điểm bắt đầu để dò, đừng coi là định luật.

### Bộ nhớ đi đâu hết?

Mô hình 7 tỉ trọng số lưu ở FP32 nặng 28 GB. Sao huấn luyện nó lại cần hơn 100 GB? Vì ngoài trọng số còn ba thứ đi kèm, và một thứ nữa tỉ lệ với lô dữ liệu:

$$
M = \underbrace{(4 + 4 + 8)\, P}_{M_1}
\;+\; \underbrace{c \cdot L \cdot b \cdot t \cdot d}_{M_2}
\tag{5}
$$

- $M_1$, tính theo byte: 4 cho trọng số, 4 cho gradient, 8 cho hai trung bình trượt mà [Adam](/lesson/toi-uu-voi-gradient-descent) phải nhớ. $P$: số trọng số.
- $M_2$: **kết quả trung gian** của mỗi lớp, phải giữ lại để tính backward. $L$: số lớp. $b$: số đoạn văn trong lô. $t$: số token mỗi đoạn. $d$: số chiều. $c$: số byte cho mỗi vị trí, với Transformer thường cỡ vài chục lần kích thước một con số.

Với 7 tỉ trọng số, riêng $M_1$ đã là 112 GB, hơn cả một GPU 80 GB. Lúc chỉ *dùng* mô hình thì không cần gradient, không cần Adam, không giữ kết quả trung gian, nên 14 GB là đủ.

### Ba cách nhét cho vừa

**Tích lũy gradient** (gradient accumulation). Không đủ chỗ cho lô 32 thì chạy 4 lần lô 8, cộng gradient lại, rồi mới cập nhật một lần. Theo công thức (1), kết quả y như lô 32. Giảm $b$ trong $M_2$, đổi lại chạy lâu hơn một chút.

**Tính lại khi cần** (gradient checkpointing). Đừng giữ mọi kết quả trung gian. Chỉ giữ đầu vào của mỗi khối, lúc backward tới đâu thì tính lại tới đó. $M_2$ giảm hơn chục lần, đổi lại phải chạy forward hai lần, tức chậm hơn chừng một phần ba.

**Chia trọng số** (sharding). DDP bắt mỗi GPU giữ nguyên một bản $M_1$. FSDP (Fully Sharded Data Parallel, cùng ý với ZeRO) cho mỗi GPU giữ $1/p$ của trọng số, gradient và Adam. Tới lớp nào thì cả nhóm góp lại đủ lớp đó, tính xong thì trả về chỗ cũ. $M_1$ giảm $p$ lần, đổi lại phải nói chuyện với nhau nhiều hơn.

### Chia chính phép tính

Khi một lớp cũng không vừa một GPU, có hai kiểu cắt mô hình:

- **Cắt ngang phép nhân** (tensor parallelism). Ma trận $\mathbf{W}_1$ cắt theo cột, $\mathbf{W}_2$ cắt theo hàng, mỗi GPU tính một nửa rồi cộng lại:

$$
\phi(\mathbf{X}\mathbf{W}_1)\,\mathbf{W}_2
= \phi(\mathbf{X}\mathbf{W}_1^{(a)})\,\mathbf{W}_2^{(a)}
+ \phi(\mathbf{X}\mathbf{W}_1^{(b)})\,\mathbf{W}_2^{(b)}
\tag{6}
$$

- $\mathbf{X}$: $(n \times d)$. $\mathbf{W}_1$: $(d \times h)$, mỗi nửa $(d \times h/2)$. $\mathbf{W}_2$: $(h \times d)$, mỗi nửa $(h/2 \times d)$. $\phi$: hàm kích hoạt áp cho từng ô, nên không cần biết nửa kia.

- **Cắt theo tầng** (pipeline parallelism). GPU 1 giữ các lớp đầu, GPU 2 giữ các lớp sau, như dây chuyền. Máy cuối phải chờ hàng đi hết các máy trước. Chia lô thành $m$ phần nhỏ chạy nối đuôi thì phần thời gian ngồi chơi là:

$$
\frac{p - 1}{m + p - 1}
\tag{7}
$$

- $p$: số máy trên dây chuyền. $m$: số phần nhỏ của lô. Bốn máy mà không chia nhỏ ($m = 1$) thì 75% thời gian là ngồi chờ.

| Cách | Chữa chuyện gì | Trả giá bằng |
|---|---|---|
| DDP | học chậm | mỗi GPU phải giữ đủ một bản mô hình |
| Tích lũy gradient | lô không vừa | thời gian |
| Tính lại khi cần | kết quả trung gian không vừa | thêm khoảng 1/3 phép tính |
| FSDP, ZeRO | trọng số và Adam không vừa | nói chuyện nhiều hơn, cần dây nối nhanh |
| Cắt phép nhân, cắt tầng | một lớp cũng không vừa, hoặc hàng nghìn GPU | code phức tạp, dễ ngồi chờ |

## Trực quan hóa và video

![Ba hình cạnh nhau. Hình trái: số dữ liệu máy bận nhất phải gửi theo số máy, kiểu một máy đứng giữa tăng thẳng tới 15 lần cỡ gradient, kiểu vòng tròn nằm ngang dưới 2 lần. Hình giữa: tốc độ đo thật với 1, 2 và 4 tiến trình, mạng tích chập bám gần đường lý tưởng, mạng nhiều trọng số thì hầu như không nhanh lên. Hình phải: bộ nhớ mỗi GPU cần để huấn luyện mô hình 7 tỉ trọng số, từ 130 GB trên một GPU xuống khoảng 15 GB khi vừa chia trọng số cho 8 GPU vừa tính lại kết quả trung gian.](/images/huan-luyen-phan-tan.svg)

**Tự thử:**

1. Một bước mất 2 giây trên một GPU. Họp nhau mất 0,2 giây. Dùng 8 GPU thì nhanh gấp mấy lần, hiệu suất bao nhiêu? Còn 32 GPU?
2. Bạn có một GPU 24 GB và muốn tinh chỉnh mô hình 1,5 tỉ trọng số bằng Adam ở FP32. $M_1$ bằng bao nhiêu? Kết quả trung gian còn được dùng bao nhiêu?

````solution title="Đáp án phần Tự thử"
1. 8 GPU: $T = 2/8 + 0{,}2 = 0{,}45$ giây, nhanh gấp 4,4 lần, hiệu suất 56%. 32 GPU: $T = 0{,}0625 + 0{,}2 = 0{,}2625$ giây, nhanh gấp 7,6 lần, hiệu suất 24%. Mua gấp bốn số GPU mà chưa nhanh gấp đôi.
2. $16 \times 1{,}5 = 24$ GB, vừa hết sạch bộ nhớ, không còn gì cho kết quả trung gian. Phải bớt $M_1$: dùng [LoRA](/lesson/llm-va-fine-tuning) để chỉ vài phần trăm trọng số cần gradient và Adam, hoặc dùng Adam 8-bit, hoặc thuê thêm GPU.
````

```video
{
  "title": "How LLMs use multiple GPUs",
  "source": "Simon Oz",
  "youtubeId": "4i76hmmnJEo",
  "searchQuery": "Simon Oz How LLMs use multiple GPUs",
  "length": "12:02",
  "lang": "en",
  "note": "Mô hình ngôn ngữ chạy trên nhiều GPU: chia dữ liệu, chia tầng, chia phép nhân, có hình động."
}
```

```video
{
  "title": "The SECRET Behind ChatGPT's Training That Nobody Talks About | FSDP Explained",
  "source": "Developers Hutt",
  "youtubeId": "6pVn6khIgiI",
  "searchQuery": "Developers Hutt The SECRET Behind ChatGPT s Training That Nobody Talks About FSDP Explained",
  "length": "11:15",
  "lang": "en",
  "note": "FSDP: mỗi GPU giữ một mảnh trọng số, cần tới đâu góp tới đó."
}
```

```video
{
  "title": "Distributed Data Parallel (DDP) with PyTorch: complete tutorial with cloud infrastructure and code",
  "source": "Umar Jamil",
  "youtubeId": "toUSzwR0EV8",
  "searchQuery": "Umar Jamil Distributed Data Parallel DDP with PyTorch complete tutorial with cloud infrastructure and code",
  "length": "1:12:53",
  "lang": "en",
  "note": "Bài giảng dài về DDP kèm code, thuê máy thật và xử lý khi một máy chết giữa chừng."
}
```

```video
{
  "title": "Huấn luyện mô hình trên nhiều GPU",
  "source": "nhiều kênh tiếng Việt",
  "searchQuery": "huấn luyện nhiều GPU PyTorch DDP tiếng Việt",
  "lang": "vi",
  "note": "Tìm video tiếng Việt về DDP trong PyTorch."
}
```

## Code thực hành

### Gộp gradient cho đúng

```python title="Trung bình của các trung bình"
import numpy as np

rng = np.random.default_rng(0)
n, d = 240, 5
X = rng.normal(size=(n, d))
X[180:] *= 3  # phần cuối của file là một loại khách khác
y = X @ np.array([2.0, -1, 0.5, 0, 3]) + rng.normal(0, 0.3, n)
w = np.zeros(d)


def grad(X: np.ndarray, y: np.ndarray) -> np.ndarray:
    """Gradient của MSE, đã chia cho số dòng của phần này."""
    return 2 * X.T @ (X @ w - y) / len(y)


print("cả lô, một máy:      ", grad(X, y).round(3))
for ten, cat in (("bốn phần bằng nhau  ", [60, 120, 180]),
                 ("phần cuối còn 6 dòng", [78, 156, 234])):
    phan = list(zip(np.split(X, cat), np.split(y, cat)))
    g = [grad(*p) for p in phan]
    so_dong = [len(p[1]) for p in phan]
    print(f"{ten}:", np.mean(g, axis=0).round(3))
print("  nhân trọng số rồi: ",
      np.average(g, axis=0, weights=so_dong).round(3))
```

```output
cả lô, một máy:       [ -9.443   0.772  -4.725  -0.913 -17.729]
bốn phần bằng nhau  : [ -9.443   0.772  -4.725  -0.913 -17.729]
phần cuối còn 6 dòng: [-11.025   3.341  -5.403   5.214 -16.452]
  nhân trọng số rồi:  [ -9.443   0.772  -4.725  -0.913 -17.729]
```

Chia đều thì khớp từng chữ số. Phần cuối chỉ có 6 dòng mà được tính ngang với phần 78 dòng thì gradient lệch hẳn, có chiều còn đổi dấu. Vì vậy người ta hay bỏ lô lẻ cuối cùng khi huấn luyện (`drop_last=True`).

### Ngồi vòng tròn

```python title="All-reduce trên vòng tròn, đếm từng con số phải gửi"
import numpy as np


def vong_tron(g: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """g: (p, S), hàng k là gradient của máy k. Mọi máy cùng ra tổng."""
    p, S = g.shape
    g, gui = g.copy(), np.zeros(p, int)
    khuc = np.array_split(np.arange(S), p)
    for cong in (True, False):  # vòng một cộng dồn, vòng hai phát kết quả
        for b in range(p - 1):
            tin = []
            for k in range(p):  # mọi máy cùng gửi cho người bên phải
                o = khuc[(k - b + (not cong)) % p]
                tin.append(((k + 1) % p, o, g[k, o].copy()))
                gui[k] += len(o)
            for den, o, gia_tri in tin:
                g[den, o] = g[den, o] + gia_tri if cong else gia_tri
    return g, gui


rng = np.random.default_rng(0)
g = rng.integers(0, 10, (3, 6))
print("ba máy, mỗi máy một gradient:\n", g)
print("sau hai vòng:\n", vong_tron(g)[0])

S = 100_000
print("\nmáy bận nhất phải gửi bao nhiêu, tính theo S")
print("số máy   một máy đứng giữa   vòng tròn")
for p in (2, 4, 8, 16, 64):
    g = rng.normal(size=(p, S))
    ra, gui = vong_tron(g)
    assert np.allclose(ra, g.sum(axis=0))
    print(f"{p:6d} {p - 1:16.1f} S {gui.max() / S:9.2f} S")
```

```output
ba máy, mỗi máy một gradient:
 [[8 6 5 2 3 0]
 [0 0 1 8 6 9]
 [5 6 9 7 6 5]]
sau hai vòng:
 [[13 12 15 17 15 14]
 [13 12 15 17 15 14]
 [13 12 15 17 15 14]]

máy bận nhất phải gửi bao nhiêu, tính theo S
số máy   một máy đứng giữa   vòng tròn
     2              1.0 S      1.00 S
     4              3.0 S      1.50 S
     8              7.0 S      1.75 S
    16             15.0 S      1.88 S
    64             63.0 S      1.97 S
```

Đúng như công thức (2): thêm máy bao nhiêu thì phần việc của mỗi máy vẫn dưới hai lần cỡ gradient.

### Nhiều tiến trình thật bằng PyTorch

DDP không cần GPU mới thử được. Dưới đây là bốn tiến trình trên một máy bốn lõi, nói chuyện với nhau qua `gloo`. Lên GPU thì đổi thành `nccl` và mỗi tiến trình giữ một GPU, phần còn lại y nguyên.

```python no-run title="DDP trên một, hai và bốn tiến trình"
import os
import time

import torch
import torch.distributed as dist
import torch.multiprocessing as mp
from torch import nn
from torch.nn.parallel import DistributedDataParallel as DDP

LO, BUOC = 256, 24  # cả nhóm cộng lại luôn xử lý 256 mẫu mỗi bước


def mang(ten: str) -> tuple[nn.Module, tuple[int, ...]]:
    if ten == "tích chập":  # ít trọng số, nhiều phép tính
        return nn.Sequential(
            nn.Conv2d(3, 32, 3, padding=1), nn.ReLU(),
            nn.Conv2d(32, 32, 3, padding=1), nn.ReLU(),
            nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(32, 10)
        ), (3, 64, 64)
    return nn.Sequential(  # nhiều trọng số, ít phép tính
        nn.Linear(512, 4096), nn.ReLU(), nn.Linear(4096, 2048), nn.ReLU(),
        nn.Linear(2048, 10)), (512,)


def tho(rank: int, so_tho: int, ten: str, hang: mp.SimpleQueue) -> None:
    """Một tiến trình: bản sao mô hình riêng, phần dữ liệu riêng."""
    os.environ |= {"MASTER_ADDR": "127.0.0.1", "MASTER_PORT": "29517"}
    dist.init_process_group("gloo", rank=rank, world_size=so_tho)
    torch.set_num_threads(1)
    torch.manual_seed(0)
    m, dang = mang(ten)
    m = DDP(m)  # từ đây backward() tự lấy trung bình gradient cả nhóm
    toi_uu = torch.optim.SGD(m.parameters(), lr=0.05)
    X, y = torch.randn(LO, *dang), torch.randint(10, (LO,))
    X, y = X[rank::so_tho], y[rank::so_tho]  # mỗi người một phần của lô
    for b in range(BUOC):
        if b == 4:  # vài bước đầu để máy nóng lên, không tính giờ
            dist.barrier()
            t0 = time.perf_counter()
        loss = nn.functional.cross_entropy(m(X), y)
        toi_uu.zero_grad()
        loss.backward()
        toi_uu.step()
    dist.barrier()
    giay = (time.perf_counter() - t0) / (BUOC - 4)
    dist.all_reduce(loss)  # cộng loss của mọi tiến trình
    if rank == 0:
        hang.put((giay, loss.item() / so_tho,
                  sum(p.numel() for p in m.parameters())))
    dist.destroy_process_group()


if __name__ == "__main__":
    for ten in ("tích chập", "nhiều trọng số"):
        for so_tho in (1, 2, 4):
            hang = mp.get_context("spawn").SimpleQueue()
            mp.spawn(tho, args=(so_tho, ten, hang), nprocs=so_tho)
            giay, loss, so = hang.get()
            goc = giay if so_tho == 1 else goc
            print(f"{ten:14s} {so:>10,} trọng số, {so_tho} tiến trình: "
                  f"{1000 * giay:4.0f} ms mỗi bước, nhanh gấp "
                  f"{goc / giay:.1f}, loss {loss:.4f}")
```

```output
tích chập          10,474 trọng số, 1 tiến trình: 1320 ms mỗi bước, nhanh gấp 1.0, loss 2.2966
tích chập          10,474 trọng số, 2 tiến trình:  671 ms mỗi bước, nhanh gấp 2.0, loss 2.2966
tích chập          10,474 trọng số, 4 tiến trình:  348 ms mỗi bước, nhanh gấp 3.8, loss 2.2966
nhiều trọng số 10,512,394 trọng số, 1 tiến trình:  142 ms mỗi bước, nhanh gấp 1.0, loss 1.7191
nhiều trọng số 10,512,394 trọng số, 2 tiến trình:  120 ms mỗi bước, nhanh gấp 1.2, loss 1.7191
nhiều trọng số 10,512,394 trọng số, 4 tiến trình:  121 ms mỗi bước, nhanh gấp 1.2, loss 1.7191
```

Ở cả ba lần chạy, loss giống hệt nhau tới bốn chữ số. Đó chính là công thức (1): chia việc mà kết quả không đổi.

Tốc độ thì hai mạng đi hai ngả. Mạng tích chập chỉ có 10 nghìn trọng số nhưng rất nhiều phép tính, bốn tiến trình nhanh gấp 3,8. Mạng kia có tới 10 triệu trọng số mà mỗi bước tính xong rất nhanh, nên giờ họp ăn hết phần lời: tăng từ hai lên bốn tiến trình không nhanh thêm chút nào. Trước khi mua thêm GPU, hãy đo $T_1$ và $T_s$ của chính bạn rồi thay vào công thức (3).

Viết thành dịch vụ thật thì bạn không tự gọi `mp.spawn` mà dùng lệnh `torchrun`:

```bash title="Bốn GPU trên một máy, rồi hai máy"
torchrun --nproc-per-node 4 train.py

# Hai máy, mỗi máy tám GPU. Chạy lệnh này trên cả hai,
# đổi --node-rank thành 1 ở máy thứ hai
torchrun --nnodes 2 --nproc-per-node 8 --node-rank 0 \
  --master-addr 10.0.0.1 --master-port 29500 train.py
```

### Lô to mà quên sửa learning rate

```python title="Cùng một epoch, lô to gấp 8 và gấp 32"
import numpy as np

rng = np.random.default_rng(0)
n, d = 32_768, 20
X = rng.normal(size=(n, d)) * np.linspace(0.3, 1.5, d)
that = rng.normal(size=d)
y = (rng.random(n) < 1 / (1 + np.exp(-X @ that))).astype(float)


def loss(w: np.ndarray) -> float:
    z = X @ w
    return float(np.mean(np.logaddexp(0, z) - y * z))


def hoc(lo: int, lr: float) -> float:
    """Hồi quy logistic, đúng một epoch: lô càng to thì càng ít bước."""
    w, thu_tu = np.zeros(d), np.random.default_rng(1).permutation(n)
    for i in np.split(thu_tu, n // lo):
        p = 1 / (1 + np.exp(-X[i] @ w))
        w -= lr * X[i].T @ (p - y[i]) / lo
    return loss(w)


print(f"chưa học: {loss(np.zeros(d)):.3f}")
print(f" 1 máy, lô   64, 512 bước:  lr 0,1 cho {hoc(64, 0.1):.4f}")
for p in (8, 32):
    print(f"{p:2d} máy, lô {64 * p:4d}, {n // (64 * p):3d} bước:  "
          f"giữ lr 0,1 cho {hoc(64 * p, 0.1):.4f},  "
          f"nhân lr với {p} cho {hoc(64 * p, 0.1 * p):.4f}")
```

```output
chưa học: 0.693
 1 máy, lô   64, 512 bước:  lr 0,1 cho 0.3135
 8 máy, lô  512,  64 bước:  giữ lr 0,1 cho 0.3942,  nhân lr với 8 cho 0.3133
32 máy, lô 2048,  16 bước:  giữ lr 0,1 cho 0.5164,  nhân lr với 32 cho 0.3127
```

Không báo lỗi gì cả, chỉ là mô hình kém đi một cách khó hiểu sau khi "nâng cấp" lên 32 GPU. Nhân learning rate lên là về đúng chỗ cũ. Bài toán này rất hiền, mạng sâu thì phải khởi động từ từ.

### Đổi thời gian lấy bộ nhớ

```python no-run title="Bốn cách chạy cùng một bước huấn luyện"
import multiprocessing as mp
import time

import torch
from torch import nn
from torch.utils.checkpoint import checkpoint

LO, DAI, D, LOP = 16, 512, 512, 12


def do(chia: int, tinh_lai: bool, hang: mp.SimpleQueue) -> None:
    """Ba bước huấn luyện trong một tiến trình riêng để đo đúng bộ nhớ."""
    torch.manual_seed(0)
    khoi = nn.ModuleList(
        nn.TransformerEncoderLayer(D, 8, 4 * D, dropout=0.0,
                                   batch_first=True, norm_first=True)
        for _ in range(LOP))
    toi_uu = torch.optim.AdamW(khoi.parameters(), lr=1e-4)
    X, Y = torch.randn(2, LO, DAI, D)
    t0 = time.perf_counter()
    for _ in range(3):
        toi_uu.zero_grad()
        for x, y in zip(X.chunk(chia), Y.chunk(chia)):
            for k in khoi:
                x = checkpoint(k, x, use_reentrant=False) if tinh_lai \
                    else k(x)
            # Chia cho số lần, để tổng các gradient đúng bằng của cả lô
            (nn.functional.mse_loss(x, y) / chia).backward()
        do_dai = nn.utils.get_total_norm(p.grad for p in khoi.parameters())
        toi_uu.step()
    giay = (time.perf_counter() - t0) / 3
    ram = open("/proc/self/status").read().split("VmHWM:")[1].split()[0]
    hang.put((int(ram) / 1e6, giay, do_dai.item(),
              sum(p.numel() for p in khoi.parameters())))


if __name__ == "__main__":
    ctx = mp.get_context("spawn")
    for ten, chia, tinh_lai in (
            ("cả lô 16 đoạn một lần", 1, False),
            ("chia 4 lần, mỗi lần 4 đoạn", 4, False),
            ("tính lại khi cần", 1, True),
            ("cả hai", 4, True)):
        hang = ctx.SimpleQueue()
        p = ctx.Process(target=do, args=(chia, tinh_lai, hang))
        p.start()
        ram, giay, dai, so = hang.get()
        p.join()
        print(f"{ten:27s} {ram:4.1f} GB, {giay:4.1f} giây mỗi bước, "
              f"độ dài gradient {dai:.5f}")
    print(f"{so / 1e6:.1f} triệu trọng số, tĩnh {16 * so / 1e9:.2f} GB")
```

```output
cả lô 16 đoạn một lần        4.2 GB, 10.7 giây mỗi bước, độ dài gradient 3.82389
chia 4 lần, mỗi lần 4 đoạn   2.2 GB,  9.5 giây mỗi bước, độ dài gradient 3.82389
tính lại khi cần             2.0 GB, 13.3 giây mỗi bước, độ dài gradient 3.82389
cả hai                       1.6 GB, 12.3 giây mỗi bước, độ dài gradient 3.82389
37.8 triệu trọng số, tĩnh 0.61 GB
```

Độ dài gradient giống nhau tới năm chữ số, nghĩa là cả bốn cách học **y hệt nhau**, chỉ khác chỗ phải trả giá:

- Chạy cả lô một lần tốn 4,2 GB, trong khi phần tĩnh chỉ có 0,61 GB và bản thân thư viện cần chừng 0,5 GB. Hầu hết là kết quả trung gian.
- Chia bốn lần thì còn 2,2 GB. Trên CPU này nó còn nhanh hơn một chút. Trên GPU thì thường ngược lại, vì lô nhỏ không cho GPU chạy hết sức.
- Tính lại khi cần thì còn 2,0 GB, đổi lại chậm hơn khoảng một phần tư.
- Dùng cả hai thì còn 1,6 GB. Đây là cách nhiều người nhét được một mô hình to vào chiếc GPU chơi game.

### Cắt mô hình ra

```python title="Cắt phép nhân, và dây chuyền bốn máy"
import numpy as np

rng = np.random.default_rng(0)
x = rng.normal(size=(4, 6))  # 4 mẫu, 6 chiều
W1, W2 = rng.normal(size=(6, 8)), rng.normal(size=(8, 3))
ca = np.maximum(x @ W1, 0) @ W2  # một máy giữ cả hai ma trận

# Công thức (6): W1 cắt theo cột, W2 cắt theo hàng
tung_may = [np.maximum(x @ a, 0) @ b for a, b in
            zip(np.split(W1, 2, axis=1), np.split(W2, 2, axis=0))]
print("cộng hai nửa có bằng một máy?", np.allclose(sum(tung_may), ca))

p = 4
print("\ndây chuyền 4 máy, chia lô thành m phần")
for m in (1, 4, 32):
    lich = [["."] * k + [chr(97 + i % 26) for i in range(m)]
            + ["."] * (p - 1 - k) for k in range(p)]
    choi = sum(h.count(".") for h in lich) / (p * (m + p - 1))
    print(f"m = {m}: ngồi chơi {choi:.0%} thời gian")
    if m == 4:
        for k, hang in enumerate(lich):
            print(f"   máy {k}: {' '.join(hang)}")
```

```output
cộng hai nửa có bằng một máy? True

dây chuyền 4 máy, chia lô thành m phần
m = 1: ngồi chơi 75% thời gian
m = 4: ngồi chơi 43% thời gian
   máy 0: a b c d . . .
   máy 1: . a b c d . .
   máy 2: . . a b c d .
   máy 3: . . . a b c d
m = 32: ngồi chơi 9% thời gian
```

Mỗi chữ cái là một phần của lô đang chạy qua một máy. Chia càng nhỏ thì khoảng trống ở hai đầu càng không đáng kể.

### Chia luôn cả trọng số

```python no-run title="FSDP: mỗi tiến trình chỉ giữ một phần tư"
import os

import torch
import torch.distributed as dist
import torch.multiprocessing as mp
from torch import nn
from torch.distributed.device_mesh import init_device_mesh
from torch.distributed.fsdp import fully_shard


def tho(rank: int, so_tho: int) -> None:
    os.environ |= {"MASTER_ADDR": "127.0.0.1", "MASTER_PORT": "29518"}
    dist.init_process_group("gloo", rank=rank, world_size=so_tho)
    torch.manual_seed(0)
    m = nn.Sequential(nn.Linear(512, 2048), nn.ReLU(),
                      nn.Linear(2048, 2048), nn.ReLU(), nn.Linear(2048, 10))
    nhom = init_device_mesh("cpu", (so_tho,))  # có GPU thì ghi "cuda"
    for lop in m[::2]:
        fully_shard(lop, mesh=nhom)  # tới lớp nào mới góp đủ lớp đó
    fully_shard(m, mesh=nhom)
    # Tạo Adam SAU khi chia, để nó cũng chỉ nhớ phần của mình
    toi_uu = torch.optim.AdamW(m.parameters(), lr=1e-3)
    X, y = torch.randn(64, 512), torch.randint(10, (64,))
    X, y = X[rank::so_tho], y[rank::so_tho]
    for _ in range(5):
        loss = nn.functional.cross_entropy(m(X), y)
        toi_uu.zero_grad()
        loss.backward()
        toi_uu.step()
    dist.all_reduce(loss)
    giu = sum(p.to_local().numel() for p in m.parameters())
    ca = sum(p.numel() for p in m.parameters())
    if rank == 0:
        print(f"{so_tho} tiến trình: mỗi bên giữ {giu:9,} trên {ca:,} "
              f"trọng số, loss {loss.item() / so_tho:.5f}")
    dist.destroy_process_group()


if __name__ == "__main__":
    for so_tho in (1, 2, 4):
        mp.spawn(tho, args=(so_tho,), nprocs=so_tho)
```

```output
1 tiến trình: mỗi bên giữ 5,267,466 trên 5,267,466 trọng số, loss 0.13507
2 tiến trình: mỗi bên giữ 2,633,733 trên 5,267,466 trọng số, loss 0.13507
4 tiến trình: mỗi bên giữ 1,317,891 trên 5,267,466 trọng số, loss 0.13507
```

Bốn tiến trình, mỗi bên giữ đúng một phần tư. Gradient và hai trung bình trượt của Adam cũng được chia như vậy, nên cả $M_1$ giảm bốn lần. Loss không đổi một chữ số nào.

Để ý thứ tự trong code: **chia trước, tạo Adam sau**. Làm ngược lại thì Adam đã kịp nhớ nguyên cả mô hình, và bạn sẽ ngồi thắc mắc sao bộ nhớ chẳng giảm.

## Bẫy thường gặp trong production

### Mua thêm GPU trong khi GPU đang ngồi chơi

Trước khi nghĩ tới nhiều GPU, hãy mở `nvidia-smi` xem cái đang có bận bao nhiêu phần trăm. Nếu nó nhảy giữa 100% và 0% thì nó đang chờ đọc ảnh từ ổ đĩa. Bốn GPU cùng chờ một ổ đĩa thì không nhanh hơn. Hãy tăng `num_workers`, bật `pin_memory`, đổi định dạng dữ liệu, dùng AMP và `torch.compile` trước.

### Quên `set_epoch`

`DistributedSampler` chia dữ liệu cho các máy và xáo trộn theo số epoch. Không gọi `sampler.set_epoch(epoch)` thì epoch nào cũng cùng một thứ tự. Nó còn **lặp lại vài mẫu** cho đủ chia đều, nên lúc chấm điểm trên tập kiểm tra con số sẽ lệch một chút. Khi báo cáo chính thức, hãy chấm trên một máy hoặc gom dự đoán về rồi bỏ mẫu lặp.

### Mọi tiến trình cùng ghi một file

Tám tiến trình cùng `torch.save(..., "model.pt")` là tám người cùng viết lên một tờ giấy. File hỏng, và bạn chỉ phát hiện lúc cần nó. Chỉ để tiến trình số 0 ghi (`if rank == 0:`), in log và gửi số liệu lên MLflow cũng vậy.

### Treo cứng mà không báo lỗi

All-reduce cần **mọi** máy cùng gọi. Một máy gặp lô rỗng rồi `continue`, hoặc chỉ máy số 0 gọi hàm đánh giá có đồng bộ, là những máy khác ngồi chờ mãi. Không có thông báo lỗi, GPU vẫn hiện 100%. Dấu hiệu: log dừng ở cùng một bước. Hãy giữ cho mọi máy đi qua đúng cùng một chuỗi lệnh.

### Máy hỏng là chuyện bình thường

Trong 54 ngày huấn luyện Llama 3 bản 405 tỉ trọng số trên tới 16.000 GPU, nhóm Meta ghi nhận 466 lần gián đoạn, 419 lần ngoài kế hoạch, khoảng 78% trong số đó do phần cứng ([báo cáo](https://arxiv.org/abs/2407.21783)). Tính ra cứ khoảng ba tiếng một lần. Lưu checkpoint thường xuyên, lưu cả trạng thái của Adam, của bộ xáo dữ liệu và số bước, rồi **thử khôi phục** trước khi chạy dài.

### BatchNorm nhìn thấy lô rất nhỏ

Chia lô 32 cho 8 GPU thì mỗi [BatchNorm](/lesson/huan-luyen-mang-sau) chỉ thấy 4 ảnh, trung bình và phương sai nhảy lung tung. Dùng `SyncBatchNorm`, hoặc GroupNorm, LayerNorm vốn không phụ thuộc vào lô.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "khong-nhanh",
    "prompt": "Chuyển từ 1 sang 4 GPU bằng DDP, giữ nguyên 64 mẫu *mỗi GPU*. Một bước vẫn mất gần đúng thời gian cũ. Có đáng lo không?",
    "options": [
      { "text": "Không, vì mỗi bước giờ xử lý 256 mẫu nên một epoch ngắn đi gần bốn lần", "explanation": "Đúng. Mỗi GPU vẫn làm khối lượng việc cũ, nhưng cả nhóm làm gấp bốn. Nhớ xem lại learning rate.", "correct": true },
      { "text": "Có, DDP đang chạy sai nên ba GPU kia không làm gì, phải kiểm tra lại cấu hình", "explanation": "Nếu ba GPU kia không làm gì thì số mẫu mỗi giây không tăng. Hãy đo mẫu mỗi giây trước khi kết luận." },
      { "text": "Có, mỗi bước đáng lẽ phải nhanh gấp bốn lần", "explanation": "Chỉ khi bạn chia lô 64 cho bốn máy. Ở đây mỗi máy vẫn giữ 64 mẫu." },
      { "text": "Không, vì bốn GPU chỉ giúp tiết kiệm bộ nhớ chứ không giúp nhanh hơn", "explanation": "DDP không tiết kiệm bộ nhớ: mỗi GPU vẫn giữ đủ một bản mô hình." }
    ]
  },
  {
    "id": "oom-buoc-dau",
    "prompt": "Mô hình 7 tỉ trọng số, FP32, Adam, một GPU 80 GB. Lỗi hết bộ nhớ xuất hiện ngay cả khi lô chỉ có một đoạn văn 16 token. Cách nào giúp được?",
    "options": [
      { "text": "Tích lũy gradient với lô nhỏ hơn", "explanation": "Lô đã nhỏ hết cỡ. Tích lũy chỉ giảm kết quả trung gian, còn ở đây trọng số, gradient và Adam đã chiếm 112 GB." },
      { "text": "Tính lại khi cần (gradient checkpointing)", "explanation": "Cũng chỉ giảm kết quả trung gian, vốn đang rất nhỏ với 16 token." },
      { "text": "LoRA, hoặc chia trọng số cho nhiều GPU bằng FSDP", "explanation": "Đúng. Cả hai đều giảm phần tĩnh: LoRA bớt gradient và Adam, FSDP chia chúng cho nhiều máy.", "correct": true },
      { "text": "Dùng DDP trên hai GPU", "explanation": "Mỗi GPU vẫn phải giữ đủ 112 GB, nên cả hai cùng hết bộ nhớ." }
    ]
  },
  {
    "id": "treo",
    "prompt": "Huấn luyện 8 GPU treo ở bước 5.000. Không có lỗi, `nvidia-smi` báo 100%. Nên nghi điều gì đầu tiên?",
    "options": [
      { "text": "Learning rate quá lớn làm loss thành NaN", "explanation": "NaN không làm treo, chương trình vẫn chạy và in NaN." },
      { "text": "Một tiến trình rẽ nhánh khác, không gọi all-reduce", "explanation": "Đúng. Bảy máy kia đang quay vòng chờ, nên GPU vẫn báo bận. Tìm các lệnh `if`, `continue`, `break` phụ thuộc vào dữ liệu hoặc vào rank.", "correct": true },
      { "text": "Ổ đĩa chậm nên lô tiếp theo chưa đọc xong", "explanation": "Khi chờ ổ đĩa thì GPU thường rảnh, và rồi nó cũng chạy tiếp." },
      { "text": "GPU quá nóng nên tự giảm tốc độ", "explanation": "Giảm tốc độ thì chậm đi chứ không dừng hẳn." }
    ]
  },
  {
    "id": "tinh-lai",
    "prompt": "Bật tính lại khi cần làm mỗi bước chậm hơn 30% nhưng bộ nhớ kết quả trung gian giảm hơn mười lần. Khi nào nó có thể làm cả quá trình *nhanh* hơn?",
    "options": [
      { "text": "Khi mô hình có ít lớp nên việc tính lại gần như miễn phí", "explanation": "Ít lớp thì tiết kiệm cũng ít, mỗi bước vẫn chậm hơn." },
      { "text": "Không bao giờ, vì nó luôn thêm phép tính", "explanation": "Thêm phép tính, nhưng chỗ trống có thể được dùng vào việc khác." },
      { "text": "Khi dữ liệu quá ít", "explanation": "Lượng dữ liệu không liên quan." },
      { "text": "Khi nhờ nó mà lô vừa đủ to để GPU chạy hết công suất", "explanation": "Đúng. Lô 2 làm GPU chạy rất phí, lô 16 tận dụng tốt hơn nhiều, nên số mẫu mỗi giây có thể tăng dù mỗi mẫu tốn thêm phép tính.", "correct": true }
    ]
  }
]
```

### Bài tập

Bạn có 4 GPU, mỗi cái 24 GB. Hãy viết hàm tính bộ nhớ cần trên mỗi GPU cho một mô hình $P$ tỉ trọng số theo bốn cách: huấn luyện đầy đủ bằng DDP, bằng FSDP, LoRA với 1% trọng số được học (phần đóng băng lưu FP16), và QLoRA (phần đóng băng lưu 4 bit). Coi kết quả trung gian tốn 4 GB. Mô hình to nhất làm được bằng mỗi cách là bao nhiêu tỉ?

````solution title="Lời giải"
```python
TRUNG_GIAN, GPU, SO_GPU = 4, 24, 4  # GB, GB, cái

# GB cho mỗi tỉ trọng số, trên một GPU
CACH = {
    "DDP, học hết": 4 + 4 + 8,
    "FSDP, học hết": (4 + 4 + 8) / SO_GPU,
    "LoRA 1%, nền FP16": 2 + 0.01 * (4 + 4 + 8),
    "QLoRA 1%, nền 4 bit": 0.5 + 0.01 * (4 + 4 + 8),
}
print(f"{'':22s}{'1,5 tỉ':>10s}{'7 tỉ':>10s}{'14 tỉ':>10s}   to nhất")
for ten, moi_ti in CACH.items():
    can = [moi_ti * P + TRUNG_GIAN for P in (1.5, 7, 14)]
    hang = "".join(f"{c:7.1f} GB" for c in can)
    print(f"{ten:22s}{hang}   {(GPU - TRUNG_GIAN) / moi_ti:.1f} tỉ")
```

```output
                          1,5 tỉ      7 tỉ     14 tỉ   to nhất
DDP, học hết             28.0 GB  116.0 GB  228.0 GB   1.2 tỉ
FSDP, học hết            10.0 GB   32.0 GB   60.0 GB   5.0 tỉ
LoRA 1%, nền FP16         7.2 GB   19.1 GB   34.2 GB   9.3 tỉ
QLoRA 1%, nền 4 bit       5.0 GB    8.6 GB   13.2 GB   30.3 tỉ
```

DDP không giúp mô hình to hơn chút nào, bốn GPU cũng như một. FSDP nhân sức chứa lên đúng bốn. LoRA và QLoRA còn đi xa hơn mà chỉ cần một GPU, vì chúng xóa bỏ thứ tốn chỗ nhất: gradient và Adam cho 99% trọng số không đổi.
````

Luyện thêm có chấm tự động: [chia chỉ số cho từng máy](/practice/chia-chi-so-rank), [bộ nhớ khi huấn luyện](/practice/bo-nho-huan-luyen) và [lịch của dây chuyền](/practice/lich-day-chuyen). Tiếp theo, làm mô hình nhỏ lại để chạy rẻ hơn: [nén mô hình](/lesson/nen-mo-hinh).
