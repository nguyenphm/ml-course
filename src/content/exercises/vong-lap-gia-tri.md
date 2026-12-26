---
title: Giải bản đồ bằng value iteration
level: vừa
track: ml-tu-dau
lesson: hoc-tang-cuong
minutes: 25
---

Khi biết trước luật của môi trường, bạn không cần đi thử. Chỉ cần áp phương trình Bellman lặp đi lặp lại tới khi các con số đứng yên:

$$
V(s) \leftarrow \max_{a} \left( R(s, a) + \gamma \sum_{s'} P(s' \mid s, a)\, V(s') \right)
$$

- $V(s)$: giá trị tốt nhất khi đang ở trạng thái $s$. $R(s, a)$: thưởng trung bình khi ở $s$ làm $a$. $P(s' \mid s, a)$: xác suất rơi vào $s'$. $\gamma$: hệ số chiết khấu.

Viết `giai_ban_do(P, R, gamma, eps)`:

- `P` là mảng $(S \times A \times S)$, `R` là mảng $(S \times A)$, với $S$ trạng thái và $A$ hành động.
- Bắt đầu với $V = 0$ ở mọi trạng thái. Mỗi vòng tính $V$ mới **từ toàn bộ $V$ cũ**, dừng khi không ô nào đổi quá `eps`.
- Trả về cặp `(V, chinh_sach)`, trong đó `chinh_sach[s]` là hành động có giá trị lớn nhất ở `s` (bằng nhau thì lấy số nhỏ nhất).

Ví dụ dưới đây có ba trạng thái xếp thành hàng. Hành động 0 là lùi, 1 là tiến. Tiến từ chỗ 0 tốn 1 điểm, tiến từ chỗ 1 được 5 điểm rồi tới chỗ 2 và ở luôn đó.

```example
P = np.zeros((3, 2, 3))
P[0, 0, 0] = P[1, 0, 0] = P[2, 0, 2] = 1  # lùi
P[0, 1, 1] = P[1, 1, 2] = P[2, 1, 2] = 1  # tiến
R = np.array([[0, -1], [0, 5], [0, 0]])
V, chinh_sach = giai_ban_do(P, R, 0.9, 1e-9)
V.round(6).tolist()
# → [3.5, 5.0, 0.0]
chinh_sach.tolist()
# → [1, 1, 0]
```

```starter
import numpy as np


def giai_ban_do(P: np.ndarray, R: np.ndarray, gamma: float,
                eps: float) -> tuple[np.ndarray, np.ndarray]:
    ...
```

```tests
import numpy as np

P = np.zeros((3, 2, 3))
P[0, 0, 0] = P[1, 0, 0] = P[2, 0, 2] = 1
P[0, 1, 1] = P[1, 1, 2] = P[2, 1, 2] = 1
R = np.array([[0, -1], [0, 5], [0, 0]])
rng = np.random.default_rng(0)
P2 = rng.random((6, 3, 6))
P2 /= P2.sum(2, keepdims=True)
R2 = rng.normal(size=(6, 3))
P3 = np.array([[[0.5, 0.5], [0, 1]], [[1, 0], [0.2, 0.8]]])
R3 = np.array([[1, 0], [2, -1]])
V = lambda P, R, g: giai_ban_do(P, R, g, 1e-10)[0]
pi = lambda P, R, g: giai_ban_do(P, R, g, 1e-10)[1]
case(V, P, R, 0.9, expected=[3.5, 5.0, 0.0], tol=1e-6, label="Giá trị trên hàng ba ô")
case(pi, P, R, 0.9, expected=[1, 1, 0], label="Nhìn xa thì chịu tốn 1 điểm để tiến")
case(pi, P, R, 0.1, expected=[0, 1, 0], label="Chiết khấu mạnh thì đứng yên")
case(V, P3, R3, 0.95, expected=[26.44067797, 27.11864407], tol=1e-5, label="Môi trường may rủi")
case(V, P2, R2, 0.9, expected=[8.515854, 8.22318, 8.462951, 9.367873, 8.976529, 8.717909], tol=1e-5, hidden=True)
case(pi, P2, R2, 0.9, expected=[1, 0, 2, 1, 1, 0], hidden=True)
```

```hint
`P @ V` nhân từng hàng cuối của `P` với `V`, ra ngay mảng $(S \times A)$ các giá trị trung bình của chỗ sẽ tới.
```

```hint
`Q = R + gamma * P @ V`, rồi `Q.max(1)` là $V$ mới và `Q.argmax(1)` là chính sách.
```

````solution
```python
import numpy as np


def giai_ban_do(P: np.ndarray, R: np.ndarray, gamma: float,
                eps: float) -> tuple[np.ndarray, np.ndarray]:
    V = np.zeros(len(P))
    while True:
        Q = R + gamma * P @ V  # (S, A)
        moi = Q.max(axis=1)
        if np.abs(moi - V).max() <= eps:
            return moi, Q.argmax(axis=1)
        V = moi
```

Mỗi vòng, sai số bị nhân với $\gamma$, nên số vòng cần thiết cỡ $\log(\mathrm{eps}) / \log \gamma$. Với $\gamma = 0{,}9$ là khoảng 200 vòng, với $\gamma = 0{,}999$ là hơn 20.000 vòng. Đó là cái giá của việc nhìn rất xa.

Hãy nhìn hai bài kiểm tra trên hàng ba ô: cùng bản đồ, chỉ đổi $\gamma$ từ 0,9 xuống 0,1 là máy thôi không tiến nữa, vì 5 điểm ở xa hai bước chỉ còn đáng 0,5 điểm, không bù nổi 1 điểm tiền công.
````
