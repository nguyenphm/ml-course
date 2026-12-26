---
title: Khởi động rồi hạ dần
level: dễ
track: deep-learning
lesson: huan-luyen-mang-sau
minutes: 15
---

Lịch learning rate phổ biến nhất khi huấn luyện transformer: tăng đều từ 0 lên `lr` trong `am` bước đầu, rồi hạ theo nửa đường cosine từ `lr` xuống `day` ở bước cuối.

Viết `toc_do(buoc, tong, am, lr, day)`:

- Nếu `buoc < am`: trả về `lr * (buoc + 1) / am`.
- Ngược lại, đặt $p = \dfrac{\text{buoc} - \text{am}}{\text{tong} - 1 - \text{am}}$, đi từ 0 tới 1, rồi trả về $\text{day} + \dfrac{\text{lr} - \text{day}}{2} \bigl(1 + \cos(\pi p)\bigr)$.
- `buoc` vượt quá `tong - 1` thì trả về `day`.

```example
[round(toc_do(b, 10, 2, 1.0, 0.0), 2) for b in range(10)]
# → [0.5, 1.0, 1.0, 0.95, 0.81, 0.61, 0.39, 0.19, 0.05, 0.0]
```

```starter
import math


def toc_do(buoc: int, tong: int, am: int, lr: float, day: float) -> float:
    ...
```

```tests
case(toc_do, 0, 10, 2, 1.0, 0.0, expected=0.5, tol=1e-9)
case(toc_do, 1, 10, 2, 1.0, 0.0, expected=1.0, tol=1e-9, label="bước cuối của đoạn khởi động")
case(toc_do, 9, 10, 2, 1.0, 0.0, expected=0.0, tol=1e-9, label="bước cuối cùng")
case(toc_do, 100, 10, 2, 1.0, 0.1, expected=0.1, tol=1e-9, label="chạy lố số bước")
case(toc_do, 0, 11, 0, 2.0, 0.0, expected=2.0, tol=1e-9, label="không khởi động")
case(toc_do, 5, 11, 0, 2.0, 1.0, expected=1.5, tol=1e-9, label="đúng giữa đường")
case(toc_do, 55_000, 100_001, 10_000, 3e-4, 3e-5, expected=1.65e-4, tol=1e-9, label="một lần huấn luyện dài", hidden=True)
```

```hint
Dùng `min(p, 1)` để những bước vượt quá tự rơi về đáy, vì $\cos \pi = -1$.
```

````solution
```python
import math


def toc_do(buoc: int, tong: int, am: int, lr: float, day: float) -> float:
    if buoc < am:
        return lr * (buoc + 1) / am
    p = min((buoc - am) / max(tong - 1 - am, 1), 1)
    return day + (lr - day) / 2 * (1 + math.cos(math.pi * p))
```

Vì sao phải khởi động? Lúc đầu trọng số còn ngẫu nhiên, gradient to và chỉ lung tung, lại thêm Adam chưa kịp ước lượng độ lớn của gradient. Bước dài ngay lúc đó dễ làm hỏng những thứ khó sửa.

Cosine thì hạ chậm ở hai đầu và nhanh ở giữa: đi bước dài khá lâu, rồi có một đoạn cuối bước rất ngắn để ổn định.
````
