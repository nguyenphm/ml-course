---
title: Phương sai trong một lượt đọc
level: vừa
track: toan-ung-dung
lesson: so-thuc-va-on-dinh-so
minutes: 20
---

Cảm biến gửi nhiệt độ về liên tục, bạn không cất được hết, nhưng lúc nào cũng cần biết trung bình và phương sai của mọi số đã nhận. Viết `thong_ke(dong)` đi qua dữ liệu **đúng một lần**, chỉ nhớ ba con số.

Thuật toán Welford, với `tb = m2 = 0` lúc đầu. Khi số thứ $n$ tới:

$$
d = x_n - \bar{x}_{n-1}, \qquad \bar{x}_n = \bar{x}_{n-1} + \frac{d}{n}, \qquad m_2 \leftarrow m_2 + d \, (x_n - \bar{x}_n)
$$

Trả về bộ ba `(n, trung bình, phương sai)`, với phương sai là $m_2 / n$. Dòng rỗng thì trả về `(0, 0.0, 0.0)`.

```example
thong_ke([2.0, 4.0, 4.0, 6.0])
# → (4, 4.0, 2.0)
```

```starter
def thong_ke(dong: list[float]) -> tuple[int, float, float]:
    ...
```

```tests
case(thong_ke, [2.0, 4.0, 4.0, 6.0], expected=(4, 4.0, 2.0), tol=1e-12)
case(thong_ke, [5.0], expected=(1, 5.0, 0.0), tol=1e-12, label="một số thì phương sai bằng 0")
case(thong_ke, [], expected=(0, 0.0, 0.0), label="chưa có số nào")
case(thong_ke, [1e9 + 4, 1e9 + 7, 1e9 + 13, 1e9 + 16], expected=(4, 1000000010.0, 22.5), tol=1e-9, label="trung bình rất lớn, dao động nhỏ")
case(thong_ke, [1e9 + 0.1 * (i % 7) for i in range(7000)], check=lambda r: r[0] == 7000 and abs(r[2] - 0.04) < 1e-6, label="cách lấy hiệu hai trung bình sẽ sai ở đây", hidden=True)
```

```hint
Chú ý tích có hai thừa số khác nhau: `d` tính với trung bình **cũ**, còn `x - tb` tính với trung bình **mới**.
```

````solution
```python
def thong_ke(dong: list[float]) -> tuple[int, float, float]:
    n, tb, m2 = 0, 0.0, 0.0
    for x in dong:
        n += 1
        d = x - tb
        tb += d / n
        m2 += d * (x - tb)
    return n, tb, (m2 / n if n else 0.0)
```

Mỗi bước chỉ cộng thêm những đại lượng cỡ độ lệch, không bao giờ phải trừ hai số khổng lồ cho nhau. Với dữ liệu quanh một tỉ, công thức $\mathbb{E}[X^2] - \mathbb{E}[X]^2$ cho kết quả sai từ chữ số đầu tiên, thậm chí ra số âm.
````
