---
title: Khách còn ở lại
level: vừa
track: ml-tu-dau
lesson: hoi-quy-mo-rong
minutes: 20
---

Quán bán thẻ thành viên. Có khách đã bỏ đi, có khách **vẫn đang dùng** nên ta chỉ biết họ ở lại ít nhất từng ấy tháng. Hãy tính đường Kaplan–Meier.

Viết `kaplan_meier(thang, da_bo)` trả về danh sách cặp `(mốc, phần còn lại)`, chỉ ghi những mốc **có người bỏ đi**, xếp tăng dần. Tại mỗi mốc $t$, nhân phần còn lại với $1 - d/n$, trong đó $d$ là số người bỏ đi đúng lúc $t$, $n$ là số người có số tháng **từ $t$ trở lên**, kể cả người vẫn đang dùng.

```example
kaplan_meier([2, 3, 3, 5, 6], [True, True, False, True, False])
# → [(2, 0.8), (3, 0.6), (5, 0.3)]
```

```starter
def kaplan_meier(thang: list[float],
                 da_bo: list[bool]) -> list[tuple[float, float]]:
    ...
```

```tests
def gon(f, thang, da_bo):
    return [(float(t), round(float(s), 6)) for t, s in f(thang, da_bo)]


case(gon, kaplan_meier, [2, 3, 3, 5, 6], [True, True, False, True, False], expected=[(2.0, 0.8), (3.0, 0.6), (5.0, 0.3)])
case(gon, kaplan_meier, [1, 1, 2, 4], [True] * 4, expected=[(1.0, 0.5), (2.0, 0.25), (4.0, 0.0)], label="ai cũng đã bỏ đi thì chỉ là phép đếm")
case(gon, kaplan_meier, [3, 5], [False, False], expected=[], label="chưa ai bỏ đi")
case(gon, kaplan_meier, [9, 4, 7, 4, 9, 4], [True, True, True, False, False, True], expected=[(4.0, 0.666667), (7.0, 0.444444), (9.0, 0.222222)], label="dữ liệu không xếp sẵn, nhiều người trùng mốc", hidden=True)
case(gon, kaplan_meier, [], [], expected=[], label="không có khách nào", hidden=True)
```

```hint
Các mốc cần xét là tập các số tháng của những người **đã bỏ đi**, xếp tăng dần. Người đang dùng chỉ góp mặt ở mẫu số.
```

````solution
```python
def kaplan_meier(thang: list[float],
                 da_bo: list[bool]) -> list[tuple[float, float]]:
    moc = sorted({t for t, bo in zip(thang, da_bo) if bo})
    con_lai, duong = 1.0, []
    for t in moc:
        n = sum(x >= t for x in thang)
        d = sum(x == t and bo for x, bo in zip(thang, da_bo))
        con_lai *= 1 - d / n
        duong.append((t, con_lai))
    return duong
```

Khách ngừng theo dõi đúng ở tháng 3 vẫn được tính là có mặt ở mốc 3, theo quy ước "bỏ đi trước, ngừng theo dõi sau".

Cách này duyệt lại cả danh sách ở mỗi mốc. Với hàng triệu khách, hãy sắp xếp một lần rồi trừ dần số người còn lại.
````
