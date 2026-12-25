---
title: Trộn hai list đã sắp xếp
level: dễ
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 12
source: Merge Sorted Array <https://leetcode.com/problems/merge-sorted-array/>
---

Cho hai list đã sắp xếp tăng dần. Viết hàm `merge(a, b)` trả về một list mới đã sắp xếp, gồm mọi phần tử của cả hai.

Đừng nối lại rồi gọi `sorted`. Hãy tận dụng việc chúng đã có thứ tự để chỉ đi qua mỗi list một lần.

```starter
def merge(a: list[int], b: list[int]) -> list[int]:
    # Viết code của bạn ở đây
    ...
```

```tests
case(merge, [1, 3, 5], [2, 4, 6], expected=[1, 2, 3, 4, 5, 6])
case(merge, [], [1], expected=[1])
case(merge, [1, 1, 2], [1, 3], expected=[1, 1, 1, 2, 3])
case(merge, [5, 6], [1, 2], expected=[1, 2, 5, 6])
case(merge, [], [], expected=[], hidden=True)
```

```hint
Tưởng tượng hai hàng người đã xếp từ thấp tới cao. Người tiếp theo được chọn luôn là một trong hai người đứng đầu hàng.
```

````solution
```python
def merge(a: list[int], b: list[int]) -> list[int]:
    ket_qua = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            ket_qua.append(a[i])
            i += 1
        else:
            ket_qua.append(b[j])
            j += 1
    return ket_qua + a[i:] + b[j:]     # một trong hai phần đuôi luôn rỗng
```

Đây là bước lõi của **merge sort**: chia đôi list, sắp xếp mỗi nửa, rồi trộn. Dữ liệu quá lớn không vừa RAM cũng được sắp xếp bằng cách này, mỗi phần nằm ở một file.
````
