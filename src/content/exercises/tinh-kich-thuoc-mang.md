---
title: Ảnh nhỏ dần qua từng lớp
level: dễ
track: deep-learning
lesson: mang-tich-chap-cnn
minutes: 10
---

Lỗi hay gặp nhất khi ráp mạng CNN là tính sai số đầu vào của lớp tuyến tính. Viết `kich_thuoc(n, lop)`: `n` là cạnh ảnh, `lop` là list các bộ `(kernel, stride, padding)` cho cả tích chập lẫn pooling. Trả về list cạnh sau từng lớp. Nếu cạnh nhỏ hơn 1 thì ném `ValueError`.

```starter
def kich_thuoc(n: int, lop: list[tuple[int, int, int]]) -> list[int]:
    ...
```

```tests
case(kich_thuoc, 32, [(5, 1, 0), (2, 2, 0), (5, 1, 0), (2, 2, 0)], expected=[28, 14, 10, 5], label="mạng LeNet trên ảnh 32 × 32")
case(kich_thuoc, 224, [(7, 2, 3), (3, 2, 1)], expected=[112, 56], label="phần đầu của ResNet")
case(kich_thuoc, 7, [(3, 1, 1)], expected=[7])
case(kich_thuoc, 4, [(3, 1, 0), (3, 1, 0)], raises=ValueError, label="ảnh nhỏ hơn cả kernel")
case(kich_thuoc, 10, [], expected=[], hidden=True)
```

```hint
$\lfloor (n + 2p - k) / s \rfloor + 1$. Trong Python, `//` làm tròn xuống.
```

````solution
```python
def kich_thuoc(n: int, lop: list[tuple[int, int, int]]) -> list[int]:
    ket_qua = []
    for k, s, p in lop:
        n = (n + 2 * p - k) // s + 1
        if n < 1:
            raise ValueError("Ảnh đã nhỏ hơn kernel")
        ket_qua.append(n)
    return ket_qua
```

Công thức dùng chung cho cả tích chập lẫn pooling, và đầu ra của lớp này là đầu vào của lớp sau, nên một vòng lặp là đủ. Phép `//` của Python làm tròn xuống, đúng với dấu $\lfloor \cdot \rfloor$ trong công thức.

Cạnh cuối cùng cho biết lớp tuyến tính cần bao nhiêu đầu vào: số kênh nhân cạnh nhân cạnh. LeNet có 16 kênh ở lớp cuối, nên cần $16 \times 5 \times 5 = 400$.
````
