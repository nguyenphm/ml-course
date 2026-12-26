## Trực giác

Lấy một tấm ảnh, rắc lên đó một nhúm cát. Rắc thêm, rắc thêm nữa, tới lần thứ một nghìn thì trước mặt bạn chỉ còn cát. Việc này ai cũng làm được, không cần thông minh.

Đi ngược lại thì sao? Nhìn một đống cát mà phủi ra tấm ảnh nghe vô lý. Nhưng thử nghĩ tới **một nhúm cuối cùng** thôi: tấm ảnh hơi lấm tấm, chỗ nào là cát, chỗ nào là ảnh, nhìn kỹ là đoán được. Phủi xong nhúm đó, ta lại đứng trước một bài toán y hệt, dễ như vậy.

**Diffusion** đi đúng con đường này. Nó dạy một mạng nhìn ảnh lấm cát và chỉ ra phần cát. Lúc vẽ, ta bắt đầu bằng một khung toàn nhiễu, rồi phủi từng chút, phủi vài chục lần. Vì khởi đầu là nhiễu ngẫu nhiên nên mỗi lần ra một bức khác, và phần lớn là bức chưa từng có. Stable Diffusion, công cụ làm video, cả mô hình tạo giọng nói đều dùng ý này.

So với [VAE và GAN ở bài trước](/lesson/autoencoder-vae-gan): không có hai mạng đánh nhau nên huấn luyện rất êm, ảnh nét, kiểu nào cũng có. Cái giá phải trả là lúc vẽ phải chạy mạng nhiều lần.

```video
{
  "title": "AI Talk Việt | Ep38 - Giải mã Diffusion Models – Trái tim của AI tạo ảnh hiện đại",
  "source": "AI Talk Việt",
  "youtubeId": "j82l__yMRBY",
  "searchQuery": "AI Talk Việt AI Talk Việt Ep38 - Giải mã Diffusion Models Trái tim của AI tạo ảnh hiện đại",
  "length": "10:20",
  "lang": "vi",
  "note": "Mười phút tiếng Việt về ý tưởng rắc nhiễu và khử nhiễu."
}
```

## Nền tảng toán học

### Chiều đi: rắc nhiễu

Đưa mỗi điểm ảnh về khoảng từ −1 tới 1. Mỗi bước, thu nhỏ ảnh một chút rồi cộng một chút nhiễu, bước $t$ rắc lượng $\beta_t$. May mắn là không cần rắc từng bước. Cộng nhiều nhiễu chuẩn độc lập lại thì vẫn ra nhiễu chuẩn, nên nhảy thẳng tới bước $t$ được:

$$
\mathbf{x}_t = \sqrt{\bar{\alpha}_t}\; \mathbf{x}_0 + \sqrt{1 - \bar{\alpha}_t}\; \boldsymbol{\epsilon},
\qquad
\bar{\alpha}_t = \prod_{s=1}^{t} (1 - \beta_s),
\qquad
\boldsymbol{\epsilon} \sim \mathcal{N}(\mathbf{0}, \mathbf{I})
\tag{1}
$$

- $\mathbf{x}_0$: ảnh gốc, $\mathbf{x}_t$: ảnh sau $t$ bước, $\boldsymbol{\epsilon}$: nhiễu. Cả ba cùng shape, ví dụ $(1 \times 28 \times 28)$.
- $\bar{\alpha}_t$: một số đi từ gần 1 về gần 0, là phần của ảnh gốc còn sót lại. $\beta_t$: lượng nhiễu của riêng bước $t$, ví dụ từ 0,0001 tăng dần tới 0,02.

Bình phương hai hệ số cộng lại bằng 1. Nhờ vậy, nếu các điểm ảnh ban đầu có độ lớn cỡ 1 thì ở bước nào chúng cũng có độ lớn cỡ 1, mạng không phải đối phó với những con số lúc to lúc nhỏ.

### Huấn luyện: chỉ là hồi quy

Bốc một ảnh, bốc một bước $t$, bốc một nắm nhiễu, trộn theo (1), rồi bắt mạng **đoán lại nắm nhiễu**:

$$
\mathcal{L} = \mathbb{E}_{\mathbf{x}_0,\, t,\, \boldsymbol{\epsilon}} \;
\bigl\lVert \boldsymbol{\epsilon} - \boldsymbol{\epsilon}_{\boldsymbol{\theta}}(\mathbf{x}_t, t) \bigr\rVert^2
\tag{2}
$$

- $\boldsymbol{\epsilon}_{\boldsymbol{\theta}}$: mạng khử nhiễu, thường là [U-Net](/lesson/phat-hien-vat-the-va-phan-vung) hoặc Transformer. Đầu vào là $\mathbf{x}_t$ và số bước $t$, đầu ra cùng shape với $\mathbf{x}_t$.

Hết. Không có hai mạng đấu nhau, không có KL để cân. Mỗi lượt học chỉ cần **một** bước $t$, không phải đi hết một nghìn bước. Mạng phải biết $t$, vì phủi một lớp bụi mỏng và moi ảnh ra từ đống cát là hai việc rất khác nhau.

### Chiều về: phủi từng chút

Biết nhiễu thì suy ra được ảnh gốc mà mạng đang hình dung, chỉ cần đảo (1):

$$
\hat{\mathbf{x}}_0 = \frac{ \mathbf{x}_t - \sqrt{1 - \bar{\alpha}_t}\; \boldsymbol{\epsilon}_{\boldsymbol{\theta}}(\mathbf{x}_t, t) }{ \sqrt{\bar{\alpha}_t} },
\qquad
\mathbf{x}_s = \sqrt{\bar{\alpha}_s}\; \hat{\mathbf{x}}_0 + \sqrt{1 - \bar{\alpha}_s}\; \boldsymbol{\epsilon}_{\boldsymbol{\theta}}(\mathbf{x}_t, t)
\tag{3}
$$

- $\hat{\mathbf{x}}_0$: ảnh đoán, cùng shape với $\mathbf{x}_t$. $s < t$: bước kế tiếp muốn tới.

Vế trái đoán ảnh gốc, vế phải rắc nhiễu lại tới mức $s$, nhẹ hơn mức $t$. Vì sao không lấy luôn $\hat{\mathbf{x}}_0$ ở bước đầu cho xong? Vì khi trước mặt toàn cát, cả triệu tấm ảnh đều có thể nằm dưới đó, và câu trả lời ít sai nhất là **trung bình** của chúng: một vệt mờ. Đi từng chút thì mỗi bước loại bớt vài khả năng, ảnh rõ dần.

Công thức (3) có tên là **DDIM**. Nó không gieo thêm nhiễu và cho phép nhảy cóc, từ 1.000 bước xuống còn 20 tới 50 bước. Bản gốc **DDPM** đi đủ các bước và mỗi bước cộng lại một chút nhiễu mới:

$$
\mathbf{x}_{t-1} = \frac{1}{\sqrt{1 - \beta_t}} \left( \mathbf{x}_t - \frac{\beta_t}{\sqrt{1 - \bar{\alpha}_t}}\, \boldsymbol{\epsilon}_{\boldsymbol{\theta}}(\mathbf{x}_t, t) \right) + \sqrt{\beta_t}\; \mathbf{z}
\tag{4}
$$

- $\mathbf{z} \sim \mathcal{N}(\mathbf{0}, \mathbf{I})$: nhiễu mới, cùng shape với $\mathbf{x}_t$. Ở bước cuối cùng thì $\mathbf{z} = \mathbf{0}$.

### Đường thẳng thì cần ít bước hơn: flow matching

Đường đi của (3) là một đường cong. Đi đường cong bằng vài bước dài thì dễ văng ra ngoài. **Flow matching** nối thẳng ảnh với nhiễu, rồi dạy mạng đoán **hướng đi**:

$$
\mathbf{x}_t = (1 - t)\, \mathbf{x}_0 + t\, \boldsymbol{\epsilon},
\qquad
\mathcal{L} = \mathbb{E}\, \bigl\lVert \mathbf{v}_{\boldsymbol{\theta}}(\mathbf{x}_t, t) - (\boldsymbol{\epsilon} - \mathbf{x}_0) \bigr\rVert^2
\tag{5}
$$

- $t$: bây giờ là số thực từ 0 (ảnh) tới 1 (nhiễu). $\mathbf{v}_{\boldsymbol{\theta}}$: vận tốc mạng đoán, cùng shape với ảnh.

Vẽ thì đi ngược hướng đó từng khúc: $\mathbf{x} \leftarrow \mathbf{x} - \Delta t \cdot \mathbf{v}_{\boldsymbol{\theta}}(\mathbf{x}, t)$. [Stable Diffusion 3](https://arxiv.org/abs/2403.03206) dùng kiểu đường thẳng này.

### Bảo nó vẽ cái gì: guidance

Muốn vẽ theo yêu cầu thì đưa thêm yêu cầu $c$ vào mạng: nhãn lớp, hoặc câu mô tả đã thành vector. Lúc huấn luyện, thỉnh thoảng giấu $c$ đi để mạng học cả hai kiểu, có yêu cầu và không yêu cầu. Lúc vẽ thì gọi cả hai rồi **đi quá đà** về phía có yêu cầu:

$$
\tilde{\boldsymbol{\epsilon}} = \boldsymbol{\epsilon}_{\boldsymbol{\theta}}(\mathbf{x}_t, t) + w \bigl( \boldsymbol{\epsilon}_{\boldsymbol{\theta}}(\mathbf{x}_t, t, c) - \boldsymbol{\epsilon}_{\boldsymbol{\theta}}(\mathbf{x}_t, t) \bigr)
\tag{6}
$$

- $w$: độ nghe lời. $w = 0$ là vẽ tự do, $w = 1$ là làm đúng như đã học, $w$ lớn hơn 1 thì bám yêu cầu chặt hơn nhưng kém đa dạng.

Cách này tên là **classifier-free guidance**. Nó tốn gấp đôi: mỗi bước phải chạy mạng hai lần.

### Vẽ trong không gian nén

Ảnh màu $512 \times 512$ có 786.432 con số. Chạy mạng lớn 50 lần trên chừng đó thì quá đắt. **Latent diffusion** nén ảnh trước bằng một VAE, ví dụ xuống còn $64 \times 64 \times 4$, tức 16.384 con số, ít hơn 48 lần. Toàn bộ việc rắc và phủi diễn ra trong không gian nén, chỉ tới cuối mới giải nén thành ảnh. Stable Diffusion là một bộ ba như vậy: VAE để nén và giải nén, một [bộ đọc chữ](/lesson/vit-clip-da-phuong-thuc) để đổi câu mô tả thành vector, và mạng khử nhiễu ở giữa.

### Chỉ tận tay: ControlNet và vài cách điều khiển khác

Câu chữ rất khó nói cho chính xác "người này giơ tay trái ngang vai, đứng lệch về bên phải". Muốn giữ đúng bố cục thì đưa hẳn một tấm hình chỉ dẫn: nét viền, khung xương người, hoặc bản đồ xa gần.

[ControlNet](https://arxiv.org/abs/2302.05543) làm việc đó mà không đụng vào mô hình gốc. Mạng gốc bị khóa lại. Nửa đầu của nó được chép ra một bản sao, bản sao học đọc tấm hình chỉ dẫn, rồi kết quả được cộng vào mạng gốc. Chỗ cộng đi qua những lớp tích chập có trọng số ban đầu bằng 0, nên lúc mới huấn luyện bản sao chưa làm thay đổi gì, và những gì mô hình gốc đã biết không bị phá.

Ba cách khác hay gặp trong các phần mềm vẽ ảnh:

- **Image-to-image:** không bắt đầu từ nhiễu thuần mà từ một ảnh có sẵn đã rắc nhiễu một phần. Rắc ít thì ảnh mới giống ảnh cũ, rắc nhiều thì mô hình tự do hơn.
- **Inpainting:** chỉ vẽ lại vùng được bôi, phần còn lại giữ nguyên. Bài tập cuối bài làm đúng việc này.
- **LoRA cho ảnh:** dạy thêm một nhân vật hay một phong cách từ vài chục tấm ảnh, bằng cách học hai ma trận gầy như ở [bài fine-tuning](/lesson/llm-va-fine-tuning). File kết quả thường chỉ vài chục tới vài trăm MB, ghép vào mô hình gốc lúc vẽ.

```video
{
  "title": "ControlNet là gì? Các ControlNet trong stable diffusion",
  "source": "7AINOW",
  "youtubeId": "op6kAeers-4",
  "searchQuery": "7AINOW ControlNet là gì Các ControlNet trong stable diffusion",
  "length": "10:57",
  "lang": "vi",
  "note": "ControlNet là gì và mỗi loại hình chỉ dẫn hợp với việc nào, có ảnh minh họa."
}
```

## Trực quan hóa và video

![Ba hình. Trên: một ảnh đi từ nhiễu thuần ở t = 1 tới số 2 rõ nét ở t = 0, hàng dưới là ảnh cuối mà mạng đoán ở từng lúc, ban đầu là một vệt mờ hình số 2 rồi nét dần. Dưới bên trái: đường đi của 26 điểm từ nhiễu tới hình trái tim, cách đoán nhiễu đi theo đường cong, cách đoán hướng đi gần thẳng. Dưới bên phải: yêu cầu vẽ các số 0 tới 5 với độ nghe lời 0, 1, 3 và 8, ở mức 0 ảnh không theo yêu cầu, ở mức 1 đúng phần lớn nhưng có chữ xấu, từ mức 3 thì đúng hết và nét đậm dần.](images/diffusion.svg)

**Tự thử:** với $\bar{\alpha}_t = 0{,}25$, một điểm ảnh có $x_0 = 0{,}8$ và nhiễu bốc được $\epsilon = -1$. Tính $x_t$. Rồi giả sử mạng đoán nhầm nhiễu là $-0{,}9$: ảnh đoán $\hat{x}_0$ lệch bao nhiêu? Lặp lại câu hỏi đó với $\bar{\alpha}_t = 0{,}0001$.

````solution
$x_t = 0{,}5 \cdot 0{,}8 + \sqrt{0{,}75} \cdot (-1) \approx 0{,}4 - 0{,}866 = -0{,}466$.

Đoán nhiễu là $-0{,}9$ thì $\hat{x}_0 = (-0{,}466 + 0{,}866 \cdot 0{,}9) / 0{,}5 \approx 0{,}627$, lệch khoảng 0,17.

Với $\bar{\alpha}_t = 0{,}0001$, sai số của nhiễu bị nhân với $\sqrt{1 - \bar{\alpha}_t} / \sqrt{\bar{\alpha}_t} \approx 100$, nên cùng một nhầm lẫn 0,1 làm $\hat{x}_0$ lệch tới gần 10, trong khi điểm ảnh chỉ nằm từ −1 tới 1. Vì vậy ở những bước đầu, ảnh đoán rất vô lý, và người ta hay cắt $\hat{x}_0$ về khoảng cho phép.
````

```video
{
  "title": "But how do AI images and videos actually work? | Guest video by Welch Labs",
  "source": "3Blue1Brown",
  "youtubeId": "iv-5mZ_9CPY",
  "searchQuery": "3Blue1Brown But how do AI images and videos actually work Guest video by Welch Labs",
  "length": "37:20",
  "lang": "en",
  "note": "Video dài của 3Blue1Brown và Welch Labs, hình ảnh đẹp nhất về chủ đề này."
}
```

```video
{
  "title": "Diffusion Models: DDPM | Generative AI Animated",
  "source": "Deepia",
  "youtubeId": "EhndHhIvWWw",
  "searchQuery": "Deepia Diffusion Models DDPM Generative AI Animated",
  "length": "32:06",
  "lang": "en",
  "note": "DDPM từng công thức một, có hình động."
}
```

```video
{
  "title": "Flow-Matching vs Diffusion Models explained side by side",
  "source": "AI Coffee Break with Letitia",
  "youtubeId": "firXjwZ_6KI",
  "searchQuery": "AI Coffee Break with Letitia Flow-Matching vs Diffusion Models explained side by side",
  "length": "16:08",
  "lang": "en",
  "note": "Đặt diffusion và flow matching cạnh nhau để so."
}
```

```video
{
  "title": "Diffusion models from scratch in PyTorch",
  "source": "DeepFindr",
  "youtubeId": "a4Yfz2FxXiY",
  "searchQuery": "DeepFindr Diffusion models from scratch in PyTorch",
  "length": "30:54",
  "lang": "en",
  "note": "Viết diffusion bằng PyTorch từ đầu."
}
```

## Code thực hành

### Rắc một nghìn lần hay rắc một lần?

```python title="Kiểm tra công thức (1) trên một điểm ảnh"
import numpy as np

rng = np.random.default_rng(0)
T = 1000
beta = np.linspace(1e-4, 0.02, T)  # mỗi bước rắc bao nhiêu
a_bar = np.cumprod(1 - beta)  # phần ảnh gốc còn sót lại

x0 = 0.8  # một điểm ảnh khá sáng
x = np.full(50_000, x0)  # 50.000 bản sao của điểm ảnh ấy
print(" bước   rắc từng bước      nhảy thẳng theo (1)")
for t in range(T):
    giu, rac = np.sqrt(1 - beta[t]), np.sqrt(beta[t])
    x = giu * x + rac * rng.normal(size=x.size)
    if t + 1 in (1, 100, 300, 600, 1000):
        tam, do_nhoe = np.sqrt(a_bar[t]) * x0, np.sqrt(1 - a_bar[t])
        print(f"{t + 1:5d}   {x.mean():5.2f} ± {x.std():.3f}      "
              f"{tam:5.2f} ± {do_nhoe:.3f}")
```

```output
 bước   rắc từng bước      nhảy thẳng theo (1)
    1    0.80 ± 0.010       0.80 ± 0.010
  100    0.76 ± 0.321       0.76 ± 0.321
  300    0.50 ± 0.774       0.50 ± 0.777
  600    0.13 ± 0.981       0.13 ± 0.987
 1000    0.01 ± 1.000       0.01 ± 1.000
```

Hai cột khớp nhau, và tới bước 1.000 thì điểm ảnh sáng 0,8 đã thành một số ngẫu nhiên quanh 0, không còn dấu vết gì của 0,8 nữa. Đó là điều cần có: lúc vẽ, ta bắt đầu bằng nhiễu thuần, nên chiều đi phải kết thúc đúng ở nhiễu thuần.

### Một mô hình diffusion thật, học trong vài giây

Dữ liệu ở đây không phải ảnh mà là các điểm trên mặt phẳng, rải theo hình trái tim. Mọi thứ khác giữ nguyên như mô hình vẽ ảnh: rắc nhiễu, đoán nhiễu, phủi dần.

```python title="Diffusion học vẽ trái tim"
import warnings

import numpy as np
from sklearn.exceptions import ConvergenceWarning
from sklearn.neural_network import MLPRegressor

warnings.simplefilter("ignore", ConvergenceWarning)
rng = np.random.default_rng(0)


def trai_tim(n: int) -> np.ndarray:
    a = rng.uniform(0, 2 * np.pi, n)
    x = 16 * np.sin(a) ** 3
    y = (13 * np.cos(a) - 5 * np.cos(2 * a) - 2 * np.cos(3 * a)
         - np.cos(4 * a) + 2.5)
    return np.stack([x, y], axis=1) / 11 + rng.normal(0, 0.03, (n, 2))


def kem_gio(x: np.ndarray, t: np.ndarray) -> np.ndarray:
    """Ghép tọa độ với vài đặc trưng của t (t từ 0 tới 1)."""
    g = np.pi * t[:, None] * [1, 2, 4]
    return np.hstack([x, t[:, None], np.sin(g), np.cos(g)])


def hoc(vao: np.ndarray, dich: np.ndarray) -> MLPRegressor:
    return MLPRegressor(hidden_layer_sizes=(128, 128), batch_size=256,
                        learning_rate_init=2e-3, max_iter=15,
                        random_state=0).fit(vao, dich)


T, N = 100, 30_000
beta = np.linspace(0.001, 0.2, T)
a_bar = np.cumprod(1 - beta)
x0, eps = trai_tim(N), rng.normal(size=(N, 2))
t = rng.integers(0, T, N)  # mỗi điểm một bước ngẫu nhiên
xt = (np.sqrt(a_bar[t])[:, None] * x0
      + np.sqrt(1 - a_bar[t])[:, None] * eps)  # công thức (1)
mang = hoc(kem_gio(xt, t / T), eps)  # công thức (2)


def ddpm(n: int) -> np.ndarray:
    x = rng.normal(size=(n, 2))  # bắt đầu bằng nhiễu thuần
    for k in range(T - 1, -1, -1):  # công thức (4)
        e = mang.predict(kem_gio(x, np.full(n, k / T)))
        x = (x - beta[k] / np.sqrt(1 - a_bar[k]) * e) / np.sqrt(1 - beta[k])
        if k > 0:
            x += np.sqrt(beta[k]) * rng.normal(size=x.shape)
    return x


def in_ra(diem: np.ndarray) -> None:
    o, _, _ = np.histogram2d(-diem[:, 1], diem[:, 0], bins=(16, 40),
                             range=((-1.6, 1.5), (-1.7, 1.7)))
    for hang in o:
        print("".join(" .:+#"[min(4, int(c))] for c in hang).rstrip())


in_ra(ddpm(800))
```

```output
        :: .:.              ..+:
     .:.######.#::.: .:::.#+#...+.+ .
  ..+:###+###:## #:++##+##. +++:+   :
  :++#...#.  .+#++:###: ..++#. : ..:..
 .#+#::: ..  . ::+ #:.+# ......   +.#:.
 :+##+ .. .   ::  +:#.       .    +##
 .### . :         : .     . ..    :.#
 ..###:       .      .  .  . . ..+:##
    +###+.   .     .           :##..
    . :++.   . .             +##: .
        +:##.      .     .::#++ .
            :+        . .+:##.
             +..#:    .###: .
               :########+: .
                 ..####:
                  .###
```

Không chỗ nào trong code nói với mạng rằng đây là trái tim. Nó chỉ học đoán nhiễu, vậy mà phủi 100 lần thì một đám điểm ngẫu nhiên tự xếp thành hình. Vẫn còn vài điểm lạc bên ngoài: đó là những điểm mà mạng nhỏ này chưa phủi tới nơi.

### Đường cong, đường thẳng, và số bước

```python tiep title="Càng ít bước càng rẻ, nhưng tới đâu thì hỏng?"
huong = hoc(kem_gio((1 - t / T)[:, None] * x0 + (t / T)[:, None] * eps,
                    t / T), eps - x0)  # flow matching, công thức (5)


def ddim(n: int, so_buoc: int) -> np.ndarray:
    x, s = rng.normal(size=(n, 2)), None
    moc = np.linspace(T - 1, 0, so_buoc).round().astype(int)
    for k, sau in zip(moc, [*moc[1:], None]):  # công thức (3)
        e = mang.predict(kem_gio(x, np.full(n, k / T)))
        goc = (x - np.sqrt(1 - a_bar[k]) * e) / np.sqrt(a_bar[k])
        if sau is None:
            return goc
        x = np.sqrt(a_bar[sau]) * goc + np.sqrt(1 - a_bar[sau]) * e


def di_thang(n: int, so_buoc: int) -> np.ndarray:
    x, moc = rng.normal(size=(n, 2)), np.linspace(1, 0, so_buoc + 1)
    for a, b in zip(moc[:-1], moc[1:]):
        x = x + (b - a) * huong.predict(kem_gio(x, np.full(n, a)))
    return x


that = trai_tim(1500)


def cham(g: np.ndarray) -> str:
    kc = np.sqrt(((g[:, None] - that[None]) ** 2).sum(2))
    lech, phu = kc.min(1).mean(), (kc.min(0) < 0.1).mean()
    return f"lệch {lech:.2f}, phủ {phu:4.0%}"


print("số bước   DDIM                     flow matching")
for b in (5, 10, 20, 50):
    print(f"{b:7d}   {cham(ddim(500, b))}      {cham(di_thang(500, b))}")
print(f"DDPM đủ {T} bước: {cham(ddpm(500))}")
```

```output
số bước   DDIM                     flow matching
      5   lệch 0.17, phủ  58%      lệch 0.10, phủ  96%
     10   lệch 0.09, phủ  88%      lệch 0.07, phủ  99%
     20   lệch 0.07, phủ  92%      lệch 0.07, phủ  98%
     50   lệch 0.08, phủ  96%      lệch 0.07, phủ  99%
DDPM đủ 100 bước: lệch 0.08, phủ 100%
```

"Lệch" là khoảng cách từ mỗi điểm vẽ ra tới điểm thật gần nhất, "phủ" là bao nhiêu phần trái tim có điểm vẽ ra ở gần. Với 5 bước, DDIM chỉ phủ được hơn nửa hình, còn đường thẳng đã phủ gần kín. Từ 20 bước trở lên thì hai cách ngang nhau, và đi thêm bước chẳng được gì: phần sai còn lại là do mạng, không phải do bước dài.

### Bộ khử nhiễu hoàn hảo chỉ biết chép lại

Nếu dữ liệu chỉ gồm 1.797 ảnh, ta tính được luôn câu trả lời *tốt nhất có thể* cho (2) mà không cần mạng nào: đó là trung bình có trọng số của các ảnh trong tập học. Thử vẽ bằng nó xem:

```python title="Khử nhiễu tốt nhất có thể, trên đúng tập học"
import numpy as np
from sklearn.datasets import load_digits

rng = np.random.default_rng(0)
X = load_digits().data / 8 - 1  # (1797, 64), từ −1 tới 1
T = 1000
a_bar = np.cumprod(1 - np.linspace(1e-4, 0.02, T))


def anh_goc_tot_nhat(x: np.ndarray, a: float) -> np.ndarray:
    kc = ((x[:, None] - np.sqrt(a) * X[None]) ** 2).sum(axis=2)
    diem = -kc / (2 * (1 - a))  # ảnh nào dễ sinh ra x nhất?
    p = np.exp(diem - diem.max(axis=1, keepdims=True))
    return p / p.sum(axis=1, keepdims=True) @ X


x = rng.normal(size=(100, 64))
moc = np.linspace(T - 1, 0, 50).round().astype(int)
for k, sau in zip(moc, moc[1:]):
    goc = anh_goc_tot_nhat(x, a_bar[k])
    e = (x - np.sqrt(a_bar[k]) * goc) / np.sqrt(1 - a_bar[k])
    x = np.sqrt(a_bar[sau]) * goc + np.sqrt(1 - a_bar[sau]) * e
ve_ra = anh_goc_tot_nhat(x, a_bar[0])


def gan_nhat(A: np.ndarray, B: np.ndarray) -> float:
    kc = np.sqrt(((A[:, None] - B[None]) ** 2).mean(axis=2))
    return float(kc.min(axis=1).mean())


print(f"ảnh vẽ ra cách ảnh học gần nhất: {gan_nhat(ve_ra, X):.4f}")
print(f"ảnh thật cách ảnh thật gần nhất: {gan_nhat(X[:100], X[100:]):.4f}")
```

```output
ảnh vẽ ra cách ảnh học gần nhất: 0.0000
ảnh thật cách ảnh thật gần nhất: 0.2861
```

Khoảng cách bằng 0: cả 100 ảnh vẽ ra là bản chép nguyên si của ảnh trong tập học. Đây là điều ít người nói với bạn: lời giải *tối ưu* của (2) trên một tập hữu hạn là học thuộc lòng. Mô hình thật vẽ được ảnh mới vì mạng nơ-ron **không đạt** tới lời giải đó. Nó phải đi đường tắt, tức là học quy luật chung. Vậy nên mạng càng lớn, dữ liệu càng ít, học càng lâu thì càng gần chỗ chép bài.

### Vẽ đúng chữ số được yêu cầu

Cuối cùng là một mô hình vẽ ảnh thật: U-Net nhỏ, học trên MNIST theo kiểu đường thẳng (5), có guidance. Để chấm, mình nhờ một máy đọc số đơn giản (tìm ảnh thật giống nhất) xem ảnh vẽ ra có đúng chữ số đã yêu cầu không.

```python no-run title="U-Net nhỏ, vẽ chữ số theo yêu cầu"
import copy
import gzip
import urllib.request
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F
from sklearn.neighbors import KNeighborsClassifier
from torch import nn

NGUON = "https://ossci-datasets.s3.amazonaws.com/mnist/"


def tai(ten: str, dau: int) -> np.ndarray:
    if not Path(ten).exists():
        urllib.request.urlretrieve(NGUON + ten, ten)
    return np.frombuffer(gzip.open(ten).read(), np.uint8)[dau:].copy()


X = torch.tensor(tai("train-images-idx3-ubyte.gz", 16))
X = X.view(-1, 1, 28, 28) / 127.5 - 1  # từ −1 tới 1
y = torch.tensor(tai("train-labels-idx1-ubyte.gz", 8)).long()


class Khoi(nn.Module):
    """Hai lớp tích chập, ở giữa cộng lời nhắn: bước mấy, chữ số nào."""

    def __init__(self, vao: int, ra: int):
        super().__init__()
        self.c1 = nn.Conv2d(vao, ra, 3, padding=1)
        self.c2 = nn.Conv2d(ra, ra, 3, padding=1)
        self.n1, self.n2 = nn.GroupNorm(8, ra), nn.GroupNorm(8, ra)
        self.nhan = nn.Linear(128, ra)
        self.tat = nn.Conv2d(vao, ra, 1)

    def forward(self, x: torch.Tensor, e: torch.Tensor) -> torch.Tensor:
        h = F.silu(self.n1(self.c1(x))) + self.nhan(e)[:, :, None, None]
        return F.silu(self.n2(self.c2(h))) + self.tat(x)


class UNet(nn.Module):
    def __init__(self, c: int = 32):
        super().__init__()
        self.so = nn.Embedding(11, 128)  # số 10 nghĩa là "vẽ gì cũng được"
        self.gio = nn.Sequential(nn.Linear(128, 128), nn.SiLU(),
                                 nn.Linear(128, 128))
        self.xuong1, self.xuong2 = Khoi(1, c), Khoi(c, 2 * c)
        self.day = Khoi(2 * c, 4 * c)
        self.len2, self.len1 = Khoi(6 * c, 2 * c), Khoi(3 * c, c)
        self.ra = nn.Conv2d(c, 1, 1)

    def forward(self, x, t, so):
        g = 1000 * t[:, None] * torch.logspace(0, -4, 64)
        e = self.gio(torch.cat([g.sin(), g.cos()], 1)) + self.so(so)
        a = self.xuong1(x, e)  # (n, 32, 28, 28)
        b = self.xuong2(F.max_pool2d(a, 2), e)  # (n, 64, 14, 14)
        h = self.day(F.max_pool2d(b, 2), e)  # (n, 128, 7, 7)
        h = F.interpolate(h, scale_factor=2)
        h = self.len2(torch.cat([h, b], 1), e)  # đường tắt của U-Net
        h = F.interpolate(h, scale_factor=2)
        return self.ra(self.len1(torch.cat([h, a], 1), e))


torch.manual_seed(0)
mang = UNet()
em = copy.deepcopy(mang)  # trung bình trượt của trọng số, dùng để vẽ
toi_uu = torch.optim.Adam(mang.parameters(), 1e-3)
for buoc in range(1, 1501):
    i, eps = torch.randint(len(X), (128,)), torch.randn(128, 1, 28, 28)
    t = torch.sigmoid(torch.randn(128))  # tập nhiều hơn ở quãng giữa
    so = torch.where(torch.rand(128) < 0.1, 10, y[i])  # 10% thì giấu nhãn
    tt = t.view(-1, 1, 1, 1)
    v = mang((1 - tt) * X[i] + tt * eps, t, so)  # công thức (5)
    loss = F.mse_loss(v, eps - X[i])
    toi_uu.zero_grad()
    loss.backward()
    toi_uu.step()
    with torch.no_grad():
        for p, q in zip(em.parameters(), mang.parameters()):
            p.lerp_(q, 0.01)
    if buoc in (1, 100, 500, 1500):
        print(f"bước {buoc:4d}: loss {loss.item():.3f}")
torch.save(em.state_dict(), "unet-chu-so.pt")


@torch.no_grad()
def ve(so: torch.Tensor, w: float, so_buoc: int) -> torch.Tensor:
    x, trong = torch.randn(len(so), 1, 28, 28), torch.full_like(so, 10)
    for k in range(so_buoc, 0, -1):  # từ nhiễu (t = 1) về ảnh (t = 0)
        t = torch.full((len(so),), k / so_buoc)
        co, khong = em(x, t, so), em(x, t, trong)
        x = x - (khong + w * (co - khong)) / so_buoc  # guidance (6)
    return x.clamp(-1, 1)


doc_so = KNeighborsClassifier(1).fit(X[:20000].flatten(1), y[:20000])
yeu_cau = torch.arange(10).repeat(30)  # mỗi chữ số 30 ảnh


def cham(anh: torch.Tensor) -> str:
    dung = doc_so.score(anh.flatten(1), yeu_cau)
    khac = anh.view(30, 10, -1).std(0).mean()  # cùng số mà khác nhau cỡ nào
    return f"đúng số {dung:4.0%}, độ đa dạng {khac:.2f}"


print("\nđổi độ nghe lời, 25 bước")
for w in (0, 1, 3, 8):
    print(f"  w = {w}: {cham(ve(yeu_cau, w, 25))}")
print("đổi số bước, w = 1")
for b in (1, 3, 10, 50):
    print(f"  {b:2d} bước: {cham(ve(yeu_cau, 1, b))}")
X2, y2 = X[20000:], y[20000:]  # ảnh thật mà máy đọc số chưa thấy
that = torch.stack([X2[y2 == c][:30] for c in range(10)], 1).flatten(0, 1)
print(f"ảnh thật: {cham(that)}")
```

```output
bước    1: loss 1.788
bước  100: loss 0.292
bước  500: loss 0.177
bước 1500: loss 0.164

đổi độ nghe lời, 25 bước
  w = 0: đúng số   8%, độ đa dạng 0.36
  w = 1: đúng số  85%, độ đa dạng 0.30
  w = 3: đúng số 100%, độ đa dạng 0.25
  w = 8: đúng số 100%, độ đa dạng 0.21
đổi số bước, w = 1
   1 bước: đúng số  93%, độ đa dạng 0.16
   3 bước: đúng số  84%, độ đa dạng 0.27
  10 bước: đúng số  81%, độ đa dạng 0.29
  50 bước: đúng số  81%, độ đa dạng 0.30
ảnh thật: đúng số  96%, độ đa dạng 0.31
```

Đọc từ trên xuống:

- **Độ nghe lời.** Ở $w = 0$ máy vẽ tự do nên chỉ trúng 8%, đúng bằng đoán bừa. Ở $w = 1$ được 85%, từ $w = 3$ trở lên thì đúng hết. Cái giá nằm ở cột bên phải: độ đa dạng tụt từ 0,30 xuống 0,21, trong khi ảnh thật là 0,31. Các số vẽ ra ngày càng giống nhau và nét đậm hẳn lên.
- **Số bước.** Vẽ đúng **một** bước mà được 93%, cao nhất nhóm! Nhưng độ đa dạng chỉ 0,16, bằng nửa ảnh thật: đó là những vệt mờ, trung bình của mọi số 3, mọi số 7. Máy đọc số vẫn đọc ra, còn người thì chê. Chỉ nhìn một thước đo là bạn đã chọn nhầm mô hình tệ nhất.
- **Từ 3 bước trở lên** thì thêm bước không giúp gì thêm, vì đường đi gần thẳng.

Có một chuyện mình muốn kể lại, vì nó đáng giá hơn mọi con số ở trên. Ban đầu mình viết khối này theo công thức (2), cho mạng đoán **nhiễu**. Cùng mạng, cùng 1.500 lượt học, ảnh ra toàn nét nguệch ngoạc, ở $w = 1$ chỉ 34% đọc đúng. Đổi sang cho mạng đoán **hướng đi** thì được 85%. Lý do nằm ở công thức (3): lúc gần như toàn nhiễu, nó phải chia cho $\sqrt{\bar{\alpha}_t}$ rất nhỏ, nên mạng sai một li thì ảnh đi một dặm. Mạng lớn học thật lâu thì vượt qua được, mạng nhỏ thì không. *Hỏi mạng câu gì* quan trọng không kém mạng to cỡ nào.

## Bẫy thường gặp trong production

**1. Quên đưa dữ liệu về đúng cỡ.** Công thức (1) giả sử dữ liệu có độ lớn cỡ 1. Để điểm ảnh từ 0 tới 255 thì sau 1.000 bước ảnh vẫn còn lồ lộ trong nhiễu, mà lúc vẽ lại bắt đầu từ nhiễu thuần: mạng gặp thứ nó chưa từng tập. Trước khi huấn luyện, in trung bình và độ lệch chuẩn của $\mathbf{x}_T$, phải xấp xỉ 0 và 1.

**2. Vặn guidance lên thật cao để "nghe lời hơn".** Ảnh sẽ cháy màu, tương phản gắt, và mười lần vẽ ra mười bức gần giống nhau. Hãy thử vài mức $w$ trên cùng một bộ yêu cầu, đo cả độ đúng lẫn độ đa dạng rồi mới chốt.

**3. Tính tiền theo số bước mà quên nhân đôi.** Vẽ 50 bước có guidance là 100 lần chạy mạng. Muốn nhanh hơn thì đi theo thứ tự này: giảm số bước với bộ lấy mẫu tốt, gộp hai lần chạy của guidance vào một lô, rồi mới tính tới mô hình đã được chưng cất để vẽ trong vài bước.

**4. Vẽ bằng trọng số đang học thay vì bản trung bình.** Loss của diffusion nhảy rất mạnh vì mỗi lô bốc các bước khác nhau, nên trọng số cũng rung theo. Hầu hết mã nguồn giữ một bản trung bình trượt (EMA) để vẽ. Lưu checkpoint mà quên lưu bản này thì lúc triển khai ảnh xấu đi mà không ai hiểu vì sao.

**5. Tin rằng ảnh vẽ ra luôn là ảnh mới.** Một [nghiên cứu năm 2023](https://arxiv.org/abs/2301.13188) moi lại được hơn một nghìn ảnh huấn luyện từ các mô hình diffusion lớn lúc đó, có cả ảnh chụp người thật và logo của công ty. Hãy bỏ ảnh trùng trong tập học, và kiểm tra ảnh vẽ ra với tập học trước khi dùng cho việc kinh doanh.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "moi-luot-hoc",
    "prompt": "Đồng nghiệp tính: \"Mỗi ảnh phải đi qua 1.000 bước rắc nhiễu, có 1 triệu ảnh, vậy mỗi vòng học phải chạy mạng một tỉ lần.\" Sai ở đâu?",
    "options": [
      { "text": "Không sai, vì vậy huấn luyện diffusion mới đắt", "explanation": "Diffusion đắt vì mạng lớn và phải học lâu, không phải vì lý do này." },
      { "text": "Chỉ cần rắc 50 bước là đủ, nên phải chia cho 20", "explanation": "Con số 50 là của lúc *vẽ* bằng bộ lấy mẫu nhảy cóc, không phải của lúc học." },
      { "text": "Mỗi lượt chỉ bốc một bước ngẫu nhiên cho mỗi ảnh, nhờ công thức nhảy thẳng", "explanation": "Đúng. Công thức (1) đưa ảnh tới bước bất kỳ bằng một phép tính, nên mỗi ảnh trong lô chỉ cần chạy mạng một lần.", "correct": true },
      { "text": "Mạng chỉ phải học bước cuối cùng, các bước khác suy ra được", "explanation": "Mạng phải biết khử nhiễu ở mọi mức. Nó học hết các mức bằng cách mỗi lô gặp nhiều bước khác nhau." }
    ]
  },
  {
    "id": "vet-mo",
    "prompt": "Để cho nhanh, bạn vẽ bằng đúng một bước: đưa nhiễu thuần vào mạng rồi lấy luôn ảnh gốc mà nó đoán. Kết quả là một vệt mờ giống nhau ở mọi lần. Vì sao?",
    "options": [
      { "text": "Đáp án ít sai nhất lúc đó là trung bình mọi ảnh", "explanation": "Đúng. Mạng học bằng bình phương sai số, nên khi không có manh mối nào, nó trả về trung bình. Đi nhiều bước thì mỗi bước có thêm manh mối.", "correct": true },
      { "text": "Mạng chưa học đủ lâu", "explanation": "Học lâu hơn chỉ làm nó đoán trung bình chính xác hơn." },
      { "text": "Nhiễu ban đầu phải nhỏ hơn thì mới rõ", "explanation": "Lúc học, bước cuối cùng là nhiễu có độ lớn cỡ 1. Đưa nhiễu nhỏ hơn là đưa vào thứ mạng chưa từng gặp." },
      { "text": "Thiếu guidance nên mạng không biết vẽ gì", "explanation": "Có guidance thì vệt mờ thành trung bình của riêng loại được yêu cầu, vẫn mờ." }
    ]
  },
  {
    "id": "chay-mau",
    "prompt": "Đội marketing vặn độ nghe lời lên 15. Ảnh bám sát câu mô tả, nhưng màu cháy và 20 bức gần như một. Bạn làm gì?",
    "options": [
      { "text": "Tăng số bước từ 30 lên 200", "explanation": "Nhiều bước hơn thì đi theo hướng quá đà kia chính xác hơn, bệnh vẫn còn." },
      { "text": "Huấn luyện lại với nhiều ảnh hơn", "explanation": "Rất tốn, trong khi nguyên nhân nằm ở một con số lúc vẽ." },
      { "text": "Hạ độ nghe lời rồi đo lại cả độ đúng lẫn đa dạng", "explanation": "Đúng. Guidance lớn đẩy ảnh ra xa vùng dữ liệu thật. Thử vài mức rồi chọn mức thấp nhất mà yêu cầu vẫn được làm đúng.", "correct": true },
      { "text": "Bỏ hẳn guidance để ảnh tự nhiên trở lại", "explanation": "Bỏ hẳn thì mô hình thường lờ một phần câu mô tả, đội marketing sẽ lại kêu." }
    ]
  },
  {
    "id": "loss-qua-dep",
    "prompt": "Bạn huấn luyện diffusion trên 500 ảnh sản phẩm. Loss xuống rất thấp, ảnh vẽ ra đẹp không chê vào đâu được. Kiểm tra gì trước khi báo cáo?",
    "options": [
      { "text": "Tính FID trên 500 ảnh đó, càng thấp càng tốt", "explanation": "Nếu mô hình chép nguyên tập học thì FID so với chính tập học sẽ đẹp tuyệt đối. Con số đó đang giấu bệnh." },
      { "text": "Tìm ảnh học gần nhất của từng ảnh vẽ ra rồi nhìn tận mắt", "explanation": "Đúng. Với ít dữ liệu, lời giải tốt nhất cho loss là chép lại tập học. So từng cặp là cách nhanh nhất để thấy điều đó.", "correct": true },
      { "text": "Tăng số tham số để ảnh nét hơn nữa", "explanation": "Mô hình lớn hơn trên 500 ảnh chỉ càng dễ học thuộc." },
      { "text": "Không cần kiểm tra, vì loss thấp nghĩa là học tốt", "explanation": "Loss thấp trên tập học chỉ nói rằng nó nhớ tập học giỏi." }
    ]
  }
]
```

### Bài tập

Bộ khử nhiễu "hoàn hảo" ở trên chép bài, nhưng vẫn dùng được vào việc hay: **vẽ nốt phần bị mất** (inpainting). Cho nửa trên của một chữ số, hãy vẽ nửa dưới. Mẹo: ở mỗi bước, trước khi khử nhiễu, thay nửa đã biết bằng chính nó cộng nhiễu ở đúng mức của bước đó, còn nửa chưa biết thì để mô hình tự lo. Nhớ bỏ tấm ảnh gốc ra khỏi kho để không ăn gian.

````solution
```python
import numpy as np
from sklearn.datasets import load_digits

rng = np.random.default_rng(2)
X = load_digits().data / 8 - 1
de_bai, kho = X[7], np.delete(X, 7, axis=0)  # ảnh số 7, và phần còn lại
biet = np.arange(64) < 32  # bốn hàng trên
T = 1000
a_bar = np.cumprod(1 - np.linspace(1e-4, 0.02, T))


def anh_goc(x: np.ndarray, a: float) -> np.ndarray:
    kc = ((x[:, None] - np.sqrt(a) * kho[None]) ** 2).sum(axis=2)
    diem = -kc / (2 * (1 - a))
    p = np.exp(diem - diem.max(axis=1, keepdims=True))
    return p / p.sum(axis=1, keepdims=True) @ kho


x = rng.normal(size=(3, 64))
moc = np.linspace(T - 1, 0, 50).round().astype(int)
for k, sau in zip(moc, [*moc[1:], None]):
    a = a_bar[k]
    nhieu = rng.normal(size=x.shape)
    x = np.where(biet, np.sqrt(a) * de_bai + np.sqrt(1 - a) * nhieu, x)
    goc = anh_goc(x, a)
    if sau is not None:
        e = (x - np.sqrt(a) * goc) / np.sqrt(1 - a)
        x = np.sqrt(a_bar[sau]) * goc + np.sqrt(1 - a_bar[sau]) * e
ve_not = np.where(biet, de_bai, goc)

KY = " .:-=+*#%@"
print("ảnh gốc, đề bài, rồi ba cách vẽ nốt")
for h in range(8):
    print("   ".join(
        "".join(KY[int(4.99 * (p + 1))] * 2 for p in a[8 * h:8 * h + 8])
        for a in [de_bai, np.where(biet, de_bai, -1), *ve_not]).rstrip())
```

```output
ảnh gốc, đề bài, rồi ba cách vẽ nốt
    ====%%@@@@         ====%%@@@@         ====%%@@@@         ====%%@@@@         ====%%@@@@
    ====::**##         ====::**##         ====::**##         ====::**##         ====::**##
        ==%%               ==%%               ==%%               ==%%               ==%%
  ::====@@@@--       ::====@@@@--       ::====@@@@--       ::====@@@@--       ::====@@@@--
  ..**@@@@::                                ==##@@--               ##--         ----@@==..
      @@--                                    ..@@--       ====    @@--           **%%
    ++@@                                  ..++**%%           ##**::@@..         ::@@..
    %%--                                  --@@@@--             %%@@==           %%**
```

Ba lần vẽ ra ba nửa dưới khác nhau, và nửa nào cũng nối khớp với nét ở trên. Từ nửa trên thì chính bạn cũng không dám chắc đó là số 7 hay số 9. Một mô hình sinh tốt phải cho thấy sự không chắc chắn đó, thay vì vẽ một vệt mờ ở giữa.
````

Luyện thêm có chấm tự động: [rắc nhiễu một phát tới bước bất kỳ](/practice/rac-nhieu) và [vẽ bằng DDIM](/practice/lay-mau-ddim). Tiếp theo là [học tăng cường](/lesson/hoc-tang-cuong), nơi không ai đưa đáp án, chỉ có điểm thưởng.
