---
title: Bao lâu thì gấp đôi?
level: dễ
track: toan-ung-dung
lesson: toan-pho-thong-cho-ml
minutes: 15
---

Mỗi kỳ, một đại lượng tăng thêm `r` phần của chính nó. Tiền gửi 6% một năm thì `r = 0.06`. Dữ liệu log tăng 25% mỗi tháng thì `r = 0.25`.

Viết `ky_gap(r, lan)` trả về số kỳ **nguyên** ít nhất để đại lượng đạt ít nhất `lan` lần ban đầu.

```example
ky_gap(0.06, 2)
# → 12
```

Sau 11 năm tiền mới được 1,898 lần, sau 12 năm được 2,012 lần.

```starter
def ky_gap(r: float, lan: float) -> int:
    ...
```

```tests
case(ky_gap, 0.06, 2, expected=12)
case(ky_gap, 1.0, 8, expected=3, label="mỗi kỳ gấp đôi, tròn 3 kỳ")
case(ky_gap, 0.25, 10, expected=11)
case(ky_gap, 0.5, 1, expected=0, label="đã đủ từ đầu")
case(ky_gap, 1.0, 9, expected=4, label="quá 8 lần một chút")
case(ky_gap, 4.0, 125, expected=3, label="5 × 5 × 5 đúng bằng 125")
case(ky_gap, 0.0001, 1_000_000, expected=138_163, label="tăng rất chậm", hidden=True)
```

```hint
Sau `n` kỳ, đại lượng gấp $(1 + r)^n$ lần. Bạn cần $n$ nhỏ nhất để $(1 + r)^n \ge$ `lan`. Lấy logarit hai vế.
```

```hint
$n \ge \dfrac{\log(\text{lan})}{\log(1 + r)}$. Làm tròn **lên**. Coi chừng sai số: `math.log(125) / math.log(5)` ra `3.0000000000000004`, làm tròn lên thành 4.
```

````solution
```python
import math


def ky_gap(r: float, lan: float) -> int:
    n = math.ceil(math.log(lan) / math.log1p(r) - 1e-9)
    return max(n, 0)
```

`math.log1p(r)` là $\log(1 + r)$ tính chính xác hơn khi `r` rất nhỏ. Bớt đi `1e-9` để số nguyên tròn trịa không bị `ceil` đẩy lên thêm một.

Có một mẹo nhẩm nên thuộc, **quy tắc 70**: tăng $p\%$ mỗi kỳ thì mất khoảng $70 / p$ kỳ để gấp đôi. Tăng 6% thì chừng 12 kỳ, tăng 25% mỗi tháng thì chừng ba tháng. Nghe đồng nghiệp nói "dữ liệu tăng 10% mỗi tháng, chưa cần lo", bạn sẽ biết ngay chừng bảy tháng nữa ổ cứng phải gấp đôi.
````
