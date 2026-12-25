## Trực giác

Bạn nhận một file log 50 GB để huấn luyện mô hình dự đoán click. Laptop có 16 GB RAM. Đoạn code đầu tiên bạn viết thường là thế này:

```python no-run title="Cách viết làm sập máy"
rows = [parse(line) for line in open("clicks.csv")]  # nạp cả 50 GB vào RAM
for epoch in range(3):
    for row in rows:
        train_step(row)
```

Chạy được vài phút, máy đứng, rồi hệ điều hành tắt tiến trình. Bạn không cần máy mạnh hơn. Thuật toán huấn luyện mỗi lúc chỉ nhìn một nhóm nhỏ vài trăm dòng, nên chương trình cũng chỉ cần giữ từng ấy dòng trong bộ nhớ. Python có sẵn công cụ cho việc này, gọi là **generator**: một hàm trả ra từng giá trị khi được hỏi, thay vì tính hết rồi trả về một lần.

Đó là tinh thần của bài này. Code ML dùng một phần khá nhỏ của Python, nhưng dùng nó liên tục:

| Bạn cần | Python có |
|---|---|
| Gom dữ liệu và biến đổi nhanh | `list`, `dict`, list comprehension |
| Đóng gói một bước tính toán | Hàm có type hint |
| Giữ cấu hình thí nghiệm (learning rate, batch size) | `dataclass` |
| Đọc dữ liệu lớn hơn RAM | Generator |
| Tách code thành phần dùng lại được | Module |

Nếu bạn chưa từng viết Python, hãy bấm **Chạy** ở từng khối code, sửa một con số rồi chạy lại. Đó là cách học nhanh hơn đọc.

### Tên biến là nhãn dán, không phải chiếc hộp

Có một mô hình tư duy bạn nên nắm trước mọi cú pháp. Trong Python, phép gán `b = a` **không sao chép** dữ liệu. Nó dán thêm nhãn `b` lên đúng đối tượng mà `a` đang chỉ tới. Với đối tượng sửa được (mutable) như `list`, `dict` hay mảng NumPy, sửa qua nhãn này thì nhãn kia cũng thấy.

Với đối tượng không sửa được (immutable) như `int`, `float`, `str`, `tuple`, bạn không bao giờ gặp hiện tượng này, vì mọi phép "sửa" đều tạo ra đối tượng mới. Rất nhiều bug khó hiểu trong pipeline dữ liệu bắt nguồn từ việc quên khác biệt đó.

## Nền tảng toán học

Bài này chưa có mô hình nào, nhưng đã có ba phép tính mà bạn sẽ dùng trong mọi dự án.

### Số batch và số bước huấn luyện

**Batch** là một nhóm mẫu được xử lý cùng lúc. **Epoch** là một lượt đi qua toàn bộ dữ liệu. Với $n$ mẫu và batch size $b$, số batch trong một epoch là

$$
B = \left\lceil \frac{n}{b} \right\rceil
\tag{1}
$$

Dấu $\lceil \cdot \rceil$ nghĩa là làm tròn lên: batch cuối có thể thiếu mẫu nhưng vẫn là một batch. Batch cuối có $n - (B - 1)b$ mẫu. Sau $E$ epoch, mô hình được cập nhật $T = E \cdot B$ lần. Ví dụ $n = 10$, $b = 4$ cho $B = 3$ với các batch cỡ 4, 4, 2.

- $n, b, B, E, T$: số nguyên dương, đều là vô hướng.

### Bộ nhớ: list so với generator

Giả sử mỗi mẫu là một vector $\mathbf{x}_i \in \mathbb{R}^{d}$, mỗi số chiếm $s$ byte. Giữ toàn bộ dữ liệu cần

$$
M_{\text{list}} = n \cdot d \cdot s,
\qquad
M_{\text{batch}} = b \cdot d \cdot s
\tag{2}
$$

- Toàn bộ dữ liệu $\mathbf{X}$: $(n \times d)$.
- Một batch $\mathbf{X}_{\text{batch}}$: $(b \times d)$.

Lấy $n = 10^7$, $d = 100$, $s = 4$ (số thực 32 bit) và $b = 256$. Khi đó $M_{\text{list}} = 4 \times 10^9$ byte, tức 4 GB, còn $M_{\text{batch}} = 102\,400$ byte, khoảng 0,1 MB. Quan trọng hơn con số là hình dạng của công thức: $M_{\text{batch}}$ không chứa $n$. Dữ liệu tăng gấp mười thì generator vẫn dùng chừng ấy bộ nhớ.

Đây là số byte của dữ liệu thuần. Một `list` các số `float` của Python tốn gấp nhiều lần, vì mỗi số là một đối tượng riêng. Bài [NumPy và tính toán vector hóa](/lesson/numpy-va-vectorization) giải thích kỹ chuyện này.

### Trung bình và phương sai khi dữ liệu chảy qua

Trước khi huấn luyện, ta thường cần trung bình và phương sai của từng đặc trưng. Nếu dữ liệu chỉ đi qua một lần và không được giữ lại thì tính thế nào?

Gọi $\boldsymbol{\mu}_k$ là trung bình của $k$ mẫu đầu. Từ định nghĩa, $k \boldsymbol{\mu}_k = (k-1)\boldsymbol{\mu}_{k-1} + \mathbf{x}_k$. Chia hai vế cho $k$ rồi sắp xếp lại, ta được công thức cập nhật. Công thức cho tổng bình phương độ lệch $\mathbf{s}_k$ được suy ra tương tự, và cả cặp có tên là **thuật toán Welford**:

$$
\begin{aligned}
\boldsymbol{\mu}_k &= \boldsymbol{\mu}_{k-1} + \frac{\mathbf{x}_k - \boldsymbol{\mu}_{k-1}}{k} \\
\mathbf{s}_k &= \mathbf{s}_{k-1} + (\mathbf{x}_k - \boldsymbol{\mu}_{k-1}) \odot (\mathbf{x}_k - \boldsymbol{\mu}_k) \\
\boldsymbol{\sigma}^2 &= \frac{\mathbf{s}_n}{n}
\end{aligned}
\tag{3}
$$

- $\mathbf{x}_k, \boldsymbol{\mu}_k, \mathbf{s}_k, \boldsymbol{\sigma}^2$: $(d)$, mỗi đặc trưng một giá trị. Khởi đầu $\boldsymbol{\mu}_0 = \mathbf{0}$, $\mathbf{s}_0 = \mathbf{0}$.
- $\odot$ là phép nhân từng phần tử, kết quả vẫn có shape $(d)$.
- $k$: vô hướng, số mẫu đã thấy.

Đọc dòng đầu bằng lời: trung bình mới bằng trung bình cũ, cộng một phần của "mức ngạc nhiên" $\mathbf{x}_k - \boldsymbol{\mu}_{k-1}$. Phần đó nhỏ dần theo $1/k$, vì càng thấy nhiều mẫu thì một mẫu mới càng ít sức nặng. Bạn sẽ gặp lại dạng "giá trị cũ cộng một bước nhỏ" này trong [gradient descent](/lesson/toi-uu-voi-gradient-descent).

Trong code, $n$ mẫu và $d$ đặc trưng chỉ cần hai vector shape $(d)$ và một biến đếm.

## Trực quan hóa và video

### Generator chạy lúc nào?

Điều dễ nhầm nhất: gọi hàm generator **chưa chạy dòng nào bên trong**. Code chỉ chạy khi vòng `for` hỏi giá trị tiếp theo, tới `yield` thì tạm dừng và nhớ nguyên trạng thái. Bảng dưới theo dõi `batches([10, 20, 30], 2)`, hàm mà bạn sẽ viết ở phần code:

| Bước | Vòng `for` làm gì | Generator làm gì | Đang giữ trong RAM |
|---|---|---|---|
| 1 | Gọi hàm | Chưa chạy, chỉ tạo đối tượng generator | rỗng |
| 2 | Hỏi giá trị thứ nhất | Đọc 10, 20, gặp `yield`, tạm dừng | `[10, 20]` |
| 3 | Dùng xong, hỏi tiếp | Chạy tiếp ngay sau `yield`, đọc 30, hết dữ liệu, `yield` phần dư | `[30]` |
| 4 | Hỏi tiếp | Hàm kết thúc, báo hết | rỗng |
| 5 | Chạy vòng `for` thứ hai trên cùng đối tượng | Đã kết thúc nên báo hết ngay | rỗng |

Dòng 5 là nguồn của một lỗi production mà ta sẽ gặp ở phần bẫy.

**Tự thử:** mở [Python Tutor](https://pythontutor.com), dán đoạn code trong bài và bấm qua từng bước.

1. Dán `a = [1, 2]; b = a; b.append(3)`. Quan sát hai mũi tên cùng chỉ vào một list. Sau đó đổi `b = a` thành `b = a.copy()` và so sánh.
2. Dán hàm `batches` rồi đếm số lần luồng chạy nhảy ra khỏi hàm và quay lại.

### Video tham khảo

```video
{
  "title": "Python Tutorial: Generators",
  "source": "Corey Schafer",
  "youtubeId": "bD05uGo_sVI",
  "searchQuery": "Corey Schafer Python Tutorial Generators how to use them and the benefits you receive"
}
```

```video
{
  "title": "Facts and Myths about Python names and values",
  "source": "Ned Batchelder, PyCon 2015",
  "searchQuery": "Ned Batchelder Facts and Myths about Python names and values PyCon 2015"
}
```

## Code thực hành

### Kiểu dữ liệu và list comprehension

`list` giữ thứ tự, `dict` tra cứu theo khóa. **List comprehension** là cách viết gọn cho "duyệt, lọc, biến đổi, gom lại".

```python title="Lọc và biến đổi dữ liệu"
# Mỗi căn nhà là một dict: tên đặc trưng -> giá trị
houses: list[dict[str, float]] = [
    {"area": 50.0, "price": 2.5},
    {"area": 80.0, "price": 4.4},
    {"area": 0.0, "price": 3.0},  # dữ liệu lỗi: diện tích bằng 0
]

# Cách dài: vòng lặp for với điều kiện if
unit_prices: list[float] = []
for house in houses:
    if house["area"] > 0:  # bỏ dòng lỗi để không chia cho 0
        unit_prices.append(house["price"] / house["area"] * 1000)

# Cách gọn: list comprehension, đọc là "lấy ... với mỗi ... nếu ..."
short = [h["price"] / h["area"] * 1000 for h in houses if h["area"] > 0]

print(unit_prices == short)  # hai cách cho cùng kết quả
for index, value in enumerate(short):  # enumerate cho cả chỉ số
    print(f"Nhà {index}: {value:.1f} triệu/m2")  # .1f: một chữ số lẻ
```

```output
True
Nhà 0: 50.0 triệu/m2
Nhà 1: 55.0 triệu/m2
```

Khi biểu thức cần nhiều hơn một điều kiện hoặc một vòng lặp lồng, hãy quay về vòng `for`. Gọn mà khó đọc thì không đáng.

### Hàm, type hint và đối tượng dùng chung

**Type hint** ghi kiểu mong đợi của tham số và giá trị trả về. Python không kiểm tra chúng khi chạy; chúng dành cho người đọc, trình soạn thảo và công cụ như `mypy`.

```python title="Hai nhãn trên cùng một đối tượng"
def scale_in_place(values: list[float], factor: float) -> None:
    """Sửa trực tiếp list của người gọi, không trả về gì."""
    for i in range(len(values)):  # i chạy 0, 1, ..., len - 1
        values[i] *= factor  # ghi đè phần tử trong list gốc


def scaled(values: list[float], factor: float) -> list[float]:
    """Trả về list mới, giữ nguyên list của người gọi."""
    return [value * factor for value in values]


raw = [1.0, 2.0, 3.0]
alias = raw  # thêm một nhãn, không sao chép
print("list mới:", scaled(raw, 10.0), "| gốc:", raw)

scale_in_place(raw, 10.0)  # sửa qua nhãn raw
print("alias cũng đổi:", alias, "| cùng đối tượng:", alias is raw)
```

```output
list mới: [10.0, 20.0, 30.0] | gốc: [1.0, 2.0, 3.0]
alias cũng đổi: [10.0, 20.0, 30.0] | cùng đối tượng: True
```

Quy ước nên theo: hàm biến đổi dữ liệu trả về kết quả mới như `scaled`. Nếu buộc phải sửa tại chỗ để tiết kiệm bộ nhớ, đặt tên hàm cho thấy điều đó.

### Class và dataclass cho cấu hình

**Class** gom dữ liệu với các hàm làm việc trên dữ liệu đó; hàm nằm trong class gọi là **method**, và `self` là đối tượng đang được dùng. **Dataclass** là class chuyên giữ dữ liệu, Python tự viết giúp phần khởi tạo và phần in ra.

```python title="Cấu hình huấn luyện có kiểm tra"
import math
from dataclasses import dataclass, replace


@dataclass(frozen=True)  # frozen: tạo xong thì không sửa được nữa
class TrainConfig:
    """Mọi siêu tham số của một lần huấn luyện."""

    n_samples: int
    batch_size: int = 32  # giá trị mặc định
    epochs: int = 3
    learning_rate: float = 1e-3

    def __post_init__(self) -> None:
        """Python gọi hàm này ngay sau khi gán các trường."""
        if self.batch_size <= 0:  # chặn lỗi sớm, trước khi tốn giờ GPU
            raise ValueError(f"batch_size phải dương: {self.batch_size}")

    @property  # dùng như thuộc tính: config.total_steps
    def total_steps(self) -> int:
        """T = E * ceil(n / b), công thức (1)."""
        return self.epochs * math.ceil(self.n_samples / self.batch_size)


base = TrainConfig(n_samples=1000)
print(base)
print("Số bước:", base.total_steps)  # 3 * ceil(1000 / 32) = 3 * 32

bigger = replace(base, batch_size=256)  # bản sao, chỉ đổi một trường
print("Số bước khi batch 256:", bigger.total_steps)

try:
    TrainConfig(n_samples=1000, batch_size=0)
except ValueError as error:  # bắt đúng loại lỗi mong đợi
    print("Bị chặn:", error)
```

```output
TrainConfig(n_samples=1000, batch_size=32, epochs=3, learning_rate=0.001)
Số bước: 96
Số bước khi batch 256: 12
Bị chặn: batch_size phải dương: 0
```

`frozen=True` rất đáng dùng: không hàm nào giữa chừng lặng lẽ đổi learning rate được, nên cấu hình bạn ghi vào log chắc chắn là cấu hình đã chạy.

### Generator chia batch

```python title="Batch chỉ tồn tại khi được hỏi tới"
from collections.abc import Iterable, Iterator


def read_numbers(lines: Iterable[str]) -> Iterator[float]:
    """Đọc từng dòng, đổi sang số. Không giữ dòng cũ."""
    for line in lines:
        print(f"  đọc {line.strip()}")  # in ra để thấy thứ tự chạy
        yield float(line)  # trả một giá trị rồi tạm dừng


def batches(items: Iterable[float], size: int) -> Iterator[list[float]]:
    """Gom các phần tử thành list dài tối đa `size`."""
    batch: list[float] = []
    for item in items:
        batch.append(item)
        if len(batch) == size:  # đủ batch thì trả ra
            yield batch
            batch = []  # tạo list mới, không xóa list vừa trả
    if batch:  # phần dư cuối cùng
        yield batch


file_like = ["10\n", "20\n", "30\n"]  # thay cho open("data.txt")
stream = batches(read_numbers(file_like), size=2)
print("Đã tạo stream, chưa đọc dòng nào")
for batch in stream:
    print("batch:", batch)
```

```output
Đã tạo stream, chưa đọc dòng nào
  đọc 10
  đọc 20
batch: [10.0, 20.0]
  đọc 30
batch: [30.0]
```

Nhìn thứ tự các dòng in ra: việc đọc và việc dùng xen kẽ nhau. Với file thật, thay `file_like` bằng `open("data.txt")`, vì đối tượng file cũng trả ra từng dòng một.

### Welford từ đầu, đối chiếu với NumPy

```python title="Trung bình và phương sai trong một lượt đọc"
from collections.abc import Iterable

import numpy as np


class RunningStats:
    """Thuật toán Welford, công thức (3), cho một đặc trưng (d = 1)."""

    def __init__(self) -> None:
        self.count = 0  # k
        self.mean = 0.0  # mu_k
        self.sum_sq = 0.0  # s_k

    def update(self, x: float) -> None:
        """Nhận một mẫu mới."""
        self.count += 1
        delta = x - self.mean  # lệch so với trung bình CŨ
        self.mean += delta / self.count
        self.sum_sq += delta * (x - self.mean)  # nhân với lệch MỚI

    @property
    def variance(self) -> float:
        """Phương sai, chia cho n."""
        return self.sum_sq / self.count


def naive_variance(values: Iterable[float]) -> float:
    """E[x^2] - E[x]^2: đúng trên giấy, mất chính xác trên máy."""
    count, total, total_sq = 0, 0.0, 0.0
    for x in values:
        count, total, total_sq = count + 1, total + x, total_sq + x * x
    return total_sq / count - (total / count) ** 2


# Dạng số hay gặp ở timestamp: rất lớn nhưng chênh nhau rất ít
data = [1e9 + offset for offset in (4.0, 7.0, 13.0, 16.0)]

stats = RunningStats()
for x in data:
    stats.update(x)

print("Welford:", stats.mean, stats.variance)
print("NumPy:  ", float(np.mean(data)), float(np.var(data)))
print("Ngây thơ:", naive_variance(data))
```

```output
Welford: 1000000010.0 22.5
NumPy:   1000000010.0 22.5
Ngây thơ: -128.0
```

Welford khớp với NumPy. Công thức "ngây thơ" trừ hai số cỡ $10^{18}$ cho nhau trong khi `float` 64 bit chỉ giữ khoảng 16 chữ số có nghĩa, nên phần chênh lệch cần tìm bị mất sạch, và kết quả là một phương sai **âm**, điều không thể xảy ra về mặt toán học. Hiện tượng này tên là **catastrophic cancellation**.

### Module: tách file để dùng lại

Mỗi file `.py` là một **module**. Khi `RunningStats` đã ổn, bạn lưu nó vào `stats.py` rồi viết `from stats import RunningStats` ở nơi khác. Phần chạy thử đặt dưới điều kiện sau, để nó chỉ chạy khi bạn gọi trực tiếp file đó, không chạy khi file khác import:

```python title="stats.py"
def mean(values: list[float]) -> float:
    """Hàm mà file khác có thể import."""
    return sum(values) / len(values)


if __name__ == "__main__":  # đúng khi chạy: python stats.py
    print(mean([1.0, 2.0, 6.0]))
```

```output
3.0
```

## Bẫy thường gặp trong production

### Generator cạn sau epoch đầu tiên

```python title="Epoch thứ hai không có dữ liệu"
stream = (x * 2 for x in [1, 2, 3])  # generator expression
for epoch in range(2):
    print(f"epoch {epoch}: {sum(1 for _ in stream)} mẫu")
```

```output
epoch 0: 3 mẫu
epoch 1: 0 mẫu
```

Không có exception nào. Mô hình đơn giản là ngừng học từ epoch 1, và nếu bạn chỉ xem log loss của epoch cuối thì thấy số 0 hoặc lỗi chia cho 0 ở một chỗ không liên quan. Cách sửa: tạo generator mới ở đầu mỗi epoch, hoặc dùng một class có `__iter__` như bài tập cuối bài. Đồng thời ghi số mẫu đã xử lý của mỗi epoch vào log.

### Giá trị mặc định sửa được

```python title="Hai lần gọi dùng chung một list"
def log_loss(value: float, history: list[float] = []) -> list[float]:
    history.append(value)  # sửa đúng cái list mặc định
    return history


def log_loss_fixed(
    value: float, history: list[float] | None = None
) -> list[float]:
    history = [] if history is None else history  # list mới mỗi lần gọi
    return [*history, value]


log_loss(0.9)
print("Lỗi:", log_loss(0.5))  # 0.9 của lần gọi trước vẫn còn
log_loss_fixed(0.9)
print("Đã sửa:", log_loss_fixed(0.5))
```

```output
Lỗi: [0.9, 0.5]
Đã sửa: [0.5]
```

Python tính giá trị mặc định **một lần duy nhất**, lúc định nghĩa hàm. Trong một API phục vụ nhiều người dùng, lỗi này làm dữ liệu của người trước lẫn vào kết quả của người sau. `dataclass` chặn sẵn trường hợp này: trường có mặc định là `list` sẽ báo lỗi và yêu cầu bạn dùng `field(default_factory=list)`.

### Tin rằng type hint kiểm tra dữ liệu giúp mình

`def predict(age: int)` vẫn nhận `"35"` từ một request JSON mà không phàn nàn. Tệ hơn, `"35" * 2` cho ra `"3535"` chứ không báo lỗi. Ở ranh giới hệ thống (file, API, biến môi trường), hãy kiểm tra tường minh trong `__post_init__` hoặc dùng thư viện như Pydantic. Bên trong hệ thống, chạy `mypy` hoặc `pyright` trong CI để type hint thật sự có tác dụng.

### Nuốt mọi exception

`except Exception: pass` quanh bước đọc dữ liệu giúp job không chết, và cũng giúp 30% dữ liệu biến mất mà không ai biết. Hãy bắt đúng loại lỗi, đếm số dòng bỏ qua, và dừng hẳn khi tỉ lệ đó vượt một ngưỡng như 1%.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "epoch-rong",
    "prompt": "Epoch 0 chạy 40 phút với loss giảm đều. Epoch 1 đến 9 xong trong chưa đầy một giây và trọng số không đổi. Code tạo `data = batches(open(path), 256)` một lần ở đầu chương trình. Nguyên nhân hợp lý nhất?",
    "options": [
      { "text": "Learning rate quá nhỏ nên trọng số gần như không đổi", "explanation": "Learning rate nhỏ vẫn phải tốn đủ 40 phút để duyệt dữ liệu. Thời gian chạy gần bằng 0 cho thấy không có batch nào được xử lý." },
      { "text": "Hệ điều hành đã cache file nên các epoch sau đọc nhanh hơn", "explanation": "Cache giảm thời gian đọc đĩa, nhưng phần tính toán vẫn còn và trọng số vẫn phải thay đổi." },
      { "text": "Generator đã cạn sau epoch 0", "explanation": "Đúng. Generator chỉ đi được một lượt. Từ epoch 1, vòng lặp nhận tín hiệu hết dữ liệu ngay lập tức nên không có bước cập nhật nào. Cần tạo generator mới cho mỗi epoch.", "correct": true },
      { "text": "Mô hình đã hội tụ ngay sau epoch 0", "explanation": "Mô hình đã hội tụ vẫn phải tính gradient trên từng batch, nên thời gian mỗi epoch không đổi." }
    ]
  },
  {
    "id": "ram-day",
    "prompt": "`rows = [parse(line) for line in open(path)]` làm tràn RAM với file 50 GB. Thay đổi nào thật sự giải quyết vấn đề, biết rằng code phía sau chỉ duyệt `rows` đúng một lần?",
    "options": [
      { "text": "Đổi ngoặc vuông thành ngoặc tròn: `(parse(line) for line in open(path))`", "explanation": "Đúng. Đây là generator expression, mỗi lúc chỉ có một dòng được phân tích. Bộ nhớ không còn phụ thuộc vào số dòng.", "correct": true },
      { "text": "Viết generator rồi gọi `rows = list(generator)`", "explanation": "`list(...)` kéo toàn bộ giá trị ra và giữ lại hết, nên bộ nhớ quay về đúng như ban đầu." },
      { "text": "Thêm type hint `rows: list[Row]`", "explanation": "Type hint không thay đổi cách chương trình chạy hay lượng bộ nhớ dùng." },
      { "text": "Gọi `del rows` sau khi huấn luyện xong", "explanation": "RAM đã tràn ngay trong lúc tạo list, trước khi chạy tới dòng `del`." }
    ]
  },
  {
    "id": "kieu-chuoi",
    "prompt": "Hàm `def schedule(lr: float, steps: int) -> list[float]: return [lr] * steps` được gọi là `schedule(\"0.01\", 3)` vì `lr` đọc từ biến môi trường. Điều gì xảy ra?",
    "options": [
      { "text": "Python báo `TypeError` ngay khi gọi hàm vì `lr` không phải `float`", "explanation": "Python không kiểm tra type hint lúc chạy. Chỉ công cụ như `mypy` mới phát hiện, và chỉ khi bạn chạy nó." },
      { "text": "Python tự đổi `\"0.01\"` thành `0.01` vì có type hint", "explanation": "Type hint không chuyển kiểu. Muốn có số, bạn phải viết `float(...)`." },
      { "text": "Hàm trả về `['0.01', '0.01', '0.01']`, lỗi chỉ lộ ra ở nơi khác khi làm phép tính", "explanation": "Đúng. Lặp list hoạt động với mọi kiểu, nên lỗi đi xa khỏi nơi gây ra nó. Vì vậy cần kiểm tra và đổi kiểu ngay tại nơi đọc cấu hình.", "correct": true }
    ]
  },
  {
    "id": "alias-thong-ke",
    "prompt": "Bạn viết `clean = raw`, rồi `clean.sort()`, sau đó phát hiện `raw` cũng đã bị sắp xếp. Cách sửa nào đúng?",
    "options": [
      { "text": "Khai báo `raw` là hằng số bằng cách viết hoa thành `RAW`", "explanation": "Viết hoa chỉ là quy ước đặt tên. Đối tượng list vẫn sửa được như thường." },
      { "text": "Viết `clean = sorted(raw)`", "explanation": "Đúng. `sorted` tạo một list mới, nên `clean` và `raw` là hai đối tượng khác nhau.", "correct": true },
      { "text": "Viết `clean = raw.sort()`", "explanation": "`list.sort()` sắp xếp tại chỗ và trả về `None`. Kết quả là `raw` vẫn bị đổi, còn `clean` là `None`." }
    ]
  }
]
```

### Bài tập

Viết class `BatchLoader` nhận một `list` dữ liệu, `batch_size` và cờ `drop_last`. Yêu cầu:

1. Duyệt được **nhiều lần**: mỗi vòng `for` bắt đầu lại từ đầu.
2. `len(loader)` trả về số batch theo công thức (1). Khi `drop_last=True`, batch cuối bị bỏ nếu không đủ mẫu.
3. Báo `ValueError` nếu `batch_size` không dương.

Gợi ý: `for x in obj` gọi `obj.__iter__()`. Nếu `__iter__` là một generator thì mỗi vòng `for` nhận một generator mới.

````solution title="Lời giải"
`__iter__` chứa `yield` nên mỗi lần gọi tạo ra một generator mới, đó là lý do loader dùng lại được. `DataLoader` của PyTorch cũng theo đúng ý tưởng này.

```python title="BatchLoader duyệt được nhiều lần"
import math
from collections.abc import Iterator


class BatchLoader:
    """Chia dữ liệu thành batch, duyệt lại được ở mỗi epoch."""

    def __init__(
        self, data: list[int], batch_size: int, drop_last: bool = False
    ) -> None:
        if batch_size <= 0:  # kiểm tra ngay khi tạo
            raise ValueError(f"batch_size phải dương: {batch_size}")
        self.data = data
        self.batch_size = batch_size
        self.drop_last = drop_last

    def __len__(self) -> int:
        """Số batch trong một epoch."""
        ratio = len(self.data) / self.batch_size
        return math.floor(ratio) if self.drop_last else math.ceil(ratio)

    def __iter__(self) -> Iterator[list[int]]:
        """Mỗi vòng for nhận một generator mới."""
        for i in range(len(self)):  # len(self) đã tính tới drop_last
            start = i * self.batch_size
            yield self.data[start : start + self.batch_size]


loader = BatchLoader(list(range(10)), batch_size=4)
for epoch in range(2):  # epoch thứ hai vẫn có dữ liệu
    print(f"epoch {epoch}:", list(loader))

print("drop_last:", list(BatchLoader(list(range(10)), 4, drop_last=True)))
print("số batch:", len(loader))
```

```output
epoch 0: [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9]]
epoch 1: [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9]]
drop_last: [[0, 1, 2, 3], [4, 5, 6, 7]]
số batch: 3
```

Slice vượt quá cuối list không báo lỗi mà chỉ trả về phần còn lại, nên batch cuối không cần xử lý riêng.
````

### Mang theo sang bài sau

- Gán không sao chép. Muốn bản riêng thì phải tạo bản riêng.
- Generator đổi khả năng duyệt nhiều lần lấy bộ nhớ không phụ thuộc số mẫu.
- Cấu hình nằm trong `dataclass` đóng băng, được kiểm tra ngay khi tạo.

Bài tiếp theo, [NumPy và tính toán vector hóa](/lesson/numpy-va-vectorization), thay các vòng `for` trên từng con số bằng phép toán trên cả mảng.
