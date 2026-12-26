---
title: Gộp nhiều luật gán nhãn
level: vừa
track: ml-tu-dau
lesson: hoc-khi-it-nhan
minutes: 20
---

Có `m` luật thô bỏ phiếu cho `n` mẫu. `phieu[i, j]` là `1`, `-1`, hoặc `0` nếu luật `j` không có ý kiến về mẫu `i`. Vài hàng **đầu tiên** đã được gán tay, nhãn thật của chúng nằm trong `nhan_tay` (gồm `1` và `-1`).

Viết `gop_phieu(phieu, nhan_tay)` trả về nhãn gộp cho **mọi** hàng:

1. Trên các hàng gán tay, ước lượng độ chính xác của luật `j`. Chỉ tính những lần luật có ý kiến, và thêm 1 lần đúng, 1 lần sai cho đỡ cực đoan:

$$
a_j = \frac{\text{dung}_j + 1}{\text{co}_j + 2}
$$

2. Trọng số $w_j = \log \dfrac{a_j}{1 - a_j}$.
3. Nhãn gộp của mẫu $i$ là dấu của $\sum_j w_j \cdot \text{phieu}_{ij}$: `1`, `-1`, hoặc `0` nếu tổng đúng bằng 0.

Ở trên, $\text{co}_j$ là số lần luật $j$ có ý kiến và $\text{dung}_j$ là số lần nó nói đúng.

```example
phieu = np.array([[1, -1], [1, -1], [1, 1], [-1, 1]])
gop_phieu(phieu, np.array([1, 1, 1]))
# → [1, 1, 1, -1]
```

Luật đầu đúng cả ba lần nên $a_1 = 4/5$. Luật sau đúng một lần trên ba nên $a_2 = 2/5$, trọng số âm. Ở hàng cuối, cả hai đều kéo về $-1$.

```starter
import numpy as np


def gop_phieu(phieu: np.ndarray, nhan_tay: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np
P = np.array([[1, -1], [1, -1], [1, 1], [-1, 1]])
case(gop_phieu, P, np.array([1, 1, 1]), expected=np.array([1, 1, 1, -1]))
case(gop_phieu, np.array([[1, 0], [-1, 0], [0, 1]]), np.array([1, -1]), expected=np.array([1, -1, 0]), label="luật chưa bao giờ lên tiếng có trọng số 0")
case(gop_phieu, np.array([[1, 1, 1], [1, 1, 1], [1, -1, -1], [1, 1, -1], [1, -1, 1], [1, -1, -1]]), np.array([1, 1, 1, 1, 1]), expected=np.array([1, 1, 1, 1, 1, 1]), label="một luật giỏi thắng hai luật tàm tạm")
rng = np.random.default_rng(0)
y = rng.choice([-1, 1], 300)
V = np.where(rng.random((300, 4)) < [0.9, 0.7, 0.6, 0.2], y[:, None], -y[:, None]) * (rng.random((300, 4)) < 0.7)
co = (V[:100] != 0).sum(axis=0)
a = ((V[:100] == y[:100, None]).sum(axis=0) + 1) / (co + 2)
case(gop_phieu, V, y[:100], expected=np.sign(V @ np.log(a / (1 - a))).astype(int), label="300 mẫu, có một luật hay nói sai", hidden=True)
```

```hint
`tay = phieu[:len(nhan_tay)]`. So `tay == nhan_tay[:, None]` cho bảng đúng sai. Phiếu 0 không bao giờ bằng nhãn nên tự động không được tính là đúng.
```

```hint
Tổng có trọng số của mọi hàng cùng lúc là `phieu @ w`.
```

````solution
```python
import numpy as np


def gop_phieu(phieu: np.ndarray, nhan_tay: np.ndarray) -> np.ndarray:
    tay = phieu[: len(nhan_tay)]
    dung = (tay == nhan_tay[:, None]).sum(axis=0)
    co = (tay != 0).sum(axis=0)
    a = (dung + 1) / (co + 2)
    return np.sign(phieu @ np.log(a / (1 - a))).astype(int)
```

Phần cộng thêm 1 và 2 là [làm mượt Laplace](/practice/naive-bayes-van-ban). Nếu không có nó, luật đúng cả 3 trên 3 lần sẽ có trọng số vô cùng và một mình quyết định mọi thứ.
````
