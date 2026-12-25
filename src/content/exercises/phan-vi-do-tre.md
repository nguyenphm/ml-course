---
title: Độ trễ p50, p95, p99
level: dễ
track: mle
lesson: giam-sat-va-drift
minutes: 10
---

Trung bình che mất những người dùng phải chờ lâu. Viết `do_tre(ms, q)` trả về phân vị `q` theo cách "hạng gần nhất": xếp tăng dần rồi lấy phần tử thứ $\lceil q \cdot n / 100 \rceil$ (đếm từ 1). `q = 0` thì lấy phần tử nhỏ nhất. List rỗng thì ném `ValueError`.

```starter
import math


def do_tre(ms: list[float], q: int) -> float:
    ...
```

```tests
case(do_tre, [10, 20, 30, 40], 50, expected=20)
case(do_tre, list(range(1, 101)), 99, expected=99)
case(do_tre, [5, 1, 900, 3, 4], 95, expected=900, label="một yêu cầu rất chậm lộ ra ở p95")
case(do_tre, [], 50, raises=ValueError)
case(do_tre, [7, 3], 0, expected=3, hidden=True)
case(do_tre, [7, 3], 100, expected=7, hidden=True)
```

```hint
Vị trí trong list đếm từ 0, nên trừ 1 và không để nhỏ hơn 0.
```

````solution
```python
import math


def do_tre(ms: list[float], q: int) -> float:
    if not ms:
        raise ValueError("Chưa có số đo nào")
    hang = max(1, math.ceil(q * len(ms) / 100))
    return sorted(ms)[hang - 1]
```

Một trang web gọi 20 dịch vụ, mỗi dịch vụ có 1% lần gọi bị chậm. Xác suất người dùng gặp ít nhất một lần chậm là $1 - 0{,}99^{20} \approx 18\%$. Đó là lý do người ta theo dõi p99.
````
