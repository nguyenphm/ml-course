---
title: Tách và gộp nhiều đầu
level: vừa
track: deep-learning
lesson: self-attention
minutes: 15
---

Multi-head attention chia vector $d$ chiều của mỗi token thành $h$ phần. Viết `tach(X, h)` đổi `(B, T, d)` thành `(B, h, T, d/h)`, và `gop(Y)` làm ngược lại. `gop(tach(X, h))` phải ra đúng `X`.

```example
X = np.arange(24).reshape(2, 3, 4)     # 2 câu, 3 token, 4 chiều
tach(X, 2).shape
# → (2, 2, 3, 2)

tach(X, 2)[0, 0]     # câu 0, đầu 0: nửa trước của mỗi token
# → np.array([[0, 1], [4, 5], [8, 9]])
```

```starter
import numpy as np


def tach(X: np.ndarray, h: int) -> np.ndarray:
    ...


def gop(Y: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np
_X = np.arange(2 * 3 * 4).reshape(2, 3, 4)
case(tach, _X, 2, check=lambda Y: (Y.shape == (2, 2, 3, 2) or f"shape là {Y.shape}"), label="shape của tach")
case(tach, _X, 2, check=lambda Y: Y[0, 0].tolist() == [[0, 1], [4, 5], [8, 9]] or f"đầu thứ nhất đang là {Y[0, 0].tolist()}", label="đầu thứ nhất nhận nửa đầu của mỗi token")
case(lambda X, h: gop(tach(X, h)), _X, 2, expected=_X, label="gộp lại thì ra X ban đầu")
case(lambda X, h: gop(tach(X, h)), np.random.default_rng(0).normal(size=(4, 7, 12)), 3, check=lambda Y: bool(np.allclose(Y, np.random.default_rng(0).normal(size=(4, 7, 12)))), label="4 câu, 7 token, 12 chiều, 3 đầu", hidden=True)
```

```hint
`reshape` thành `(B, T, h, d/h)` trước, rồi đổi chỗ chiều 1 và 2. Gọi thẳng `reshape(B, h, T, d/h)` sẽ trộn lẫn các token.
```

````solution
```python
import numpy as np


def tach(X: np.ndarray, h: int) -> np.ndarray:
    B, T, d = X.shape
    return X.reshape(B, T, h, d // h).transpose(0, 2, 1, 3)


def gop(Y: np.ndarray) -> np.ndarray:
    B, h, T, dh = Y.shape
    return Y.transpose(0, 2, 1, 3).reshape(B, T, h * dh)
```

`reshape` không đổi thứ tự các số trong bộ nhớ, nó chỉ ngắt hàng khác đi. Các số của một token nằm cạnh nhau, nên phải tách `d` thành `(h, d // h)` ngay tại chỗ, rồi mới dùng `transpose` đưa chiều "đầu" lên trước. Hàm `gop` đi ngược lại: `transpose` trước, `reshape` sau.

Gọi thẳng `reshape(B, h, T, d // h)` thì shape đúng mà nội dung sai: đầu thứ nhất nhận trọn các token ở đầu câu, thay vì nhận một phần của mọi token. Không có lỗi nào hiện ra, chỉ là mô hình học kém.
````
