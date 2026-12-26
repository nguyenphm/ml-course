---
title: Một bước của LSTM
level: vừa
track: deep-learning
lesson: mo-hinh-chuoi-rnn-lstm
minutes: 25
---

Viết một bước của LSTM. Đầu vào $\mathbf{x}$: $(d)$, trạng thái $\mathbf{h}$ và ô nhớ $\mathbf{c}$ của bước trước: $(m)$. Trọng số gộp chung vào một ma trận $\mathbf{W}$: $(4m \times (m + d))$ và $\mathbf{b}$: $(4m)$.

Nối $[\mathbf{h}, \mathbf{x}]$ theo đúng thứ tự đó, nhân với $\mathbf{W}$, cộng $\mathbf{b}$, rồi cắt kết quả thành bốn phần dài $m$ theo thứ tự: **cổng quên** $\mathbf{f}$, **cổng ghi** $\mathbf{i}$, **nội dung mới** $\mathbf{g}$, **cổng ra** $\mathbf{o}$. Ba cổng đi qua sigmoid, nội dung mới đi qua tanh.

$$
\begin{aligned}
\mathbf{c}' &= \mathbf{f} \odot \mathbf{c} + \mathbf{i} \odot \mathbf{g} \\
\mathbf{h}' &= \mathbf{o} \odot \tanh(\mathbf{c}')
\end{aligned}
$$

Viết `buoc_lstm(x, h, c, W, b)` trả về `(h_moi, c_moi)`.

```example
h, c = buoc_lstm(np.array([1.0]), np.zeros(1), np.array([2.0]),
                 np.zeros((4, 2)), np.zeros(4))
c
# → np.array([1.0])

h
# → np.array([0.3808])
```

Mọi trọng số bằng 0 thì ba cổng đều mở một nửa và nội dung mới bằng 0: ô nhớ còn 1, đầu ra là 0,5 × tanh(1).

```starter
import numpy as np


def buoc_lstm(x, h, c, W, b) -> tuple[np.ndarray, np.ndarray]:
    ...
```

```tests
import numpy as np

case(buoc_lstm, np.array([1.0]), np.zeros(1), np.array([2.0]), np.zeros((4, 2)), np.zeros(4), expected=(np.array([0.5 * np.tanh(1.0)]), np.array([1.0])), tol=1e-9)
case(buoc_lstm, np.array([5.0]), np.array([0.3]), np.array([-1.7]), np.zeros((4, 2)), np.array([50.0, -50.0, 0.0, 50.0]), expected=(np.array([np.tanh(-1.7)]), np.array([-1.7])), tol=1e-9, label="cổng quên mở hết, cổng ghi đóng: nhớ nguyên vẹn")
case(buoc_lstm, np.array([1.0]), np.zeros(1), np.array([9.0]), np.array([[0, 0], [0, 0], [0, 3.0], [0, 0]]), np.array([-50.0, 50.0, 0.0, 50.0]), expected=(np.array([np.tanh(np.tanh(3.0))]), np.array([np.tanh(3.0)])), tol=1e-9, label="quên sạch rồi ghi mới")


def nhu_pytorch(x, h, c, W, b):
    s = lambda z: 1 / (1 + np.exp(-z))
    m = len(h)
    z = np.array([W[r] @ np.r_[h, x] + b[r] for r in range(4 * m)])
    c2 = s(z[:m]) * c + s(z[m:2 * m]) * np.tanh(z[2 * m:3 * m])
    return s(z[3 * m:]) * np.tanh(c2), c2


rng = np.random.default_rng(0)
v = (rng.normal(size=5), rng.normal(size=3), rng.normal(size=3), rng.normal(size=(12, 8)), rng.normal(size=12))
case(buoc_lstm, *v, expected=nhu_pytorch(*v), tol=1e-9, label="d = 5, m = 3", hidden=True)
```

```hint
`z = W @ np.concatenate([h, x]) + b` có $4m$ số. `np.split(z, 4)` cắt thành bốn phần bằng nhau.
```

````solution
```python
import numpy as np


def sigmoid(z):
    return 1 / (1 + np.exp(-z))


def buoc_lstm(x, h, c, W, b) -> tuple[np.ndarray, np.ndarray]:
    f, i, g, o = np.split(W @ np.concatenate([h, x]) + b, 4)
    c_moi = sigmoid(f) * c + sigmoid(i) * np.tanh(g)
    h_moi = sigmoid(o) * np.tanh(c_moi)
    return h_moi, c_moi
```

Nhìn ca thứ hai: cổng quên bằng 1 và cổng ghi bằng 0 thì ô nhớ đi qua nguyên vẹn, bao nhiêu bước cũng được. Đó là lý do LSTM nhớ xa hơn RNN thường, vốn nhân trạng thái với cùng một ma trận ở mọi bước.

Đếm tham số: $4m(m + d + 1)$. Với $m = d = 512$ là khoảng 2,1 triệu cho một lớp. PyTorch tách $\mathbf{b}$ làm hai vector nên nhiều hơn một chút.
````
