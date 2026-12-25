---
title: Kiểm định hoán vị
level: khó
track: toan-ung-dung
lesson: thong-ke-suy-luan
minutes: 18
---

Nếu hai nhóm như nhau thì xáo trộn nhãn nhóm không làm thay đổi gì. Viết `p_hoan_vi(a, b, lan, rng)`:

1. Tính chênh lệch thật $d = \lvert \bar{a} - \bar{b} \rvert$.
2. Gộp hai nhóm, xáo ngẫu nhiên `lan` lần, mỗi lần chia lại thành hai nhóm đúng cỡ cũ và tính chênh lệch.
3. Trả về $\dfrac{1 + m}{1 + \text{lan}}$ với $m$ là số lần chênh lệch lớn hơn hoặc bằng $d$ (cho phép sai số $10^{-12}$).

```starter
import numpy as np


def p_hoan_vi(a: np.ndarray, b: np.ndarray, lan: int, rng) -> float:
    ...
```

```tests
import numpy as np
_r = np.random.default_rng(0)
case(p_hoan_vi, _r.normal(0, 1, 40), _r.normal(2, 1, 40), 999, np.random.default_rng(1), check=lambda p: abs(p - 0.001) < 1e-9 or f"hai nhóm khác hẳn nhau mà p = {p}", label="hai nhóm khác hẳn nhau")
case(p_hoan_vi, np.array([1.0, 2.0, 3.0]), np.array([1.0, 2.0, 3.0]), 500, np.random.default_rng(1), expected=1.0, label="hai nhóm giống hệt nhau")
case(p_hoan_vi, np.array([1.0, 2.0, 3.0, 4.0]), np.array([3.0, 4.0, 5.0, 6.0]), 4000, np.random.default_rng(2), check=lambda p: 0.08 < p < 0.17 or f"cần khoảng 0,11 tới 0,14, nhận được {p}", label="chênh lệch lưng chừng", hidden=True)
```

```hint
`rng.permutation(gop)` cho một thứ tự mới, `len(a)` phần tử đầu là nhóm thứ nhất.
```

````solution
```python
import numpy as np


def p_hoan_vi(a: np.ndarray, b: np.ndarray, lan: int, rng) -> float:
    gop = np.concatenate([a, b])
    that = abs(a.mean() - b.mean())
    dem = 0
    for _ in range(lan):
        xao = rng.permutation(gop)
        lech = abs(xao[: len(a)].mean() - xao[len(a) :].mean())
        dem += lech >= that - 1e-12
    return float((1 + dem) / (1 + lan))
```

Cộng 1 ở cả tử lẫn mẫu để p-value không bao giờ bằng đúng 0: chính dữ liệu thật cũng là một trong các cách xáo.
````
