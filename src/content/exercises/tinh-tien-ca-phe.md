---
title: Tính tiền cà phê
level: dễ
track: python-co-ban
lesson: python-ham-file-va-class
minutes: 5
---

Quán bán cà phê đồng giá. Mua từ 5 ly trở lên thì được giảm 10% trên tổng tiền.

Viết hàm `tinh_tien(so_ly, gia)` trả về số tiền phải trả.

| Tham số | Kiểu | Ý nghĩa |
|---|---|---|
| `so_ly` | `int` | số ly mua, có thể bằng 0 |
| `gia` | `int` | giá một ly, tính bằng đồng |

Ví dụ: 2 ly giá 25.000 đồng thì trả 50.000 đồng. 5 ly thì tổng là 125.000 đồng, giảm 10% còn 112.500 đồng.

```starter
def tinh_tien(so_ly: int, gia: int) -> float:
    # Viết code của bạn ở đây
    ...
```

```tests
case(tinh_tien, 2, 25_000, expected=50_000)
case(tinh_tien, 5, 25_000, expected=112_500)
case(tinh_tien, 4, 30_000, expected=120_000)
case(tinh_tien, 0, 25_000, expected=0)
case(tinh_tien, 10, 18_000, expected=162_000, hidden=True)
```

```hint
Tính tổng trước, cất vào một biến. Sau đó mới xét điều kiện `so_ly >= 5`.
```

```hint
Giảm 10% nghĩa là còn phải trả 90%, tức là nhân tổng với `0.9`.
```

````solution
```python
def tinh_tien(so_ly: int, gia: int) -> float:
    tong = so_ly * gia
    if so_ly >= 5:          # "từ 5 ly trở lên" gồm cả số 5
        tong = tong * 0.9
    return tong
```

Lỗi hay gặp nhất là viết `so_ly > 5`: khi đó mua đúng 5 ly lại không được giảm. Với những bài có mốc như thế này, hãy luôn thử đúng giá trị ở mốc.
````
