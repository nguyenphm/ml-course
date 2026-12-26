---
title: Chuẩn hóa ma trận kề cho GCN
level: dễ
track: deep-learning
lesson: mang-do-thi
minutes: 15
---

Trước khi truyền tin, GCN cho mỗi nút tự nối với chính nó, rồi chia mỗi cạnh cho căn của tích hai bậc:

$$
\hat{\mathbf{A}} = \tilde{\mathbf{D}}^{-1/2} (\mathbf{A} + \mathbf{I})\, \tilde{\mathbf{D}}^{-1/2}
$$

- $\mathbf{A}$ $(n \times n)$: ma trận kề của đồ thị vô hướng. $\mathbf{I}$: ma trận đơn vị. $\tilde{\mathbf{D}}$: ma trận đường chéo, ô thứ $v$ là số hàng xóm của $v$ kể cả chính nó.

Viết `chuan_hoa(n, canh)` với `canh` là list các cặp `(u, v)`. Trả về $\hat{\mathbf{A}}$ $(n \times n)$. Danh sách cạnh có thể ghi một cạnh hai lần, cả `(0, 1)` lẫn `(1, 0)`, nhưng đó vẫn chỉ là **một** cạnh.

```example
# ba người đứng thành hàng 0-1-2
chuan_hoa(3, [(0, 1), (1, 2)]).round(3).tolist()
# → [[0.5, 0.408, 0.0], [0.408, 0.333, 0.408], [0.0, 0.408, 0.5]]
```

```starter
import numpy as np


def chuan_hoa(n: int, canh: list[tuple[int, int]]) -> np.ndarray:
    ...
```

```tests
import numpy as np

case(chuan_hoa, 3, [(0, 1), (1, 2)], expected=np.array([[0.5, 0.408248, 0.0], [0.408248, 0.333333, 0.408248], [0.0, 0.408248, 0.5]]), tol=1e-5, label="ba nút thành hàng")
case(chuan_hoa, 2, [], expected=np.array([[1.0, 0.0], [0.0, 1.0]]), tol=1e-9, label="không có cạnh nào")
case(chuan_hoa, 4, [(0, 1), (0, 2), (0, 3), (1, 0)], expected=np.array([[0.25, 0.353553, 0.353553, 0.353553], [0.353553, 0.5, 0.0, 0.0], [0.353553, 0.0, 0.5, 0.0], [0.353553, 0.0, 0.0, 0.5]]), tol=1e-5, label="một cạnh ghi hai lần")
case(chuan_hoa, 60, [(i, (i * 7 + 3) % 60) for i in range(60)], check=lambda S: "ma trận phải đối xứng" if not np.allclose(S, S.T) else ("trị riêng lớn nhất phải bằng 1" if abs(np.linalg.eigvalsh(S).max() - 1) > 1e-6 else True), label="đối xứng, trị riêng lớn nhất bằng 1", hidden=True)
```

```hint
Bắt đầu bằng `np.eye(n)` là đã có sẵn cạnh tự nối. Gán `= 1` thay vì `+= 1` thì cạnh ghi hai lần không bị đếm đôi.
```

```hint
Không cần tạo ma trận đường chéo. Với vector `d`, phép `A * d[:, None] * d` nhân cả hàng lẫn cột.
```

````solution
```python
import numpy as np


def chuan_hoa(n: int, canh: list[tuple[int, int]]) -> np.ndarray:
    A = np.eye(n)
    for u, v in canh:
        A[u, v] = A[v, u] = 1
    d = A.sum(axis=1) ** -0.5
    return A * d[:, None] * d
```

Test cuối kiểm tra một tính chất hay: trị riêng lớn nhất của $\hat{\mathbf{A}}$ luôn bằng 1. Nhờ vậy, nhân nó bao nhiêu lần thì vector cũng không phình ra. Nếu dùng thẳng $\mathbf{A} + \mathbf{I}$ thì mỗi lớp nhân vector lên cỡ số hàng xóm, sau vài lớp là tràn số.
````
