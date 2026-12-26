---
title: "RankNet: phạt khi xếp ngược một cặp"
level: vừa
track: ml-tu-dau
lesson: he-goi-y
minutes: 15
---

Một khách đã chấm sao cho vài quán. Mô hình cho mỗi quán một điểm. RankNet xét mọi cặp mà khách thích quán $i$ hơn quán $j$, rồi phạt khi điểm của $i$ không cao hơn điểm của $j$:

$$
\ell_{ij} = \log\left( 1 + e^{-(s_i - s_j)} \right) \quad (y_i > y_j)
$$

Viết `loss_ranknet(diem, sao)` trả về **trung bình** của $\ell_{ij}$ trên mọi cặp hợp lệ. Không có cặp nào thì trả về `0.0`. Điểm có thể chênh nhau hàng trăm đơn vị, đừng để tràn số.

```example
round(loss_ranknet([1.0, 1.0], [5, 1]), 4)
# → 0.6931
```

```starter
import numpy as np


def loss_ranknet(diem: list[float], sao: list[int]) -> float:
    ...
```

```tests
case(loss_ranknet, [1.0, 1.0], [5, 1], expected=0.6931471805599453, tol=1e-9, label="hai điểm bằng nhau thì phạt log 2")
case(loss_ranknet, [2.0, 1.0, 0.0], [3, 2, 1], expected=0.25115046202647273, tol=1e-9, label="xếp đúng thứ tự")
case(loss_ranknet, [0.0, 1.0, 2.0], [3, 2, 1], expected=1.584483795359806, tol=1e-9, label="xếp ngược hoàn toàn")
case(loss_ranknet, [1.0, 2.0], [3, 3], expected=0.0, tol=1e-12, label="không có cặp nào để so")
case(loss_ranknet, [0.0, 900.0], [2, 1], expected=900.0, tol=1e-6, label="chênh lệch rất lớn không được tràn số", hidden=True)
```

```hint
`np.logaddexp(0, z)` tính $\log(1 + e^z)$ mà không bị tràn.
```

```hint
`diem[:, None] - diem[None, :]` cho bảng hiệu của mọi cặp, `sao[:, None] > sao[None, :]` cho biết cặp nào được tính.
```

````solution
```python
import numpy as np


def loss_ranknet(diem: list[float], sao: list[int]) -> float:
    s, y = np.asarray(diem, dtype=float), np.asarray(sao)
    hop_le = y[:, None] > y[None, :]            # (n, n)
    if not hop_le.any():
        return 0.0
    hieu = s[:, None] - s[None, :]              # (n, n)
    return float(np.logaddexp(0, -hieu)[hop_le].mean())
```

Cộng cùng một số vào mọi điểm thì loss không đổi: RankNet chỉ quan tâm thứ tự, không quan tâm điểm cao hay thấp. Vì vậy đừng đọc điểm của nó như một xác suất.
````
