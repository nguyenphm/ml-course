---
title: Tính tiền xăng
level: dễ
track: python-co-ban
lesson: python-bien-va-kieu-du-lieu
minutes: 5
---

Cuối tuần bạn chạy xe máy về quê và muốn biết trước hết bao nhiêu tiền xăng.

Viết hàm `tien_xang(km, lit, gia)` trả về số tiền, làm tròn tới đồng.

| Tham số | Kiểu | Ý nghĩa |
|---|---|---|
| `km` | `float` | quãng đường, tính bằng km |
| `lit` | `float` | số lít xăng xe dùng cho **mỗi 100 km** |
| `gia` | `int` | giá một lít xăng, tính bằng đồng |

Ví dụ: chạy 150 km, xe ăn 2 lít mỗi 100 km, xăng 20.000 đồng một lít. Quãng đường gấp 1,5 lần 100 km nên cần 3 lít, hết 60.000 đồng.

Lần đầu gặp khung có `def` và `return`? Xem [cách đọc đề bài tập code](/lesson/python-bien-va-kieu-du-lieu?muc=doc-de-bai-tap-code).

```starter
def tien_xang(km: float, lit: float, gia: int) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
case(tien_xang, 150, 2, 20_000, expected=60_000)
case(tien_xang, 100, 1.8, 21_000, expected=37_800)
case(tien_xang, 0, 2, 20_000, expected=0)
case(tien_xang, 37, 1.9, 20_550, expected=14_447, label="37 km, phải làm tròn")
case(tien_xang, 1_700, 2.2, 19_900, expected=744_260, hidden=True)
```

```hint
Tính số lít cần dùng trước và cất vào một biến, rồi mới nhân với giá.
```

```hint
`round(x)` làm tròn `x` tới số nguyên gần nhất.
```

````solution
```python
def tien_xang(km: float, lit: float, gia: int) -> int:
    so_lit = km / 100 * lit      # 150 km thì gấp 1,5 lần 100 km
    return round(so_lit * gia)
```

Gộp thành một dòng `return round(km / 100 * lit * gia)` cũng đúng. Bản hai dòng có lợi khi kết quả sai: chèn `print(so_lit)` vào giữa rồi bấm **Chạy thử** là biết ngay sai ở số lít hay ở số tiền.

Lỗi hay gặp là quên chia cho 100, vì đề cho số lít của mỗi 100 km chứ không phải mỗi km. Gặp kết quả to bất thường, 6 triệu đồng tiền xăng cho 150 km, thì nghi ngay tới đơn vị.
````
