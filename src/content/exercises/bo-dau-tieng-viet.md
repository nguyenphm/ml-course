---
title: Tạo đường dẫn từ tiêu đề tiếng Việt
level: vừa
track: python-co-ban
lesson: python-list-dict-chuoi
minutes: 20
---

Trang web cần biến tiêu đề `"Đà Nẵng: 5 quán ăn NGON!"` thành đường dẫn `"da-nang-5-quan-an-ngon"`. Viết hàm `tao_slug(tieu_de)`:

1. đổi hết thành chữ thường,
2. bỏ dấu tiếng Việt,
3. mọi đoạn không phải chữ cái a tới z hay chữ số thì thay bằng **một** dấu gạch ngang,
4. không để gạch ngang ở đầu và cuối.

Python có sẵn một bộ code tên `unicodedata` giúp tách dấu ra khỏi chữ, dòng `import` ở đầu khung đã gọi nó vào cho bạn: sau `normalize("NFD", s)`, chữ `ế` thành ba ký tự `e`, dấu mũ, dấu sắc.

```starter
import unicodedata


def tao_slug(tieu_de: str) -> str:
    # Viết code của bạn ở đây
    ...
```

```tests
case(tao_slug, "Đà Nẵng: 5 quán ăn NGON!", expected="da-nang-5-quan-an-ngon")
case(tao_slug, "  Học máy -- từ con số 0  ", expected="hoc-may-tu-con-so-0")
case(tao_slug, "Ứng dụng", expected="ung-dung")
case(tao_slug, "???", expected="")
case(tao_slug, "ĐƯỜNG đi", expected="duong-di", hidden=True)
```

```hint
Dấu thanh và dấu mũ sau khi tách ra có loại (category) là `"Mn"`. Bỏ các ký tự có `unicodedata.category(c) == "Mn"` là xong bước 2, trừ một chữ.
```

```hint
Chữ `đ` là một chữ cái riêng, NFD không tách nó ra được. Phải thay bằng tay.
```

````solution
```python
import unicodedata


def tao_slug(tieu_de: str) -> str:
    chu = tieu_de.lower().replace("đ", "d")
    tach = unicodedata.normalize("NFD", chu)
    khong_dau = [c for c in tach if unicodedata.category(c) != "Mn"]
    # Ký tự lạ thành dấu cách, rồi để split() gom các dấu cách thừa
    sach = [c if c.isascii() and c.isalnum() else " " for c in khong_dau]
    return "-".join("".join(sach).split())
```

Bẫy hay quên nhất là chữ `đ`. Bẫy thứ hai: `isalnum()` cũng đúng với chữ có dấu và chữ Nhật, nên cần thêm `isascii()`.

Chuyện một chữ có thể viết bằng một hoặc nhiều ký tự Unicode gây lỗi rất thật trong ML: hai câu nhìn giống hệt nhau mà máy coi là khác. Bài về pandas có nói lại.
````
