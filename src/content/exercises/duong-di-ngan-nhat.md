---
title: Tin nhắn lan tới mọi máy
level: khó
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 30
source: Network Delay Time <https://leetcode.com/problems/network-delay-time/>
---

Mạng có `n` máy, đánh số từ 0. Mỗi đường truyền `(u, v, t)` cho phép gửi tin từ `u` sang `v` (một chiều) mất `t` mili giây. Phát tin từ máy `nguon`, máy nào nhận được thì lập tức chuyển tiếp.

Trả về thời điểm mọi máy đều đã nhận được tin, hoặc `-1` nếu có máy không bao giờ nhận được.

```starter
def network_delay(n: int, duong: list[tuple], nguon: int) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
case(network_delay, 4, [(1, 0, 1), (1, 2, 1), (2, 3, 1)], 1, expected=2)
case(network_delay, 2, [(0, 1, 5)], 1, expected=-1)
case(network_delay, 3, [(0, 1, 10), (0, 2, 1), (2, 1, 2)], 0, expected=3)
case(network_delay, 1, [], 0, expected=0)
case(network_delay, 20_000, [(i, i + 1, 1) for i in range(19_999)] + [(0, i, 30_000 - i) for i in range(1, 20_000)], 0, expected=15_000, label="network_delay(20.000 máy)")
```

```hint
Luôn xử lý máy có thời điểm nhận **sớm nhất** trong số chưa chốt. Vì thời gian không âm, không còn đường nào khác tới nó sớm hơn được.
```

```hint
Dùng heap chứa các cặp `(thời điểm, máy)`. Một máy có thể nằm trong heap nhiều lần, chỉ lần lấy ra đầu tiên là đúng.
```

````solution
```python
import heapq


def network_delay(n: int, duong: list[tuple], nguon: int) -> int:
    ke: list[list[tuple[int, int]]] = [[] for _ in range(n)]
    for u, v, t in duong:
        ke[u].append((v, t))
    nhan: dict[int, int] = {}              # máy -> thời điểm nhận sớm nhất
    cho = [(0, nguon)]
    while cho:
        luc, u = heapq.heappop(cho)
        if u in nhan:
            continue                       # đã chốt bằng đường nhanh hơn
        nhan[u] = luc
        for v, t in ke[u]:
            if v not in nhan:
                heapq.heappush(cho, (luc + t, v))
    return max(nhan.values()) if len(nhan) == n else -1
```

Đây là thuật toán **Dijkstra**. Bản đồ trên điện thoại tìm đường bằng biến thể của nó, với `t` là số phút dự đoán bằng mô hình ML.

Thuật toán chỉ đúng khi mọi `t` không âm. Có cạnh âm thì lập luận "không còn đường nào sớm hơn" sụp đổ.
````
