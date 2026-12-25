---
title: Tự viết autograd
level: khó
track: deep-learning
lesson: mang-neural-va-backpropagation
minutes: 30
---

Viết class `So` bọc một con số và tự nhớ nó được tính ra từ đâu. Cần hỗ trợ `+`, `*`, `.relu()` và `.backward()`. Sau khi gọi `z.backward()`, mỗi số $a$ tham gia tính $z$ phải có thuộc tính `.grad` là $\partial z / \partial a$. Cộng và nhân với số Python thường (`a + 1`, `2 * a`) cũng phải chạy được.

```example
a, b = So(2.0), So(-3.0)
c = a * b + a
c.backward()
(c.gia_tri, a.grad, b.grad)
# → (-4.0, -2.0, 2.0)
```

```starter
class So:
    def __init__(self, gia_tri: float):
        self.gia_tri = gia_tri
        self.grad = 0.0

    # Viết __add__, __mul__, __radd__, __rmul__, relu và backward
```

```tests
def tinh_1():
    a, b = So(2.0), So(-3.0); c = a * b + a; c.backward(); return c.gia_tri, a.grad, b.grad
def tinh_2():
    a = So(3.0); (a * a + a).backward(); return a.grad
def tinh_3():
    x, w1, w2 = So(1.0), So(2.0), So(3.0); e = (x * w1).relu() * w2 + -4.0; (e * e).backward(); return w1.grad, w2.grad
def tinh_4():
    a = So(-2.0); (a.relu() + 5 * a + 1).backward(); return a.grad
def tinh_5():
    a = So(2.0); b = a * a; c = b + b; (c * b).backward(); return a.grad
case(tinh_1, expected=(-4.0, -2.0, 2.0), label="c = a·b + a với a = 2, b = −3")
case(tinh_2, expected=7.0, label="a² + a tại a = 3: một số dùng nhiều lần")
case(tinh_3, expected=(12.0, 8.0), label="mạng hai lớp, bình phương sai số")
case(tinh_4, expected=5.0, label="relu tắt khi đầu vào âm")
case(tinh_5, expected=64.0, label="đồ thị có nhánh gộp lại: thứ tự đi lùi quan trọng", hidden=True)
```

```hint
Mỗi phép tính tạo ra một `So` mới, nhớ các số cha và một hàm nhỏ biết cách chia gradient về cho cha.
```

```hint
Trong `backward`, xếp các số theo thứ tự topo (cha trước con), đặt `grad` của số cuối bằng 1, rồi duyệt ngược danh sách. Gradient phải **cộng dồn** `+=`.
```

````solution
```python
class So:
    def __init__(self, gia_tri: float, cha=()):
        self.gia_tri = gia_tri
        self.grad = 0.0
        self.cha = cha                 # list (số cha, đạo hàm theo cha)

    @staticmethod
    def boc(x):
        return x if isinstance(x, So) else So(x)

    def __add__(self, khac):
        khac = So.boc(khac)
        return So(self.gia_tri + khac.gia_tri, ((self, 1.0), (khac, 1.0)))

    def __mul__(self, khac):
        khac = So.boc(khac)
        return So(
            self.gia_tri * khac.gia_tri,
            ((self, khac.gia_tri), (khac, self.gia_tri)),
        )

    __radd__, __rmul__ = __add__, __mul__

    def relu(self):
        bat = self.gia_tri > 0
        return So(self.gia_tri if bat else 0.0, ((self, float(bat)),))

    def backward(self):
        thu_tu, da_qua = [], set()

        def xep(nut):
            if id(nut) not in da_qua:
                da_qua.add(id(nut))
                for cha, _ in nut.cha:
                    xep(cha)
                thu_tu.append(nut)

        xep(self)
        self.grad = 1.0
        for nut in reversed(thu_tu):
            for cha, dao_ham in nut.cha:
                cha.grad += dao_ham * nut.grad
```

Khoảng 40 dòng này là linh hồn của PyTorch. Phần còn lại của thư viện là làm điều tương tự cho tensor, trên GPU, với vài trăm phép tính.
````
