---
title: Phân cụm k-means
level: vừa
track: ml-tu-dau
lesson: kmeans-va-pca
minutes: 18
---

Viết `k_means(X, tam, so_vong)` với `tam` là các tâm ban đầu `(k, d)`. Mỗi vòng: gán mỗi điểm về tâm gần nhất, rồi dời mỗi tâm về trung bình các điểm của nó. Cụm không có điểm nào thì giữ nguyên tâm. Trả về `(tam, nhan)` với `nhan` là cụm của từng điểm theo các tâm **cuối cùng**.

```example
X = np.array([[1.0], [2.0], [6.0], [8.0], [10.0]])
k_means(X, np.array([[1.0], [6.0]]), 5)
# → (np.array([[1.5], [8.0]]), np.array([0, 0, 1, 1, 1]))
```

```starter
import numpy as np


def k_means(X: np.ndarray, tam: np.ndarray, so_vong: int) -> tuple:
    ...
```

```tests
import numpy as np
_X = np.array([[1.0], [2.0], [6.0], [8.0], [10.0]])
case(k_means, _X, np.array([[1.0], [6.0]]), 5, expected=(np.array([[1.5], [8.0]]), np.array([0, 0, 1, 1, 1])))
case(k_means, _X, np.array([[0.0], [100.0]]), 3, expected=(np.array([[5.4], [100.0]]), np.array([0, 0, 0, 0, 0])), label="cụm rỗng giữ nguyên tâm")
_r = np.random.default_rng(0); _Z = np.vstack([_r.normal(c, 0.3, (50, 2)) for c in ((0, 0), (5, 0), (0, 5))])
case(k_means, _Z, np.array([[1.0, 1.0], [4.0, 1.0], [1.0, 4.0]]), 20, check=lambda k: bool((k[1] == np.repeat([0, 1, 2], 50)).all()), label="ba đám tách rời", hidden=True)
def _khong_sua(X, tam):
    goc = tam.copy(); k_means(X, tam, 3); return bool((goc == tam).all())
case(_khong_sua, _X, np.array([[1.0], [6.0]]), expected=True, label="tâm đưa vào không bị sửa", hidden=True)
```

```hint
`((X[:, None] - tam[None]) ** 2).sum(axis=2)` cho ma trận khoảng cách `(n, k)`.
```

````solution
```python
import numpy as np


def k_means(X: np.ndarray, tam: np.ndarray, so_vong: int) -> tuple:
    tam = tam.astype(float).copy()

    def gan() -> np.ndarray:
        d = ((X[:, None] - tam[None]) ** 2).sum(axis=2)      # (n, k)
        return d.argmin(axis=1)

    for _ in range(so_vong):
        nhan = gan()
        for c in range(len(tam)):
            if (nhan == c).any():
                tam[c] = X[nhan == c].mean(axis=0)
    return tam, gan()
```

Mỗi vòng có hai nửa: gán điểm về tâm gần nhất, rồi dời tâm về trung bình. Nửa nào cũng làm tổng bình phương khoảng cách giảm hoặc giữ nguyên, nên thuật toán luôn dừng. Nhưng nó có thể dừng ở một cách chia chưa phải tốt nhất.

Ba chỗ dễ sai: sửa thẳng vào mảng `tam` của người gọi, lấy trung bình của một cụm rỗng (ra `nan`), và trả về nhãn của vòng trước thay vì nhãn theo các tâm cuối cùng.
````
