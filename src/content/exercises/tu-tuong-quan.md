---
title: Tự tương quan
level: dễ
track: ml-tu-dau
lesson: chuoi-thoi-gian
minutes: 12
---

Viết `acf(y, k_max)` trả về list `[r_1, r_2, ..., r_{k_max}]` với

$$
r_k = \frac{\sum_{t=k+1}^{n} (y_t - \bar{y})(y_{t-k} - \bar{y})}{\sum_{t=1}^{n} (y_t - \bar{y})^2}
$$

- $\bar{y}$ là trung bình của **cả** chuỗi, dùng chung cho mọi $k$.
- Nếu mọi phần tử bằng nhau (mẫu số bằng 0) thì trả về list toàn `0.0`.

```example
acf([1, 2, 1, 2, 1, 2], 2)
# → [-0.8333, 0.6667]
```

```starter
def acf(y: list[float], k_max: int) -> list[float]:
    ...
```

```tests
import math
case(acf, [1, 2, 1, 2, 1, 2], 2, expected=[-5 / 6, 4 / 6], tol=1e-9)
case(acf, [1, 2, 3, 4], 3, expected=[0.25, -0.3, -0.45], tol=1e-9, label="chuỗi tăng đều")
case(acf, [5, 5, 5], 2, expected=[0.0, 0.0], tol=1e-9, label="không đổi thì không chia cho 0")
case(acf, [0, 0, 6] * 4, 3, expected=[-5 / 12, -11 / 24, 0.75], tol=1e-9, label="chu kỳ 3 thì đỉnh ở độ trễ 3")
song = [math.sin(math.pi * t / 6) for t in range(120)]
case(acf, song, 6, expected=[0.8660254, 0.5041667, 0.0144338, -0.4708333, -0.8227241, -0.95], tol=1e-6, label="sóng chu kỳ 12, nửa chu kỳ thì ngược pha", hidden=True)
```

```hint
Trừ trung bình một lần để có `lech`, rồi `zip(lech[k:], lech)` ghép mỗi ngày với ngày cách nó `k` bước.
```

````solution
```python
def acf(y: list[float], k_max: int) -> list[float]:
    tb = sum(y) / len(y)
    lech = [v - tb for v in y]
    mau = sum(v * v for v in lech)
    if mau == 0:
        return [0.0] * k_max
    return [sum(a * b for a, b in zip(lech[k:], lech)) / mau
            for k in range(1, k_max + 1)]
```

Tử số có $n - k$ số hạng còn mẫu có $n$ số hạng, nên $r_k$ tự co dần về 0 khi $k$ lớn. Đó là chủ ý: độ trễ càng xa thì càng ít bằng chứng.
````
