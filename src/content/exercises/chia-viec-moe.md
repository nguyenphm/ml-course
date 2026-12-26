---
title: Chia việc cho chuyên gia
level: vừa
track: deep-learning
lesson: llm-hien-dai
minutes: 25
---

Trong Mixture of Experts, bộ chia việc chấm điểm mọi chuyên gia cho từng token, rồi chỉ giữ `k` người điểm cao nhất. Viết `chia_viec(diem, k)`:

- `diem` là mảng `(T, E)`: `T` token, `E` chuyên gia.
- Trả về `(trong_so, tai)`.
- `trong_so` là mảng `(T, E)`: softmax tính **chỉ trên `k` chuyên gia được chọn**, các ô còn lại bằng 0. Mỗi hàng có tổng bằng 1.
- `tai` là mảng số nguyên `(E,)`: mỗi chuyên gia nhận bao nhiêu token.

Điểm có thể rất lớn, đừng để `exp` tràn số. Trong các test không có hai điểm bằng nhau ở ranh giới chọn hay loại.

```example
chia_viec(np.array([[2.0, 0.0, 2.0, 1.0]]), 2)[0].tolist()
# → [[0.5, 0.0, 0.5, 0.0]]
```

```starter
import numpy as np


def chia_viec(diem: np.ndarray, k: int) -> tuple[np.ndarray, np.ndarray]:
    ...
```

```tests
import numpy as np

A = np.array([[2.0, 0.0, 2.0, 1.0], [0.0, 3.0, 1.0, 2.0]])
rng = np.random.default_rng(0)
B = rng.normal(size=(200, 8))
case(lambda: chia_viec(A, 2)[0], expected=np.array([[0.5, 0, 0.5, 0], [0, 0.7310585786, 0, 0.2689414214]]), tol=1e-8, label="hai token, bốn chuyên gia")
case(lambda: chia_viec(A, 2)[1], expected=np.array([1, 1, 1, 1]), label="tải của từng chuyên gia")
case(lambda: chia_viec(A[1:], 1)[0], expected=np.array([[0, 1.0, 0, 0]]), tol=1e-12, label="chỉ chọn một chuyên gia")
case(lambda: chia_viec(A + 5000, 2)[0], expected=np.array([[0.5, 0, 0.5, 0], [0, 0.7310585786, 0, 0.2689414214]]), tol=1e-8, label="điểm rất lớn không tràn số")
case(lambda: chia_viec(B, 3)[0].sum(1), expected=np.ones(200), tol=1e-9, label="mỗi hàng cộng lại bằng 1")
case(lambda: int(chia_viec(B, 3)[1].sum()), expected=600, label="tổng tải bằng T nhân k")
case(lambda: ((chia_viec(B, 3)[0] > 0).sum(1) == 3).all(), expected=True, label="mỗi token đúng ba chuyên gia", hidden=True)
```

```hint
`np.argsort(-diem, axis=1)[:, :k]` cho vị trí của `k` điểm cao nhất ở mỗi hàng. `np.take_along_axis` lấy điểm ở các vị trí đó, `np.put_along_axis` đặt kết quả trở lại.
```

````solution
```python
import numpy as np


def chia_viec(diem: np.ndarray, k: int) -> tuple[np.ndarray, np.ndarray]:
    chon = np.argsort(-diem, axis=1)[:, :k]
    g = np.take_along_axis(diem, chon, axis=1)
    a = np.exp(g - g.max(axis=1, keepdims=True))
    a /= a.sum(axis=1, keepdims=True)
    trong_so = np.zeros(diem.shape)
    np.put_along_axis(trong_so, chon, a, axis=1)
    tai = np.bincount(chon.ravel(), minlength=diem.shape[1])
    return trong_so, tai
```

Biến `tai` là thứ phải theo dõi khi huấn luyện MoE thật. Nếu vài chuyên gia nhận gần hết token thì phần tham số còn lại coi như mua về để không.
````
