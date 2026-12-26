---
title: Nhãn bớt cứng
level: dễ
track: deep-learning
lesson: huan-luyen-mang-sau
minutes: 20
---

**Label smoothing** thay nhãn one-hot bằng nhãn mềm hơn: loại đúng được $1 - \varepsilon + \varepsilon / K$, mỗi loại khác được $\varepsilon / K$, với $K$ là số loại.

Viết `loss_mem(logit, nhan, eps)`: `logit` là mảng $(n \times K)$, `nhan` là mảng $n$ số nguyên. Trả về cross-entropy trung bình trên `n` mẫu, không được tràn số khi logit lớn.

```example
loss_mem(np.array([[2.0, 0.0, 0.0]]), np.array([0]), 0.1)
# → 0.3729
```

```starter
import numpy as np


def loss_mem(logit: np.ndarray, nhan: np.ndarray, eps: float) -> float:
    ...
```

```tests
import numpy as np


def cham(logit, nhan, eps):
    n, K = logit.shape
    tong = 0.0
    for i in range(n):
        m = logit[i].max()
        lse = m + np.log(np.exp(logit[i] - m).sum())
        for c in range(K):
            q = eps / K + (1 - eps) * (c == nhan[i])
            tong -= q * (logit[i, c] - lse)
    return tong / n


L = np.array([[2.0, 0.0, 0.0]])
case(loss_mem, L, np.array([0]), 0.1, expected=cham(L, [0], 0.1), tol=1e-9)
case(loss_mem, L, np.array([0]), 0.0, expected=-np.log(np.exp(2) / (np.exp(2) + 2)), tol=1e-9, label="eps = 0 thì là cross-entropy thường")
case(loss_mem, np.zeros((2, 4)), np.array([1, 3]), 0.1, expected=np.log(4), tol=1e-9, label="đoán đều nhau")
case(loss_mem, np.array([[1000.0, 0.0]]), np.array([0]), 0.1, expected=50.0, tol=1e-6, label="logit rất lớn: quá tự tin thì bị phạt")
rng = np.random.default_rng(0)
A, y = rng.normal(size=(64, 10)), rng.integers(0, 10, 64)
case(loss_mem, A, y, 0.1, expected=cham(A, y, 0.1), tol=1e-9, label="64 mẫu, 10 loại", hidden=True)
```

```hint
Tính `log_p` bằng log-softmax ổn định: trừ đi số lớn nhất của mỗi hàng trước khi lấy mũ.
```

```hint
Loss của một mẫu là $(1 - \varepsilon)$ nhân cross-entropy thường, cộng $\varepsilon$ nhân trung bình của $-\log p$ trên mọi loại. Không cần dựng ma trận nhãn mềm.
```

````solution
```python
import numpy as np


def loss_mem(logit: np.ndarray, nhan: np.ndarray, eps: float) -> float:
    z = logit - logit.max(1, keepdims=True)
    log_p = z - np.log(np.exp(z).sum(1, keepdims=True))
    dung = -log_p[np.arange(len(nhan)), nhan]   # cross-entropy thường
    deu = -log_p.mean(1)                        # như thể mọi loại đều đúng
    return float(((1 - eps) * dung + eps * deu).mean())
```

Ca thứ tư cho thấy ý nghĩa: với nhãn cứng, logit 1000 so với 0 có loss đúng bằng 0, càng tự tin càng tốt, nên mạng cứ đẩy logit ra vô cùng. Với nhãn mềm thì loss là 50. Mạng tự dừng ở một mức chênh vừa phải.

PyTorch: `nn.CrossEntropyLoss(label_smoothing=0.1)`.
````
