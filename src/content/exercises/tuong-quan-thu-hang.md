---
title: Tương quan Spearman, có tính cả đồng hạng
level: vừa
track: toan-ung-dung
lesson: chon-kiem-dinh-thong-ke
minutes: 20
---

Tương quan Spearman là tương quan Pearson tính trên **thứ hạng**. Khi có vài giá trị bằng nhau, chúng chia nhau thứ hạng trung bình: trong `[5, 3, 3, 8]`, hai số 3 đứng hạng 1 và 2 nên mỗi số nhận hạng 1,5.

Viết `spearman(x, y)` nhận hai list cùng độ dài và trả về một số thực. Không dùng `scipy`. Mỗi list có ít nhất hai giá trị khác nhau.

```example
spearman([10, 20, 30, 40, 1000], [3.5, 3.8, 4.0, 4.4, 4.5])
# → 1.0
```

```starter
import numpy as np


def spearman(x: list[float], y: list[float]) -> float:
    ...
```

```tests
case(spearman, [10, 20, 30, 40, 1000], [3.5, 3.8, 4.0, 4.4, 4.5], expected=1.0, tol=1e-9, label="một con số khổng lồ không làm lệch")
case(spearman, [1, 2, 3, 4, 5], [2, 1, 4, 3, 5], expected=0.8, tol=1e-9, label="hai giám khảo trong bài học")
case(spearman, [4, 5, 5, 3, 1], [30, 45, 40, 40, 12], expected=0.7631578947368421, tol=1e-9, label="có đồng hạng ở cả hai cột")
case(spearman, [-2, -1, 0, 1, 2], [4, 1, 0, 1, 4], expected=0.0, tol=1e-9, label="hình chữ U thì bằng 0", hidden=True)
```

```hint
Thứ hạng của `v` là số phần tử nhỏ hơn `v`, cộng với trung bình của các hạng mà nhóm bằng `v` đang chiếm.
```

```hint
Nếu có `b` phần tử nhỏ hơn và `c` phần tử bằng `v` (tính cả chính nó), hạng trung bình là `b + (c + 1) / 2`.
```

````solution
```python
import numpy as np


def spearman(x: list[float], y: list[float]) -> float:
    def hang(cot: list[float]) -> np.ndarray:
        cot = np.asarray(cot, dtype=float)
        nho_hon = (cot[None, :] < cot[:, None]).sum(axis=1)
        bang = (cot[None, :] == cot[:, None]).sum(axis=1)
        return nho_hon + (bang + 1) / 2

    a, b = hang(x), hang(y)
    a, b = a - a.mean(), b - b.mean()
    return float(a @ b / np.sqrt((a @ a) * (b @ b)))
```

Công thức rút gọn $1 - \frac{6 \sum d_i^2}{n(n^2 - 1)}$ chỉ đúng khi không có đồng hạng. Tính Pearson trên thứ hạng thì lúc nào cũng đúng.
````
