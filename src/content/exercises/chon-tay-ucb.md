---
title: Chọn tay bằng UCB
level: vừa
track: ml-tu-dau
lesson: hoc-tang-cuong
minutes: 20
---

Shop có vài tấm ảnh bìa và chưa biết tấm nào được bấm nhiều nhất. Mỗi khách ghé thì máy phải chọn đúng một tấm. Chiến lược **UCB** chọn tấm có "điểm lạc quan" cao nhất: tỉ lệ bấm đang thấy, cộng một phần thưởng cho sự thiếu hiểu biết.

$$
u_a = \frac{s_a}{n_a} + c \sqrt{ \frac{\log t}{n_a} }
$$

- $n_a$: số lần đã hiện tấm $a$. $s_a$: tổng số lượt bấm của tấm đó. $t$: số lượt tính tới giờ, cho sẵn trong tham số `t`. $c$: hệ số tò mò.

Viết `chon_tay(dem, tong, t, c)`:

- `dem` là list các $n_a$, `tong` là list các $s_a$, dài bằng nhau.
- Tấm nào chưa hiện lần nào thì được chọn ngay. Có nhiều tấm như vậy thì chọn tấm có vị trí nhỏ nhất.
- Nếu tấm nào cũng đã hiện, trả về vị trí của tấm có $u_a$ lớn nhất. Bằng nhau thì lấy vị trí nhỏ nhất.

```example
# chỉ nhìn tỉ lệ bấm
chon_tay([100, 5], [60, 2], 105, 0.0)
# → 0
# tò mò hơn thì thử tấm ít được hiện
chon_tay([100, 5], [60, 2], 105, 0.5)
# → 1
```

```starter
import math


def chon_tay(dem: list[int], tong: list[float], t: int, c: float) -> int:
    ...
```

```tests
case(chon_tay, [100, 5], [60, 2], 105, 0.0, expected=0, label="Không tò mò thì chọn tỉ lệ cao nhất")
case(chon_tay, [100, 5], [60, 2], 105, 0.5, expected=1, label="Tò mò thì chọn tay ít thử")
case(chon_tay, [10, 10, 0], [5, 9, 0], 20, 1.0, expected=2, label="Tay chưa thử được ưu tiên")
case(chon_tay, [10, 0, 0], [5, 0, 0], 10, 1.0, expected=1, label="Hai tay chưa thử")
case(chon_tay, [4, 4], [2, 2], 8, 1.0, expected=0, label="Bằng điểm nhau")
case(chon_tay, [1000, 50, 200], [90, 3, 16], 1250, 0.2, expected=1, hidden=True)
case(chon_tay, [1000, 50, 200], [90, 3, 16], 1250, 0.05, expected=0, hidden=True)
```

```hint
Xử lý tay chưa thử trước, nếu không phép chia cho 0 sẽ báo lỗi.
```

```hint
`diem.index(max(diem))` trả về vị trí đầu tiên của số lớn nhất, đúng luật khi bằng nhau.
```

````solution
```python
import math


def chon_tay(dem: list[int], tong: list[float], t: int, c: float) -> int:
    if 0 in dem:
        return dem.index(0)  # vị trí đầu tiên chưa thử
    diem = [s / n + c * math.sqrt(math.log(t) / n)
            for n, s in zip(dem, tong)]
    return diem.index(max(diem))
```

Hãy nhìn hai ví dụ trong đề. Tấm đầu có tỉ lệ bấm 60% sau 100 lần hiện, tấm sau 40% nhưng mới hiện 5 lần. Với $c = 0$ máy không bao giờ quay lại tấm sau. Với $c = 0{,}5$, phần cộng của tấm sau lớn gấp $\sqrt{20} \approx 4{,}5$ lần tấm trước, nên nó được thử thêm.

Vì $\log t$ cứ tăng (dù rất chậm) còn $n_a$ của tay bị bỏ quên thì đứng yên, sớm muộn tay đó cũng được ghé lại. Đó là điều mà chiến lược "thử vài lần rồi chốt" không có.
````
