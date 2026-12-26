---
title: Mua gì kèm gì
level: vừa
track: ml-tu-dau
lesson: he-goi-y
minutes: 25
---

Tiệm tạp hóa có một chồng hóa đơn và muốn biết nên xếp món nào cạnh món nào. Mỗi hóa đơn là một list tên món, có khi một món ghi hai lần nhưng vẫn chỉ tính là một.

Viết `mua_kem(hoa_don, it_nhat)` trả về list các bộ `(a, b, do_tin_cay, lift)`:

1. Xét mọi cặp món `a`, `b` khác nhau cùng có mặt trong ít nhất `it_nhat` hóa đơn. Cặp `(a, b)` và cặp `(b, a)` là hai dòng khác nhau.
2. `do_tin_cay` là tỉ lệ hóa đơn có `b` trong số các hóa đơn có `a`. `lift` là độ tin cậy đó chia cho tỉ lệ hóa đơn có `b` trong tất cả hóa đơn. Cả hai làm tròn 3 chữ số.
3. Chỉ giữ các dòng có `lift` sau khi làm tròn lớn hơn 1.
4. Xếp theo `lift` đã làm tròn từ cao xuống thấp, bằng nhau thì theo tên `a`, rồi tên `b`.

```example
hoa_don = [["bánh mì", "pa-tê", "sữa"], ["bánh mì", "pa-tê"],
           ["sữa", "trứng"], ["bánh mì", "trứng"], ["sữa"]]
mua_kem(hoa_don, 2)
# → [("bánh mì", "pa-tê", 0.667, 1.667), ("pa-tê", "bánh mì", 1.0, 1.667)]
```

```starter
def mua_kem(hoa_don: list[list[str]],
            it_nhat: int) -> list[tuple[str, str, float, float]]:
    ...
```

```tests
import random
H = [["bánh mì", "pa-tê", "sữa"], ["bánh mì", "pa-tê"], ["sữa", "trứng"], ["bánh mì", "trứng"], ["sữa"]]
case(mua_kem, H, 2, expected=[("bánh mì", "pa-tê", 0.667, 1.667), ("pa-tê", "bánh mì", 1.0, 1.667)])
case(mua_kem, [["a", "b"], ["a"], ["b"], ["c"]], 1, expected=[], label="lift đúng bằng 1 thì bỏ")
case(mua_kem, [["mì", "mì", "trứng"], ["mì", "trứng"], ["sữa"]], 2, expected=[("mì", "trứng", 1.0, 1.5), ("trứng", "mì", 1.0, 1.5)], label="món ghi hai lần vẫn tính một")
case(mua_kem, [["mì", "trứng"], ["sữa"]], 2, expected=[], label="chưa đủ số hóa đơn")
case(mua_kem, [], 1, expected=[], label="chưa có hóa đơn nào")
rd = random.Random(3)
MON = ["bia", "đậu phộng", "gạo", "muối", "nước mắm", "trứng"]
L = []
for _ in range(80):
    t = [m for m in MON if rd.random() < 0.3]
    if "bia" in t and rd.random() < 0.8 and "đậu phộng" not in t:
        t.append("đậu phộng")
    L.append(t)
def _dung(hd, k):
    n, ra = len(hd), []
    co = {m: {i for i, h in enumerate(hd) if m in h} for m in MON}
    for a in MON:
        for b in MON:
            chung = len(co[a] & co[b])
            if a != b and chung >= k:
                lift = round(chung * n / (len(co[a]) * len(co[b])), 3)
                if lift > 1:
                    ra.append((a, b, round(chung / len(co[a]), 3), lift))
    return sorted(ra, key=lambda r: (-r[3], r[0], r[1]))
case(mua_kem, L, 8, expected=_dung(L, 8), label="80 hóa đơn, 6 món", hidden=True)
```

```hint
Đổi mỗi hóa đơn thành `set` trước. Sau đó đếm hai thứ: mỗi món có mặt trong bao nhiêu hóa đơn, và mỗi cặp món cùng có mặt trong bao nhiêu hóa đơn.
```

```hint
`itertools.permutations(mon, 2)` cho mọi cặp có thứ tự của một hóa đơn. `Counter` cộng dồn chúng rất gọn.
```

````solution
```python
from collections import Counter
from itertools import permutations


def mua_kem(hoa_don: list[list[str]],
            it_nhat: int) -> list[tuple[str, str, float, float]]:
    n = len(hoa_don)
    mot, doi = Counter(), Counter()
    for h in hoa_don:
        mon = set(h)
        mot.update(mon)
        doi.update(permutations(mon, 2))
    ra = []
    for (a, b), chung in doi.items():
        lift = round(chung * n / (mot[a] * mot[b]), 3)
        if chung >= it_nhat and lift > 1:
            ra.append((a, b, round(chung / mot[a], 3), lift))
    return sorted(ra, key=lambda r: (-r[3], r[0], r[1]))
```

Để ý `lift` của `(a, b)` và `(b, a)` luôn bằng nhau, còn độ tin cậy thì không. Ai mua pa-tê cũng mua bánh mì, nhưng chỉ hai phần ba người mua bánh mì lấy thêm pa-tê. Vì vậy hãy đặt lời gợi ý "mua thêm bánh mì?" ở quầy pa-tê, đừng đặt ngược lại.

Ngưỡng `it_nhat` cũng quan trọng. Một cặp món lạ cùng xuất hiện đúng một lần có thể có `lift` rất cao, nhưng đó chỉ là tình cờ.
````
