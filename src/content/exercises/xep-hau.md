---
title: Xếp quân hậu
level: khó
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 35
source: N-Queens II <https://leetcode.com/problems/n-queens-ii/>
---

Đặt `n` quân hậu lên bàn cờ `n × n` sao cho không quân nào ăn được quân nào: không cùng hàng, không cùng cột, không cùng đường chéo.

Viết `so_cach(n)` trả về số cách xếp khác nhau.

```example
so_cach(4)
# → 2
```

```starter
def so_cach(n: int) -> int:
    ...
```

```tests
case(so_cach, 4, expected=2)
case(so_cach, 1, expected=1)
case(so_cach, 2, expected=0, label="bàn quá nhỏ")
case(so_cach, 3, expected=0)
case(so_cach, 5, expected=10)
case(so_cach, 6, expected=4, label="bàn lớn hơn mà ít cách hơn")
case(so_cach, 8, expected=92, label="bàn cờ thật", hidden=True)
case(so_cach, 9, expected=352, hidden=True)
```

```hint
Mỗi hàng có đúng một quân. Vậy đi từng hàng, thử từng cột, xong hàng này mới sang hàng sau. Bí thì lùi lại đổi cột.
```

```hint
Hai ô cùng đường chéo khi `hang - cot` bằng nhau, hoặc `hang + cot` bằng nhau. Dùng ba `set` để biết ngay cột và hai loại đường chéo nào đã có quân.
```

````solution
```python
def so_cach(n: int) -> int:
    cot, cheo_xuoi, cheo_nguoc = set(), set(), set()

    def xep(h: int) -> int:
        if h == n:
            return 1                    # đặt xong mọi hàng
        dem = 0
        for c in range(n):
            if c in cot or h - c in cheo_xuoi or h + c in cheo_nguoc:
                continue                # ô này đã bị ăn
            cot.add(c); cheo_xuoi.add(h - c); cheo_nguoc.add(h + c)
            dem += xep(h + 1)
            cot.remove(c); cheo_xuoi.remove(h - c); cheo_nguoc.remove(h + c)
        return dem

    return xep(0)
```

Khung của mọi bài **quay lui** đều như vậy: thử một lựa chọn, đi tiếp, rồi **trả lại nguyên trạng** trước khi thử lựa chọn khác. Quên dòng `remove` là lỗi phổ biến nhất.

Cái được của quay lui nằm ở câu `continue`. Với bàn 8 × 8, đặt mỗi hàng một quân có $8^8$, gần 17 triệu cách. Nhờ bỏ sớm những nhánh đã hỏng, chương trình chỉ gọi `xep` khoảng hai nghìn lần.
````
