---
title: Lấy mẫu từ dòng chảy
level: vừa
track: thuat-toan
lesson: du-lieu-lon
minutes: 15
source: Linked List Random Node <https://leetcode.com/problems/linked-list-random-node/>
---

Dữ liệu chảy tới từng dòng, không biết khi nào dừng, và bạn chỉ được giữ `k` dòng trong bộ nhớ. Viết `lay_mau(dong, k, boc)` theo cách hồ chứa (reservoir sampling):

- `dong`: một iterable, chỉ đọc được **một lần** từ đầu tới cuối.
- `boc(i)`: hàm có sẵn, trả về một số nguyên ngẫu nhiên đều trong `0, 1, ..., i - 1`.
- Giữ `k` dòng đầu tiên theo thứ tự. Với dòng thứ `i` (đếm từ 1, `i > k`), gọi `j = boc(i)` đúng một lần. Nếu `j < k` thì dòng này thay chỗ phần tử thứ `j` trong hồ.
- Trả về danh sách trong hồ. Dòng chảy ngắn hơn `k` thì trả về tất cả.

```example
lay_mau("abcde", 2, lambda i: 1)
# → ['a', 'e']
```

```starter
from collections.abc import Callable, Iterable


def lay_mau(dong: Iterable, k: int, boc: Callable[[int], int]) -> list:
    ...
```

```tests
import random
from collections import Counter

case(lay_mau, "abcde", 2, lambda i: 1, expected=["a", "e"], label="luôn bốc trúng 1")
case(lay_mau, "abcde", 2, lambda i: i - 1, expected=["a", "b"], label="không bao giờ trúng")
case(lay_mau, iter(range(3)), 5, lambda i: 0, expected=[0, 1, 2], label="dòng chảy ngắn hơn k")
case(lay_mau, iter([]), 3, lambda i: 0, expected=[], label="không có dòng nào")
_goi = []
case(lambda: (lay_mau(iter(range(6)), 3, lambda i: _goi.append(i) or 9), _goi)[1], expected=[4, 5, 6], label="chỉ bốc số từ dòng thứ k + 1", hidden=True)


def _dem():
    r = random.Random(0)
    c = Counter(x for _ in range(6000) for x in lay_mau(iter(range(12)), 3, r.randrange))
    return [c[i] for i in range(12)]


case(_dem, check=lambda v: all(1350 < x < 1650 for x in v), label="mọi dòng được chọn đều nhau", hidden=True)
```

```hint
`for i, x in enumerate(dong, 1)`: khi hồ chưa đủ `k` thì `append`, ngược lại mới bốc số.
```

````solution
```python
from collections.abc import Callable, Iterable


def lay_mau(dong: Iterable, k: int, boc: Callable[[int], int]) -> list:
    ho = []
    for i, x in enumerate(dong, 1):
        if len(ho) < k:
            ho.append(x)
        elif (j := boc(i)) < k:
            ho[j] = x
    return ho
```

Dòng thứ $i$ được vào hồ với xác suất $k/i$, và mỗi dòng đang ở trong hồ bị đuổi với xác suất $1/i$. Sau $n$ dòng, ai cũng còn lại với xác suất đúng $k/n$. Cách này dùng khi cần xem thử vài nghìn dòng của một bảng khổng lồ.
````
