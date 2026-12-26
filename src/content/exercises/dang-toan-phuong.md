---
title: Một con số cho mỗi hàng
level: vừa
track: numpy
lesson: numpy-va-vectorization
minutes: 15
---

Cho $\mathbf{X}$: $(n \times d)$ và $\mathbf{A}$: $(d \times d)$. Với mỗi hàng $\mathbf{x}_i$, tính $q_i = \mathbf{x}_i^\top \mathbf{A}\, \mathbf{x}_i$.

Viết `toan_phuong(X, A)` trả về mảng $n$ số. Không dùng vòng lặp, và **không** dựng ma trận $n \times n$.

```example
toan_phuong(np.array([[1.0, 0.0], [1.0, 1.0]]), np.array([[2.0, 1.0], [1.0, 3.0]]))
# → np.array([2.0, 7.0])
```

```starter
import numpy as np


def toan_phuong(X: np.ndarray, A: np.ndarray) -> np.ndarray:
    ...
```

```tests
import numpy as np

case(toan_phuong, np.array([[1.0, 0.0], [1.0, 1.0]]), np.array([[2.0, 1.0], [1.0, 3.0]]), expected=np.array([2.0, 7.0]))
case(toan_phuong, np.array([[3.0, 4.0]]), np.eye(2), expected=np.array([25.0]), label="A là ma trận đơn vị: bình phương độ dài")
case(toan_phuong, np.array([[1.0, 2.0]]), np.array([[0.0, 1.0], [0.0, 0.0]]), expected=np.array([2.0]), label="A không đối xứng")
rng = np.random.default_rng(0)
X, A = rng.normal(size=(50, 4)), rng.normal(size=(4, 4))
case(toan_phuong, X, A, expected=np.array([x @ A @ x for x in X]), label="50 hàng")
case(toan_phuong, np.ones((200_000, 3)), np.ones((3, 3)), check=lambda q: q.shape == (200_000,) and np.allclose(q, 9), label="200.000 hàng, dựng n × n sẽ hết bộ nhớ", hidden=True)
```

```hint
`X @ A` có shape $(n \times d)$, hàng thứ $i$ là $\mathbf{x}_i^\top \mathbf{A}$. Còn phải nhân nó với chính $\mathbf{x}_i$.
```

```hint
Tích vô hướng của từng cặp hàng: nhân từng ô rồi cộng theo hàng. Hoặc viết thẳng bằng `np.einsum("nd,de,ne->n", X, A, X)`.
```

````solution
```python
import numpy as np


def toan_phuong(X: np.ndarray, A: np.ndarray) -> np.ndarray:
    return (X @ A * X).sum(axis=1)
```

Cách viết hay gặp `np.diag(X @ A @ X.T)` cũng ra đúng, nhưng nó tính cả $n^2$ con số rồi vứt đi gần hết. Với 200.000 hàng, bảng đó cần 320 GB.

Phép tính này có mặt khắp nơi: khoảng cách Mahalanobis, mật độ của phân phối chuẩn nhiều chiều, đòn bẩy trong hồi quy, phương sai của danh mục đầu tư.
````
