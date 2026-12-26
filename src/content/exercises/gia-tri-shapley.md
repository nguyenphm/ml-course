---
title: Giá trị Shapley
level: khó
track: ml-tu-dau
lesson: giai-thich-mo-hinh
minutes: 25
---

Một trò chơi có `d` người, đánh số `0` tới `d - 1`. Hàm `v(S)` nhận một `frozenset` và trả về số tiền nhóm đó kiếm được.

Viết `gia_tri_shapley(v, d)` trả về list `d` số: phần của từng người theo Shapley, tức trung bình số tiền tăng thêm khi người đó bước vào phòng, xét **mọi** thứ tự bước vào.

Với `d` tới 12, cách liệt kê $d!$ thứ tự là quá chậm. Hãy dùng công thức theo nhóm:

$$
\phi_j = \sum_{S \not\ni j} \frac{\lvert S \rvert!\,(d - \lvert S \rvert - 1)!}{d!}\,\bigl[v(S \cup \{j\}) - v(S)\bigr]
$$

```example
gia_tri_shapley(lambda S: 10 if S == {0, 1} else 0, 2)
# → [5.0, 5.0]
```

```starter
from collections.abc import Callable


def gia_tri_shapley(v: Callable[[frozenset], float], d: int) -> list[float]:
    ...
```

```tests
case(gia_tri_shapley, lambda S: 10 if S == {0, 1} else 0, 2, expected=[5.0, 5.0], label="hai người phải đi cùng nhau")
tien = {(): 0, (0,): 4, (1,): 2, (2,): 0, (0, 1): 6, (0, 2): 8, (1, 2): 2, (0, 1, 2): 12}
case(gia_tri_shapley, lambda S: tien[tuple(sorted(S))], 3, expected=[20 / 3, 8 / 3, 8 / 3], label="An, Bình, Chi trong bài học")
case(gia_tri_shapley, lambda S: sum(i + 1 for i in S), 5, expected=[1.0, 2.0, 3.0, 4.0, 5.0], label="ai làm nấy hưởng")
case(gia_tri_shapley, lambda S: len(S) ** 2, 12, expected=[12.0] * 12, label="12 người như nhau, phải đủ nhanh", hidden=True)
case(gia_tri_shapley, lambda S: 6 if 0 in S and len(S) >= 2 else 0, 3, expected=[4.0, 1.0, 1.0], label="một chủ, hai thợ", hidden=True)
```

```hint
`itertools.combinations(nguoi_khac, k)` cho mọi nhóm có `k` người trong những người còn lại.
```

```hint
Mỗi `v(S)` được dùng lại nhiều lần. Nếu `v` chậm, hãy tính sẵn cho mọi nhóm rồi cất vào dict.
```

````solution
```python
from collections.abc import Callable
from itertools import combinations
from math import factorial


def gia_tri_shapley(v: Callable[[frozenset], float], d: int) -> list[float]:
    nhom = [frozenset(c) for k in range(d + 1)
            for c in combinations(range(d), k)]
    tien = {S: v(S) for S in nhom}
    phi = [0.0] * d
    for S in nhom:
        for j in range(d):
            if j not in S:
                w = factorial(len(S)) * factorial(d - len(S) - 1)
                phi[j] += w / factorial(d) * (tien[S | {j}] - tien[S])
    return phi
```

Có $2^d$ nhóm, mỗi nhóm xét $d$ người: $12 \cdot 2^{12} \approx 49.000$ phép tính, so với $12! \approx 479$ triệu thứ tự.
````
