---
title: Cần bao nhiêu khách?
level: vừa
track: mle
lesson: thiet-ke-he-thong-ml
minutes: 12
---

Trước khi chạy A/B test phải biết cần bao nhiêu khách mỗi nhóm. Viết `co_mau(p1, p2)` cho kiểm định hai phía với α = 5%, power 80%, làm tròn **lên**:

$$
n = \frac{(1{,}96 + 0{,}8416)^2\,[p_1(1 - p_1) + p_2(1 - p_2)]}{(p_1 - p_2)^2}
$$

Hai tỉ lệ bằng nhau thì ném `ValueError`.

```starter
import math


def co_mau(p1: float, p2: float) -> int:
    ...
```

```tests
case(co_mau, 0.10, 0.12, expected=3839)
case(co_mau, 0.10, 0.20, expected=197)
case(co_mau, 0.12, 0.10, expected=3839, label="đổi chỗ hai tỉ lệ")
case(co_mau, 0.1, 0.1, raises=ValueError)
case(lambda: co_mau(0.10, 0.11) / co_mau(0.10, 0.12), check=lambda r: 3.7 < r < 4.0 or f"tỉ số là {r:.2f}", label="chênh lệch nhỏ đi một nửa thì cần gấp gần 4 lần khách", hidden=True)
```

```hint
`math.ceil` làm tròn lên.
```

````solution
```python
import math


def co_mau(p1: float, p2: float) -> int:
    if p1 == p2:
        raise ValueError("Hai tỉ lệ phải khác nhau")
    phuong_sai = p1 * (1 - p1) + p2 * (1 - p2)
    return math.ceil((1.96 + 0.8416) ** 2 * phuong_sai / (p1 - p2) ** 2)
```

Làm tròn **lên**, vì thiếu một khách là power tụt xuống dưới 80%. Thứ quyết định nhất là chênh lệch: nó nằm ở mẫu số và được bình phương, nên muốn thấy chênh lệch nhỏ bằng một nửa thì cần khoảng bốn lần số khách.

Lỗi hay gặp là hiểu kết quả là tổng số khách. Đây là số khách của **mỗi nhóm**: đi từ 10% lên 12% cần 3.839 khách mỗi nhóm, tức là gần 7.700 khách.
````
