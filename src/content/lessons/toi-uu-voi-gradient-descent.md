## Trực giác

Bạn lạc trên sườn núi giữa sương mù dày đặc và muốn xuống thung lũng. Không thấy đáy ở đâu, chỉ cảm nhận được mặt đất dưới chân đang dốc về phía nào. Bạn sẽ làm gì? Bước một bước theo hướng dốc xuống mạnh nhất, dừng lại, dò lại độ dốc, rồi bước tiếp.

Vậy là bạn vừa phát minh ra **gradient descent**, thuật toán đứng sau việc huấn luyện gần như mọi mô hình ML hiện nay. Độ cao là loss, tức mức sai. Vị trí của bạn là bộ tham số. Độ dốc là gradient mà [bài trước](/lesson/dao-ham-gradient-chain-rule) đã dạy cách tính.

```video
{
  "title": "Machine Learning #1: Giải thích Gradient Descent bằng ví dụ (DỄ HIỂU NHẤT)",
  "source": "HOÀNG QUÂN",
  "youtubeId": "c7kGj3wyVgg",
  "searchQuery": "HOÀNG QUÂN Machine Learning 1: Giải thích Gradient Descent bằng ví dụ (DỄ HIỂU NHẤT)",
  "length": "21:31",
  "lang": "vi",
  "note": "Gradient descent giải thích từ đầu bằng ví dụ, tiếng Việt. Xem xong đọc tiếp sẽ rất nhẹ."
}
```

Ý tưởng dễ vậy thì khó ở đâu? Ở ba câu hỏi:

1. **Bước dài bao nhiêu?** Nghĩ tới lúc chỉnh vòi nước nóng lạnh. Vặn từng tí thì đợi mãi nước mới ấm. Vặn mạnh tay thì đang lạnh cóng nhảy sang bỏng rát, vặn ngược lại thì lại lạnh cóng. Độ dài bước trong ML gọi là **learning rate**.
2. **Địa hình không đều thì sao?** Trong một khe núi hẹp, hai vách rất dốc còn lòng khe gần như phẳng. Hướng dốc nhất chỉ vào vách, nên bạn cứ đập qua đập lại giữa hai vách mà nhích rất chậm dọc theo khe.
3. **Không đủ thời gian dò cho kỹ thì sao?** Tính gradient trên toàn bộ dữ liệu tốn quá nhiều thời gian, nên ta chỉ dò trên một nhóm nhỏ mẫu và chấp nhận sai số.

Các thuật toán **momentum**, **RMSProp** và **Adam** trả lời câu hai và câu ba. Còn câu một, chọn learning rate, vẫn là quyết định quan trọng nhất mà bạn phải tự đưa ra.

## Nền tảng toán học

### Một bước đi

$$
\boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \eta\, \mathbf{g}_t,
\qquad
\mathbf{g}_t = \nabla \mathcal{L}(\boldsymbol{\theta}_t)
\tag{1}
$$

- $\boldsymbol{\theta}_t$ (đọc "tê-ta"): $(d)$, bộ tham số ở bước thứ $t$.
- $\mathbf{g}_t$: $(d)$, gradient tại đó. Có dấu trừ vì ta đi **ngược** gradient.
- $\eta$ (đọc "ê-ta"): learning rate, một số dương.

Tính tay thử với một tham số. Loss là $\mathcal{L}(\theta) = \theta^2$, gradient là $2\theta$, xuất phát tại $\theta = 3$, learning rate $0{,}1$:

| Bước | $\theta$ | Gradient $2\theta$ | $\theta$ mới | Loss |
|---|---|---|---|---|
| 1 | 3 | 6 | $3 - 0{,}1 \cdot 6 = 2{,}4$ | 5,76 |
| 2 | 2,4 | 4,8 | $1{,}92$ | 3,69 |
| 3 | 1,92 | 3,84 | $1{,}536$ | 2,36 |

Càng gần đáy thì gradient càng nhỏ, nên bước tự ngắn lại dù $\eta$ không đổi.

### Learning rate lớn nhất là bao nhiêu?

Xét cái bát có độ cong $c$: $\mathcal{L}(\theta) = \frac{1}{2} c\, \theta^2$. Số $c$ càng lớn thì bát càng dốc. Gradient là $c\,\theta$, thay vào (1):

$$
\theta_{t+1} = (1 - \eta c)\,\theta_t
\quad\Longrightarrow\quad
\theta_t = (1 - \eta c)^t\, \theta_0
\tag{2}
$$

Mỗi bước nhân $\theta$ với cùng một số là $1 - \eta c$. Mọi chuyện phụ thuộc vào con số đó:

| Learning rate | Số nhân $1 - \eta c$ | Chuyện gì xảy ra |
|---|---|---|
| $\eta < 1/c$ | Từ 0 tới 1 | Tiến đều về đáy |
| $\eta = 1/c$ | Đúng bằng 0 | Tới đáy trong một bước |
| $1/c < \eta < 2/c$ | Từ $-1$ tới 0 | Nhảy qua lại hai bên nhưng vẫn gần dần |
| $\eta > 2/c$ | Nhỏ hơn $-1$ | Mỗi bước xa đáy hơn: **phân kỳ** |

Bốn dòng này chính là bốn kiểu vặn vòi nước ở đầu bài.

Với nhiều tham số, mỗi hướng có một độ cong riêng. Chúng là các trị riêng của ma trận Hessian mà bạn đã gặp ở bài [hàm lồi](/lesson/ham-loi-va-lagrange). Gọi độ cong lớn nhất là $\lambda_{\mathrm{max}}$. Chỉ cần một hướng phân kỳ là hỏng hết, nên hướng cong nhất đặt giới hạn cho cả nhóm: $\eta < 2 / \lambda_{\mathrm{max}}$.

### Vì sao khe hẹp làm ta đi chậm

Learning rate bị hướng dốc nhất chặn lại. Nhưng ở hướng thoải nhất, với độ cong $\lambda_{\mathrm{min}}$, bước đi như vậy lại quá ngắn. Tỉ số giữa hai độ cong cho biết khe hẹp cỡ nào:

$$
\kappa = \frac{\lambda_{\mathrm{max}}}{\lambda_{\mathrm{min}}}
\tag{3}
$$

- $\kappa$ (đọc "cáp-pa"): **condition number**, một số từ 1 trở lên. Bằng 1 là cái bát tròn đều, càng lớn thì khe càng hẹp.

Số bước cần đi tăng tỉ lệ với $\kappa$. Nếu $\kappa = 10^4$, bài toán đơn giản nhất cũng cần hàng chục nghìn bước.

Đây là lý do phải **chuẩn hóa đặc trưng** trước khi huấn luyện. Cột "diện tích" cỡ hàng trăm nằm cạnh cột "số phòng" cỡ vài đơn vị sẽ tạo ra một cái khe rất hẹp. Đưa chúng về cùng thang đo thì khe mở ra thành bát.

### Gradient bằng 0 chưa chắc là đáy

Với hàm lồi như MSE của hồi quy tuyến tính, gradient bằng 0 là tới đáy thật. Loss của mạng nơ-ron thì không lồi, nên gradient bằng 0 có thể là nhiều thứ. Nhìn các trị riêng của Hessian để phân biệt:

- **Tất cả dương:** một cái đáy, có thể không phải đáy thấp nhất.
- **Tất cả âm:** một cái đỉnh.
- **Có cả dương lẫn âm:** **saddle point** (điểm yên ngựa), xuống theo hướng này nhưng lên theo hướng kia, như yên ngựa hay miếng khoai tây lát.
- **Có số 0, còn lại cùng dấu:** chưa kết luận được. Hướng đó phẳng ở mức bậc hai, phải xét kỹ hơn. Ví dụ $x^4$ có đáy tại 0, còn $x^3$ thì không, dù cả hai có đạo hàm bậc hai bằng 0 ở đó.

Trong không gian hàng triệu chiều, muốn là đáy thì **mọi** hướng đều phải cong lên. Vì vậy yên ngựa thường gặp hơn hẳn những cái đáy tồi. Quanh yên ngựa mặt đất gần như phẳng, nên thuật toán chậm hẳn lại, trông như đã học xong.

### Nếm một muỗng, không uống cả nồi

Muốn biết nồi canh mặn hay nhạt, bạn nếm một muỗng chứ không uống hết nồi. Loss là trung bình trên cả $n$ mẫu, nhưng ta có thể ước lượng gradient từ một nhóm nhỏ $B$ mẫu lấy ngẫu nhiên, gọi là **mini-batch**:

$$
\hat{\mathbf{g}}_t = \frac{1}{B}\sum_{i \in \mathcal{B}} \nabla \mathcal{L}_i(\boldsymbol{\theta}_t)
\tag{4}
$$

- $\mathcal{B}$: nhóm $B$ mẫu được chọn. $\mathcal{L}_i$: loss của riêng mẫu $i$.
- $\hat{\mathbf{g}}_t$: $(d)$, gradient ước lượng. Tính trung bình qua nhiều lần chọn thì nó đúng bằng gradient thật.

Cách làm này tên là **SGD** (Stochastic Gradient Descent, gradient descent ngẫu nhiên). Ba từ bạn sẽ nghe hằng ngày:

- **Batch size:** số mẫu mỗi lần nếm, ví dụ 32.
- **Step** (bước): một lần cập nhật tham số.
- **Epoch:** đi hết dữ liệu một lượt. Có 50.000 mẫu, batch 100 thì một epoch là 500 bước.

Nếm nhiều hơn thì chính xác hơn, nhưng không lời lắm. Sai số giảm theo $1/\sqrt{B}$: batch gấp 4 thì tốn công gấp 4 mà sai số chỉ giảm một nửa. Và một chút sai số lại có ích, vì nó giúp đẩy ta ra khỏi yên ngựa.

```video
{
  "title": "Gradient Descent Là Gì? Hiểu Từ Gốc Đến Batch & SGD",
  "source": "Gà AI",
  "youtubeId": "TklchFMgMvo",
  "searchQuery": "Gà AI Gradient Descent Là Gì Hiểu Từ Gốc Đến Batch & SGD",
  "length": "26:19",
  "lang": "vi",
  "note": "Từ gradient descent tới batch và SGD, giảng chậm bằng tiếng Việt."
}
```

### Momentum: viên bi lăn có đà

Thay người đi bộ bằng một viên bi. Bi có đà, nó nhớ hướng vừa lăn:

$$
\mathbf{u}_{t+1} = \beta\,\mathbf{u}_t + \mathbf{g}_t,
\qquad
\boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \eta\,\mathbf{u}_{t+1}
\tag{5}
$$

- $\mathbf{u}_t$: $(d)$, "vận tốc", bắt đầu bằng 0. $\beta$: phần đà giữ lại sau mỗi bước, thường là $0{,}9$.

Trong khe hẹp, gradient theo hướng hai vách cứ đổi dấu qua lại nên triệt tiêu nhau. Còn theo lòng khe, gradient luôn cùng chiều nên cộng dồn, tối đa tới $1/(1 - \beta) = 10$ lần. Đúng thứ ta cần: bớt đập vào vách, lao nhanh theo lòng khe.

(Đây là cách viết của PyTorch. Có tài liệu nhân thêm $1 - \beta$ vào $\mathbf{g}_t$, khi đó learning rate tương đương phải lớn hơn 10 lần.)

Có một mẹo nhỏ làm viên bi khôn hơn: **Nesterov**. Biết chắc đà sẽ đẩy mình tới chỗ kia, thì tính gradient *ở chỗ đó* thay vì ở chỗ đang đứng. Bi nhìn trước một bước nên phanh kịp khi sắp lao quá đáy. Trong PyTorch chỉ cần thêm `nesterov=True`.

### RMSProp: mỗi tham số một cỡ bước

Có tham số lúc nào cũng nhận gradient to, có tham số chỉ nhận gradient bé xíu. Dùng chung một learning rate thì không công bằng. RMSProp theo dõi độ lớn gradient của **từng** tham số rồi chia cho nó:

$$
\mathbf{s}_{t+1} = \rho\,\mathbf{s}_t + (1 - \rho)\,\mathbf{g}_t^{2},
\qquad
\boldsymbol{\theta}_{t+1} = \boldsymbol{\theta}_t - \eta\,\frac{\mathbf{g}_t}{\sqrt{\mathbf{s}_{t+1}} + \epsilon}
\tag{6}
$$

- $\mathbf{s}_t$: $(d)$, trung bình của bình phương gradient gần đây. Bình phương, căn và chia đều tính trên từng phần tử.
- $\rho$ (đọc "rô"): giữ lại bao nhiêu phần quá khứ, ở đây dùng $0{,}9$. $\epsilon$: một số rất nhỏ như $10^{-8}$ để không chia cho 0.

Gradient to thì chia cho số to, gradient bé thì chia cho số bé. Kết quả là mọi tham số đều bước một đoạn cỡ $\eta$.

Người đi trước của nó tên là **Adagrad**, cộng dồn bình phương gradient từ đầu tới giờ mà không quên gì. Vì tổng chỉ có tăng nên bước ngày càng ngắn, tới lúc gần như đứng yên. RMSProp sửa đúng chỗ đó bằng cách quên dần. Adagrad vẫn hợp với dữ liệu thưa như từ hiếm trong văn bản, vì từ lâu mới gặp một lần thì vẫn được bước dài.

### Adam: có đà, và mỗi tham số một cỡ bước

Adam ghép hai ý trên lại:

$$
\begin{aligned}
\mathbf{m}_t &= \beta_1 \mathbf{m}_{t-1} + (1 - \beta_1)\,\mathbf{g}_t \\
\mathbf{v}_t &= \beta_2 \mathbf{v}_{t-1} + (1 - \beta_2)\,\mathbf{g}_t^{2} \\
\hat{\mathbf{m}}_t &= \frac{\mathbf{m}_t}{1 - \beta_1^{t}},
\qquad
\hat{\mathbf{v}}_t = \frac{\mathbf{v}_t}{1 - \beta_2^{t}} \\[0.9em]
\boldsymbol{\theta}_{t} &= \boldsymbol{\theta}_{t-1} - \eta\,\frac{\hat{\mathbf{m}}_t}{\sqrt{\hat{\mathbf{v}}_t} + \epsilon}
\end{aligned}
\tag{7}
$$

- $\mathbf{m}_t$: $(d)$, trung bình của gradient, là phần đà của momentum.
- $\mathbf{v}_t$: $(d)$, trung bình của bình phương gradient, là phần chia của RMSProp.
- Mặc định $\beta_1 = 0{,}9$, $\beta_2 = 0{,}999$, $\epsilon = 10^{-8}$. Bước $t$ đếm từ 1.

Dòng thứ ba hơi lạ, nó tên là **bias correction** (hiệu chỉnh độ lệch). Lý do: $\mathbf{m}$ và $\mathbf{v}$ bắt đầu từ 0, nên những bước đầu chúng bị kéo về 0. Ví dụ ở bước 1, $\mathbf{m}_1$ chỉ bằng $0{,}1\,\mathbf{g}_1$. Chia cho $1 - 0{,}9 = 0{,}1$ thì được lại đúng $\mathbf{g}_1$. Càng về sau, $\beta^t$ càng gần 0 và phép hiệu chỉnh tự biến mất.

Vậy dùng cái nào? Gợi ý để bắt đầu:

| Tình huống | Bắt đầu với |
|---|---|
| Chưa biết chọn gì, Transformer | AdamW, $\eta$ từ $10^{-4}$ tới $10^{-3}$ |
| Mạng tích chập cho ảnh | SGD có momentum, $\eta = 0{,}1$, giảm dần |
| Hồi quy tuyến tính nhỏ | Giải thẳng bằng công thức, khỏi cần gradient descent |

```video
{
  "title": "AI Talk Việt | Ep35 – Optimizer trong Deep Learning: Adam, SGD… chọn cái nào và tại sao?",
  "source": "AI Talk Việt",
  "youtubeId": "Rg6nN9WMMYk",
  "searchQuery": "AI Talk Việt AI Talk Việt Ep35 – Optimizer trong Deep Learning: Adam, SGD… chọn cái nào và tại sao",
  "length": "10:05",
  "lang": "vi",
  "note": "SGD, momentum, Adam: khi nào chọn cái nào, 10 phút."
}
```

### Sao scikit-learn không hỏi learning rate?

Gọi `LogisticRegression()` bạn không phải chọn $\eta$ nào cả, vì nó dùng cả *độ cong*. **Phương pháp Newton** coi quanh chỗ đang đứng là một cái bát rồi nhảy thẳng xuống đáy bát đó:

$$
\boldsymbol{\theta} \leftarrow \boldsymbol{\theta} - \mathbf{H}^{-1}\, \nabla \mathcal{L}(\boldsymbol{\theta})
$$

- $\mathbf{H}$: $(d \times d)$, Hessian tại chỗ đang đứng. $\nabla \mathcal{L}$ và $\boldsymbol{\theta}$: $(d)$.

Hướng cong nhiều thì bước ngắn, hướng thoải thì bước dài, nên khe hẹp không còn làm khó. Cái giá là phải lập và giải một bảng $d \times d$. Một nghìn tham số thì được, một triệu tham số thì bảng có $10^{12}$ ô.

**L-BFGS** đi đường vòng: nhớ khoảng mười bước gần nhất, xem gradient đã đổi thế nào qua từng bước, rồi đoán độ cong từ đó. Đây là lựa chọn mặc định của scikit-learn cho hồi quy logistic, và rất hợp khi tính được gradient trên **toàn bộ** dữ liệu. Mạng nơ-ron học theo từng mẻ, gradient rung lắc nên độ cong đoán được không đáng tin. Ở đó Adam vẫn thắng.

## Trực quan hóa và video

```visualizer
optimizer-arena
```

**Thử làm gì với visualizer này?**

1. Chọn **Learning rate quá lớn**. Bát có độ cong 1 theo trục x và 10 theo trục y, nên giới hạn của SGD là $2/10 = 0{,}2$. Với $\eta = 0{,}21$, SGD phân kỳ dù chỉ vượt ngưỡng 5%. Hạ $\eta$ xuống $0{,}19$ và chạy lại.
2. Chọn **Đứng yên tại saddle**: gradient bằng đúng 0 nên không ai nhúc nhích. Sau đó chọn **Nhiễu giúp thoát saddle**, cùng điểm xuất phát nhưng có thêm nhiễu mini-batch.
3. Chọn **Rosenbrock valley** với $\eta = 0{,}01$. Momentum xuống dưới 0,001 sau khoảng 90 bước, SGD cần hơn 700, còn Adam hơn 1.300. Đừng vội kết luận Adam kém: tăng $\eta$ lên $0{,}1$, Adam chỉ cần khoảng 210 bước, trong khi SGD và momentum phân kỳ ngay. Mỗi thuật toán có một khoảng learning rate riêng.

```video
{
  "title": "Gradient descent, how neural networks learn | Deep Learning Chapter 2",
  "source": "3Blue1Brown",
  "youtubeId": "IHZwWFHWa-w",
  "searchQuery": "3Blue1Brown Gradient descent, how neural networks learn Deep Learning Chapter 2",
  "length": "20:33",
  "lang": "en",
  "note": "Gradient descent trong một mạng nơ-ron nhận diện chữ số, có phụ đề."
}
```

```video
{
  "title": "Stochastic Gradient Descent, Clearly Explained!!!",
  "source": "StatQuest with Josh Starmer",
  "youtubeId": "vMh0zPT0tLI",
  "searchQuery": "StatQuest with Josh Starmer Stochastic Gradient Descent, Clearly Explained",
  "length": "10:53",
  "lang": "en",
  "note": "SGD giải thích thật chậm, có ví dụ số."
}
```

```video
{
  "title": "CS231n Lecture 7: Training Neural Networks II",
  "source": "Stanford University School of Engineering",
  "youtubeId": "_JB0AO7QxSA",
  "searchQuery": "Stanford University School of Engineering CS231n Lecture 7: Training Neural Networks II",
  "length": "1:15:30",
  "lang": "en",
  "note": "Bài giảng Stanford về momentum, RMSProp, Adam. Xem khi muốn đào sâu."
}
```

## Code thực hành

### Bước dài quá thì nổ

```python title="Kiểm chứng công thức (2) trên cái bát"
import numpy as np

CURVATURE = np.array([1.0, 10.0])  # độ cong theo x và y, shape: (2,)


def loss(theta: np.ndarray) -> float:
    """0.5 * (x^2 + 10 y^2)."""
    return float(0.5 * np.sum(CURVATURE * theta**2))


def descend(eta: float, steps: int) -> float:
    """Đi steps bước, trả về loss cuối cùng."""
    theta = np.array([-2.6, 1.0])  # điểm xuất phát
    for _ in range(steps):
        gradient = CURVATURE * theta  # shape: (2,)
        theta = theta - eta * gradient  # công thức (1)
    return loss(theta)


print("ngưỡng 2 / lambda_max =", 2 / CURVATURE.max())
for eta in (0.01, 0.1, 0.19, 0.21):
    factors = 1 - eta * CURVATURE  # số nhân của từng trục
    print(f"eta = {eta:.2f}: số nhân {factors.round(2)}, "
          f"loss sau 60 bước = {descend(eta, 60):.1e}")
```

```output
ngưỡng 2 / lambda_max = 0.2
eta = 0.01: số nhân [0.99 0.9 ], loss sau 60 bước = 1.0e+00
eta = 0.10: số nhân [0.9 0. ], loss sau 60 bước = 1.1e-05
eta = 0.19: số nhân [ 0.81 -0.9 ], loss sau 60 bước = 1.6e-05
eta = 0.21: số nhân [ 0.79 -1.1 ], loss sau 60 bước = 4.6e+05
```

Với $\eta = 0{,}21$, số nhân theo trục y là $-1{,}1$. Độ lớn vượt 1 nên loss tăng theo cấp số nhân. Từ 0,19 sang 0,21 là ranh giới giữa hội tụ và phân kỳ. Hãy tự thử 0,2 xem sao.

### Bốn thuật toán, viết từ đầu

```python title="Công thức (1), (5), (6), (7) trên hai địa hình"
from collections.abc import Callable

import numpy as np

# Nhận tham số, trả về loss và gradient
Surface = Callable[[np.ndarray], tuple[float, np.ndarray]]


class Optimizer:
    """Giữ trạng thái của một optimizer và thực hiện từng bước."""

    def __init__(self, name: str, eta: float) -> None:
        self.name, self.eta = name, eta
        self.m: np.ndarray | float = 0.0  # trung bình trượt của g
        self.v: np.ndarray | float = 0.0  # trung bình trượt của g^2
        self.t = 0  # số bước đã đi

    def step(self, theta: np.ndarray, g: np.ndarray) -> np.ndarray:
        """theta và g cùng shape. Trả về tham số mới."""
        self.t += 1
        if self.name == "sgd":
            return theta - self.eta * g
        if self.name == "momentum":
            self.m = 0.9 * self.m + g
            return theta - self.eta * self.m
        if self.name == "rmsprop":
            self.v = 0.9 * self.v + 0.1 * g**2
            return theta - self.eta * g / (np.sqrt(self.v) + 1e-8)
        self.m = 0.9 * self.m + 0.1 * g  # adam
        self.v = 0.999 * self.v + 0.001 * g**2
        m_hat = self.m / (1 - 0.9**self.t)  # bias correction
        v_hat = self.v / (1 - 0.999**self.t)
        return theta - self.eta * m_hat / (np.sqrt(v_hat) + 1e-8)


def bowl(p: np.ndarray) -> tuple[float, np.ndarray]:
    """Loss và gradient của bát lồi."""
    x, y = p
    return 0.5 * (x**2 + 10 * y**2), np.array([x, 10 * y])


def rosenbrock(p: np.ndarray) -> tuple[float, np.ndarray]:
    """Thung lũng cong và hẹp, cực tiểu tại (1, 1)."""
    x, y = p
    gap = y - x**2
    gradient = np.array([-2 * (1 - x) - 40 * x * gap, 20 * gap])
    return (1 - x) ** 2 + 10 * gap**2, gradient


def steps_to_solve(
    name: str, surface: Surface, start: tuple[float, float], eta: float
) -> str:
    """Số bước cho tới khi loss dưới 0.001."""
    optimizer, theta = Optimizer(name, eta), np.array(start)
    for t in range(1501):
        loss, g = surface(theta)
        if loss < 1e-3:
            return str(t)
        if np.abs(theta).max() > 50:  # đi quá xa
            return "phân kỳ"
        theta = optimizer.step(theta, g)
    return "chưa tới"


races = [
    ("bát lồi, eta = 0.05", bowl, (-2.6, 1.6), 0.05),
    ("Rosenbrock, eta = 0.01", rosenbrock, (-1.6, 2.0), 0.01),
    ("Rosenbrock, eta = 0.1", rosenbrock, (-1.6, 2.0), 0.1),
]
for title, surface, start, eta in races:
    print(title)
    for name in ("sgd", "momentum", "rmsprop", "adam"):
        print(f"  {name:9s}{steps_to_solve(name, surface, start, eta)}")
```

```output
bát lồi, eta = 0.05
  sgd      80
  momentum 74
  rmsprop  67
  adam     83
Rosenbrock, eta = 0.01
  sgd      722
  momentum 89
  rmsprop  chưa tới
  adam     1354
Rosenbrock, eta = 0.1
  sgd      phân kỳ
  momentum phân kỳ
  rmsprop  chưa tới
  adam     212
```

Đây là cùng bài toán với mô phỏng ở trên, nên các con số khớp với cột "Tới đáy ở bước". RMSProp không xuống nổi dưới 0,001 trên Rosenbrock vì bước của nó luôn dài cỡ $\eta$, nên cứ dao động quanh lòng thung lũng. Muốn đậu hẳn, phải giảm dần $\eta$.

### So với PyTorch

```python no-run title="Bản tự viết và torch.optim đi cùng một đường"
import torch

start = [-1.6, 2.0]


def rosenbrock(p: torch.Tensor) -> torch.Tensor:
    return (1 - p[0]) ** 2 + 10 * (p[1] - p[0] ** 2) ** 2


p = torch.tensor(start, dtype=torch.float64, requires_grad=True)
optimizer = torch.optim.Adam([p], lr=0.1)  # beta và epsilon mặc định
q = torch.tensor(start, dtype=torch.float64)  # bản tự viết
m = v = torch.zeros(2, dtype=torch.float64)

for t in range(1, 101):
    optimizer.zero_grad()  # xóa gradient của bước trước
    rosenbrock(p).backward()  # tính gradient tại p
    optimizer.step()  # cập nhật p tại chỗ

    g = torch.func.grad(rosenbrock)(q)  # gradient tại q, shape: (2,)
    m = 0.9 * m + 0.1 * g
    v = 0.999 * v + 0.001 * g**2
    m_hat, v_hat = m / (1 - 0.9**t), v / (1 - 0.999**t)
    q = q - 0.1 * m_hat / (v_hat.sqrt() + 1e-8)

print("torch.optim:", [round(value, 4) for value in p.tolist()])
print("khớp bản tự viết:", torch.allclose(p.detach(), q))
```

```output
torch.optim: [0.4254, 0.1598]
khớp bản tự viết: True
```

### Learning rate giảm dần

Lúc đầu còn xa thì đi nhanh, gần tới nơi thì đi chậm để đậu cho chính xác. Khối này so ba cách trên bài hồi quy tuyến tính, nơi ta biết trước đáp án:

```python title="Mini-batch SGD, so với đáp án chính xác"
import numpy as np


def sgd(
    X: np.ndarray, y: np.ndarray, eta: float, decay: bool
) -> np.ndarray:
    """30 epoch, batch 32. decay=True thì eta giảm tuyến tính về 0."""
    rng = np.random.default_rng(1)
    n, d = X.shape
    w = np.zeros(d)
    total, t = 30 * (n // 32), 0
    for _ in range(30):
        order = rng.permutation(n)  # xáo trộn lại ở mỗi epoch
        for start in range(0, n - 31, 32):
            rows = order[start : start + 32]  # chỉ số của batch
            residual = X[rows] @ w - y[rows]  # shape: (32,)
            g = 2 / 32 * X[rows].T @ residual  # công thức (4)
            w = w - (eta * (1 - t / total) if decay else eta) * g
            t += 1
    return w


rng = np.random.default_rng(0)
X = rng.normal(size=(2048, 5))
y = X @ np.array([1.0, -2.0, 0.5, 3.0, 0.0]) + rng.normal(size=2048)
best = np.linalg.lstsq(X, y)[0]  # cực tiểu chính xác của loss

for eta, decay in ((0.1, False), (0.01, False), (0.1, True)):
    distance = np.linalg.norm(sgd(X, y, eta, decay) - best)
    label = "giảm dần" if decay else "cố định"
    print(f"eta = {eta} {label}: cách nghiệm {distance:.4f}")
```

```output
eta = 0.1 cố định: cách nghiệm 0.0985
eta = 0.01 cố định: cách nghiệm 0.0051
eta = 0.1 giảm dần: cách nghiệm 0.0026
```

Với learning rate cố định, SGD không dừng ở đáy mà rung quanh nó, và $\eta$ càng lớn thì rung càng mạnh. Vì vậy hầu như mọi công thức huấn luyện đều có **learning rate schedule**, tức lịch giảm learning rate theo thời gian.

## Bẫy thường gặp trong production

### Quên chuẩn hóa đặc trưng

```python title="Condition number trước và sau khi chuẩn hóa"
import numpy as np

rng = np.random.default_rng(0)
area = rng.normal(80, 20, size=500)  # m2
rooms = rng.normal(3, 1, size=500)  # số phòng
X = np.stack([area, rooms], axis=1)  # shape: (500, 2)
X = X - X.mean(axis=0)  # đã trừ trung bình ở cả hai trường hợp

for name, data in (("gốc", X), ("chuẩn hóa", X / X.std(axis=0))):
    hessian = 2 / len(data) * data.T @ data  # Hessian của MSE, (2, 2)
    low, high = np.linalg.eigvalsh(hessian)  # sắp xếp tăng dần
    print(f"{name}: kappa = {high / low:.1f}, eta tối đa = {2 / high:.4f}")
```

```output
gốc: kappa = 467.1, eta tối đa = 0.0024
chuẩn hóa: kappa = 1.0, eta tối đa = 0.9947
```

Chỉ hai cột lệch thang đo 20 lần đã cho $\kappa$ hơn 400, và learning rate phải nhỏ đi hàng trăm lần. Dấu hiệu: loss giảm rất chậm, nhưng cứ tăng $\eta$ là phân kỳ.

### Dùng L2 với Adam mà tưởng là weight decay

**Weight decay** là co trọng số nhỏ lại một chút ở mỗi bước, giúp mô hình bớt học vẹt. Với SGD, việc này giống hệt cộng thêm $\lambda\boldsymbol{\theta}$ vào gradient. Với Adam thì không: phần cộng thêm bị chia cho $\sqrt{\hat{\mathbf{v}}_t}$, nên tham số nào có gradient lớn lại được co *ít* hơn. **AdamW** tách riêng việc co trọng số ra. Trong PyTorch, hãy dùng `torch.optim.AdamW` thay vì `torch.optim.Adam(weight_decay=...)`.

### Lưu mô hình mà không lưu optimizer

Adam giữ $\mathbf{m}$, $\mathbf{v}$ và số bước $t$. Nếu chỉ lưu trọng số thì khi huấn luyện tiếp, ba thứ này về 0 và loss thường vọt lên trong vài trăm bước. Hãy lưu cả `optimizer.state_dict()` lẫn trạng thái của lịch learning rate. Adam cần thêm bộ nhớ bằng **hai lần** mô hình, nhớ tính trước.

### Đổi batch size mà giữ nguyên learning rate

Chuyển từ 1 GPU sang 8 GPU thường làm batch tăng 8 lần, nên số bước mỗi epoch giảm 8 lần. Giữ nguyên $\eta$ thì mô hình đi được quãng đường ngắn hơn nhiều. Quy tắc kinh nghiệm: với SGD, tăng $\eta$ theo cùng tỉ lệ. Với Adam, nhiều người chỉ tăng theo căn bậc hai. Cả hai chỉ là điểm bắt đầu, vẫn phải thử lại vài giá trị quanh đó.

### Một batch xấu phá hỏng cả lần chạy

Một batch có dữ liệu bất thường cho gradient lớn gấp nghìn lần, và một bước là đủ để mô hình văng đi rất xa. **Gradient clipping** rút ngắn gradient về độ dài tối đa $c$ mà giữ nguyên hướng: $\mathbf{g} \leftarrow \mathbf{g} \cdot \min(1,\; c / \lVert \mathbf{g} \rVert_2)$. Nhớ ghi lại độ dài gradient *trước khi* cắt. Nếu gần như bước nào cũng bị cắt thì vấn đề nằm ở learning rate, không phải ở vài batch lẻ.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "loss-tang-luy-thua",
    "prompt": "Loss của bạn qua các bước là 2,1; 2,6; 3,9; 7,8; 21; `nan`. Việc đầu tiên nên làm là gì?",
    "options": [
      { "text": "Giảm learning rate khoảng 10 lần rồi chạy lại", "explanation": "Đúng. Loss tăng ngày càng nhanh ngay từ đầu là dấu hiệu $\\eta$ vượt ngưỡng $2/\\lambda_{\\mathrm{max}}$. Giảm mạnh để xác nhận, rồi mới tăng dần để tìm giá trị tốt.", "correct": true },
      { "text": "Tăng số epoch để mô hình có thời gian học tiếp", "explanation": "Mỗi bước đều đi xa đáy hơn thì chạy lâu chỉ làm loss lớn hơn." },
      { "text": "Đổi sang mô hình lớn hơn để khớp được dữ liệu", "explanation": "Mô hình lớn hơn không chữa được bước đi quá dài." },
      { "text": "Thêm dữ liệu để các bước đi đỡ dao động", "explanation": "Dữ liệu nhiều hơn không đổi được ngưỡng ổn định. Ở đây chính loss trên dữ liệu huấn luyện đang nổ." }
    ]
  },
  {
    "id": "adam-lr-sgd",
    "prompt": "Mô hình chạy tốt với SGD ở $\\eta = 0{,}1$. Bạn đổi sang Adam, giữ nguyên $\\eta = 0{,}1$, và loss dao động mạnh ngay từ đầu. Vì sao?",
    "options": [
      { "text": "Adam cần gradient của toàn bộ dữ liệu, dùng mini-batch thì sẽ dao động", "explanation": "Adam được thiết kế cho gradient ước lượng từ mini-batch và là lựa chọn phổ biến nhất cho Transformer." },
      { "text": "Adam chia gradient cho độ lớn của nó, nên bước nào cũng dài cỡ $\\eta$", "explanation": "Đúng. Với SGD, gradient cỡ 0,001 cho bước 0,0001. Với Adam, cùng tham số đó bước tới gần 0,1. Vì vậy Adam thường bắt đầu quanh $10^{-3}$ hoặc nhỏ hơn.", "correct": true },
      { "text": "Bias correction làm các bước đầu quá dài, tắt nó đi là hết", "explanation": "Tắt đi thì bước đầu tiên còn dài gấp khoảng 3 lần, dao động nặng thêm." }
    ]
  },
  {
    "id": "epoch-buoc",
    "prompt": "Có 60.000 ảnh, batch size 128, huấn luyện 10 epoch. Khoảng bao nhiêu lần cập nhật tham số?",
    "options": [
      { "text": "10 lần, mỗi epoch một lần", "explanation": "Đó là khi dùng toàn bộ dữ liệu cho mỗi bước. Với mini-batch, mỗi batch là một lần cập nhật." },
      { "text": "Khoảng 4.700 lần", "explanation": "Đúng. $60\\,000 / 128 \\approx 469$ bước mỗi epoch, nhân 10 epoch.", "correct": true },
      { "text": "600.000 lần, mỗi ảnh mỗi epoch một lần", "explanation": "Đó là khi batch size bằng 1." }
    ]
  },
  {
    "id": "loss-phang",
    "prompt": "Loss đứng yên ở mức cao suốt 2.000 bước, độ lớn của gradient rất nhỏ, rồi đột nhiên loss giảm mạnh. Giải thích nào hợp lý nhất?",
    "options": [
      { "text": "Mô hình đã tới đáy thấp nhất, sau đó tìm được đáy còn thấp hơn", "explanation": "Không có gì thấp hơn đáy thấp nhất, nên hai vế mâu thuẫn nhau." },
      { "text": "Learning rate quá lớn", "explanation": "Quá lớn thì loss dao động hoặc nổ, và gradient thường lớn chứ không nhỏ." },
      { "text": "Mô hình đi qua vùng phẳng quanh một yên ngựa rồi thoát ra", "explanation": "Đúng. Quanh yên ngựa, gradient gần 0 theo mọi hướng. Phần đi theo hướng xuống lớn dần theo cấp số nhân, nên mất nhiều bước mới lộ ra rồi giảm rất nhanh.", "correct": true },
      { "text": "Dữ liệu bị xáo trộn sai thứ tự", "explanation": "Thứ tự dữ liệu có thể gây dao động theo từng epoch, nhưng không làm gradient nhỏ suốt hàng nghìn bước." }
    ]
  }
]
```

### Bài tập

Lịch learning rate phổ biến nhất khi huấn luyện Transformer có hai đoạn. **Warmup** (khởi động): tăng đều từ gần 0 lên $\eta_{\mathrm{max}}$ trong $W$ bước đầu. **Cosine decay**: sau đó giảm theo nửa hình sóng cosine về $\eta_{\mathrm{min}}$ ở bước cuối:

$$
\eta_t = \eta_{\mathrm{min}} + \frac{1}{2}(\eta_{\mathrm{max}} - \eta_{\mathrm{min}})\left(1 + \cos\!\left(\pi\, \frac{t - W}{T - 1 - W}\right)\right),
\qquad t \ge W
$$

- $T$: tổng số bước, đánh số từ $t = 0$ tới $T - 1$. Mọi đại lượng đều là một con số.

Viết hàm `learning_rate(t, total, warmup, peak, floor)`. Yêu cầu: ở bước $t = 0$ learning rate phải **lớn hơn 0** (nếu không thì phí mất một bước), đạt đúng `peak` tại $t = W$, và đúng `floor` tại bước cuối.

````solution title="Lời giải"
Trong giai đoạn warmup, dùng $\eta_t = \eta_{\mathrm{max}}\,(t + 1)/(W + 1)$. Bước đầu bằng $\eta_{\mathrm{max}}/(W + 1) > 0$, và nếu kéo dài tới $t = W$ thì đúng bằng $\eta_{\mathrm{max}}$, nối liền với giai đoạn cosine.

```python title="Warmup và cosine decay"
import math


def learning_rate(
    t: int, total: int, warmup: int, peak: float, floor: float = 0.0
) -> float:
    """Learning rate ở bước t, với t chạy từ 0 tới total - 1."""
    if not 0 <= warmup < total - 1:
        raise ValueError("cần 0 <= warmup < total - 1")
    if t < warmup:  # tăng tuyến tính, không bắt đầu từ 0
        return peak * (t + 1) / (warmup + 1)
    progress = (t - warmup) / (total - 1 - warmup)  # chạy từ 0 tới 1
    return floor + 0.5 * (peak - floor) * (1 + math.cos(math.pi * progress))


settings = {"total": 101, "warmup": 10, "peak": 1e-3, "floor": 1e-5}
for t in (0, 5, 10, 55, 100):
    value = learning_rate(t, **settings)
    bar = "#" * round(value / settings["peak"] * 30)  # vẽ nhanh bằng chữ
    print(f"t = {t:3d}  eta = {value:.2e}  {bar}".rstrip())
```

```output
t =   0  eta = 9.09e-05  ###
t =   5  eta = 5.45e-04  ################
t =  10  eta = 1.00e-03  ##############################
t =  55  eta = 5.05e-04  ###############
t = 100  eta = 1.00e-05
```

Warmup cần thiết vì ở những bước đầu, $\mathbf{v}_t$ của Adam mới dựa trên vài gradient nên cỡ bước chưa đáng tin, trong khi trọng số ngẫu nhiên cho gradient lớn và thay đổi nhanh. Bước nhỏ ở giai đoạn này giúp tránh bị đẩy tới một vùng xấu.
````

Luyện thêm:

- [Bộ đề gradient descent](/problems/gradient-descent): đi từng bước bằng tay, tìm ngưỡng phân kỳ, bước đầu của Adam.
- [Gradient descent cho hồi quy](/practice/gradient-descent-hoi-quy) và [một bước Adam](/practice/adam-mot-buoc): viết code, máy chấm.

Bạn đã có đại số tuyến tính, giải tích và tối ưu. Phần còn lại của Module 1 nói về sự không chắc chắn, bắt đầu từ thứ rất đời thường: [đếm và xác suất](/lesson/dem-va-xac-suat-co-ban).
