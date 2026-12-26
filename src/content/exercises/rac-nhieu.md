---
title: Rắc nhiễu một phát
level: dễ
track: deep-learning
lesson: diffusion
minutes: 15
---

Lúc huấn luyện diffusion, mỗi ảnh trong lô bốc một bước khác nhau và phải nhảy thẳng tới bước đó:

$$
\mathbf{x}_t = \sqrt{\bar{\alpha}_t}\; \mathbf{x}_0 + \sqrt{1 - \bar{\alpha}_t}\; \boldsymbol{\epsilon},
\qquad
\bar{\alpha}_t = \prod_{s=0}^{t} (1 - \beta_s)
$$

Viết `rac_nhieu(x0, t, eps, beta)`:

- `x0`, `eps`: ảnh gốc và nhiễu, $(n \times d)$.
- `t`: bước của từng ảnh, $(n)$, số nguyên bắt đầu từ 0.
- `beta`: lượng nhiễu của mọi bước, $(T)$.

Trả về $\mathbf{x}_t$ $(n \times d)$. Không dùng vòng lặp Python.

```example
x0 = np.array([[1.0, -1.0], [0.5, 0.0]])
eps = np.array([[0.0, 1.0], [2.0, -2.0]])
rac_nhieu(x0, np.array([0, 2]), eps, np.array([0.1, 0.2, 0.5])).round(3).tolist()
# → [[0.949, -0.632], [1.9, -1.6]]
```

```starter
import numpy as np


def rac_nhieu(x0: np.ndarray, t: np.ndarray, eps: np.ndarray,
              beta: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np

case(rac_nhieu, np.array([[1.0, -1.0], [0.5, 0.0]]), np.array([0, 2]), np.array([[0.0, 1.0], [2.0, -2.0]]), np.array([0.1, 0.2, 0.5]), expected=np.array([[0.9486833, -0.6324555], [1.9, -1.6]]), tol=1e-6)
def _lo():
    r = np.random.default_rng(1)
    return r.uniform(-1, 1, (6, 3)), np.array([0, 10, 100, 500, 900, 999]), r.normal(size=(6, 3)), np.linspace(1e-4, 0.02, 1000)
case(rac_nhieu, *_lo(), expected=np.array([[0.015823, 0.89831, -0.711564], [0.883407, -0.315318, -0.10603], [-0.257833, -0.783514, 0.037249], [-0.668982, 0.346584, 0.229975], [2.111954, -1.102387, -0.384025], [2.04214, 0.64204, 0.661819]]), tol=1e-5, label="lịch 1.000 bước, sáu mức khác nhau")
case(rac_nhieu, np.ones((3, 3)), np.array([0, 1, 2]), np.zeros((3, 3)), np.array([0.19, 0.0, 1.0]), expected=np.array([[0.9, 0.9, 0.9], [0.9, 0.9, 0.9], [0.0, 0.0, 0.0]]), tol=1e-9, label="ba ảnh, ba điểm: coi chừng broadcasting nhầm chiều", hidden=True)
```

```hint
`np.cumprod(1 - beta)[t]` có shape $(n)$. Nhân thẳng nó với ma trận $(n \times d)$ thì NumPy sẽ khớp nhầm vào chiều `d`. Thêm một chiều: `[:, None]`.
```

````solution
```python
import numpy as np


def rac_nhieu(x0: np.ndarray, t: np.ndarray, eps: np.ndarray,
              beta: np.ndarray) -> np.ndarray:
    a = np.cumprod(1 - beta)[t][:, None]  # (n, 1), mỗi ảnh một mức
    return np.sqrt(a) * x0 + np.sqrt(1 - a) * eps
```

Test ẩn cố ý có số ảnh bằng số điểm ảnh. Lúc đó quên `[:, None]` thì code vẫn chạy, không báo lỗi gì, chỉ là mỗi *cột* bị rắc một mức khác nhau. Trong huấn luyện thật, lỗi này làm loss xuống chậm một cách khó hiểu.
````
