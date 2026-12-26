---
title: Giấu bớt số điện thoại
level: dễ
track: python-co-ban
lesson: python-bien-va-kieu-du-lieu
minutes: 10
---

Trên vé xe, số điện thoại của khách phải được che bớt: giữ ba số đầu và ba số cuối, còn lại thay bằng dấu `*`.

Viết `giau(so)` với `so` là chuỗi. Số ngắn hơn 7 ký tự thì che hết.

```example
giau("0912345678")
# → "091****678"
```

```starter
def giau(so: str) -> str:
    ...
```

```tests
case(giau, "0912345678", expected="091****678")
case(giau, "1900545436", expected="190****436")
case(giau, "1234567", expected="123*567", label="7 số, che đúng một số")
case(giau, "113", expected="***", label="số quá ngắn")
case(giau, "", expected="", label="không có số")
```

```hint
Cắt chuỗi: `so[:3]` là ba ký tự đầu, `so[-3:]` là ba ký tự cuối. Nhân chuỗi: `"*" * 4` là `"****"`.
```

````solution
```python
def giau(so: str) -> str:
    if len(so) < 7:
        return "*" * len(so)
    return so[:3] + "*" * (len(so) - 6) + so[-3:]
```

Vì sao số điện thoại phải là chuỗi chứ không phải số nguyên? Vì `0912345678` mà lưu thành số thì mất số 0 ở đầu, và chẳng ai cộng trừ số điện thoại bao giờ. Mã bưu điện, căn cước, mã đơn hàng cũng vậy.
````
