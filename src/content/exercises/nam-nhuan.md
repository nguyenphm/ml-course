---
title: Năm nhuận
level: dễ
track: python-co-ban
lesson: python-dieu-kien-va-vong-lap
minutes: 10
---

Năm nhuận có 366 ngày. Quy tắc của lịch hiện nay:

- Năm chia hết cho 4 là năm nhuận,
- **trừ** những năm chia hết cho 100,
- nhưng năm chia hết cho 400 thì **vẫn** nhuận.

Viết hàm `nam_nhuan(nam)` trả về `True` hoặc `False`. Ví dụ 2024 nhuận, 1900 không nhuận, 2000 nhuận.

```starter
def nam_nhuan(nam: int) -> bool:
    # Viết code của bạn ở đây
    ...
```

```tests
case(nam_nhuan, 2024, expected=True)
case(nam_nhuan, 2026, expected=False)
case(nam_nhuan, 1900, expected=False)
case(nam_nhuan, 2000, expected=True)
case(nam_nhuan, 2100, expected=False, hidden=True)
```

```hint
Hỏi điều kiện hẹp nhất trước: chia hết cho 400 thì chắc chắn nhuận, khỏi xét tiếp.
```

````solution
```python
def nam_nhuan(nam: int) -> bool:
    if nam % 400 == 0:
        return True
    if nam % 100 == 0:
        return False
    return nam % 4 == 0
```

Viết gọn thành một dòng cũng được: `return nam % 4 == 0 and (nam % 100 != 0 or nam % 400 == 0)`. Bản nhiều dòng dài hơn nhưng đọc là hiểu, và khi sai thì dễ tìm ra chỗ sai.

Để ý dòng cuối trả thẳng kết quả của phép so sánh. Không cần viết `if ...: return True else: return False`.
````
