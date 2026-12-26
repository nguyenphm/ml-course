---
title: Chia tập mà giữ tỉ lệ nhãn
level: vừa
track: ml-tu-dau
lesson: overfitting-va-danh-gia-mo-hinh
minutes: 20
---

Có 1.000 giao dịch, chỉ 10 cái gian lận. Chia ngẫu nhiên 20% làm tập test thì có khi tập test không có vụ gian lận nào. Chia **phân tầng** sửa chuyện đó: chia riêng trong từng loại nhãn.

Viết `chia_phan_tang(y, ti_le, rng)` trả về hai mảng chỉ số `(train, test)` đã sắp xếp tăng dần. Trong mỗi loại nhãn có `m` mẫu, tập test lấy `round(m * ti_le)` mẫu ngẫu nhiên, nhưng loại nào có từ 2 mẫu trở lên thì phải có ít nhất 1 mẫu ở mỗi bên.

```example
y = np.array([0] * 90 + [1] * 10)
train, test = chia_phan_tang(y, 0.2, np.random.default_rng(0))
(len(train), len(test), int(y[test].sum()))
# → (80, 20, 2)
```

```starter
import numpy as np


def chia_phan_tang(y, ti_le: float, rng) -> tuple[np.ndarray, np.ndarray]:
    ...
```

```tests
import numpy as np


def dung(y, so_test):
    """Hai phần không chồng nhau, đủ mọi mẫu, và đúng số mẫu test mỗi loại."""
    y = np.array(y)

    def xem(kq):
        train, test = map(np.asarray, kq)
        du = sorted([*train, *test]) == list(range(len(y)))
        thu_tu = list(train) == sorted(train) and list(test) == sorted(test)
        return du and thu_tu and [int((y[test] == c).sum()) for c in np.unique(y)] == so_test
    return xem


case(chia_phan_tang, [0] * 90 + [1] * 10, 0.2, np.random.default_rng(0), check=dung([0] * 90 + [1] * 10, [18, 2]))
case(chia_phan_tang, ["a", "b"] * 10, 0.3, np.random.default_rng(1), check=dung(["a", "b"] * 10, [3, 3]), label="nhãn là chữ, nằm xen kẽ")
case(chia_phan_tang, [0] * 97 + [1] * 3, 0.1, np.random.default_rng(2), check=dung([0] * 97 + [1] * 3, [10, 1]), label="loại hiếm vẫn phải có mặt")
case(chia_phan_tang, [0] * 10 + [1], 0.2, np.random.default_rng(3), check=dung([0] * 10 + [1], [2, 0]), label="loại chỉ có một mẫu thì để ở train")
case(chia_phan_tang, [0] * 4 + [1] * 2, 0.9, np.random.default_rng(4), check=dung([0] * 4 + [1] * 2, [3, 1]), label="tỉ lệ lớn, train vẫn phải còn mẫu", hidden=True)
case(chia_phan_tang, list(range(5)) * 2000, 0.25, np.random.default_rng(5), check=lambda kq: len(set(np.diff(kq[1]))) > 5, label="phải chọn ngẫu nhiên, không lấy theo thứ tự", hidden=True)
```

```hint
Với mỗi nhãn trong `np.unique(y)`: lấy các vị trí có nhãn đó bằng `np.flatnonzero`, xáo bằng `rng.permutation`, rồi cắt phần đầu làm test.
```

```hint
Kẹp số mẫu test vào khoảng từ 1 tới `m - 1` khi `m >= 2`. Khi `m == 1` thì số mẫu test là 0.
```

````solution
```python
import numpy as np


def chia_phan_tang(y, ti_le: float, rng) -> tuple[np.ndarray, np.ndarray]:
    y = np.asarray(y)
    test = []
    for c in np.unique(y):
        vi_tri = rng.permutation(np.flatnonzero(y == c))
        m = len(vi_tri)
        k = min(max(round(m * ti_le), 1), m - 1)   # m = 1 thì ra 0
        test.append(vi_tri[:k])
    test = np.sort(np.concatenate(test))
    train = np.setdiff1d(np.arange(len(y)), test)
    return train, test
```

Trong scikit-learn là `train_test_split(..., stratify=y)`. Hàm đó báo lỗi khi có loại chỉ có một mẫu, vì không thể có mặt ở cả hai bên.

Phân tầng chỉ lo tỉ lệ nhãn. Nó không cứu bạn khỏi rò rỉ: cùng một khách có nhiều dòng thì vẫn phải chia **theo khách**, và dữ liệu có thời gian thì vẫn phải chia **theo thời gian**.
````
