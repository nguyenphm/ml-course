## Trực giác

Một đường ống có hai van A và B, và hai van phải luôn cùng trạng thái. Cùng mở thì nước chảy, cùng đóng thì hệ thống nghỉ. Nếu chỉ một van mở, áp suất dồn lại và đường ống hỏng. Bạn có dữ liệu cảm biến của hai van và muốn dự đoán sự cố.

| Van A | Van B | Sự cố |
|---|---|---|
| 0 | 0 | 0 |
| 1 | 1 | 0 |
| 1 | 0 | 1 |
| 0 | 1 | 1 |

Bài toán chỉ có bốn dòng, nhưng [hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy) không giải được. Mô hình đó cộng bằng chứng từ từng van: mở A làm nguy cơ tăng hoặc giảm một lượng cố định, bất kể B thế nào. Ở đây thì ảnh hưởng của A **đảo chiều** tùy theo B. Đây là bài toán **XOR**, và không đường thẳng nào tách được hai lớp.

Một kỹ sư sẽ tự tạo thêm hai đặc trưng: "A mở mà B đóng" và "B mở mà A đóng". Có hai cột này thì bài toán trở nên dễ, chỉ cần cộng chúng lại. Vấn đề là với ảnh, âm thanh hay văn bản, không ai biết phải tạo đặc trưng nào.

**Mạng nơ-ron** (neural network) để mô hình tự tìm các đặc trưng trung gian đó. Nó gồm hai ý:

1. Xếp nhiều hồi quy logistic thành lớp. Đầu ra của lớp trước là đặc trưng cho lớp sau.
2. Chỉ có loss ở cuối mạng, nhưng vẫn phải biết từng trọng số ở lớp đầu cần tăng hay giảm. **Backpropagation** (lan truyền ngược) trả lời câu hỏi này cho mọi trọng số, chỉ với một lượt đi ngược.

## Nền tảng toán học

### Một lớp, viết cho cả batch

Một **neuron** lấy tổng có trọng số của đầu vào rồi đưa qua một **activation function** (hàm kích hoạt) phi tuyến $\phi$. Xếp $m$ neuron cạnh nhau, mỗi neuron là một cột của ma trận trọng số, ta được một lớp. Mạng có một lớp ẩn, gọi là **multilayer perceptron** (MLP), tính như sau:

$$
\begin{aligned}
\mathbf{Z}_1 &= \mathbf{X}\mathbf{W}_1 + \mathbf{b}_1^\top,
& \mathbf{H} &= \phi(\mathbf{Z}_1) \\
\mathbf{Z}_2 &= \mathbf{H}\mathbf{W}_2 + \mathbf{b}_2^\top,
& \mathbf{P} &= \operatorname{softmax}(\mathbf{Z}_2)
\end{aligned}
\tag{1}
$$

- $\mathbf{X}$: $(n \times d)$, mỗi hàng là một mẫu.
- $\mathbf{W}_1$: $(d \times m)$, $\mathbf{b}_1$: $(m)$. $\mathbf{Z}_1$ và $\mathbf{H}$: $(n \times m)$.
- $\mathbf{W}_2$: $(m \times K)$, $\mathbf{b}_2$: $(K)$. $\mathbf{Z}_2$ và $\mathbf{P}$: $(n \times K)$.
- $\phi$ áp dụng riêng cho từng phần tử, nên không đổi shape. Số $m$ là **độ rộng** của lớp ẩn, do bạn chọn.

Dòng thứ hai chính là softmax regression của bài 2.2, chỉ thay đặc trưng $\mathbf{X}$ bằng $\mathbf{H}$. Lớp ẩn làm phần việc mà kỹ sư đường ống đã làm bằng tay.

Số tham số là $(d + 1)m + (m + 1)K$. Với ảnh $8 \times 8$ ($d = 64$), $m = 32$ và $K = 10$, con số đó là $65 \cdot 32 + 33 \cdot 10 = 2410$.

### Vì sao cần phi tuyến

Bỏ $\phi$ khỏi (1) và thay $\mathbf{H} = \mathbf{Z}_1$ vào dòng dưới:

$$
\mathbf{Z}_2 = (\mathbf{X}\mathbf{W}_1 + \mathbf{b}_1^\top)\mathbf{W}_2 + \mathbf{b}_2^\top
= \mathbf{X}\underbrace{(\mathbf{W}_1\mathbf{W}_2)}_{(d \times K)}
+ \underbrace{(\mathbf{b}_1^\top\mathbf{W}_2 + \mathbf{b}_2^\top)}_{(1 \times K)}
\tag{2}
$$

Hai lớp tuyến tính gộp lại thành đúng một lớp tuyến tính. Xếp một trăm lớp cũng vậy. Phi tuyến là thứ khiến chiều sâu có ý nghĩa.

| Hàm | Công thức | Đạo hàm | Dùng ở đâu |
|---|---|---|---|
| Sigmoid | $1 / (1 + e^{-z})$ | $\sigma(z)(1 - \sigma(z))$, tối đa 0,25 | Đầu ra nhị phân, các cổng của LSTM |
| Tanh | $\tanh z$ | $1 - \tanh^2 z$, tối đa 1 | RNN, LSTM |
| ReLU | $\max(0, z)$ | 1 nếu $z > 0$, 0 nếu $z < 0$ | Lựa chọn mặc định cho lớp ẩn |
| GELU | $z\,\Phi(z)$ | gần giống ReLU nhưng trơn | Transformer |

- $z$: vô hướng. $\Phi$ là hàm phân phối tích lũy của Gaussian chuẩn.

**ReLU** (rectified linear unit) rẻ và không bị phẳng ở phía dương, nên gradient đi qua nguyên vẹn. Sigmoid và tanh phẳng ở cả hai đầu. Khi $\lvert z \rvert$ lớn, đạo hàm gần 0 và neuron gần như ngừng học. Hiện tượng đó gọi là **bão hòa** (saturation).

### Giải XOR bằng tay

Với hai neuron ReLU, đặt $h_1 = \operatorname{ReLU}(x_1 - x_2)$ và $h_2 = \operatorname{ReLU}(x_2 - x_1)$. Đó đúng là hai đặc trưng "chỉ A mở" và "chỉ B mở". Bốn điểm dữ liệu biến thành:

| $(x_1, x_2)$ | $(h_1, h_2)$ | $h_1 + h_2 - 0.5$ | Dự đoán |
|---|---|---|---|
| $(0, 0)$ | $(0, 0)$ | $-0.5$ | 0 |
| $(1, 1)$ | $(0, 0)$ | $-0.5$ | 0 |
| $(1, 0)$ | $(1, 0)$ | $0.5$ | 1 |
| $(0, 1)$ | $(0, 1)$ | $0.5$ | 1 |

Trong không gian của $\mathbf{H}$, một đường thẳng là đủ. Lớp ẩn **bẻ cong không gian** để lớp cuối chỉ còn một việc dễ. Định lý **universal approximation** nói rằng một lớp ẩn đủ rộng xấp xỉ được mọi hàm liên tục trên miền bị chặn. Định lý không nói cần bao nhiêu neuron, và cũng không hứa gradient descent sẽ tìm ra trọng số tốt. Trên thực tế, mạng sâu thường cần ít tham số hơn mạng nông và rộng.

### Computational graph

Để tính gradient một cách máy móc, hãy vẽ lượt tính xuôi thành **computational graph** (đồ thị tính toán). Mỗi nút là một giá trị, mỗi cạnh nối đầu vào của một phép tính với kết quả của nó. Lượt ngược đi từ loss về đầu đồ thị, và ở mỗi nút chỉ cần một quy tắc của [chain rule](/lesson/dao-ham-gradient-chain-rule):

> gradient tại đầu vào = đạo hàm cục bộ × gradient tại đầu ra

Nếu một nút được dùng ở nhiều nơi, ta cộng các gradient chảy về nó. Mỗi phép tính chỉ cần biết đạo hàm của chính mình, không cần biết phần còn lại của mạng. Nhờ vậy, PyTorch tính được gradient cho mạng có cấu trúc bất kỳ.

### Backpropagation cho MLP

Gọi $\boldsymbol{\Delta}_l$ là gradient của loss theo $\mathbf{Z}_l$. Với softmax và cross-entropy, bài 2.2 đã cho sẵn gradient ở lớp cuối. Từ đó đi ngược:

$$
\begin{aligned}
\boldsymbol{\Delta}_2 &= \tfrac{1}{n}(\mathbf{P} - \mathbf{Y}) \\
\frac{\partial \mathcal{L}}{\partial \mathbf{W}_2} &= \mathbf{H}^\top \boldsymbol{\Delta}_2,
\qquad
\frac{\partial \mathcal{L}}{\partial \mathbf{b}_2} = \boldsymbol{\Delta}_2^\top \mathbf{1} \\
\boldsymbol{\Delta}_1 &= (\boldsymbol{\Delta}_2 \mathbf{W}_2^\top) \odot \phi'(\mathbf{Z}_1) \\
\frac{\partial \mathcal{L}}{\partial \mathbf{W}_1} &= \mathbf{X}^\top \boldsymbol{\Delta}_1,
\qquad
\frac{\partial \mathcal{L}}{\partial \mathbf{b}_1} = \boldsymbol{\Delta}_1^\top \mathbf{1}
\end{aligned}
\tag{3}
$$

- $\mathbf{Y}$: $(n \times K)$ là nhãn one-hot. $\boldsymbol{\Delta}_2$: $(n \times K)$, $\boldsymbol{\Delta}_1$: $(n \times m)$.
- $\mathbf{1}$: $(n)$ là vector toàn số 1, nên nhân với nó là cộng dọc theo batch.
- $\odot$ là nhân từng phần tử.

Kiểm tra shape của hai dòng khó nhất:

- $\mathbf{H}^\top \boldsymbol{\Delta}_2$: $(m \times n)(n \times K) = (m \times K)$, khớp $\mathbf{W}_2$.
- $\boldsymbol{\Delta}_2 \mathbf{W}_2^\top$: $(n \times K)(K \times m) = (n \times m)$, khớp $\mathbf{Z}_1$.

Đọc bằng lời: lỗi ở đầu ra được chia ngược cho từng neuron ẩn theo đúng trọng số nối giữa chúng, rồi bị chặn lại ở những neuron đang tắt. Gradient của một trọng số bằng **giá trị đi vào** nhân **lỗi ở đầu ra** của nó, cộng trên cả batch. Mạng sâu hơn chỉ lặp lại hai dòng cuối cho từng lớp.

### Chi phí

Lượt ngược thực hiện khoảng hai phép nhân ma trận cho mỗi phép nhân của lượt xuôi, nên một bước huấn luyện tốn khoảng ba lần một lần dự đoán. Nó cũng cần $\mathbf{X}$, $\mathbf{H}$ và $\mathbf{Z}_1$ của lượt xuôi. Vì phải giữ mọi giá trị trung gian, huấn luyện tốn bộ nhớ hơn dự đoán rất nhiều, và mức này tăng theo batch size. Lỗi hết bộ nhớ GPU thường đến từ đây chứ không phải từ bản thân trọng số.

## Trực quan hóa và video

![Bài toán XOR trong hai không gian. Trái: bốn điểm ở bốn góc hình vuông, hai lớp nằm chéo nhau nên không đường thẳng nào tách được. Phải: sau lớp ẩn ReLU, hai điểm lớp 0 trùng nhau tại gốc tọa độ, hai điểm lớp 1 nằm trên hai trục, và một đường thẳng tách được hai lớp.](/images/xor-khong-gian-an.svg)

Visualizer dưới đây chạy một mạng nhỏ gồm 2 đầu vào, 2 neuron ẩn và 1 đầu ra, cho đúng một mẫu. Nó viết theo vector cột, $\mathbf{z} = \mathbf{W}\mathbf{x} + \mathbf{b}$, nên $\mathbf{W}$ của nó là chuyển vị của $\mathbf{W}_1$ trong (1). Loss MSE ở đây là $(\hat{y} - y)^2$, không có hệ số $\frac{1}{2}$.

```visualizer
backprop-stepper
```

### Thử làm gì với visualizer này?

1. **Tính trước, bấm sau.** Chọn **Tanh và MSE** rồi đi hết lượt forward. Trước khi bấm Backward step, tự tính $\partial\mathcal{L}/\partial\hat{y} = 2(\hat{y} - y)$ và $\partial\mathcal{L}/\partial v_1$. Đối chiếu với các ô tham số: $\nabla v_1$ phải là khoảng $-0.636$. Sau đó bấm **Cập nhật trọng số** và xem loss đi từ 0,473 xuống bao nhiêu.
2. **Tìm chỗ gradient biến mất.** Chọn **ReLU chết** và đi hết lượt backward. Bốn trong chín gradient bằng 0. Vì sao cả $\nabla v_1$ cũng bằng 0, dù $v_1$ nằm **sau** neuron chết? Bấm cập nhật nhiều lần: neuron thứ nhất có sống lại được không?
3. **Chết và bão hòa khác nhau thế nào?** Chọn **Tanh bão hòa**. Ở đây $z_1 = 4.3$, nên $1 - h_1^2$ chỉ khoảng $0.0007$. So $\nabla w_{11}$ với $\nabla w_{21}$. Giảm dần $b_1$ từ 1 xuống $-3$ và xem gradient quay trở lại.

### Video tham khảo

```video
{
  "title": "Backpropagation, intuitively",
  "source": "3Blue1Brown, Neural networks",
  "youtubeId": "Ilg3gGewQ5U",
  "searchQuery": "3Blue1Brown backpropagation intuitively deep learning chapter 3"
}
```

```video
{
  "title": "The spelled-out intro to neural networks and backpropagation: building micrograd",
  "source": "Andrej Karpathy",
  "youtubeId": "VMj-3S1tku0",
  "searchQuery": "Andrej Karpathy spelled-out intro to neural networks and backpropagation building micrograd"
}
```

```video
{
  "title": "CS231n Lecture 4: Introduction to Neural Networks",
  "source": "Stanford University",
  "youtubeId": "d14TUNcbn1k",
  "searchQuery": "Stanford CS231n Lecture 4 Introduction to Neural Networks backpropagation"
}
```

## Code thực hành

### XOR: mô hình tuyến tính và lớp ẩn viết tay

```python title="Hai neuron ReLU giải được XOR"
import numpy as np
from sklearn.linear_model import LogisticRegression

X = np.array([[0, 0], [1, 1], [1, 0], [0, 1]], dtype=float)  # (4, 2)
y = np.array([0, 0, 1, 1])

linear = LogisticRegression().fit(X, y)
print("hồi quy logistic, p:", linear.predict_proba(X)[:, 1].round(2))

W1 = np.array([[1.0, -1.0], [-1.0, 1.0]])  # (2, 2), mỗi cột một neuron
H = np.maximum(0, X @ W1)  # đặc trưng ẩn, shape: (4, 2)
z = H @ np.array([1.0, 1.0]) - 0.5  # lớp cuối vẫn tuyến tính, (4,)
print("đặc trưng ẩn:", H.tolist())
print("mạng hai lớp:", (z > 0).astype(int), "| nhãn:", y)
```

```output
hồi quy logistic, p: [0.5 0.5 0.5 0.5]
đặc trưng ẩn: [[0.0, 0.0], [0.0, 0.0], [1.0, 0.0], [0.0, 1.0]]
mạng hai lớp: [0 0 1 1] | nhãn: [0 0 1 1]
```

Hồi quy logistic trả về 0,5 cho mọi mẫu: nó không tìm được gì để cộng. Lớp cuối của mạng cũng chỉ là một phép cộng, nhưng làm việc trên đặc trưng tốt hơn.

### MLP và backpropagation bằng NumPy

```python title="Công thức (1) và (3), kèm gradient check"
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

Params = dict[str, np.ndarray]


def init(d: int, m: int, K: int, rng: np.random.Generator) -> Params:
    """Trọng số ngẫu nhiên nhỏ, bias bằng 0."""
    return {
        "W1": rng.normal(0, np.sqrt(2 / d), (d, m)),
        "b1": np.zeros(m),
        "W2": rng.normal(0, np.sqrt(2 / m), (m, K)),
        "b2": np.zeros(K),
    }


def forward(p: Params, X: np.ndarray) -> tuple[np.ndarray, ...]:
    """Công thức (1), dừng ở logit. Trả về cả giá trị trung gian."""
    Z1 = X @ p["W1"] + p["b1"]  # (n, d) @ (d, m) -> (n, m)
    H = np.maximum(0, Z1)  # ReLU, shape: (n, m)
    Z2 = H @ p["W2"] + p["b2"]  # (n, m) @ (m, K) -> (n, K)
    return Z1, H, Z2


def loss_and_grads(
    p: Params, X: np.ndarray, labels: np.ndarray
) -> tuple[float, Params]:
    """X: (n, d), labels: (n,) chứa số lớp."""
    n = len(X)
    Z1, H, Z2 = forward(p, X)
    shifted = Z2 - Z2.max(axis=1, keepdims=True)  # log-sum-exp trick
    log_p = shifted - np.log(np.exp(shifted).sum(axis=1, keepdims=True))
    loss = -log_p[np.arange(n), labels].mean()

    delta2 = np.exp(log_p)  # bắt đầu lượt ngược từ P
    delta2[np.arange(n), labels] -= 1  # P - Y
    delta2 /= n  # shape: (n, K)
    delta1 = (delta2 @ p["W2"].T) * (Z1 > 0)  # shape: (n, m)
    return float(loss), {
        "W2": H.T @ delta2,  # shape: (m, K)
        "b2": delta2.sum(axis=0),  # shape: (K,)
        "W1": X.T @ delta1,  # shape: (d, m)
        "b1": delta1.sum(axis=0),  # shape: (m,)
    }


X, labels = load_digits(return_X_y=True)  # X: (1797, 64)
X_train, X_test, y_train, y_test = train_test_split(
    X / 16, labels, test_size=0.25, random_state=0, stratify=labels
)
rng = np.random.default_rng(0)
params = init(64, 32, 10, rng)
print("số tham số:", sum(value.size for value in params.values()))

# Gradient check: nhích thử 5 phần tử ngẫu nhiên của mỗi tham số
_, grads = loss_and_grads(params, X_train[:50], y_train[:50])
worst, h = 0.0, 1e-5
for name, value in params.items():
    for index in rng.choice(value.size, 5):
        at = np.unravel_index(index, value.shape)
        original, sides = value[at], []
        for sign in (1, -1):
            value[at] = original + sign * h
            sides.append(loss_and_grads(params, X_train[:50],
                                        y_train[:50])[0])
        value[at] = original  # trả lại giá trị cũ
        numeric = (sides[0] - sides[1]) / (2 * h)
        worst = max(worst, abs(numeric - grads[name][at]))
print("gradient check, lệch dưới 1e-8:", worst < 1e-8)

for epoch in range(31):
    loss, _ = loss_and_grads(params, X_train, y_train)
    if epoch % 10 == 0:
        predicted = forward(params, X_test)[2].argmax(axis=1)
        accuracy = np.mean(predicted == y_test)
        print(f"epoch {epoch:2d}: loss {loss:.4f}, test {accuracy:.3f}")
    order = rng.permutation(len(X_train))  # xáo dữ liệu mỗi epoch
    for start in range(0, len(order), 32):  # mini-batch 32 mẫu
        batch = order[start : start + 32]
        _, grads = loss_and_grads(params, X_train[batch], y_train[batch])
        for name in params:
            params[name] -= 0.2 * grads[name]  # SGD
```

```output
số tham số: 2410
gradient check, lệch dưới 1e-8: True
epoch  0: loss 2.3178, test 0.124
epoch 10: loss 0.1756, test 0.947
epoch 20: loss 0.0774, test 0.958
epoch 30: loss 0.0433, test 0.969
```

Toàn bộ backpropagation chỉ gồm vài dòng, từ `delta2` tới `b1`. Trên cùng cách chia dữ liệu, softmax regression ở bài 2.2 đạt 0,964. Tập test có 450 ảnh, nên hơn 0,005 chỉ là hơn khoảng hai ảnh, chưa đủ để nói MLP tốt hơn. Ảnh $8 \times 8$ vốn đã gần tách được bằng mô hình tuyến tính. Lợi ích của lớp ẩn chỉ rõ khi quan hệ thật sự phi tuyến, như XOR ở trên.

### Đối chiếu với PyTorch

```python no-run title="Cùng trọng số, cùng gradient"
import numpy as np
import torch
import torch.nn.functional as F

rng = np.random.default_rng(0)
X, labels = rng.normal(size=(6, 4)), np.array([0, 2, 1, 1, 0, 2])
W1, b1 = rng.normal(size=(4, 5)), rng.normal(size=5)
W2, b2 = rng.normal(size=(5, 3)), rng.normal(size=3)

# Tự tính theo công thức (3)
Z1 = X @ W1 + b1  # shape: (6, 5)
H = np.maximum(0, Z1)
Z2 = H @ W2 + b2  # shape: (6, 3)
P = np.exp(Z2) / np.exp(Z2).sum(axis=1, keepdims=True)
delta2 = (P - np.eye(3)[labels]) / 6
delta1 = (delta2 @ W2.T) * (Z1 > 0)
manual = [X.T @ delta1, delta1.sum(0), H.T @ delta2, delta2.sum(0)]

# PyTorch chỉ cần lượt xuôi, lượt ngược là một dòng
tensors = [torch.tensor(v, requires_grad=True) for v in (W1, b1, W2, b2)]
w1, c1, w2, c2 = tensors
logits = torch.relu(torch.tensor(X) @ w1 + c1) @ w2 + c2
F.cross_entropy(logits, torch.tensor(labels)).backward()
for name, tensor, grad in zip(("W1", "b1", "W2", "b2"), tensors, manual):
    same = np.allclose(tensor.grad.numpy(), grad)
    print(f"{name}: shape {tuple(tensor.grad.shape)}, khớp: {same}")
```

```output
W1: shape (4, 5), khớp: True
b1: shape (5,), khớp: True
W2: shape (5, 3), khớp: True
b2: shape (3,), khớp: True
```

## Bẫy thường gặp trong production

### Khởi tạo mọi trọng số bằng 0

Với hồi quy logistic, bắt đầu từ 0 là bình thường. Với mạng nơ-ron thì không.

```python title="Mười sáu neuron nhưng chỉ như một"
import numpy as np
from sklearn.datasets import make_moons

X, y = make_moons(400, noise=0.15, random_state=0)  # X: (400, 2)
rng = np.random.default_rng(0)

for name, W in (("mọi trọng số 0,5", np.full((2, 16), 0.5)),
                ("ngẫu nhiên", rng.normal(0, 1, (2, 16)))):
    b, c = np.zeros(16), 0.0
    v = np.full(16, 0.5) if W[0, 0] == 0.5 else rng.normal(0, 0.3, 16)
    for _ in range(4000):
        H = np.tanh(X @ W + b)  # shape: (400, 16)
        error = (1 / (1 + np.exp(-(H @ v + c))) - y) / len(y)  # (400,)
        delta = error[:, None] * v * (1 - H**2)  # shape: (400, 16)
        v, c = v - H.T @ error, c - error.sum()  # learning rate bằng 1
        W, b = W - X.T @ delta, b - delta.sum(axis=0)
    accuracy = np.mean((np.tanh(X @ W + b) @ v + c > 0) == y)
    different = len(np.unique(W.round(6), axis=1).T)
    print(f"{name:16s}: {different:2d} neuron khác nhau, "
          f"train {accuracy:.3f}")
```

```output
mọi trọng số 0,5:  1 neuron khác nhau, train 0.887
ngẫu nhiên      : 16 neuron khác nhau, train 0.985
```

Các neuron giống hệt nhau nhận gradient giống hệt nhau, nên mãi mãi giống nhau. Lớp ẩn rộng 16 chỉ có giá trị như một neuron. Trường hợp mọi trọng số bằng đúng 0 còn tệ hơn: với ReLU, $\mathbf{H}$ và $\boldsymbol{\Delta}_1$ đều bằng 0, nên chỉ $\mathbf{b}_2$ được cập nhật. Khởi tạo ngẫu nhiên là để **phá đối xứng** (symmetry breaking). Chọn độ lớn bao nhiêu là chủ đề của [bài 3.3](/lesson/huan-luyen-mang-sau).

### Dead ReLU sau một bước quá dài

Một lần cập nhật quá mạnh có thể đẩy bias xuống sâu tới mức $z < 0$ với **mọi** mẫu. Từ đó neuron luôn trả về 0, gradient của nó luôn bằng 0, và nó không bao giờ quay lại.

```python title="Learning rate lớn giết neuron"
import numpy as np
from sklearn.datasets import load_digits

X, labels = load_digits(return_X_y=True)
X, Y = X / 16, np.eye(10)[labels]  # Y: (1797, 10), one-hot

for eta in (0.1, 1.0, 3.0):
    rng = np.random.default_rng(0)
    W1, b1 = rng.normal(0, np.sqrt(2 / 64), (64, 100)), np.zeros(100)
    W2, b2 = rng.normal(0, np.sqrt(2 / 100), (100, 10)), np.zeros(10)
    for _ in range(300):
        batch = rng.choice(len(X), 64)
        x, Z1 = X[batch], X[batch] @ W1 + b1
        H = np.maximum(0, Z1)
        Z2 = H @ W2 + b2
        P = np.exp(Z2 - Z2.max(axis=1, keepdims=True))
        P /= P.sum(axis=1, keepdims=True)
        delta2 = (P - Y[batch]) / 64
        delta1 = (delta2 @ W2.T) * (Z1 > 0)
        W2, b2 = W2 - eta * H.T @ delta2, b2 - eta * delta2.sum(axis=0)
        W1, b1 = W1 - eta * x.T @ delta1, b1 - eta * delta1.sum(axis=0)
    H = np.maximum(0, X @ W1 + b1)  # trên toàn bộ dữ liệu
    dead = np.mean((H > 0).sum(axis=0) == 0)  # chưa từng bật
    accuracy = np.mean((H @ W2 + b2).argmax(axis=1) == labels)
    print(f"eta = {eta}: neuron chết {dead:4.0%}, train {accuracy:.3f}")
```

```output
eta = 0.1: neuron chết   6%, train 0.959
eta = 1.0: neuron chết  16%, train 0.994
eta = 3.0: neuron chết 100%, train 0.100
```

Hãy ghi log tỉ lệ neuron không bật trên một batch lớn. Nếu tỉ lệ này tăng dần, giảm learning rate, thêm warmup, hoặc đổi sang Leaky ReLU hay GELU, những hàm có gradient khác 0 ở phía âm.

### Quên hàm kích hoạt

Viết `nn.Sequential(nn.Linear(64, 256), nn.Linear(256, 10))` không gây lỗi nào. Mô hình huấn luyện được, loss giảm, và số tham số trông ấn tượng. Nhưng theo (2), nó chỉ là softmax regression với nhiều tham số hơn. Dấu hiệu là tăng độ rộng hay độ sâu mà kết quả không nhúc nhích. Hãy luôn so mạng với một baseline tuyến tính. Nếu hai bên bằng nhau, in mô hình ra và đọc từng lớp.

### Đặt ReLU ở lớp cuối

ReLU sau lớp cuối làm mọi logit không âm. Với phân loại nhị phân, xác suất không bao giờ xuống dưới 0,5. Với hồi quy, mô hình không dự đoán được số âm, và mẫu nào có $z < 0$ sẽ không có gradient. Lớp cuối nên trả về logit hoặc giá trị thô, rồi để hàm loss lo phần còn lại.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "sau-hon-khong-tot-hon",
    "prompt": "Bạn tăng mạng từ 2 lên 6 lớp `nn.Linear`, mỗi lớp rộng 512. Accuracy train và validation không đổi một chút nào, và đúng bằng softmax regression. Kiểm tra gì đầu tiên?",
    "options": [
      { "text": "Giữa các lớp `nn.Linear` có hàm kích hoạt hay không", "explanation": "Đúng. Không có phi tuyến thì tích của 6 ma trận vẫn là một ma trận, nên mô hình tương đương softmax regression. Trùng khớp với baseline tuyến tính là dấu hiệu rất đặc trưng.", "correct": true },
      { "text": "Dữ liệu có đủ nhiều cho 6 lớp hay không", "explanation": "Thiếu dữ liệu làm train cao còn validation thấp. Ở đây chính accuracy train cũng không tăng dù số tham số tăng mạnh." },
      { "text": "Learning rate có quá lớn hay không", "explanation": "Learning rate quá lớn gây dao động hoặc `nan`. Nó khó cho kết quả trùng với mô hình tuyến tính." }
    ]
  },
  {
    "id": "gradient-lop-an-bang-0",
    "prompt": "Trong mạng (1) dùng ReLU, cột thứ 7 của gradient $\\partial\\mathcal{L}/\\partial\\mathbf{W}_1$ bằng 0 với batch này nhưng khác 0 với batch sau. Điều gì đang xảy ra?",
    "options": [
      { "text": "Neuron 7 đã chết và cần khởi tạo lại", "explanation": "Neuron chết có gradient bằng 0 với **mọi** batch. Batch sau có gradient nghĩa là vẫn có mẫu làm nó bật." },
      { "text": "Không mẫu nào trong batch này làm neuron 7 có $z > 0$, đây là chuyện bình thường", "explanation": "Đúng. $\\boldsymbol{\\Delta}_1$ bị nhân với $\\phi'(\\mathbf{Z}_1)$, nên cột ứng với neuron đang tắt bằng 0. Neuron vẫn học được từ các batch khác.", "correct": true },
      { "text": "Đầu vào thứ 7 bằng 0 trong cả batch", "explanation": "Đầu vào bằng 0 làm một **hàng** của gradient bằng 0, vì hàng ứng với đặc trưng còn cột ứng với neuron." },
      { "text": "Loss đã đạt cực tiểu theo neuron 7", "explanation": "Khi đó gradient ở batch sau cũng phải gần 0. Giá trị đúng bằng 0 đến từ ReLU đang tắt." }
    ]
  },
  {
    "id": "het-bo-nho",
    "prompt": "Mô hình 50 triệu tham số `float32` chiếm khoảng 200 MB. Dự đoán với batch 256 chạy tốt trên GPU 8 GB, nhưng huấn luyện với cùng batch thì hết bộ nhớ. Giải thích nào đúng nhất?",
    "options": [
      { "text": "Lượt ngược cần nạp thêm một bản dữ liệu vào GPU", "explanation": "Lượt ngược dùng lại đúng batch đã có. Một batch đầu vào cũng thường nhỏ so với phần còn lại." },
      { "text": "Gradient của 50 triệu tham số chiếm hết 8 GB", "explanation": "Gradient có cùng kích thước với tham số, tức chỉ thêm 200 MB. Kể cả hai trạng thái của Adam, tổng mới khoảng 800 MB." },
      { "text": "Huấn luyện phải giữ giá trị trung gian của mọi lớp cho lượt ngược, và phần này tỉ lệ với batch size", "explanation": "Đúng. Công thức (3) cần $\\mathbf{X}$, $\\mathbf{H}$ và $\\mathbf{Z}_1$. Khi dự đoán, chúng được bỏ ngay sau khi dùng. Giảm batch size, dùng mixed precision hoặc gradient checkpointing đều nhắm vào phần này.", "correct": true }
    ]
  },
  {
    "id": "gradient-check-lech",
    "prompt": "Gradient check của bạn khớp ở $\\mathbf{W}_2$ và $\\mathbf{b}_2$, nhưng lệch hẳn ở $\\mathbf{W}_1$ và $\\mathbf{b}_1$. Lỗi có khả năng nằm ở đâu nhất?",
    "options": [
      { "text": "Ở công thức $\\boldsymbol{\\Delta}_2$", "explanation": "$\\boldsymbol{\\Delta}_2$ dùng để tính cả $\\mathbf{W}_2$ và $\\mathbf{b}_2$. Nếu nó sai thì hai gradient này cũng phải sai." },
      { "text": "Ở bước tính $\\boldsymbol{\\Delta}_1$, ví dụ thiếu $\\phi'(\\mathbf{Z}_1)$", "explanation": "Đúng. Đi ngược từ loss, mọi thứ tới lớp 2 đều đúng, còn hai gradient sai cùng dùng chung $\\boldsymbol{\\Delta}_1$. Thứ tự của lượt ngược cho biết phải tìm lỗi ở đâu.", "correct": true },
      { "text": "Ở lượt xuôi", "explanation": "Sai phân số dùng chính lượt xuôi đó làm chuẩn. Lượt xuôi có sai so với ý định của bạn thì hai cách tính gradient vẫn khớp nhau." }
    ]
  }
]
```

### Bài tập

Viết một autograd tí hon cho số vô hướng. Class `Value` giữ một số, gradient của nó và cách truyền gradient về các đầu vào.

1. Hỗ trợ `+`, `*` và `tanh`. Hàm `backward()` phải đi ngược đồ thị sao cho một nút chỉ được xử lý khi mọi nơi dùng nó đã xử lý xong.
2. Kiểm tra với $f = a \cdot a + a$ tại $a = 3$. Đáp án là $f' = 2a + 1 = 7$.
3. Dựng lại preset **Tanh và MSE** của visualizer và so các gradient.

````solution title="Lời giải"
Hai điểm dễ sai. Thứ nhất, gradient phải **cộng dồn** bằng `+=`, vì $a$ được dùng ba lần trong $f$. Thứ hai, thứ tự duyệt là **thứ tự topo đảo ngược**: nếu xử lý một nút trước khi nhận đủ gradient, nó sẽ truyền đi một con số thiếu.

```python title="Autograd trong bốn mươi dòng"
import math
from collections.abc import Callable


class Value:
    """Một nút trong computational graph."""

    def __init__(self, data: float, parents: tuple = ()) -> None:
        self.data, self.parents = data, parents
        self.grad = 0.0
        self.push: Callable[[], None] = lambda: None  # nút lá: không làm gì

    def __add__(self, other: "Value") -> "Value":
        out = Value(self.data + other.data, (self, other))

        def push() -> None:  # đạo hàm cục bộ của phép cộng là 1
            self.grad += out.grad
            other.grad += out.grad

        out.push = push
        return out

    def __mul__(self, other: "Value") -> "Value":
        out = Value(self.data * other.data, (self, other))

        def push() -> None:  # đạo hàm theo thừa số này là thừa số kia
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad

        out.push = push
        return out

    def tanh(self) -> "Value":
        out = Value(math.tanh(self.data), (self,))

        def push() -> None:
            self.grad += (1 - out.data**2) * out.grad

        out.push = push
        return out

    def backward(self) -> None:
        order, seen = [], set()

        def visit(node: "Value") -> None:
            """Thêm nút vào danh sách sau khi đã thêm mọi đầu vào."""
            if node not in seen:
                seen.add(node)
                for parent in node.parents:
                    visit(parent)
                order.append(node)

        visit(self)
        self.grad = 1.0  # đạo hàm của loss theo chính nó
        for node in reversed(order):
            node.push()


a = Value(3.0)
(a * a + a).backward()
print("f'(3) =", a.grad)

names = ("w11", "w12", "b1", "w21", "w22", "b2", "v1", "v2", "c")
numbers = (0.6, -0.4, 0.1, -0.3, 0.8, 0.2, 0.9, -0.7, 0.1)
p = {name: Value(number) for name, number in zip(names, numbers)}
x1, x2 = Value(1.0), Value(0.5)
h1 = (p["w11"] * x1 + p["w12"] * x2 + p["b1"]).tanh()
h2 = (p["w21"] * x1 + p["w22"] * x2 + p["b2"]).tanh()
error = p["v1"] * h1 + p["v2"] * h2 + p["c"] + Value(-1.0)  # y_hat - y
loss = error * error
loss.backward()
print(f"loss = {loss.data:.3f}")
for name in ("w11", "w22", "v1", "c"):
    print(f"gradient theo {name}: {p[name].grad:.3f}")
```

```output
f'(3) = 7.0
loss = 0.473
gradient theo w11: -0.974
gradient theo w22: 0.441
gradient theo v1: -0.636
gradient theo c: -1.376
```

`error * error` dùng cùng một nút hai lần, nên quy tắc cộng dồn tự cho ra $2(\hat{y} - y)$. Autograd của PyTorch hoạt động theo đúng nguyên lý này, chỉ khác là mỗi nút giữ một tensor và chạy trên GPU.
````

### Mang theo sang bài sau

- Lớp ẩn học đặc trưng, lớp cuối là hồi quy tuyến tính hoặc softmax quen thuộc. Phi tuyến là bắt buộc.
- Backpropagation đi từ loss về: gradient của trọng số bằng đầu vào nhân với lỗi ở đầu ra.
- Khởi tạo ngẫu nhiên, theo dõi neuron chết, và gradient check mỗi khi tự viết đạo hàm.

Tự viết lượt ngược cho từng kiến trúc mới thì chậm và dễ sai. Bài [PyTorch: tensor, autograd và training loop](/lesson/pytorch-va-training-loop) giao việc đó cho thư viện, để bạn tập trung vào vòng lặp huấn luyện.
