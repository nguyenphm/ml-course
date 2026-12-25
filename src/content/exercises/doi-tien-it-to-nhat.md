---
title: Đổi tiền ít tờ nhất
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 25
source: Coin Change <https://leetcode.com/problems/coin-change/>
---

Có các mệnh giá `coins`, mỗi loại dùng bao nhiêu tờ cũng được. Tìm số tờ ít nhất để được đúng `amount`. Không đổi được thì trả về `-1`.

Ví dụ `coins = [1, 5, 11]`, `amount = 15` trả về `3` (ba tờ 5). Lấy tờ lớn nhất trước thì ra 11 + 1 + 1 + 1 + 1, tới 5 tờ.

```starter
def coin_change(coins: list[int], amount: int) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
case(coin_change, [1, 5, 11], 15, expected=3)
case(coin_change, [1, 2, 5], 11, expected=3)
case(coin_change, [2], 3, expected=-1)
case(coin_change, [7], 0, expected=0)
case(coin_change, [1, 2, 5, 10, 20, 50, 100, 200, 500], 9_999, expected=27, label="coin_change(9 mệnh giá, 9999)")
```

```hint
Gọi `it_nhat[s]` là số tờ ít nhất để được `s`. Tờ cuối cùng bỏ vào có mệnh giá `c`, vậy trước đó đã có bao nhiêu?
```

```hint
`it_nhat[s] = 1 + min(it_nhat[s - c])` với mọi `c <= s`. Tính lần lượt từ `s = 1` tới `amount`.
```

````solution
```python
def coin_change(coins: list[int], amount: int) -> int:
    VO_CUNG = amount + 1                       # lớn hơn mọi đáp án có thể
    it_nhat = [0] + [VO_CUNG] * amount
    for s in range(1, amount + 1):
        for c in coins:
            if c <= s:
                it_nhat[s] = min(it_nhat[s], it_nhat[s - c] + 1)
    return it_nhat[amount] if it_nhat[amount] < VO_CUNG else -1
```

Cách "luôn lấy tờ lớn nhất trước" gọi là **tham lam** (greedy). Với tiền thật nó cho đáp án đúng nhờ mệnh giá được thiết kế khéo, còn với mệnh giá bất kỳ thì không. Khi định dùng tham lam, hãy thử tìm một phản ví dụ nhỏ trước.
````
