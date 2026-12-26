---
title: Sai phân và cộng ngược
level: dễ
track: ml-tu-dau
lesson: arima-va-du-bao-bang-ml
minutes: 12
---

Mô hình học trên sai phân thì dự báo ra cũng là sai phân. Muốn có số thật phải cộng ngược lại. Viết hai hàm trong một:

`cong_nguoc(y, d_moi, m)` nhận chuỗi đã biết `y`, list các sai phân dự báo `d_moi` với độ trễ `m`, và trả về list các giá trị dự báo. Sai phân được định nghĩa là $d_t = y_t - y_{t-m}$, nên

$$
\hat{y}_{t} = \hat{y}_{t-m} + \hat{d}_t
$$

Khi $t - m$ rơi vào phần chưa biết thì dùng chính giá trị vừa dự báo. `y` có ít nhất `m` phần tử.

```example
cong_nguoc([10, 12], [3, 1, 1], 1)
# → [15, 16, 17]
cong_nguoc([10, 20], [1, 2, 1], 2)
# → [11, 22, 12]
```

```starter
def cong_nguoc(y: list[float], d_moi: list[float], m: int) -> list[float]:
    ...
```

```tests
case(cong_nguoc, [10, 12], [3, 1, 1], 1, expected=[15, 16, 17])
case(cong_nguoc, [10, 20], [1, 2, 1], 2, expected=[11, 22, 12])
case(cong_nguoc, [1, 2, 3, 4, 5, 6, 7], [0] * 9, 7, expected=[1, 2, 3, 4, 5, 6, 7, 1, 2], label="sai phân bằng 0 là chép lại tuần trước")
case(cong_nguoc, [5], [], 1, expected=[], label="không dự báo gì")
case(cong_nguoc, [9, 100, 200], [10, -10, 10, -10, 10], 2, expected=[110, 190, 120, 180, 130], label="chỉ m phần tử cuối là quan trọng", hidden=True)
```

```hint
Chép `y` ra một list mới, mỗi bước thêm vào cuối `z[-m] + d`. Kết quả là phần thêm vào.
```

````solution
```python
def cong_nguoc(y: list[float], d_moi: list[float], m: int) -> list[float]:
    z = list(y)
    for d in d_moi:
        z.append(z[-m] + d)
    return z[len(y):]
```

Với $m = 1$ đây là cộng dồn: sai ở ngày đầu sẽ theo mãi tới ngày cuối. Vì vậy khoảng dự báo của mô hình có sai phân càng xa càng rộng.
````
