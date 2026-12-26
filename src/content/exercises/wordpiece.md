---
title: Cắt từ kiểu WordPiece
level: vừa
track: deep-learning
lesson: bert-va-hugging-face
minutes: 20
---

BERT cắt một từ thành các mảnh có trong từ điển theo kiểu **tham lam**: đứng ở đầu phần còn lại, lấy mảnh dài nhất có trong từ điển, rồi đi tiếp. Mảnh không nằm ở đầu từ được viết kèm `##` phía trước, cả trong từ điển lẫn trong kết quả.

Viết `wordpiece(tu, tu_dien)` trả về list các mảnh. Nếu tới một chỗ nào đó không có mảnh nào khớp thì trả về `["[UNK]"]` cho cả từ.

```example
wordpiece("playing", {"play", "##ing", "pl", "##ay", "p"})
# → ["play", "##ing"]
```

```starter
def wordpiece(tu: str, tu_dien: set[str]) -> list[str]:
    ...
```

```tests
T = {"play", "##ing", "pl", "##ay", "p"}
case(wordpiece, "playing", T, expected=["play", "##ing"])
case(wordpiece, "pay", T, expected=["p", "##ay"], label="phải lùi về mảnh ngắn")
case(wordpiece, "play", T, expected=["play"], label="cả từ có sẵn")
case(wordpiece, "ing", T, expected=["[UNK]"], label="##ing không được đứng đầu từ")
case(wordpiece, "plays", T, expected=["[UNK]"], label="kẹt ở cuối thì cả từ là UNK")
case(wordpiece, "unaffable", {"un", "##aff", "##able", "##a", "##ff"}, expected=["un", "##aff", "##able"], hidden=True)
case(wordpiece, "aaaa", {"a", "##a", "##aa"}, expected=["a", "##aa", "##a"], label="tham lam từ trái sang", hidden=True)
```

```hint
Dùng hai con trỏ: `dau` là chỗ đang đứng, `cuoi` chạy từ hết từ lùi dần về `dau + 1`. Gặp mảnh có trong từ điển thì dừng lùi.
```

````solution
```python
def wordpiece(tu: str, tu_dien: set[str]) -> list[str]:
    ra, dau = [], 0
    while dau < len(tu):
        for cuoi in range(len(tu), dau, -1):
            manh = ("##" if dau else "") + tu[dau:cuoi]
            if manh in tu_dien:
                ra.append(manh)
                dau = cuoi
                break
        else:  # lùi hết mà không có mảnh nào khớp
            return ["[UNK]"]
    return ra
```

`for ... else` chạy nhánh `else` khi vòng lặp không gặp `break`. BPE thì khác: nó áp dụng lại các lần dán cặp theo đúng thứ tự đã học, và lùi được về từng byte nên không bao giờ có `[UNK]`.
````
