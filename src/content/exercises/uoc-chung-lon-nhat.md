---
title: Lát sàn bằng gạch vuông to nhất
level: dễ
track: python-co-ban
lesson: python-dieu-kien-va-vong-lap
minutes: 15
---

Phòng dài `a` cm, rộng `b` cm. Bạn muốn lát kín bằng gạch vuông cùng cỡ, không cắt viên nào, và gạch càng to càng tốt.

Viết `gach(a, b)` trả về cặp `(canh, so_vien)`.

```example
gach(480, 360)
# → (120, 12)
```

```starter
def gach(a: int, b: int) -> tuple[int, int]:
    ...
```

```tests
case(gach, 480, 360, expected=(120, 12))
case(gach, 500, 500, expected=(500, 1), label="phòng vuông")
case(gach, 7, 5, expected=(1, 35), label="không có ước chung nào ngoài 1")
case(gach, 360, 480, expected=(120, 12), label="đổi chỗ dài với rộng")
case(gach, 10**15, 10**15 - 1, expected=(1, 10**15 * (10**15 - 1)), label="số rất lớn, thử từng cỡ gạch thì không kịp", hidden=True)
```

```hint
Cạnh viên gạch phải chia hết cả `a` và `b`: đó là ước chung lớn nhất.
```

```hint
Thuật toán Euclid, hơn hai nghìn năm tuổi: ước chung lớn nhất của `a` và `b` cũng là của `b` và `a % b`. Lặp tới khi số thứ hai bằng 0.
```

````solution
```python
def gach(a: int, b: int) -> tuple[int, int]:
    x, y = a, b
    while y:
        x, y = y, x % y     # (480, 360) -> (360, 120) -> (120, 0)
    return x, (a // x) * (b // x)
```

Hình dung: lát những viên vuông `b × b` trước, còn dư một dải hẹp `b × (a % b)`. Viên gạch lát được dải dư thì cũng lát được cả phòng.

Mỗi hai vòng, con số giảm ít nhất một nửa, nên với hai số 15 chữ số cũng chỉ mất chưa tới trăm vòng. Python có sẵn `math.gcd`.
````
