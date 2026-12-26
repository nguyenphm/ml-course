---
title: Tỉa trọng số theo độ lớn
level: vừa
track: mle
lesson: nen-mo-hinh
minutes: 15
---

Viết `tia(W, s)` xóa phần `s` các trọng số có trị tuyệt đối **nhỏ nhất** của ma trận `W`.

- Số ô bị đặt thành 0 là `k = int(s * số ô của W)`, đúng bằng `k`, không hơn không kém, kể cả khi có nhiều ô bằng nhau.
- Khi bằng nhau, ô đứng trước theo thứ tự đọc (trái sang phải, trên xuống dưới) bị xóa trước.
- Trả về mảng mới, **không sửa** `W`. Các ô còn lại giữ nguyên giá trị.

```example
tia(np.array([[0.1, -2.0], [3.0, -0.2]]), 0.5).tolist()
# → [[0.0, -2.0], [3.0, 0.0]]
tia(np.array([[1.0, -1.0], [1.0, 1.0]]), 0.5).tolist()
# → [[0.0, 0.0], [1.0, 1.0]]
```

```starter
import numpy as np


def tia(W: np.ndarray, s: float) -> np.ndarray:
    ...
```

```tests
import numpy as np

_W = np.array([[0.1, -2.0], [3.0, -0.2]])
case(tia, _W, 0.5, expected=np.array([[0, -2.0], [3.0, 0]]))
case(tia, np.array([[1.0, -1.0], [1.0, 1.0]]), 0.5, expected=np.array([[0.0, 0.0], [1.0, 1.0]]), label="bốn ô bằng nhau, chỉ được xóa hai")
case(tia, _W, 0.0, expected=_W, label="s = 0 thì giữ nguyên")
case(tia, _W, 0.99, expected=np.array([[0, 0], [3.0, 0]]), label="làm tròn xuống: 3,96 ô thành 3 ô")
case(tia, _W, 1.0, expected=np.zeros((2, 2)), label="xóa hết", hidden=True)
_L = np.random.default_rng(0).normal(size=(50, 40))
_giu = _L.copy()
case(lambda: int((tia(_L, 0.9) == 0).sum()), expected=1800, label="xóa đúng 1.800 trên 2.000 ô")
case(lambda: bool(np.array_equal(_L, _giu)), expected=True, label="không sửa ma trận gốc", hidden=True)
case(lambda: round(float(np.abs(tia(_L, 0.9)[tia(_L, 0.9) != 0]).min() - np.sort(np.abs(_giu).ravel())[1800]), 9), expected=0.0, label="ô nhỏ nhất còn sống đúng là ô thứ 1.801", hidden=True)
```

```hint
`np.argsort(..., kind="stable")` trên trị tuyệt đối đã trải phẳng cho thứ tự từ nhỏ tới lớn, và giữ nguyên thứ tự đọc khi bằng nhau.
```

```hint
Sao chép `W` ra một mảng phẳng, gán 0 cho `k` vị trí đầu tiên trong thứ tự đó, rồi `reshape` lại.
```

````solution
```python
import numpy as np


def tia(W: np.ndarray, s: float) -> np.ndarray:
    phang = W.ravel().copy()
    k = int(s * phang.size)
    phang[np.argsort(np.abs(phang), kind="stable")[:k]] = 0
    return phang.reshape(W.shape)
```

Cách hay gặp là tính ngưỡng bằng `np.quantile` rồi so `np.abs(W) > nguong`. Cách đó gọn, nhưng khi có nhiều ô bằng nhau thì số ô bị xóa không còn đúng bằng `k`.
````
