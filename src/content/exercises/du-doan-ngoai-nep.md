---
title: Dự đoán cho người chưa được học
level: vừa
track: ml-tu-dau
lesson: cay-quyet-dinh-va-ensemble
minutes: 25
---

Muốn chồng mô hình (stacking), mô hình tầng hai phải học từ dự đoán của tầng một. Nhưng dự đoán đó phải được làm bởi mô hình **chưa thấy** chính mẫu ấy, nếu không tầng hai sẽ học tin vào kẻ học vẹt.

Viết `ngoai_nep(X, y, phan, hoc, doan)`:

- `phan[i]` là số thứ tự phần (fold) của mẫu `i`.
- `hoc(X, y)` trả về một mô hình, `doan(mo_hinh, X)` trả về mảng dự đoán.
- Với mỗi phần, học trên **các phần còn lại** rồi đoán cho phần đó. Trả về mảng dự đoán đúng thứ tự mẫu ban đầu.

```example
trung_binh = lambda X, y: y.mean()
lap_lai = lambda m, X: np.full(len(X), m)
ngoai_nep(np.zeros((4, 1)), np.array([1.0, 2.0, 3.0, 10.0]), np.array([0, 1, 0, 1]), trung_binh, lap_lai)
# → np.array([6.0, 2.0, 6.0, 2.0])
```

Mẫu 0 và 2 thuộc phần 0, nên được đoán bằng trung bình của mẫu 1 và 3.

```starter
import numpy as np


def ngoai_nep(X, y, phan, hoc, doan) -> np.ndarray:
    ...
```

```tests
import numpy as np


def tb(X, y):
    return y.mean()


def lap(m, X):
    return np.full(len(X), m)


def thuoc_long(X, y):
    return {tuple(x): t for x, t in zip(X, y)}


def tra(m, X):
    return np.array([m.get(tuple(x), -1.0) for x in X])


case(ngoai_nep, np.zeros((4, 1)), np.array([1.0, 2.0, 3.0, 10.0]), np.array([0, 1, 0, 1]), tb, lap, expected=np.array([6.0, 2.0, 6.0, 2.0]))
X = np.arange(30.0).reshape(-1, 1)
case(ngoai_nep, X, np.arange(30.0), np.arange(30) % 5, thuoc_long, tra, expected=np.full(30, -1.0), label="kẻ học vẹt không được gặp lại bài cũ")
case(ngoai_nep, X, np.arange(30.0), np.array([7] * 10 + [3] * 20), tb, lap, expected=np.array([19.5] * 10 + [4.5] * 20), label="số thứ tự phần không bắt đầu từ 0, phần to phần nhỏ")
so_lan = []
case(ngoai_nep, X, np.arange(30.0), np.arange(30) % 3, lambda X, y: so_lan.append(len(y)) or 0.0, lap, check=lambda r: so_lan == [20, 20, 20], label="học đúng ba lần, mỗi lần 20 mẫu", hidden=True)
```

```hint
Tạo trước mảng kết quả dài bằng số mẫu. Với mỗi giá trị `f` trong `np.unique(phan)`, mặt nạ `phan == f` là phần cần đoán, `phan != f` là phần để học.
```

````solution
```python
import numpy as np


def ngoai_nep(X, y, phan, hoc, doan) -> np.ndarray:
    kq = np.empty(len(y))
    for f in np.unique(phan):
        thi = phan == f
        mo_hinh = hoc(X[~thi], y[~thi])
        kq[thi] = doan(mo_hinh, X[thi])
    return kq
```

Có `kq` của ba, bốn mô hình thì ghép thành ma trận mới, cho một mô hình đơn giản như ridge học trên đó. Lúc chạy thật thì mỗi mô hình tầng một được học lại trên *toàn bộ* dữ liệu.

scikit-learn có sẵn `cross_val_predict`. Hàm này còn hữu ích ngoài stacking: tìm nhãn gán sai (mẫu mà mô hình chưa học nó lại tự tin chọn nhãn khác), hoặc vẽ phần dư mà không sợ học vẹt.
````
