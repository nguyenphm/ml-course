---
title: Khối thắt eo tiết kiệm bao nhiêu?
level: dễ
track: deep-learning
lesson: mang-tich-chap-cnn
minutes: 15
---

Một lớp tích chập $k \times k$ từ `vao` kênh sang `ra` kênh, chia `nhom` nhóm, có hệ số chặn hoặc không, thì có số tham số là

$$
\frac{\text{vao}}{\text{nhom}} \cdot \text{ra} \cdot k^2 + \text{chan}
$$

với phần chặn bằng số kênh ra nếu có, bằng 0 nếu không.

Viết `dem(cac_lop)`: mỗi lớp là một bộ `(vao, ra, k, nhom, co_chan)`. Trả về tổng số tham số. Nếu số kênh ra của lớp trước khác số kênh vào của lớp sau, hoặc số kênh không chia hết cho số nhóm, thì ném `ValueError`.

```example
dem([(256, 256, 3, 1, False), (256, 256, 3, 1, False)])
# → 1179648

dem([(256, 64, 1, 1, False), (64, 64, 3, 1, False), (64, 256, 1, 1, False)])
# → 69632
```

Khối thứ hai là khối "thắt eo" của ResNet: ép 256 kênh xuống 64, tích chập, rồi mở ra lại. Ít tham số hơn gần 17 lần.

```starter
def dem(cac_lop: list[tuple[int, int, int, int, bool]]) -> int:
    ...
```

```tests
case(dem, [(256, 256, 3, 1, False), (256, 256, 3, 1, False)], expected=1_179_648)
case(dem, [(256, 64, 1, 1, False), (64, 64, 3, 1, False), (64, 256, 1, 1, False)], expected=69_632)
case(dem, [(3, 64, 7, 1, True)], expected=9_472, label="lớp đầu tiên, có hệ số chặn")
case(dem, [(32, 32, 3, 32, False), (32, 64, 1, 1, False)], expected=2_336, label="tích chập từng kênh rồi 1 × 1, kiểu MobileNet")
case(dem, [(3, 16, 3, 1, True), (32, 64, 3, 1, True)], raises=ValueError, label="16 kênh ra không khớp 32 kênh vào")
case(dem, [(30, 64, 3, 4, True)], raises=ValueError, label="30 kênh không chia được cho 4 nhóm")
case(dem, [], expected=0, label="không có lớp nào", hidden=True)
```

```hint
Duyệt các lớp, nhớ số kênh ra của lớp trước để so. Phép `%` cho biết có chia hết không, và nhớ kiểm tra cả kênh vào lẫn kênh ra.
```

````solution
```python
def dem(cac_lop: list[tuple[int, int, int, int, bool]]) -> int:
    tong, truoc = 0, None
    for vao, ra, k, nhom, co_chan in cac_lop:
        if truoc is not None and vao != truoc:
            raise ValueError(f"{truoc} kênh ra không khớp {vao} kênh vào")
        if vao % nhom or ra % nhom:
            raise ValueError(f"{vao} và {ra} phải chia hết cho {nhom}")
        tong += vao // nhom * ra * k * k + (ra if co_chan else 0)
        truoc = ra
    return tong
```

Nhân thêm với số vị trí mà bộ lọc trượt qua, tức là cao × rộng của bản đồ đầu ra, bạn được số phép nhân. Vì vậy các lớp *đầu*, nơi ảnh còn to, ít tham số mà lại tốn nhiều tính toán nhất.
````
