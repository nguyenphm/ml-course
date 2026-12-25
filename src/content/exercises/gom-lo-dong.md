---
title: Gom yêu cầu thành lô
level: khó
track: mle
lesson: serving-va-toi-uu-inference
minutes: 20
---

GPU xử lý 8 câu cùng lúc gần nhanh bằng 1 câu, nên server chờ một chút để gom. Viết `gom(luc_den, co_lo, cho_toi_da)` với `luc_den` là các thời điểm đến (ms, tăng dần). Một lô mở khi có yêu cầu đầu tiên, và được gửi đi khi **đủ `co_lo` yêu cầu** hoặc khi yêu cầu đầu tiên đã chờ đủ `cho_toi_da` ms, tùy điều gì tới trước. Yêu cầu đến đúng lúc hết hạn vẫn được vào lô.

Trả về list `(thời điểm gửi, số yêu cầu)`.

```starter
def gom(luc_den: list[int], co_lo: int, cho_toi_da: int) -> list[tuple]:
    ...
```

```tests
case(gom, [0, 1, 2, 3], 4, 10, expected=[(3, 4)], label="đủ lô thì gửi ngay")
case(gom, [0, 5, 30], 4, 10, expected=[(10, 2), (40, 1)], label="hết giờ thì gửi dù chưa đủ")
case(gom, [0, 1, 2, 3, 4], 2, 10, expected=[(1, 2), (3, 2), (14, 1)])
case(gom, [0, 10, 11], 8, 10, expected=[(10, 2), (21, 1)], label="đến đúng lúc hết hạn", hidden=True)
case(gom, [], 4, 10, expected=[], hidden=True)
```

```hint
Giữ list `lo` các thời điểm đang chờ. Trước khi nhận yêu cầu mới, kiểm tra lô hiện tại đã hết hạn chưa.
```

````solution
```python
def gom(luc_den: list[int], co_lo: int, cho_toi_da: int) -> list[tuple]:
    da_gui, lo = [], []
    for t in luc_den:
        if lo and t > lo[0] + cho_toi_da:       # lô cũ đã gửi đi từ trước
            da_gui.append((lo[0] + cho_toi_da, len(lo)))
            lo = []
        lo.append(t)
        if len(lo) == co_lo:
            da_gui.append((t, co_lo))
            lo = []
    if lo:
        da_gui.append((lo[0] + cho_toi_da, len(lo)))
    return da_gui
```

Chờ lâu hơn thì lô đầy hơn và GPU đỡ phí, nhưng người dùng thấy chậm hơn. `cho_toi_da` là núm vặn giữa hai điều đó.
````
