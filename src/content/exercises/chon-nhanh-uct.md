---
title: MCTS chọn nhánh nào để nghĩ tiếp?
level: dễ
track: deep-learning
lesson: policy-gradient
minutes: 10
---

Ở một thế cờ, nước thứ $a$ đã được thử `ghe[a]` lần và thu về tổng điểm `diem[a]`. MCTS chọn nước có điểm UCT cao nhất:

$$
\mathrm{UCT}(a) = \frac{W_a}{N_a} + c \sqrt{\frac{\log N}{N_a}}, \qquad N = \sum_a N_a
$$

Viết `chon_nhanh(ghe, diem, c=1.4)` trả về vị trí của nước được chọn. Nước nào chưa thử lần nào thì được chọn trước, lấy nước đứng đầu danh sách. Hai nước bằng điểm nhau thì lấy nước đứng trước.

```example
chon_nhanh([50, 5, 45], [30, 2, 20])
# → 1
```

```starter
import math


def chon_nhanh(ghe: list[int], diem: list[float], c: float = 1.4) -> int:
    ...
```

```tests
case(chon_nhanh, [50, 5, 45], [30, 2, 20], expected=1, label="ít thử thì được tò mò thêm")
case(chon_nhanh, [50, 5, 45], [30, 2, 20], 0.0, expected=0, label="không tò mò thì chọn trung bình cao nhất")
case(chon_nhanh, [3, 0, 0], [3, 0, 0], expected=1, label="chưa thử thì đi trước")
case(chon_nhanh, [10, 10, 10], [6, 7, 5], expected=1, label="thử đều nhau thì so điểm")
case(chon_nhanh, [4, 4], [2, 2], expected=0, label="bằng điểm thì lấy nước đứng trước", hidden=True)
```

```hint
Xử lý các nước chưa thử trước, nếu không bạn sẽ chia cho 0.
```

````solution
```python
import math


def chon_nhanh(ghe: list[int], diem: list[float], c: float = 1.4) -> int:
    if 0 in ghe:
        return ghe.index(0)
    log_n = math.log(sum(ghe))

    def uct(a: int) -> float:
        return diem[a] / ghe[a] + c * math.sqrt(log_n / ghe[a])

    return max(range(len(ghe)), key=uct)
```

Nước thứ hai trong ví dụ có trung bình thấp nhất, 0,4, nhưng mới thử 5 lần nên chưa đủ bằng chứng để bỏ. Đó là toàn bộ ý tưởng của UCB.
````
