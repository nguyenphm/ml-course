---
title: Dấu vân tay của ảnh
level: vừa
track: deep-learning
lesson: du-an-anh
minutes: 25
---

Hai tệp ảnh khác tên, khác dung lượng, nhưng thật ra là một tấm được lưu lại. So từng điểm ảnh thì không bắt được vì nén lại là số đã đổi. Mẹo **dHash** chỉ hỏi "ô này có sáng hơn ô bên trái nó không?", nên chỉnh sáng hay nén lại vẫn ra cùng câu trả lời.

Các ảnh đã được thu nhỏ thành lưới xám, xếp trong `luoi` shape `(n, cao, rong)`. Viết `cap_trung(luoi, toi_da)`:

1. Mỗi ảnh có dấu vân tay gồm `cao * (rong - 1)` câu trả lời đúng hoặc sai: ô bên phải **sáng hơn hẳn** ô bên trái hay không.
2. Khoảng cách giữa hai ảnh là số câu trả lời khác nhau.
3. Trả về danh sách các cặp `(i, j)` với `i < j` có khoảng cách **không quá** `toi_da`, theo thứ tự tăng dần.

```example
cap_trung(np.array([[[1, 5, 3]], [[10, 50, 30]], [[9, 2, 7]]]), 0)
# → [(0, 1)]
```

Ảnh thứ hai sáng gấp mười lần ảnh thứ nhất mà vẫn cùng dấu vân tay "có, không".

```starter
import numpy as np


def cap_trung(luoi: np.ndarray, toi_da: int) -> list[tuple[int, int]]:
    ...
```

```tests
import numpy as np
goc = np.random.default_rng(0).integers(0, 256, (6, 8, 9))
bo = np.concatenate([goc, goc[[2]] // 2 * 2 + 7, 255 - goc[[4]]])
case(cap_trung, np.array([[[1, 5, 3]], [[10, 50, 30]], [[9, 2, 7]]]), 0, expected=[(0, 1)])
case(cap_trung, np.array([[[1, 5, 3]], [[10, 50, 30]], [[9, 2, 7]]]), 1, expected=[(0, 1)], label="hai câu khác nhau thì vẫn là ảnh khác")
case(cap_trung, np.array([[[1, 5, 3]], [[10, 50, 30]], [[9, 2, 7]]]), 2, expected=[(0, 1), (0, 2), (1, 2)], label="nới tay hết cỡ")
case(cap_trung, bo, 3, expected=[(2, 6)], label="ảnh số 2 bị chỉnh sáng, ảnh số 4 bị đảo màu")
case(cap_trung, np.array([[[5, 5]], [[5, 4]]]), 0, expected=[(0, 1)], label="bằng nhau thì không tính là sáng hơn", hidden=True)
case(cap_trung, goc[:1], 64, expected=[], label="chỉ có một ảnh", hidden=True)
case(cap_trung, np.array([[[0, 9]], [[9, 0]]], dtype=np.uint8), 0, expected=[], label="kiểu uint8, trừ nhau sẽ bị tràn số", hidden=True)
```

```hint
So sánh `luoi[:, :, 1:] > luoi[:, :, :-1]` cho cả lô một lần. Đừng trừ hai ô cho nhau rồi mới xét dấu: ảnh thường là `uint8`, `0 - 9` sẽ ra 247.
```

```hint
Trải mỗi dấu vân tay thành một hàng `b` shape `(n, k)`. Bảng khoảng cách là `(b[:, None] != b[None]).sum(-1)`, shape `(n, n)`. `np.triu(..., 1)` giữ lại phần `i < j`.
```

````solution
```python
import numpy as np


def cap_trung(luoi: np.ndarray, toi_da: int) -> list[tuple[int, int]]:
    b = (luoi[:, :, 1:] > luoi[:, :, :-1]).reshape(len(luoi), -1)
    khac = (b[:, None] != b[None]).sum(-1)  # (n, n)
    cap = np.argwhere(np.triu(khac <= toi_da, 1))
    return [(int(i), int(j)) for i, j in cap]
```

Với `n` ảnh, bảng này cần `n × n × 64` ô nhớ, nên chỉ hợp với vài nghìn ảnh. Bộ ảnh hàng triệu tấm thì gom các ảnh có dấu vân tay **giống hệt** bằng `dict` trước (nhanh, mỗi ảnh một lần tra), rồi mới tìm bản gần giống trong từng nhóm nhỏ.

`toi_da` nên để thấp, khoảng 0 tới 5 trên 64. Nới rộng thì ảnh chụp liên tiếp cùng một con vật cũng bị coi là trùng. Nhưng nghĩ kỹ thì với việc chia tập học và tập thi, đó lại là điều ta muốn.
````
