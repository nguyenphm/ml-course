---
title: Lời giải nằm ở góc
level: khó
track: toan-ung-dung
lesson: quy-hoach-tuyen-tinh-va-doi-ngau
minutes: 30
---

Viết `tot_nhat(c, A, b)` giải bài quy hoạch tuyến tính hai biến

$$
\text{max}\;\; \mathbf{c}^\top\mathbf{x} \qquad \text{s.t.} \qquad \mathbf{A}\mathbf{x} \le \mathbf{b}, \;\; \mathbf{x} \ge \mathbf{0}
$$

bằng cách thử mọi góc của vùng khả thi. Trả về `(x, gia_tri)` với `x` là danh sách hai số. Không có điểm khả thi nào thì trả về `None`. Đề bảo đảm vùng khả thi không kéo dài tới vô tận, và không có hai góc nào cùng tốt nhất.

Không dùng `scipy.optimize`.

```example
tot_nhat([4, 3], [[2, 1], [1, 1]], [10, 7])
# → ([3.0, 4.0], 24.0)
```

```starter
import numpy as np


def tot_nhat(c, A, b) -> tuple[list[float], float] | None:
    ...
```

```tests
case(tot_nhat, [4, 3], [[2, 1], [1, 1]], [10, 7], expected=([3.0, 4.0], 24.0), tol=1e-6, label="lò bánh")
case(tot_nhat, [7, 3], [[2, 1], [1, 1]], [10, 7], expected=([5.0, 0.0], 35.0), tol=1e-6, label="bánh mì lời hơn hẳn")
case(tot_nhat, [1, 2], [[1, 1], [2, 2], [1, 0]], [4, 8, 3], expected=([0.0, 4.0], 8.0), tol=1e-6, label="có hai ràng buộc song song")
case(tot_nhat, [1, 1], [[1, 0], [0, 1], [-1, -1]], [2, 2, -5], expected=None, label="ràng buộc mâu thuẫn")
case(tot_nhat, [9, 6], [[8, 5], [1, 1]], [40, 7], expected=([5/3, 16/3], 47.0), tol=1e-6, label="mua máy chủ", hidden=True)
case(tot_nhat, [-1, -2], [[1, 1]], [4], expected=([0.0, 0.0], 0.0), tol=1e-6, label="làm gì cũng lỗ", hidden=True)
```

```hint
Coi $x_1 \ge 0$ là $-x_1 \le 0$ rồi xếp nó xuống dưới $\mathbf{A}$. Khi đó mọi biên đều có cùng một dạng.
```

```hint
Mỗi góc là chỗ hai biên cắt nhau. Duyệt mọi cặp biên, bỏ cặp song song, giải hệ $2 \times 2$, rồi kiểm tra điểm đó có thỏa **mọi** ràng buộc không. Nhớ chừa một sai số nhỏ cỡ `1e-9`.
```

````solution
```python
from itertools import combinations

import numpy as np


def tot_nhat(c, A, b) -> tuple[list[float], float] | None:
    G = np.vstack([np.asarray(A, dtype=float), -np.eye(2)])
    h = np.append(np.asarray(b, dtype=float), [0.0, 0.0])
    kq = None
    for i, j in combinations(range(len(h)), 2):
        M = G[[i, j]]
        if abs(np.linalg.det(M)) < 1e-12:
            continue                             # song song
        x = np.linalg.solve(M, h[[i, j]])
        if np.any(G @ x > h + 1e-9):
            continue                             # nằm ngoài vùng
        gia_tri = float(np.dot(c, x))
        if kq is None or gia_tri > kq[1]:
            kq = (x.tolist(), gia_tri)
    return kq
```

Có $m$ ràng buộc thì phải thử cỡ $m^2/2$ cặp, mỗi cặp kiểm tra $m$ điều kiện. Với hai biến thì ổn. Với $d$ biến phải chọn $d$ biên một lúc, và số cách chọn nổ tung, nên mới cần phương pháp đơn hình.
````
