---
title: Leo cầu thang
level: dễ
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 12
source: Climbing Stairs <https://leetcode.com/problems/climbing-stairs/>
---

Cầu thang có `n` bậc, mỗi lần bạn bước 1 hoặc 2 bậc. Có bao nhiêu cách khác nhau để lên tới đỉnh?

Ví dụ `n = 3` có 3 cách: 1+1+1, 1+2, 2+1.

```starter
def climb_stairs(n: int) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
case(climb_stairs, 3, expected=3)
case(climb_stairs, 1, expected=1)
case(climb_stairs, 2, expected=2)
case(climb_stairs, 10, expected=89)
case(climb_stairs, 90, expected=4660046610375530309, label="climb_stairs(90)")
```

```hint
Bước cuối cùng là 1 bậc hay 2 bậc? Mỗi trường hợp dẫn về một bài toán nhỏ hơn.
```

```hint
Đệ quy trực tiếp với `n = 90` sẽ không bao giờ xong. Hãy tính từ bậc thấp lên và nhớ hai kết quả gần nhất.
```

````solution
```python
def climb_stairs(n: int) -> int:
    truoc, nay = 1, 1                 # số cách tới bậc 0 và bậc 1
    for _ in range(n - 1):
        truoc, nay = nay, truoc + nay
    return nay
```

Dãy kết quả 1, 2, 3, 5, 8... chính là dãy Fibonacci. Bài **quy hoạch động** nào cũng có ba phần: trạng thái (số cách tới bậc `i`), công thức chuyển (cộng hai bậc trước), và điểm bắt đầu.
````
