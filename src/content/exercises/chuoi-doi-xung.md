---
title: Câu đọc xuôi ngược như nhau
level: dễ
track: python-co-ban
lesson: python-list-dict-chuoi
minutes: 15
source: Valid Palindrome <https://leetcode.com/problems/valid-palindrome/>
---

Một câu là đối xứng nếu đọc xuôi hay ngược đều giống nhau, sau khi bỏ mọi ký tự không phải chữ cái hay chữ số và coi chữ hoa như chữ thường.

Viết hàm `doi_xung(cau)` trả về `True` hoặc `False`. Câu không còn ký tự nào sau khi lọc thì coi là đối xứng.

Ví dụ `"Was it a car or a cat I saw?"` là đối xứng.

```starter
def doi_xung(cau: str) -> bool:
    # Viết code của bạn ở đây
    ...
```

```tests
case(doi_xung, "Was it a car or a cat I saw?", expected=True)
case(doi_xung, "hello", expected=False)
case(doi_xung, "1a2 A1", expected=True)
case(doi_xung, "1a2 B1", expected=False)
case(doi_xung, " ,. ", expected=True)
case(doi_xung, "ab_a", expected=True, hidden=True)
```

```hint
Chuỗi có sẵn phương thức `c.isalnum()` cho biết ký tự `c` có phải chữ cái hay chữ số không.
```

````solution
```python
def doi_xung(cau: str) -> bool:
    sach = [c for c in cau.lower() if c.isalnum()]
    return sach == sach[::-1]
```

Cách này tạo thêm hai list. Khi phỏng vấn, người ta thường hỏi tiếp: làm sao để không tốn thêm bộ nhớ? Câu trả lời là **hai con trỏ**: một đi từ đầu, một đi từ cuối, bỏ qua ký tự không cần, so từng cặp cho tới khi gặp nhau.
````
