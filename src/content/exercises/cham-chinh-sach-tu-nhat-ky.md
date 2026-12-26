---
title: Chấm cách chọn mới bằng nhật ký cũ
level: vừa
track: mle
lesson: ab-test-va-nhan-qua
minutes: 20
---

Nhật ký của trang chủ ghi mỗi lượt: đã đưa ra mẫu xe nào, xác suất lúc chọn là bao nhiêu, khách có bấm không. Bạn muốn biết cách chọn mới sẽ được bao nhiêu mà chưa cần cho chạy. Viết `cham(xe, p_cu, bam, p_moi)`:

- `xe`: mảng `(n,)` số nguyên, mẫu xe đã đưa. `p_cu`: mảng `(n,)`, xác suất cách cũ chọn đúng mẫu đó. `bam`: mảng `(n,)` gồm 0 và 1.
- `p_moi`: mảng `(n, k)`, xác suất cách mới chọn từng mẫu trong `k` mẫu ở lượt đó.
- Trả về `(gia_tri, so_dong)`: ước lượng $\frac{1}{n} \sum_i w_i r_i$ với $w_i = \pi(a_i)/\pi_0(a_i)$, và số dòng "nặng như" $(\sum w_i)^2 / \sum w_i^2$.
- Mọi trọng số bằng 0 thì trả về `(0.0, 0.0)`.
- Có `p_cu` nào không lớn hơn 0 thì gọi `raise ValueError`: nhật ký ghi sai.

```example
cham(np.array([0, 1, 0, 1]), np.array([0.5, 0.5, 0.5, 0.5]), np.array([1, 0, 1, 1]), np.array([[1.0, 0], [1, 0], [1, 0], [1, 0]]))
# → (1.0, 2.0)
```

```starter
import numpy as np


def cham(xe: np.ndarray, p_cu: np.ndarray, bam: np.ndarray,
         p_moi: np.ndarray) -> tuple[float, float]:
    ...
```

```tests
import numpy as np

case(cham, np.array([0, 1, 0, 1]), np.array([0.5, 0.5, 0.5, 0.5]), np.array([1, 0, 1, 1]), np.array([[1.0, 0], [1, 0], [1, 0], [1, 0]]), expected=(1.0, 2.0), tol=1e-9)
case(cham, np.array([0, 0, 0, 1]), np.array([0.8, 0.8, 0.8, 0.2]), np.array([0, 1, 0, 1]), np.array([[0.8, 0.2]] * 4), expected=(0.5, 4.0), tol=1e-9, label="cách mới y hệt cách cũ: đúng bằng tỉ lệ bấm")
case(cham, np.array([0, 0, 0, 1]), np.array([0.8, 0.8, 0.8, 0.2]), np.array([0, 1, 0, 1]), np.array([[0.0, 1.0]] * 4), expected=(1.25, 1.0), tol=1e-9, label="chỉ một dòng dùng được, con số vượt cả 1")
case(cham, np.array([0, 0]), np.array([1.0, 1.0]), np.array([1, 1]), np.array([[0.0, 1.0]] * 2), expected=(0.0, 0.0), tol=1e-9, label="cách cũ chưa từng thử")
case(cham, np.array([0, 1]), np.array([1.0, 0.0]), np.array([1, 1]), np.array([[0.5, 0.5]] * 2), raises=ValueError, label="nhật ký ghi sai xác suất")
_r = np.random.default_rng(1)
_n = 40000
_tre = (_r.random(_n) < 0.5).astype(int)
_that = np.array([[0.06, 0.04, 0.05], [0.03, 0.05, 0.14]])[_tre]
_xe = _r.choice(3, _n, p=[0.8, 0.1, 0.1])
_bam = (_r.random(_n) < _that[np.arange(_n), _xe]).astype(int)
_moi = np.eye(3)[np.where(_tre == 1, 2, 0)]
case(cham, _xe, np.array([0.8, 0.1, 0.1])[_xe], _bam, _moi, check=lambda v: abs(v[0] - 0.10) < 0.012 and 6000 < v[1] < 8500, label="40.000 lượt, sự thật là 10%", hidden=True)
```

```hint
`p_moi[np.arange(len(xe)), xe]` lấy xác suất mà cách mới dành cho đúng mẫu xe đã đưa ra ở từng lượt.
```

````solution
```python
import numpy as np


def cham(xe: np.ndarray, p_cu: np.ndarray, bam: np.ndarray,
         p_moi: np.ndarray) -> tuple[float, float]:
    if (p_cu <= 0).any():
        raise ValueError("xác suất trong nhật ký phải lớn hơn 0")
    w = p_moi[np.arange(len(xe)), xe] / p_cu
    if w.sum() == 0:
        return 0.0, 0.0
    return float((w * bam).mean()), float(w.sum() ** 2 / (w**2).sum())
```

Hãy luôn đọc cả hai con số. Ở ca thứ ba, ước lượng là 1,25, một tỉ lệ bấm không thể có, và "nặng như 1 dòng" giải thích vì sao. Ít dòng dùng được thì phải cho cách mới chạy thử trên một phần khách thay vì tin vào con số này.
````
