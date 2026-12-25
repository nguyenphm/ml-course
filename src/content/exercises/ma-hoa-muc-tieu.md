---
title: Target encoding không rò rỉ
level: khó
track: ml-tu-dau
lesson: dac-trung-va-du-lieu-bang
minutes: 20
---

Cột "phường" có hàng trăm giá trị, one-hot thì quá nhiều cột. Ta thay mỗi phường bằng trung bình nhãn của nó. Nhưng nếu tính cả nhãn của chính dòng đó thì mô hình được nhìn trộm đáp án.

Viết `ma_hoa(nhom, y, fold, m)`. Với mỗi dòng `i`, chỉ dùng các dòng thuộc **fold khác** để tính

$$
\frac{\text{sum}(g) + m\,\bar{y}}{\text{count}(g) + m}
$$

trong đó $g$ là nhóm của dòng `i`, $\bar{y}$ là trung bình nhãn của các dòng ở fold khác.

```starter
import numpy as np


def ma_hoa(nhom: np.ndarray, y: np.ndarray,
           fold: np.ndarray, m: float) -> np.ndarray:
    ...
```

```tests
import numpy as np
_n = np.array(["a", "a", "b", "a", "b", "c"]); _y = np.array([1.0, 0.0, 1.0, 1.0, 0.0, 1.0]); _f = np.array([0, 1, 0, 1, 1, 0])
case(ma_hoa, _n, _y, _f, 0.0001, check=lambda r: bool(np.allclose(r[:5], [0.5, 1.0, 0.0, 1.0, 1.0], atol=1e-3)) or f"nhận được {np.round(r, 3)}", label="m rất nhỏ: gần đúng trung bình của nhóm ở fold khác")
case(ma_hoa, _n, _y, _f, 2.0, expected=np.array([5 / 12, 1.0, 2 / 9, 1.0, 1.0, 1 / 3]), tol=1e-5)
case(ma_hoa, np.array(["a", "b"]), np.array([1.0, 0.0]), np.array([0, 1]), 1.0, expected=np.array([0.0, 1.0]), label="nhóm chưa gặp ở fold khác thì dùng trung bình chung", hidden=True)
```

```hint
Lặp qua từng fold: các dòng ngoài fold để tính, các dòng trong fold để điền.
```

````solution
```python
import numpy as np


def ma_hoa(nhom: np.ndarray, y: np.ndarray,
           fold: np.ndarray, m: float) -> np.ndarray:
    ket_qua = np.empty(len(y))
    for f in np.unique(fold):
        ngoai = fold != f
        chung = y[ngoai].mean()
        for i in np.flatnonzero(~ngoai):
            cung = ngoai & (nhom == nhom[i])
            ket_qua[i] = (y[cung].sum() + m * chung) / (cung.sum() + m)
    return ket_qua
```

Đây là một kiểu rò rỉ kinh điển: điểm validation rất đẹp, ra dữ liệu mới thì rơi hẳn, chỉ vì trung bình của nhóm đã có sẵn nhãn của chính dòng cần đoán.
````
