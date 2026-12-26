---
title: So hai mã nhị phân
level: dễ
track: thuat-toan
lesson: rag-nang-cao
minutes: 10
source: Hamming Distance <https://leetcode.com/problems/hamming-distance/>
---

Để tìm kiếm thật nhanh, người ta có khi nén mỗi embedding thành một dãy bit, viết gọn thành một số nguyên. Độ khác nhau của hai mã là số vị trí bit khác nhau, gọi là **khoảng cách Hamming**.

Viết `gan_nhat(hoi, kho)` trả về vị trí của mã trong `kho` gần `hoi` nhất. Có nhiều mã bằng nhau thì lấy vị trí nhỏ nhất.

```example
gan_nhat(0b1011, [0b0000, 0b1001, 0b0100])
# → 1
```

`1011` khác `0000` ở 3 vị trí, khác `1001` ở 1 vị trí, khác `0100` ở cả 4 vị trí.

```starter
def gan_nhat(hoi: int, kho: list[int]) -> int:
    ...
```

```tests
case(gan_nhat, 0b1011, [0b0000, 0b1001, 0b0100], expected=1)
case(gan_nhat, 7, [7], expected=0, label="trùng khít")
case(gan_nhat, 0b1100, [0b1000, 0b0100, 0b1110], expected=0, label="ba mã cùng khoảng cách")
case(gan_nhat, 2**256 - 1, [0, 2**255, 2**256 - 2], expected=2, label="mã 256 bit")
case(gan_nhat, 12345, [i * 7919 % 65536 for i in range(100_000)], expected=9047, label="100.000 mã", hidden=True)
```

```hint
`a ^ b` có bit 1 ở đúng những chỗ `a` và `b` khác nhau. Việc còn lại là đếm số bit 1.
```

```hint
Từ Python 3.10, số nguyên có sẵn hàm đếm bit: `x.bit_count()`.
```

````solution
```python
def gan_nhat(hoi: int, kho: list[int]) -> int:
    return min(range(len(kho)), key=lambda i: (hoi ^ kho[i]).bit_count())
```

`min` lấy phần tử gặp trước khi hòa, nên tự khắc ra vị trí nhỏ nhất.

Một embedding 1.024 số thực tốn 4 KB, còn 1.024 bit chỉ tốn 128 byte, nhỏ hơn 32 lần. XOR rồi đếm bit lại là hai lệnh nhanh nhất của CPU. Cách dùng thường gặp: lọc thô bằng mã nhị phân để còn vài trăm ứng viên, rồi mới tính lại điểm bằng vector đầy đủ.
````
