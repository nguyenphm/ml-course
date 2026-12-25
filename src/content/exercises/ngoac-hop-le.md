---
title: Dấu ngoặc có khớp không?
level: dễ
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 15
source: Valid Parentheses <https://leetcode.com/problems/valid-parentheses/>
---

Chuỗi chỉ gồm các ký tự `()[]{}`. Nó hợp lệ khi mỗi ngoặc mở được đóng bằng đúng loại, và đóng theo đúng thứ tự.

- `"([]{})"` hợp lệ
- `"(]"` sai loại
- `"([)]"` sai thứ tự

Viết hàm `is_valid(s)`.

```starter
def is_valid(s: str) -> bool:
    # Viết code của bạn ở đây
    ...
```

```tests
case(is_valid, "([]{})", expected=True)
case(is_valid, "(]", expected=False)
case(is_valid, "([)]", expected=False)
case(is_valid, "((", expected=False)
case(is_valid, "))", expected=False)
case(is_valid, "", expected=True, hidden=True)
```

```hint
Ngoặc nào được đóng đầu tiên? Ngoặc mở **gần nhất**. Cái vào sau ra trước, giống một chồng đĩa.
```

```hint
Dùng list làm chồng đĩa (stack): `append` để đặt lên, `pop` để lấy ra cái trên cùng.
```

````solution
```python
def is_valid(s: str) -> bool:
    mo_cua = {")": "(", "]": "[", "}": "{"}
    chong: list[str] = []
    for c in s:
        if c not in mo_cua:                # ngoặc mở
            chong.append(c)
        elif not chong or chong.pop() != mo_cua[c]:
            return False               # không có gì để đóng, hoặc sai loại
    return not chong                       # còn sót ngoặc mở là sai
```

Có ba kiểu sai và phải bắt cả ba: đóng khi chưa mở, đóng sai loại, mở mà không đóng. Trình thông dịch Python dùng đúng cấu trúc này để báo `SyntaxError` khi bạn quên ngoặc.
````
