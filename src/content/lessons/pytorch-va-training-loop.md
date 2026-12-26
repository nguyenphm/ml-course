## Trực giác

Mạng nơ-ron tự viết bằng NumPy ở [bài trước](/lesson/mang-neural-va-backpropagation) chạy đúng. Thứ hai đầu tuần, sếp gửi thêm ba yêu cầu:

- **Thêm hai lớp ẩn.** Bạn lại phải tự suy ra và kiểm tra toàn bộ lượt ngược.
- **Chạy trên GPU cho nhanh.** NumPy không chạy trên GPU.
- **Chạy 10 tiếng, mà máy có thể bị thu hồi lúc nửa đêm.** Phải chạy tiếp được từ chỗ dừng, không làm lại từ đầu.

**PyTorch** lo hai việc đầu. Bạn chỉ viết lượt xuôi, còn lượt ngược thì phần **autograd** của nó tự làm, và cùng một đoạn code chạy được trên cả CPU lẫn GPU. Việc thứ ba, cùng mọi quyết định khác trong lúc học, nằm ở **training loop** (vòng lặp huấn luyện) do bạn viết.

Vòng lặp đó chỉ dài khoảng hai mươi dòng, giống như công thức nấu ăn: lấy một mẻ dữ liệu, đoán thử, đo sai số, tính gradient, chỉnh trọng số, làm lại. Nghe dễ, nhưng phần lớn lỗi khó tìm của deep learning lại nằm đúng ở đây, vì chúng **không báo lỗi**. Quên một dòng thì chương trình vẫn chạy, loss vẫn giảm, chỉ là kết quả tệ hơn mức đáng có. Bài này viết vòng lặp một lần cho đúng, và chỉ ra mỗi dòng bảo vệ bạn khỏi chuyện gì.

```video
{
  "title": "Cùng học và hiểu nhanh PyTorch trong một giờ",
  "source": "Cùng học IT",
  "youtubeId": "eqjHlZEGis8",
  "searchQuery": "Cùng học IT Cùng học và hiểu nhanh PyTorch trong một giờ",
  "length": "1:13:56",
  "lang": "vi",
  "note": "PyTorch trong hơn một giờ bằng tiếng Việt, vừa giảng vừa gõ code."
}
```

PyTorch quá nặng để chạy ngay trên trang này. Khối code nào không có nút chạy, hãy bấm **Mở trong Google Colab** ở đầu bài: Colab cài sẵn PyTorch và cho dùng GPU miễn phí.

## Nền tảng toán học

### Tensor: mảng NumPy có thêm ba thứ

**Tensor** của PyTorch là mảng nhiều chiều, với đúng các quy tắc shape và broadcasting bạn đã học ở [bài NumPy](/lesson/numpy-va-vectorization). Có thêm ba thuộc tính cần để ý:

| Thuộc tính | Nghĩa là | Lỗi hay gặp |
|---|---|---|
| `dtype` | kiểu số, mặc định `float32` | NumPy mặc định `float64`, trộn vào là báo lỗi |
| `device` | đang nằm ở đâu: `cpu` hay `cuda` (GPU) | mô hình ở GPU mà dữ liệu còn ở CPU |
| `requires_grad` | có ghi lại phép tính để lấy gradient không | quên tắt khi chỉ đánh giá |

Nhãn cho `cross_entropy` là số thứ tự của lớp, kiểu `int64`, shape $(B)$ với $B$ là số mẫu, không phải one-hot.

### Autograd làm gì?

Khi bạn tính toán trên tensor có `requires_grad=True`, PyTorch lặng lẽ vẽ lại đồ thị tính toán. Gọi `loss.backward()` thì nó đi ngược đồ thị đó. Với mỗi phép tính $\mathbf{y} = f(\mathbf{x})$, nó nhận gradient ở đầu ra và tính gradient ở đầu vào:

$$
\frac{\partial \mathcal{L}}{\partial \mathbf{x}} = \mathbf{J}^\top \frac{\partial \mathcal{L}}{\partial \mathbf{y}},
\qquad
\mathbf{J} = \frac{\partial \mathbf{y}}{\partial \mathbf{x}}
\tag{1}
$$

- $\mathbf{x}$: $(d)$, $\mathbf{y}$: $(m)$. $\mathbf{J}$: $(m \times d)$, ma trận Jacobian của [bài chain rule](/lesson/dao-ham-gradient-chain-rule).
- Kết quả: $(d \times m)(m) = (d)$, đúng bằng shape của $\mathbf{x}$.

PyTorch không bao giờ viết $\mathbf{J}$ ra. Với ReLU trên một triệu số, $\mathbf{J}$ có $10^{12}$ ô, còn kết quả (1) chỉ là một phép nhân từng ô.

Ba điều phải nhớ nằm lòng:

- Gradient được để ở `.grad` của các tham số.
- `backward()` **cộng thêm** vào `.grad`, không ghi đè. Vì vậy mỗi bước phải xóa gradient cũ.
- Gọi `backward()` xong là đồ thị bị bỏ. Lượt xuôi sau vẽ đồ thị mới.

### Batch, bước, epoch

Mỗi bước dùng một mẻ nhỏ gồm $B$ mẫu, gọi là **mini-batch**. Đi hết tập train một lần là một **epoch**. Có 1.347 mẫu và $B = 64$ thì một epoch có 22 bước, và mẻ cuối chỉ còn 3 mẫu.

Mẻ cuối lẻ loi đó làm nhiều người tính sai. Loss của cả tập là trung bình **có tính tới số mẫu** của từng mẻ:

$$
\mathcal{L} = \frac{\sum_{k=1}^{M} B_k\, \ell_k}{\sum_{k=1}^{M} B_k}
\tag{2}
$$

- $\ell_k$: loss trung bình của mẻ thứ $k$. $B_k$: số mẫu của mẻ đó. $M$: số mẻ. Mỗi cái là một con số.

### Dropout: cho neuron nghỉ ngẫu nhiên

Mô hình trong bài này dùng thêm một lớp tên **dropout**. Ý tưởng: mỗi lần huấn luyện, tắt ngẫu nhiên một phần neuron, ví dụ 20%. Giống như tập đá bóng mà hôm nào cũng vắng vài người, nên không ai được phép ỷ lại vào một ngôi sao. Mạng học được những đặc trưng chắc chắn hơn và bớt học vẹt.

Điều quan trọng: chỉ tắt lúc **tập**. Lúc thi đấu, tức là khi đánh giá và khi dùng thật, mọi neuron đều phải có mặt. Vì vậy mô hình PyTorch có hai chế độ: `model.train()` và `model.eval()`. Bài sau sẽ viết công thức của dropout và của **batch normalization**, một lớp khác cũng đổi hành vi giữa hai chế độ.

### Gradient accumulation: mẻ to trên GPU nhỏ

GPU chỉ chứa được 16 mẫu, nhưng bạn muốn học như với mẻ 64. Từ (2), gradient của mẻ lớn là trung bình có trọng số của gradient từng phần:

$$
\nabla \mathcal{L}(\boldsymbol{\theta}) = \sum_{k=1}^{M} \frac{B_k}{B}\, \nabla \ell_k(\boldsymbol{\theta}),
\qquad B = \sum_{k=1}^{M} B_k
\tag{3}
$$

- $\boldsymbol{\theta}$ (đọc "tê-ta") và mọi gradient: $(p)$, với $p$ là số tham số.

Vì `backward()` cộng dồn sẵn, ta chỉ cần nhân mỗi loss với $B_k / B$, gọi `backward()` lần lượt, rồi cập nhật một lần.

### Cần bao nhiêu bộ nhớ?

Mỗi tham số `float32` tốn 4 byte. Khi huấn luyện bằng Adam, máy phải giữ bốn thứ cho mỗi tham số: chính nó, gradient, và hai trung bình trượt của [bài gradient descent](/lesson/toi-uu-voi-gradient-descent). Vậy mô hình 1 tỉ tham số cần 4 GB để dự đoán nhưng ít nhất 16 GB để huấn luyện, chưa kể các giá trị trung gian.

### GPU đói: khi người chạy bếp không kịp

GPU là một đầu bếp nấu cực nhanh, nhưng phải có người mang nguyên liệu tới. Đọc ảnh từ đĩa, giải nén, cắt xoay là việc của CPU. Nếu nạp một lô mất 0,3 giây mà GPU chỉ cần 0,1 giây để tính, thì phần lớn thời gian GPU đứng chơi. Mua GPU đắt hơn cũng không nhanh thêm giây nào.

Cách chữa là thuê thêm **người phụ** (worker) nạp sẵn các lô tiếp theo trong lúc GPU đang tính lô này. Với $W$ người phụ, sau lúc khởi động, mỗi lô tốn chừng:

$$
t \approx \max\!\left(\frac{t_{\mathrm{load}}}{W},\; t_{\mathrm{gpu}}\right)
\tag{4}
$$

- $t_{\mathrm{load}}$: thời gian một người nạp xong một lô. $t_{\mathrm{gpu}}$: thời gian GPU tính một lô. $W$: số người phụ. Mỗi cái là một con số.

Chỉ cần $W \ge t_{\mathrm{load}} / t_{\mathrm{gpu}}$ là GPU chạy hết công suất. Thêm người nữa không nhanh hơn, chỉ tốn RAM.

## Trực quan hóa và video

![Vòng lặp huấn luyện gồm năm bước nối thành vòng: lấy batch, lượt xuôi và loss, zero_grad, backward, step. Bên cạnh là nhánh đánh giá sau mỗi epoch: eval và no_grad, tính loss trên tập validation, lưu checkpoint nếu tốt hơn, rồi trở lại chế độ train.](/images/vong-lap-huan-luyen.svg)

Nhánh bên phải chạy một lần sau mỗi epoch và **không bao giờ** gọi `backward()`. Hai nhánh dùng chung một mô hình, nên xong việc phải trả mô hình về đúng chế độ cho nhau.

**Tự thử:** trả lời trước, rồi kiểm tra bằng code ở phần sau.

1. Tập train có 1.347 mẫu, $B = 64$, huấn luyện 20 epoch. Có bao nhiêu lần cập nhật? Nếu bỏ luôn mẻ cuối bị lẻ thì sao?
2. Trong hình, chuyển `zero_grad()` vào **giữa** `backward()` và `step()`. Tham số thay đổi thế nào?
3. Mở [mô phỏng Backpropagation từng bước](/playground?id=backprop-stepper). Ba nút **Forward step**, **Backward step** và **Cập nhật trọng số** ứng với dòng nào của vòng lặp?

````solution title="Đáp án phần Tự thử"
**Câu 1.** $1347 / 64 \approx 21{,}05$ nên mỗi epoch có 22 mẻ, 20 epoch là 440 lần cập nhật. Bỏ mẻ lẻ thì mỗi epoch còn 21 mẻ, tổng cộng 420 lần.

**Câu 2.** Tham số không đổi chút nào, và cũng không có lỗi nào hiện ra. Gradient vừa tính xong đã bị xóa, nên tới `step()` thì optimizer không có gì để dùng. Bạn chỉ thấy loss đứng yên.

**Câu 3.** Forward step là `loss = loss_fn(model(x), y)`, Backward step là `loss.backward()`, Cập nhật trọng số là `optimizer.step()`. Mô phỏng không có nút nào cho `zero_grad()`, vì nó tính lại gradient từ đầu ở mỗi vòng. PyTorch thì cộng dồn, nên bạn phải tự xóa.
````

```video
{
  "title": "Phần 1 - Giới thiệu thư viện Pytorch và các cú pháp cơ bản",
  "source": "ProtonX",
  "youtubeId": "DnzCQy-JC2s",
  "searchQuery": "ProtonX Phần 1 - Giới thiệu thư viện Pytorch và các cú pháp cơ bản",
  "length": "2:08:30",
  "lang": "vi",
  "note": "Buổi học dài về tensor và cú pháp cơ bản, hợp để xem từng đoạn khi cần tra."
}
```

```video
{
  "title": "The Fundamentals of Autograd",
  "source": "PyTorch Foundation",
  "youtubeId": "M0fX15_-xrY",
  "searchQuery": "PyTorch Foundation The Fundamentals of Autograd",
  "length": "14:02",
  "lang": "en",
  "note": "Autograd do chính nhóm PyTorch giải thích, 14 phút."
}
```

```video
{
  "title": "Building makemore Part 2: MLP",
  "source": "Andrej Karpathy",
  "youtubeId": "TCH_1BHY58I",
  "searchQuery": "Andrej Karpathy Building makemore Part 2: MLP",
  "length": "1:15:40",
  "lang": "en",
  "note": "Karpathy viết một mạng MLP bằng PyTorch, từ tensor thô tới vòng lặp huấn luyện."
}
```

## Code thực hành

### Tự dựng một PyTorch thu nhỏ

Trước khi dùng thư viện, hãy dựng một bản tí hon bằng NumPy để thấy bên trong không có phép thuật gì. Mỗi lớp biết tự đi xuôi và đi ngược, `DataLoader` chia mẻ, `SGD` cập nhật. Tên gọi giống hệt PyTorch:

```python title="Linear, ReLU, DataLoader và SGD từ đầu"
from collections.abc import Iterator

import numpy as np
from sklearn.datasets import load_digits


class Linear:
    """Lớp tuyến tính, tự nhớ đầu vào cho lượt ngược."""

    def __init__(self, d: int, m: int, rng: np.random.Generator) -> None:
        self.params = [rng.normal(0, np.sqrt(2 / d), (d, m)), np.zeros(m)]
        self.grads = [np.zeros((d, m)), np.zeros(m)]

    def forward(self, X: np.ndarray) -> np.ndarray:
        self.X = X  # (B, d)
        return X @ self.params[0] + self.params[1]  # (B, m)

    def backward(self, delta: np.ndarray) -> np.ndarray:
        """delta: (B, m). Trả về gradient theo đầu vào, (B, d)."""
        self.grads[0] += self.X.T @ delta  # cộng dồn như PyTorch
        self.grads[1] += delta.sum(axis=0)
        return delta @ self.params[0].T


class ReLU:
    params: list[np.ndarray] = []  # không có gì để học
    grads: list[np.ndarray] = []

    def forward(self, Z: np.ndarray) -> np.ndarray:
        self.on = Z > 0
        return Z * self.on

    def backward(self, delta: np.ndarray) -> np.ndarray:
        return delta * self.on


class DataLoader:
    """Xáo dữ liệu ở mỗi epoch rồi cắt thành batch."""

    def __init__(self, X: np.ndarray, y: np.ndarray, batch_size: int,
                 rng: np.random.Generator) -> None:
        self.X, self.y, self.size, self.rng = X, y, batch_size, rng

    def __iter__(self) -> Iterator[tuple[np.ndarray, np.ndarray]]:
        order = self.rng.permutation(len(self.X))
        for start in range(0, len(order), self.size):
            batch = order[start : start + self.size]
            yield self.X[batch], self.y[batch]


class SGD:
    def __init__(self, layers: list, lr: float) -> None:
        self.layers, self.lr = layers, lr

    def zero_grad(self) -> None:
        for layer in self.layers:
            for grad in layer.grads:
                grad[...] = 0  # ghi tại chỗ

    def step(self) -> None:
        for layer in self.layers:
            for value, grad in zip(layer.params, layer.grads):
                value -= self.lr * grad


def cross_entropy(
    Z: np.ndarray, labels: np.ndarray
) -> tuple[float, np.ndarray]:
    """Trả về loss trung bình và gradient theo logit Z: (B, K)."""
    rows = np.arange(len(Z))
    shifted = Z - Z.max(axis=1, keepdims=True)
    log_p = shifted - np.log(np.exp(shifted).sum(axis=1, keepdims=True))
    delta = np.exp(log_p)
    delta[rows, labels] -= 1
    return float(-log_p[rows, labels].mean()), delta / len(Z)


X, labels = load_digits(return_X_y=True)
rng = np.random.default_rng(0)
layers = [Linear(64, 64, rng), ReLU(), Linear(64, 32, rng), ReLU(),
          Linear(32, 10, rng)]  # thêm lớp mà không phải suy ra gì mới
loader = DataLoader(X / 16, labels, 64, rng)
optimizer = SGD(layers, lr=0.2)

for epoch in range(1, 16):
    total, count = 0.0, 0
    for x, y in loader:
        out = x
        for layer in layers:  # lượt xuôi
            out = layer.forward(out)
        loss, delta = cross_entropy(out, y)
        optimizer.zero_grad()  # xóa gradient của bước trước
        for layer in reversed(layers):  # lượt ngược
            delta = layer.backward(delta)
        optimizer.step()  # cập nhật
        total, count = total + loss * len(y), count + len(y)  # (2)
    if epoch % 5 == 0:
        print(f"epoch {epoch:2d}: train loss {total / count:.4f}")
```

```output
epoch  5: train loss 0.2169
epoch 10: train loss 0.1025
epoch 15: train loss 0.0628
```

Thêm bao nhiêu lớp cũng được mà không phải suy ra công thức mới. Đó chính là điều PyTorch làm cho bạn.

### Tensor và autograd

```python no-run title="Đồ thị, gradient cộng dồn và no_grad"
import numpy as np
import torch

x = torch.tensor([[1.0, 2.0], [3.0, 4.0]])  # float32, shape: (2, 2)
w = torch.tensor([0.5, -1.0], requires_grad=True)  # tensor lá
loss = (x @ w).pow(2).mean()  # vô hướng
print("loss:", loss.item(), "| nút cuối:", type(loss.grad_fn).__name__)

loss.backward()
r = x @ w.detach()  # detach: cùng dữ liệu, ngoài đồ thị
print("autograd:", w.grad.tolist(), "| tay:", (x.T @ r).tolist())

(x @ w).pow(2).mean().backward()  # không xóa gradient cũ
print("gọi lần hai, cộng dồn:", w.grad.tolist())

with torch.no_grad():  # không ghi đồ thị: nhanh và nhẹ hơn
    print("requires_grad trong no_grad:", (x @ w).requires_grad)

array = np.ones(3)  # float64
shared = torch.from_numpy(array)  # dùng chung bộ nhớ với array
array[0] = 7
print("from_numpy:", shared.tolist(), shared.dtype)
```

```output
loss: 4.25 | nút cuối: MeanBackward0
autograd: [-9.0, -13.0] | tay: [-9.0, -13.0]
gọi lần hai, cộng dồn: [-18.0, -26.0]
requires_grad trong no_grad: False
from_numpy: [7.0, 1.0, 1.0] torch.float64
```

Loss là $\frac{1}{2}\lVert\mathbf{X}\mathbf{w}\rVert^2$ vì có hai mẫu, nên gradient bằng $\mathbf{X}^\top\mathbf{X}\mathbf{w}$, khớp với cột tính tay. Dòng `from_numpy` cho thấy hai cái bẫy cùng lúc: sửa mảng gốc là sửa luôn tensor, và `dtype` vẫn là `float64`. Muốn một bản sao đúng kiểu thì dùng `torch.tensor(array, dtype=torch.float32)`.

### Vòng lặp huấn luyện hoàn chỉnh

Đây là khung bạn sẽ dùng lại trong mọi dự án. Đọc `train_epoch` và `evaluate` thật kỹ, phần còn lại chỉ là chuẩn bị dữ liệu.

Hai class ở đầu ghi thêm một tên trong ngoặc: `class Digits(Dataset)` và `class MLP(nn.Module)`. Đó là [kế thừa](/lesson/python-cho-ml?muc=ke-thua-viet-them-len-mot-class-co-san): `MLP` nhận sẵn mọi thứ mà `nn.Module` làm được, ví dụ `.parameters()` và `.to(device)`, còn bạn chỉ viết phần riêng của mình. Dòng `super().__init__()` gọi phần chuẩn bị của `nn.Module` trước, thiếu nó là báo lỗi ngay:

```python no-run title="Dataset, nn.Module và vòng lặp có validation"
import copy

import torch
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from torch import nn
from torch.utils.data import DataLoader, Dataset


class Digits(Dataset):
    """Hai hàm bắt buộc: độ dài, và cách lấy mẫu thứ i."""

    def __init__(self, X, y) -> None:
        self.X = torch.tensor(X / 16, dtype=torch.float32)  # (n, 64)
        self.y = torch.tensor(y, dtype=torch.int64)  # (n,)

    def __len__(self) -> int:
        return len(self.y)

    def __getitem__(self, i: int) -> tuple[torch.Tensor, torch.Tensor]:
        return self.X[i], self.y[i]


class MLP(nn.Module):
    def __init__(self, d: int, m: int, K: int, drop: float) -> None:
        super().__init__()  # bắt buộc, trước khi gán lớp con
        self.net = nn.Sequential(
            nn.Linear(d, m), nn.ReLU(), nn.Dropout(drop),
            nn.Linear(m, m), nn.ReLU(), nn.Dropout(drop),
            nn.Linear(m, K),  # trả về logit, không có softmax
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.net(x)  # (B, d) -> (B, K)


def train_epoch(model, loader, loss_fn, optimizer, device) -> float:
    model.train()  # bật dropout
    total, count = 0.0, 0
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        loss = loss_fn(model(x), y)  # lượt xuôi
        optimizer.zero_grad()  # xóa gradient cũ
        loss.backward()  # lượt ngược
        optimizer.step()  # cập nhật tham số
        total += loss.item() * len(y)  # .item(): lấy số, bỏ đồ thị
        count += len(y)
    return total / count  # công thức (2)


@torch.no_grad()  # không ghi đồ thị
def evaluate(model, loader, loss_fn, device) -> tuple[float, float]:
    model.eval()  # tắt dropout
    total, correct, count = 0.0, 0, 0
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        logits = model(x)
        total += loss_fn(logits, y).item() * len(y)
        correct += (logits.argmax(dim=1) == y).sum().item()
        count += len(y)
    return total / count, correct / count


torch.manual_seed(0)
device = "cuda" if torch.cuda.is_available() else "cpu"
X, y = load_digits(return_X_y=True)
X_rest, X_test, y_rest, y_test = train_test_split(
    X, y, test_size=0.2, random_state=0, stratify=y)
X_train, X_val, y_train, y_val = train_test_split(
    X_rest, y_rest, test_size=0.25, random_state=0, stratify=y_rest)
train_loader = DataLoader(Digits(X_train, y_train), 64, shuffle=True)
val_loader = DataLoader(Digits(X_val, y_val), 256)
test_loader = DataLoader(Digits(X_test, y_test), 256)

model = MLP(64, 128, 10, drop=0.2).to(device)
loss_fn = nn.CrossEntropyLoss()
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-3)
print("tham số:", sum(p.numel() for p in model.parameters()))
first_loss, _ = evaluate(model, val_loader, loss_fn, device)
print(f"val loss trước khi học: {first_loss:.3f}")

best_loss, best_state = float("inf"), None
for epoch in range(1, 31):
    train_loss = train_epoch(model, train_loader, loss_fn, optimizer,
                             device)
    val_loss, val_acc = evaluate(model, val_loader, loss_fn, device)
    if val_loss < best_loss:  # giữ bản tốt nhất, không phải bản cuối
        best_loss, best_epoch = val_loss, epoch
        best_state = copy.deepcopy(model.state_dict())
    if epoch % 10 == 0:
        print(f"epoch {epoch}: train {train_loss:.3f}, "
              f"val {val_loss:.3f}, val acc {val_acc:.3f}")

model.load_state_dict(best_state)
test_loss, test_acc = evaluate(model, test_loader, loss_fn, device)
print(f"bản tốt nhất ở epoch {best_epoch}: test acc {test_acc:.3f}")
```

```output
tham số: 26122
val loss trước khi học: 2.307
epoch 10: train 0.251, val 0.202, val acc 0.944
epoch 20: train 0.113, val 0.127, val acc 0.969
epoch 30: train 0.086, val 0.118, val acc 0.972
bản tốt nhất ở epoch 30: test acc 0.972
```

- Loss trước khi học gần $\log 10 \approx 2{,}303$, đúng như bài hồi quy logistic đã nói về mô hình chưa biết gì.
- Ở epoch 10, train loss *cao hơn* validation loss. Không phải lỗi: train loss được đo lúc dropout đang bật.
- `copy.deepcopy` là bắt buộc. `state_dict()` trỏ thẳng vào các tensor đang được cập nhật, nên nếu chỉ gán thì "bản tốt nhất" sẽ luôn là bản mới nhất.

### Thử nhanh: bắt mô hình học thuộc một mẻ

Mạng đủ lớn thì phải đưa được loss của **một** mẻ về gần 0. Không làm được nghĩa là có lỗi trong mô hình, trong loss hoặc trong nhãn, và chạy thêm 10 tiếng cũng vô ích:

```python no-run title="Bài thử vài giây tìm ra nhiều lỗi"
import torch
from torch import nn


def overfit_one_batch(final: nn.Module, seed: int = 0) -> float:
    """Loss sau 300 bước trên đúng 32 mẫu ngẫu nhiên."""
    torch.manual_seed(seed)
    x, y = torch.randn(32, 20), torch.randint(0, 5, (32,))
    model = nn.Sequential(nn.Linear(20, 64), nn.ReLU(),
                          nn.Linear(64, 5), final)
    optimizer = torch.optim.Adam(model.parameters(), lr=1e-2)
    for _ in range(300):
        loss = nn.functional.cross_entropy(model(x), y)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
    return loss.item()


print(f"mô hình đúng:        {overfit_one_batch(nn.Identity()):.4f}")
print(f"thừa softmax cuối:   {overfit_one_batch(nn.Softmax(dim=1)):.4f}")
print(f"thừa ReLU cuối:      {overfit_one_batch(nn.ReLU()):.4f}")
```

```output
mô hình đúng:        0.0002
thừa softmax cuối:   0.9049
thừa ReLU cuối:      0.2517
```

Nhãn ở đây hoàn toàn ngẫu nhiên mà mô hình đúng vẫn học thuộc được. Hai mô hình sai kẹt lại ở mức loss cao hơn hẳn. Bài thử này mất vài giây và cứu bạn rất nhiều lần.

### Checkpoint: dừng rồi chạy tiếp

```python no-run title="Dừng giữa chừng rồi chạy tiếp, kết quả trùng khớp"
import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset


def build():
    """Mô hình, optimizer và loader với cùng điểm xuất phát."""
    torch.manual_seed(0)
    X = torch.randn(512, 10)
    y = (X[:, 0] * X[:, 1] > 0).long()  # nhãn dạng XOR
    order = torch.Generator().manual_seed(1)  # riêng cho việc xáo
    loader = DataLoader(TensorDataset(X, y), 32, shuffle=True,
                        generator=order)
    model = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 2))
    optimizer = torch.optim.Adam(model.parameters(), lr=1e-2)
    return model, optimizer, loader, order


def run(model, optimizer, loader, epochs: int) -> float:
    for _ in range(epochs):
        for x, y in loader:
            loss = nn.functional.cross_entropy(model(x), y)
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
    return loss.item()


model, optimizer, loader, order = build()
print(f"chạy liền 10 epoch:        {run(model, optimizer, loader, 10):.6f}")

model, optimizer, loader, order = build()
run(model, optimizer, loader, 5)
torch.save({"epoch": 5, "model": model.state_dict(),
            "optimizer": optimizer.state_dict(),
            "order": order.get_state()}, "checkpoint.pt")

for complete in (True, False):
    model, optimizer, loader, order = build()  # như một tiến trình mới
    saved = torch.load("checkpoint.pt", weights_only=True)
    model.load_state_dict(saved["model"])
    if complete:
        optimizer.load_state_dict(saved["optimizer"])
        order.set_state(saved["order"])
    name = "đủ trạng thái" if complete else "chỉ trọng số"
    print(f"5 + 5 epoch, {name}: {run(model, optimizer, loader, 5):.6f}")
```

```output
chạy liền 10 epoch:        0.146147
5 + 5 epoch, đủ trạng thái: 0.146147
5 + 5 epoch, chỉ trọng số: 0.160357
```

Chỉ lưu trọng số thì vẫn chạy tiếp được, nhưng Adam mất trí nhớ và thứ tự dữ liệu quay về từ đầu. Để chạy tiếp cần lưu: mô hình, optimizer, lịch learning rate, bộ sinh số ngẫu nhiên và số epoch. Để dự đoán thì chỉ cần mô hình. Giữ nguyên `weights_only=True`: nó chặn mã lạ giấu trong file checkpoint tải từ internet.

### Thuê mấy người phụ là đủ?

Giả lập công thức (4) với 1.000 lô, mỗi lô nạp 0,3 giây và tính 0,1 giây:

```python title="GPU bận được bao nhiêu phần trăm?"
import heapq


def mot_epoch(so_lo: int, nap: float, tinh: float, phu: int):
    """Trả về (tổng giây, tỉ lệ thời gian GPU có việc)."""
    if phu == 0:                      # người huấn luyện tự đi nạp dữ liệu
        tong = so_lo * (nap + tinh)
        return tong, so_lo * tinh / tong
    ranh = [0.0] * phu                # lúc từng người phụ rảnh tay
    xong_gpu = 0.0
    for _ in range(so_lo):
        lo_xong = heapq.heappop(ranh) + nap
        heapq.heappush(ranh, lo_xong)
        # GPU chỉ bắt đầu khi lô đã nạp xong và lô trước đã tính xong
        xong_gpu = max(xong_gpu, lo_xong) + tinh
    return xong_gpu, so_lo * tinh / xong_gpu


for phu in (0, 1, 2, 4, 8):
    giay, ban = mot_epoch(so_lo=1000, nap=0.30, tinh=0.10, phu=phu)
    print(f"{phu} người phụ: {giay:5.0f} giây, GPU bận {ban:4.0%}")
```

```output
0 người phụ:   400 giây, GPU bận  25%
1 người phụ:   300 giây, GPU bận  33%
2 người phụ:   150 giây, GPU bận  67%
4 người phụ:   100 giây, GPU bận 100%
8 người phụ:   100 giây, GPU bận 100%
```

Bốn người phụ rút một epoch từ 400 xuống 100 giây mà không đụng gì tới mô hình. Người thứ năm trở đi thì vô ích. Trong PyTorch, đó là tham số `num_workers` của `DataLoader`. Khối dưới đo thật, và giải luôn một chuyện khác: các câu dài ngắn không đều thì ghép thành một bảng kiểu gì? `collate_fn` là nơi bạn quyết định điều đó:

```python no-run title="num_workers và collate_fn"
import time

import torch
from torch import nn
from torch.utils.data import DataLoader, Dataset


class CauDaiNgan(Dataset):
    """600 câu dài ngắn khác nhau, mỗi câu mất 2 ms để đọc từ đĩa."""

    def __init__(self) -> None:
        g = torch.Generator().manual_seed(0)
        dai = torch.randint(3, 40, (600,), generator=g).tolist()
        self.cau = [torch.randint(1, 1000, (n,), generator=g)
                    for n in dai]

    def __len__(self) -> int:
        return len(self.cau)

    def __getitem__(self, i: int) -> torch.Tensor:
        time.sleep(0.002)  # giả làm việc đọc file, giải nén ảnh
        return self.cau[i]


def dem_cho_bang(lo: list[torch.Tensor]) -> tuple[torch.Tensor, ...]:
    """Ghép các câu dài ngắn thành một bảng, thêm số 0 vào cuối."""
    dai = torch.tensor([len(c) for c in lo])  # (B,)
    x = nn.utils.rnn.pad_sequence(lo, batch_first=True)  # (B, T)
    return x, dai


if __name__ == "__main__":  # bắt buộc khi có người phụ
    data = CauDaiNgan()
    for phu in (0, 2, 4):
        nap = DataLoader(data, batch_size=32, collate_fn=dem_cho_bang,
                         num_workers=phu, persistent_workers=phu > 0)
        list(nap)  # lượt đầu gồm cả thời gian gọi người phụ dậy
        luc = time.perf_counter()
        cac_lo = list(nap)
        print(f"{phu} người phụ: {time.perf_counter() - luc:.2f} giây")
    x, dai = cac_lo[0]
    print("một lô:", tuple(x.shape), "| câu dài nhất", dai.max().item(),
          f"| phần đệm {(x == 0).float().mean():.0%}")
```

```output
0 người phụ: 1.26 giây
2 người phụ: 0.67 giây
4 người phụ: 0.34 giây
một lô: (32, 39) | câu dài nhất 39 | phần đệm 36%
```

Vì sao 36% số ô là phần đệm? Mỗi lô phải dài bằng câu dài nhất của nó. Xếp các câu dài gần bằng nhau vào cùng một lô thì bớt phí. Nhớ trả về cả `dai`, độ dài thật của từng câu, để mô hình biết chỗ nào là đệm.

Nếu huấn luyện trên GPU, thêm `pin_memory=True` vào `DataLoader` và gọi `x.to(device, non_blocking=True)`: dữ liệu được chép sang GPU trong lúc GPU vẫn đang tính.

### Một dòng để chạy nhanh hơn: `torch.compile`

Bình thường PyTorch làm từng phép một: tính xong `tanh` cho cả bảng, cất đi, rồi mới lấy ra nhân. `torch.compile` đọc trước cả chuỗi phép tính, gộp chúng lại rồi viết ra mã máy riêng cho mô hình của bạn:

```python no-run title="Trước và sau khi biên dịch, đo trên CPU"
import time

import torch
from torch import nn


class Khoi(nn.Module):
    """Vài phép tính nhỏ trên từng ô, nối đuôi nhau."""

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        cong = torch.sigmoid(1.7 * x + 0.3)
        y = torch.tanh(x) * cong + 0.1 * x * x
        return y / (1 + y.abs()) + 0.5 * x


torch.manual_seed(0)
thuong = nn.Sequential(*[Khoi() for _ in range(8)]).eval()
x = torch.randn(4096, 1024)
nhanh = torch.compile(thuong)


def do_giay(ham, lan: int = 5) -> float:
    ham(x)  # lượt khởi động, không tính giờ
    t = []
    for _ in range(lan):
        luc = time.perf_counter()
        ham(x)
        t.append(time.perf_counter() - luc)
    return sorted(t)[lan // 2]


with torch.inference_mode():
    luc = time.perf_counter()
    lech = (nhanh(x) - thuong(x)).abs().max().item()
    lan_dau = time.perf_counter() - luc
    cham, le = do_giay(thuong), do_giay(nhanh)
print(f"lượt đầu, gồm cả biên dịch: {lan_dau:.1f} giây")
print(f"mỗi lượt sau: {cham * 1000:.0f} ms thường, {le * 1000:.0f} ms "
      f"đã biên dịch, nhanh gấp {cham / le:.1f}")
print("kết quả lệch nhau nhiều nhất:", f"{lech:.0e}")
```

```output
lượt đầu, gồm cả biên dịch: 14.2 giây
mỗi lượt sau: 398 ms thường, 140 ms đã biên dịch, nhanh gấp 2.8
kết quả lệch nhau nhiều nhất: 2e-07
```

Con số của bạn sẽ khác, tùy máy và tùy mô hình. Mô hình chủ yếu là nhân ma trận to thì được lợi ít hơn, vì phép nhân vốn đã rất nhanh. Hai điều cần nhớ. Lượt đầu rất chậm vì phải biên dịch: ở đây mất hơn 14 giây, nên phải chạy chừng 55 lượt mới hòa vốn. (Chạy lại chương trình thì nhanh hơn, vì PyTorch cất sẵn kết quả biên dịch trên đĩa.) Và nếu shape đầu vào thay đổi liên tục, nó có thể phải biên dịch lại nhiều lần. Hãy viết và gỡ lỗi mô hình như thường trước, thêm dòng này sau cùng.

### PyTorch, Keras hay JAX?

| Thư viện | Cảm giác khi dùng | Hay gặp ở |
|---|---|---|
| **PyTorch** | viết như Python thường, tự viết vòng lặp | nghiên cứu, LLM, phần lớn tin tuyển dụng |
| **Keras** (chạy trên TensorFlow, JAX hoặc PyTorch) | gọi `model.fit(X, y)` là xong | lớp học, dự án gọn, hệ thống cũ chạy TensorFlow |
| **JAX** | viết hàm toán thuần, thêm `jit`, `grad`, `vmap` | nghiên cứu, huấn luyện cỡ lớn trên TPU |

Khái niệm thì y như nhau: tensor, gradient tự động, mẻ, epoch, optimizer. Học kỹ một cái thì đọc được cả ba. Khóa học chọn PyTorch vì gần như mọi mô hình mở đều có bản PyTorch.

## Bẫy thường gặp trong production

### Quên model.eval()

```python no-run title="Cùng một ảnh, năm câu trả lời khác nhau"
import torch
from torch import nn

torch.manual_seed(0)
model = nn.Sequential(nn.Linear(8, 64), nn.ReLU(), nn.Dropout(0.5),
                      nn.Linear(64, 1), nn.Sigmoid())
x = torch.randn(1, 8)

with torch.no_grad():  # no_grad KHÔNG tắt dropout
    model.train()
    noisy = [round(model(x).item(), 3) for _ in range(5)]
    model.eval()
    stable = {round(model(x).item(), 3) for _ in range(5)}
print("train():", noisy)
print("eval(): ", stable)
```

```output
train(): [0.534, 0.591, 0.55, 0.577, 0.568]
eval():  {0.555}
```

`eval()` và `no_grad()` là hai việc khác nhau. `eval()` tắt dropout. `no_grad()` chỉ thôi ghi đồ thị cho nhẹ máy. Khi đánh giá cần cả hai, và phải gọi lại `train()` trước epoch sau. Trên server, dấu hiệu quen thuộc là cùng một yêu cầu mà mỗi lần ra một kết quả.

### Giữ cả đồ thị chỉ vì muốn ghi log

Viết `total += loss` thay cho `total += loss.item()` thì `total` là một tensor nối với đồ thị của **mọi** mẻ đã qua. Bộ nhớ tăng dần rồi hết giữa epoch, dù batch size không đổi. Dùng `.item()` để lấy con số, `.detach().cpu()` để lấy tensor.

### Lấy trung bình của các trung bình

```python title="Batch cuối lẻ làm sai con số báo cáo"
import numpy as np

correct = np.array([1] * 950 + [0] * 26)  # 976 mẫu, sai dồn về cuối
batches = [correct[i : i + 64] for i in range(0, len(correct), 64)]
print("kích thước batch cuối:", len(batches[-1]))
wrong = np.mean([batch.mean() for batch in batches])
right = sum(batch.sum() for batch in batches) / len(correct)
print(f"trung bình các batch: {wrong:.4f}")
print(f"accuracy thật:        {right:.4f}")
```

```output
kích thước batch cuối: 16
trung bình các batch: 0.9277
accuracy thật:        0.9734
```

Mẻ 16 mẫu được tính nặng ngang mẻ 64 mẫu. Ví dụ này cố ý dồn mẫu sai về cuối nên lệch hơn bốn điểm phần trăm. Với dữ liệu xáo đều thì lệch ít hơn, nhưng vẫn đủ để chọn nhầm mô hình. Hãy cộng hết rồi chia một lần như (2). Với precision, F1 hay AUC thì phải gom mọi dự đoán lại rồi mới tính.

### Optimizer giữ tham số cũ

```python no-run title="Thay lớp cuối sau khi đã tạo optimizer"
import torch
from torch import nn

torch.manual_seed(0)
model = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 3))
optimizer = torch.optim.SGD(model.parameters(), lr=0.1)
model[2] = nn.Linear(8, 5)  # bài toán mới có 5 lớp

before = [p.detach().clone() for p in model.parameters()]
x, y = torch.randn(16, 4), torch.randint(0, 5, (16,))
nn.functional.cross_entropy(model(x), y).backward()
optimizer.step()
for (name, p), old in zip(model.named_parameters(), before):
    print(f"{name:8s} được cập nhật: {not torch.equal(p, old)}")
```

```output
0.weight được cập nhật: True
0.bias   được cập nhật: True
2.weight được cập nhật: False
2.bias   được cập nhật: False
```

Optimizer nhận danh sách tham số lúc được tạo, và không biết bạn đã thay lớp. Lớp mới có gradient mà không ai cập nhật. Thứ tự an toàn: dựng mô hình, thay lớp, chuyển sang `device`, rồi mới tạo optimizer.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "zero-grad-sai-cho",
    "prompt": "Đồng nghiệp viết theo thứ tự: `loss.backward()`, `optimizer.zero_grad()`, `optimizer.step()`. Optimizer là SGD thường. Điều gì xảy ra?",
    "options": [
      { "text": "Mô hình học bình thường, vì đủ cả ba dòng thì thứ tự không quan trọng", "explanation": "Thứ tự quyết định `step()` nhìn thấy gradient nào. Ở đây gradient đã bị xóa trước khi dùng." },
      { "text": "Loss đứng yên quanh giá trị ban đầu, vì `step()` không còn gradient để dùng", "explanation": "Đúng. `zero_grad()` đặt `.grad` về `None`, nên `step()` bỏ qua mọi tham số. Loss chỉ dao động vì các mẻ khác nhau.", "correct": true },
      { "text": "Gradient cộng dồn qua các bước, nên loss tăng dần rồi thành `nan`", "explanation": "Đó là khi **quên** `zero_grad()`. Ở đây nó vẫn được gọi, chỉ sai chỗ." },
      { "text": "PyTorch báo lỗi ngay ở `step()`, vì gradient của mọi tham số là `None`", "explanation": "Optimizer lặng lẽ bỏ qua tham số không có gradient. Đó là lý do lỗi này khó thấy." }
    ]
  },
  {
    "id": "val-tot-hon-train",
    "prompt": "Mạng có dropout 0,5. Suốt 20 epoch đầu, validation loss **thấp hơn** train loss. Hai tập được chia ngẫu nhiên. Giải thích nào hợp lý nhất?",
    "options": [
      { "text": "Tập validation bị lộ sang train, nên mô hình đã biết trước đáp án", "explanation": "Lộ đề làm validation tốt bất ngờ, nhưng không làm nó tốt hơn chính tập train." },
      { "text": "Mô hình đang học vẹt, vì hai loss đáng lẽ phải gần bằng nhau", "explanation": "Học vẹt cho hình ảnh ngược lại: train loss thấp hơn validation loss và khoảng cách rộng dần." },
      { "text": "Train loss được đo lúc dropout đang bật, còn validation thì không", "explanation": "Đúng. Train loss còn là trung bình của cả epoch, tính cả những bước mà trọng số chưa tốt bằng lúc cuối. Muốn so công bằng, chạy `evaluate` trên cả tập train.", "correct": true }
    ]
  },
  {
    "id": "resume-loss-nhay",
    "prompt": "Bạn nạp checkpoint để chạy tiếp. Loss đang ở 0,21 nhảy lên 0,38 trong vài chục bước rồi mới giảm lại. Checkpoint chỉ có `model.state_dict()`, optimizer là Adam. Nguyên nhân khả dĩ nhất?",
    "options": [
      { "text": "File checkpoint bị hỏng một phần nên vài lớp phải học lại", "explanation": "File hỏng thường gây lỗi khi nạp, hoặc cho loss gần mức của mô hình chưa học." },
      { "text": "Trạng thái của Adam và lịch learning rate bắt đầu lại từ đầu", "explanation": "Đúng. Adam mất trí nhớ nên các bước đầu dài gần bằng learning rate ở mọi tham số. Hãy lưu cả hai.", "correct": true },
      { "text": "Quên gọi `model.eval()` sau khi nạp nên dropout vẫn còn bật", "explanation": "Đang huấn luyện thì mô hình phải ở chế độ `train()`. Nó cũng không giải thích vì sao loss giảm lại sau vài chục bước." }
    ]
  },
  {
    "id": "accumulation-chia",
    "prompt": "Bạn cộng dồn gradient qua 8 mẻ nhỏ bằng nhau, mỗi lần gọi `loss.backward()` với loss trung bình của mẻ nhỏ, rồi `step()` một lần. Optimizer là SGD. So với mẻ lớn gấp 8, bạn đang làm gì?",
    "options": [
      { "text": "Giống hệt, vì `backward()` cộng dồn gradient", "explanation": "Cộng dồn cho ra **tổng** của 8 gradient trung bình, trong khi mẻ lớn dùng trung bình của chúng." },
      { "text": "Dùng learning rate nhỏ hơn 8 lần", "explanation": "Ngược chiều. Tổng lớn hơn trung bình, nên bước dài hơn." },
      { "text": "Dùng learning rate lớn hơn 8 lần", "explanation": "Đúng. Theo (3), mỗi loss phải nhân với $B_k / B = 1/8$. Thiếu hệ số này thì gradient lớn gấp 8 lần.", "correct": true }
    ]
  }
]
```

### Bài tập

Viết `accumulated_step(model, optimizer, x, y, micro)`: chia mẻ `(x, y)` thành các phần tối đa `micro` mẫu, cộng dồn gradient, rồi cập nhật một lần. Kết quả phải trùng với cập nhật bằng cả mẻ, kể cả khi phần cuối nhỏ hơn. Kiểm tra với mẻ 50 mẫu và `micro=16`, và cho thấy cách chia đều cho số phần thì sai.

````solution title="Lời giải"
Với batch 50 và `micro=16`, các phần có 16, 16, 16 và 2 mẫu. Trọng số đúng theo (3) là $B_k / B$, tức 0,32 cho ba phần đầu và 0,04 cho phần cuối. Chia đều cho 4 thì hai mẫu cuối được tính nặng gấp hơn sáu lần.

```python no-run title="Gradient accumulation khớp với batch lớn"
import copy

import torch
from torch import nn


def accumulated_step(model: nn.Module, optimizer: torch.optim.Optimizer,
                     x: torch.Tensor, y: torch.Tensor, micro: int,
                     weighted: bool = True) -> None:
    """Một lần cập nhật, mỗi lúc chỉ giữ đồ thị của `micro` mẫu."""
    optimizer.zero_grad()  # chỉ xóa một lần, trước mọi phần
    parts = list(zip(x.split(micro), y.split(micro)))
    for part_x, part_y in parts:
        loss = nn.functional.cross_entropy(model(part_x), part_y)
        weight = len(part_y) / len(y) if weighted else 1 / len(parts)
        (loss * weight).backward()  # cộng vào .grad, bỏ đồ thị
    optimizer.step()


torch.manual_seed(0)
x, y = torch.randn(50, 6), torch.randint(0, 3, (50,))
start = nn.Sequential(nn.Linear(6, 16), nn.ReLU(), nn.Linear(16, 3))
start = start.double()  # float64 để so sánh chặt
x = x.double()


def updated(micro: int, weighted: bool = True) -> torch.Tensor:
    """Mọi tham số sau một bước, nối thành một vector."""
    model = copy.deepcopy(start)
    optimizer = torch.optim.SGD(model.parameters(), lr=0.1)
    accumulated_step(model, optimizer, x, y, micro, weighted)
    return nn.utils.parameters_to_vector(model.parameters())


full = updated(micro=50)
print("B_k / B khớp batch lớn:", torch.allclose(full, updated(16)))
print("chia đều khớp:         ",
      torch.allclose(full, updated(16, weighted=False)))
```

```output
B_k / B khớp batch lớn: True
chia đều khớp:          False
```

Trong vòng lặp thật, bạn thường lấy micro-batch thẳng từ `DataLoader` và gọi `step()` sau mỗi $M$ batch. Nhớ xử lý phần dư ở cuối epoch, và để lịch learning rate đếm theo số lần `step()`, không theo số micro-batch.
````

Luyện thêm có máy chấm (chỉ cần NumPy): [Adam một bước](/practice/adam-mot-buoc), [chia lô](/practice/chia-lo), [dropout](/practice/dropout), [autograd tí hon](/practice/autograd-ti-hon).

Vòng lặp đã đúng, nhưng khi mạng sâu hơn, loss vẫn có thể đứng yên hoặc thành `nan`. Bài [huấn luyện mạng sâu ổn định](/lesson/huan-luyen-mang-sau) giải thích vì sao, và cách chữa.
