---
title: Đổi giây ra giờ, phút, giây
level: dễ
track: python-co-ban
lesson: python-bien-va-kieu-du-lieu
minutes: 10
---

Đồng hồ của phần mềm nghe nhạc chỉ biết đếm giây. Viết hàm `dong_ho(giay)` nhận số giây (số nguyên không âm) và trả về chuỗi dạng `giờ:phút:giây`, trong đó phút và giây luôn có đủ hai chữ số.

- `dong_ho(3661)` trả về `"1:01:01"`
- `dong_ho(59)` trả về `"0:00:59"`

```starter
def dong_ho(giay: int) -> str:
    # Viết code của bạn ở đây
    ...
```

```tests
case(dong_ho, 3661, expected="1:01:01")
case(dong_ho, 59, expected="0:00:59")
case(dong_ho, 0, expected="0:00:00")
case(dong_ho, 86_399, expected="23:59:59")
case(dong_ho, 360_000, expected="100:00:00", hidden=True)
```

```hint
Dùng `//` để biết có bao nhiêu giờ trọn vẹn, và `%` để lấy phần giây còn thừa. Làm lại y như vậy với phút.
```

```hint
f-string viết đủ hai chữ số bằng `:02d`. Ví dụ `f"{7:02d}"` cho ra `07`.
```

````solution
```python
def dong_ho(giay: int) -> str:
    gio = giay // 3600
    con_lai = giay % 3600            # số giây chưa đủ một giờ
    phut = con_lai // 60
    return f"{gio}:{phut:02d}:{con_lai % 60:02d}"
```

Cặp `//` và `%` luôn đi với nhau khi cần chia nhỏ một lượng thành nhiều đơn vị: giây thành giờ phút, tiền thành các tờ mệnh giá, số thứ tự thành hàng và cột.
````
