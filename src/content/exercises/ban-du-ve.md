---
title: Bán dư vé
level: vừa
track: toan-ung-dung
lesson: phan-phoi-xac-suat
minutes: 25
---

Chuyến bay có `ghe` ghế. Mỗi khách đã mua vé có xác suất `den` thực sự tới sân bay, không ai ảnh hưởng ai. Hãng muốn bán dư, nhưng xác suất có khách bị thiếu ghế không được vượt quá `rui_ro`.

Viết `ban_toi_da(ghe, den, rui_ro)` trả về số vé nhiều nhất nên bán.

```example
ban_toi_da(100, 0.9, 0.05)
# → 106
```

Bán 105 vé thì xác suất hơn 100 người tới là 1,7%. Bán 106 vé thì lên 4,0%, và 107 vé đã là 8,1%.

```starter
def ban_toi_da(ghe: int, den: float, rui_ro: float) -> int:
    ...
```

```tests
case(ban_toi_da, 100, 0.9, 0.05, expected=106)
case(ban_toi_da, 100, 1.0, 0.05, expected=100, label="ai cũng tới thì không bán dư được")
case(ban_toi_da, 1, 0.5, 0.3, expected=2, label="một ghế")
case(ban_toi_da, 10, 0.8, 0.0, expected=10, label="không chấp nhận rủi ro nào")
case(ban_toi_da, 180, 0.93, 0.01, expected=186, label="máy bay 180 ghế", hidden=True)
case(ban_toi_da, 1000, 0.95, 0.05, expected=1041, label="hội trường lớn", hidden=True)
```

```hint
Bán `n` vé thì số người tới tuân theo phân phối nhị thức. Xác suất thiếu ghế là $P(X > \text{ghe})$, tức là cộng $\binom{n}{k} p^k (1-p)^{n-k}$ với $k$ từ `ghe + 1` tới `n`.
```

```hint
Bán thêm vé thì rủi ro chỉ tăng. Vậy cứ tăng `n` từ `ghe` cho tới khi vượt mức cho phép. `math.comb(n, k)` cho số tổ hợp.
```

````solution
```python
import math


def thieu_ghe(n: int, ghe: int, p: float) -> float:
    return sum(math.comb(n, k) * p**k * (1 - p) ** (n - k)
               for k in range(ghe + 1, n + 1))


def ban_toi_da(ghe: int, den: float, rui_ro: float) -> int:
    n = ghe
    while thieu_ghe(n + 1, ghe, den) <= rui_ro:
        n += 1
    return n
```

Nghĩ theo trung bình thì sai: 100 ghế, 90% khách tới, vậy bán 111 vé là "trung bình vừa khít". Nhưng khi đó gần một nửa số chuyến sẽ thiếu ghế. Phân phối cho bạn biết *phần đuôi*, thứ mà trung bình giấu đi.

Giả định "không ai ảnh hưởng ai" cũng đáng ngờ: một gia đình năm người thì hoặc cùng tới, hoặc cùng không. Khi đó phần đuôi dày hơn, và phải bán dư ít hơn con số này.
````
