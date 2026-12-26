---
title: Đặt bao nhiêu thì ít tiếc nhất
level: dễ
track: toan-ung-dung
lesson: suy-luan-bayes
minutes: 15
---

Bạn đã mô phỏng số khách của ngày mai nhiều lần, được danh sách `mau`. Mỗi món vốn `von`, bán giá `gia`, ế thì bỏ. Viết `dat_hang(mau, gia, von)` trả về số lượng nguyên cho **lãi trung bình cao nhất** trên các lần mô phỏng. Nhiều số lượng cùng lãi thì lấy số nhỏ nhất.

Lãi của một lần mô phỏng có $m$ khách khi đặt $q$ món là $\mathrm{gia} \cdot \min(m, q) - \mathrm{von} \cdot q$.

```example
dat_hang([12, 18, 15, 9, 20], 25, 10)
# → 15
```

```starter
def dat_hang(mau: list[int], gia: float, von: float) -> int:
    ...
```

```tests
case(dat_hang, [12, 18, 15, 9, 20], 25, 10, expected=15)
case(dat_hang, [12, 18, 15, 9, 20], 25, 20, expected=9, label="vốn cao thì đặt dè dặt")
case(dat_hang, [12, 18, 15, 9, 20], 25, 2, expected=20, label="vốn rẻ thì cứ làm dư")
case(dat_hang, [3, 8], 10, 12, expected=0, label="vốn cao hơn giá bán thì đừng bán")
case(dat_hang, [10, 20], 10, 5, expected=10, label="lãi bằng nhau thì lấy số nhỏ")
case(dat_hang, [0, 0, 0, 7], 10, 5, expected=0, label="ba trên bốn ngày không có khách", hidden=True)
```

```hint
Cách thẳng nhất: thử mọi `q` từ 0 tới số khách lớn nhất. Đặt nhiều hơn số đó thì chắc chắn ế.
```

````solution
```python
def dat_hang(mau: list[int], gia: float, von: float) -> int:
    def lai(q: int) -> float:
        return sum(gia * min(m, q) - von * q for m in mau)

    # so theo lãi trước, lãi bằng nhau thì -q lớn hơn (tức q nhỏ hơn) thắng
    return max(range(max(mau) + 1), key=lambda q: (lai(q), -q))
```

Có thể làm nhanh hơn nhiều: sắp xếp `mau` rồi lấy phân vị $(\mathrm{gia} - \mathrm{von}) / \mathrm{gia}$, đúng như công thức trong bài học. Cách thử hết ở đây là để bạn tự thấy hai cách ra cùng một số.
````
