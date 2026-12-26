---
title: Mô hình có công bằng giữa các nhóm?
level: vừa
track: ml-tu-dau
lesson: ai-co-trach-nhiem
minutes: 20
---

Viết `theo_nhom(y, doan, nhom)` nhận ba danh sách dài bằng nhau: nhãn thật (0 hoặc 1), dự đoán (0 hoặc 1), và tên nhóm của từng người. Trả về từ điển, mỗi nhóm một bộ ba số đã làm tròn 3 chữ số:

1. **tỉ lệ được chọn:** phần người có `doan = 1`;
2. **TPR:** trong số người có `y = 1`, phần có `doan = 1`;
3. **PPV:** trong số người có `doan = 1`, phần có `y = 1`.

Khi mẫu số bằng 0 thì ghi `None`, vì "không có ai để tính" khác hẳn với "0%".

```example
theo_nhom([1, 1, 0, 1], [1, 0, 1, 1], ["A", "A", "A", "B"])
# → {"A": (0.667, 0.5, 0.5), "B": (1.0, 1.0, 1.0)}
```

```starter
def theo_nhom(y: list[int], doan: list[int], nhom: list[str]) -> dict:
    ...
```

```tests
case(theo_nhom, [1, 1, 0, 1], [1, 0, 1, 1], ["A", "A", "A", "B"], expected={"A": (0.667, 0.5, 0.5), "B": (1.0, 1.0, 1.0)})
case(theo_nhom, [0, 0, 1], [0, 0, 1], ["A", "A", "B"], expected={"A": (0.0, None, None), "B": (1.0, 1.0, 1.0)}, label="nhóm A không có ai trả đủ, cũng không ai được chọn")
case(theo_nhom, [1, 1, 1, 0, 0, 1, 0, 1], [1, 1, 0, 0, 1, 0, 0, 1], ["x", "x", "x", "x", "y", "y", "y", "y"], expected={"x": (0.5, 0.667, 1.0), "y": (0.5, 0.5, 0.5)}, label="cùng tỉ lệ được chọn mà TPR và PPV khác nhau")
case(theo_nhom, [0, 0], [1, 1], ["A", "A"], expected={"A": (1.0, None, 0.0)}, label="chọn hết mà không ai đúng", hidden=True)
case(theo_nhom, [], [], [], expected={}, label="không có ai", hidden=True)
```

```hint
Với mỗi nhóm, gom vị trí của các thành viên trước, rồi tính ba con số trên các vị trí đó.
```

```hint
Viết một hàm nhỏ `chia(a, b)` trả về `None` khi `b == 0`.
```

````solution
```python
def theo_nhom(y: list[int], doan: list[int], nhom: list[str]) -> dict:
    def chia(a: int, b: int) -> float | None:
        return round(a / b, 3) if b else None

    ket_qua = {}
    for g in dict.fromkeys(nhom):
        cap = [(t, d) for t, d, h in zip(y, doan, nhom) if h == g]
        chon = sum(d for _, d in cap)
        tot = sum(t for t, _ in cap)
        ca_hai = sum(t and d for t, d in cap)
        ket_qua[g] = (chia(chon, len(cap)), chia(ca_hai, tot),
                      chia(ca_hai, chon))
    return ket_qua
```

Khi báo cáo, hãy kèm số người của mỗi nhóm. TPR 100% tính trên hai người thì chưa nói lên điều gì.
````
