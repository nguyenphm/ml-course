---
title: Điểm lạ của isolation forest
level: vừa
track: ml-tu-dau
lesson: phat-hien-bat-thuong
minutes: 20
---

Dữ liệu chỉ có một cột. Mỗi "cây" là một danh sách ngưỡng đã bốc sẵn, dùng lần lượt từ trái sang phải để cô lập phần tử `x[i]`:

- Ngưỡng `t` chia các phần tử còn lại thành hai bên: `< t` và `>= t`.
- Nếu một bên rỗng thì ngưỡng đó vô ích: bỏ qua, **không** đếm.
- Ngược lại đếm thêm 1 và chỉ giữ lại bên có `x[i]`.
- Dừng khi chỉ còn một phần tử, hoặc khi hết ngưỡng.

Gọi $\bar{h}$ là số lần chia trung bình trên các cây và $m$ là số phần tử của `x`. Viết `diem_co_lap(x, i, cac_cay)` trả về

$$
s = 2^{-\bar{h} / c(m)},
\qquad
c(m) = 2\sum_{j=1}^{m-1}\frac{1}{j} - \frac{2(m-1)}{m}
$$

```example
diem_co_lap([1, 2, 3, 10], 3, [[6, 2]])
# → 0.7262
```

Ngưỡng 6 tách ngay được số 10, nên $\bar{h} = 1$. Với $c(4) \approx 2{,}1667$ thì $s = 2^{-1 / 2{,}1667} \approx 0{,}7262$.

```starter
def diem_co_lap(x: list[float], i: int, cac_cay: list[list]) -> float:
    ...
```

```tests
case(diem_co_lap, [1, 2, 3, 10], 3, [[6, 2]], expected=0.7262114, tol=1e-5)
case(diem_co_lap, [1, 2, 3, 10], 1, [[6, 1.5, 2.5]], expected=0.3829916, tol=1e-5, label="số 2 đứng giữa, phải chia 3 lần")
case(diem_co_lap, [1, 2, 3, 10], 1, [[20, 6, 0, 1.5, 2.5]], expected=0.3829916, tol=1e-5, label="ngưỡng vô ích không được đếm")
case(diem_co_lap, [1, 2, 3, 10], 3, [[6], [2.5, 9]], expected=0.6188631, tol=1e-5, label="trung bình trên hai cây")
case(diem_co_lap, [5, 5, 5, 8], 0, [[6, 5, 7]], expected=0.7262114, tol=1e-5, label="trùng nhau thì chia tới khi hết ngưỡng", hidden=True)
```

```hint
Trong vòng lặp ngưỡng, giữ một list `con` gồm các phần tử còn lại. Tách thành `trai` và `phai` rồi kiểm tra bên nào rỗng.
```

```hint
Nhớ dừng ngay khi `len(con) == 1`, nếu không những ngưỡng sau có thể vẫn được xét. Với một phần tử thì mọi ngưỡng đều có một bên rỗng nên kết quả vẫn đúng, chỉ chậm hơn.
```

````solution
```python
def diem_co_lap(x: list[float], i: int, cac_cay: list[list]) -> float:
    m = len(x)
    c = 2 * sum(1 / j for j in range(1, m)) - 2 * (m - 1) / m
    tong = 0
    for cay in cac_cay:
        con = list(x)
        for t in cay:
            if len(con) == 1:
                break
            trai = [v for v in con if v < t]
            phai = [v for v in con if v >= t]
            if not trai or not phai:
                continue
            con = trai if x[i] < t else phai
            tong += 1
    return 2 ** (-(tong / len(cac_cay)) / c)
```

Cây thật bốc ngưỡng giữa giá trị nhỏ nhất và lớn nhất của phần còn lại, nên không có ngưỡng vô ích. Ở đây ngưỡng được cho sẵn để kết quả không phụ thuộc may rủi.
````
