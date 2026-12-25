---
title: Lớn nhất trong cửa sổ trượt
level: khó
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 30
source: Sliding Window Maximum <https://leetcode.com/problems/sliding-window-maximum/>
---

Cảm biến gửi về một dãy số. Với mỗi cửa sổ `k` số liên tiếp, tìm số lớn nhất. Trả về list `len(nums) - k + 1` số.

Ví dụ `nums = [1, 3, -1, -3, 5, 3, 6, 7]`, `k = 3` trả về `[3, 3, 5, 5, 6, 7]`.

**Yêu cầu tốc độ:** một test có 100.000 số với `k = 50.000`.

```starter
def max_sliding_window(nums: list[int], k: int) -> list[int]:
    # Viết code của bạn ở đây
    ...
```

```tests
case(max_sliding_window, [1, 3, -1, -3, 5, 3, 6, 7], 3, expected=[3, 3, 5, 5, 6, 7])
case(max_sliding_window, [4, 2], 1, expected=[4, 2])
case(max_sliding_window, [9, 8, 7, 6], 2, expected=[9, 8, 7])
case(max_sliding_window, [2, 2, 2], 3, expected=[2])
case(lambda n, k: sum(max_sliding_window([x * 7919 % n for x in range(n)], k)), 100_003, 50_000, expected=5000497322, label="tổng kết quả với 100.003 số, k = 50.000")
```

```hint
Khi số 5 vào cửa sổ, những số nhỏ hơn đứng trước nó có còn cơ hội thành lớn nhất không?
```

```hint
Giữ một hàng đợi hai đầu (`collections.deque`) các **vị trí**, sao cho giá trị giảm dần. Vị trí đầu hàng luôn là số lớn nhất của cửa sổ.
```

````solution
```python
from collections import deque


def max_sliding_window(nums: list[int], k: int) -> list[int]:
    hang: deque[int] = deque()              # vị trí, giá trị giảm dần
    ket_qua = []
    for i, x in enumerate(nums):
        while hang and nums[hang[-1]] <= x:
            hang.pop()                      # nhỏ hơn mà lại cũ hơn: vô vọng
        hang.append(i)
        if hang[0] <= i - k:                # số lớn nhất đã ra khỏi cửa sổ
            hang.popleft()
        if i >= k - 1:
            ket_qua.append(nums[hang[0]])
    return ket_qua
```

Có vòng `while` nằm trong `for` nhưng vẫn là $O(n)$: mỗi vị trí vào hàng đúng một lần và ra nhiều nhất một lần, nên tổng số thao tác không quá $2n$.

Phép max pooling trong mạng tích chập cũng lấy lớn nhất trong từng cửa sổ, chỉ là trên hai chiều.
````
