---
title: Vẽ một triệu điểm
level: vừa
track: numpy
lesson: truc-quan-hoa-du-lieu
minutes: 25
---

Cảm biến ghi một triệu con số, còn màn hình chỉ rộng 1.000 điểm ảnh. Lấy cứ 1.000 số một số thì nhẹ, nhưng một đỉnh nhọn kéo dài 3 số sẽ rơi mất, mà đỉnh nhọn thường là thứ bạn đang tìm.

Cách các phần mềm vẽ hay dùng: chia dãy thành các nhóm liền nhau, mỗi nhóm giữ lại **số nhỏ nhất và số lớn nhất**.

Viết `thu_gon(x, nhom)` với `x` là mảng một chiều dài `n`, `nhom` là số nhóm:

- Mỗi nhóm có `n // nhom` phần tử. Phần dư ở cuối thì bỏ. Cho biết `n >= nhom`.
- Trả về mảng `nhom × 2`: cột 0 là số nhỏ nhất, cột 1 là số lớn nhất của từng nhóm.
- Không dùng vòng lặp Python.

```example
thu_gon(np.array([3, 1, 2, 9, 5, 4, 7]), 3).tolist()
# → [[1, 3], [2, 9], [4, 5]]
```

Mỗi nhóm 2 phần tử, số 7 ở cuối bị bỏ.

```starter
import numpy as np


def thu_gon(x: np.ndarray, nhom: int) -> np.ndarray:
    ...
```

```tests
import numpy as np
def dinh_nhon(nhom):
    x = np.zeros(1_000_000)
    x[654_321] = 50.0
    r = thu_gon(x, nhom)
    return r.shape, float(r.max()), int(r[:, 1].argmax())
case(thu_gon, np.array([3, 1, 2, 9, 5, 4, 7]), 3, expected=np.array([[1, 3], [2, 9], [4, 5]]))
case(thu_gon, np.array([5.0, -1.0, 2.0]), 1, expected=np.array([[-1.0, 5.0]]), label="một nhóm duy nhất")
case(thu_gon, np.array([4, 8, 6]), 3, expected=np.array([[4, 4], [8, 8], [6, 6]]), label="mỗi nhóm một phần tử")
case(dinh_nhon, 1000, expected=((1000, 2), 50.0, 654), label="một đỉnh nhọn giữa một triệu số 0")
case(thu_gon, np.arange(10), 4, expected=np.array([[0, 1], [2, 3], [4, 5], [6, 7]]), label="phần dư bị bỏ", hidden=True)
```

```hint
Cắt bỏ phần dư rồi `reshape` thành bảng `nhom` hàng. Mỗi hàng là một nhóm.
```

```hint
`min(axis=1)` và `max(axis=1)` cho hai cột, `np.stack([...], axis=1)` ghép chúng lại.
```

````solution
```python
import numpy as np


def thu_gon(x: np.ndarray, nhom: int) -> np.ndarray:
    co = len(x) // nhom
    bang = x[:co * nhom].reshape(nhom, co)
    return np.stack([bang.min(axis=1), bang.max(axis=1)], axis=1)
```

Muốn vẽ thì gọi `ax.fill_between(range(nhom), r[:, 0], r[:, 1])`. Ta được một dải có bề dày: chỗ nào yên thì mảnh, chỗ nào có đỉnh thì vọt lên. Phần mềm xem sóng âm vẽ đúng như vậy.

So với cách lấy cứ 1.000 số một số: đỉnh nhọn ở vị trí 654.321 chỉ được giữ lại nếu vị trí đó chia hết cho 1.000, tức một phần nghìn khả năng.
````
