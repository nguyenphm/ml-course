## Trực giác

Một đường ống có hai van A và B. Hai van phải luôn cùng trạng thái: cùng mở thì nước chảy, cùng đóng thì máy nghỉ. Chỉ một van mở thì áp suất dồn lại và ống nổ. Bạn có dữ liệu của hai van và muốn đoán sự cố:

| Van A | Van B | Sự cố |
|---|---|---|
| đóng (0) | đóng (0) | không |
| mở (1) | mở (1) | không |
| mở (1) | đóng (0) | **có** |
| đóng (0) | mở (1) | **có** |

Chỉ bốn dòng, một em bé cũng nhìn ra. Vậy mà [hồi quy logistic](/lesson/hoi-quy-logistic-va-cross-entropy) bó tay. Nó chỉ biết cộng điểm cho từng van: "A mở thì cộng thêm từng này". Còn ở đây, A mở là tốt hay xấu lại **tùy vào B**. Bài toán này nổi tiếng với tên **XOR**.

Người kỹ sư giải rất nhanh bằng cách tự nghĩ thêm hai cột: "chỉ A mở" và "chỉ B mở". Có hai cột này rồi thì cộng điểm là xong. Rắc rối là với ảnh, giọng nói hay văn bản thì chẳng ai biết phải nghĩ ra cột nào.

**Mạng nơ-ron** (neural network) để máy tự nghĩ ra các cột trung gian đó. Chỉ có hai ý:

1. **Xếp nhiều hồi quy logistic thành lớp.** Kết quả của lớp trước là cột đầu vào của lớp sau.
2. **Chia trách nhiệm.** Khi đoán sai, phải biết từng trọng số trong mạng góp bao nhiêu vào lỗi. **Backpropagation** (lan truyền ngược) làm việc này cho mọi trọng số, chỉ trong một lượt đi từ cuối về đầu.

```video
{
  "title": "Tất tần tật về Neural Network trong 12 phút",
  "source": "Việt Nguyễn AI",
  "youtubeId": "sWPNm_GhhCA",
  "searchQuery": "Việt Nguyễn AI Tất tần tật về Neural Network trong 12 phút",
  "length": "14:34",
  "lang": "vi",
  "note": "Mạng nơ-ron trong 15 phút tiếng Việt: neuron, lớp, hàm kích hoạt."
}
```

## Nền tảng toán học

### Một neuron, rồi một lớp

Một **neuron** làm hai việc: cộng điểm các đầu vào (như hồi quy tuyến tính), rồi đưa tổng qua một hàm cong gọi là **activation function** (hàm kích hoạt), ký hiệu $\phi$ (đọc "phi"). Nhiều neuron cùng nhìn một đầu vào thì thành một **lớp**.

Mạng đơn giản nhất có một lớp ở giữa, gọi là **lớp ẩn**. Tên của nó là **multilayer perceptron** (MLP):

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
- $\mathbf{W}_1$: $(d \times m)$, mỗi cột là trọng số của một neuron ẩn. $\mathbf{b}_1$: $(m)$, cộng vào mọi hàng.
- $\mathbf{Z}_1, \mathbf{H}$: $(n \times m)$. $\mathbf{H}$ chính là "các cột mới" mà mạng tự nghĩ ra. Số $m$ do bạn chọn.
- $\mathbf{W}_2$: $(m \times K)$, $\mathbf{b}_2$: $(K)$. $\mathbf{Z}_2, \mathbf{P}$: $(n \times K)$.

Nhìn dòng thứ hai: đó đúng là [softmax](/lesson/hoi-quy-logistic-va-cross-entropy) của hồi quy logistic, chỉ thay $\mathbf{X}$ bằng $\mathbf{H}$. Lớp ẩn làm phần việc mà người kỹ sư đường ống đã làm bằng đầu.

Đếm tham số: $(d + 1)m + (m + 1)K$. Với ảnh $8 \times 8$ ($d = 64$), $m = 32$ và 10 chữ số thì có $65 \cdot 32 + 33 \cdot 10 = 2410$ con số phải học.

### Vì sao phải có hàm cong?

Bỏ $\phi$ đi và thay $\mathbf{H} = \mathbf{Z}_1$ vào dòng dưới:

$$
\mathbf{Z}_2 = (\mathbf{X}\mathbf{W}_1 + \mathbf{b}_1^\top)\mathbf{W}_2 + \mathbf{b}_2^\top
= \mathbf{X}(\mathbf{W}_1\mathbf{W}_2)
+ (\mathbf{b}_1^\top\mathbf{W}_2 + \mathbf{b}_2^\top)
\tag{2}
$$

- $\mathbf{W}_1\mathbf{W}_2$: $(d \times K)$, chỉ là một ma trận trọng số bình thường.

Hai lớp gộp lại thành đúng một lớp. Xếp một trăm lớp cũng vậy. Giống như đổi tiền Việt sang đô rồi sang yên: đi qua bao nhiêu quầy thì cuối cùng vẫn là nhân với *một* tỉ giá. Hàm cong là thứ làm cho việc xếp chồng có ý nghĩa.

| Hàm | Công thức | Đạo hàm | Hay dùng ở đâu |
|---|---|---|---|
| **ReLU** | $\max(0, z)$ | 1 khi $z > 0$, 0 khi $z < 0$ | mặc định cho lớp ẩn |
| **Sigmoid** | $1 / (1 + e^{-z})$ | $\sigma(z)(1 - \sigma(z))$, cao nhất 0,25 | đầu ra có/không |
| **Tanh** | $\frac{e^{z} - e^{-z}}{e^{z} + e^{-z}}$ | $1 - \tanh^2 z$, cao nhất 1 | RNN, LSTM |
| **GELU** | $z\,\Phi(z)$ | gần giống ReLU nhưng trơn | Transformer |

- $z$: một con số. $\Phi(z)$: xác suất một biến chuẩn nhỏ hơn $z$, xem [bài phân phối](/lesson/phan-phoi-xac-suat).

ReLU đơn giản tới buồn cười: số âm thành 0, số dương để nguyên. Nhờ để nguyên nên gradient đi qua không bị hao. Sigmoid và tanh thì phẳng lì ở hai đầu: khi $z$ rất lớn hoặc rất nhỏ, đạo hàm gần bằng 0 và neuron gần như ngừng học. Tình trạng đó gọi là **bão hòa** (saturation).

### Giải XOR bằng tay

Lấy hai neuron ReLU: $h_1 = \max(0, x_1 - x_2)$ và $h_2 = \max(0, x_2 - x_1)$. Đó đúng là hai cột "chỉ A mở" và "chỉ B mở":

| Van $(x_1, x_2)$ | $(h_1, h_2)$ | $h_1 + h_2 - 0{,}5$ | Đoán |
|---|---|---|---|
| $(0, 0)$ | $(0, 0)$ | $-0{,}5$ | không |
| $(1, 1)$ | $(0, 0)$ | $-0{,}5$ | không |
| $(1, 0)$ | $(1, 0)$ | $0{,}5$ | có |
| $(0, 1)$ | $(0, 1)$ | $0{,}5$ | có |

Lớp ẩn **bẻ cong không gian** để lớp cuối chỉ còn một việc dễ.

Lớp ẩn mạnh tới đâu? Định lý **universal approximation** nói: nếu hàm kích hoạt không phải là đa thức (ReLU, sigmoid, tanh đều đạt), thì một lớp ẩn đủ rộng bắt chước được mọi hàm liên tục trên một miền đóng và bị chặn, sai số nhỏ bao nhiêu cũng được. Nhưng định lý không nói cần bao nhiêu neuron, và không hứa rằng huấn luyện sẽ tìm ra các trọng số đó.

### Lỗi đi ngược từ cuối về đầu

Hãy nghĩ tới một công ty làm hỏng đơn hàng. Giám đốc trách trưởng phòng, trưởng phòng chia trách nhiệm cho từng nhân viên theo mức độ tham gia. Ai không đụng vào đơn hàng thì không bị trách. Backpropagation làm đúng như vậy, và công cụ của nó là [chain rule](/lesson/dao-ham-gradient-chain-rule):

> gradient ở đầu vào = đạo hàm của phép tính này × gradient ở đầu ra

Nếu một giá trị được dùng ở nhiều nơi thì **cộng** các gradient chảy về nó. Mỗi phép tính chỉ cần biết đạo hàm của chính mình, không cần biết phần còn lại của mạng. Vẽ các phép tính thành sơ đồ, mỗi nút một giá trị, ta được **computational graph** (đồ thị tính toán).

### Công thức cho MLP

Gọi $\boldsymbol{\Delta}_2$ và $\boldsymbol{\Delta}_1$ (đọc "đen-ta") là gradient của loss theo $\mathbf{Z}_2$ và $\mathbf{Z}_1$, tức là "mức bị trách" của từng neuron. Bài hồi quy logistic đã cho sẵn cái đầu tiên: dự đoán trừ sự thật. Từ đó đi ngược:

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

- $\mathbf{Y}$: $(n \times K)$, nhãn one-hot. $\boldsymbol{\Delta}_2$: $(n \times K)$. $\boldsymbol{\Delta}_1$: $(n \times m)$.
- $\mathbf{1}$: $(n)$, vector toàn số 1, nên nhân với nó là cộng dọc theo các mẫu.
- $\odot$: nhân từng ô với từng ô.

Đọc bằng lời:

- **Dòng 3:** lỗi được chia ngược cho từng neuron ẩn theo đúng trọng số nối giữa chúng, rồi bị chặn lại ở những neuron đang tắt ($\phi' = 0$).
- **Dòng 2 và 4:** gradient của một trọng số bằng **giá trị đi vào** nhân **lỗi ở đầu ra** của nó.

Kiểm tra shape: $\mathbf{H}^\top \boldsymbol{\Delta}_2$ là $(m \times n)(n \times K) = (m \times K)$, khớp $\mathbf{W}_2$. Và $\boldsymbol{\Delta}_2 \mathbf{W}_2^\top$ là $(n \times K)(K \times m) = (n \times m)$, khớp $\mathbf{Z}_1$. Mạng sâu hơn chỉ lặp lại dòng 3 và 4 cho từng lớp.

````solution title="Vì sao công thức (3) đúng? Nhìn từng ô một"
Shape khớp chưa phải là bằng chứng. Hãy xét từng con số: nó đi tới loss theo những đường nào, rồi cộng các đường đó lại.

**Dòng 2.** Gọi $w_{jk}$ là ô ở hàng $j$, cột $k$ của $\mathbf{W}_2$, tức là trọng số nối neuron $j$ với lớp $k$. Ở mẫu thứ $i$, nó chỉ góp vào đúng một con số:

$$
z_{ik} = \sum_{j=1}^{m} h_{ij} w_{jk} + b_k,
\qquad
\frac{\partial z_{ik}}{\partial w_{jk}} = h_{ij}
$$

- $h_{ij}$: ô $(i, j)$ của $\mathbf{H}$. $z_{ik}$ và $\delta_{ik}$: ô $(i, k)$ của $\mathbf{Z}_2$ và $\boldsymbol{\Delta}_2$. $b_k$: phần tử thứ $k$ của $\mathbf{b}_2$. Tất cả đều là vô hướng.

Cả $n$ mẫu dùng chung một $w_{jk}$, nên phải cộng theo mẫu:

$$
\frac{\partial \mathcal{L}}{\partial w_{jk}} = \sum_{i=1}^{n} h_{ij}\,\delta_{ik}
$$

Vế phải là cột $j$ của $\mathbf{H}$ nhân vô hướng với cột $k$ của $\boldsymbol{\Delta}_2$, đúng bằng ô $(j, k)$ của $\mathbf{H}^\top\boldsymbol{\Delta}_2$. Với $b_k$ thì đạo hàm là 1 thay cho $h_{ij}$, nên chỉ còn tổng cột $k$ của $\boldsymbol{\Delta}_2$.

**Dòng 3.** Con số $h_{ij}$ đi tới cả $K$ lớp của cùng mẫu $i$, nên phải cộng theo lớp:

$$
\frac{\partial \mathcal{L}}{\partial h_{ij}} = \sum_{k=1}^{K} \delta_{ik}\,w_{jk}
$$

Đó là ô $(i, j)$ của $\boldsymbol{\Delta}_2\mathbf{W}_2^\top$. Còn bản thân $h_{ij}$ chỉ phụ thuộc vào một con số duy nhất, là ô $(i, j)$ của $\mathbf{Z}_1$. Muốn lùi thêm một bước thì nhân với $\phi'$ tại đúng ô đó, vì vậy mới có phép nhân từng ô $\odot$.

**Dòng 4** là dòng 2 lặp lại, với $\mathbf{X}$ đứng vào chỗ $\mathbf{H}$ và $\boldsymbol{\Delta}_1$ đứng vào chỗ $\boldsymbol{\Delta}_2$.
````

### Tốn bao nhiêu?

Lượt ngược tốn khoảng gấp đôi lượt xuôi, nên một bước huấn luyện tốn cỡ ba lần dự đoán. Nó còn cần lại $\mathbf{X}$, $\mathbf{H}$ và $\mathbf{Z}_1$, nên phải **giữ trong bộ nhớ** mọi giá trị trung gian. Đây là lý do huấn luyện hay báo hết bộ nhớ GPU trong khi dự đoán thì chạy ngon.

## Trực quan hóa và video

![Bài toán XOR trong hai không gian. Trái: bốn điểm ở bốn góc hình vuông, hai lớp nằm chéo nhau nên không đường thẳng nào tách được. Phải: sau lớp ẩn ReLU, hai điểm lớp 0 trùng nhau tại gốc tọa độ, hai điểm lớp 1 nằm trên hai trục, và một đường thẳng tách được hai lớp.](/images/xor-khong-gian-an.svg)

Visualizer dưới đây chạy một mạng tí hon gồm 2 đầu vào, 2 neuron ẩn và 1 đầu ra, cho đúng một mẫu. Bấm từng bước để thấy số đi xuôi rồi gradient đi ngược.

```visualizer
backprop-stepper
```

Ở đây vector được viết theo cột, $\mathbf{z} = \mathbf{W}\mathbf{x} + \mathbf{b}$, nên $\mathbf{W}$ của nó là chuyển vị của $\mathbf{W}_1$ trong (1). Loss là $(\hat{y} - y)^2$.

**Thử làm gì với visualizer này?**

1. **Tính trước, bấm sau.** Chọn **Tanh và MSE** rồi đi hết lượt forward. Trước khi bấm Backward step, tự tính $\partial\mathcal{L}/\partial\hat{y} = 2(\hat{y} - y)$ và $\partial\mathcal{L}/\partial v_1$. Đối chiếu với các ô tham số: $\nabla v_1$ phải là khoảng $-0{,}636$. Sau đó bấm **Cập nhật trọng số** và xem loss đi từ 0,473 xuống bao nhiêu.
2. **Tìm chỗ gradient biến mất.** Chọn **ReLU chết** và đi hết lượt backward. Bốn trong chín gradient bằng 0. Vì sao cả $\nabla v_1$ cũng bằng 0, dù $v_1$ nằm **sau** neuron chết? Bấm cập nhật nhiều lần: neuron thứ nhất có sống lại được không?
3. **Chết và bão hòa khác nhau thế nào?** Chọn **Tanh bão hòa**. Ở đây $z_1 = 4{,}3$, nên $1 - h_1^2$ chỉ khoảng 0,0007. So $\nabla w_{11}$ với $\nabla w_{21}$. Giảm dần $b_1$ từ 1 xuống $-3$ và xem gradient quay trở lại.

```video
{
  "title": "Lan truyền ngược backward propagation Neural Network | machine learning cơ bản",
  "source": "Son Nguyen",
  "youtubeId": "i3ujiwfxGtE",
  "searchQuery": "Son Nguyen Lan truyền ngược backward propagation Neural Network machine learning cơ bản",
  "length": "13:06",
  "lang": "vi",
  "note": "Lan truyền ngược bằng tiếng Việt, 13 phút."
}
```

```video
{
  "title": "Tất cả các Layer trong Neural Network trong 20 phút",
  "source": "Việt Nguyễn AI",
  "youtubeId": "WMC7_kvsrZg",
  "searchQuery": "Việt Nguyễn AI Tất cả các Layer trong Neural Network trong 20 phút",
  "length": "24:01",
  "lang": "vi",
  "note": "Điểm danh các loại lớp hay gặp trong mạng nơ-ron. Phần sau của video là món khai vị cho các bài tới."
}
```

```video
{
  "title": "Backpropagation, intuitively | Deep Learning Chapter 3",
  "source": "3Blue1Brown",
  "youtubeId": "Ilg3gGewQ5U",
  "searchQuery": "3Blue1Brown Backpropagation, intuitively Deep Learning Chapter 3",
  "length": "12:47",
  "lang": "en",
  "note": "Lan truyền ngược bằng hình ảnh, không cần công thức. Có phụ đề."
}
```

```video
{
  "title": "The spelled-out intro to neural networks and backpropagation: building micrograd",
  "source": "Andrej Karpathy",
  "youtubeId": "VMj-3S1tku0",
  "searchQuery": "Andrej Karpathy The spelled-out intro to neural networks and backpropagation: building micrograd",
  "length": "2:25:52",
  "lang": "en",
  "note": "Andrej Karpathy viết một thư viện autograd nhỏ từ số 0. Dài hơn hai tiếng, nhưng rất đáng, và khớp với bài tập cuối bài này."
}
```

## Code thực hành

### XOR: hồi quy logistic và lớp ẩn viết tay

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

Hồi quy logistic trả về 0,5 cho mọi mẫu: nó không tìm được gì để cộng. Lớp cuối của mạng cũng chỉ cộng điểm, nhưng cộng trên những cột tốt hơn.

### MLP và backpropagation bằng NumPy

Tìm trong code những dòng tính gradient, từ `delta2` tới `b1`. Đó là toàn bộ công thức (3). Phần **gradient check** nhích từng trọng số một chút rồi đo loss thay đổi bao nhiêu, để chắc rằng ta không tính sai:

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

Trên cùng cách chia dữ liệu, softmax ở bài hồi quy logistic đạt 0,964. Tập test có 450 ảnh, nên hơn nhau 0,005 chỉ là khoảng hai ảnh, chưa đủ để nói mạng tốt hơn. Ảnh $8 \times 8$ vốn đã gần tách được bằng cách cộng điểm đơn giản. Lợi ích của lớp ẩn chỉ rõ khi quan hệ thật sự cong, như XOR ở trên.

### Đối chiếu với PyTorch

PyTorch là thư viện của bài sau. Ở đây chỉ cần thấy rằng nó cho ra đúng những con số ta tự tính, mà chỉ cần gọi `.backward()`:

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

### Bắt đầu với mọi trọng số bằng nhau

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

Các neuron giống hệt nhau thì bị trách giống hệt nhau, sửa giống hệt nhau, nên mãi mãi giống nhau. Mười sáu neuron chỉ có giá trị như một. Bắt đầu bằng số ngẫu nhiên là để **phá đối xứng**. Ngẫu nhiên lớn cỡ nào thì vừa, [bài huấn luyện mạng sâu](/lesson/huan-luyen-mang-sau) sẽ trả lời.

### Neuron chết sau một bước quá dài

Một lần cập nhật quá mạnh có thể đẩy neuron xuống sâu tới mức $z < 0$ với **mọi** mẫu. Từ đó nó luôn trả về 0, gradient luôn bằng 0, và nó không bao giờ tỉnh lại. Đây là **dead ReLU**:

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

Hãy ghi lại tỉ lệ neuron không bật lần nào trên một batch lớn. Tỉ lệ này tăng dần thì giảm learning rate, hoặc đổi sang Leaky ReLU hay GELU, những hàm vẫn còn chút gradient ở phía âm.

### Quên hàm kích hoạt

Viết `nn.Sequential(nn.Linear(64, 256), nn.Linear(256, 10))` thì không có lỗi nào. Mô hình vẫn huấn luyện, loss vẫn giảm, số tham số trông rất oai. Nhưng theo (2), nó chỉ là softmax bình thường. Dấu hiệu là tăng độ rộng hay độ sâu mà kết quả không nhúc nhích.

### Đặt ReLU ở lớp cuối

ReLU ở lớp cuối làm mọi điểm số không âm. Với câu hỏi có/không, xác suất sẽ không bao giờ xuống dưới 0,5. Với bài toán đoán số, mô hình không đoán được số âm. Lớp cuối nên trả về điểm thô, rồi để hàm loss lo phần còn lại.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "sau-hon-khong-tot-hon",
    "prompt": "Bạn tăng mạng từ 2 lên 6 lớp `nn.Linear`, mỗi lớp rộng 512. Độ chính xác trên train và validation không đổi chút nào, và đúng bằng softmax bình thường. Kiểm tra gì đầu tiên?",
    "options": [
      { "text": "Giữa các lớp `nn.Linear` có hàm kích hoạt hay không", "explanation": "Đúng. Không có hàm cong thì tích của 6 ma trận vẫn là một ma trận. Kết quả trùng khít với mô hình tuyến tính là dấu hiệu rất đặc trưng.", "correct": true },
      { "text": "Dữ liệu có đủ nhiều cho một mạng 6 lớp rộng 512 hay không", "explanation": "Thiếu dữ liệu thì điểm train cao còn validation thấp. Ở đây chính điểm train cũng không tăng." },
      { "text": "Learning rate có quá lớn so với một mạng sâu hay không", "explanation": "Learning rate quá lớn làm loss nhảy lung tung hoặc thành `nan`, khó mà trùng khít với mô hình tuyến tính." }
    ]
  },
  {
    "id": "gradient-lop-an-bang-0",
    "prompt": "Trong mạng (1) dùng ReLU, cột thứ 7 của gradient $\\partial\\mathcal{L}/\\partial\\mathbf{W}_1$ bằng 0 với batch này nhưng khác 0 với batch sau. Chuyện gì đang xảy ra?",
    "options": [
      { "text": "Neuron 7 đã chết và cần khởi tạo lại, vì gradient bằng 0 thì hết học được", "explanation": "Neuron chết có gradient bằng 0 với **mọi** batch. Batch sau có gradient nghĩa là nó vẫn sống." },
      { "text": "Không mẫu nào trong batch này làm neuron 7 bật lên, chuyện này bình thường", "explanation": "Đúng. Lỗi bị nhân với $\\phi'(\\mathbf{Z}_1)$, nên cột của neuron đang tắt bằng 0. Nó vẫn học được từ batch khác.", "correct": true },
      { "text": "Đầu vào thứ 7 bằng 0 ở mọi mẫu trong batch này, sang batch sau thì khác 0", "explanation": "Đầu vào bằng 0 làm một **hàng** của gradient bằng 0. Hàng ứng với đầu vào, cột ứng với neuron." },
      { "text": "Loss đã nhỏ nhất theo các trọng số của neuron 7, nên nó không cần học nữa", "explanation": "Khi đó gradient ở batch sau cũng phải gần 0." }
    ]
  },
  {
    "id": "het-bo-nho",
    "prompt": "Mô hình 50 triệu tham số `float32` chiếm khoảng 200 MB. Dự đoán với batch 256 chạy tốt trên GPU 8 GB, nhưng huấn luyện với cùng batch thì hết bộ nhớ. Giải thích nào đúng nhất?",
    "options": [
      { "text": "Lượt ngược phải nạp lên GPU thêm một bản của cả batch đầu vào", "explanation": "Lượt ngược dùng lại đúng batch đã có, và một batch đầu vào thường rất nhỏ so với phần còn lại." },
      { "text": "Gradient của 50 triệu tham số, cộng với Adam, đã chiếm hết 8 GB", "explanation": "Gradient to bằng tham số, tức là chỉ thêm 200 MB. Kể cả hai trạng thái của Adam thì tổng mới khoảng 800 MB." },
      { "text": "Phải giữ giá trị trung gian của mọi lớp cho lượt ngược", "explanation": "Đúng, và phần này tăng theo batch size. Công thức (3) cần $\\mathbf{X}$, $\\mathbf{H}$ và $\\mathbf{Z}_1$. Khi dự đoán, chúng được bỏ ngay sau khi dùng. Giảm batch size là cách chữa đơn giản nhất.", "correct": true }
    ]
  },
  {
    "id": "gradient-check-lech",
    "prompt": "Gradient check khớp ở $\\mathbf{W}_2$ và $\\mathbf{b}_2$, nhưng lệch hẳn ở $\\mathbf{W}_1$ và $\\mathbf{b}_1$. Lỗi có khả năng nằm ở đâu nhất?",
    "options": [
      { "text": "Ở bước tính $\\boldsymbol{\\Delta}_2$, ví dụ viết ngược thành nhãn trừ xác suất", "explanation": "$\\boldsymbol{\\Delta}_2$ dùng để tính cả $\\mathbf{W}_2$ và $\\mathbf{b}_2$. Nếu nó sai thì hai gradient này cũng phải sai." },
      { "text": "Ở bước tính $\\boldsymbol{\\Delta}_1$, ví dụ quên nhân $\\phi'(\\mathbf{Z}_1)$", "explanation": "Đúng. Đi ngược từ cuối, mọi thứ tới lớp 2 đều đúng, còn hai gradient sai cùng dùng chung $\\boldsymbol{\\Delta}_1$.", "correct": true },
      { "text": "Ở lượt xuôi, ví dụ quên hàm ReLU ở lớp ẩn", "explanation": "Cũng có thể, nếu lượt xuôi và lượt ngược không khớp nhau, ví dụ quên ReLU ở lượt xuôi. Nhưng $\\mathbf{W}_2$ và $\\mathbf{b}_2$ đúng còn $\\mathbf{W}_1$ và $\\mathbf{b}_1$ sai thì chỗ nên soát đầu tiên vẫn là $\\boldsymbol{\\Delta}_1$." }
    ]
  }
]
```

### Bài tập

Viết một autograd tí hon cho từng con số. Class `Value` giữ một số, gradient của nó và cách truyền gradient về các đầu vào.

1. Hỗ trợ `+`, `*` và `tanh`. Hàm `backward()` phải đi ngược đồ thị sao cho một nút chỉ được xử lý khi mọi nơi dùng nó đã xử lý xong.
2. Kiểm tra với $f = a \cdot a + a$ tại $a = 3$. Đáp án là $f' = 2a + 1 = 7$.
3. Dựng lại lựa chọn **Tanh và MSE** của visualizer và so các gradient.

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

Luyện thêm:

- Viết code có máy chấm: [perceptron](/practice/perceptron), [forward của MLP](/practice/forward-mlp), [backprop hai lớp](/practice/backprop-hai-lop), [autograd tí hon](/practice/autograd-ti-hon).
- [Bộ đề mạng nơ-ron](/problems/mang-neural): đếm tham số, tính tay một lượt xuôi và một lượt ngược.

Tự viết lượt ngược cho từng mạng mới thì chậm và dễ sai. Bài [PyTorch](/lesson/pytorch-va-training-loop) giao việc đó cho thư viện, để bạn tập trung vào vòng lặp huấn luyện.
