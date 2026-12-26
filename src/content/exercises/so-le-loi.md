---
title: Số lẻ loi
level: dễ
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 10
source: Single Number <https://leetcode.com/problems/single-number/>
---

Trong một dãy mã giao dịch, mã nào cũng xuất hiện đúng hai lần (một lần gửi, một lần xác nhận), trừ một mã chỉ có một lần. Tìm mã đó.

Viết `le_loi(ma)` với `ma` là danh sách số nguyên không âm. Hãy thử làm mà không cần `set`, `dict` hay sắp xếp.

```example
le_loi([4, 1, 2, 1, 2])
# → 4
```

```starter
def le_loi(ma: list[int]) -> int:
    ...
```

```tests
case(le_loi, [4, 1, 2, 1, 2], expected=4)
case(le_loi, [7], expected=7, label="chỉ có một mã")
case(le_loi, [0, 5, 5], expected=0, label="mã lẻ loi là 0")
case(le_loi, [10**15, 3, 10**15], expected=3)
case(le_loi, list(range(200_001)) + list(range(200_000)), expected=200_000, label="400.001 mã", hidden=True)
```

```hint
Phép XOR (`^` trong Python) so từng bit: giống nhau ra 0, khác nhau ra 1. Vậy `x ^ x` bằng mấy? `x ^ 0` bằng mấy?
```

```hint
XOR không quan tâm thứ tự: `a ^ b ^ a` cũng là `a ^ a ^ b`. Cứ XOR hết dãy vào một biến.
```

````solution
```python
def le_loi(ma: list[int]) -> int:
    con_lai = 0
    for m in ma:
        con_lai ^= m
    return con_lai
```

Mã nào có đôi thì tự triệt tiêu, vì `x ^ x = 0`. Còn lại đúng mã lẻ loi. Cả dãy chỉ tốn một biến, bất kể dài bao nhiêu.

Ổ cứng RAID dùng đúng mẹo này để cứu dữ liệu: ghi thêm một ổ chứa XOR của các ổ kia. Hỏng ổ nào thì XOR tất cả những ổ còn lại là dựng lại được nó.
````
