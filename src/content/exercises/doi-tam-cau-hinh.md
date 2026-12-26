---
title: Đổi tạm rồi trả lại
level: vừa
track: python-co-ban
lesson: python-nang-cao
minutes: 20
---

Lúc đánh giá mô hình, bạn muốn tạm tắt vài cài đặt rồi trả lại như cũ. Làm bằng tay thì sớm muộn cũng quên trả lại, nhất là khi giữa chừng có lỗi.

Viết context manager `doi_tam(cau_hinh, **moi)`:

- Bước vào: cập nhật `cau_hinh` (một `dict`) bằng các giá trị trong `moi`, rồi đưa chính `cau_hinh` cho `as`.
- Bước ra: trả lại nguyên trạng lúc đầu, **kể cả khi có lỗi**. Khóa nào lúc đầu không có thì phải biến mất.
- Lỗi xảy ra bên trong vẫn phải bay ra ngoài.

Phải sửa đúng cái `dict` được đưa vào, đừng tạo bản mới, vì nơi khác trong chương trình cũng đang giữ nó.

```example
thu({"dropout": 0.1}, dropout=0.0)
# → ({"dropout": 0.0}, {"dropout": 0.1})
```

`thu` có sẵn: nó trả về cài đặt lúc ở bên trong khối `with` và sau khi đã ra ngoài.

```starter
from contextlib import contextmanager


@contextmanager
def doi_tam(cau_hinh: dict, **moi):
    ...
    yield cau_hinh


def thu(cau_hinh, **moi):
    with doi_tam(cau_hinh, **moi) as c:
        trong = dict(c)
    return trong, dict(cau_hinh)
```

```tests
def khi_co_loi(cau_hinh, **moi):
    try:
        with doi_tam(cau_hinh, **moi):
            raise ZeroDivisionError
    except ZeroDivisionError:
        return "lỗi bay ra ngoài", dict(cau_hinh)
    return "lỗi bị nuốt mất", dict(cau_hinh)
def long_nhau():
    c = {"lr": 1, "lo": 32}
    with doi_tam(c, lr=2):
        with doi_tam(c, lr=3, mau=0):
            a = dict(c)
        b = dict(c)
    return a, b, c
case(thu, {"dropout": 0.1}, kwargs={"dropout": 0.0}, expected=({"dropout": 0.0}, {"dropout": 0.1}))
case(thu, {"lr": 1}, kwargs={"mau": 7}, expected=({"lr": 1, "mau": 7}, {"lr": 1}), label="khóa mới phải biến mất")
case(khi_co_loi, {"lr": 1}, kwargs={"lr": 5, "mau": 7}, expected=("lỗi bay ra ngoài", {"lr": 1}), label="có lỗi vẫn trả lại nguyên trạng")
case(long_nhau, expected=({"lr": 3, "lo": 32, "mau": 0}, {"lr": 2, "lo": 32}, {"lr": 1, "lo": 32}), label="lồng hai tầng")
case(thu, {"xem": None}, kwargs={"xem": 1}, expected=({"xem": 1}, {"xem": None}), label="giá trị cũ là None vẫn phải còn", hidden=True)
```

```hint
Chụp một bản sao `dict(cau_hinh)` trước khi sửa. Trả lại bằng `clear()` rồi `update(ban_sao)`: vẫn là cái `dict` cũ, chỉ thay ruột.
```

```hint
Đặt `yield` trong `try`, phần trả lại trong `finally`. Không có `except` thì lỗi tự bay ra ngoài.
```

````solution
```python
from contextlib import contextmanager


@contextmanager
def doi_tam(cau_hinh: dict, **moi):
    cu = dict(cau_hinh)
    cau_hinh.update(moi)
    try:
        yield cau_hinh
    finally:
        cau_hinh.clear()
        cau_hinh.update(cu)


def thu(cau_hinh, **moi):
    with doi_tam(cau_hinh, **moi) as c:
        trong = dict(c)
    return trong, dict(cau_hinh)
```

`torch.no_grad()`, `np.errstate(...)` và `pd.option_context(...)` đều làm đúng việc này với cài đặt của riêng chúng.

Bản sao ở đây là bản sao *nông*: nếu giá trị bên trong là một list và ai đó sửa list ấy, bản cũ cũng bị sửa theo. Khi cần thì dùng `copy.deepcopy`.
````
