---
title: Gộp ba bản
level: vừa
track: python-co-ban
lesson: dong-lenh-va-git
minutes: 25
---

Bạn và Bình cùng sửa một file cấu hình, bắt đầu từ cùng một bản `goc`. Giờ phải gộp `minh` với `ban` theo đúng cách git làm: chỗ nào chỉ một người đụng vào thì lấy theo người đó, chỗ nào cả hai sửa thành hai kiểu khác nhau thì là **xung đột**.

Ba bản đều là `dict`. Khóa có thể được thêm vào hoặc bị xóa đi, và "không có khóa" cũng là một trạng thái như mọi giá trị khác. Viết `gop_cau_hinh(goc, minh, ban)` trả về bộ đôi:

- `dict` đã gộp. Khóa bị xung đột thì tạm giữ theo `minh` (nếu mình đã xóa thì để trống).
- Danh sách các khóa xung đột, xếp theo chữ cái.

```example
gop_cau_hinh({"lr": 0.1, "lo": 32}, {"lr": 0.01, "lo": 32}, {"lr": 0.1, "lo": 64})
# → ({"lr": 0.01, "lo": 64}, [])
gop_cau_hinh({"lr": 0.1}, {"lr": 0.01}, {"lr": 0.5})
# → ({"lr": 0.01}, ["lr"])
```

```starter
def gop_cau_hinh(goc: dict, minh: dict,
                 ban: dict) -> tuple[dict, list[str]]:
    ...
```

```tests
case(gop_cau_hinh, {"lr": 0.1, "lo": 32}, {"lr": 0.01, "lo": 32}, {"lr": 0.1, "lo": 64}, expected=({"lr": 0.01, "lo": 64}, []))
case(gop_cau_hinh, {"lr": 0.1}, {"lr": 0.01}, {"lr": 0.5}, expected=({"lr": 0.01}, ["lr"]))
case(gop_cau_hinh, {"a": 1}, {"a": 2}, {"a": 2}, expected=({"a": 2}, []), label="hai người sửa giống hệt nhau thì không xung đột")
case(gop_cau_hinh, {"a": 1, "b": 2}, {"a": 1}, {"a": 1, "b": 2, "c": 3}, expected=({"a": 1, "c": 3}, []), label="mình xóa b, bạn thêm c")
case(gop_cau_hinh, {"a": 1, "b": 2}, {"b": 2}, {"a": 9, "b": 2}, expected=({"b": 2}, ["a"]), label="mình xóa, bạn lại sửa", hidden=True)
case(gop_cau_hinh, {"a": 1, "b": 2}, {"a": 9, "b": 2}, {"b": 2}, expected=({"a": 9, "b": 2}, ["a"]), label="mình sửa, bạn lại xóa", hidden=True)
case(gop_cau_hinh, {}, {"x": None}, {}, expected=({"x": None}, []), label="giá trị None khác với không có khóa", hidden=True)
case(gop_cau_hinh, {"z": 0, "y": 0}, {"z": 1, "y": 1}, {"z": 2, "y": 2}, expected=({"z": 1, "y": 1}, ["y", "z"]), label="nhiều xung đột", hidden=True)
```

```hint
Duyệt qua *mọi* khóa có ở ít nhất một trong ba bản: `goc.keys() | minh.keys() | ban.keys()`.
```

```hint
`d.get(khoa)` trả về `None` khi thiếu khóa, nên không phân biệt được với giá trị `None` thật. Tạo một vật đánh dấu riêng, `THIEU = object()`, rồi dùng `d.get(khoa, THIEU)`.
```

````solution
```python
THIEU = object()  # không giá trị nào trong dict bằng được vật này


def gop_cau_hinh(goc: dict, minh: dict,
                 ban: dict) -> tuple[dict, list[str]]:
    kq, xung_dot = {}, []
    for khoa in sorted(goc.keys() | minh.keys() | ban.keys()):
        g, m, b = (d.get(khoa, THIEU) for d in (goc, minh, ban))
        chon = m
        if m == g:  # mình không đụng vào thì theo bạn
            chon = b
        elif b != g and b != m:
            xung_dot.append(khoa)
        if chon is not THIEU:
            kq[khoa] = chon
    return kq, xung_dot
```

Bản gốc chung là thứ quyết định. Chỉ nhìn `minh` và `ban` thì thấy một bên có `b`, một bên không, và không thể biết là bên này *thêm* hay bên kia *xóa*.
````
