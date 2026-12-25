---
title: Gộp hai kho hàng
level: dễ
track: python-co-ban
lesson: python-list-dict-chuoi
minutes: 10
---

Hai chi nhánh gửi về hai dict `{tên hàng: số lượng}`. Viết hàm `gop_kho(a, b)` trả về **một dict mới** với tổng số lượng của từng mặt hàng. Mặt hàng nào có tổng bằng 0 thì bỏ ra.

Không được làm thay đổi `a` và `b`.

```starter
def gop_kho(a: dict[str, int], b: dict[str, int]) -> dict[str, int]:
    # Viết code của bạn ở đây
    ...
```

```tests
case(gop_kho, {"bút": 3, "vở": 5}, {"vở": 2, "tẩy": 1}, expected={"bút": 3, "vở": 7, "tẩy": 1})
case(gop_kho, {}, {"vở": 2}, expected={"vở": 2})
case(gop_kho, {"bút": 3}, {"bút": -3}, expected={})
def giu_nguyen(a, b):
    gop_kho(a, b)
    return a, b
case(giu_nguyen, {"bút": 3}, {"bút": 1, "vở": 2}, expected=({"bút": 3}, {"bút": 1, "vở": 2}), label="a và b sau khi gọi gop_kho")
```

```hint
Bắt đầu từ một bản sao của `a`, rồi cộng thêm từng mặt hàng của `b`.
```

````solution
```python
def gop_kho(a: dict[str, int], b: dict[str, int]) -> dict[str, int]:
    tong = a.copy()                       # sao ra để không đụng vào a
    for ten, so in b.items():
        tong[ten] = tong.get(ten, 0) + so
    return {ten: so for ten, so in tong.items() if so != 0}
```

Nếu viết `tong = a` thì `tong` và `a` là cùng một dict, và kho của chi nhánh bị sửa lén. Test cuối cùng bắt đúng lỗi đó.
````
