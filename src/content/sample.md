## Văn bản và công thức

Đoạn văn thường có **chữ đậm**, *chữ nghiêng*, `code trong dòng` và công thức trong dòng như $\hat{y} = \sigma(\mathbf{w}^\top \mathbf{x} + b)$ với $\mathbf{w}, \mathbf{x} \in \mathbb{R}^{d}$. Link tới [bài về gradient descent](/lesson/toi-uu-voi-gradient-descent), tới [phần quiz bên dưới](#cau-hoi-kiem-tra) và ra [trang chủ NumPy](https://numpy.org).

Công thức riêng dòng, có thể cuộn ngang khi dài hơn màn hình:

$$
\begin{aligned}
\mathcal{L}(\boldsymbol{\theta}) &= -\frac{1}{n} \sum_{i=1}^{n} \Big[ y_i \log \hat{y}_i + (1 - y_i) \log (1 - \hat{y}_i) \Big] + \frac{\lambda}{2} \lVert \mathbf{w} \rVert_2^2 \\
\nabla_{\mathbf{w}} \mathcal{L} &= \frac{1}{n} \mathbf{X}^\top (\hat{\mathbf{y}} - \mathbf{y}) + \lambda \mathbf{w}
\end{aligned}
\tag{1}
$$

- $\mathbf{X}$: $(n \times d)$, mỗi hàng là một mẫu
- $\mathbf{y}, \hat{\mathbf{y}}$: $(n)$

> Trích dẫn dùng cho một nhận xét nằm ngoài mạch chính.

### Bảng

| Ký hiệu | Shape | Ý nghĩa |
|---|---|---|
| $\mathbf{X}$ | $(n \times d)$ | Ma trận dữ liệu |
| $\mathbf{w}$ | $(d)$ | Trọng số của mô hình |
| $\lvert \lambda \rvert$ | vô hướng | Hệ số regularization |

## Code Python

Khối `python` có nút Chạy và sửa được ngay tại chỗ. Khối `output` đặt ngay sau nó là kết quả mong đợi.

```python title="Sigmoid ổn định số học"
import numpy as np


def sigmoid(z: np.ndarray) -> np.ndarray:
    """Tính 1 / (1 + e^-z) mà không bị overflow khi z rất âm."""
    positive = z >= 0
    exp_z = np.exp(np.where(positive, -z, z))  # số mũ luôn <= 0
    return np.where(positive, 1 / (1 + exp_z), exp_z / (1 + exp_z))


scores = np.array([-1000.0, -2.0, 0.0, 2.0, 1000.0])  # shape: (5,)
print(sigmoid(scores).round(4))
```

```output
[0.     0.1192 0.5    0.8808 1.    ]
```

Thêm `tiep` để dùng lại biến của các khối phía trên. Hình vẽ hiện ngay bên dưới:

```python tiep title="Vẽ hàm sigmoid ở khối trên"
import matplotlib.pyplot as plt

z = np.linspace(-6, 6, 100)  # shape: (100,)
plt.plot(z, sigmoid(z))
plt.xlabel("z")
plt.show()
```

Thêm `stdin` để điền sẵn câu trả lời cho `input()`:

```python stdin="An|2003" title="Hỏi người dùng"
ten = input("Tên bạn: ")
nam_sinh = int(input("Năm sinh: "))
print(f"Chào {ten}, năm 2026 bạn {2026 - nam_sinh} tuổi.")
```

```output
Tên bạn: An
Năm sinh: 2003
Chào An, năm 2026 bạn 23 tuổi.
```

Thêm `no-run` cho code cần gói không có trong Pyodide:

```python no-run title="Cần PyTorch"
import torch

x = torch.randn(2, 3, requires_grad=True)  # shape: (2, 3)
x.sum().backward()
print(x.grad.shape)
```

```output
torch.Size([2, 3])
```

```bash
python -m venv .venv && source .venv/bin/activate
pip install numpy
```

## SQL và mô tả bảng

Khối `schema` hiện các cột và vài hàng đầu của những bảng nêu tên. Khối `sql` chạy trên một bản sao của cơ sở dữ liệu mẫu:

```schema
mon
```

```sql title="Ba món đắt nhất"
SELECT ten, gia
FROM mon
ORDER BY gia DESC, ten
LIMIT 3;
```

```output
ten             |   gia
----------------+------
Matcha đá xay   | 59000
Sô cô la đá xay | 59000
Cold brew cam   | 49000
(3 hàng)
```

Thêm `loi` khi cố ý viết sai để xem thông báo lỗi:

```sql loi title="Gõ nhầm tên cột"
SELECT ten, gai
FROM mon;
```

```output
Lỗi ở dòng 1: no such column: gai
```

## Mô phỏng và video

```visualizer
optimizer-arena
```

```video
{
  "title": "Gradient descent, how neural networks learn",
  "source": "3Blue1Brown",
  "searchQuery": "3Blue1Brown gradient descent how neural networks learn"
}
```

## Câu hỏi kiểm tra

```quiz id="mau"
[
  {
    "id": "loss-tang",
    "prompt": "Train loss tăng dần rồi thành `nan` sau vài chục bước. Nguyên nhân nào đáng kiểm tra đầu tiên?",
    "options": [
      {
        "text": "Learning rate $\\eta$ quá lớn",
        "explanation": "Mỗi bước nhảy vượt qua đáy và xa dần, nên loss tăng rồi tràn số.",
        "correct": true
      },
      {
        "text": "Mô hình có quá ít tham số",
        "explanation": "Mô hình nhỏ làm loss dừng ở mức cao, không làm loss tăng vô hạn."
      },
      {
        "text": "Tập validation quá nhỏ",
        "explanation": "Validation không tham gia cập nhật trọng số nên không ảnh hưởng tới train loss."
      }
    ]
  },
  {
    "id": "sigmoid-0",
    "prompt": "Giá trị của $\\sigma(0)$ là bao nhiêu?",
    "options": [
      { "text": "$0$", "explanation": "$\\sigma(z)$ chỉ tiến về $0$ khi $z \\to -\\infty$." },
      { "text": "$0{,}5$", "explanation": "$\\sigma(0) = 1 / (1 + e^{0}) = 1/2$.", "correct": true }
    ]
  }
]
```

### Bài tập

Viết hàm `softmax` cho một ma trận điểm số shape $(n \times k)$.

````solution title="Lời giải"
Trừ giá trị lớn nhất của mỗi hàng trước khi lấy mũ để tránh overflow:

$$
\operatorname{softmax}(\mathbf{z})_j = \frac{e^{z_j - \max(\mathbf{z})}}{\sum_{l=1}^{k} e^{z_l - \max(\mathbf{z})}}
$$

```python
import numpy as np


def softmax(z: np.ndarray) -> np.ndarray:
    shifted = z - z.max(axis=1, keepdims=True)  # shape: (n, k)
    exp_z = np.exp(shifted)
    return exp_z / exp_z.sum(axis=1, keepdims=True)


print(softmax(np.array([[1000.0, 1000.0], [0.0, 1.0]])).round(3))
```

```output
[[0.5   0.5  ]
 [0.269 0.731]]
```
````
