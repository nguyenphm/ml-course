---
title: Đổi độ C sang độ F
level: dễ
track: python-co-ban
lesson: python-dieu-kien-va-vong-lap
minutes: 8
---

Bạn sắp đi Mỹ, dự báo thời tiết ở đó dùng độ F. Viết hàm `doi_nhiet_do(do, don_vi)`:

- `don_vi` là `"C"`: `do` đang là độ C, trả về độ F.
- `don_vi` là `"F"`: `do` đang là độ F, trả về độ C.

Công thức: $F = C \times 1{,}8 + 32$. Kết quả làm tròn 1 chữ số lẻ.

Ví dụ `doi_nhiet_do(37, "C")` trả về `98.6`.

```starter
def doi_nhiet_do(do: float, don_vi: str) -> float:
    # Viết code của bạn ở đây
    ...
```

```tests
case(doi_nhiet_do, 37, "C", expected=98.6)
case(doi_nhiet_do, 32, "F", expected=0.0)
case(doi_nhiet_do, -40, "C", expected=-40.0)
case(doi_nhiet_do, 100, "F", expected=37.8, hidden=True)
```

```hint
Từ $F = C \times 1{,}8 + 32$, hãy chuyển vế để tìm $C$: trừ 32 trước rồi mới chia cho 1,8.
```

````solution
```python
def doi_nhiet_do(do: float, don_vi: str) -> float:
    if don_vi == "C":
        ket_qua = do * 1.8 + 32
    else:
        ket_qua = (do - 32) / 1.8       # nhớ dấu ngoặc
    return round(ket_qua, 1)
```

Lỗi hay gặp là viết `do - 32 / 1.8`. Phép chia được làm trước, nên máy tính `32 / 1.8` rồi mới trừ.

Một chi tiết vui: âm 40 độ là chỗ hai thang đo gặp nhau.
````
