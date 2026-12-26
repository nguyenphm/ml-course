---
title: Thuật toán Metropolis
level: vừa
track: toan-ung-dung
lesson: monte-carlo-va-chuoi-markov
minutes: 20
---

Viết `metropolis(log_p, x0, buoc, u)` chạy một chuỗi Metropolis trên số thực. Để chấm được, mọi số ngẫu nhiên đã rút sẵn:

- `log_p(x)`: log của mật độ đích, chưa chia mẫu số.
- `buoc[i]`: độ dời đề xuất ở bước thứ `i`, chỗ mới là chỗ hiện tại cộng `buoc[i]`.
- `u[i]`: số ngẫu nhiên trong khoảng (0, 1) để quyết định nhận hay không. Nhận khi `u[i]` **nhỏ hơn** $p(x') / p(x)$.

Trả về danh sách vị trí **sau mỗi bước**. Bị từ chối thì chỗ cũ vẫn được ghi thêm một lần.

```example
metropolis(lambda x: -x * x / 2, 0.0, [1.0, 1.0, -0.5, 2.0], [0.5, 0.9, 0.99, 0.01])
# → [1.0, 1.0, 0.5, 2.5]
```

```starter
def metropolis(log_p, x0: float, buoc: list[float],
               u: list[float]) -> list[float]:
    ...
```

```tests
case(metropolis, lambda x: -x * x / 2, 0.0, [1.0, 1.0, -0.5, 2.0], [0.5, 0.9, 0.99, 0.01], expected=[1.0, 1.0, 0.5, 2.5], tol=1e-9)
case(metropolis, lambda x: -x * x / 2, 3.0, [-1.0, -1.0, -1.0], [0.999, 0.999, 0.999], expected=[2.0, 1.0, 0.0], tol=1e-9, label="đi lên thì lúc nào cũng nhận")
case(metropolis, lambda x: -abs(x), 0.0, [5.0, 5.0, 5.0], [0.5, 0.5, 0.5], expected=[0.0, 0.0, 0.0], tol=1e-9, label="từ chối thì ghi lại chỗ cũ")
case(metropolis, lambda x: 0.0, 0.0, [], [], expected=[], label="không đi bước nào")
case(metropolis, lambda x: -x * x * 500, 40.0, [-1.0, 0.5, 1.0], [0.5, 0.5, 0.5], expected=[39.0, 39.0, 39.0], tol=1e-9, label="mật độ nhỏ tới mức exp(log_p) bằng 0", hidden=True)
```

```hint
So sánh trên thang log: nhận khi `math.log(u) < log_p(moi) - log_p(cu)`. Lấy `exp` của từng mật độ rồi mới chia thì có lúc thành 0 chia 0.
```

````solution
```python
import math


def metropolis(log_p, x0: float, buoc: list[float],
               u: list[float]) -> list[float]:
    x, cao, duong = x0, log_p(x0), []
    for dx, ngau in zip(buoc, u):
        moi = x + dx
        cao_moi = log_p(moi)
        if math.log(ngau) < cao_moi - cao:
            x, cao = moi, cao_moi
        duong.append(x)
    return duong
```

Giữ lại `cao` để mỗi bước chỉ gọi `log_p` một lần. Trong thực tế, `log_p` phải đi qua toàn bộ dữ liệu, nên gọi thừa một lần là chậm gấp đôi.
````
