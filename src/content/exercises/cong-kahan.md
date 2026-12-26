---
title: Cộng dồn không rơi phần lẻ
level: vừa
track: toan-ung-dung
lesson: so-thuc-va-on-dinh-so
minutes: 20
---

Cộng `0.1` mười lần trong Python ra `0.9999999999999999`. Hãy viết `cong_bu(ds)` cộng một danh sách số thực mà **nhớ lại phần lẻ bị rơi** ở mỗi bước.

Gọi `tong` là tổng đang có, `bu` là phần lẻ đã rơi, cả hai bắt đầu từ 0. Với mỗi `x`:

1. Tính `t = tong + x`.
2. Số nào **lớn hơn** về trị tuyệt đối thì gần như còn nguyên trong `t`, số kia mới bị mất phần lẻ. Vậy phần rơi là `(lớn - t) + nhỏ`. Cộng nó vào `bu`.
3. Gán `tong = t`.

Cuối cùng trả về `tong + bu`. Không dùng `math.fsum`.

```example
cong_bu([1.0, 1e100, 1.0, -1e100])
# → 2.0
```

```starter
def cong_bu(ds: list[float]) -> float:
    ...
```

```tests
case(cong_bu, [1.0, 1e100, 1.0, -1e100], expected=2.0)
case(cong_bu, [0.1] * 10, expected=1.0, label="0,1 cộng mười lần")
case(cong_bu, [1e16, 1.0, -1e16], expected=1.0, label="số 1 không được biến mất")
case(cong_bu, [], expected=0.0, label="danh sách rỗng")
case(cong_bu, [0.1] * 100_000, expected=10000.0, label="0,1 cộng một trăm nghìn lần", hidden=True)
case(cong_bu, [-1e100, 3.0, 1e100, -1.0], expected=2.0, label="có số âm", hidden=True)
```

```hint
So sánh `abs(tong) >= abs(x)` để biết ai là số lớn. Nếu `tong` lớn hơn thì phần rơi là `(tong - t) + x`, ngược lại là `(x - t) + tong`.
```

````solution
```python
def cong_bu(ds: list[float]) -> float:
    tong = bu = 0.0
    for x in ds:
        t = tong + x
        if abs(tong) >= abs(x):
            bu += (tong - t) + x
        else:
            bu += (x - t) + tong
        tong = t
    return tong + bu
```

Trên giấy, $(tong - t) + x$ luôn bằng 0. Trên máy thì không, và con số khác 0 đó chính là phần đã rơi. Đây là bản của Neumaier. Bản gốc của Kahan ngắn hơn nhưng trả lời sai ở ví dụ đầu, vì số `1e100` tới **sau** số `1.0`.

Nhờ `math.fsum`, bạn hiếm khi phải tự viết hàm này trong Python. Nhưng ý tưởng "nhớ phần bị rơi" gặp lại rất nhiều, ví dụ khi cộng hàng tỉ gradient nhỏ ở FP16.
````
