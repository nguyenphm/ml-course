## Trực giác

Tiệm *Vòng Quay* muốn trợ lý chạy ngay trên điện thoại của thợ sửa xe, vì dưới hầm xưởng không có sóng. Mô hình nặng 1,2 GB. Ứng dụng chỉ được phép nặng thêm vài trăm MB, mà điện thoại thì nóng ran sau mười câu.

Giống như bạn phải dọn từ một căn nhà ba tầng về phòng trọ 20 mét vuông. Có mấy cách xoay xở:

- **Bỏ bớt** những món cả năm không động tới. Với mô hình, đó là **tỉa** (pruning): xóa các trọng số gần bằng 0.
- **Gấp nhỏ lại**, quần áo hơi nhăn một chút. Đó là **làm tròn** (quantization) mà bạn đã gặp ở [bài phục vụ mô hình](/lesson/serving-va-toi-uu-inference).
- **Đổi** bộ bách khoa toàn thư lấy một người bạn đã đọc hết và kể lại cho nghe. Đó là **chưng cất** (distillation): mô hình lớn làm thầy, dạy một mô hình nhỏ.

Mạng neural chịu dọn nhà giỏi hơn bạn tưởng. Lát nữa bạn sẽ xóa 95% trọng số của một mạng đọc chữ số mà nó vẫn đúng hơn 95%. Rồi ta thử lại trên một LLM thật, nơi mọi chuyện khó hơn hẳn.

```video
{
  "title": "Tất tần tật về Lượng tử hóa mô hình AI",
  "source": "Việt Nguyễn AI",
  "youtubeId": "-w9zQVfPz1Q",
  "searchQuery": "Việt Nguyễn AI Tất tần tật về Lượng tử hóa mô hình AI",
  "length": "15:30",
  "lang": "vi",
  "note": "Ôn lại làm tròn trọng số, từ FP32 xuống INT8 và INT4."
}
```

## Nền tảng toán học

### Xóa trọng số nào thì ít đau nhất?

Mạng học xong đang nằm ở đáy của loss, nên gradient gần bằng 0. Đổi một trọng số $w_i$ thành 0 thì loss tăng thêm khoảng bao nhiêu? Khai triển tới bậc hai, phần bậc một biến mất, chỉ còn:

$$
\Delta \mathcal{L}_i \approx \tfrac{1}{2}\, h_{ii}\, w_i^2
\tag{1}
$$

- $\Delta \mathcal{L}_i$: phần loss tăng thêm. $w_i$: trọng số bị xóa. $h_{ii}$: độ cong của loss theo riêng trọng số đó.

Nếu coi mọi độ cong xấp xỉ nhau thì chỉ còn phải nhìn độ lớn. Quy tắc **tỉa theo độ lớn** ra đời từ đó: xóa những số gần 0 nhất.

$$
\tilde{\mathbf{W}} = \mathbf{W} \odot \mathbf{G}, \qquad
g_{ij} = \left[\, \lvert w_{ij} \rvert > \tau \,\right]
\tag{2}
$$

- $\mathbf{W}, \mathbf{G}, \tilde{\mathbf{W}}$: $(m \times n)$. $\mathbf{G}$ là mặt nạ gồm 0 và 1. $\tau$: ngưỡng, chọn sao cho xóa đúng phần $s$ mình muốn. $\odot$: nhân từng ô.

Xóa xong thì **học tiếp** vài vòng, giữ nguyên mặt nạ, để những trọng số còn sống gánh phần việc của người đã đi.

### Nhiều số 0 chưa chắc đã nhẹ, nhẹ chưa chắc đã nhanh

Lưu ma trận nhiều số 0 thì mỗi số khác 0 phải kèm theo **địa chỉ** của nó. Giá trị tốn $b$ byte, địa chỉ tốn $c$ byte, nên file chỉ nhỏ đi khi:

$$
(1 - s)(b + c) < b \quad\Longleftrightarrow\quad s > \frac{c}{b + c}
\tag{3}
$$

- $s$: phần bị xóa. Với FP16 ($b = 2$) và địa chỉ 2 byte, phải xóa quá nửa thì mới bắt đầu có lời.

Còn tốc độ? GPU nhân cả khối số một lúc, gặp số 0 nằm rải rác thì nó vẫn nhân như thường. Muốn nhanh thật thì phải bỏ **nguyên một hàng, một nơ-ron, một kênh, một lớp**. Đó là **tỉa có cấu trúc** (structured pruning). Bỏ một nửa số nơ-ron của mọi lớp thì mỗi phép nhân giữa hai lớp còn một phần tư.

### Làm tròn, rồi bắt hàng xóm bù

Bài trước làm tròn từng số riêng lẻ. Nhưng ta đâu cần từng trọng số giống như cũ, ta cần **đầu ra** của lớp giống như cũ. Với một nơ-ron có trọng số $\mathbf{w}$, sai số ở đầu ra là:

$$
\lVert \mathbf{X}(\mathbf{q} - \mathbf{w}) \rVert^2
= (\mathbf{q} - \mathbf{w})^\top \mathbf{H}\, (\mathbf{q} - \mathbf{w}),
\qquad \mathbf{H} = \mathbf{X}^\top \mathbf{X}
\tag{4}
$$

- $\mathbf{X}$: $(n \times d)$, dữ liệu thật đi vào lớp đó. $\mathbf{w}, \mathbf{q}$: $(d)$, trọng số trước và sau khi làm tròn. $\mathbf{H}$: $(d \times d)$, cho biết các đầu vào hay đi cùng nhau thế nào.

Thợ xây lỡ đặt một viên gạch dày hơn 2 mm thì mài mấy viên sau mỏng đi, bức tường vẫn thẳng. Ở đây cũng vậy. Làm tròn trọng số thứ $i$ bị lệch $e_i$, các trọng số **chưa làm tròn** nhích đi một đoạn vừa đủ để đầu ra đổi ít nhất:

$$
\boldsymbol{\delta}_r = -\,\mathbf{H}_{rr}^{-1}\, \mathbf{h}_{ri}\; e_i,
\qquad e_i = q_i - w_i
\tag{5}
$$

- $r$: tập các trọng số chưa làm tròn. $\mathbf{H}_{rr}$: $(\lvert r \rvert \times \lvert r \rvert)$ và $\mathbf{h}_{ri}$: $(\lvert r \rvert)$ là các phần tương ứng của $\mathbf{H}$. $\boldsymbol{\delta}_r$: $(\lvert r \rvert)$, đoạn phải nhích.

Rồi làm tròn trọng số tiếp theo, lại bù, cứ thế tới hết. Đó là ý chính của **GPTQ**, cách làm tròn LLM xuống 4 bit rất phổ biến. [Bài báo gốc](https://arxiv.org/abs/2210.17323) nén một mô hình 175 tỉ trọng số trong khoảng bốn giờ trên một GPU.

````solution title="Công thức (5) từ đâu ra?"
Gọi $\boldsymbol{\delta}$ là tổng thay đổi của mọi trọng số. Phần $i$ đã cố định là $e_i$, phần $r$ được tự chọn. Sai số (4) là một hàm bậc hai của $\boldsymbol{\delta}_r$, nên đạo hàm bằng 0 tại đáy:

$$
\mathbf{H}_{rr}\, \boldsymbol{\delta}_r + \mathbf{h}_{ri}\, e_i = \mathbf{0}
$$

Chuyển vế là ra (5). Đây đúng là phương trình chuẩn của [hồi quy tuyến tính](/lesson/hoi-quy-tuyen-tinh): dùng các đầu vào còn lại để "đoán hộ" phần mà trọng số $i$ vừa làm lệch.
````

### Thầy dạy trò: nhãn mềm

Nhãn thường chỉ nói "đây là số 3". Thầy thì nói được nhiều hơn: "chắc là số 3, nhìn hơi giống số 9, hơi giống số 2, chẳng giống số 0 tí nào". Phần giống và không giống đó là kiến thức mà nhãn thường không có. Khổ nỗi thầy giỏi thì quá tự tin, cho số 3 tới 99,99%, mấy con số kia bé tí. Ta chia logit cho **nhiệt độ** $T$ để chúng lộ ra:

$$
p_c(T) = \frac{e^{z_c / T}}{\sum_{j} e^{z_j / T}}
\tag{6}
$$

- $z_c$: logit của lớp $c$. $T = 1$ là softmax bình thường. $T$ càng lớn thì phân phối càng phẳng. Bạn đã gặp $T$ khi [lấy mẫu từ LLM](/lesson/llm-va-fine-tuning).

Học trò bắt chước phân phối của thầy, và nếu có nhãn thật thì học thêm nhãn thật:

$$
\mathcal{L} = (1 - \lambda)\, \mathrm{CE}(\mathbf{y}, \mathbf{p}^{S}(1))
+ \lambda\, T^2\, \mathrm{KL}\left(\mathbf{p}^{G}(T) \,\Vert\, \mathbf{p}^{S}(T)\right)
\tag{7}
$$

- $\mathbf{p}^{G}$, $\mathbf{p}^{S}$: $(C)$, xác suất của thầy và của trò trên $C$ lớp. $\mathbf{y}$: $(C)$, nhãn thật dạng one-hot. $\lambda$: phần tin thầy, từ 0 đến 1. CE và KL: xem [Lý thuyết thông tin](/lesson/ly-thuyet-thong-tin).
- $T^2$: chia logit cho $T$ làm gradient của phần thứ hai nhỏ đi cỡ $T^2$ lần, nên nhân lại cho cân với phần thứ nhất.

Với LLM, "nhãn mềm" thường được thay bằng thứ đơn giản hơn: cho mô hình lớn viết thật nhiều câu trả lời tốt, rồi [fine-tune](/lesson/can-chinh-va-suy-luan) mô hình nhỏ trên đó.

### Hai cách nữa nên biết tên

**Học trong lúc biết trước mình sẽ bị làm tròn** (QAT, quantization-aware training). Lúc chạy xuôi thì dùng trọng số đã làm tròn $q(w)$. Khổ nỗi hàm làm tròn là bậc thang, đạo hàm bằng 0 ở hầu hết mọi nơi, nên lúc chạy ngược ta giả vờ như không có bước làm tròn:

$$
\frac{\partial \mathcal{L}}{\partial w} \approx \frac{\partial \mathcal{L}}{\partial q(w)}
\tag{8}
$$

**Cắt ma trận thành hai mảnh mỏng.** Dùng [SVD](/lesson/ma-tran-doi-xung-va-svd), thay một ma trận $(m \times n)$ bằng tích của hai ma trận $(m \times r)$ và $(r \times n)$. Số trọng số giảm từ $mn$ xuống $r(m + n)$. LoRA dùng đúng ý này, nhưng cho phần *cộng thêm* chứ không phải phần gốc.

| Cách | Cần gì | Được gì |
|---|---|---|
| Làm tròn thường | không cần dữ liệu | nhỏ 2 đến 4 lần, làm trong vài phút |
| GPTQ và họ hàng | vài trăm đoạn văn mẫu | xuống 4 bit mà mất ít hơn |
| QAT | dữ liệu và thời gian huấn luyện | tốt nhất ở mức bit thấp |
| Tỉa rải rác | huấn luyện tiếp | nhỏ file, chưa chắc nhanh |
| Tỉa có cấu trúc | huấn luyện tiếp | nhanh thật trên mọi máy |
| Chưng cất | nhiều dữ liệu *không cần nhãn*, một ông thầy | nhỏ bao nhiêu tùy bạn chọn |

Thứ tự nên thử: làm tròn trước vì rẻ nhất. Chưa đủ thì chọn mô hình nhỏ hơn và chưng cất. Tỉa để sau cùng.

## Trực quan hóa và video

![Ba biểu đồ đo trên mạng đọc chữ số trong bài. Trái: độ chính xác theo phần trọng số bị xóa, dùng ngay thì rơi mạnh từ mức 80%, học tiếp thì giữ trên 95% tới tận mức xóa 95%. Giữa: độ chính xác theo số bit, làm tròn bừa và làm tròn có bù bằng nhau từ 3 bit trở lên, tới 2 bit thì làm tròn bừa rơi xuống 76% còn có bù vẫn 96%. Phải: học trò chưa từng thấy số 3 nhận ra được bao nhiêu số 3, bằng 0 khi học nhãn cứng hoặc nhiệt độ 1, khoảng 80% khi nhiệt độ từ 4 trở lên.](/images/nen-mo-hinh.svg)

**Tự thử:**

1. Mô hình 7 tỉ trọng số ở FP16 nặng 14 GB. Bạn tỉa rải rác 60%, lưu kèm địa chỉ 2 byte. File nặng bao nhiêu? So với việc làm tròn xuống INT4 thì sao?
2. Thầy cho logit $(6, 3, 0)$ với ba lớp. Tính softmax ở $T = 1$ và $T = 3$. Lớp thứ hai được mấy phần trăm?
3. Ma trận $4096 \times 4096$ được thay bằng hai mảnh hạng $r = 512$. Nhỏ đi mấy lần?

````solution title="Đáp án phần Tự thử"
1. Còn $0{,}4 \times 7$ tỉ số, mỗi số $2 + 2$ byte, là 11,2 GB. Xóa tới 60% mà chỉ nhẹ đi 20%. INT4 thì còn 3,5 GB, và không cần huấn luyện lại.
2. $T = 1$: $e^6 \approx 403$, $e^3 \approx 20$, $e^0 = 1$, nên lớp thứ hai được khoảng 4,7%. $T = 3$: $e^2 \approx 7{,}39$, $e^1 \approx 2{,}72$, $1$, nên được khoảng 24,5%. Giờ học trò mới nhìn thấy nó.
3. $512 \times (4096 + 4096) \approx 4{,}2$ triệu so với 16,8 triệu, nhỏ đi bốn lần. Hạng 2048 thì hòa vốn, chẳng được gì.
````

```video
{
  "title": "AI Talk Việt | Ep25 - Model Compression P3: Knowledge Distillation - Khi AI học từ mô hình khổng lồ",
  "source": "AI Talk Việt",
  "youtubeId": "RnDogRKZWwE",
  "searchQuery": "AI Talk Việt AI Talk Việt Ep25 - Model Compression P3 Knowledge Distillation - Khi AI học từ mô hình khổng lồ",
  "length": "16:24",
  "lang": "vi",
  "note": "Chưng cất kiến thức từ mô hình khổng lồ sang mô hình nhỏ."
}
```

```video
{
  "title": "Chưng cất tri thức -knowledge distillation trong PyTorch",
  "source": "Ngáo",
  "youtubeId": "R3kqOj6bvvg",
  "searchQuery": "Ngáo Chưng cất tri thức -knowledge distillation trong PyTorch",
  "length": "13:03",
  "lang": "vi",
  "note": "Viết chưng cất bằng PyTorch, từng dòng code."
}
```

```video
{
  "title": "Knowledge Distillation: How LLMs train each other",
  "source": "Julia Turc",
  "youtubeId": "jrJKRYAdh7I",
  "searchQuery": "Julia Turc Knowledge Distillation How LLMs train each other",
  "length": "16:04",
  "lang": "en",
  "note": "Các LLM dạy nhau thế nào, từ nhãn mềm tới câu trả lời mẫu."
}
```

```video
{
  "title": "Neural Network Pruning Explained",
  "source": "Vaclav Kosar",
  "youtubeId": "x57mjP37c7o",
  "searchQuery": "Vaclav Kosar Neural Network Pruning Explained",
  "length": "25:13",
  "lang": "en",
  "note": "Tỉa mạng neural: rải rác, có cấu trúc, và vì sao khó nhanh hơn."
}
```

## Code thực hành

### Xóa dần một mạng đã học

Mạng dưới đây có ba lớp, viết bằng NumPy như ở [bài mạng neural](/lesson/mang-neural-va-backpropagation), học đọc chữ số 8 × 8 điểm ảnh từ 1.000 ảnh.

```python title="Bỏ 50% tới 98% trọng số"
import numpy as np
from sklearn.datasets import load_digits

X, y = load_digits(return_X_y=True)  # 1.797 ảnh chữ số, 8 x 8
X, mot = X / 16, np.eye(10)[y]
xao = np.random.default_rng(0).permutation(len(X))
hoc, thi = xao[:1000], xao[1000:]


def chay(M: list, X: np.ndarray) -> list[np.ndarray]:
    """Đầu ra của từng lớp, lớp cuối là logit."""
    ra = [X]
    for k, (W, b) in enumerate(M):
        z = ra[-1] @ W + b
        ra.append(np.maximum(z, 0) if k < len(M) - 1 else z)
    return ra


def softmax(z: np.ndarray, T: float = 1) -> np.ndarray:
    e = np.exp((z - z.max(1, keepdims=True)) / T)
    return e / e.sum(1, keepdims=True)


def tao(*co: int, hat: int = 0) -> list:
    rng = np.random.default_rng(hat)
    return [[rng.normal(0, (2 / a) ** 0.5, (a, b)), np.zeros(b)]
            for a, b in zip(co, co[1:])]


def day(M: list, X: np.ndarray, P: np.ndarray, vong: int, lr: float = 0.05,
        T: float = 1, giu: list | None = None) -> list:
    """SGD có quán tính. P: nhãn mềm hoặc cứng. giu: ô nào được sống."""
    rng = np.random.default_rng(1)
    v = [[0 * W, 0 * b] for W, b in M]
    for _ in range(vong):
        for i in np.split(xep := rng.permutation(len(X)),
                          range(32, len(xep), 32)):
            ra = chay(M, X[i])
            g = T * (softmax(ra[-1], T) - P[i]) / len(i)
            for k in reversed(range(len(M))):
                buoc = ra[k].T @ g, g.sum(0)
                g = (g @ M[k][0].T) * (ra[k] > 0)
                for j in (0, 1):
                    v[k][j] = 0.9 * v[k][j] - lr * buoc[j]
                    M[k][j] = M[k][j] + v[k][j]
                if giu:
                    M[k][0] = M[k][0] * giu[k]
    return M


def dung(M: list, i: np.ndarray = thi) -> float:
    return float(np.mean(chay(M, X[i])[-1].argmax(1) == y[i]))


thay = day(tao(64, 256, 128, 10), X[hoc], mot[hoc], 40)
tat_ca = np.concatenate([np.abs(W).ravel() for W, _ in thay])
print(f"mạng gốc: {tat_ca.size:,} trọng số, đúng {dung(thay):.1%}")
print("bỏ đi    còn lại   dùng ngay   học thêm   số tệ nhất")
for phan in (0.5, 0.8, 0.9, 0.95, 0.98):
    nguong = np.quantile(tat_ca, phan)
    giu = [np.abs(W) > nguong for W, _ in thay]
    nho = [[W * g, b] for (W, b), g in zip(thay, giu)]
    ngay = dung(nho)
    nho = day(nho, X[hoc], mot[hoc], 10, lr=0.03, giu=giu)
    te = min(dung(nho, thi[y[thi] == c]) for c in range(10))
    print(f"{phan:4.0%} {sum(g.sum() for g in giu):10,} {ngay:10.1%} "
          f"{dung(nho):10.1%} {te:10.1%}")
```

```output
mạng gốc: 50,432 trọng số, đúng 98.5%
bỏ đi    còn lại   dùng ngay   học thêm   số tệ nhất
 50%     25,216      98.0%      98.2%      93.2%
 80%     10,087      93.5%      97.5%      93.2%
 90%      5,044      86.7%      96.5%      86.5%
 95%      2,522      53.3%      95.4%      89.2%
 98%      1,009      19.1%      49.6%       0.0%
```

Bỏ một nửa thì gần như không ai nhận ra. Từ 80% trở đi, dùng ngay thì tụt nhanh, nhưng học tiếp mười vòng là lấy lại gần hết: chỉ còn một phần hai mươi số trọng số mà vẫn đúng 95,4%. Tới 98% thì quá tay, học thêm cũng không cứu được.

Đọc cả cột cuối. Khi con số chung mới giảm vài điểm thì chữ số tệ nhất đã rơi xuống dưới 90%. Nén mô hình không làm mọi thứ kém đi đều nhau.

### Làm tròn xuống 2 bit

Vẫn mạng đó, giờ ta ép mỗi trọng số xuống còn vài mức. Hai bit nghĩa là chỉ còn ba giá trị: âm, không, dương.

```python tiep title="Làm tròn bừa, và làm tròn có bù"
def ep(W: np.ndarray, H: np.ndarray, bit: int, bu: bool) -> np.ndarray:
    """W: (vào, ra), mỗi nơ-ron ra một thang. Làm tròn từng hàng một."""
    W, tran = W.copy(), 2 ** (bit - 1) - 1
    buoc = np.abs(W).max(0) / tran
    for i in range(len(W)):
        cu = W[i].copy()
        W[i] = np.round(cu / buoc).clip(-tran, tran) * buoc
        if bu and i + 1 < len(W):  # công thức (6)
            r = slice(i + 1, None)
            W[r] -= np.outer(np.linalg.solve(H[r, r], H[r, i]), W[i] - cu)
    return W


def nen(bit: int, bu: bool) -> list:
    M = []
    for (W, b), vao in zip(thay, chay(thay, X[hoc])):
        H = vao.T @ vao
        H += 0.01 * np.trace(H) / len(H) * np.eye(len(H))  # cho dễ giải
        M.append([ep(W, H, bit, bu), b])
    return M


def lech(M: list) -> float:
    that, gan = chay(thay, X[thi])[-1], chay(M, X[thi])[-1]
    return float(np.linalg.norm(gan - that) / np.linalg.norm(that))


print("bit    làm tròn bừa        có bù")
for bit in (8, 4, 3, 2):
    a, b = nen(bit, False), nen(bit, True)
    print(f"{bit:2d}   {dung(a):6.1%} (lệch {lech(a):.3f})   "
          f"{dung(b):6.1%} (lệch {lech(b):.3f})")
```

```output
bit    làm tròn bừa        có bù
 8    98.5% (lệch 0.004)    98.5% (lệch 0.001)
 4    98.2% (lệch 0.073)    98.6% (lệch 0.025)
 3    98.1% (lệch 0.163)    98.2% (lệch 0.062)
 2    75.5% (lệch 0.648)    95.9% (lệch 0.228)
```

Ở mọi mức bit, bù sai số làm đầu ra lệch ít hơn khoảng ba lần. Từ 3 bit trở lên bài này quá dễ nên không thấy khác về độ chính xác. Xuống 2 bit thì rõ: 75,5% so với 95,9%. Cùng số bit, cùng kích thước file, không hề huấn luyện lại, chỉ khác ở chỗ biết bù.

### Học trò chưa từng thấy số 3

Thí nghiệm này lấy ý từ [bài báo chưng cất của Hinton và cộng sự](https://arxiv.org/abs/1503.02531): giấu hết ảnh số 3, rồi xem học trò có nhận ra số 3 không.

```python tiep title="Nhãn cứng và điểm của thầy"
z = chay(thay, X)[-1]
i = next(i for i in hoc if y[i] == 3)
for T in (1, 8):
    p = softmax(z[i:i + 1], T)[0]
    print(f"T = {T}: thầy chấm ảnh số 3 này",
          ", ".join(f"{c}: {p[c]:.4f}" for c in np.argsort(-p)[:4]))


def tro(i: np.ndarray, P: np.ndarray, T: float = 1) -> tuple[float, float]:
    """Mạng 1.184 trọng số, học từ ảnh i với nhãn P. Trung bình 3 lần."""
    M = [day(tao(64, 16, 10, hat=h), X[i], P[i], 40_000 // len(i), T=T)
         for h in range(3)]
    ba = thi[y[thi] == 3]
    return np.mean([dung(m) for m in M]), np.mean([dung(m, ba) for m in M])


print(f"\n{'học trò nhỏ hơn thầy 42 lần':34s}  đúng  riêng số 3")
for ten, i in (("100 ảnh", hoc[:100]),
               ("mọi ảnh trừ số 3", hoc[y[hoc] != 3])):
    print(f"{ten}, nhãn cứng".ljust(34), "{:6.1%} {:10.1%}".format(
        *tro(i, mot)))
    print(f"{ten}, điểm của thầy".ljust(34), "{:6.1%} {:10.1%}".format(
        *tro(i, softmax(z, 8), 8)))
```

```output
T = 1: thầy chấm ảnh số 3 này 3: 0.9999, 9: 0.0001, 2: 0.0000, 5: 0.0000
T = 8: thầy chấm ảnh số 3 này 3: 0.4548, 9: 0.1418, 2: 0.1152, 5: 0.0741

học trò nhỏ hơn thầy 42 lần         đúng  riêng số 3
100 ảnh, nhãn cứng                  89.7%      86.5%
100 ảnh, điểm của thầy              93.0%      94.1%
mọi ảnh trừ số 3, nhãn cứng         87.7%       0.0%
mọi ảnh trừ số 3, điểm của thầy     95.6%      80.6%
```

Nhìn hai dòng đầu: ở $T = 1$ thầy chắc như đinh đóng cột, chẳng dạy được gì thêm. Ở $T = 8$ thì thấy ảnh này hơi giống số 9 và số 2.

Với 100 ảnh, nghe điểm của thầy hơn nhãn cứng ba điểm. Nhưng hai dòng cuối mới lạ. Học bằng nhãn cứng thì học trò **không bao giờ** nói "số 3", vì chưa ai dạy. Học bằng điểm của thầy, nó nhận ra khoảng 80% số 3 dù chưa từng thấy một ảnh nào. Nó biết số 3 trông thế nào nhờ những câu như "số 8 này hơi giống số 3".

### Trên một LLM thật

Chữ số thì dễ. Dưới đây là Qwen3-0.6B, 600 triệu trọng số. Ta chấm bằng **perplexity** trên một nửa số mục của sổ tay *Vòng Quay*: trung bình mô hình phân vân giữa bao nhiêu token, càng thấp càng tốt. Nửa kia dùng để tính $\mathbf{H}$. Hàm `ep` cho cùng kết quả với công thức (5), nhưng dùng phép phân tích Cholesky để khỏi phải giải lại hệ phương trình ở mỗi cột.

```python no-run title="Tỉa và làm tròn Qwen3-0.6B"
import json
import math
import time

import torch
from torch import nn
from transformers import AutoModelForCausalLM, AutoTokenizer

TEN = "Qwen/Qwen3-0.6B"
chu = AutoTokenizer.from_pretrained(TEN)
mang = AutoModelForCausalLM.from_pretrained(TEN, dtype=torch.float32)
with open("data/so-tay-vong-quay.json", encoding="utf-8") as f:
    doan = [chu(m["noi_dung"], return_tensors="pt").input_ids
            for m in json.load(f)]
mau, thi = doan[::2], doan[1::2]  # nửa để đo thói quen, nửa để chấm
lop = {t: m for t, m in mang.model.named_modules()
       if isinstance(m, nn.Linear)}
goc = {t: m.weight.detach().clone() for t, m in lop.items()}


@torch.inference_mode()
def boi_roi() -> float:
    """Perplexity: trung bình mô hình phân vân giữa bao nhiêu token."""
    tong = sum(mang(x, labels=x).loss.item() * (x.shape[1] - 1)
               for x in thi)
    return math.exp(tong / sum(x.shape[1] - 1 for x in thi))


# H = X^T X của đầu vào mỗi lớp, gom khi đọc nửa đầu sổ tay
H = {t: torch.zeros(m.in_features, m.in_features) for t, m in lop.items()}


def nghe_len(t: str):
    def gom(_, vao, ra) -> None:  # trả về gì là PyTorch thay luôn ra
        H[t].addmm_(vao[0][0].T, vao[0][0])
    return gom


gan = [m.register_forward_hook(nghe_len(t)) for t, m in lop.items()]
with torch.inference_mode():
    for x in mau:
        mang(x)
for g in gan:
    g.remove()


def ep(W: torch.Tensor, bit: int, H: torch.Tensor | None) -> torch.Tensor:
    """W: (ra, vào), mỗi hàng một thang. Có H thì các cột sau bù sai số."""
    W, tran = W.clone(), 2 ** (bit - 1) - 1
    buoc = W.abs().amax(1, keepdim=True) / tran
    if H is None:
        return (W / buoc).round().clamp(-tran, tran) * buoc
    H = (H + 0.01 * H.diagonal().mean() * torch.eye(len(H))).double()
    U = torch.linalg.cholesky(torch.linalg.inv(H), upper=True).float()
    for i in range(W.shape[1]):
        cu = W[:, i:i + 1].clone()
        W[:, i:i + 1] = (cu / buoc).round().clamp(-tran, tran) * buoc
        W[:, i + 1:] -= (cu - W[:, i:i + 1]) / U[i, i] @ U[i:i + 1, i + 1:]
    return W


def tia(W: torch.Tensor, phan: float) -> torch.Tensor:
    k = int(phan * W.numel())
    return W * (W.abs() > W.abs().flatten().kthvalue(k).values)


print(f"{sum(x.shape[1] for x in mau):,} token để đo, "
      f"{sum(x.shape[1] for x in thi):,} token để chấm")
print(f"nguyên bản:          perplexity {boi_roi():6.1f}")
for ten, lam in {
        "bỏ 30% số nhỏ nhất": lambda t, W: tia(W, 0.3),
        "bỏ 50% số nhỏ nhất": lambda t, W: tia(W, 0.5),
        "6 bit, làm tròn bừa": lambda t, W: ep(W, 6, None),
        "4 bit, làm tròn bừa": lambda t, W: ep(W, 4, None),
        "4 bit, có bù": lambda t, W: ep(W, 4, H[t])}.items():
    t0 = time.perf_counter()
    with torch.no_grad():
        for t, m in lop.items():
            m.weight.copy_(lam(t, goc[t]))
    print(f"{ten:20s} perplexity {boi_roi():6.1f}, "
          f"nén mất {time.perf_counter() - t0:.0f} giây")
```

```output
2,468 token để đo, 2,455 token để chấm
nguyên bản:          perplexity   37.6
bỏ 30% số nhỏ nhất   perplexity   65.4, nén mất 24 giây
bỏ 50% số nhỏ nhất   perplexity 1085.4, nén mất 18 giây
6 bit, làm tròn bừa  perplexity   39.4, nén mất 10 giây
4 bit, làm tròn bừa  perplexity   87.5, nén mất 10 giây
4 bit, có bù         perplexity   48.5, nén mất 122 giây
```

Đọc theo từng cặp:

- **Tỉa.** Mạng đọc chữ số mất 95% trọng số vẫn chạy tốt, vì nó thừa chỗ rất nhiều so với việc được giao. LLM này thì không. Mới mất 30%, nó đã phân vân gần gấp đôi. Mất một nửa thì coi như nói nhảm.
- **Làm tròn 6 bit** gần như miễn phí: 37,6 lên 39,4.
- **Làm tròn 4 bit** mới là chỗ thấy giá trị của việc bù. Làm tròn bừa thì lên 87,5. Cùng ngần ấy bit, thêm bước bù thì chỉ 48,5, tức gỡ lại được gần tám phần mười những gì đã mất. Cái giá là hai phút thay cho mười giây, và chỉ phải trả một lần.

Bộ chấm ở đây chỉ có 2.455 token của một loại văn bản. Ngần ấy đủ để xếp hạng các cách nén với nhau, chưa đủ để hứa với ai điều gì. Trước khi đưa bản nén ra dùng, hãy chấm lại bằng chính công việc của bạn, như bài [đánh giá LLM](/lesson/danh-gia-llm) đã làm.

Khi làm thật, bạn dùng công cụ có sẵn chứ không tự viết: [llama.cpp](https://github.com/ggml-org/llama.cpp) để chạy trên máy cá nhân, [LLM Compressor](https://github.com/vllm-project/llm-compressor) để chạy trên GPU với vLLM. Chúng làm tròn theo nhóm nhỏ, giữ riêng vài lớp nhạy cảm, và có code nhân ma trận viết riêng cho số 4 bit.

## Bẫy thường gặp trong production

### Khoe tỉ lệ số 0 thay vì khoe mili giây

"Bọn em nén được 90%". File vẫn nặng như cũ vì lưu ma trận đầy đủ, và máy vẫn chạy ngần ấy phép nhân. Hãy báo cáo ba con số đo trên **đúng máy đích**: file nặng bao nhiêu, mỗi lượt mất bao lâu, tốn bao nhiêu RAM. Có con chip chạy INT8 còn chậm hơn FP32 vì không có lệnh riêng cho nó.

### Chỉ nhìn con số trung bình

Trong bảng ở trên, chữ số tệ nhất rơi trước khi con số chung rơi. Với ảnh thật cũng vậy: [một nghiên cứu](https://arxiv.org/abs/1911.05248) cho thấy phần thiệt dồn vào những mẫu hiếm và khác thường, dù độ chính xác chung gần như không đổi. Hãy chấm riêng từng nhóm khách, từng ngôn ngữ, từng loại câu hỏi, trước và sau khi nén.

### Tính H trên dữ liệu không giống lúc dùng

GPTQ và các cách tương tự nhìn vào vài trăm đoạn văn mẫu để biết đầu vào nào quan trọng. Nhiều công cụ mặc định lấy văn bản tiếng Anh. Khách của bạn viết tiếng Việt không dấu thì hãy đưa chính loại câu đó vào làm mẫu.

### Trò học luôn cả tật của thầy

Thầy hay bịa thì trò bịa còn giỏi hơn, vì nó học cả giọng tự tin mà không có kiến thức phía sau. Lọc câu trả lời của thầy trước khi dạy. Và đọc kỹ điều khoản: nhiều nhà cung cấp không cho dùng câu trả lời của mô hình họ để huấn luyện mô hình cạnh tranh.

### Nén xong mới nghĩ tới việc đánh giá

Nén là một lần thay đổi mô hình, y như huấn luyện lại. Nó phải qua cùng [bộ câu hỏi đánh giá](/lesson/danh-gia-llm) và cùng [lối phát hành từng phần](/lesson/giam-sat-va-drift) như mọi phiên bản khác. Giữ bản gốc để quay về.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "tia-khong-nhanh",
    "prompt": "Bạn tỉa rải rác 80% trọng số. Độ chính xác vẫn tốt, nhưng trên GPU mỗi lượt vẫn mất đúng thời gian cũ. Vì sao?",
    "options": [
      { "text": "Chưa học tiếp sau khi tỉa nên các số 0 chưa ổn định", "explanation": "Học tiếp chỉ giúp độ chính xác. Số 0 đã là số 0 rồi." },
      { "text": "GPU nhân cả khối số, gặp số 0 rải rác vẫn phải nhân", "explanation": "Đúng. Muốn nhanh thì bỏ nguyên hàng, nguyên kênh, hoặc dùng phần mềm và phần cứng biết bỏ qua số 0.", "correct": true },
      { "text": "Phải tỉa trên 95% thì GPU mới bắt đầu bỏ qua số 0", "explanation": "Không có ngưỡng nào như vậy với phép nhân ma trận thông thường." },
      { "text": "File mô hình chưa được lưu lại ở dạng nén", "explanation": "Cách lưu file ảnh hưởng thời gian tải lên, không ảnh hưởng thời gian mỗi lượt." }
    ]
  },
  {
    "id": "nhiet-do",
    "prompt": "Chưng cất với $T = 1$ mà học trò không hơn gì học bằng nhãn cứng. Thầy đúng 99,9% và rất tự tin. Nên thử gì trước?",
    "options": [
      { "text": "Tăng nhiệt độ để lộ ra các lớp mà thầy thấy hơi giống", "explanation": "Đúng. Ở $T = 1$ điểm của thầy gần như trùng với nhãn cứng nên không dạy thêm được gì.", "correct": true },
      { "text": "Giảm nhiệt độ xuống dưới 1 để thầy chắc chắn hơn", "explanation": "Làm vậy thì càng giống nhãn cứng hơn nữa." },
      { "text": "Thay bằng một ông thầy kém hơn để bớt tự tin", "explanation": "Thầy kém thì dạy cả lỗi sai. Chỉnh nhiệt độ được cùng tác dụng mà không mất gì." },
      { "text": "Tăng số lớp của học trò cho bằng với thầy", "explanation": "Vậy thì không còn là nén mô hình nữa." }
    ]
  },
  {
    "id": "bu-sai-so",
    "prompt": "Hai đầu vào của một nơ-ron hầu như lúc nào cũng bằng nhau. Trọng số thứ nhất bị làm tròn *tăng* 0,1. GPTQ sẽ làm gì với trọng số thứ hai?",
    "options": [
      { "text": "Cũng tăng 0,1 cho hai bên cân nhau", "explanation": "Vậy thì đầu ra lệch gấp đôi." },
      { "text": "Không đụng tới, vì mỗi trọng số là một chuyện riêng", "explanation": "Đó là cách làm tròn bừa. Hai đầu vào này đi cùng nhau nên bù được cho nhau." },
      { "text": "Đặt nó về 0 để giảm bớt sai số", "explanation": "Mất luôn phần đóng góp của nó, sai số còn to hơn." },
      { "text": "Giảm khoảng 0,1 trước khi làm tròn nó", "explanation": "Đúng. Hai đầu vào bằng nhau thì chỉ tổng hai trọng số có ý nghĩa, bên này tăng thì bên kia giảm.", "correct": true }
    ]
  },
  {
    "id": "chon-cach",
    "prompt": "Có một LLM 7 tỉ trọng số ở FP16, một GPU 8 GB, không có dữ liệu huấn luyện, cần chạy được trong tuần này. Bắt đầu từ đâu?",
    "options": [
      { "text": "Tỉa rải rác 60% rồi lưu kèm địa chỉ", "explanation": "Vẫn còn 11,2 GB, không vừa, và chưa huấn luyện tiếp thì chất lượng tụt." },
      { "text": "Chưng cất sang một mô hình 1 tỉ trọng số tự thiết kế", "explanation": "Cần rất nhiều dữ liệu và thời gian, không kịp trong một tuần." },
      { "text": "Làm tròn xuống 4 bit bằng công cụ có sẵn rồi đánh giá", "explanation": "Đúng. Còn khoảng 3,5 GB, làm trong vài phút tới vài giờ, và không cần dữ liệu có nhãn.", "correct": true },
      { "text": "Huấn luyện có tính trước việc làm tròn (QAT)", "explanation": "Tốt ở mức bit thấp nhưng cần dữ liệu và một đợt huấn luyện." }
    ]
  }
]
```

### Bài tập

Tỉa **có cấu trúc**, rồi bù. Dùng `MLPClassifier` của scikit-learn học đọc chữ số với một lớp ẩn 256 nơ-ron. Cho điểm mỗi nơ-ron bằng độ dài các trọng số đi vào nhân với độ dài các trọng số đi ra, rồi chỉ giữ lại 128, 64, 32, 16 nơ-ron điểm cao nhất. So ba cách, đều không huấn luyện lại:

1. giữ theo điểm;
2. giữ bằng bốc thăm;
3. giữ theo điểm, rồi dùng `np.linalg.lstsq` tìm ma trận ra mới sao cho logit trên tập học gần như cũ nhất.

````solution title="Lời giải"
```python
import numpy as np
from sklearn.datasets import load_digits
from sklearn.neural_network import MLPClassifier

X, y = load_digits(return_X_y=True)
X = X / 16
xao = np.random.default_rng(0).permutation(len(X))
hoc, thi = xao[:1000], xao[1000:]
may = MLPClassifier(hidden_layer_sizes=(256,), max_iter=400,
                    random_state=0).fit(X[hoc], y[hoc])
(W1, W2), (b1, b2) = may.coefs_, may.intercepts_


def an(i: np.ndarray) -> np.ndarray:
    """Đầu ra của lớp ẩn."""
    return np.maximum(X[i] @ W1 + b1, 0)


def dung(giu: np.ndarray, bu: bool = False) -> float:
    """Độ chính xác khi chỉ còn các nơ-ron trong giu."""
    V = W2[giu]
    if bu:  # tìm V để an(hoc)[:, giu] @ V gần an(hoc) @ W2 nhất
        V = np.linalg.lstsq(an(hoc)[:, giu], an(hoc) @ W2, rcond=None)[0]
    return np.mean((an(thi)[:, giu] @ V + b2).argmax(1) == y[thi])


diem = np.linalg.norm(W1, axis=0) * np.linalg.norm(W2, axis=1)
xep, rng = np.argsort(-diem), np.random.default_rng(0)
print(f"đủ 256 nơ-ron: {dung(xep):.1%}")
for k in (128, 64, 32, 16):
    bua = np.mean([dung(rng.permutation(256)[:k]) for _ in range(20)])
    print(f"giữ {k:3d}: theo điểm {dung(xep[:k]):.1%}, bốc thăm "
          f"{bua:.1%}, theo điểm rồi bù {dung(xep[:k], True):.1%}")
```

```output
đủ 256 nơ-ron: 98.0%
giữ 128: theo điểm 96.9%, bốc thăm 92.1%, theo điểm rồi bù 98.1%
giữ  64: theo điểm 76.0%, bốc thăm 80.2%, theo điểm rồi bù 98.0%
giữ  32: theo điểm 57.1%, bốc thăm 62.9%, theo điểm rồi bù 97.5%
giữ  16: theo điểm 43.4%, bốc thăm 42.7%, theo điểm rồi bù 92.1%
```

Bỏ bảy phần tám số nơ-ron mà không bù thì chỉ còn đúng 57%. Bù xong thì 97,5%, gần bằng mạng đầy đủ. Cũng là ý của công thức (5): người ở lại gánh việc của người đã đi.

Có một điều bất ngờ: khi bỏ nhiều, chọn theo điểm **không hơn gì bốc thăm**. Các nơ-ron điểm cao hay làm cùng một việc, nên giữ cả đám cũng như giữ một. Vì vậy đừng tin một công thức cho điểm chỉ vì nghe hợp lý, hãy so nó với cách ngẫu nhiên.
````

Luyện thêm có chấm tự động: [tỉa theo độ lớn](/practice/tia-theo-do-lon), [loss khi chưng cất](/practice/loss-chung-cat) và [nén ma trận thưa](/practice/nen-ma-tran-thua). Tiếp theo: [AI có trách nhiệm](/lesson/ai-co-trach-nhiem).
