---
title: Tiền điện bậc thang
level: vừa
track: python-co-ban
lesson: python-dieu-kien-va-vong-lap
minutes: 20
---

Giá điện sinh hoạt tính theo bậc: dùng càng nhiều, những số điện sau càng đắt. Viết hàm `tien_dien(kwh, bac)`.

`bac` là list các cặp `(số kWh của bậc, giá mỗi kWh)` theo thứ tự. Bậc cuối có số kWh là `None`, nghĩa là không giới hạn.

Ví dụ với `bac = [(50, 2000), (50, 2100), (None, 2500)]` và dùng 120 kWh:

- 50 kWh đầu: 50 × 2000 = 100.000
- 50 kWh tiếp: 50 × 2100 = 105.000
- 20 kWh còn lại: 20 × 2500 = 50.000

Tổng là 255.000 đồng.

```starter
def tien_dien(kwh: int, bac: list) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
gia = [(50, 2000), (50, 2100), (None, 2500)]
case(tien_dien, 120, gia, expected=255_000)
case(tien_dien, 30, gia, expected=60_000)
case(tien_dien, 50, gia, expected=100_000)
case(tien_dien, 0, gia, expected=0)
case(tien_dien, 1000, [(None, 3000)], expected=3_000_000, hidden=True)
case(tien_dien, 260, [(50, 1), (50, 2), (100, 3), (100, 4), (None, 5)], expected=690, hidden=True)
```

```hint
Giữ một biến `con_lai` là số kWh chưa tính tiền. Mỗi bậc lấy bớt đi một phần.
```

```hint
Phần tính ở mỗi bậc là số nhỏ hơn giữa `con_lai` và số kWh của bậc: `min(con_lai, so_kwh)`. Bậc cuối thì lấy hết.
```

````solution
```python
def tien_dien(kwh: int, bac: list) -> int:
    con_lai, tong = kwh, 0
    for so_kwh, gia in bac:
        dung = con_lai if so_kwh is None else min(con_lai, so_kwh)
        tong += dung * gia
        con_lai -= dung
        if con_lai == 0:          # tính hết rồi thì thôi
            break
    return tong
```

Cách viết này nhận bảng giá từ bên ngoài. Khi giá điện đổi, bạn chỉ sửa dữ liệu, không sửa code. Thuế thu nhập cá nhân cũng tính y hệt.
````
