---
title: Khoảng dự đoán conformal
level: dễ
track: ml-tu-dau
lesson: hoi-quy-mo-rong
minutes: 10
---

Bạn có mô hình bất kỳ và một tập hiệu chỉnh mà mô hình chưa thấy. Viết `khoang_conformal(y, y_hat, moi, alpha)`:

- `y`, `y_hat`: nhãn thật và dự đoán trên `n` mẫu hiệu chỉnh.
- `moi`: mảng dự đoán cho các mẫu mới.
- Lấy `q` là phần dư tuyệt đối nhỏ thứ $k = \lceil (n + 1)(1 - \alpha) \rceil$. Nếu $k > n$ thì `q` là vô cùng (`np.inf`), vì chưa đủ mẫu để hứa mức đó.

Trả về mảng `(m, 2)` gồm cận dưới và cận trên.

```example
khoang_conformal(np.array([1.0, 2.0, 3.0, 4.0]), np.array([1.5, 2.0, 2.0, 4.2]), np.array([10.0]), 0.4)
# → [[9.5, 10.5]]
```

```starter
import numpy as np


def khoang_conformal(y: np.ndarray, y_hat: np.ndarray, moi: np.ndarray,
                     alpha: float) -> np.ndarray:
    ...
```

```tests
import numpy as np
case(khoang_conformal, np.array([1.0, 2.0, 3.0, 4.0]), np.array([1.5, 2.0, 2.0, 4.2]), np.array([10.0]), 0.4, expected=np.array([[9.5, 10.5]]))
case(khoang_conformal, np.arange(1.0, 100.0), np.zeros(99), np.array([0.0, 5.0]), 0.1, expected=np.array([[-90.0, 90.0], [-85.0, 95.0]]), label="99 mẫu, phủ 90%")
case(khoang_conformal, np.arange(1.0, 10.0), np.zeros(9), np.array([0.0]), 0.05, expected=np.array([[-np.inf, np.inf]]), label="9 mẫu không đủ để hứa 95%")
case(khoang_conformal, -np.arange(1.0, 20.0), np.zeros(19), np.array([1.0]), 0.05, expected=np.array([[-18.0, 20.0]]), hidden=True)
```

```hint
Phần tử nhỏ thứ `k` của mảng đã sắp xếp nằm ở vị trí `k - 1`.
```

````solution
```python
import numpy as np


def khoang_conformal(y: np.ndarray, y_hat: np.ndarray, moi: np.ndarray,
                     alpha: float) -> np.ndarray:
    phan_du = np.sort(np.abs(y - y_hat))
    n = len(phan_du)
    # Trừ một chút xíu để sai số làm tròn không đẩy k lên một hạng
    k = int(np.ceil((n + 1) * (1 - alpha) - 1e-9))
    q = phan_du[k - 1] if k <= n else np.inf
    return np.column_stack([moi - q, moi + q])
```

Muốn hứa 95% thì cần ít nhất 19 mẫu hiệu chỉnh: với $n = 19$, $k = 20 \times 0{,}95 = 19$.
````
