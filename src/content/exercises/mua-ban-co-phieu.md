---
title: Mua một ngày, bán một ngày
level: dễ
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 12
source: Best Time to Buy and Sell Stock <https://leetcode.com/problems/best-time-to-buy-and-sell-stock/>
---

`prices[i]` là giá ngày thứ `i`. Bạn mua một lần và bán một lần vào ngày sau đó. Viết hàm `max_profit(prices)` trả về tiền lời lớn nhất. Không lời được thì trả về 0.

```starter
def max_profit(prices: list[int]) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
case(max_profit, [7, 1, 5, 3, 6, 4], expected=5)
case(max_profit, [7, 6, 4, 3, 1], expected=0)
case(max_profit, [3], expected=0)
case(max_profit, [2, 9, 1, 5], expected=7)
case(max_profit, list(range(100_000, 0, -1)) + [50_000], expected=49_999, label="max_profit(100.001 ngày)")
```

```hint
Nếu bán vào hôm nay thì ngày mua tốt nhất là ngày nào? Cần nhớ gì để trả lời được ngay?
```

````solution
```python
def max_profit(prices: list[int]) -> int:
    re_nhat = prices[0]
    loi = 0
    for gia in prices:
        re_nhat = min(re_nhat, gia)       # rẻ nhất tính tới hôm nay
        loi = max(loi, gia - re_nhat)
    return loi
```

Với `[2, 9, 1, 5]`, ngày rẻ nhất là ngày giá 1 nhưng cặp tốt nhất lại là mua 2 bán 9. Lấy "giá cao nhất trừ giá thấp nhất" sẽ sai vì quên mất mua phải trước bán.
````
