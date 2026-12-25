---
title: Số lớn thứ k
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 15
source: Kth Largest Element in an Array <https://leetcode.com/problems/kth-largest-element-in-an-array/>
---

Trả về số lớn thứ `k` trong list. Hai số bằng nhau vẫn tính là hai số. Ví dụ `[3, 2, 3, 1]` với `k = 2` trả về `3`.

Dữ liệu tới theo dòng và rất dài, nên hãy chỉ giữ lại `k` số trong bộ nhớ.

```starter
def kth_largest(nums: list[int], k: int) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
case(kth_largest, [3, 2, 1, 5, 6, 4], 2, expected=5)
case(kth_largest, [3, 2, 3, 1], 2, expected=3)
case(kth_largest, [1], 1, expected=1)
case(kth_largest, [-1, -5, -3], 3, expected=-5)
case(kth_largest, [x * 7919 % 200_003 for x in range(200_000)], 10, expected=199993, label="kth_largest(200.000 số, 10)")
```

```hint
`heapq` giữ phần tử **nhỏ nhất** ở đầu. Nếu heap luôn chứa đúng `k` số lớn nhất từ trước tới giờ thì phần tử ở đầu là gì?
```

````solution
```python
import heapq


def kth_largest(nums: list[int], k: int) -> int:
    lon_nhat = nums[:k]
    heapq.heapify(lon_nhat)                    # nhỏ nhất nằm ở vị trí 0
    for x in nums[k:]:
        if x > lon_nhat[0]:                    # lớn hơn kẻ yếu nhất
            heapq.heapreplace(lon_nhat, x)
    return lon_nhat[0]
```

**Heap** là cấu trúc cho phép lấy phần tử nhỏ nhất và thêm phần tử mới trong $O(\log k)$. Ở đây nó đóng vai "bảng xếp hạng top k", ai muốn vào phải thắng người đứng cuối.
````
