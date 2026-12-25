---
title: Số nguyên tố
level: vừa
track: python-co-ban
lesson: python-dieu-kien-va-vong-lap
minutes: 15
---

Số nguyên tố là số lớn hơn 1 và chỉ chia hết cho 1 và chính nó. Viết hàm `la_nguyen_to(n)` trả về `True` hoặc `False`.

**Yêu cầu tốc độ:** có test với số cỡ một nghìn tỉ. Thử chia cho mọi số từ 2 tới `n` thì không kịp.

```starter
def la_nguyen_to(n: int) -> bool:
    # Viết code của bạn ở đây
    ...
```

```tests
case(la_nguyen_to, 7, expected=True)
case(la_nguyen_to, 1, expected=False)
case(la_nguyen_to, 2, expected=True)
case(la_nguyen_to, 49, expected=False)
case(la_nguyen_to, 1_000_003, expected=True)
case(la_nguyen_to, 999_999_999_989, expected=True)
case(la_nguyen_to, 0, expected=False, hidden=True)
```

```hint
Nếu $n = a \times b$ thì ít nhất một trong hai số không vượt quá $\sqrt{n}$. Vậy chỉ cần thử tới đâu?
```

```hint
Điều kiện lặp `i * i <= n` tránh được phép căn bậc hai và sai số của nó. Với một nghìn tỉ thì chỉ cần thử tới một triệu.
```

````solution
```python
def la_nguyen_to(n: int) -> bool:
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False          # tìm thấy một ước là đủ kết luận
        i += 1
    return True
```

Với $n = 49$, nếu viết `i * i < n` thì vòng lặp dừng trước khi thử 7 và kết luận sai. Bình phương của một số nguyên tố là trường hợp biên đáng thử nhất ở bài này.
````
