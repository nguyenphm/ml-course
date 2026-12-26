---
title: Tam giác Pascal
level: dễ
track: toan-ung-dung
lesson: dem-va-xac-suat-co-ban
minutes: 10
source: Pascal's Triangle <https://leetcode.com/problems/pascals-triangle/>
---

Viết `tam_giac_pascal(n)` trả về các hàng từ 0 tới `n` của tam giác Pascal. Hai đầu mỗi hàng là 1, mỗi số ở giữa bằng tổng hai số ngay phía trên nó.

```example
tam_giac_pascal(3)
# → [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]
```

```starter
def tam_giac_pascal(n: int) -> list[list[int]]:
    ...
```

```tests
import math
case(tam_giac_pascal, 3, expected=[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]])
case(tam_giac_pascal, 0, expected=[[1]])
case(tam_giac_pascal, 1, expected=[[1], [1, 1]])
case(tam_giac_pascal, 5, expected=[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1], [1, 5, 10, 10, 5, 1]])
case(tam_giac_pascal, 60, check=lambda h: len(h) == 61 and all(sum(hang) == 2**i for i, hang in enumerate(h)) and h[60][30] == math.comb(60, 30), label="60 hàng, mỗi hàng cộng lại phải bằng lũy thừa của 2", hidden=True)
```

```hint
Từ hàng trên, `zip(hang, hang[1:])` cho từng cặp số đứng cạnh nhau. Cộng từng cặp rồi thêm số 1 vào hai đầu.
```

````solution
```python
def tam_giac_pascal(n: int) -> list[list[int]]:
    cac_hang = [[1]]
    for _ in range(n):
        tren = cac_hang[-1]
        giua = [a + b for a, b in zip(tren, tren[1:])]
        cac_hang.append([1] + giua + [1])
    return cac_hang
```

Số thứ `k` của hàng `n` chính là $\binom{n}{k}$, số cách chọn `k` món từ `n` món. Tính bằng phép cộng như thế này không bao giờ phải chia, cũng không đụng tới những giai thừa khổng lồ.
````
