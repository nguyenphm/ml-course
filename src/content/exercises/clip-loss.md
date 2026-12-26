---
title: Loss ghép đôi ảnh với chữ
level: vừa
track: deep-learning
lesson: vit-clip-da-phuong-thuc
minutes: 25
---

Có $n$ cặp ảnh và chú thích. `I` và `T` là hai ma trận $(n \times d)$, hàng $i$ của `I` đi với hàng $i$ của `T`. Hai ma trận **chưa** chuẩn hóa. Viết `clip_loss(I, T, tau)`:

1. Chia mỗi hàng cho độ dài của nó.
2. Tính $\mathbf{S} = \mathbf{I} \mathbf{T}^\top / \tau$.
3. Lấy trung bình cross-entropy theo hàng (ảnh chọn câu) và theo cột (câu chọn ảnh), đáp án đúng nằm trên đường chéo.

```example
clip_loss(np.eye(2), np.eye(2), 1.0)
# → 0.31326168751822286
```

Cẩn thận với `tau` nhỏ: $e^{1/0{,}001}$ là tràn số.

```starter
import numpy as np


def clip_loss(I: np.ndarray, T: np.ndarray, tau: float) -> float:
    ...
```

```tests
import numpy as np

case(clip_loss, np.eye(2), np.eye(2), 1.0, expected=0.31326168751822286, tol=1e-9, label="hai cặp khớp hoàn hảo, nhiệt độ cao")
case(clip_loss, np.array([[3.0, 0], [0, 2]]), np.array([[1.0, 1], [0, 1]]), 0.5, expected=0.3700611229307954, tol=1e-9, label="phải chuẩn hóa độ dài")
case(clip_loss, np.ones((4, 3)), np.ones((4, 3)), 0.07, expected=np.log(4), tol=1e-9, label="mọi thứ giống nhau thì chỉ đoán bừa")
case(clip_loss, np.eye(3)[[0, 1, 2]], np.eye(3)[[1, 2, 0]], 0.01, expected=100.0, tol=1e-6, label="ghép sai hết")
case(clip_loss, np.eye(5), np.eye(5), 0.001, expected=0.0, tol=1e-9, label="nhiệt độ rất nhỏ, không được ra nan", hidden=True)
```

```hint
Trước khi lấy `np.exp`, trừ mỗi hàng cho số lớn nhất của hàng đó. Chiều câu chọn ảnh chính là làm lại với `S.T`.
```

````solution
```python
import numpy as np


def clip_loss(I: np.ndarray, T: np.ndarray, tau: float) -> float:
    I = I / np.linalg.norm(I, axis=1, keepdims=True)
    T = T / np.linalg.norm(T, axis=1, keepdims=True)
    S = I @ T.T / tau

    def cheo(S: np.ndarray) -> float:
        S = S - S.max(axis=1, keepdims=True)
        log_p = S - np.log(np.exp(S).sum(axis=1, keepdims=True))
        return -float(np.mean(np.diag(log_p)))

    return (cheo(S) + cheo(S.T)) / 2
```

Khi mọi vector giống nhau, mô hình chẳng phân biệt được gì và loss là $\log n$. Con số này giúp bạn đọc loss lúc mới chạy: lô 256 cặp thì loss ban đầu phải quanh $\log 256 \approx 5{,}5$.
````
