---
title: Số lớn thứ hai
level: dễ
track: python-co-ban
lesson: python-list-dict-chuoi
minutes: 10
---

Viết hàm `lon_nhi(ds)` trả về giá trị lớn thứ hai trong list. Hai số bằng nhau tính là một giá trị. Nếu không có giá trị thứ hai thì trả về `None`.

Hãy làm mà chỉ đi qua list **một lần** và không sắp xếp.

Ví dụ `lon_nhi([3, 9, 9, 7])` trả về `7`.

```starter
def lon_nhi(ds: list[int]) -> int | None:
    # Viết code của bạn ở đây
    ...
```

```tests
case(lon_nhi, [3, 9, 9, 7], expected=7)
case(lon_nhi, [5, 5, 5], expected=None)
case(lon_nhi, [], expected=None)
case(lon_nhi, [-3, -1, -2], expected=-2)
case(lon_nhi, [1, 2], expected=1)
case(lon_nhi, [9, 1, 5], expected=5, hidden=True)
```

```hint
Nhớ hai con số: lớn nhất và lớn nhì từ đầu tới giờ. Gặp số mới thì có ba khả năng xảy ra.
```

````solution
```python
def lon_nhi(ds: list[int]) -> int | None:
    nhat = nhi = None
    for x in ds:
        if nhat is None or x > nhat:
            nhat, nhi = x, nhat           # nhất cũ tụt xuống nhì
        elif x != nhat and (nhi is None or x > nhi):
            nhi = x
    return nhi
```

Khởi tạo bằng 0 là lỗi phổ biến: với list toàn số âm thì kết quả thành 0, một số không hề có trong list. Dùng `None` rồi kiểm tra riêng thì an toàn.
````
