---
title: Cộng chữ số tới khi còn một
level: dễ
track: python-co-ban
lesson: python-dieu-kien-va-vong-lap
minutes: 10
source: Add Digits <https://leetcode.com/problems/add-digits/>
---

Cho số nguyên không âm `n`. Cộng các chữ số của nó lại. Nếu kết quả còn từ hai chữ số trở lên thì làm tiếp, tới khi chỉ còn một chữ số.

Ví dụ `rut_gon(987)`: 9 + 8 + 7 = 24, rồi 2 + 4 = 6. Trả về `6`.

```starter
def rut_gon(n: int) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
case(rut_gon, 987, expected=6)
case(rut_gon, 5, expected=5)
case(rut_gon, 0, expected=0)
case(rut_gon, 99_999, expected=9)
case(rut_gon, 123_456_789, expected=9, hidden=True)
```

```hint
Có hai việc lặp lồng nhau: lặp để cộng các chữ số của một số, và lặp lại cả việc đó khi kết quả còn từ 10 trở lên.
```

```hint
Chữ số cuối của `n` là `n % 10`. Bỏ chữ số cuối đi thì còn `n // 10`.
```

````solution
```python
def rut_gon(n: int) -> int:
    while n >= 10:
        tong = 0
        while n > 0:
            tong += n % 10        # lấy chữ số cuối
            n //= 10              # bỏ chữ số cuối
        n = tong
    return n
```

Có cách viết ngắn hơn nhờ đổi sang chuỗi: `tong = sum(int(c) for c in str(n))`.

Người thích toán còn thấy kết quả chỉ phụ thuộc phần dư khi chia cho 9, vì 10, 100, 1000... đều dư 1 khi chia cho 9. Công thức một dòng là `0 if n == 0 else 1 + (n - 1) % 9`.
````
