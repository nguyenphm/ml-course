---
title: FizzBuzz
level: dễ
track: python-co-ban
lesson: python-dieu-kien-va-vong-lap
minutes: 10
source: Fizz Buzz <https://leetcode.com/problems/fizz-buzz/>
---

Câu hỏi phỏng vấn nổi tiếng nhất thế giới. Viết hàm `fizz_buzz(n)` trả về list `n` chuỗi, ứng với các số từ 1 tới `n`:

- số chia hết cho cả 3 và 5: `"FizzBuzz"`
- chỉ chia hết cho 3: `"Fizz"`
- chỉ chia hết cho 5: `"Buzz"`
- còn lại: chính số đó, viết dưới dạng chuỗi

```starter
def fizz_buzz(n: int) -> list[str]:
    # Viết code của bạn ở đây
    ...
```

```tests
case(fizz_buzz, 5, expected=["1", "2", "Fizz", "4", "Buzz"])
case(fizz_buzz, 1, expected=["1"])
case(fizz_buzz, 15, expected=["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"])
case(lambda n: fizz_buzz(n)[-1], 30, expected="FizzBuzz", hidden=True, label="phần tử cuối của fizz_buzz(30)")
```

```hint
Kiểm tra trường hợp nào trước? Nếu hỏi "chia hết cho 3" trước thì số 15 dừng lại ở đó và chỉ ra Fizz.
```

````solution
```python
def fizz_buzz(n: int) -> list[str]:
    ket_qua = []
    for i in range(1, n + 1):
        if i % 15 == 0:               # chia hết cho cả 3 và 5
            ket_qua.append("FizzBuzz")
        elif i % 3 == 0:
            ket_qua.append("Fizz")
        elif i % 5 == 0:
            ket_qua.append("Buzz")
        else:
            ket_qua.append(str(i))
    return ket_qua
```

Bài này dễ mà vẫn được hỏi vì nó lộ ra hai lỗi cơ bản: quên rằng `range(n)` bắt đầu từ 0 và dừng trước `n`, và đặt điều kiện rộng trước điều kiện hẹp.
````
