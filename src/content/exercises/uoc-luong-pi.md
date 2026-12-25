---
title: Tính số pi bằng cách ném phi tiêu
level: dễ
track: toan-ung-dung
lesson: dem-va-xac-suat-co-ban
minutes: 10
---

Ném ngẫu nhiên `n` điểm vào hình vuông cạnh 1. Tỉ lệ điểm rơi vào phần tư hình tròn bán kính 1 là $\pi / 4$. Viết `uoc_luong_pi(n, rng)` trả về ước lượng của $\pi$. Lấy tọa độ bằng `rng.random((n, 2))`.

```example
uoc_luong_pi(100_000, np.random.default_rng(0))
# → khoảng 3.14
```

```starter
import numpy as np


def uoc_luong_pi(n: int, rng) -> float:
    ...
```

```tests
import numpy as np
case(uoc_luong_pi, 100_000, np.random.default_rng(0), check=lambda v: abs(v - np.pi) < 0.02 or f"lệch quá xa: {v}", label="100.000 điểm, sai dưới 0,02")
case(uoc_luong_pi, 100_000, np.random.default_rng(1), check=lambda v: abs(v - np.pi) < 0.02 or f"lệch quá xa: {v}", label="lần ném khác, sai dưới 0,02")
case(uoc_luong_pi, 1, np.random.default_rng(0), check=lambda v: v in (0.0, 4.0) or f"một điểm thì chỉ có thể ra 0 hoặc 4, không phải {v}", label="chỉ 1 điểm", hidden=True)
```

```hint
Điểm $(x, y)$ nằm trong hình tròn khi $x^2 + y^2 \le 1$. Trung bình của một mảng đúng/sai là tỉ lệ đúng.
```

````solution
```python
import numpy as np


def uoc_luong_pi(n: int, rng) -> float:
    diem = rng.random((n, 2))
    return float(4 * ((diem**2).sum(axis=1) <= 1).mean())
```

Muốn thêm một chữ số đúng thì phải ném gấp 100 lần. Monte Carlo hội tụ chậm, nhưng chạy được cả với bài toán vài trăm chiều mà không cách nào khác làm nổi.
````
