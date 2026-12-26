## Trực giác

Trò chơi truyền tin: ba mươi người đứng thành hàng, người đầu thì thầm một câu, mỗi người nói lại cho người bên cạnh. Nếu ai cũng nói *nhỏ hơn* một chút so với những gì mình nghe, thì tới người thứ mười chỉ còn hơi thở. Nếu ai cũng nói *to hơn* một chút, thì cuối hàng là tiếng hét không còn nghe ra chữ. Muốn câu nói đi hết hàng, mỗi người phải giữ âm lượng **gần đúng bằng** mức mình nhận được.

Mạng nơ-ron sâu chính là hàng người đó. Tín hiệu phải đi hai lượt: giá trị đi xuôi, gradient đi ngược. Mỗi lớp nhân tín hiệu lên một chút hoặc xuống một chút, và nhân nhiều lần thì rất đáng sợ:

- Nhân 0,7 qua 30 lớp thì chỉ còn khoảng 0,00002. Loss đứng yên vì lớp đầu không nghe thấy gì. Đây là **vanishing gradient** (gradient tiêu biến).
- Nhân 1,5 qua 30 lớp thì thành khoảng 190.000. Loss biến thành `nan`. Đây là **exploding gradient** (gradient bùng nổ).

Bài này gom các món đồ nghề giúp mạng sâu học êm:

- **Khởi tạo** chọn âm lượng ban đầu cho từng người.
- **Normalization** xếp thêm vào giữa hàng những người chuyên chỉnh lại âm lượng.
- **Lịch learning rate** và **gradient clipping** giữ cho mỗi bước cập nhật không quá đà.
- **Dropout** chữa một bệnh khác: học vẹt.

Cuối bài có một quy trình để dò bệnh khi loss không chịu giảm. Nhiều người dùng nó hằng ngày.

```video
{
  "title": "AI Talk Việt | Ep34 – Vì sao Deep Learning cần Normalization?",
  "source": "AI Talk Việt",
  "youtubeId": "OS3Jsr-cJOk",
  "searchQuery": "AI Talk Việt AI Talk Việt Ep34 – Vì sao Deep Learning cần Normalization",
  "length": "12:13",
  "lang": "vi",
  "note": "Vì sao deep learning cần normalization, 12 phút tiếng Việt."
}
```

## Nền tảng toán học

### Âm lượng thay đổi ra sao qua một lớp?

Đo "âm lượng" bằng phương sai. Xét một neuron cộng $d$ đầu vào: $z = \sum_{j=1}^{d} w_j h_j$. Nếu các trọng số được chọn ngẫu nhiên, độc lập, có trung bình 0, thì:

$$
\operatorname{Var}(z) = d \cdot \operatorname{Var}(w) \cdot \mathbb{E}[h^2]
\tag{1}
$$

- $z$: một con số. $\mathbf{w}, \mathbf{h}$: $(d)$. Số đầu vào $d$ còn có tên **fan-in**.

Đọc: càng nhiều đầu vào thì tổng càng to, trọng số càng lớn thì tổng càng to. Qua nhiều lớp, thừa số $d \cdot \operatorname{Var}(w)$ được nhân lặp đi lặp lại, nên nó phải vừa đúng:

- Với tanh, cần $\operatorname{Var}(w) = 1/d$. Đây là ý của khởi tạo **Xavier**.
- ReLU xóa mất nửa âm, tức là mất một nửa năng lượng, nên phải bù gấp đôi. Đây là khởi tạo **He**:

$$
w \sim \mathcal{N}\!\left(0,\ \frac{2}{d}\right)
\tag{2}
$$

- $\mathcal{N}(0, \frac{2}{d})$: phân phối chuẩn có trung bình 0, phương sai $\frac{2}{d}$, xem [bài phân phối](/lesson/phan-phoi-xac-suat).

Bạn đã dùng nó rồi: `np.sqrt(2 / d)` trong [mạng nơ-ron tự viết](/lesson/mang-neural-va-backpropagation) chính là đây. Với $d = 256$, độ lệch chuẩn đúng là khoảng 0,088. Lấy 0,05 hay 0,15 nghe cũng hợp lý, nhưng sau 30 lớp thì khác nhau một trời một vực. Khối code đầu tiên sẽ cho bạn thấy.

### Batch normalization: chỉnh lại âm lượng ở mỗi bước

Khởi tạo chỉ đúng ở bước đầu tiên, sau đó trọng số thay đổi. **Batch normalization** (BN) chuẩn hóa lại ở *mọi* bước. Nó làm đúng việc bạn vẫn làm với dữ liệu: trừ trung bình, chia độ lệch chuẩn, cho từng cột, tính trên mẻ hiện tại:

$$
\begin{aligned}
\mu_j &= \frac{1}{B}\sum_{i=1}^{B} Z_{ij},
\qquad
s_j^2 = \frac{1}{B}\sum_{i=1}^{B} (Z_{ij} - \mu_j)^2 \\[1.4em]
\hat{Z}_{ij} &= \frac{Z_{ij} - \mu_j}{\sqrt{s_j^2 + \epsilon}},
\qquad
\operatorname{BN}(\mathbf{Z})_{ij} = \gamma_j \hat{Z}_{ij} + \beta_j
\end{aligned}
\tag{3}
$$

- $\mathbf{Z}, \hat{\mathbf{Z}}$: $(B \times m)$, mỗi hàng một mẫu, mỗi cột một neuron.
- $\boldsymbol{\mu}, \mathbf{s}^2$: $(m)$, trung bình và phương sai của từng cột.
- $\boldsymbol{\gamma}, \boldsymbol{\beta}$ (đọc "gam-ma", "bê-ta"): $(m)$, hai núm vặn được học, để mạng tự chọn lại âm lượng nếu cần.
- $\epsilon$: số rất nhỏ như $10^{-5}$, để không chia cho 0.

Lúc dùng thật thì rắc rối: có khi chỉ có *một* ảnh, lấy đâu ra trung bình của mẻ? Vì vậy lúc huấn luyện, BN ghi sổ một trung bình trượt:

$$
\boldsymbol{\mu}_{\mathrm{run}} \leftarrow 0{,}9\,\boldsymbol{\mu}_{\mathrm{run}} + 0{,}1\,\boldsymbol{\mu}
\tag{4}
$$

- Cả hai vector: $(m)$. $\mathbf{s}^2$ cũng được ghi sổ tương tự.

Ở chế độ `eval()`, BN dùng con số trong sổ. Như vậy nó có **hai cách cư xử khác nhau**, và đó là nguồn của rất nhiều lỗi.

```video
{
  "title": "32. Cơ chế hoạt động của Batch Norm - [Improving Deep Neural Networks]",
  "source": "namkuner",
  "youtubeId": "YFwyHcJ8je8",
  "searchQuery": "namkuner 32. Cơ chế hoạt động của Batch Norm - [Improving Deep Neural Networks]",
  "length": "11:40",
  "lang": "vi",
  "note": "Batch norm hoạt động thế nào, bản tiếng Việt theo khóa của Andrew Ng."
}
```

### Layer normalization: mỗi mẫu tự lo

**Layer normalization** (LN) dùng cùng công thức nhưng tính trung bình **theo hàng**: mỗi mẫu tự chuẩn hóa bằng các con số của chính nó.

| | Batch norm | Layer norm |
|---|---|---|
| Lấy trung bình trên | cột, qua các mẫu | hàng, qua các neuron |
| Có phụ thuộc mẫu khác không | có | không |
| Lúc học khác lúc dùng | có | không |
| Mẻ nhỏ | kém ổn định | không sao |
| Hay dùng ở | mạng cho ảnh | Transformer, RNN |

### Dropout: cho nghỉ ngẫu nhiên

Bài trước đã giới thiệu: lúc huấn luyện, mỗi neuron có xác suất $p$ bị cho nghỉ. Không ai được ỷ lại vào một "ngôi sao", nên mạng khó học vẹt:

$$
\tilde{h}_j = \frac{r_j}{1 - p}\, h_j,
\qquad
r_j \sim \operatorname{Bernoulli}(1 - p)
\tag{5}
$$

- $\mathbf{h}, \mathbf{r}, \tilde{\mathbf{h}}$: $(m)$. $r_j$ bằng 0 thì nghỉ, bằng 1 thì đi làm.

Vì sao chia cho $1 - p$? Có 30% người nghỉ thì những người còn lại phải gánh thêm, để tổng công việc trung bình vẫn như cũ. Nhờ vậy lúc dùng thật chỉ cần bỏ dropout đi, không phải chỉnh gì. Nhớ rằng dropout chữa học *vẹt*. Nếu mạng còn học *chưa tới* thì nó làm mọi thứ tệ hơn.

```video
{
  "title": "06. Dropout: Kỹ thuật chính quy hóa mạng nơ-ron - [Improving Deep Neural Networks]",
  "source": "namkuner",
  "youtubeId": "Z8poZtNyF8E",
  "searchQuery": "namkuner 06. Dropout: Kỹ thuật chính quy hóa mạng nơ-ron - [Improving Deep Neural Networks]",
  "length": "9:26",
  "lang": "vi",
  "note": "Dropout giải thích trong 9 phút."
}
```

### Lịch learning rate: đi chậm, chạy nhanh, rồi dừng

Lúc mới bắt đầu, trọng số còn ngẫu nhiên, bước dài rất dễ ngã. Về cuối, bước dài làm ta nhảy qua nhảy lại quanh đáy. Vì vậy lịch phổ biến nhất hiện nay là **warmup** (tăng dần) rồi **cosine decay** (giảm dần theo đường cong cosine):

$$
\eta_t =
\begin{cases}
\eta_{\mathrm{max}}\, \dfrac{t + 1}{T_w} & t < T_w \\[2ex]
\eta_{\mathrm{max}}\, \dfrac{1}{2}\left(1 + \cos\left(\pi\, \dfrac{t - T_w}{T - T_w}\right)\right) & t \ge T_w
\end{cases}
\tag{6}
$$

- $\eta_t$ (đọc "ê-ta"): learning rate ở bước $t$, đếm từ 0. $\eta_{\mathrm{max}}$: mức cao nhất.
- $T_w$: số bước warmup. $T$: tổng số bước. Mỗi cái là một con số.
- Cộng 1 ở tử số để bước đầu tiên không bị learning rate bằng 0, tức là đi một bước vô ích.
- Bài tập ở [bài gradient descent](/lesson/toi-uu-voi-gradient-descent) chia cho $W + 1$ thay vì $T_w$, nên chạm đỉnh muộn hơn một bước. Cả hai kiểu đều gặp ngoài đời, và một bước lệch không ảnh hưởng gì tới kết quả.

### Chọn learning rate bằng một lần chạy thử

Không biết bắt đầu từ số nào thì để máy tự dò. Bắt đầu với $\eta = 10^{-7}$, sau **mỗi mẻ** nhân thêm khoảng 1,1, ghi lại loss, dừng khi loss vọt lên. Vẽ loss theo $\eta$ với trục ngang theo thang log, bạn sẽ thấy ba đoạn: đi ngang vì bước quá ngắn, dốc xuống, rồi bật lên vì bước quá dài. Chọn chỗ đang dốc xuống mạnh, thường nhỏ hơn điểm bật lên từ 3 tới 10 lần.

Cách này tên là **learning rate range test**. Nó chỉ mất vài trăm mẻ, rẻ hơn nhiều so với huấn luyện trọn vẹn cho từng giá trị. Nhớ làm trên bản sao của mô hình, vì đoạn cuối đã phá hỏng trọng số.

### Gradient clipping: dây an toàn

Thỉnh thoảng có một mẻ dữ liệu xấu làm gradient vọt lên. **Gradient clipping** cắt ngắn nó trước khi cập nhật. Gom mọi gradient thành một vector dài $\mathbf{g}$:

$$
\mathbf{g} \leftarrow \mathbf{g} \cdot \min\!\left(1,\ \frac{c}{\lVert \mathbf{g} \rVert_2}\right)
\tag{7}
$$

- $\mathbf{g}$: $(p)$, với $p$ là số tham số. $c$: độ dài tối đa cho phép, thường là 1.

Hướng giữ nguyên, chỉ độ dài bị cắt. Clipping cứu bạn khỏi một mẻ xấu, nhưng không chữa được gradient tiêu biến.

### Mixed precision: tính nhanh bằng số ngắn

GPU tính số 16 bit nhanh hơn số 32 bit nhiều và tốn một nửa bộ nhớ. **Mixed precision** nhân ma trận bằng 16 bit, nhưng giữ bản gốc của trọng số ở 32 bit.

| Kiểu | Số lớn nhất | Số nhỏ nhất còn chính xác | Chữ số đáng tin |
|---|---|---|---|
| `float32` | $3{,}4 \cdot 10^{38}$ | $1{,}2 \cdot 10^{-38}$ | khoảng 7 |
| `float16` | 65.504 | $6{,}1 \cdot 10^{-5}$ | khoảng 3 |
| `bfloat16` | $3{,}4 \cdot 10^{38}$ | $1{,}2 \cdot 10^{-38}$ | khoảng 2 |

Gradient thường rất nhỏ, và `float16` làm tròn số quá nhỏ thành 0. Cách chữa là **loss scaling**: nhân loss với một số lớn như $2^{16}$, tính gradient, rồi chia trả lại. `bfloat16` có tầm số như `float32` nên không cần mẹo này. Phần cứng của bạn hỗ trợ thì cứ chọn nó.

### Chống học vẹt: ngoài dropout còn gì?

Dropout không phải thuốc duy nhất. Bốn món dưới đây xuất hiện trong hầu hết công thức huấn luyện ngày nay.

**Dừng sớm** (early stopping). Sau mỗi epoch, đo loss trên tập validation và cất lại bản trọng số tốt nhất. Quá, chẳng hạn, 10 epoch mà không khá hơn thì dừng và lấy lại bản đã cất. Rẻ, dễ, nên làm đầu tiên.

**Label smoothing.** Đừng ép mô hình tin chắc 100%. Thay nhãn "đây là số 3" bằng "91% là số 3, mỗi số khác 1%":

$$
\tilde{y}_k = (1 - \epsilon)\, y_k + \frac{\epsilon}{K}
\tag{8}
$$

- $\mathbf{y}, \tilde{\mathbf{y}}$: $(K)$, nhãn one-hot trước và sau khi làm mềm. $\epsilon$ thường là $0{,}1$, $K$ là số lớp.

**Mixup.** Chồng hai tấm ảnh lên nhau như hai tờ giấy bóng mờ, nhãn cũng pha theo đúng tỉ lệ đó. Ảnh 70% mèo và 30% chó thì câu trả lời đúng là "70% mèo, 30% chó":

$$
\tilde{\mathbf{x}} = \lambda\, \mathbf{x}_i + (1 - \lambda)\, \mathbf{x}_j,
\qquad
\tilde{\mathbf{y}} = \lambda\, \mathbf{y}_i + (1 - \lambda)\, \mathbf{y}_j,
\qquad
\lambda \sim \mathrm{Beta}(\alpha, \alpha)
\tag{9}
$$

- $\mathbf{x}_i, \mathbf{x}_j$: hai mẫu bất kỳ trong lô, cùng shape. $\lambda$: một số từ 0 tới 1, bốc từ [phân phối Beta](/lesson/phan-phoi-xac-suat). $\alpha$ nhỏ thì phần lớn ảnh gần như giữ nguyên, chỉ pha nhẹ.

**CutMix** là anh em của nó: cắt một ô chữ nhật của ảnh này dán vào ảnh kia, nhãn chia theo diện tích.

**Trung bình trượt của trọng số** (EMA). Về cuối, trọng số vẫn lắc qua lắc lại quanh đáy. Giữ thêm một bản "đi chậm", mỗi bước chỉ nhích 1 tới 2% về phía bản đang học, rồi dùng bản đi chậm đó để dự đoán:

$$
\bar{\boldsymbol{\theta}}_t = \beta\, \bar{\boldsymbol{\theta}}_{t-1} + (1 - \beta)\, \boldsymbol{\theta}_t
\tag{10}
$$

- $\boldsymbol{\theta}_t, \bar{\boldsymbol{\theta}}_t$: $(p)$, trọng số đang học và bản trung bình. $\beta$ từ $0{,}98$ tới $0{,}9999$. Bạn sẽ gặp lại nó ở [bài diffusion](/lesson/diffusion): mô hình sinh ảnh nào cũng dùng.

## Trực quan hóa và video

![Trái: độ lệch chuẩn của activation qua 30 lớp ReLU trên thang log. Khởi tạo quá nhỏ giảm về gần 0, quá lớn tăng vọt, còn khởi tạo He đi ngang. Phải: learning rate tăng tuyến tính trong giai đoạn warmup rồi giảm theo đường cosine về 0.](/images/khoi-tao-va-lich-learning-rate.svg)

Trục dọc bên trái là thang log, nên đường thẳng dốc nghĩa là tăng hoặc giảm theo **cấp số nhân**. Vậy mà độ lệch chuẩn của trọng số ở đường cao nhất chỉ gấp ba lần đường thấp nhất.

**Tự thử:**

1. Lớp ReLU có 1.024 đầu vào. Theo (2), độ lệch chuẩn của trọng số nên là bao nhiêu? Lấy nhầm $1/d$ thay cho $2/d$ thì sau 20 lớp, tín hiệu còn lại bao nhiêu phần?
2. Mở [mô phỏng Backpropagation từng bước](/playground?id=backprop-stepper), chọn **Tanh bão hòa**. Đặt batch norm trước tanh thì $z_1$ thay đổi thế nào, và vì sao gradient quay trở lại?
3. Mở [mô phỏng đường đi của các optimizer](/playground?id=optimizer-arena), chọn **Learning rate quá lớn**. Clipping có ngăn được chuyện bay đi không? Nó có đưa bạn tới đáy không?

````solution title="Đáp án phần Tự thử"
**Câu 1.** $\sqrt{2 / 1024} \approx 0{,}044$. Lấy nhầm $1/d$ thì mỗi lớp làm $\mathbb{E}[h^2]$ còn một nửa. Sau 20 lớp, $\mathbb{E}[h^2]$ còn $2^{-20}$, tức là khoảng một phần triệu. Độ lớn của tín hiệu là căn bậc hai của số đó, còn khoảng một phần nghìn.

**Câu 2.** $z_1$ không còn là 4,3 nữa, mà là "lệch bao nhiêu độ lệch chuẩn so với cả mẻ", thường nằm giữa $-2$ và 2. Đạo hàm của tanh ở $z = 1$ là 0,42 và ở $z = 2$ là 0,07, trong khi ở $z = 4{,}3$ chỉ có 0,0007. Mô phỏng chỉ có một mẫu, nên bạn phải tưởng tượng thêm các mẫu khác trong mẻ.

**Câu 3.** Ngăn được: mỗi bước dài nhất chỉ bằng learning rate nhân $c$, nên không thể bay đi theo cấp số nhân. Nhưng không tới đáy: tới gần đáy thì gradient đã ngắn hơn $c$, clipping không còn tác dụng, và bước đi lại quá dài như cũ. Điểm cứ nhảy qua nhảy lại quanh đáy. Thử với bề mặt của mô phỏng, $\eta = 0{,}21$ và $c = 1$: sau 200 bước, $y$ vẫn nhảy giữa hai bên với độ lớn khoảng 0,1. Muốn tới đáy thì phải giảm learning rate.
````

```video
{
  "title": "Building makemore Part 3: Activations & Gradients, BatchNorm",
  "source": "Andrej Karpathy",
  "youtubeId": "P6sfmUTpUmc",
  "searchQuery": "Andrej Karpathy Building makemore Part 3: Activations & Gradients, BatchNorm",
  "length": "1:55:58",
  "lang": "en",
  "note": "Karpathy mở từng lớp của mạng ra xem tín hiệu, rồi chữa bằng khởi tạo và batch norm. Rất đáng xem."
}
```

```video
{
  "title": "Normalizing Activations in a Network (C2W3L04)",
  "source": "DeepLearningAI",
  "youtubeId": "tNIpEZLv_eg",
  "searchQuery": "DeepLearningAI Normalizing Activations in a Network (C2W3L04)",
  "length": "8:55",
  "lang": "en",
  "note": "Andrew Ng giải thích batch norm trong 9 phút."
}
```

```video
{
  "title": "Lecture 6 | Training Neural Networks I",
  "source": "Stanford University School of Engineering",
  "youtubeId": "wEoyxE0GP2M",
  "searchQuery": "Stanford University School of Engineering Lecture 6 Training Neural Networks I",
  "length": "1:20:20",
  "lang": "en",
  "note": "Bài giảng Stanford về hàm kích hoạt, khởi tạo và batch norm."
}
```

## Code thực hành

### Tín hiệu qua 30 lớp

```python title="Ba cách khởi tạo, đo xuôi và ngược"
import numpy as np


def signal(scale: float, depth: int = 30, d: int = 256) -> list[float]:
    """Độ lớn của activation ở lớp 1, 10, 30 và gradient ở lớp 1."""
    rng = np.random.default_rng(0)
    H = rng.normal(size=(200, d))  # batch 200 mẫu
    weights, masks, sizes = [], [], []
    for _ in range(depth):
        W = rng.normal(0, scale, (d, d))
        Z = H @ W  # shape: (200, d)
        H = np.maximum(0, Z)
        weights.append(W)
        masks.append(Z > 0)
        sizes.append(float(Z.std()))
    delta = rng.normal(size=H.shape)  # gradient giả định ở lớp cuối
    for W, on in zip(reversed(weights), reversed(masks)):
        delta = (delta * on) @ W.T  # lượt ngược của một lớp
    return [sizes[0], sizes[9], sizes[29], float(delta.std())]


print("std trọng số   lớp 1    lớp 10    lớp 30    gradient")
for name, scale in (("0.05", 0.05), ("He", np.sqrt(2 / 256)),
                    ("0.15", 0.15)):
    row = "  ".join(f"{value:8.1e}" for value in signal(scale))
    print(f"{name:12s}{row}")
```

```output
std trọng số   lớp 1    lớp 10    lớp 30    gradient
0.05         8.0e-01   4.9e-03   5.3e-08   4.2e-08
He           1.4e+00   1.5e+00   1.4e+00   1.1e+00
0.15         2.4e+00   2.9e+02   1.1e+07   8.7e+06
```

Chỉ He giữ được cả hai chiều quanh mức 1. Với `0.05`, lớp đầu nhận gradient nhỏ hơn lớp cuối hơn hai mươi triệu lần.

### Batch norm và layer norm từ đầu

```python title="Công thức (3), (4) và khác biệt train / eval"
import numpy as np


class BatchNorm:
    def __init__(self, m: int, momentum: float = 0.1) -> None:
        self.gamma, self.beta = np.ones(m), np.zeros(m)  # được học
        self.mean, self.var = np.zeros(m), np.ones(m)  # trung bình trượt
        self.momentum, self.training = momentum, True

    def __call__(self, Z: np.ndarray) -> np.ndarray:
        """Z: (B, m). Lúc huấn luyện cần ít nhất 2 mẫu."""
        if self.training:
            mean, var = Z.mean(axis=0), Z.var(axis=0)  # shape: (m,)
            k, B = self.momentum, len(Z)
            self.mean = (1 - k) * self.mean + k * mean
            # Trung bình trượt dùng phương sai chia cho B - 1
            self.var = (1 - k) * self.var + k * var * B / (B - 1)
        else:
            mean, var = self.mean, self.var
        return self.gamma * (Z - mean) / np.sqrt(var + 1e-5) + self.beta


def layer_norm(Z: np.ndarray) -> np.ndarray:
    """Thống kê lấy dọc theo trục 1, không cần nhớ gì."""
    mean, var = Z.mean(1, keepdims=True), Z.var(1, keepdims=True)
    return (Z - mean) / np.sqrt(var + 1e-5)


rng = np.random.default_rng(0)
bn = BatchNorm(3)
scale, shift = np.array([1.0, 50.0, 0.01]), np.array([0.0, 200.0, -3.0])
for _ in range(200):  # 200 batch huấn luyện, ba đặc trưng lệch thang
    out = bn(rng.normal(size=(64, 3)) * scale + shift)
print("train, trung bình:", np.abs(out.mean(axis=0)).round(3))
print("train, std:       ", out.std(axis=0).round(3))
print("trung bình trượt: ", bn.mean.round(2).tolist())

x = (np.array([[1.0, -1.0, 0.5]])) * scale + shift  # chỉ một mẫu
bn.training = False
print("eval, một mẫu:    ", bn(x).round(2))
bn.training = True
centered = x - x.mean(axis=0)
print("train, một mẫu:   ", centered / np.sqrt(x.var(axis=0) + 1e-5))
print("layer norm:       ", layer_norm(x).round(2))
```

```output
train, trung bình: [0. 0. 0.]
train, std:        [1.   1.   0.95]
trung bình trượt:  [-0.04, 202.03, -3.0]
eval, một mẫu:     [[ 1.05 -0.99  0.47]]
train, một mẫu:    [[0. 0. 0.]]
layer norm:        [[-0.68  1.41 -0.73]]
```

Cột thứ ba có độ lệch chuẩn 0,95 thay vì 1, vì phương sai gốc của nó nhỏ tới mức $\epsilon$ bắt đầu có ảnh hưởng.

Ở chế độ huấn luyện mà chỉ có một mẫu, trung bình của mẻ chính là mẫu đó. Trừ đi thì ra 0 hết: mọi thông tin biến mất. PyTorch báo lỗi trong trường hợp này. Mẻ 2 hay 4 mẫu thì không báo lỗi, chỉ cho con số rất nhiễu.

### Warmup, cosine và dropout

```python title="Công thức (6) và dropout (5)"
import math

import numpy as np


def learning_rate(t: int, warmup: int, total: int, top: float) -> float:
    """Tăng tuyến tính, rồi giảm theo nửa chu kỳ cosine."""
    if t < warmup:
        return top * (t + 1) / warmup
    progress = (t - warmup) / (total - warmup)  # từ 0 tới 1
    return top * 0.5 * (1 + math.cos(math.pi * progress))


steps = (0, 50, 100, 325, 550, 775, 1000)
print({t: f"{learning_rate(t, 100, 1000, 3e-4):.1e}" for t in steps})

rng = np.random.default_rng(0)
h, p = np.full(100_000, 2.0), 0.3
dropped = h * (rng.random(h.shape) >= p) / (1 - p)
print(f"tắt {np.mean(dropped == 0):.1%}, trung bình {dropped.mean():.2f}")
```

```output
{0: '3.0e-06', 50: '1.5e-04', 100: '3.0e-04', 325: '2.6e-04', 550: '1.5e-04', 775: '4.4e-05', 1000: '0.0e+00'}
tắt 29.9%, trung bình 2.00
```

### Mạng 20 lớp trên dữ liệu thật

```python no-run title="Khởi tạo xấu, He, và He kèm batch norm"
import torch
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from torch import nn

X, y = load_digits(return_X_y=True)
split = train_test_split(X / 16, y, test_size=0.25, random_state=0,
                         stratify=y)
x_train, x_test = (torch.tensor(a, dtype=torch.float32) for a in split[:2])
y_train, y_test = (torch.tensor(a) for a in split[2:])


def deep_mlp(std: float | None, norm: bool, depth: int = 20) -> nn.Module:
    """std=None nghĩa là dùng khởi tạo He."""
    layers, d = [], 64
    for _ in range(depth):
        linear = nn.Linear(d, 64)
        if std is None:
            nn.init.kaiming_normal_(linear.weight, nonlinearity="relu")
        else:
            nn.init.normal_(linear.weight, 0, std)
        nn.init.zeros_(linear.bias)
        layers += [linear, *([nn.BatchNorm1d(64)] if norm else []),
                   nn.ReLU()]  # thứ tự: Linear, BN, ReLU
        d = 64
    return nn.Sequential(*layers, nn.Linear(64, 10))


for name, std, norm in (("std 0.05", 0.05, False), ("He", None, False),
                        ("std 0.05 + BN", 0.05, True),
                        ("He + BN", None, True)):
    torch.manual_seed(0)
    model = deep_mlp(std, norm)
    optimizer = torch.optim.SGD(model.parameters(), lr=0.05)
    model.train()
    for step in range(600):
        batch = torch.randint(0, len(x_train), (64,))
        loss = nn.functional.cross_entropy(model(x_train[batch]),
                                           y_train[batch])
        optimizer.zero_grad()
        loss.backward()
        if step == 0:  # gradient của lớp đầu tiên
            first = model[0].weight.grad.norm().item()
        optimizer.step()
    model.eval()
    with torch.no_grad():
        accuracy = (model(x_test).argmax(1) == y_test).float().mean()
    print(f"{name:14s} |grad| lớp 1: {first:.0e}, "
          f"loss {loss.item():.3f}, test {accuracy:.3f}")
```

```output
std 0.05       |grad| lớp 1: 6e-12, loss 2.301, test 0.102
He             |grad| lớp 1: 2e-01, loss 1.258, test 0.598
std 0.05 + BN  |grad| lớp 1: 6e+01, loss 0.022, test 0.969
He + BN        |grad| lớp 1: 2e+01, loss 0.169, test 0.951

```

- `std 0.05`: loss đứng im ở $\log 10 \approx 2{,}30$. Mạng không học được gì, vì tín hiệu đã tắt trước khi tới lớp cuối.
- **He**: mạng bắt đầu học, nhưng rất thất thường. Mình chạy lại với 8 seed khác nhau, điểm test nhảy từ 0,57 tới 0,95.
- **Có batch norm**: 16 lần chạy (8 seed, hai kiểu khởi tạo) đều nằm trong khoảng 0,92 tới 0,97, kể cả khi khởi tạo tệ.

Số của bạn sẽ khác đôi chút, vì sai số làm tròn được khuếch đại qua 20 lớp. Để ý cột gradient của hai dòng cuối: ở bước 0, gradient của lớp đầu lại rất lớn. Batch norm giữ yên chiều xuôi, còn chiều ngược vẫn có thể lớn dần. Đó là một lý do mạng sâu cần thêm warmup, và cần residual connection của [bài sau](/lesson/mang-tich-chap-cnn).

### Một bước huấn luyện đầy đủ

Gộp mọi thứ lại đúng thứ tự: lượt xuôi ở 16 bit, lượt ngược, cắt gradient, cập nhật, rồi mới chuyển lịch sang bước kế:

```python no-run title="AdamW, clipping, warmup và bfloat16 đúng thứ tự"
import math

import torch
from torch import nn

torch.manual_seed(0)
device = "cuda" if torch.cuda.is_available() else "cpu"
model = nn.Sequential(nn.Linear(20, 128), nn.LayerNorm(128), nn.GELU(),
                      nn.Dropout(0.1), nn.Linear(128, 2)).to(device)

# Không áp weight decay lên bias và tham số của lớp norm
decay = [p for p in model.parameters() if p.ndim >= 2]
no_decay = [p for p in model.parameters() if p.ndim < 2]
optimizer = torch.optim.AdamW(
    [{"params": decay, "weight_decay": 0.05},
     {"params": no_decay, "weight_decay": 0.0}], lr=3e-3)
print("có decay:", len(decay), "| không decay:", len(no_decay))

total, warmup = 400, 40


def factor(t: int) -> float:
    """Công thức (6) chia cho eta_max."""
    if t < warmup:
        return (t + 1) / warmup
    return 0.5 * (1 + math.cos(math.pi * (t - warmup) / (total - warmup)))


scheduler = torch.optim.lr_scheduler.LambdaLR(optimizer, factor)
x = torch.randn(2000, 20, device=device)
y = (x[:, 0] * x[:, 1] > 0).long()  # nhãn dạng XOR
for step in range(total):
    batch = torch.randint(0, len(x), (128,), device=device)
    with torch.autocast(device, dtype=torch.bfloat16):  # chỉ lượt xuôi
        logits = model(x[batch])
        loss = nn.functional.cross_entropy(logits, y[batch])
    optimizer.zero_grad()
    loss.backward()  # nằm ngoài autocast
    norm = nn.utils.clip_grad_norm_(model.parameters(), 1.0)  # (7)
    optimizer.step()
    if step in (0, 40, 399):
        lr = scheduler.get_last_lr()[0]  # learning rate của bước này
        print(f"bước {step:3d}: loss {loss.item():.3f}, "
              f"|g| {norm.item():.2f}, lr {lr:.1e}")
    scheduler.step()  # chuyển sang bước kế, gọi mỗi bước một lần
print("logit:", logits.dtype, "| trọng số:", model[0].weight.dtype)
```

```output
có decay: 2 | không decay: 4
bước   0: loss 0.741, |g| 0.66, lr 7.5e-05
bước  40: loss 0.639, |g| 0.43, lr 3.0e-03
bước 399: loss 0.097, |g| 0.43, lr 5.7e-08
logit: torch.bfloat16 | trọng số: torch.float32

```

`clip_grad_norm_` trả về độ dài **trước khi** cắt. Hãy ghi lại con số này: nó vọt lên trước khi loss thành `nan`, nên là tín hiệu báo sớm tốt nhất. (Chữ số cuối trên máy bạn có thể khác, vì máy có số nhân CPU khác thì cộng theo thứ tự khác.) Dùng `float16` thì thêm `torch.amp.GradScaler`, và gọi `scaler.unscale_(optimizer)` trước khi cắt.

### Món chống học vẹt nào đáng thêm vào?

Đọc bài báo thì món nào cũng "tăng điểm". Hãy tự đo. Khối này học 150 chữ số viết tay rồi thi trên gần 1.500 chữ số khác. Mỗi món chạy 20 lần, mỗi lần một bộ 150 mẫu mới, và luôn so với cách "không gì cả" trên **cùng bộ mẫu đó**:

```python no-run title="Đo từng món, so theo cặp trên 20 đề khác nhau"
import copy

import numpy as np
import torch
import torch.nn.functional as F
from sklearn.datasets import load_digits
from torch import nn

anh, so = load_digits(return_X_y=True)
anh = torch.tensor(anh / 16, dtype=torch.float32)  # (1797, 64)
so = torch.tensor(so)


def tron(x: torch.Tensor, nhan: torch.Tensor, rng, alpha: float = 0.4):
    """Mixup: mỗi mẫu trộn với một mẫu bốc ngẫu nhiên trong lô."""
    lam = rng.beta(alpha, alpha)
    ban = torch.tensor(rng.permutation(len(x)))  # bạn ghép cặp
    return (lam * x + (1 - lam) * x[ban],
            lam * nhan + (1 - lam) * nhan[ban])


def chay(cach: str, seed: int) -> float:
    torch.manual_seed(seed)
    rng = np.random.default_rng(seed)
    xao = torch.tensor(rng.permutation(len(so)))  # mỗi seed một đề mới
    hoc, thi = xao[:300 if cach == "gấp đôi dữ liệu" else 150], xao[300:]
    drop = 0.5 if cach == "dropout" else 0.0
    net = nn.Sequential(nn.Linear(64, 128), nn.ReLU(), nn.Dropout(drop),
                        nn.Linear(128, 128), nn.ReLU(), nn.Dropout(drop),
                        nn.Linear(128, 10))
    opt = torch.optim.AdamW(net.parameters(), lr=2e-3)
    tb = copy.deepcopy(net)  # bản trung bình trượt của trọng số
    for buoc in range(300):
        lo = hoc[torch.tensor(rng.integers(0, len(hoc), 50))]
        x, nhan = anh[lo], F.one_hot(so[lo], 10).float()
        if cach == "label smoothing":
            nhan = 0.9 * nhan + 0.1 / 10
        if cach == "mixup":
            x, nhan = tron(x, nhan, rng)
        loss = F.cross_entropy(net(x), nhan)  # nhận nhãn mềm (B, 10)
        opt.zero_grad()
        loss.backward()
        opt.step()
        with torch.no_grad():
            for a, b in zip(tb.parameters(), net.parameters()):
                a.lerp_(b, 0.02)  # a = 0,98 a + 0,02 b
    chon = tb if cach == "trung bình trọng số" else net
    chon.eval()
    with torch.no_grad():
        return (chon(anh[thi]).argmax(1) == so[thi]).float().mean().item()


moc = np.array([chay("không gì cả", s) for s in range(20)])
print(f"{'không gì cả':<20} {moc.mean():.1%}")
for cach in ("dropout", "label smoothing", "mixup",
             "trung bình trọng số", "gấp đôi dữ liệu"):
    hon = np.array([chay(cach, s) for s in range(20)]) - moc
    sai_so = hon.std(ddof=1) / np.sqrt(len(hon))
    print(f"{cach:<20} {100 * hon.mean():+.1f} điểm (± {200 * sai_so:.1f})")
```

```output
không gì cả          90.8%
dropout              +0.3 điểm (± 0.4)
label smoothing      +1.2 điểm (± 0.3)
mixup                +0.1 điểm (± 0.3)
trung bình trọng số  -0.0 điểm (± 0.1)
gấp đôi dữ liệu      +2.9 điểm (± 0.5)
```

Trong bài này chỉ label smoothing giúp rõ ràng. Dropout có thể có ích, còn mixup và trung bình trọng số thì không thấy gì: khoảng sai số ôm lấy số 0. Điều đó không có nghĩa là chúng vô dụng. Mixup sinh ra cho ảnh lớn và mạng to học rất lâu, trung bình trọng số có ích nhất khi learning rate còn cao tới cuối. Bài học là đừng bê nguyên cả công thức của người khác về: thêm từng món một, đo, rồi mới giữ.

Và hãy nhìn dòng cuối. Thêm 150 mẫu thật thắng mọi mẹo cộng lại. Trước khi dành một tuần cho mẹo, hãy hỏi xem một tuần đó gán được bao nhiêu nhãn.

Lần đầu mình thử trên *một* bộ 150 mẫu duy nhất, chỉ đổi seed khởi tạo. Khi ấy label smoothing hơn 1,2 điểm trên bộ này nhưng lại kém 0,2 điểm trên bộ khác, và mười seed cho kết quả sát nhau nên trông rất đáng tin. Chỉ đổi seed mà giữ nguyên dữ liệu thì bạn đang đo độ may rủi của khởi tạo, không phải độ may rủi của dữ liệu.

## Bẫy thường gặp trong production

### Loss không giảm thì dò theo thứ tự nào?

Đừng đổi năm thứ cùng lúc. Đi từng bước, mỗi bước loại trừ một nhóm nguyên nhân:

1. **Loss ở bước 0.** Có gần $\log K$ không, với $K$ là số lớp? Không thì xem lại lớp cuối, khởi tạo và chuẩn hóa đầu vào.
2. **Học thuộc một mẻ**, như ở [bài PyTorch](/lesson/pytorch-va-training-loop). Không được thì code có lỗi, chưa phải lúc chỉnh thiết lập.
3. **Độ dài gradient của từng lớp.** Lớp đầu nhỏ hơn lớp cuối hàng nghìn lần là gradient tiêu biến. Có `None` là lớp bị bỏ quên.
4. **Learning rate.** Thử từ $10^{-5}$ tới $10^{-1}$, mỗi lần gấp 10, mỗi mức vài trăm bước. Chọn mức lớn nhất mà loss vẫn giảm đều, rồi lùi lại vài lần.
5. **Nhìn tận mắt dữ liệu** ngay trước khi vào mô hình. In vài mẫu cùng nhãn ra xem.

| Dấu hiệu | Nghi ngờ đầu tiên |
|---|---|
| Loss đứng ở $\log K$ từ đầu | gradient tiêu biến, nhãn bị xáo lệch, learning rate quá nhỏ |
| Loss giảm rồi vọt lên `nan` | learning rate quá lớn, thiếu clipping, tràn số `float16` |
| Train giảm, validation tăng | học vẹt: thêm dữ liệu, dropout, dừng sớm |
| Train tốt, `eval()` trên chính tập train lại tệ | sổ ghi trung bình của batch norm chưa đúng |

### Batch norm với mẻ nhỏ

```python no-run title="Sai số giữa train và eval theo batch size"
import torch
from torch import nn

torch.manual_seed(0)
data = torch.randn(4096, 32) * 3 + 5  # thống kê thật: 5 và 3
truth = (data - 5) / 3
for size in (2, 8, 64, 512):
    bn = nn.BatchNorm1d(32)
    errors = [(bn(part) - truth[i * size : (i + 1) * size]).abs().mean()
              for i, part in enumerate(data.split(size))]
    print(f"batch {size:3d}: lệch trung bình "
          f"{torch.stack(errors).mean().item():.3f}")
```

```output
batch   2: lệch trung bình 0.754
batch   8: lệch trung bình 0.348
batch  64: lệch trung bình 0.121
batch 512: lệch trung bình 0.042
```

Mẻ 2 mẫu cho sai số bằng ba phần tư độ lệch chuẩn của chính dữ liệu. Khi bộ nhớ chỉ đủ vài ảnh mỗi mẻ, hãy dùng `GroupNorm` hoặc `LayerNorm`. Gradient accumulation **không** giúp được, vì BN vẫn chỉ thấy từng phần nhỏ.

### float16 lặng lẽ làm tròn gradient về 0

```python title="Underflow, overflow và loss scaling"
import numpy as np

gradient = np.float16(1e-4) * np.float16(1e-4)  # tích hai số nhỏ
print("1e-4 * 1e-4 ở float16:", gradient)
scale = np.float32(2**16)  # nhân loss lên trước khi lượt ngược bắt đầu
scaled = np.float16(np.float32(1e-4) * scale) * np.float16(1e-4)
print(f"có loss scaling:      {np.float32(scaled) / scale:.2e}")

with np.errstate(over="ignore"):
    print("300 * 300 ở float16:  ", np.float16(300) * np.float16(300))
print("1000 + 0.2 ở float16: ", float(np.float16(1000) + np.float16(0.2)))
```

```output
1e-4 * 1e-4 ở float16: 0.0
có loss scaling:      1.00e-08
300 * 300 ở float16:   inf
1000 + 0.2 ở float16:  1000.0
```

Dòng cuối cho thấy vì sao trọng số gốc phải ở `float32`: cộng một số nhỏ vào số lớn thì mất luôn. Loss scaling cũng sinh ra một lỗi thứ tự hay gặp: cắt gradient **trước khi** chia trả lại thì ngưỡng 1 bị đem so với gradient lớn gấp 65.536 lần, và bước nào cũng bị cắt gần như về 0.

### Gọi lịch learning rate sai nhịp

Lịch có 10.000 bước nhưng `scheduler.step()` lại được gọi mỗi epoch một lần. Sau 30 epoch, lịch mới ở bước 30, learning rate vẫn gần 0. Chiều ngược lại cũng có: lịch tính theo epoch mà gọi theo bước, nên learning rate về 0 ngay trong epoch đầu. Hãy ghi learning rate vào log cùng với loss, nhìn đồ thị là thấy ngay.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "train-tot-eval-te",
    "prompt": "Mô hình có batch norm, batch size 4. Loss lúc huấn luyện là 0,1. Chạy `model.eval()` trên **chính tập train** thì loss là 1,9. Nguyên nhân khả dĩ nhất?",
    "options": [
      { "text": "Mô hình học vẹt: thuộc lòng tập train nên đổi chế độ là sai ngay", "explanation": "Học vẹt chỉ lộ ra ở dữ liệu mới. Ở đây là chính tập train, nên phải tìm khác biệt giữa hai chế độ của mô hình." },
      { "text": "Con số trong sổ của batch norm không khớp với con số mạng thấy lúc huấn luyện", "explanation": "Đúng. Lúc học, mỗi lớp chuẩn hóa bằng thống kê rất nhiễu của 4 mẫu. Lúc đánh giá, nó dùng trung bình trượt. Hãy tăng batch size hoặc đổi sang group norm, layer norm.", "correct": true },
      { "text": "Quên `torch.no_grad()`, nên lúc đánh giá trọng số vẫn tiếp tục bị cập nhật", "explanation": "Trọng số chỉ đổi khi gọi `optimizer.step()`. `no_grad()` chỉ ảnh hưởng tới bộ nhớ và tốc độ, không đổi kết quả." },
      { "text": "Learning rate quá nhỏ nên mô hình chưa học xong khi đem đi đánh giá", "explanation": "Learning rate không tham gia vào lúc đánh giá, và loss huấn luyện đã thấp." }
    ]
  },
  {
    "id": "loss-ket-lnk",
    "prompt": "Mạng 25 lớp ReLU, không có normalization, phân loại 5 lớp. Loss đứng ở 1,609 suốt 2.000 bước. Độ dài gradient của lớp cuối là $10^{-1}$, của lớp đầu là $10^{-9}$. Làm gì trước?",
    "options": [
      { "text": "Tăng dropout", "explanation": "Mạng chưa học được gì trên tập train, nên thêm dropout chỉ làm tệ thêm." },
      { "text": "Thêm gradient clipping với ngưỡng 1", "explanation": "Clipping chỉ cắt gradient quá lớn. Gradient $10^{-9}$ đi qua nguyên vẹn." },
      { "text": "Dùng khởi tạo He và thêm normalization", "explanation": "Đúng. $1{,}609 \\approx \\log 5$ là mức của mô hình chưa biết gì, và chênh lệch trăm triệu lần giữa hai đầu là gradient tiêu biến.", "correct": true }
    ]
  },
  {
    "id": "clip-moi-buoc",
    "prompt": "Bạn cắt gradient ở ngưỡng 1. Log cho thấy độ dài trước khi cắt là khoảng 40 ở **mọi** bước, từ đầu tới cuối. Nhận xét nào đúng?",
    "options": [
      { "text": "Bước nào cũng bị cắt, nên ngưỡng đang quyết định độ dài bước thay cho gradient", "explanation": "Đúng. Clipping nên là dây an toàn cho vài mẻ hiếm hoi. Bị cắt liên tục nghĩa là ngưỡng quá thấp, hoặc bạn đang cắt trước khi `unscale_`.", "correct": true },
      { "text": "Tốt, clipping đang làm đúng việc của nó là bảo vệ mô hình ở mọi bước", "explanation": "Nếu bước nào cũng cần bảo vệ thì đó không còn là ngoại lệ nữa." },
      { "text": "Gradient đang tiêu biến ở các lớp đầu, nên phải cắt thì mới học được", "explanation": "Độ dài 40 là lớn. Hơn nữa con số tổng không cho biết gì về từng lớp." }
    ]
  },
  {
    "id": "dropout-underfit",
    "prompt": "Mô hình đúng 71% trên train, 70% trên validation, mục tiêu là 90%. Đồng nghiệp đề nghị tăng dropout từ 0,1 lên 0,5. Bạn trả lời sao?",
    "options": [
      { "text": "Đồng ý, vì dropout luôn kéo điểm validation lên, dù điểm train có giảm", "explanation": "Dropout chỉ giúp khi train và validation cách xa nhau. Ở đây chỉ cách 1 điểm." },
      { "text": "Không, mô hình đang học chưa tới, nên phải giảm dropout chứ không tăng", "explanation": "Đúng. Trước hết phải học được tập train, rồi mới lo chuyện học vẹt. Ngoài giảm dropout, hãy thử tăng kích thước mạng hoặc huấn luyện lâu hơn.", "correct": true },
      { "text": "Đồng ý, nhưng phải tắt batch norm trước vì hai lớp này kỵ nhau", "explanation": "Vấn đề không nằm ở chỗ hai lớp này ở cạnh nhau. Thêm dropout vẫn làm điểm train giảm." }
    ]
  }
]
```

### Bài tập

Transformer ở Module 4 đặt layer norm ở mọi khối. Hãy viết lượt xuôi và lượt ngược cho nó:

$$
\begin{gathered}
\hat{Z}_{ij} = \frac{Z_{ij} - \mu_i}{s_i},
\qquad
s_i = \sqrt{\tfrac{1}{m}\textstyle\sum_{j}(Z_{ij} - \mu_i)^2 + \epsilon} \\
\mathbf{Y} = \boldsymbol{\gamma}^\top \odot \hat{\mathbf{Z}} + \boldsymbol{\beta}^\top
\end{gathered}
$$

- $\mathbf{Z}, \hat{\mathbf{Z}}, \mathbf{Y}$: $(B \times m)$. $\boldsymbol{\gamma}, \boldsymbol{\beta}$: $(m)$. $\mu_i, s_i$: mỗi hàng một con số.

Cho trước $\boldsymbol{\Delta}_Y = \partial\mathcal{L}/\partial\mathbf{Y}$, tìm gradient theo $\boldsymbol{\gamma}$, $\boldsymbol{\beta}$, $\mathbf{Z}$ và kiểm tra bằng sai phân. Chú ý: mỗi $Z_{ij}$ ảnh hưởng tới **cả hàng** $i$ của đầu ra, qua $\mu_i$ và $s_i$.

````solution title="Lời giải"
Hai gradient đầu là trường hợp cộng dọc theo batch: $\partial\mathcal{L}/\partial\boldsymbol{\beta}$ là tổng các hàng của $\boldsymbol{\Delta}_Y$, còn $\partial\mathcal{L}/\partial\boldsymbol{\gamma}$ là tổng các hàng của $\boldsymbol{\Delta}_Y \odot \hat{\mathbf{Z}}$.

Với $\mathbf{Z}$, xét một hàng và đặt $\mathbf{a} = \boldsymbol{\gamma} \odot \boldsymbol{\delta}$ là gradient theo $\hat{\mathbf{z}}$, với $\boldsymbol{\delta}$ là hàng tương ứng của $\boldsymbol{\Delta}_Y$. Cộng ba đường (trực tiếp, qua $\mu$, qua $s$):

$$
\frac{\partial \mathcal{L}}{\partial z_j}
= \frac{1}{s}\left( a_j - \frac{1}{m}\sum_{k} a_k
- \hat{z}_j \cdot \frac{1}{m}\sum_{k} a_k \hat{z}_k \right)
$$

- $\mathbf{a}, \hat{\mathbf{z}}, \boldsymbol{\delta}$: $(m)$. $s$: vô hướng.

Số hạng thứ hai trừ đi phần làm cả hàng cùng tăng. Số hạng thứ ba trừ đi phần chỉ phóng to cả hàng. Cả hai thay đổi đó đều bị chuẩn hóa xóa mất, nên không thể ảnh hưởng tới loss.

```python title="Layer norm: xuôi, ngược và gradient check"
import numpy as np


def forward(Z: np.ndarray, gamma: np.ndarray, beta: np.ndarray,
            eps: float = 1e-5) -> tuple[np.ndarray, tuple]:
    """Z: (B, m); gamma, beta: (m,)."""
    s = np.sqrt(Z.var(axis=1, keepdims=True) + eps)  # shape: (B, 1)
    Z_hat = (Z - Z.mean(axis=1, keepdims=True)) / s
    return gamma * Z_hat + beta, (Z_hat, s, gamma)


def backward(delta: np.ndarray, cache: tuple) -> tuple[np.ndarray, ...]:
    """delta: (B, m). Trả về gradient theo Z, gamma, beta."""
    Z_hat, s, gamma = cache
    a = delta * gamma  # gradient theo Z_hat, shape: (B, m)
    through_mean = a.mean(axis=1, keepdims=True)
    through_std = Z_hat * (a * Z_hat).mean(axis=1, keepdims=True)
    return ((a - through_mean - through_std) / s,
            (delta * Z_hat).sum(axis=0), delta.sum(axis=0))


rng = np.random.default_rng(0)
Z, gamma, beta = rng.normal(size=(4, 6)), rng.normal(size=6), np.ones(6)
C = rng.normal(size=(4, 6))  # loss = tổng của C * Y, nên delta = C
grads = backward(C, forward(Z, gamma, beta)[1])

h, inputs = 1e-5, [Z, gamma, beta]
for name, value, grad in zip(("Z", "gamma", "beta"), inputs, grads):
    numeric = np.zeros_like(value)
    for at in np.ndindex(value.shape):
        original = value[at]
        value[at] = original + h
        up = np.sum(C * forward(*inputs)[0])
        value[at] = original - h
        down = np.sum(C * forward(*inputs)[0])
        value[at] = original
        numeric[at] = (up - down) / (2 * h)
    print(f"{name:5s} khớp sai phân: {np.allclose(numeric, grad)}")
print("tổng gradient mỗi hàng bằng 0:", np.allclose(grads[0].sum(1), 0))
```

```output
Z     khớp sai phân: True
gamma khớp sai phân: True
beta  khớp sai phân: True
tổng gradient mỗi hàng bằng 0: True
```

Dòng cuối kiểm chứng nhận xét ở trên: cộng một hằng số vào cả hàng không đổi đầu ra, nên gradient theo hướng đó bằng 0. Khi tự suy ra một gradient, tìm những tính chất như vậy là cách kiểm tra thứ hai, độc lập với sai phân.
````

Luyện thêm có máy chấm: [batch norm](/practice/batchnorm), [layer norm](/practice/layernorm), [dropout](/practice/dropout), [Adam một bước](/practice/adam-mot-buoc).

Tới giờ ảnh vẫn bị trải thành một hàng số dài, và mạng không biết hai điểm ảnh nào nằm cạnh nhau. Bài [mạng tích chập cho ảnh](/lesson/mang-tich-chap-cnn) sửa điều đó.
