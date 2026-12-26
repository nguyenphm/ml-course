---
title: Tính lợi thế bằng GAE
level: vừa
track: deep-learning
lesson: policy-gradient
minutes: 20
---

Khi thu dữ liệu cho PPO, một khúc dài $T$ bước thường chứa nhiều ván nối nhau. Hãy tính lợi thế của từng bước:

$$
\delta_t = r_t + \gamma\, (1 - d_t)\, V_{t+1} - V_t,
\qquad
\hat{A}_t = \delta_t + \gamma \lambda\, (1 - d_t)\, \hat{A}_{t+1}
$$

- $r_t$: thưởng của bước $t$. $V_t$: giá trị mà người chấm đoán cho trạng thái ở bước $t$. $d_t$: bằng 1 nếu ván kết thúc ngay sau bước $t$. $\gamma$: hệ số chiết khấu. $\lambda$: độ pha trộn. Bước cuối cùng dùng $V_T$ là `gia_tri_cuoi` và $\hat{A}_T = 0$.

Viết `gae(thuong, gia_tri, xong, gia_tri_cuoi, gamma, lam)`, trả về list $T$ số.

```example
# ván kết thúc thật ở bước cuối, nên gia_tri_cuoi bị bỏ qua
gae([1, 1, 1], [2, 1, 2], [False, False, True], 99, 1.0, 0.5)
# → [0.75, 1.5, -1.0]
gae([1, 1, 1], [2, 1, 2], [False, False, True], 99, 1.0, 0.0)
# → [0.0, 2.0, -1.0]
```

```starter
def gae(thuong: list[float], gia_tri: list[float], xong: list[bool],
        gia_tri_cuoi: float, gamma: float, lam: float) -> list[float]:
    ...
```

```tests
case(gae, [1, 1, 1], [2, 1, 2], [False, False, True], 99, 1.0, 0.5, expected=[0.75, 1.5, -1.0], tol=1e-9)
case(gae, [1, 1, 1], [2, 1, 2], [False, False, True], 99, 1.0, 1.0, expected=[1.0, 1.0, -1.0], tol=1e-9, label="lambda = 1: điểm thật trừ điểm đoán")
case(gae, [1, 1, 1], [2, 1, 2], [False, False, True], 99, 1.0, 0.0, expected=[0.0, 2.0, -1.0], tol=1e-9, label="lambda = 0: chỉ còn bất ngờ của từng bước")
case(gae, [1, 1, 1], [2, 1, 2], [False, False, False], 3, 0.9, 0.5, expected=[1.05425, 2.565, 1.7], tol=1e-9, label="ván còn dang dở thì cộng giá trị cuối")
case(gae, [1, 1, 1, 1], [0.5, 0.5, 0.5, 0.5], [False, True, False, False], 2, 0.99, 0.95, expected=[1.46525, 0.5, 3.32744, 2.48], tol=1e-9, label="hai ván nối nhau trong một khúc", hidden=True)
```

```hint
Đi ngược từ bước cuối về bước đầu, giữ một biến `sau` là $\hat{A}_{t+1}$.
```

```hint
Khi `xong[t]` là `True`, cả $V_{t+1}$ lẫn $\hat{A}_{t+1}$ đều thuộc về ván khác, nên phải nhân cả hai với 0.
```

````solution
```python
def gae(thuong: list[float], gia_tri: list[float], xong: list[bool],
        gia_tri_cuoi: float, gamma: float, lam: float) -> list[float]:
    V = [*gia_tri, gia_tri_cuoi]
    ra, sau = [], 0.0
    for t in reversed(range(len(thuong))):
        con = 0.0 if xong[t] else 1.0  # ván còn tiếp hay không
        bat_ngo = thuong[t] + gamma * con * V[t + 1] - V[t]
        sau = bat_ngo + gamma * lam * con * sau
        ra.append(sau)
    return ra[::-1]
```

Lỗi hay gặp nhất là chỉ nhân $(1 - d_t)$ ở một trong hai chỗ. Khi đó lợi thế của ván sau rò sang cuối ván trước. Code vẫn chạy, loss vẫn giảm, chỉ có điểm thi là lẹt đẹt mãi, và lỗi này rất khó tìm nếu không có test như test cuối.
````
