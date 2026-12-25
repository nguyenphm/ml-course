## Trực giác

Bốn bài trước dạy phần Python dùng được cho mọi việc. Bài này chọn ra vài món mà code ML nào cũng dùng tới, và hiểu chúng rồi thì bạn đọc được code trên mạng mà không bị khớp.

Bắt đầu bằng một chuyện hay gặp. Một trang bán hàng đưa bạn file `clicks.csv` nặng 50 GB, mỗi dòng ghi một lượt khách xem sản phẩm. Laptop của bạn có 16 GB RAM. Đoạn code đầu tiên ai cũng viết là thế này:

```python no-run title="Cách viết làm đứng máy"
with open("clicks.csv", encoding="utf-8") as f:
    rows = [line.split(",") for line in f]   # ôm cả 50 GB vào RAM

for row in rows:
    xu_ly(row)
```

Vài phút sau máy đứng. Nhiều người kết luận là phải mua máy mạnh hơn. Thật ra không cần. Ăn phở thì bạn múc từng bát, chẳng ai bưng cả nồi ra bàn. Chương trình cũng vậy: mỗi lúc nó chỉ cần vài trăm dòng, xử lý xong thì bỏ đi, rồi lấy tiếp.

Cái muôi múc phở của Python tên là **generator**: một hàm đưa ra từng phần khi được hỏi, chứ không làm hết rồi trả về một cục. Đây là món quan trọng nhất của bài. Các món còn lại nhỏ hơn:

| Bạn cần | Python có |
|---|---|
| Đọc dữ liệu lớn hơn RAM | Generator |
| Người khác nhìn là biết hàm nhận gì, trả gì | Type hint |
| Gom các con số cài đặt của một thí nghiệm vào một chỗ | `dataclass` |
| Đưa cả một list hay dict cài đặt vào lời gọi hàm | Dấu `*` và `**` |
| Viết thêm lên một class có sẵn, như mọi mô hình PyTorch đều làm | Kế thừa |
| Tách code thành nhiều file để dùng lại | Module |

```video
{
  "title": "LẬP TRÌNH PYTHON CƠ BẢN #22: GENERATOR LÀ GÌ ? (YIELD)",
  "source": "THANH IT",
  "youtubeId": "Dl5QXFAzpbk",
  "searchQuery": "THANH IT LẬP TRÌNH PYTHON CƠ BẢN 22: GENERATOR LÀ GÌ (YIELD)",
  "length": "9:46",
  "lang": "vi",
  "note": "Generator và `yield` bằng tiếng Việt, từng bước một."
}
```

Nếu có đoạn nào thấy lạ, quay lại [bài về hàm, file và class](/lesson/python-ham-file-va-class). Còn nhớ chuyện hai cái tên cùng chỉ vào một danh sách ở [bài list và dict](/lesson/python-list-dict-chuoi) không? Nó sẽ quay lại ở đây.

## Nền tảng toán học

Chưa có mô hình nào trong bài này, nhưng có ba phép tính bạn sẽ dùng trong mọi dự án. Cả ba chỉ cần cộng trừ nhân chia.

### Chia dữ liệu thành từng mẻ

Có 10 quả trứng, mỗi vỉ đựng 4 quả. Cần 3 vỉ, và vỉ cuối chỉ có 2 quả. Huấn luyện mô hình cũng chia dữ liệu theo vỉ như thế:

- **Batch** (mẻ) là một nhóm mẫu được xử lý cùng lúc.
- **Epoch** là một lượt đi hết toàn bộ dữ liệu. Thường phải đi nhiều lượt mô hình mới học xong.

Có $n$ mẫu, mỗi batch $b$ mẫu, thì số batch trong một epoch là

$$
B = \left\lceil \frac{n}{b} \right\rceil
\tag{1}
$$

Hai dấu móc $\lceil \cdot \rceil$ nghĩa là làm tròn lên. Với 10 mẫu và batch 4: $10 / 4 = 2{,}5$, làm tròn lên được 3. Mỗi batch, mô hình được chỉnh một lần, nên sau $E$ epoch nó được chỉnh $T = E \cdot B$ lần. Tất cả các chữ ở đây đều là số nguyên dương.

### Ôm hết thì tốn bao nhiêu bộ nhớ?

Mỗi mẫu có $d$ con số, mỗi con số chiếm $s$ byte. Vậy:

$$
\begin{aligned}
M_{\text{all}} &= n \cdot d \cdot s \\
M_{\text{batch}} &= b \cdot d \cdot s
\end{aligned}
\tag{2}
$$

Thử với 10 triệu mẫu, mỗi mẫu 100 con số, mỗi số 4 byte, batch 256:

- Giữ tất cả: $10^7 \times 100 \times 4 = 4 \times 10^9$ byte, tức 4 GB.
- Giữ một batch: $256 \times 100 \times 4 = 102\,400$ byte, khoảng 0,1 MB.

Điều đáng chú ý là công thức thứ hai không có chữ $n$. Dữ liệu tăng gấp mười, gấp trăm, generator vẫn dùng chừng ấy bộ nhớ.

### Tính trung bình mà không cần nhớ lại từ đầu

Bốn bài kiểm tra đầu của bạn trung bình 7 điểm. Bài thứ năm được 9. Trung bình mới là bao nhiêu? Cách thường làm là cộng lại cả năm bài rồi chia 5. Có cách nhanh hơn: bài mới cao hơn trung bình cũ 2 điểm, 2 điểm đó chia đều cho 5 bài, nên trung bình nhích lên $2 / 5 = 0{,}4$ thành 7,4. Không cần nhớ bốn điểm cũ.

Viết thành công thức, gọi $x_k$ là số thứ $k$ và $\mu_k$ (đọc là "muy") là trung bình của $k$ số đầu:

$$
\mu_k = \mu_{k-1} + \frac{x_k - \mu_{k-1}}{k}
\tag{3}
$$

Đọc bằng lời: trung bình mới bằng trung bình cũ, cộng một phần của "độ bất ngờ" $x_k - \mu_{k-1}$. Càng thấy nhiều số thì $k$ càng lớn, một số mới càng khó làm trung bình xê dịch.

**Phương sai** đo dữ liệu tản mát tới đâu: lấy từng số trừ trung bình, bình phương lên, rồi lấy trung bình của các bình phương đó. Nó cũng tính được theo kiểu cập nhật. Gọi $s_k$ là tổng các bình phương độ lệch của $k$ số đầu:

$$
\begin{aligned}
s_k &= s_{k-1} + (x_k - \mu_{k-1})(x_k - \mu_k) \\
\sigma^2 &= \frac{s_n}{n}
\end{aligned}
\tag{4}
$$

Khởi đầu $\mu_0 = 0$ và $s_0 = 0$. Mọi thứ trong (3) và (4) đều là một con số. Khi mỗi mẫu có $d$ con số thì làm y như vậy cho từng cột. Cặp công thức này tên là **thuật toán Welford**, và chỉ cần nhớ đúng ba thứ: đã đếm bao nhiêu số, trung bình hiện tại, tổng bình phương hiện tại.

**Vì sao (4) đúng?** Phần này đọc sau cũng được. Đặt $\delta = x_k - \mu_{k-1}$. Theo (3), trung bình dịch đi $\delta / k$. Khi trung bình dịch đi một đoạn $\delta / k$, tổng bình phương của $k - 1$ số cũ tăng thêm $(k-1)\,\delta^2 / k^2$, vì tổng các độ lệch so với trung bình cũ bằng 0 nên phần chéo biến mất. Số mới góp thêm $(x_k - \mu_k)^2 = (k-1)^2 \delta^2 / k^2$. Cộng hai phần:

$$
\frac{(k-1)\,\delta^2}{k^2} + \frac{(k-1)^2\,\delta^2}{k^2}
= \frac{k-1}{k}\,\delta^2
= \delta \cdot (x_k - \mu_k)
$$

Đó chính là phần được cộng thêm trong (4).

## Trực quan hóa và video

### Generator chạy lúc nào?

Chỗ dễ nhầm nhất: gọi một hàm generator thì **chưa có dòng nào bên trong được chạy**. Code chỉ chạy khi vòng `for` hỏi xin giá trị tiếp theo. Gặp `yield` thì nó đưa giá trị ra, dừng lại, và nhớ nguyên chỗ đang đứng.

Bảng dưới theo dõi `batches([10, 20, 30], 2)`, hàm bạn sẽ viết ở phần code:

| Bước | Vòng `for` | Generator | Đang giữ |
|---|---|---|---|
| 1 | Gọi hàm | Chưa chạy gì, mới chỉ được tạo ra | rỗng |
| 2 | "Cho xin mẻ đầu" | Lấy 10, lấy 20, đủ mẻ, `yield`, dừng | `[10, 20]` |
| 3 | "Cho xin mẻ nữa" | Chạy tiếp ngay sau `yield`, lấy 30, hết hàng, đưa phần lẻ | `[30]` |
| 4 | "Còn không?" | Hết. Hàm kết thúc | rỗng |
| 5 | Chạy vòng `for` thứ hai trên chính nó | Đã kết thúc nên báo hết ngay | rỗng |

Dòng 5 là nguồn của một lỗi rất khó chịu, ta sẽ gặp lại ở phần bẫy.

**Tự xem tận mắt:** mở [Python Tutor](https://pythontutor.com), dán đoạn code vào rồi bấm qua từng bước.

1. Dán `a = [1, 2]; b = a; b.append(3)`. Hai mũi tên cùng chỉ vào một danh sách. Đổi `b = a` thành `b = a.copy()` rồi xem lại.
2. Dán hàm `batches` và đếm xem chương trình nhảy ra khỏi hàm rồi quay lại mấy lần.

### Video

```video
{
  "title": "Python Tutorial: Generators - How to use them and the benefits you receive",
  "source": "Corey Schafer",
  "youtubeId": "bD05uGo_sVI",
  "searchQuery": "Corey Schafer Python Tutorial: Generators - How to use them and the benefits you receive",
  "length": "11:14",
  "lang": "en",
  "note": "So sánh trực tiếp list với generator, có đo bộ nhớ trước và sau."
}
```

```video
{
  "title": "Python dataclasses will save you HOURS, also featuring attrs",
  "source": "mCoding",
  "youtubeId": "vBH6GRJ1REM",
  "searchQuery": "mCoding Python dataclasses will save you HOURS, also featuring attrs",
  "length": "8:50",
  "lang": "en",
  "note": "Dataclass trong 9 phút: viết ít hơn, ít lỗi hơn."
}
```

```video
{
  "title": "Facts and Myths about Python names and values",
  "source": "Ned Batchelder, PyCon 2015",
  "searchQuery": "Ned Batchelder PyCon 2015 Facts and Myths about Python names and values",
  "length": "25:20",
  "lang": "en",
  "note": "Bài nói kinh điển về tên và giá trị trong Python. Xem xong là hết sợ chuyện \"sửa cái này, cái kia đổi theo\"."
}
```

## Code thực hành

### Type hint: ghi rõ hàm nhận gì, trả gì

**Type hint** là phần `: float` và `-> list[float]` trong khai báo hàm. Python **không** kiểm tra chúng lúc chạy. Chúng dành cho người đọc, và cho trình soạn thảo để nó gạch đỏ khi bạn truyền nhầm.

```python title="Đọc khai báo là biết hàm làm gì"
def scale_in_place(values: list[float], factor: float) -> None:
    """-> None: không trả về gì, sửa thẳng list đưa vào."""
    for i in range(len(values)):  # i chạy 0, 1, ..., len - 1
        values[i] *= factor  # ghi đè phần tử trong list gốc


def scaled(values: list[float], factor: float) -> list[float]:
    """-> list[float]: trả về list mới, list cũ còn nguyên."""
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

Nhìn hai dòng khai báo là đoán được cách dùng. `scale_in_place` trả về `None`, nên việc của nó hẳn là sửa thứ bạn đưa vào. `scaled` trả về một `list` mới. Trong code xử lý dữ liệu, nên viết kiểu thứ hai. Sửa tại chỗ chỉ đáng khi dữ liệu quá lớn, và khi đó hãy đặt tên hàm cho người gọi biết trước.

### dataclass: một chỗ cho mọi con số cài đặt

Mỗi lần huấn luyện có hàng chục con số phải chọn: batch bao nhiêu, học mấy lượt, bước đi dài hay ngắn (con số này tên là **learning rate**, sẽ gặp ở Module 1). Để rải rác trong code thì tuần sau bạn không nhớ nổi mình đã chạy với số nào. Hãy gom hết vào một class.

`@dataclass` là cách viết class nhanh: bạn liệt kê các trường, Python tự viết `__init__` và cách in ra.

```python title="Cấu hình có tự kiểm tra"
import math
from dataclasses import dataclass, replace


@dataclass(frozen=True)  # frozen: tạo xong thì không sửa được nữa
class TrainConfig:
    """Mọi con số cài đặt của một lần huấn luyện."""

    n_samples: int
    batch_size: int = 32  # giá trị mặc định
    epochs: int = 3
    learning_rate: float = 1e-3

    def __post_init__(self) -> None:
        """Python gọi hàm này ngay sau khi gán các trường."""
        if self.batch_size <= 0:  # chặn lỗi sớm, trước khi chạy cả đêm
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

Ba thứ mới trong khối này:

- Dòng bắt đầu bằng `@` đặt ngay trên class hay hàm gọi là **decorator**: nó bọc thêm tính năng cho thứ ở bên dưới. `@property` cho phép viết `base.total_steps` không cần ngoặc, như thể đó là một con số có sẵn.
- `__post_init__` chạy ngay sau khi tạo xong, là chỗ hợp lý để kiểm tra dữ liệu vào.
- `frozen=True` khóa lại, không cho sửa. Rất đáng dùng: không hàm nào giữa chừng lén đổi được learning rate, nên con số ghi trong báo cáo chắc chắn là con số đã chạy.

### Dấu `*` và `**`: bung ra thành tham số

Các con số cài đặt thường nằm sẵn trong một list hay một dict. Đừng tách từng cái ra bằng tay, hãy để Python bung chúng vào lời gọi hàm:

```python title="Bung list và dict khi gọi hàm"
def describe(name: str, lr: float = 0.1, epochs: int = 1) -> str:
    return f"{name}: lr={lr}, epochs={epochs}"


values = ["A", 0.01, 5]
print(describe(*values))  # như viết describe("A", 0.01, 5)

setting = {"lr": 0.5, "epochs": 3}
print(describe("B", **setting))  # như viết describe("B", lr=0.5, epochs=3)


def total(*numbers: float) -> float:  # nhận bao nhiêu số cũng được
    return sum(numbers)


print(total(1, 2, 3.5))
```

```output
A: lr=0.01, epochs=5
B: lr=0.5, epochs=3
6.5
```

Một dấu sao bung list thành các tham số **theo thứ tự**. Hai dấu sao bung dict thành các tham số **theo tên**. Đặt trong khai báo hàm, như ở `total`, thì ngược lại: dấu sao gom mọi thứ được đưa vào thành một tuple. Ở module 3 và 4 bạn sẽ thấy `nn.Sequential(*layers)`, tức là đưa cả list các lớp vào mạng, và `GPT(**setting)`, tức là mỗi thí nghiệm một dict cài đặt.

### Kế thừa: viết thêm lên một class có sẵn

Mọi mô hình PyTorch đều bắt đầu bằng một dòng như `class MLP(nn.Module):`. Tên trong ngoặc cho biết class này **kế thừa** (inherit) class nào. Hãy nghĩ tới mẫu đơn in sẵn: phần chung có rồi, bạn chỉ điền phần của mình. Đây là một mẫu đơn như vậy, thu nhỏ lại:

```python title="Kế thừa, super() và __call__"
class Layer:
    """Phần chung: đếm số lần được gọi, rồi nhờ forward tính."""

    def __init__(self) -> None:
        self.calls = 0

    def __call__(self, x: float) -> float:
        self.calls += 1
        return self.forward(x)


class Scale(Layer):  # Scale là một loại Layer
    def __init__(self, factor: float) -> None:
        super().__init__()  # chạy phần chuẩn bị của Layer trước
        self.factor = factor

    def forward(self, x: float) -> float:  # phần riêng của Scale
        return x * self.factor


double = Scale(2.0)
print(double(10.0), double(0.5))  # dùng đối tượng như một hàm
print("số lần gọi:", double.calls)
print("có phải Layer không?", isinstance(double, Layer))
```

```output
20.0 1.0
số lần gọi: 2
có phải Layer không? True
```

- `Layer` là **lớp cha**, `Scale` là **lớp con**. Lớp con dùng được mọi thứ của cha, nên `double` có sẵn phần đếm dù trong `Scale` không có dòng nào nói về nó.
- `super()` nghĩa là "lớp cha của tôi". Quên `super().__init__()` thì `self.calls` không được tạo, và lần gọi đầu tiên báo `AttributeError`. Với PyTorch, đây là lỗi mà người mới nào cũng gặp một lần.
- `__call__` cho phép viết `double(10.0)` như gọi hàm. PyTorch làm y như vậy: bạn viết phần tính trong `forward`, còn khi dùng thì gọi `model(x)`.

### Generator chia mẻ

```python title="Mẻ nào được hỏi tới mới tồn tại"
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

`Iterable[str]` nghĩa là "thứ gì đó duyệt được bằng `for`, cho ra chuỗi": list cũng được, file cũng được. `Iterator[float]` là kiểu trả về của một generator cho ra số.

Nhìn thứ tự các dòng in ra: đọc hai số, dùng, rồi mới đọc tiếp. Với file thật, thay `file_like` bằng một file mở bằng `with open(...)`, vì duyệt một file cũng cho ra từng dòng.

### Trung bình và phương sai trong một lượt đọc

```python title="Trung bình và phương sai trong một lượt đọc"
from collections.abc import Iterable

import numpy as np


class RunningStats:
    """Thuật toán Welford, công thức (3) và (4), cho một đặc trưng."""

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
        if self.count == 0:
            raise ValueError("Chưa có số nào để tính phương sai")
        return self.sum_sq / self.count


def naive_variance(values: Iterable[float]) -> float:
    """Trung bình của bình phương trừ bình phương trung bình."""
    count, total, total_sq = 0, 0.0, 0.0
    for x in values:
        count, total, total_sq = count + 1, total + x, total_sq + x * x
    return total_sq / count - (total / count) ** 2


# Mốc thời gian hay có dạng này: rất lớn nhưng chênh nhau rất ít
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

Welford khớp với NumPy. Còn cách thứ ba, đúng trên giấy, lại ra phương sai **âm**, chuyện không thể xảy ra vì phương sai là trung bình của các bình phương. Lý do: máy chỉ giữ được khoảng 16 chữ số có nghĩa cho mỗi số. Trừ hai số cỡ $10^{18}$ cho nhau thì phần chênh lệch nhỏ xíu cần tìm đã bị làm tròn mất từ trước. Chuyện này tên là **catastrophic cancellation**, và là lý do nên dùng hàm có sẵn của thư viện hơn là tự gõ công thức trong sách.

### Module: tách ra file riêng

Mỗi file `.py` là một **module**. Khi `RunningStats` đã chạy ổn, cất nó vào `stats.py`, rồi ở nơi khác chỉ cần `from stats import RunningStats`. Phần chạy thử thì đặt dưới dòng `if` sau đây:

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

Nghe hơi lạ nhưng ý nghĩa đơn giản: "chỉ chạy đoạn này khi tôi gọi thẳng `python stats.py`, còn khi file khác import thì đừng chạy".

## Bẫy thường gặp trong production

### Generator cạn sau lượt đầu tiên

```python title="Lượt thứ hai không có gì"
stream = (x * 2 for x in [1, 2, 3])  # generator expression
for epoch in range(2):
    print(f"epoch {epoch}: {sum(1 for _ in stream)} mẫu")
```

```output
epoch 0: 3 mẫu
epoch 1: 0 mẫu
```

Không có lỗi nào hiện ra. Mô hình chỉ lặng lẽ ngừng học từ lượt thứ hai. Cách sửa: tạo generator mới ở đầu mỗi lượt, hoặc viết một class như bài tập cuối bài. Và luôn in ra số mẫu đã xử lý trong mỗi lượt, nhìn số 0 là thấy ngay.

### Tin rằng type hint kiểm tra giúp mình

Hàm khai báo `age: int` vẫn nhận `"35"` từ một yêu cầu gửi qua mạng mà không phàn nàn. Tệ hơn, `"35" * 2` ra `"3535"` chứ không báo lỗi. Ở những chỗ dữ liệu từ bên ngoài đi vào (file, mạng, biến môi trường), hãy tự đổi kiểu và kiểm tra, hoặc dùng thư viện Pydantic. Bên trong chương trình thì chạy thêm công cụ `mypy` hay `pyright` để type hint thật sự có tác dụng.

### Bắt lỗi rồi lờ đi

Viết `except Exception: pass` quanh bước đọc dữ liệu thì chương trình không bao giờ sập, và 30% dữ liệu biến mất cũng không ai biết. Hãy bắt đúng loại lỗi bạn đã lường trước, đếm số dòng bỏ qua, và dừng hẳn khi tỉ lệ đó vượt một mức như 1%.

### Để file mở mãi

Viết `for line in open("a.csv")` cho gọn thì không ai đóng file. Trên máy cá nhân chẳng sao. Trong một dịch vụ mở hàng nghìn file mỗi ngày, tới lúc nào đó hệ điều hành từ chối mở thêm. Dùng `with open(...) as f` để file luôn được đóng, kể cả khi giữa chừng có lỗi.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "epoch-rong",
    "prompt": "Bạn đọc file để đếm khách theo từng ngày, chạy hai lượt trên cùng một generator. Lượt đầu mất 40 giây và ra đúng kết quả. Lượt hai xong trong chưa đầy một giây, kết quả toàn số 0. Nguyên nhân hợp lý nhất?",
    "options": [
      { "text": "Hệ điều hành đã giữ sẵn file trong bộ nhớ nên lượt hai đọc nhanh hơn", "explanation": "Đọc nhanh hơn thì vẫn phải ra cùng kết quả. Ở đây kết quả là số 0, tức là không có dòng nào được xử lý." },
      { "text": "File bị xóa sau lượt đầu", "explanation": "Đọc file không xóa file. Và nếu file mất thì bạn sẽ thấy lỗi, không phải số 0." },
      { "text": "Generator đã cạn sau lượt đầu", "explanation": "Đúng. Generator chỉ đi được một lượt. Lượt hai vừa hỏi đã nhận \"hết rồi\", nên không đếm được gì. Cần tạo generator mới cho mỗi lượt.", "correct": true },
      { "text": "Vòng lặp thứ hai chạy song song với vòng thứ nhất", "explanation": "Hai vòng `for` viết nối nhau thì chạy lần lượt." }
    ]
  },
  {
    "id": "ram-day",
    "prompt": "`rows = [doc(line) for line in f]` làm tràn RAM với file 50 GB. Biết code phía sau chỉ duyệt `rows` đúng một lần, thay đổi nào giải quyết được?",
    "options": [
      { "text": "Đổi ngoặc vuông thành ngoặc tròn: `(doc(line) for line in f)`", "explanation": "Đúng. Đây là cách viết generator trên một dòng. Mỗi lúc chỉ có một dòng nằm trong RAM.", "correct": true },
      { "text": "Viết một generator rồi gọi `rows = list(generator)`", "explanation": "`list(...)` múc hết ra và giữ lại tất cả, nên quay về đúng như ban đầu." },
      { "text": "Thêm type hint `rows: list[Row]`", "explanation": "Type hint không thay đổi cách chương trình chạy." },
      { "text": "Gọi `del rows` sau khi dùng xong", "explanation": "RAM đã tràn ngay lúc tạo danh sách, chưa kịp chạy tới dòng đó." }
    ]
  },
  {
    "id": "kieu-chuoi",
    "prompt": "Hàm `def lich(lr: float, n: int) -> list[float]: return [lr] * n` được gọi là `lich(\"0.01\", 3)` vì `lr` đọc từ một file cấu hình. Chuyện gì xảy ra?",
    "options": [
      { "text": "Python báo `TypeError` ngay khi gọi vì `lr` không phải `float`", "explanation": "Python không kiểm tra type hint lúc chạy. Chỉ công cụ như `mypy` mới phát hiện, và chỉ khi bạn chạy nó." },
      { "text": "Python đọc type hint rồi tự đổi `\"0.01\"` thành `0.01` trước khi nhân", "explanation": "Type hint không đổi kiểu giúp. Muốn có số thì phải viết `float(...)`." },
      { "text": "Hàm trả về `['0.01', '0.01', '0.01']`, tới lúc tính toán mới lộ lỗi", "explanation": "Đúng. Nhân danh sách với 3 thì kiểu gì cũng chạy. Vì vậy phải đổi kiểu và kiểm tra ngay chỗ đọc file.", "correct": true }
    ]
  },
  {
    "id": "alias-thong-ke",
    "prompt": "Bạn viết `clean = raw`, rồi `clean.sort()`, sau đó phát hiện `raw` cũng bị sắp xếp. Sửa thế nào?",
    "options": [
      { "text": "Đổi tên `raw` thành `RAW` để đánh dấu là hằng số", "explanation": "Viết hoa chỉ là quy ước đặt tên. Danh sách vẫn sửa được như thường." },
      { "text": "Viết `clean = sorted(raw)`", "explanation": "Đúng. `sorted` tạo danh sách mới, nên `clean` và `raw` là hai thứ khác nhau.", "correct": true },
      { "text": "Viết `clean = raw.sort()`", "explanation": "`raw.sort()` sắp xếp tại chỗ và trả về `None`. Kết quả là `raw` vẫn bị đổi, còn `clean` là `None`." }
    ]
  }
]
```

### Bài tập

Viết class `BatchLoader` nhận một `list` dữ liệu, cỡ batch và cờ `drop_last`. Yêu cầu:

1. Duyệt được **nhiều lần**: mỗi vòng `for` bắt đầu lại từ đầu.
2. `len(loader)` trả về số batch theo công thức (1). Khi `drop_last=True`, bỏ batch cuối nếu nó không đủ mẫu.
3. Báo `ValueError` nếu cỡ batch không dương.

Gợi ý: khi bạn viết `for x in obj`, Python gọi `obj.__iter__()`. Nếu trong `__iter__` có `yield` thì mỗi vòng `for` nhận một generator mới tinh.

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

Luyện thêm với nhóm bài [Python cơ bản](/practice). Bài tiếp theo, [NumPy và tính toán vector hóa](/lesson/numpy-va-vectorization), thay các vòng `for` chạy trên từng con số bằng một phép tính trên cả mảng, nhanh hơn hàng chục lần.
