---
title: Đúng m người lấy đúng mũ
level: vừa
track: toan-ung-dung
lesson: dem-va-xac-suat-co-ban
minutes: 20
---

`n` người gửi mũ, lúc về mỗi người được trả một chiếc bất kỳ. Trong $n!$ cách trả, có bao nhiêu cách mà **đúng `m` người** nhận lại mũ của mình? Viết `nham_mu(n, m)`.

Ví dụ `n = 3`, `m = 0`: chỉ có 2 cách, là hai cách chuyền mũ thành vòng tròn.

```example
nham_mu(3, 0)
# → 2
```

```starter
def nham_mu(n: int, m: int) -> int:
    ...
```

```tests
import math
case(nham_mu, 3, 0, expected=2)
case(nham_mu, 5, 0, expected=44)
case(nham_mu, 5, 1, expected=45)
case(nham_mu, 5, 4, expected=0, label="nham_mu(5, 4): bốn người đúng thì người thứ năm cũng đúng")
case(nham_mu, 5, 5, expected=1)
case(nham_mu, 12, 3, expected=29369120)
case(nham_mu, 20, 0, expected=895014631192902121, hidden=True)
case(lambda: sum(nham_mu(30, m) for m in range(31)) - math.factorial(30), expected=0, label="cộng mọi m từ 0 tới 30 phải ra 30!", hidden=True)
```

```hint
Tách làm hai việc: chọn ra `m` người lấy đúng, rồi đếm số cách để `n - m` người còn lại **không ai** lấy đúng.
```

```hint
Gọi `D(k)` là số cách để `k` người không ai lấy đúng. Mũ của người thứ nhất rơi vào tay một trong `k - 1` người khác, gọi là B. Hoặc B nhận lại mũ của người thứ nhất, còn `D(k - 2)` cách. Hoặc không, còn `D(k - 1)` cách.
```

````solution
```python
import math


def nham_mu(n: int, m: int) -> int:
    truoc, nay = 1, 0                  # D(0) = 1, D(1) = 0
    if n == m:
        return 1
    for k in range(2, n - m + 1):
        truoc, nay = nay, (k - 1) * (truoc + nay)
    return math.comb(n, m) * nay
```

Công thức chuyển là $D(k) = (k - 1)\,(D(k - 1) + D(k - 2))$. Có thể dùng nguyên lý bù trừ $D(k) = \sum_i (-1)^i\, k!/i!$, nhưng nếu tính bằng số thực thì với $k$ lớn sẽ mất các chữ số cuối. Cộng và nhân số nguyên thì luôn chính xác.
````
