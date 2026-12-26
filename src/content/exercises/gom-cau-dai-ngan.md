---
title: Ghép câu dài ngắn thành một lô
level: dễ
track: deep-learning
lesson: pytorch-va-training-loop
minutes: 15
---

GPU chỉ nhận bảng chữ nhật, mà câu thì dài ngắn khác nhau. Khi gom lô, câu ngắn được **đệm** thêm cho bằng câu dài nhất, kèm một mặt nạ cho biết chỗ nào là chữ thật.

Viết `gom(cau, dem, toi_da)`: `cau` là danh sách các danh sách mã token. Câu nào dài quá `toi_da` thì cắt bớt đuôi. Trả về `(ma, mat_na)`, hai mảng số nguyên $(n \times L)$ với $L$ là độ dài lớn nhất **sau khi cắt**. Mặt nạ bằng 1 ở chữ thật, 0 ở chỗ đệm.

```example
ma, mat_na = gom([[5, 6, 7], [8]], 0, 10)
ma
# → np.array([[5, 6, 7], [8, 0, 0]])

mat_na
# → np.array([[1, 1, 1], [1, 0, 0]])
```

```starter
import numpy as np


def gom(cau: list[list[int]], dem: int, toi_da: int) -> tuple:
    ...
```

```tests
import numpy as np

case(gom, [[5, 6, 7], [8]], 0, 10, expected=(np.array([[5, 6, 7], [8, 0, 0]]), np.array([[1, 1, 1], [1, 0, 0]])))
case(gom, [[1, 2, 3, 4], [5, 6]], 0, 3, expected=(np.array([[1, 2, 3], [5, 6, 0]]), np.array([[1, 1, 1], [1, 1, 0]])), label="câu dài bị cắt đuôi")
case(gom, [[0, 9], [9]], 0, 5, expected=(np.array([[0, 9], [9, 0]]), np.array([[1, 1], [1, 0]])), label="mã 0 thật thì không phải chỗ đệm")
case(gom, [[3], [4]], -100, 5, expected=(np.array([[3], [4]]), np.array([[1], [1]])), label="không phải đệm gì")
case(gom, [[7] * (i % 50 + 1) for i in range(5000)], 1, 40, check=lambda kq: kq[0].shape == (5000, 40) and int(kq[1].sum()) == sum(min(i % 50 + 1, 40) for i in range(5000)), label="5.000 câu", hidden=True)
```

```hint
Tạo sẵn `ma = np.full((n, L), dem)` và `mat_na = np.zeros((n, L), int)`, rồi chép từng câu vào đầu hàng của nó.
```

```hint
Đừng suy mặt nạ ra từ `ma != dem`. Ca thứ ba cho thấy vì sao.
```

````solution
```python
import numpy as np


def gom(cau: list[list[int]], dem: int, toi_da: int) -> tuple:
    dai = [min(len(c), toi_da) for c in cau]
    ma = np.full((len(cau), max(dai)), dem)
    mat_na = np.zeros_like(ma)
    for i, (c, n) in enumerate(zip(cau, dai)):
        ma[i, :n] = c[:n]
        mat_na[i, :n] = 1
    return ma, mat_na
```

Đây là hàm bạn đưa cho `DataLoader(collate_fn=...)`. Đệm tới câu dài nhất **của lô** chứ không phải của cả bộ dữ liệu, vì chỗ đệm vẫn tốn thời gian tính như chữ thật.

Mẹo tăng tốc hay dùng: xếp các câu dài gần bằng nhau vào chung một lô, để chỗ đệm ít nhất có thể.
````
