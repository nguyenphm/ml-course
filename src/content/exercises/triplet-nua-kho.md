---
title: Người lạ hơi khó
level: khó
track: deep-learning
lesson: hoc-bieu-dien
minutes: 30
---

Cho một lô vector đã chuẩn hóa `Z` $(n \times d)$ và nhãn `nhan` $(n)$. Khoảng cách bình phương giữa hai vector là $D_{ij} = 2 - 2\, \mathbf{z}_i^\top \mathbf{z}_j$. Viết `loss_nua_kho(Z, nhan, m)` theo cách chọn người lạ "hơi khó" mà FaceNet dùng.

Xét **mọi** cặp có thứ tự (gốc $a$, bạn $p$) cùng nhãn, $a \ne p$. Với mỗi cặp:

1. Trong những người lạ đứng **xa hơn bạn** ($D_{an} > D_{ap}$), chọn người **gần nhất**.
2. Nếu không có ai như vậy, chọn người lạ **xa nhất** trong cả lô.
3. Loss của cặp là $\max(0,\; D_{ap} - D_{an} + m)$.

Trả về trung bình loss của mọi cặp. Không có cặp nào thì trả về `0.0`. Đảm bảo có ít nhất hai nhãn khác nhau.

```example
goc = np.radians([0, 60, 30])
round(loss_nua_kho(np.c_[np.cos(goc), np.sin(goc)], np.array([0, 0, 1]), 0.2), 4)
# → 0.9321
```

```starter
import numpy as np


def loss_nua_kho(Z: np.ndarray, nhan: np.ndarray, m: float) -> float:
    ...
```

```tests
import numpy as np

def tren_vong(*do):
    g = np.radians(do)
    return np.c_[np.cos(g), np.sin(g)]

case(loss_nua_kho, tren_vong(0, 60, 30), np.array([0, 0, 1]), 0.2, expected=0.9320508, tol=1e-6)
case(loss_nua_kho, tren_vong(0, 30, 45, 80), np.array([0, 0, 1, 1]), 0.4, expected=0.0763358, tol=1e-6, label="có người lạ đứng gần hơn bạn")
case(loss_nua_kho, tren_vong(0, 10, 90, 100), np.array([0, 0, 1, 1]), 0.2, expected=0.0, tol=1e-9, label="đã tách xa thì loss bằng 0")
case(loss_nua_kho, tren_vong(0, 90), np.array([0, 1]), 0.2, expected=0.0, tol=1e-9, label="không có cặp bạn nào")
def _lo():
    r = np.random.default_rng(0)
    Z = r.normal(size=(40, 8))
    return Z / np.linalg.norm(Z, axis=1, keepdims=True)
case(loss_nua_kho, _lo(), np.arange(40) % 8, 0.2, expected=0.1329056, tol=1e-6, label="lô 40 vector, 8 nhãn", hidden=True)
```

```hint
Làm bằng hai vòng lặp trước cho đúng: với mỗi `a`, lấy `D[a][nhan != nhan[a]]` là khoảng cách tới mọi người lạ. Đúng rồi hãy nghĩ tới cách bỏ vòng lặp.
```

````solution
```python
import numpy as np


def loss_nua_kho(Z: np.ndarray, nhan: np.ndarray, m: float) -> float:
    D = 2 - 2 * Z @ Z.T
    mat = []
    for a in range(len(Z)):
        la = D[a][nhan != nhan[a]]  # khoảng cách tới mọi người lạ
        for p in range(len(Z)):
            if p == a or nhan[p] != nhan[a]:
                continue
            xa_hon = la[la > D[a, p]]
            n = xa_hon.min() if len(xa_hon) else la.max()
            mat.append(max(0.0, D[a, p] - n + m))
    return float(np.mean(mat)) if mat else 0.0
```

Vì sao không lấy luôn người lạ **gần nhất**? Lúc mới học, ca khó nhất trong lô thường là nhãn sai hoặc ảnh hỏng, và dồn lực vào đó dễ làm mạng sụp về một điểm. Người lạ "hơi khó" vẫn cho loss dương mà ổn định hơn nhiều.
````
