---
title: Cách cắt câu có xác suất cao nhất
level: khó
track: deep-learning
lesson: llm-va-fine-tuning
minutes: 35
---

Bộ tách token kiểu **Unigram** có sẵn một từ điển mảnh, mỗi mảnh kèm log xác suất. Một câu có thể cắt theo rất nhiều cách, và nó chọn cách có **tổng log xác suất lớn nhất**.

Viết `cat(chu, diem)`: `chu` là chuỗi, `diem` là dict `{manh: log_xac_suat}`. Trả về danh sách mảnh của cách cắt tốt nhất, hoặc `None` nếu không cắt được.

```example
cat("nghiên", {"n": -4, "g": -4, "h": -4, "i": -4, "ê": -5, "ngh": -2, "iên": -2.5, "nghi": -3, "ên": -3})
# → ["ngh", "iên"]
```

Cắt thành *nghi* và *ên* được -6, còn *ngh* và *iên* được -4,5.

```starter
def cat(chu: str, diem: dict[str, float]) -> list[str] | None:
    ...
```

```tests
D = {"n": -4, "g": -4, "h": -4, "i": -4, "ê": -5, "ngh": -2, "iên": -2.5, "nghi": -3, "ên": -3}
case(cat, "nghiên", D, expected=["ngh", "iên"])
case(cat, "aaa", {"a": -1, "aa": -5}, expected=["a", "a", "a"], label="mảnh dài chưa chắc tốt hơn")
case(cat, "aaaa", {"a": -3, "aa": -1, "aaa": -1.5}, expected=["aa", "aa"], label="tham lam lấy mảnh dài nhất thì ra -4,5")
case(cat, "abc", {"a": -1, "b": -1}, expected=None, label="có chữ không nằm trong từ điển")
case(cat, "", {"a": -1}, expected=[], label="chuỗi rỗng")
case(cat, "ab" * 5000, {"a": -2, "b": -2, "ab": -3, "abab": -5}, check=lambda r: r == ["abab"] * 2500, label="10.000 chữ", hidden=True)
```

```hint
Có $2^{n-1}$ cách cắt nên không thử hết được. Đặt `tot[j]` là điểm cao nhất khi cắt `j` chữ đầu tiên. Mảnh cuối cùng bắt đầu ở đâu đó, gọi là `i`: `tot[j]` bằng `tot[i]` cộng điểm của mảnh `chu[i:j]`.
```

```hint
Nhớ thêm `tu[j]`: mảnh cuối trong cách tốt nhất bắt đầu ở đâu. Tính xong thì đi ngược từ cuối về đầu để lấy các mảnh. Chỉ cần thử những mảnh không dài hơn mảnh dài nhất của từ điển.
```

````solution
```python
def cat(chu: str, diem: dict[str, float]) -> list[str] | None:
    n, dai = len(chu), max(map(len, diem))
    tot, tu = [0.0] + [float("-inf")] * n, [0] * (n + 1)
    for j in range(1, n + 1):
        for i in range(max(0, j - dai), j):
            d = tot[i] + diem.get(chu[i:j], float("-inf"))
            if d > tot[j]:
                tot[j], tu[j] = d, i
    if tot[n] == float("-inf"):
        return None
    manh, j = [], n
    while j > 0:
        manh.append(chu[tu[j]:j])
        j = tu[j]
    return manh[::-1]
```

Đây là **thuật toán Viterbi**: đi xuôi để tính điểm tốt nhất, đi ngược để dò lại đường đã đi. Nó cũng là cách gán nhãn từ loại và nhận dạng giọng nói thời trước deep learning.

So với BPE, vốn dán theo thứ tự đã học và không bao giờ xem lại, Unigram luôn tìm được cách cắt tốt nhất theo điểm của nó. Lúc huấn luyện, người ta còn cố tình lấy vài cách cắt hơi kém hơn để mô hình quen với nhiều cách viết.
````
