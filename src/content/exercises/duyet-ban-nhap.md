---
title: Duyệt bản nháp
level: khó
track: deep-learning
lesson: llm-hien-dai
minutes: 35
---

Trong speculative decoding, mô hình nhỏ viết nháp vài token rồi mô hình lớn duyệt. Viết `duyet(nhap, p, q, u)`:

- `nhap`: list `k` token mà mô hình nhỏ đã viết.
- `p`: mảng `(k + 1, V)`, phân phối của mô hình **lớn** tại từng vị trí. Hàng cuối dành cho token tặng thêm.
- `q`: mảng `(k, V)`, phân phối của mô hình **nhỏ** tại từng vị trí.
- `u`: list `k + 1` số ngẫu nhiên trong khoảng $[0, 1)$, để kết quả chấm được.

Đi từ trái sang phải. Token `x` ở vị trí `i` được nhận nếu `u[i] < p[i][x] / q[i][x]`. Lần đầu bị từ chối thì bốc một token thay thế từ phân phối tỉ lệ với $\max(0, p_i - q_i)$ rồi dừng. Nếu nhận hết thì bốc thêm một token từ `p[k]`.

Mọi lần bốc đều dùng số cuối cùng `u[k]`: chọn token nhỏ nhất có xác suất cộng dồn **lớn hơn** `u[k]`. Trả về list các token được giữ.

```example
duyet([0, 1], np.array([[0.8, 0.2], [0.5, 0.5], [0.3, 0.7]]), np.array([[0.5, 0.5], [0.5, 0.5]]), [0.9, 0.9, 0.1])
# → [0, 1, 0]
```

```starter
import numpy as np


def duyet(nhap: list[int], p: np.ndarray, q: np.ndarray,
          u: list[float]) -> list[int]:
    ...
```

```tests
import numpy as np

P = np.array([[0.8, 0.2], [0.5, 0.5], [0.3, 0.7]])
Q = np.array([[0.5, 0.5], [0.5, 0.5]])
P3 = np.array([[0.6, 0.3, 0.1], [0.1, 0.1, 0.8], [0.2, 0.5, 0.3]])
Q3 = np.array([[0.2, 0.2, 0.6], [0.4, 0.4, 0.2]])
case(duyet, [0, 1], P, Q, [0.9, 0.9, 0.1], expected=[0, 1, 0], label="nhận hết, được tặng một token")
case(duyet, [1, 1], P, Q, [0.9, 0.0, 0.5], expected=[0], label="từ chối ngay token đầu")
case(duyet, [1, 1], P, Q, [0.3, 0.0, 0.5], expected=[1, 1, 1], label="cùng bản nháp, số ngẫu nhiên khác")
case(duyet, [0, 0], P3, Q3, [0.99, 0.5, 0.0], expected=[0, 2], label="từ chối ở vị trí thứ hai")
case(duyet, [2, 0], P3, Q3, [0.5, 0.0, 0.9], expected=[1], label="bốc lại từ phần còn thiếu")
case(duyet, [2, 0], P3, Q3, [0.5, 0.0, 0.7], expected=[0], label="bốc lại với số nhỏ hơn", hidden=True)
def _tan_so(n=40000):
    r = np.random.default_rng(3); dem = np.zeros(3)
    for _ in range(n):
        x = int(r.choice(3, p=Q3[0])); dem[duyet([x], P3[:2], Q3[:1], [float(r.random()), float(r.random())])[0]] += 1
    return dem / n
case(_tan_so, expected=P3[0], tol=0.015, label="token đầu có đúng phân phối của mô hình lớn", hidden=True)
```

```hint
Viết hàm con `boc(phan_phoi)` dùng `np.cumsum` và `np.searchsorted(..., u[-1], side="right")`. Nhớ chia lại cho tổng trước khi cộng dồn, và chặn trường hợp làm tròn khiến chỉ số vượt quá `V - 1`.
```

````solution
```python
import numpy as np


def duyet(nhap: list[int], p: np.ndarray, q: np.ndarray,
          u: list[float]) -> list[int]:
    def boc(w: np.ndarray) -> int:
        don = np.cumsum(w / w.sum())
        return min(int(np.searchsorted(don, u[-1], side="right")),
                   len(w) - 1)

    ra: list[int] = []
    for i, x in enumerate(nhap):
        if u[i] < p[i][x] / q[i][x]:
            ra.append(x)
        else:
            return [*ra, boc(np.maximum(p[i] - q[i], 0))]
    return [*ra, boc(p[len(nhap)])]
```

Test cuối chạy 40.000 lần và đếm: dù bản nháp lấy từ `Q3`, token đầu tiên vẫn có đúng phân phối `P3[0]`. Đó là lý do bật speculative decoding không làm đổi chất lượng câu trả lời.
````
