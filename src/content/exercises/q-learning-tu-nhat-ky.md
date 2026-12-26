---
title: Q-learning từ nhật ký
level: dễ
track: ml-tu-dau
lesson: hoc-tang-cuong
minutes: 20
---

Bạn có nhật ký của một robot giao bánh: mỗi dòng ghi nó đang ở đâu, làm gì, được mấy điểm, tới đâu và ván đã xong chưa. Hãy học bảng $Q$ chỉ bằng cách đọc nhật ký đó từ trên xuống:

$$
Q(s, a) \leftarrow Q(s, a) + \alpha \left( r + \gamma \max_{a'} Q(s', a') - Q(s, a) \right)
$$

- $\alpha$: tốc độ học. $\gamma$: hệ số chiết khấu. Nếu ván đã xong thì sau đó không còn gì, nên bỏ phần $\gamma \max Q$.

Viết `hoc_tu_nhat_ky(nhat_ky, so_trang_thai, so_hanh_dong, alpha, gamma)`. Mỗi phần tử của `nhat_ky` là `(s, a, r, s_moi, xong)`. Trả về mảng $Q$ có shape `(so_trang_thai, so_hanh_dong)`, ban đầu toàn 0.

```example
nhat_ky = [(0, 1, -1, 1, False), (1, 0, 10, 2, True)] * 2
hoc_tu_nhat_ky(nhat_ky, 3, 2, 0.5, 0.9).tolist()
# → [[0.0, 1.5], [7.5, 0.0], [0.0, 0.0]]
```

```starter
import numpy as np


def hoc_tu_nhat_ky(nhat_ky: list[tuple], so_trang_thai: int,
                   so_hanh_dong: int, alpha: float,
                   gamma: float) -> np.ndarray:
    ...
```

```tests
import numpy as np

hai_van = [(0, 1, -1, 1, False), (1, 0, 10, 2, True)] * 2
rng = np.random.default_rng(1)
dai = [(int(rng.integers(4)), int(rng.integers(2)), round(float(rng.normal()), 2), int(rng.integers(4)), bool(rng.random() < 0.2)) for _ in range(30)]
case(hoc_tu_nhat_ky, hai_van, 3, 2, 0.5, 0.9, expected=[[0.0, 1.5], [7.5, 0.0], [0.0, 0.0]], tol=1e-9, label="Hai ván giống nhau")
case(hoc_tu_nhat_ky, [(0, 0, 1, 0, True)] * 3, 1, 1, 0.5, 0.9, expected=[[0.875]], tol=1e-9, label="Ván xong thì không cộng tương lai")
case(hoc_tu_nhat_ky, [(0, 0, 1, 0, False)] * 3, 1, 1, 0.5, 0.9, expected=[[1.42625]], tol=1e-9, label="Ván chưa xong thì có cộng")
case(hoc_tu_nhat_ky, [], 2, 2, 0.5, 0.9, expected=[[0.0, 0.0], [0.0, 0.0]], tol=1e-9, label="Nhật ký rỗng")
case(hoc_tu_nhat_ky, dai, 4, 2, 0.3, 0.9, expected=[[0.84228, 0.180263], [0.374999, 0.854268], [0.101447, -0.469184], [-0.281947, 0.194416]], tol=1e-5, hidden=True)
```

```hint
Tính `dich` trước: `r` nếu ván đã xong, ngược lại `r + gamma * Q[s_moi].max()`.
```

```hint
Mỗi dòng chỉ sửa đúng một ô `Q[s, a]`.
```

````solution
```python
import numpy as np


def hoc_tu_nhat_ky(nhat_ky: list[tuple], so_trang_thai: int,
                   so_hanh_dong: int, alpha: float,
                   gamma: float) -> np.ndarray:
    Q = np.zeros((so_trang_thai, so_hanh_dong))
    for s, a, r, s_moi, xong in nhat_ky:
        dich = r if xong else r + gamma * Q[s_moi].max()
        Q[s, a] += alpha * (dich - Q[s, a])
    return Q
```

Trong ví dụ, sau ván đầu thì `Q[0, 1]` là $-0{,}5$: robot mới biết bước đó tốn điểm, chưa biết phía sau có 10 điểm. Tới ván thứ hai, `Q[1, 0]` đã là 5, nên `Q[0, 1]` mới nhảy lên 1,5. Tin tốt ở cuối đường truyền ngược về đầu đường, mỗi ván một bước. Đọc lại nhật ký nhiều lần, hoặc bốc ngẫu nhiên từ nhật ký như replay buffer, giúp tin truyền về nhanh hơn.

Học được từ nhật ký của người khác là điểm mạnh của Q-learning: nhật ký không cần do chính sách đang học tạo ra.
````
