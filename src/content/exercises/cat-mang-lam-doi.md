---
title: Cắt mạng bạn bè làm đôi
level: khó
track: ml-tu-dau
lesson: phan-cum-gmm-dbscan
minutes: 25
---

Cho ma trận `W` đối xứng, `W[i][j] = 1` nếu người `i` và `j` là bạn. Mạng liền một khối, nhưng có một chỗ rất mỏng. Tìm chỗ đó bằng **vector riêng thứ hai** của ma trận Laplace $\mathbf{L} = \mathbf{D} - \mathbf{W}$, với $\mathbf{D}$ là ma trận đường chéo chứa số bạn của mỗi người.

Viết `cat_doi(W)` trả về hai list chỉ số, mỗi list tăng dần, list chứa người số 0 đứng trước. Người có con số dương vào một nhóm, còn lại vào nhóm kia.

```example
W = np.array([[0, 1, 0, 0], [1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0]])
cat_doi(W)
# → [[0, 1], [2, 3]]
```

```starter
import numpy as np


def cat_doi(W: np.ndarray) -> list[list[int]]:
    ...
```

```tests
def mang(n, canh):
    W = np.zeros((n, n))
    for a, b in canh: W[a, b] = W[b, a] = 1
    return W
def cat(n, canh): return cat_doi(mang(n, canh))
case(cat, 6, [(0, 1), (1, 2), (0, 2), (3, 4), (4, 5), (3, 5), (2, 3)], expected=[[0, 1, 2], [3, 4, 5]], label="hai tam giác nối bằng một sợi dây")
case(cat, 4, [(0, 1), (1, 2), (2, 3)], expected=[[0, 1], [2, 3]], label="bốn người đứng thành hàng")
case(cat, 8, [(a, b) for a in range(0, 8, 2) for b in range(0, a, 2)] + [(a, b) for a in range(1, 8, 2) for b in range(1, a, 2)] + [(0, 1)], expected=[[0, 2, 4, 6], [1, 3, 5, 7]], label="nhóm chẵn và nhóm lẻ", hidden=True)
```

```hint
`np.linalg.eigh` dành cho ma trận đối xứng, và trả về trị riêng từ nhỏ tới lớn. Vector riêng nằm ở các **cột**.
```

```hint
Dấu của vector riêng là tùy ý: nhân với −1 vẫn là vector riêng. Vì vậy phải tự xếp nhóm chứa người số 0 lên trước.
```

````solution
```python
import numpy as np


def cat_doi(W: np.ndarray) -> list[list[int]]:
    W = np.asarray(W, dtype=float)
    L = np.diag(W.sum(axis=1)) - W
    _, vec = np.linalg.eigh(L)
    duong = vec[:, 1] > 0              # cột 1: trị riêng nhỏ thứ hai
    cung_phe = duong == duong[0]
    return [np.flatnonzero(cung_phe).tolist(),
            np.flatnonzero(~cung_phe).tolist()]
```

Cột 0 của `vec` là vector có mọi phần tử bằng nhau, ứng với trị riêng 0: cả mạng là một khối nên không chia được gì. Cột 1 là cách chia "êm" nhất tiếp theo.
````
