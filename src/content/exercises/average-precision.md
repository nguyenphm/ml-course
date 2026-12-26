---
title: Average precision của một loại vật
level: vừa
track: deep-learning
lesson: phat-hien-vat-the-va-phan-vung
minutes: 25
---

Mô hình phát hiện vật thể đưa ra một loạt khung. Phần ghép khung với vật thật đã làm xong, bạn chỉ còn tính điểm. Viết `average_precision(diem, dung, so_vat)`:

- `diem[i]`: điểm tự tin của khung `i`. `dung[i]`: 1 nếu khung đó đúng, 0 nếu sai. `so_vat`: tổng số vật thật.
- Xếp các khung theo điểm từ cao xuống. Hai khung bằng điểm thì giữ nguyên thứ tự ban đầu.
- Sau $k$ khung đầu, precision là số khung đúng chia cho $k$. Thay mỗi precision bằng số lớn nhất từ vị trí đó trở về sau.
- Cộng precision (đã thay) tại những khung đúng, rồi chia cho `so_vat`.

Không có vật thật nào thì trả về 0. Không có khung nào cũng trả về 0.

```example
average_precision([0.95, 0.9, 0.82, 0.75, 0.6, 0.55, 0.3], [1, 1, 0, 1, 0, 1, 0], 5)
# → 0.6833333333333333
```

```starter
def average_precision(diem: list[float], dung: list[int],
                      so_vat: int) -> float:
    ...
```

```tests
case(average_precision, [0.95, 0.9, 0.82, 0.75, 0.6, 0.55, 0.3], [1, 1, 0, 1, 0, 1, 0], 5, expected=0.6833333333333333, tol=1e-9)
case(average_precision, [0.2, 0.9], [1, 0], 1, expected=0.5, tol=1e-9, label="phải xếp theo điểm trước")
case(average_precision, [0.9], [1], 4, expected=0.25, tol=1e-9, label="tìm được một trong bốn vật")
case(average_precision, [0.5, 0.4, 0.3], [0, 0, 0], 2, expected=0.0, tol=1e-9, label="sai hết")
case(average_precision, [], [], 3, expected=0.0, tol=1e-9, label="mô hình im lặng")
case(average_precision, [0.7], [0], 0, expected=0.0, tol=1e-9, label="ảnh không có vật nào", hidden=True)
```

```hint
Đi từ cuối về đầu và giữ số lớn nhất đã gặp thì có ngay precision đã thay. Với NumPy: `np.maximum.accumulate(p[::-1])[::-1]`.
```

````solution
```python
def average_precision(diem: list[float], dung: list[int],
                      so_vat: int) -> float:
    if so_vat == 0:
        return 0.0
    thu_tu = sorted(range(len(diem)), key=lambda i: -diem[i])
    dung = [dung[i] for i in thu_tu]
    precision, tp = [], 0
    for k, d in enumerate(dung, 1):
        tp += d
        precision.append(tp / k)
    tong = lon_nhat = 0.0
    for p, d in zip(reversed(precision), reversed(dung)):
        lon_nhat = max(lon_nhat, p)
        tong += lon_nhat * d
    return tong / so_vat
```

Chia cho `so_vat` chứ không phải cho số khung đúng: vật bị bỏ sót đóng góp 0 điểm. Nhờ vậy, một mô hình rụt rè chỉ dám vẽ một khung đúng không thể được điểm tuyệt đối.
````
