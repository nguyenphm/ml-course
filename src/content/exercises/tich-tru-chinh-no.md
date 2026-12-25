---
title: Tích của mọi phần tử khác
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 20
source: Product of Array Except Self <https://leetcode.com/problems/product-of-array-except-self/>
---

Cho list `nums`, trả về list `out` sao cho `out[i]` là tích của mọi phần tử **trừ** `nums[i]`.

Không dùng phép chia, và phải chạy trong $O(n)$.

Ví dụ `[1, 2, 3, 4]` trả về `[24, 12, 8, 6]`.

```starter
def product_except_self(nums: list[int]) -> list[int]:
    # Viết code của bạn ở đây
    ...
```

```tests
case(product_except_self, [1, 2, 3, 4], expected=[24, 12, 8, 6])
case(product_except_self, [0, 4, 5], expected=[20, 0, 0])
case(product_except_self, [0, 4, 0], expected=[0, 0, 0])
case(product_except_self, [-1, 2], expected=[2, -1])
case(product_except_self, [1] * 100_000, expected=[1] * 100_000, label="product_except_self(100.000 số 1)")
```

```hint
Tích của mọi phần tử trừ `nums[i]` bằng tích phần bên trái nhân tích phần bên phải của nó.
```

```hint
Đi một lượt từ trái sang để có tích bên trái, một lượt từ phải về để nhân thêm tích bên phải.
```

````solution
```python
def product_except_self(nums: list[int]) -> list[int]:
    out = [1] * len(nums)
    trai = 1
    for i, x in enumerate(nums):
        out[i] = trai                      # tích mọi số đứng trước i
        trai *= x
    phai = 1
    for i in range(len(nums) - 1, -1, -1):
        out[i] *= phai                     # nhân với tích mọi số đứng sau
        phai *= nums[i]
    return out
```

Vì sao đề cấm phép chia? Vì tính tích tổng rồi chia cho từng số sẽ hỏng ngay khi có số 0.

Ý "một lượt đi, một lượt về" chính là cách backpropagation làm việc: lượt đi tính các giá trị trung gian, lượt về nhân dồn đạo hàm.
````
