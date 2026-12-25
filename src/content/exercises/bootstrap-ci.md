---
title: Khoảng tin cậy bằng bootstrap
level: vừa
track: toan-ung-dung
lesson: thong-ke-suy-luan
minutes: 15
---

Bạn có điểm đúng/sai của mô hình trên từng câu hỏi, và muốn biết con số accuracy đáng tin tới đâu. Viết `bootstrap(x, thong_ke, lan, rng)`:

1. Lấy mẫu có hoàn lại `lan` lần, mỗi lần đủ `n` phần tử.
2. Tính `thong_ke` trên mỗi mẫu.
3. Trả về phân vị 2,5% và 97,5% của các kết quả đó.

```example
x = np.array([1.0] * 80 + [0.0] * 20)     # 80 câu đúng, 20 câu sai
bootstrap(x, np.mean, 3000, np.random.default_rng(0))
# → khoảng (0.72, 0.88)
```

```starter
import numpy as np


def bootstrap(x: np.ndarray, thong_ke, lan: int, rng) -> tuple:
    ...
```

```tests
import numpy as np
_dung = np.array([1.0] * 80 + [0.0] * 20)
def _gan(a, b, sai):
    def kiem_tra(kq):
        return (abs(kq[0] - a) < sai and abs(kq[1] - b) < sai) or f"nhận được ({kq[0]:.3f}, {kq[1]:.3f}), cần gần ({a}, {b})"
    return kiem_tra
case(bootstrap, _dung, np.mean, 3000, np.random.default_rng(0), check=_gan(0.72, 0.88, 0.02), label="80 đúng 20 sai, thống kê là trung bình")
case(bootstrap, np.full(50, 7.0), np.mean, 200, np.random.default_rng(0), check=_gan(7, 7, 1e-9), label="mọi giá trị giống nhau")
_x = np.random.default_rng(5).normal(100, 15, 400)
case(bootstrap, _x, np.median, 2000, np.random.default_rng(1), check=lambda k: bool(k[0] < np.median(_x) < k[1] and 1.5 < k[1] - k[0] < 8) or f"nhận được {k}", label="trung vị của 400 số", hidden=True)
```

```hint
Một mẫu bootstrap: `x[rng.integers(0, n, n)]`.
```

````solution
```python
import numpy as np


def bootstrap(x: np.ndarray, thong_ke, lan: int, rng) -> tuple:
    n = len(x)
    gia_tri = [thong_ke(x[rng.integers(0, n, n)]) for _ in range(lan)]
    duoi, tren = np.percentile(gia_tri, [2.5, 97.5])
    return float(duoi), float(tren)
```

Accuracy 80% trên 100 câu thật ra là "từ 72% tới 88%". Nhìn khoảng này rồi thì mô hình 82% của người khác không còn đáng ghen tị.
````
