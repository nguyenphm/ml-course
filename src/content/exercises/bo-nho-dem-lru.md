---
title: Bộ nhớ đệm LRU
level: khó
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 30
source: LRU Cache <https://leetcode.com/problems/lru-cache/>
---

Bộ nhớ đệm chỉ chứa được `capacity` mục. Khi đầy mà có mục mới thì bỏ mục **lâu nhất chưa được dùng tới**. Đọc hay ghi một mục đều tính là vừa dùng.

Viết class `LRUCache`:

- `get(key)` trả về giá trị, không có thì trả về `-1`.
- `put(key, value)` thêm hoặc cập nhật.

Cả hai phải chạy trong $O(1)$.

```example
cache = LRUCache(2)
cache.put("a", 1)
cache.put("b", 2)
cache.get("a")
# → 1

cache.put("c", 3)     # đã đầy: bỏ "b", vì "a" vừa được đọc
cache.get("b")
# → -1
```

```starter
class LRUCache:
    def __init__(self, capacity: int):
        # Viết code của bạn ở đây
        ...

    def get(self, key):
        ...

    def put(self, key, value) -> None:
        ...
```

```tests
def chay(capacity, *lenh):
    """Chạy các lệnh, trả về kết quả của những lần get."""
    cache, ra = LRUCache(capacity), []
    for l in lenh:
        if len(l) == 1:
            ra.append(cache.get(l[0]))
        else:
            cache.put(*l)
    return ra
case(chay, 2, ("a", 1), ("b", 2), ("a",), ("c", 3), ("b",), ("a",), ("c",), expected=[1, -1, 1, 3])
case(chay, 1, ("x", 1), ("y", 2), ("x",), ("y",), expected=[-1, 2])
case(chay, 2, ("a", 1), ("b", 2), ("a", 10), ("c", 3), ("a",), ("b",), expected=[10, -1])
def nang(n):
    cache = LRUCache(1000)
    for i in range(n):
        cache.put(i, i)
    return cache.get(n - 1000), cache.get(n - 1001)
case(nang, 100_000, expected=(99_000, -1), label="sau 100.000 lần ghi, đọc mục cũ nhất còn giữ và mục vừa bị bỏ")
```

```hint
Dict cho tra cứu $O(1)$. Dict của Python còn nhớ thứ tự thêm vào. Làm sao để một mục vừa dùng nhảy về cuối hàng?
```

```hint
`collections.OrderedDict` có `move_to_end(key)` và `popitem(last=False)` để bỏ mục đầu hàng.
```

````solution
```python
from collections import OrderedDict


class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.muc: OrderedDict = OrderedDict()    # đầu hàng: lâu chưa dùng

    def get(self, key):
        if key not in self.muc:
            return -1
        self.muc.move_to_end(key)                # vừa dùng nên về cuối hàng
        return self.muc[key]

    def put(self, key, value) -> None:
        self.muc[key] = value
        self.muc.move_to_end(key)
        if len(self.muc) > self.capacity:
            self.muc.popitem(last=False)         # bỏ mục ở đầu hàng
```

Người phỏng vấn thường hỏi tiếp: không có `OrderedDict` thì sao? Câu trả lời là dict trỏ vào một **danh sách liên kết hai chiều**, và bên trong `OrderedDict` cũng gần như vậy.

Hệ thống phục vụ mô hình dùng LRU để nhớ kết quả của những câu hỏi lặp lại, khỏi chạy mô hình lần nữa.
````
