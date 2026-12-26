---
title: Chuẩn hóa bình luận
level: dễ
track: ml-tu-dau
lesson: van-ban-va-tf-idf
minutes: 15
---

Bình luận thật rất bừa: chữ hoa chữ thường, kéo dài "ngonnnn", kèm số điện thoại. Viết `chuan_hoa(s)` trả về list token, làm đúng thứ tự sau:

1. Chuẩn hóa Unicode về dạng `NFC`, rồi đổi sang chữ thường.
2. Thay mọi số điện thoại, tức là `0` theo sau bởi đúng 9 chữ số viết liền, bằng ` sodienthoai `.
3. Một chữ cái lặp **từ 3 lần trở lên** thì rút còn 1. Chỉ rút chữ cái, không rút chữ số.
4. Cắt thành token, mỗi token là một chuỗi chữ cái và chữ số liền nhau (`\w+`).

```example
chuan_hoa("Phở NGONNNN quá!!! Gọi 0912345678 nhé")
# → ["phở", "ngon", "quá", "gọi", "sodienthoai", "nhé"]
```

```starter
import re
import unicodedata


def chuan_hoa(s: str) -> list[str]:
    ...
```

```tests
import unicodedata
case(chuan_hoa, "Phở NGONNNN quá!!! Gọi 0912345678 nhé", expected=["phở", "ngon", "quá", "gọi", "sodienthoai", "nhé"])
case(chuan_hoa, unicodedata.normalize("NFD", "Phở bò"), expected=["phở", "bò"], label="chữ ở dạng dấu rời (NFD)")
case(chuan_hoa, "Hủ tiếu 100000 đồng, xoong nồi sạch", expected=["hủ", "tiếu", "100000", "đồng", "xoong", "nồi", "sạch"], label="không rút chữ số, không đụng tới oo trong xoong")
case(chuan_hoa, "Mã đơn 01234567890", expected=["mã", "đơn", "01234567890"], label="11 chữ số không phải số điện thoại")
case(chuan_hoa, "...!!!", expected=[], label="không có chữ nào")
case(chuan_hoa, "ĐỈNHHH của chóppppp, gọi ngay 0987654321!", expected=["đỉnh", "của", "chóp", "gọi", "ngay", "sodienthoai"], hidden=True)
```

```hint
`\b` là ranh giới từ. `r"\b0\d{9}\b"` chỉ khớp khi hai bên không còn chữ số nào khác.
```

```hint
Để bắt "một chữ lặp lại", dùng nhóm và tham chiếu ngược: `r"([^\W\d_])\1{2,}"` rồi thay bằng `r"\1"`. Phần `[^\W\d_]` nghĩa là "ký tự chữ, không tính số và gạch dưới".
```

````solution
```python
import re
import unicodedata


def chuan_hoa(s: str) -> list[str]:
    s = unicodedata.normalize("NFC", s).lower()
    s = re.sub(r"\b0\d{9}\b", " sodienthoai ", s)
    s = re.sub(r"([^\W\d_])\1{2,}", r"\1", s)
    return re.findall(r"\w+", s)
```

Số điện thoại được che trước khi lưu từ điển, nên thông tin riêng tư không lọt vào mô hình. Thứ tự các bước quan trọng: chuẩn hóa NFC phải đi đầu, nếu không các dấu rời sẽ làm mọi biểu thức phía sau khớp sai.
````
