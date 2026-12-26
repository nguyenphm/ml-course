---
title: Mỗi khách phải chờ bao lâu?
level: dễ
track: toan-ung-dung
lesson: phan-phoi-xac-suat
minutes: 10
---

Quán có một người pha. Khách thứ `i` tới lúc `toi[i]` (tăng dần) và cần `pha[i]` phút để làm xong. Ai tới trước làm trước. Viết `thoi_gian_cho(toi, pha)` trả về list số phút mỗi khách đứng chờ **trước khi** tới lượt.

```example
thoi_gian_cho([0, 1, 5], [3, 3, 3])
# → [0, 2, 1]
```

```starter
def thoi_gian_cho(toi: list[float], pha: list[float]) -> list[float]:
    ...
```

```tests
case(thoi_gian_cho, [0, 1, 5], [3, 3, 3], expected=[0, 2, 1], label="khách sau chờ khách trước")
case(thoi_gian_cho, [0, 2, 4, 6], [1, 1, 1, 1], expected=[0, 0, 0, 0], label="tới thưa thì không ai phải chờ")
case(thoi_gian_cho, [0, 0, 0], [2, 3, 4], expected=[0, 2, 5], label="ba người cùng tới")
case(thoi_gian_cho, [], [], expected=[], label="chưa có khách nào")
case(thoi_gian_cho, [1.5, 2, 9], [4, 0.5, 1], expected=[0, 3.5, 0], tol=1e-9, label="người pha được nghỉ rồi mới có khách", hidden=True)
```

```hint
Chỉ cần nhớ một con số: lúc người pha rảnh tay.
```

````solution
```python
def thoi_gian_cho(toi: list[float], pha: list[float]) -> list[float]:
    cho, ranh = [], 0
    for luc, lam in zip(toi, pha):
        bat_dau = max(luc, ranh)      # phải đợi cả khách lẫn người pha
        cho.append(bat_dau - luc)
        ranh = bat_dau + lam
    return cho
```

Thử ghép với bài học: sinh khoảng cách giữa các khách bằng phân phối mũ, trung bình 3 phút một người, mỗi ly pha đúng 2,7 phút. Người pha vẫn có 10% thời gian rảnh, vậy mà khách phải chờ trung bình khoảng 12 phút.
````
