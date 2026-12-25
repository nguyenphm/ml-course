---
title: Lớp tuyến tính có LoRA
level: vừa
track: deep-learning
lesson: llm-va-fine-tuning
minutes: 15
---

Viết class `LopLoRA` bọc ma trận `W` `(d_vào, d_ra)` đã huấn luyện:

- `__init__(self, W, r, alpha, rng)`: tạo `A` `(d_vào, r)` bằng `rng.normal(0, 0.01, ...)` và `B` `(r, d_ra)` **toàn số 0**.
- `__call__(self, X)`: trả về $\mathbf{X}\mathbf{W} + \frac{\alpha}{r}\,\mathbf{X}\mathbf{A}\mathbf{B}$.
- `gop(self)`: trả về một ma trận duy nhất cho cùng kết quả.
- `so_tham_so(self)`: số tham số cần huấn luyện.

```example
lop = LopLoRA(np.eye(4), r=2, alpha=8.0, rng=np.random.default_rng(0))
lop(np.ones((1, 4)))     # B còn là 0 nên chưa thay đổi gì
# → np.ones((1, 4))

lop.so_tham_so()
# → 16
```

```starter
import numpy as np


class LopLoRA:
    def __init__(self, W: np.ndarray, r: int, alpha: float, rng):
        ...

    def __call__(self, X: np.ndarray) -> np.ndarray:
        ...

    def gop(self) -> np.ndarray:
        ...

    def so_tham_so(self) -> int:
        ...
```

```tests
import numpy as np
_r = np.random.default_rng(0); _W = _r.normal(size=(6, 5)); _X = _r.normal(size=(3, 6))
def moi(): return LopLoRA(_W, 2, 8.0, np.random.default_rng(1))
case(lambda: moi()(_X), expected=_X @ _W, label="lúc mới tạo: chưa thay đổi gì")
case(lambda: moi().so_tham_so(), expected=22, label="số tham số cần học: 6·2 + 2·5")
def _sau_khi_hoc():
    lop = moi(); lop.A, lop.B = np.ones((6, 2)), np.ones((2, 5)); return lop(_X), _X @ lop.gop()
case(_sau_khi_hoc, expected=(_X @ (_W + 8.0), _X @ (_W + 8.0)), label="sau khi A, B thay đổi: gộp lại cho cùng kết quả")
def _goc_con_nguyen():
    goc = _W.copy(); lop = moi(); lop.B = np.ones((2, 5)); lop.gop(); lop(_X); return bool((goc == _W).all())
case(_goc_con_nguyen, expected=True, label="ma trận gốc không bị sửa", hidden=True)
```

```hint
Tính `(X @ A) @ B`, đừng tính `A @ B` trước: đi qua `r` chiều thì ít phép nhân hơn nhiều.
```

````solution
```python
import numpy as np


class LopLoRA:
    def __init__(self, W: np.ndarray, r: int, alpha: float, rng):
        self.W, self.he_so = W, alpha / r
        self.A = rng.normal(0, 0.01, (W.shape[0], r))
        self.B = np.zeros((r, W.shape[1]))

    def __call__(self, X: np.ndarray) -> np.ndarray:
        return X @ self.W + self.he_so * (X @ self.A) @ self.B

    def gop(self) -> np.ndarray:
        return self.W + self.he_so * self.A @ self.B

    def so_tham_so(self) -> int:
        return self.A.size + self.B.size
```

`B` bắt đầu từ 0 nên lúc đầu mô hình y như cũ, rồi mới lệch dần. Nếu cả `A` cũng bằng 0 thì gradient của cả hai đều bằng 0 và không bao giờ học được gì.
````
