---
title: Bản mới hơn thật hay chỉ may?
level: vừa
track: ml-tu-dau
lesson: danh-gia-llm
minutes: 25
---

Hai phiên bản cùng trả lời một bộ câu hỏi. `cu[i]` và `moi[i]` là 1 nếu phiên bản đó trả lời đúng câu `i`, 0 nếu sai. Viết `so_hai_ban(cu, moi)` trả về tuple `(b, c, p)`:

- `b`: số câu chỉ bản **cũ** đúng. `c`: số câu chỉ bản **mới** đúng.
- `p`: nếu hai bản ngang nhau, mỗi câu khác kết quả giống như một lần tung đồng xu. `p` là xác suất để $b + c$ lần tung lệch **ít nhất** như đã thấy, tính cho cả hai phía:

$$
p = \min\left(1,\ 2 \sum_{k = \mathrm{max}(b, c)}^{b + c} \binom{b + c}{k} \frac{1}{2^{b + c}} \right)
$$

Không có câu nào khác kết quả thì `p` bằng 1.

```example
so_hai_ban([1, 1, 0, 0, 0, 0, 0], [1, 1, 1, 1, 1, 1, 1])
# → (0, 5, 0.0625)
```

```starter
def so_hai_ban(cu: list[int], moi: list[int]) -> tuple[int, int, float]:
    ...
```

```tests
case(so_hai_ban, [1, 1, 0, 0, 0, 0, 0], [1, 1, 1, 1, 1, 1, 1], expected=(0, 5, 0.0625), tol=1e-9)
case(so_hai_ban, [1] * 5 + [0] * 15 + [1] * 180, [0] * 5 + [1] * 15 + [1] * 180, expected=(5, 15, 0.04138946533203125), tol=1e-9, label="200 câu, 20 câu khác kết quả")
case(so_hai_ban, [1, 1, 0], [1, 1, 0], expected=(0, 0, 1.0), tol=1e-9, label="giống hệt nhau")
case(so_hai_ban, [1, 0], [0, 1], expected=(1, 1, 1.0), tol=1e-9, label="một đều, p không được vượt 1")
case(so_hai_ban, [0] * 6, [1] * 6, expected=(0, 6, 0.03125), tol=1e-9, label="sáu câu cùng nghiêng một phía", hidden=True)
```

```hint
`math.comb(n, k)` cho số cách chọn. Chỉ cần đếm hai loại câu khác nhau, mọi câu giống nhau đều bỏ qua.
```

````solution
```python
from math import comb


def so_hai_ban(cu: list[int], moi: list[int]) -> tuple[int, int, float]:
    b = sum(1 for x, y in zip(cu, moi) if x > y)
    c = sum(1 for x, y in zip(cu, moi) if x < y)
    n = b + c
    if n == 0:
        return b, c, 1.0
    duoi = sum(comb(n, k) for k in range(max(b, c), n + 1)) / 2 ** n
    return b, c, min(1.0, 2 * duoi)
```

Đây là **kiểm định McNemar chính xác**, còn gọi là kiểm định dấu. Để ý: 5 câu khác nhau mà cả 5 nghiêng về bản mới vẫn cho $p = 0{,}0625$, chưa đủ để kết luận. Cần ít nhất 6 câu cùng nghiêng một phía thì $p$ mới xuống dưới 5%.
````
