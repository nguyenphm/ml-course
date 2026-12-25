---
title: Bỏ khung trùng nhau
level: khó
track: deep-learning
lesson: mang-tich-chap-cnn
minutes: 20
---

Mô hình phát hiện vật thể thường vẽ nhiều khung quanh cùng một con mèo. Viết `iou(a, b)` cho hai khung `(x1, y1, x2, y2)`, rồi `nms(khung, diem, nguong)`: lấy khung điểm cao nhất, bỏ mọi khung còn lại có IoU với nó **lớn hơn** `nguong`, lặp lại. Trả về list chỉ số các khung được giữ, theo thứ tự điểm giảm dần.

```starter
def iou(a, b) -> float:
    ...


def nms(khung: list, diem: list[float], nguong: float) -> list[int]:
    ...
```

```tests
case(iou, (0, 0, 2, 2), (1, 1, 3, 3), expected=1 / 7)
case(iou, (0, 0, 1, 1), (5, 5, 6, 6), expected=0.0, label="hai khung rời nhau")
case(nms, [(0, 0, 10, 10), (1, 1, 10, 10), (20, 20, 30, 30)], [0.8, 0.9, 0.7], 0.5, expected=[1, 2])
case(nms, [(0, 0, 10, 10), (0, 0, 10, 10)], [0.5, 0.6], 1.0, expected=[1, 0], label="ngưỡng 1 thì không bỏ khung nào", hidden=True)
case(nms, [], [], 0.5, expected=[], hidden=True)
```

```hint
Phần giao: `max(x1)`, `max(y1)`, `min(x2)`, `min(y2)`. Chiều rộng hoặc chiều cao âm nghĩa là không giao nhau.
```

````solution
```python
def iou(a, b) -> float:
    rong = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    cao = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    giao = rong * cao
    dien_tich = [(k[2] - k[0]) * (k[3] - k[1]) for k in (a, b)]
    return giao / (sum(dien_tich) - giao)


def nms(khung: list, diem: list[float], nguong: float) -> list[int]:
    con = sorted(range(len(khung)), key=lambda i: -diem[i])
    giu = []
    while con:
        dau, *con = con
        giu.append(dau)
        con = [i for i in con if iou(khung[dau], khung[i]) <= nguong]
    return giu
```

`max(0, ...)` là chỗ quan trọng nhất của `iou`. Hai khung rời nhau cho chiều rộng và chiều cao âm, mà âm nhân âm lại ra một diện tích **dương** không có thật.

`nms` là thuật toán tham lam: khung điểm cao nhất còn lại chắc chắn được giữ, vì không còn khung nào đủ mạnh để loại nó. Hệ thống thật chạy `nms` riêng cho từng loại vật thể. Nếu gộp chung, con mèo nằm kín trên ghế có thể làm mất luôn cái ghế.
````
