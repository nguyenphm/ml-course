---
title: Cặp nào hay bị nhầm?
level: dễ
track: ml-tu-dau
lesson: du-an-anh
minutes: 15
---

Mô hình đúng 92%. Câu tiếp theo mà ai cũng nên hỏi: 8% còn lại sai *kiểu gì*? Cách nhanh nhất là đếm xem "giống thật nào hay bị gọi thành giống nào".

Viết `cap_hay_nham(that, doan, k)` nhận hai danh sách nhãn dài bằng nhau, trả về tối đa `k` bộ ba `(nhãn thật, nhãn đoán, số lần)`:

- Chỉ tính những lần đoán **sai**.
- Cặp nhiều lần nhất đứng trước. Bằng nhau thì xếp theo nhãn thật rồi tới nhãn đoán, theo thứ tự chữ cái.

```example
cap_hay_nham(["a", "a", "b", "b", "b"], ["b", "b", "b", "a", "c"], 2)
# → [("a", "b", 2), ("b", "a", 1)]
```

```starter
def cap_hay_nham(that: list[str], doan: list[str],
                 k: int) -> list[tuple[str, str, int]]:
    ...
```

```tests
case(cap_hay_nham, ["a", "a", "b", "b", "b"], ["b", "b", "b", "a", "c"], 2, expected=[("a", "b", 2), ("b", "a", 1)])
case(cap_hay_nham, ["ragdoll", "birman", "birman", "ragdoll", "pug"], ["birman", "ragdoll", "ragdoll", "ragdoll", "pug"], 5, expected=[("birman", "ragdoll", 2), ("ragdoll", "birman", 1)], label="chiều nhầm nào ra chiều đó")
case(cap_hay_nham, ["a", "b"], ["a", "b"], 3, expected=[], label="đúng hết")
case(cap_hay_nham, ["c", "b", "a"], ["a", "a", "b"], 3, expected=[("a", "b", 1), ("b", "a", 1), ("c", "a", 1)], label="bằng nhau thì theo chữ cái", hidden=True)
case(cap_hay_nham, ["a", "a", "a"], ["c", "b", "d"], 1, expected=[("a", "b", 1)], label="chỉ lấy một", hidden=True)
```

```hint
`Counter` đếm được cả bộ đôi: `Counter((t, d) for t, d in zip(that, doan) if t != d)`.
```

```hint
Đừng tin thứ tự của `most_common` khi bằng nhau, nó giữ thứ tự gặp trước. Hãy dùng `sorted` với `key=lambda x: (-số_lần, thật, đoán)`.
```

````solution
```python
from collections import Counter


def cap_hay_nham(that: list[str], doan: list[str],
                 k: int) -> list[tuple[str, str, int]]:
    dem = Counter((t, d) for t, d in zip(that, doan) if t != d)
    bang = [(t, d, n) for (t, d), n in dem.items()]
    return sorted(bang, key=lambda x: (-x[2], x[0], x[1]))[:k]
```

Giữ riêng hai chiều (Ragdoll thành Birman, và Birman thành Ragdoll) là có chủ ý. Nếu hai chiều xấp xỉ nhau thì hai giống thật sự khó phân biệt. Nếu lệch hẳn về một chiều thì thường là do một giống có quá ít ảnh học, hoặc nhãn bị ghi sai hàng loạt.
````
