---
title: DBSCAN
level: khó
track: ml-tu-dau
lesson: phan-cum-gmm-dbscan
minutes: 30
---

Viết `dbscan(X, eps, min_samples)` trả về mảng nhãn `(n,)`:

- Điểm **lõi** có ít nhất `min_samples` điểm trong bán kính `eps`, **tính cả chính nó**.
- Hai điểm lõi cách nhau không quá `eps` thì cùng nhóm, nối dài mãi.
- Điểm không phải lõi nhưng cách một điểm lõi không quá `eps` thì theo nhóm của điểm lõi đó.
- Điểm còn lại là nhiễu, nhãn `-1`.

Đánh số nhóm từ `0`, theo thứ tự điểm lõi đầu tiên của nhóm trong `X`.

```example
dbscan(np.array([[1.0], [2.0], [3.0], [7.0], [8.0], [20.0]]), 1.0, 2)
# → [0, 0, 0, 1, 1, -1]
```

```starter
import numpy as np


def dbscan(X: np.ndarray, eps: float, min_samples: int) -> np.ndarray:
    ...
```

```tests
import numpy as np
D = np.array([[1.0], [2.0], [3.0], [7.0], [8.0], [20.0]])
case(dbscan, D, 1.0, 2, expected=np.array([0, 0, 0, 1, 1, -1]))
case(dbscan, D, 1.0, 3, expected=np.array([0, 0, 0, -1, -1, -1]), label="cần 3 điểm mới là đông: 1 và 3 chỉ là điểm rìa")
case(dbscan, D, 4.0, 2, expected=np.array([0, 0, 0, 0, 0, -1]), label="bán kính lớn làm hai nhóm dính nhau")
case(dbscan, D, 0.5, 2, expected=np.full(6, -1), label="bán kính quá nhỏ, tất cả là nhiễu")
goc = np.linspace(0, 2 * np.pi, 40, endpoint=False)
vong = np.vstack([np.column_stack([np.cos(goc), np.sin(goc)]), 3 * np.column_stack([np.cos(goc), np.sin(goc)])])
case(dbscan, vong, 0.5, 3, expected=np.repeat([0, 1], 40), label="hai vòng tròn lồng nhau", hidden=True)
```

```hint
Tính ma trận khoảng cách `(n, n)` một lần, rồi `hang_xom[i] = np.flatnonzero(kc[i] <= eps)`.
```

```hint
Duyệt loang bằng một ngăn xếp: lấy một điểm ra, nếu là lõi thì gán nhãn cho mọi hàng xóm chưa có nhãn và đẩy chúng vào. Điểm rìa được gán nhãn nhưng không loang tiếp.
```

````solution
```python
import numpy as np


def dbscan(X: np.ndarray, eps: float, min_samples: int) -> np.ndarray:
    kc = np.linalg.norm(X[:, None] - X[None], axis=2)
    hang_xom = [np.flatnonzero(hang <= eps) for hang in kc]
    la_loi = [len(h) >= min_samples for h in hang_xom]
    nhan, so_nhom = np.full(len(X), -1), 0
    for i in range(len(X)):
        if not la_loi[i] or nhan[i] != -1:
            continue
        nhan[i], cho_xet = so_nhom, [i]
        while cho_xet:
            j = cho_xet.pop()
            if not la_loi[j]:
                continue
            for k in hang_xom[j]:
                if nhan[k] == -1:
                    nhan[k] = so_nhom
                    cho_xet.append(k)
        so_nhom += 1
    return nhan
```

Đây là bài toán tìm thành phần liên thông của đồ thị, giống [đếm hòn đảo](/practice/dem-hon-dao), chỉ khác là "kề nhau" được định nghĩa bằng khoảng cách.
````
