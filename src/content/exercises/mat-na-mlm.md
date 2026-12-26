---
title: Che từ kiểu BERT
level: vừa
track: deep-learning
lesson: bert-va-hugging-face
minutes: 20
---

BERT học bằng cách điền chỗ trống. Hãy viết `che_tu(ids, u_chon, u_kieu, bua, mask_id, dac_biet)` để chuẩn bị một câu. Mọi số ngẫu nhiên đã được bốc sẵn và truyền vào, nên hàm của bạn phải cho đúng một kết quả:

- `ids`: mảng `(T,)`, số thứ tự các token. Token có số **nhỏ hơn** `dac_biet` là token đặc biệt, không bao giờ được chọn.
- Vị trí $t$ được **chọn** khi `u_chon[t] < 0.15`.
- Với vị trí được chọn: `u_kieu[t] < 0.8` thì thay bằng `mask_id`, từ 0,8 tới dưới 0,9 thì thay bằng `bua[t]`, từ 0,9 trở lên thì để nguyên.

Trả về `(vao, nhan)`. `vao` là câu sau khi thay. `nhan` là token gốc ở những vị trí được chọn, và $-100$ ở các vị trí còn lại. Không được sửa `ids`.

```example
ids = np.array([0, 7, 8, 9, 1])
u_chon = np.array([0.0, 0.1, 0.9, 0.1, 0.0])
u_kieu = np.array([0.0, 0.5, 0.5, 0.85, 0.0])
che_tu(ids, u_chon, u_kieu, np.array([5, 5, 5, 5, 5]), 2, 4)
# → ([0, 2, 8, 5, 1], [-100, 7, -100, 9, -100])
```

```starter
import numpy as np


def che_tu(ids: np.ndarray, u_chon: np.ndarray, u_kieu: np.ndarray,
           bua: np.ndarray, mask_id: int, dac_biet: int
           ) -> tuple[np.ndarray, np.ndarray]:
    ...
```

```tests
import numpy as np
A = np.array
case(che_tu, A([0, 7, 8, 9, 1]), A([0.0, 0.1, 0.9, 0.1, 0.0]), A([0.0, 0.5, 0.5, 0.85, 0.0]), A([5] * 5), 2, 4, expected=(A([0, 2, 8, 5, 1]), A([-100, 7, -100, 9, -100])))
case(che_tu, A([7, 8, 9]), A([0.1, 0.1, 0.1]), A([0.95, 0.9, 0.8]), A([5, 5, 5]), 2, 4, expected=(A([7, 8, 5]), A([7, 8, 9])), label="để nguyên vẫn phải có nhãn")
case(che_tu, A([7, 8, 9]), A([0.15, 0.5, 1.0]), A([0.0, 0.0, 0.0]), A([5, 5, 5]), 2, 4, expected=(A([7, 8, 9]), A([-100, -100, -100])), label="đúng 0,15 thì không chọn")
case(che_tu, A([0, 1, 2, 3, 4]), A([0.0] * 5), A([0.0] * 5), A([9] * 5), 2, 4, expected=(A([0, 1, 2, 3, 2]), A([-100, -100, -100, -100, 4])), label="token đặc biệt không bị che")
rng = np.random.default_rng(0)
i, a, b, r = rng.integers(0, 50, 200), rng.random(200), rng.random(200), rng.integers(4, 50, 200)
c = (a < 0.15) & (i >= 4)
case(che_tu, i, a, b, r, 2, 4, expected=(np.where(c & (b < 0.8), 2, np.where(c & (b < 0.9), r, i)), np.where(c, i, -100)), label="200 token", hidden=True)
```

```hint
Tính trước mặt nạ `chon = (u_chon < 0.15) & (ids >= dac_biet)`, rồi mọi bước sau chỉ cần kết hợp nó với điều kiện trên `u_kieu`.
```

````solution
```python
import numpy as np


def che_tu(ids: np.ndarray, u_chon: np.ndarray, u_kieu: np.ndarray,
           bua: np.ndarray, mask_id: int, dac_biet: int
           ) -> tuple[np.ndarray, np.ndarray]:
    chon = (u_chon < 0.15) & (ids >= dac_biet)
    vao = np.where(chon & (u_kieu < 0.8), mask_id, ids)
    vao = np.where(chon & (u_kieu >= 0.8) & (u_kieu < 0.9), bua, vao)
    return vao, np.where(chon, ids, -100)
```

`np.where` luôn tạo mảng mới nên `ids` không bị đụng tới. Số $-100$ là giá trị mà `cross_entropy` của PyTorch mặc định bỏ qua.
````
