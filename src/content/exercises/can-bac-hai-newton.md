---
title: Tự tính căn bậc hai
level: dễ
track: toan-ung-dung
lesson: gioi-han-dao-ham-tich-phan
minutes: 10
---

Muốn tìm $\sqrt{a}$ là giải $x^2 - a = 0$. Phương pháp Newton bắt đầu từ một số đoán rồi lặp:

$$
x \leftarrow \frac{1}{2}\left(x + \frac{a}{x}\right)
$$

Viết `can_bac_hai(a)` với `a >= 0`, chính xác tới $10^{-9}$, không dùng `math.sqrt` hay `** 0.5`.

```starter
def can_bac_hai(a: float) -> float:
    ...
```

```tests
case(can_bac_hai, 9, expected=3.0, tol=1e-8)
case(can_bac_hai, 2, expected=1.4142135624, tol=1e-8)
case(can_bac_hai, 0, expected=0.0, tol=1e-8)
case(can_bac_hai, 1e8, expected=1e4, tol=1e-8, hidden=True)
case(can_bac_hai, 0.0001, expected=0.01, tol=1e-8, hidden=True)
```

```hint
Xử lý riêng `a == 0`. Dừng khi hai lần lặp liên tiếp gần như không khác nhau.
```

````solution
```python
def can_bac_hai(a: float) -> float:
    if a == 0:
        return 0.0
    x = max(a, 1.0)                      # luôn lớn hơn hoặc bằng căn
    while True:
        moi = (x + a / x) / 2
        if abs(moi - x) <= 1e-12 * moi:
            return moi
        x = moi
```

Khi đã tới gần, mỗi vòng lặp làm số chữ số đúng tăng gấp đôi: 1, 2, 4, 8, 16.
````
