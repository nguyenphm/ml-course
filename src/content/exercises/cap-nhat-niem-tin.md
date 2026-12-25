---
title: Cập nhật niềm tin sau mỗi lần thử
level: vừa
track: toan-ung-dung
lesson: xac-suat-va-bayes
minutes: 12
---

Một bệnh có tỉ lệ `truoc` trong dân số. Xét nghiệm dương tính với xác suất `nhay` nếu có bệnh, và xác suất `bao_nham` nếu không. Cho list kết quả (`True` là dương tính), các lần độc lập khi đã biết có bệnh hay không. Trả về list xác suất có bệnh **sau từng lần**.

```starter
def cap_nhat(truoc: float, nhay: float, bao_nham: float,
             ket_qua: list[bool]) -> list[float]:
    ...
```

```tests
case(cap_nhat, 0.01, 0.95, 0.05, [True], expected=[0.161017], tol=1e-5)
case(cap_nhat, 0.01, 0.95, 0.05, [True, True], expected=[0.161017, 0.784784], tol=1e-5)
case(cap_nhat, 0.5, 0.9, 0.1, [True, False], expected=[0.9, 0.5])
case(cap_nhat, 0.3, 0.8, 0.2, [], expected=[])
case(cap_nhat, 0.1, 0.9, 0.2, [False, False, True], expected=[0.013699, 0.001733, 0.007752], tol=1e-4, hidden=True)
```

```hint
Âm tính thì dùng `1 - nhay` và `1 - bao_nham` thay cho hai xác suất kia.
```

```hint
Kết quả của lần này là xác suất ban đầu của lần sau.
```

````solution
```python
def cap_nhat(truoc: float, nhay: float, bao_nham: float,
             ket_qua: list[bool]) -> list[float]:
    p, lich_su = truoc, []
    for duong in ket_qua:
        neu_benh = nhay if duong else 1 - nhay
        neu_khoe = bao_nham if duong else 1 - bao_nham
        p = p * neu_benh / (p * neu_benh + (1 - p) * neu_khoe)
        lich_su.append(p)
    return lich_su
```

Mỗi lần thử là một lần dùng công thức Bayes. Tử số là "có bệnh và ra kết quả này", mẫu số là tổng mọi cách ra kết quả này. Kết quả của lần này trở thành xác suất ban đầu của lần sau.

Được phép nối chuỗi như vậy là nhờ đề cho các lần độc lập khi đã biết có bệnh hay không. Ngoài đời, người có cơ địa dễ dương tính giả thì thử lại cũng dễ dương tính giả. Khi đó 78% sau hai lần dương tính là con số quá lạc quan.
````
