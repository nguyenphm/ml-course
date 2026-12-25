---
title: Khoảng cách giữa hai từ
level: khó
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 30
source: Edit Distance <https://leetcode.com/problems/edit-distance/>
---

Bàn phím điện thoại sửa lỗi gõ bằng cách tìm từ **gần nhất** với từ bạn gõ. "Gần" đo bằng số thao tác ít nhất để biến từ này thành từ kia, mỗi thao tác là thêm, xóa hoặc thay **một** ký tự.

Viết hàm `edit_distance(a, b)`. Ví dụ từ `"kitten"` sang `"sitting"` cần 3 thao tác.

```starter
def edit_distance(a: str, b: str) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
case(edit_distance, "kitten", "sitting", expected=3)
case(edit_distance, "", "abc", expected=3)
case(edit_distance, "abc", "abc", expected=0)
case(edit_distance, "ab", "ba", expected=2)
case(edit_distance, "horse", "ros", expected=3)
case(edit_distance, "abcde" * 80, "badce" * 80, expected=240, label="edit_distance(hai chuỗi 400 ký tự)")
```

```hint
Gọi `d[i][j]` là khoảng cách giữa `i` ký tự đầu của `a` và `j` ký tự đầu của `b`. Nhìn vào hai ký tự cuối: giống nhau thì sao, khác nhau thì có mấy cách sửa?
```

```hint
Khác nhau: 1 cộng số nhỏ nhất trong `d[i-1][j]` (xóa), `d[i][j-1]` (thêm), `d[i-1][j-1]` (thay). Hàng và cột đầu tiên là 0, 1, 2, 3...
```

````solution
```python
def edit_distance(a: str, b: str) -> int:
    truoc = list(range(len(b) + 1))            # biến chuỗi rỗng thành b[:j]
    for i, x in enumerate(a, start=1):
        nay = [i]                              # xóa hết i ký tự
        for j, y in enumerate(b, start=1):
            if x == y:
                nay.append(truoc[j - 1])       # giống nhau, không tốn gì
            else:
                nay.append(1 + min(truoc[j], nay[j - 1], truoc[j - 1]))
        truoc = nay
    return truoc[-1]
```

Mỗi hàng chỉ phụ thuộc hàng ngay trước, nên giữ hai hàng là đủ thay vì cả bảng.

Khoảng cách này còn dùng để đo lỗi của hệ thống nhận dạng giọng nói (word error rate) và nhận dạng chữ viết.
````
