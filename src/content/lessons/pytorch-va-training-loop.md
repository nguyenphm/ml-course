## Trực giác

MLP tự viết ở [bài trước](/lesson/mang-neural-va-backpropagation) chạy đúng. Tuần này bạn nhận ba yêu cầu mới:

- Thêm hai lớp ẩn và dropout. Bạn phải suy ra và kiểm tra lại toàn bộ lượt ngược.
- Chạy trên GPU. NumPy không chạy trên GPU.
- Máy có thể bị thu hồi lúc nửa đêm. Lần chạy 10 giờ phải tiếp tục được từ chỗ dừng, chứ không làm lại từ đầu.

**PyTorch** lo hai việc đầu: tensor chạy được trên GPU, và **autograd** tự làm lượt ngược cho mọi lượt xuôi bạn viết. Việc thứ ba, và mọi quyết định trong quá trình học, nằm ở **training loop** (vòng lặp huấn luyện) do chính bạn viết.

Vòng lặp đó chỉ dài khoảng hai mươi dòng, nhưng phần lớn lỗi deep learning khó tìm lại nằm ở đây. Lý do là chúng không báo lỗi. Quên xóa gradient, quên đổi chế độ khi đánh giá, tính trung bình sai: chương trình vẫn chạy và loss vẫn giảm, chỉ là kết quả kém hơn mức có thể. Bài này viết vòng lặp một lần cho đúng, và chỉ ra từng dòng bảo vệ bạn khỏi lỗi gì.

## Nền tảng toán học

### Tensor: mảng kèm dtype, device và gradient

**Tensor** của PyTorch là mảng nhiều chiều với cùng quy tắc shape, broadcasting và slicing như [NumPy](/lesson/numpy-va-vectorization). Có thêm ba thuộc tính cần để ý:

| Thuộc tính | Ý nghĩa | Lỗi thường gặp |
|---|---|---|
| `dtype` | Kiểu số. Mặc định `float32`, còn NumPy mặc định `float64` | Trộn `float64` từ NumPy với trọng số `float32` |
| `device` | Nơi chứa dữ liệu: `cpu`, `cuda`, `mps` | Mô hình ở GPU, batch còn ở CPU |
| `requires_grad` | Có ghi lại phép tính để lấy gradient hay không | Bật cho dữ liệu, hoặc quên tắt khi đánh giá |

Nhãn cho `cross_entropy` là chỉ số lớp nên phải có kiểu `int64`, shape $(B)$, không phải one-hot.

### Autograd tính gì

Mỗi phép tính trên tensor có `requires_grad=True` thêm một nút vào computational graph. Khi gọi `loss.backward()`, autograd đi ngược đồ thị. Với phép tính $\mathbf{y} = f(\mathbf{x})$, nó không tạo ra Jacobian mà chỉ tính tích của Jacobian với gradient đang chảy về:

$$
\frac{\partial \mathcal{L}}{\partial \mathbf{x}} = \mathbf{J}^\top \frac{\partial \mathcal{L}}{\partial \mathbf{y}},
\qquad
\mathbf{J} = \frac{\partial \mathbf{y}}{\partial \mathbf{x}}
\tag{1}
$$

- $\mathbf{x}$: $(d)$, $\mathbf{y}$: $(m)$, $\mathbf{J}$: $(m \times d)$. Gradient theo $\mathbf{x}$: $(d \times m)(m) = (d)$.

Đây là **vector-Jacobian product**. Với ReLU trên một triệu phần tử, $\mathbf{J}$ là ma trận chéo có $10^{12}$ ô, còn tích (1) chỉ là một phép nhân từng phần tử. Lượt ngược phải bắt đầu từ một số duy nhất, nên `backward()` chỉ gọi thẳng được trên loss vô hướng.

Ba quy ước cần nhớ:

- Gradient được lưu ở `.grad` của các **tensor lá** (leaf), tức các tham số do bạn tạo ra.
- `backward()` **cộng thêm** vào `.grad`, không ghi đè.
- Sau `backward()`, đồ thị bị giải phóng. Lượt xuôi sau tạo đồ thị mới.

### Batch, bước và epoch

Mỗi bước huấn luyện dùng một **mini-batch** gồm $B$ mẫu. Một **epoch** là một lần đi hết tập train, tức $\lceil n / B \rceil$ bước. Với $n = 1347$ và $B = 64$, một epoch có 22 bước, và batch cuối chỉ có 3 mẫu.

Batch cuối lẻ khiến cách tính trung bình trở nên quan trọng. Gọi $\ell_k$ là loss trung bình của batch $k$ và $B_k$ là số mẫu của nó. Loss trên cả tập là trung bình **có trọng số**:

$$
\mathcal{L} = \frac{\sum_{k=1}^{M} B_k\, \ell_k}{\sum_{k=1}^{M} B_k}
\tag{2}
$$

- $\ell_k$, $B_k$: vô hướng. $M$ là số batch. Trung bình thường $\frac{1}{M}\sum_k \ell_k$ chỉ bằng (2) khi mọi batch cùng kích thước.

### Gradient accumulation

GPU chỉ chứa được 16 mẫu, nhưng bạn muốn cập nhật như với batch 64. Từ (2), gradient của batch lớn là trung bình có trọng số của gradient từng phần:

$$
\nabla \mathcal{L}(\boldsymbol{\theta}) = \sum_{k=1}^{M} \frac{B_k}{B}\, \nabla \ell_k(\boldsymbol{\theta}),
\qquad B = \sum_{k=1}^{M} B_k
\tag{3}
$$

- $\boldsymbol{\theta}$ và mọi gradient: $(p)$, với $p$ là số tham số.

Vì `backward()` cộng dồn, ta chỉ cần nhân mỗi loss với $B_k / B$, gọi `backward()` lần lượt, rồi cập nhật một lần. Đổi lại, một bước lâu hơn. Đẳng thức (3) không còn đúng khi mạng có batch normalization, vì lớp đó dùng thống kê của từng phần nhỏ. Bài sau nói kỹ hơn.

### Bộ nhớ khi huấn luyện

Với $p$ tham số `float32` (4 byte), Adam cần giữ tham số, gradient và hai trung bình trượt $\mathbf{m}$, $\mathbf{v}$ của [bài tối ưu](/lesson/toi-uu-voi-gradient-descent). Tổng là $4 \cdot 4p = 16p$ byte, chưa kể giá trị trung gian. Mô hình 1 tỉ tham số cần 4 GB để dự đoán nhưng ít nhất 16 GB để huấn luyện.

## Trực quan hóa và video

![Vòng lặp huấn luyện gồm năm bước nối thành vòng: lấy batch, lượt xuôi và loss, zero_grad, backward, step. Bên cạnh là nhánh đánh giá sau mỗi epoch: eval và no_grad, tính loss trên tập validation, lưu checkpoint nếu tốt hơn, rồi trở lại chế độ train.](/images/vong-lap-huan-luyen.svg)

Nhánh bên phải chạy một lần sau mỗi epoch và **không bao giờ** gọi `backward()`. Hai nhánh dùng chung một mô hình, nên chúng phải trả mô hình về đúng chế độ cho nhau.

**Tự thử:** trả lời trước, rồi kiểm tra bằng code ở phần sau.

1. Tập train có 1347 mẫu, $B = 64$, huấn luyện 20 epoch. Có bao nhiêu lần cập nhật? Với `drop_last=True` thì sao?
2. Trong hình, chuyển `zero_grad()` vào **giữa** `backward()` và `step()`. Tham số thay đổi thế nào?
3. Mở [Backprop Stepper](/playground?id=backprop-stepper). Nút **Forward step**, **Backward step** và **Cập nhật trọng số** ứng với dòng nào của vòng lặp?

### Video tham khảo

```video
{
  "title": "The Fundamentals of Autograd",
  "source": "PyTorch",
  "youtubeId": "M0fX15_-xrY",
  "searchQuery": "PyTorch official Introduction to PyTorch autograd training models tutorial"
}
```

```video
{
  "title": "Building makemore Part 2: MLP",
  "source": "Andrej Karpathy",
  "youtubeId": "TCH_1BHY58I",
  "searchQuery": "Andrej Karpathy building makemore part 2 MLP"
}
```

## Code thực hành

### Bộ khung của PyTorch, viết bằng NumPy

Trước khi dùng thư viện, hãy dựng một bản thu nhỏ. Mỗi lớp biết tự đi xuôi và đi ngược, `DataLoader` sinh batch, `SGD` cập nhật. Tên gọi giống PyTorch để bạn thấy từng phần làm gì.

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

Loss là $\frac{1}{2}\lVert\mathbf{X}\mathbf{w}\rVert^2$ vì có hai mẫu, nên gradient bằng $\mathbf{X}^\top\mathbf{X}\mathbf{w}$. Dòng `from_numpy` cho thấy hai cái bẫy cùng lúc: sửa mảng gốc là sửa tensor, và `dtype` vẫn là `float64`. Hãy dùng `torch.tensor(array, dtype=torch.float32)` khi muốn một bản sao đúng kiểu.

### Training loop hoàn chỉnh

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

Loss trước khi học gần $\ln 10 \approx 2.303$, đúng như bài 2.2 dự đoán. Ở epoch 10, train loss cao hơn validation loss. Đó không phải lỗi: train loss được đo khi dropout đang bật. `copy.deepcopy` là cần thiết: `state_dict()` trả về tham chiếu tới chính các tensor đang được cập nhật, nên nếu chỉ gán, bản "tốt nhất" sẽ luôn là bản mới nhất.

### Kiểm tra trước khi chạy lâu: học thuộc một batch

Mạng đủ lớn phải đưa được loss của **một** batch về gần 0. Nếu không, có lỗi trong mô hình, loss hoặc nhãn, và chạy thêm 10 giờ cũng vô ích.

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

Nhãn ở đây hoàn toàn ngẫu nhiên mà mô hình đúng vẫn học thuộc được. Hai mô hình sai dừng lại ở mức loss cao hơn hẳn.

### Checkpoint để tiếp tục đúng chỗ dừng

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

Chỉ lưu trọng số thì vẫn chạy tiếp được, nhưng Adam mất hết $\mathbf{m}$, $\mathbf{v}$ và thứ tự dữ liệu quay về từ đầu. Checkpoint để tiếp tục huấn luyện cần: mô hình, optimizer, lịch learning rate, bộ sinh số ngẫu nhiên và số epoch. Để dự đoán thì chỉ cần mô hình. `weights_only=True` chặn việc chạy mã lạ giấu trong file checkpoint, nên đừng tắt nó với file tải từ internet.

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

`eval()` và `no_grad()` là hai việc khác nhau. `eval()` đổi hành vi của dropout và batch normalization. `no_grad()` chỉ ngừng ghi đồ thị. Khi đánh giá cần cả hai, và phải gọi lại `train()` trước epoch sau. Trên server, dấu hiệu quen thuộc là cùng một yêu cầu cho kết quả khác nhau.

### Giữ cả đồ thị chỉ vì muốn ghi log

Viết `total += loss` thay cho `total += loss.item()` thì `total` là một tensor nối với đồ thị của **mọi** batch đã qua. Bộ nhớ tăng đều sau mỗi bước rồi hết giữa epoch, dù batch size không đổi. Lưu `outputs.append(logits)` để tính metric cũng gây chuyện tương tự. Dùng `.item()` cho số và `.detach().cpu()` cho tensor.

Trên GPU, `.item()` buộc CPU chờ GPU tính xong. Gọi nó ở mỗi bước làm chậm mô hình nhỏ, nên có thể cộng `loss.detach()` rồi chỉ lấy số vài chục bước một lần.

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

Batch 16 mẫu được tính nặng ngang batch 64 mẫu. Ví dụ này cố ý dồn mẫu sai về cuối nên lệch hơn bốn điểm phần trăm. Với dữ liệu xáo đều, độ lệch thường nhỏ hơn nhiều, nhưng vẫn có thể đủ để chọn nhầm mô hình. Hãy cộng tổng rồi chia một lần như (2). Với precision, F1 hay AUC, đừng lấy trung bình theo batch: gom mọi dự đoán lại rồi tính.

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

Optimizer nhận danh sách tensor lúc được tạo, và không biết bạn đã thay lớp. Lớp mới có gradient nhưng không ai cập nhật nó. Thứ tự an toàn là: dựng mô hình, thay lớp, chuyển sang `device`, rồi mới tạo optimizer.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "zero-grad-sai-cho",
    "prompt": "Đồng nghiệp viết theo thứ tự: `loss.backward()`, `optimizer.zero_grad()`, `optimizer.step()`. Optimizer là SGD thường. Điều gì xảy ra?",
    "options": [
      { "text": "Mô hình học bình thường, vì ba dòng đều có mặt", "explanation": "Thứ tự quyết định `step()` nhìn thấy gradient nào. Ở đây gradient đã bị xóa trước khi dùng." },
      { "text": "Loss đứng yên quanh giá trị ban đầu, vì `step()` không còn gradient để dùng", "explanation": "Đúng. `zero_grad()` đặt `.grad` về `None`, nên `step()` bỏ qua mọi tham số. Loss chỉ dao động do các batch khác nhau.", "correct": true },
      { "text": "Gradient cộng dồn qua các bước rồi phân kỳ", "explanation": "Đó là khi **quên** `zero_grad()`. Ở đây nó vẫn được gọi, chỉ sai chỗ." },
      { "text": "PyTorch báo lỗi vì gradient là `None`", "explanation": "Optimizer lặng lẽ bỏ qua tham số không có gradient. Đó là lý do lỗi này khó thấy." }
    ]
  },
  {
    "id": "val-tot-hon-train",
    "prompt": "Mạng có dropout 0,5. Suốt 20 epoch đầu, validation loss **thấp hơn** train loss. Hai tập được chia ngẫu nhiên. Giải thích nào hợp lý nhất?",
    "options": [
      { "text": "Chắc chắn có data leakage từ validation sang train", "explanation": "Leakage là điều nên nghĩ tới khi validation tốt bất ngờ, nhưng nó không làm validation tốt hơn chính tập train." },
      { "text": "Mô hình đang overfitting", "explanation": "Overfitting cho hình ảnh ngược lại: train loss thấp hơn validation loss và khoảng cách tăng dần." },
      { "text": "Train loss được đo khi dropout đang bật và trọng số còn đang thay đổi trong epoch, còn validation thì không", "explanation": "Đúng. Mô hình lúc huấn luyện bị tắt nửa số neuron, và train loss là trung bình của cả epoch trong khi mô hình cuối epoch đã tốt hơn. Muốn so công bằng, chạy `evaluate` trên cả tập train.", "correct": true }
    ]
  },
  {
    "id": "resume-loss-nhay",
    "prompt": "Bạn nạp checkpoint để chạy tiếp. Loss đang ở 0,21 nhảy lên 0,38 trong vài chục bước rồi mới giảm lại. Checkpoint chỉ có `model.state_dict()`, optimizer là Adam. Nguyên nhân khả dĩ nhất?",
    "options": [
      { "text": "File checkpoint bị hỏng", "explanation": "File hỏng thường gây lỗi khi nạp, hoặc cho loss gần mức của mô hình chưa học, ví dụ $\\ln K$." },
      { "text": "Trạng thái của Adam và bước của lịch learning rate bắt đầu lại từ đầu", "explanation": "Đúng. $\\mathbf{m}$ và $\\mathbf{v}$ trống khiến các bước đầu dài gần bằng learning rate ở mọi tham số. Lịch learning rate quay về mức cao cũng có tác dụng tương tự. Hãy lưu cả hai.", "correct": true },
      { "text": "Quên gọi `model.eval()` sau khi nạp", "explanation": "Đang huấn luyện thì mô hình phải ở chế độ `train()`. Nó cũng không giải thích vì sao loss giảm lại sau vài chục bước." }
    ]
  },
  {
    "id": "accumulation-chia",
    "prompt": "Bạn cộng dồn gradient qua 8 micro-batch bằng nhau, mỗi lần gọi `loss.backward()` với loss trung bình của micro-batch, rồi `step()` một lần. Optimizer là SGD. So với batch lớn gấp 8, bạn đang làm gì?",
    "options": [
      { "text": "Giống hệt, vì `backward()` cộng dồn gradient", "explanation": "Cộng dồn cho **tổng** của 8 gradient trung bình, trong khi batch lớn dùng trung bình của chúng." },
      { "text": "Dùng learning rate nhỏ hơn 8 lần", "explanation": "Ngược chiều. Tổng lớn hơn trung bình, nên bước dài hơn." },
      { "text": "Dùng learning rate lớn hơn 8 lần", "explanation": "Đúng. Theo (3), mỗi loss phải nhân với $B_k / B = 1/8$. Thiếu hệ số này thì gradient lớn gấp 8 lần, và mô hình có thể phân kỳ.", "correct": true }
    ]
  }
]
```

### Bài tập

Viết `accumulated_step(model, optimizer, x, y, micro)`: chia batch `(x, y)` thành các phần tối đa `micro` mẫu, cộng dồn gradient, rồi cập nhật một lần. Kết quả phải trùng với cập nhật bằng cả batch, kể cả khi phần cuối nhỏ hơn. Kiểm tra với batch 50 và `micro=16`, và cho thấy cách chia đều cho số phần thì sai.

````solution title="Lời giải"
Với batch 50 và `micro=16`, các phần có 16, 16, 16 và 2 mẫu. Trọng số đúng theo (3) là $B_k / B$, tức $0.32$ cho ba phần đầu và $0.04$ cho phần cuối. Chia đều cho 4 thì hai mẫu cuối được tính nặng gấp hơn sáu lần.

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

### Mang theo sang bài sau

- Thứ tự một bước: lượt xuôi, `zero_grad()`, `backward()`, `step()`. Ghi log bằng `.item()`.
- Đánh giá cần cả `eval()` và `no_grad()`, và trung bình phải tính theo số mẫu.
- Học thuộc một batch trước khi chạy lâu. Lưu đủ trạng thái để chạy tiếp.

Vòng lặp đã đúng, nhưng loss vẫn có thể đứng yên hoặc thành `nan` khi mạng sâu hơn. Bài [Huấn luyện mạng sâu ổn định](/lesson/huan-luyen-mang-sau) giải thích vì sao và cách sửa.
