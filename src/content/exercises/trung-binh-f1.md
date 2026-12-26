---
title: Ba kiểu lấy trung bình F1
level: vừa
track: ml-tu-dau
lesson: overfitting-va-danh-gia-mo-hinh
minutes: 20
---

Bài phân loại có nhiều loại thì mỗi loại có một F1 riêng. Gộp chúng thành một con số có ba cách:

- `"macro"`: trung bình cộng F1 của các loại, loại nào cũng như nhau.
- `"weighted"`: trung bình có trọng số, loại nào nhiều mẫu thì nặng hơn.
- `"micro"`: cộng mọi lần đúng, báo nhầm và bỏ sót của tất cả các loại lại, rồi mới tính một F1.

Viết `f1_gop(that, doan, kieu)` với `that` và `doan` là danh sách nhãn. Danh sách các loại lấy từ **cả hai** danh sách. Loại nào chia cho 0 thì coi F1 của nó bằng 0.

```example
f1_gop(["a", "a", "a", "b"], ["a", "a", "b", "b"], "macro")
# → 0.7333
```

Loại `a` có F1 là 0,8, loại `b` là 0,667.

```starter
def f1_gop(that: list, doan: list, kieu: str) -> float:
    ...
```

```tests
T, D = ["a", "a", "a", "b"], ["a", "a", "b", "b"]
case(f1_gop, T, D, "macro", expected=(0.8 + 2 / 3) / 2, tol=1e-9)
case(f1_gop, T, D, "weighted", expected=(3 * 0.8 + 2 / 3) / 4, tol=1e-9)
case(f1_gop, T, D, "micro", expected=0.75, tol=1e-9)
case(f1_gop, [0] * 98 + [1, 1], [0] * 100, "macro", expected=0.4949, tol=1e-3, label="không bao giờ đoán loại hiếm")
case(f1_gop, [0] * 98 + [1, 1], [0] * 100, "micro", expected=0.98, tol=1e-9, label="cùng dữ liệu đó, micro thấy đẹp")
case(f1_gop, ["a", "a"], ["a", "c"], "macro", expected=1 / 3, tol=1e-9, label="đoán ra một loại không có thật")
```

```hint
Với mỗi loại `c`, đếm ba con số: đoán `c` và đúng là `c` (TP), đoán `c` nhưng không phải (FP), là `c` nhưng đoán khác (FN). Khi đó $F_1 = \dfrac{2\,TP}{2\,TP + FP + FN}$.
```

```hint
Với micro, mỗi lần đoán sai vừa là một FP của loại này vừa là một FN của loại kia. Thử tính xem micro F1 cuối cùng bằng con số quen thuộc nào.
```

````solution
```python
def f1_gop(that: list, doan: list, kieu: str) -> float:
    dem = {}
    for c in sorted(set(that) | set(doan), key=str):
        tp = sum(t == c and d == c for t, d in zip(that, doan))
        dem[c] = (tp, doan.count(c) - tp, that.count(c) - tp)  # TP, FP, FN

    def f1(tp: int, fp: int, fn: int) -> float:
        mau = 2 * tp + fp + fn
        return 2 * tp / mau if mau else 0.0

    if kieu == "micro":
        return f1(*(sum(x) for x in zip(*dem.values())))
    diem = {c: f1(*x) for c, x in dem.items()}
    if kieu == "macro":
        return sum(diem.values()) / len(diem)
    return sum(diem[c] * that.count(c) for c in dem) / len(that)
```

Khi mỗi mẫu có đúng một nhãn, micro F1 **chính là accuracy**. Ai báo cáo "micro F1 98%" cho bài toán lệch nhãn thì cũng như chưa báo cáo gì.

Nhìn hai ca có 98 mẫu loại 0 và 2 mẫu loại 1: cùng một mô hình vô dụng, micro cho 0,98 còn macro cho 0,49. Muốn các loại hiếm được đối xử công bằng thì dùng macro.
````
