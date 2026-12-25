---
title: Tách từ kiểu BPE
level: khó
track: deep-learning
lesson: llm-va-fine-tuning
minutes: 22
---

Bộ tách từ BPE bắt đầu từ từng ký tự, rồi lặp lại: tìm cặp ký hiệu đứng cạnh nhau hay gặp nhất và gộp thành một ký hiệu mới. Viết `hoc_bpe(tu, so_lan)` với `tu` là dict `{từ: số lần xuất hiện}`. Trả về list các cặp đã gộp theo thứ tự. Bằng nhau thì chọn cặp nhỏ hơn theo thứ tự chữ cái (so sánh tuple). Dừng sớm khi không còn cặp nào.

```starter
def hoc_bpe(tu: dict[str, int], so_lan: int) -> list[tuple[str, str]]:
    ...
```

```tests
case(hoc_bpe, {"aab": 1}, 1, expected=[("a", "a")])
case(hoc_bpe, {"low": 5, "lower": 2, "newest": 6, "widest": 3}, 3, expected=[("e", "s"), ("es", "t"), ("l", "o")])
case(hoc_bpe, {"ab": 1}, 5, expected=[("a", "b")], label="hết cặp thì dừng")
case(hoc_bpe, {"hoc": 3, "hoa": 2, "toc": 4}, 3, expected=[("o", "c"), ("t", "oc"), ("h", "oc")], hidden=True)
case(hoc_bpe, {"aaaa": 1}, 2, expected=[("a", "a"), ("aa", "aa")], label="cặp chồng lên nhau", hidden=True)
```

```hint
Lưu mỗi từ thành một tuple ký hiệu, ví dụ `("l", "o", "w")`. Đếm cặp bằng `zip(k, k[1:])`, nhân với số lần của từ.
```

```hint
Khi gộp, duyệt từ trái sang phải: nếu hai ký hiệu liên tiếp đúng là cặp cần gộp thì nối lại và nhảy 2 bước.
```

````solution
```python
from collections import Counter


def gop(k: tuple, cap: tuple) -> tuple:
    moi, i = [], 0
    while i < len(k):
        if k[i : i + 2] == cap:
            moi.append(cap[0] + cap[1])
            i += 2
        else:
            moi.append(k[i])
            i += 1
    return tuple(moi)


def hoc_bpe(tu: dict[str, int], so_lan: int) -> list[tuple[str, str]]:
    bang = {tuple(t): so for t, so in tu.items()}
    da_gop = []
    for _ in range(so_lan):
        dem = Counter()
        for k, so in bang.items():
            for cap in zip(k, k[1:]):
                dem[cap] += so
        if not dem:
            break
        cap = min(dem, key=lambda c: (-dem[c], c))
        bang = {gop(k, cap): so for k, so in bang.items()}
        da_gop.append(cap)
    return da_gop
```

Vì bảng gộp học chủ yếu từ tiếng Anh, một từ tiếng Việt có dấu thường bị cắt thành nhiều token hơn, nên cùng một nội dung mà tốn tiền hơn.
````
