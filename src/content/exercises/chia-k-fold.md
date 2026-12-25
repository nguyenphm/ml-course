---
title: Kiểm định chéo k lần
level: vừa
track: ml-tu-dau
lesson: overfitting-va-danh-gia-mo-hinh
minutes: 12
---

Viết `k_fold(n, k)` trả về list gồm `k` cặp `(train, val)` là list chỉ số. Chia `n` mẫu thành `k` đoạn liên tiếp, cỡ chênh nhau không quá 1 (các đoạn đầu nhận phần dư). Lần thứ `i` dùng đoạn `i` làm tập kiểm định.

```starter
def k_fold(n: int, k: int) -> list[tuple[list[int], list[int]]]:
    ...
```

```tests
case(k_fold, 4, 2, expected=[([2, 3], [0, 1]), ([0, 1], [2, 3])])
case(k_fold, 5, 3, expected=[([2, 3, 4], [0, 1]), ([0, 1, 4], [2, 3]), ([0, 1, 2, 3], [4])])
case(k_fold, 3, 3, expected=[([1, 2], [0]), ([0, 2], [1]), ([0, 1], [2])])
case(k_fold, 103, 10, check=lambda F: ([len(v) for _, v in F] == [11] * 3 + [10] * 7 and all(sorted(t + v) == list(range(103)) for t, v in F)), hidden=True)
```

```hint
`n // k` là cỡ cơ bản, `n % k` đoạn đầu tiên được thêm 1 phần tử.
```

````solution
```python
def k_fold(n: int, k: int) -> list[tuple[list[int], list[int]]]:
    ket_qua, dau = [], 0
    for i in range(k):
        cuoi = dau + n // k + (i < n % k)       # True được tính là 1
        val = list(range(dau, cuoi))
        train = list(range(dau)) + list(range(cuoi, n))
        ket_qua.append((train, val))
        dau = cuoi
    return ket_qua
```
````
