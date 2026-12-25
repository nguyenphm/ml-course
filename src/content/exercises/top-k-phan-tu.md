---
title: K phần tử hay gặp nhất
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 15
source: Top K Frequent Elements <https://leetcode.com/problems/top-k-frequent-elements/>
---

Viết hàm `top_k(nums, k)` trả về `k` số xuất hiện nhiều nhất, từ nhiều tới ít. Hai số bằng nhau về số lần thì số nhỏ đứng trước.

```starter
def top_k(nums: list[int], k: int) -> list[int]:
    # Viết code của bạn ở đây
    ...
```

```tests
case(top_k, [1, 1, 1, 2, 2, 3], 2, expected=[1, 2])
case(top_k, [4, 4, 1, 1, 9], 2, expected=[1, 4])
case(top_k, [7], 1, expected=[7])
case(top_k, [5, 3, 5, 3, 5, 2], 3, expected=[5, 3, 2])
```

```hint
Đếm trước. Sau đó `heapq.nsmallest(k, ..., key=...)` lấy `k` phần tử mà không phải sắp xếp hết.
```

````solution
```python
import heapq
from collections import Counter


def top_k(nums: list[int], k: int) -> list[int]:
    dem = Counter(nums)
    # Nhỏ nhất theo (-số lần, giá trị) = nhiều lần nhất, rồi tới số nhỏ
    return heapq.nsmallest(k, dem, key=lambda x: (-dem[x], x))
```

Sắp xếp toàn bộ $m$ số khác nhau tốn $O(m \log m)$. Dùng heap chỉ giữ $k$ phần tử tốt nhất nên tốn $O(m \log k)$. Khi gợi ý 10 sản phẩm trong 10 triệu, khác biệt này rất đáng kể.
````
