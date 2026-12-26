---
title: Đoạn trích ngắn nhất
level: khó
track: thuat-toan
lesson: cau-truc-du-lieu
minutes: 35
source: Minimum Window Substring <https://leetcode.com/problems/minimum-window-substring/>
---

Dưới mỗi kết quả, máy tìm kiếm hay hiện một đoạn trích ngắn có đủ các từ bạn gõ. Hãy tìm đoạn đó.

Viết `doan_trich(tu, can)`: `tu` là danh sách các từ của trang, `can` là danh sách từ khóa. Trả về cặp `[dau, cuoi]` là vị trí từ đầu và từ cuối của đoạn liền nhau **ngắn nhất** chứa đủ mọi từ khóa. Nếu có nhiều đoạn ngắn bằng nhau thì lấy đoạn đứng trước. Không có đoạn nào thì trả về `[]`.

Từ khóa nào xuất hiện hai lần trong `can` thì đoạn trích cũng phải có nó ít nhất hai lần.

```example
doan_trich("vá săm xe đạp rồi bơm lốp xe rồi thử săm".split(), ["săm", "xe"])
# → [1, 2]
```

```starter
def doan_trich(tu: list[str], can: list[str]) -> list[int]:
    ...
```

```tests
case(doan_trich, "vá săm xe đạp rồi bơm lốp xe rồi thử săm".split(), ["săm", "xe"], expected=[1, 2])
case(doan_trich, list("adobecodebanc"), list("abc"), expected=[9, 12])
case(doan_trich, ["a", "b"], ["c"], expected=[], label="thiếu từ khóa")
case(doan_trich, ["a", "x", "a", "a"], ["a", "a"], expected=[2, 3], label="cần hai lần cùng một từ")
case(doan_trich, ["a"], ["a", "a"], expected=[], label="không đủ số lần")
case(doan_trich, ["a", "b", "x", "b", "a"], ["b", "a"], expected=[0, 1], label="hai đoạn dài bằng nhau")
case(doan_trich, ["x"] * 100_000 + ["a"] + ["x"] * 100_000 + ["b"], ["a", "b"], expected=[100_000, 200_001], label="200.002 từ", hidden=True)
case(doan_trich, ["a", "b", "c", "d"] * 50_000, ["d", "a"], expected=[3, 4], label="lặp đi lặp lại", hidden=True)
```

```hint
Dùng một cửa sổ có hai đầu. Kéo đầu phải ra cho tới khi đủ từ, rồi rút đầu trái vào chừng nào vẫn còn đủ.
```

```hint
Để biết "đã đủ chưa" mà không phải đếm lại từ đầu, giữ một bộ đếm `thieu[tu]`, và một con số cho biết tổng cộng còn thiếu bao nhiêu từ. Mỗi bước chỉ sửa một ô.
```

````solution
```python
from collections import Counter


def doan_trich(tu: list[str], can: list[str]) -> list[int]:
    thieu = Counter(can)      # số âm nghĩa là đang thừa
    con_thieu = len(can)
    tot, trai = [], 0
    for phai, t in enumerate(tu):
        if thieu[t] > 0:
            con_thieu -= 1
        thieu[t] -= 1
        while con_thieu == 0:
            if not tot or phai - trai < tot[1] - tot[0]:
                tot = [trai, phai]
            bo = tu[trai]
            thieu[bo] += 1
            if thieu[bo] > 0:
                con_thieu += 1
            trai += 1
    return tot
```

Hai vòng lặp lồng nhau nhưng tổng cộng vẫn là $O(n)$: đầu trái chỉ đi tới, không bao giờ lùi, nên cả bài nó bước nhiều nhất $n$ lần.

Mẹo nhỏ đáng nhớ là cho phép bộ đếm xuống âm. Từ không cần thì âm từ đầu và không bao giờ làm `con_thieu` thay đổi, nên không phải viết riêng trường hợp nào.
````
