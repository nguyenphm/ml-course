---
title: Kéo bạn thật, đẩy bạn giả
level: khó
track: deep-learning
lesson: mo-hinh-chuoi-rnn-lstm
minutes: 25
---

Đây là một bước huấn luyện của word2vec, kiểu skip-gram với negative sampling. Có một từ đứng giữa với vector `v`, một hàng xóm thật với vector `u_that`, và `K` hàng xóm giả xếp thành ma trận `U_gia`.

$$
\mathcal{L} = -\log \sigma(\mathbf{u}_o^\top \mathbf{v}) - \sum_{k=1}^{K} \log \sigma(-\mathbf{u}_{n_k}^\top \mathbf{v})
$$

Viết `mot_buoc(v, u_that, U_gia, lr)` trả về `(loss, v_moi, u_that_moi, U_gia_moi)`:

- `loss` là giá trị trước khi cập nhật.
- Ba thứ còn lại là kết quả của **một** bước gradient descent. Tính hết gradient bằng giá trị cũ rồi mới cập nhật.
- Không được sửa mảng đầu vào.

Shape: `v` và `u_that` là $(d)$, `U_gia` là $(K \times d)$.

```example
mot_buoc(np.array([1.0, 0.0]), np.array([0.0, 1.0]), np.array([[0.0, -1.0]]), 0.1)[1]
# → np.array([1.0, 0.1])
```

```starter
import numpy as np


def mot_buoc(v: np.ndarray, u_that: np.ndarray, U_gia: np.ndarray,
             lr: float):
    ...
```

```tests
import numpy as np

def _loss(v, u, U):
    return float(np.log1p(np.exp(-u @ v)) + np.log1p(np.exp(U @ v)).sum())

def _so(f, x, h=1e-6):
    g = np.zeros_like(x)
    for i in np.ndindex(x.shape):
        a, b = x.copy(), x.copy()
        a[i] += h; b[i] -= h
        g[i] = (f(a) - f(b)) / (2 * h)
    return g

def _dung(kq, v, u, U, lr):
    l, v2, u2, U2 = kq
    return bool(abs(l - _loss(v, u, U)) < 1e-6
                and np.allclose(v2, v - lr * _so(lambda x: _loss(x, u, U), v), atol=1e-6)
                and np.allclose(u2, u - lr * _so(lambda x: _loss(v, x, U), u), atol=1e-6)
                and np.allclose(U2, U - lr * _so(lambda x: _loss(v, u, x), U), atol=1e-6))

_r = np.random.default_rng(0)
_v, _u, _U = _r.normal(size=5), _r.normal(size=5), _r.normal(size=(4, 5))
_a, _b, _C = np.array([1.0, 0.0]), np.array([0.0, 1.0]), np.array([[0.0, -1.0]])

case(lambda: mot_buoc(_a, _b, _C, 0.1)[0], expected=2 * np.log(2), tol=1e-9, label="loss khi mọi tích vô hướng bằng 0")
case(lambda: mot_buoc(_a, _b, _C, 0.1)[1], expected=np.array([1.0, 0.1]), tol=1e-9, label="vector của từ đứng giữa")
case(lambda: mot_buoc(_v, _u, _U, 0.5), check=lambda kq: _dung(kq, _v, _u, _U, 0.5), label="so với đạo hàm bằng số, d = 5, K = 4")
case(lambda: (mot_buoc(_a, _b, _C, 0.1), _a.tolist(), _b.tolist(), _C.tolist())[1:], expected=([1.0, 0.0], [0.0, 1.0], [[0.0, -1.0]]), label="không sửa đầu vào")
case(lambda: mot_buoc(_v, _u, _U[:1], 0.05), check=lambda kq: _dung(kq, _v, _u, _U[:1], 0.05), label="chỉ một hàng xóm giả", hidden=True)
```

```hint
Xếp hàng xóm thật và giả vào chung một ma trận $(1 + K) \times d$, với nhãn `[1, 0, 0, ...]`. Đây là hồi quy logistic, và đạo hàm của loss theo mỗi điểm số là `sigmoid(điểm) - nhãn`.
```

```hint
Gọi `sai` là vector $(1 + K)$ đó. Gradient theo `v` là `sai @ U`, gradient theo từng hàng của `U` là `sai[k] * v`, tức `np.outer(sai, v)`.
```

````solution
```python
import numpy as np


def mot_buoc(v: np.ndarray, u_that: np.ndarray, U_gia: np.ndarray,
             lr: float):
    U = np.vstack([u_that, U_gia])               # (1 + K, d)
    nhan = np.zeros(len(U))
    nhan[0] = 1
    diem = U @ v
    # -log sigmoid(z) = log(1 + e^-z), viết bằng logaddexp cho khỏi tràn
    dau = np.where(nhan == 1, -1.0, 1.0)
    loss = float(np.logaddexp(0, dau * diem).sum())
    sai = 1 / (1 + np.exp(-diem)) - nhan         # (1 + K)
    v_moi = v - lr * (sai @ U)
    U_moi = U - lr * np.outer(sai, v)
    return loss, v_moi, U_moi[0], U_moi[1:]
```

Mỗi bước chỉ chạm vào $1 + K$ hàng của bảng vector, dù từ điển có 100.000 từ. Đó là lý do word2vec học được trên hàng tỉ từ bằng một máy tính thường.
````
