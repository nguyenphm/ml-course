---
title: Đảo thứ tự các từ
level: dễ
track: python-co-ban
lesson: python-list-dict-chuoi
minutes: 10
source: Reverse Words in a String <https://leetcode.com/problems/reverse-words-in-a-string/>
---

Viết hàm `dao_tu(cau)` đảo thứ tự các từ trong câu. Kết quả chỉ có **một** dấu cách giữa hai từ và không có dấu cách thừa ở hai đầu, dù đầu vào có thừa.

Ví dụ `dao_tu("  học đi đôi  với hành ")` trả về `"hành với đôi đi học"`.

```starter
def dao_tu(cau: str) -> str:
    # Viết code của bạn ở đây
    ...
```

```tests
case(dao_tu, "học máy rất vui", expected="vui rất máy học")
case(dao_tu, "  học đi đôi  với hành ", expected="hành với đôi đi học")
case(dao_tu, "một", expected="một")
case(dao_tu, "   ", expected="")
```

```hint
`cau.split()` không ghi gì trong ngoặc sẽ cắt theo mọi khoảng trắng và tự bỏ phần thừa. `cau.split(" ")` thì không.
```

````solution
```python
def dao_tu(cau: str) -> str:
    return " ".join(cau.split()[::-1])
```

Ba bước gói trong một dòng: cắt thành list, đảo list, nối lại. Mẫu "cắt, xử lý, nối" dùng được cho rất nhiều bài về chuỗi.
````
