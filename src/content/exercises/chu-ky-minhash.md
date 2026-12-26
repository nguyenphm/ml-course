---
title: Tìm bài chép lại bằng MinHash
level: khó
track: mle
lesson: llm-va-fine-tuning
minutes: 35
---

Bạn có hàng triệu trang web, muốn tìm những cặp gần giống nhau mà không so từng cặp. Mỗi trang đã được đổi thành một **tập các số nguyên**, mỗi số là mã của một cụm từ.

Viết hai hàm:

- `chu_ky(tap, a, b, p)`: với mỗi `k`, tính `(a[k] * x + b[k]) % p` cho mọi `x` trong `tap` rồi lấy số nhỏ nhất. Trả về danh sách các số nhỏ nhất đó.
- `cap_nghi(chu_ky_ds, r)`: `chu_ky_ds` là danh sách chữ ký của các trang, cùng độ dài. Cắt mỗi chữ ký thành các nhóm `r` số liền nhau. Trả về tập các cặp `(i, j)` với `i < j` mà hai trang trùng trọn ít nhất một nhóm **ở cùng vị trí**.

```example
chu_ky({1, 2, 3}, [1, 5], [0, 1], 7)
# → [1, 2]

cap_nghi([[1, 2, 3, 4], [1, 2, 9, 9], [3, 4, 1, 2]], 2)
# → {(0, 1)}
```

Trang 0 và 1 trùng nhóm đầu `[1, 2]`. Trang 2 cũng có `[1, 2]` nhưng ở nhóm sau nên không tính.

```starter
def chu_ky(tap: set[int], a: list[int], b: list[int], p: int) -> list[int]:
    ...


def cap_nghi(chu_ky_ds: list[list[int]], r: int) -> set[tuple[int, int]]:
    ...
```

```tests
import random

case(chu_ky, {1, 2, 3}, [1, 5], [0, 1], 7, expected=[1, 2])
case(cap_nghi, [[1, 2, 3, 4], [1, 2, 9, 9], [3, 4, 1, 2]], 2, expected={(0, 1)})
case(cap_nghi, [[1, 2], [1, 2], [1, 2]], 1, expected={(0, 1), (0, 2), (1, 2)}, label="ba trang giống hệt")
case(cap_nghi, [[1, 2], [3, 4]], 2, expected=set(), label="không cặp nào")

P = 2**31 - 1
rd = random.Random(0)
A = [rd.randrange(1, P) for _ in range(112)]
B = [rd.randrange(P) for _ in range(112)]


def uoc_luong():
    x, y = set(range(0, 600)), set(range(200, 800))     # Jaccard = 0,5
    s, t = chu_ky(x, A, B, P), chu_ky(y, A, B, P)
    return sum(u == v for u, v in zip(s, t)) / 112


case(uoc_luong, check=lambda j: abs(j - 0.5) < 0.15, label="tỉ lệ số trùng nhau xấp xỉ độ giống Jaccard")


def tim_trong_kho():
    kho = [set(rd.sample(range(10**6), 60)) for _ in range(300)]
    kho += [set(list(kho[0])[:57]) | {1, 2, 3}]          # bản chép của trang 0
    return cap_nghi([chu_ky(t, A, B, P) for t in kho], 8)


case(tim_trong_kho, expected={(0, 300)}, label="301 trang, đúng một cặp chép nhau", hidden=True)
```

```hint
Chữ ký: `[min((ak * x + bk) % p for x in tap) for ak, bk in zip(a, b)]`.
```

```hint
Tìm cặp mà không so từng cặp: dùng một dict. Khóa là `(vị trí nhóm, nội dung nhóm)`, giá trị là danh sách các trang có nhóm đó. Trang nào chung khóa thì bị nghi.
```

````solution
```python
from collections import defaultdict
from itertools import combinations


def chu_ky(tap: set[int], a: list[int], b: list[int], p: int) -> list[int]:
    return [min((ak * x + bk) % p for x in tap) for ak, bk in zip(a, b)]


def cap_nghi(chu_ky_ds: list[list[int]], r: int) -> set[tuple[int, int]]:
    ngan = defaultdict(list)      # (nhóm thứ mấy, nội dung) -> các trang
    for i, ck in enumerate(chu_ky_ds):
        for k in range(0, len(ck), r):
            ngan[k, tuple(ck[k:k + r])].append(i)
    return {cap for trang in ngan.values()
            for cap in combinations(trang, 2)}
```

Kho có $n$ trang thì cách này chỉ đi qua mỗi trang một lần, còn so từng cặp thì tốn $n^2$. Một triệu trang là khác biệt giữa vài phút và vài tháng.

`r` là núm chỉnh: nhóm càng dài thì càng khó trùng, chỉ những trang rất giống mới bị nghi. Với 14 nhóm 8 số như trong bài học, cặp giống 50% bị nghi 5%, cặp giống 90% thì gần như chắc chắn. Cặp bị nghi vẫn nên được so lại cho kỹ trước khi xóa.
````
