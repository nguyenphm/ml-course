---
title: Chia tiền ăn
level: dễ
track: python-co-ban
lesson: python-bien-va-kieu-du-lieu
minutes: 10
---

Cả nhóm đi ăn hết `tong` đồng, có `nguoi` người. Chia đều rồi **làm tròn lên** tới nghìn đồng cho dễ trả tiền mặt. Phần dư ra để lại làm tiền boa.

Viết `chia_tien(tong, nguoi)` trả về cặp `(moi_nguoi, tien_boa)`.

```example
chia_tien(730_000, 4)
# → (183000, 2000)
```

Chia đều là 182.500, làm tròn lên thành 183.000. Bốn người góp 732.000, dư 2.000.

```starter
def chia_tien(tong: int, nguoi: int) -> tuple[int, int]:
    ...
```

```tests
case(chia_tien, 730_000, 4, expected=(183_000, 2_000))
case(chia_tien, 400_000, 4, expected=(100_000, 0), label="chia vừa khít")
case(chia_tien, 100_000, 3, expected=(34_000, 2_000))
case(chia_tien, 1, 1, expected=(1_000, 999), label="hóa đơn 1 đồng")
case(chia_tien, 9_007_199_254_740_993_000, 1, expected=(9_007_199_254_740_993_000, 0), label="số rất lớn, chia bằng / sẽ sai", hidden=True)
```

```hint
Muốn làm tròn **lên** tới nghìn, hãy hỏi: cần bao nhiêu tờ 1.000? Phép `//` luôn làm tròn xuống, và `-(-a // b)` làm tròn lên.
```

````solution
```python
def chia_tien(tong: int, nguoi: int) -> tuple[int, int]:
    to_nghin = -(-tong // (nguoi * 1000))   # số tờ 1.000 mỗi người góp
    moi_nguoi = to_nghin * 1000
    return moi_nguoi, moi_nguoi * nguoi - tong
```

Mẹo `-(-a // b)`: đổi dấu, làm tròn xuống, rồi đổi dấu lại thì thành làm tròn lên. Dùng `math.ceil(tong / nguoi / 1000)` cũng được với số tiền bình thường, nhưng phép `/` đi qua số thực nên với số rất lớn thì lệch vài đồng. Làm việc với tiền thì cố ở lại với số nguyên.
````
