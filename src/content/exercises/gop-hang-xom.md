---
title: Gộp hàng xóm theo danh sách cạnh
level: vừa
track: deep-learning
lesson: mang-do-thi
minutes: 20
---

Đồ thị thật quá thưa để lưu thành ma trận, nên các thư viện chỉ giữ hai mảng: `di[k]` và `den[k]` nghĩa là cạnh thứ $k$ mang tin từ nút `di[k]` tới nút `den[k]`. Đây là phép tính nằm ở lõi của mọi thư viện GNN.

Viết `gop(H, di, den, kieu)`:

- `H` $(n \times d)$: vector của các nút. `di`, `den`: mảng số nguyên, dài bằng số cạnh $m$.
- `kieu`: `"sum"`, `"mean"` hoặc `"max"`.

Trả về ma trận $(n \times d)$, hàng $v$ là tổng, trung bình hoặc giá trị lớn nhất (theo từng cột) của các vector gửi tới $v$. Nút không nhận tin nào thì hàng đó bằng 0. Không dùng vòng lặp Python đi qua từng cạnh.

```example
H = np.array([[1.0, 0.0], [2.0, -1.0], [4.0, 5.0], [0.0, 3.0]])
gop(H, np.array([0, 1, 3, 2]), np.array([2, 2, 2, 0]), "sum").tolist()
# → [[4.0, 5.0], [0.0, 0.0], [3.0, 2.0], [0.0, 0.0]]
```

```starter
import numpy as np


def gop(H: np.ndarray, di: np.ndarray, den: np.ndarray,
        kieu: str) -> np.ndarray:
    ...
```

```tests
import numpy as np

H = np.array([[1.0, 0.0], [2.0, -1.0], [4.0, 5.0], [0.0, 3.0]])
di, den = np.array([0, 1, 3, 2]), np.array([2, 2, 2, 0])
H2 = np.array([[4.0, 2.0, 0.0], [-3.0, -2.0, -5.0], [-5.0, -5.0, -4.0], [3.0, 2.0, 5.0], [0.0, 1.0, 5.0], [3.0, 1.0, 0.0]])
di2 = np.array([3, 5, 1, 4, 4, 0, 2, 5, 3, 0, 4, 4, 5, 1, 0])
den2 = np.array([4, 0, 2, 0, 1, 2, 2, 2, 0, 0, 0, 0, 3, 2, 3])
case(gop, H, di, den, "sum", expected=np.array([[4.0, 5.0], [0.0, 0.0], [3.0, 2.0], [0.0, 0.0]]), tol=1e-9, label="tổng, ba cạnh cùng tới nút 2")
case(gop, H, di, den, "mean", expected=np.array([[4.0, 5.0], [0.0, 0.0], [1.0, 0.666667], [0.0, 0.0]]), tol=1e-5, label="trung bình")
case(gop, H, di, den, "max", expected=np.array([[4.0, 5.0], [0.0, 0.0], [2.0, 3.0], [0.0, 0.0]]), tol=1e-9, label="lớn nhất, nút không ai gửi tin thì bằng 0")
case(gop, -H, di, den, "max", expected=np.array([[-4.0, -5.0], [0.0, 0.0], [0.0, 1.0], [0.0, 0.0]]), tol=1e-9, label="lớn nhất của các số âm")
case(gop, H2, di2, den2, "mean", expected=np.array([[1.666667, 1.333333, 3.333333], [0.0, 1.0, 5.0], [-0.8, -1.2, -2.8], [3.5, 1.5, 0.0], [3.0, 2.0, 5.0], [0.0, 0.0, 0.0]]), tol=1e-5, label="15 cạnh, trung bình", hidden=True)
case(gop, H2, di2, den2, "max", expected=np.array([[4.0, 2.0, 5.0], [0.0, 1.0, 5.0], [4.0, 2.0, 0.0], [4.0, 2.0, 0.0], [3.0, 2.0, 5.0], [0.0, 0.0, 0.0]]), tol=1e-9, label="15 cạnh, lớn nhất", hidden=True)
```

```hint
`T[den] += H[di]` **sai**: khi `den` có số lặp lại, NumPy chỉ giữ lần cộng cuối. Hãy dùng `np.add.at(T, den, H[di])`.
```

```hint
Với `"max"`, bắt đầu từ $-\infty$ chứ không phải từ 0, nếu không thì các số âm bị nuốt mất. Cuối cùng mới đổi những ô còn $-\infty$ thành 0.
```

````solution
```python
import numpy as np


def gop(H: np.ndarray, di: np.ndarray, den: np.ndarray,
        kieu: str) -> np.ndarray:
    tin = H[di]  # (m, d), vector đi trên từng cạnh
    if kieu == "max":
        T = np.full(H.shape, -np.inf)
        np.maximum.at(T, den, tin)
        return np.where(np.isinf(T), 0.0, T)
    T = np.zeros(H.shape)
    np.add.at(T, den, tin)
    if kieu == "mean":
        T /= np.bincount(den, minlength=len(H)).clip(1)[:, None]
    return T
```

Chọn kiểu gộp nào? **Tổng** giữ được số lượng: 3 hàng xóm giống nhau khác 1 hàng xóm. **Trung bình** thì không phân biệt nổi hai trường hợp đó, nhưng ổn định hơn khi số hàng xóm chênh nhau hàng nghìn lần. **Lớn nhất** trả lời câu hỏi "có ai như vậy không". Trong PyTorch, phép này là `index_add_` và `scatter_reduce`.
````
