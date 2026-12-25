---
title: Hai từ có cùng bộ chữ cái
level: dễ
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 10
source: Valid Anagram <https://leetcode.com/problems/valid-anagram/>
---

Hai từ gọi là đảo chữ của nhau nếu dùng đúng cùng những chữ cái, cùng số lượng, chỉ khác thứ tự. Ví dụ `"listen"` và `"silent"`.

Viết hàm `is_anagram(s, t)`.

```starter
def is_anagram(s: str, t: str) -> bool:
    # Viết code của bạn ở đây
    ...
```

```tests
case(is_anagram, "listen", "silent", expected=True)
case(is_anagram, "rat", "car", expected=False)
case(is_anagram, "aab", "abb", expected=False)
case(is_anagram, "a", "aa", expected=False)
case(is_anagram, "", "", expected=True, hidden=True)
```

```hint
Nếu xếp các chữ cái của mỗi từ theo thứ tự thì hai từ đảo chữ sẽ trông thế nào?
```

```hint
Nhanh hơn nữa: đếm số lần xuất hiện của từng chữ rồi so hai bảng đếm.
```

````solution
```python
from collections import Counter


def is_anagram(s: str, t: str) -> bool:
    return Counter(s) == Counter(t)
```

`sorted(s) == sorted(t)` cũng đúng, tốn $O(n \log n)$. Đếm thì tốn $O(n)$.

Test `"aab"` và `"abb"` để bắt lỗi so sánh bằng `set`: hai từ dùng cùng loại chữ nhưng khác số lượng.
````
