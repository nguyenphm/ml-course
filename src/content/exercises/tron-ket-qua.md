---
title: Trộn hai cách tìm kiếm
level: vừa
track: mle
lesson: rag-va-ai-agent
minutes: 12
---

Tìm theo từ khóa và tìm theo ý nghĩa cho hai bảng xếp hạng với thang điểm khác nhau. Reciprocal rank fusion chỉ dùng thứ hạng: điểm của tài liệu là tổng $\dfrac{1}{k + \text{rank}}$ trên mọi bảng có mặt nó, hạng đếm từ 1.

Viết `rrf(bang, k=60)` trả về list mã tài liệu theo điểm giảm dần, bằng điểm thì theo thứ tự chữ cái.

```starter
def rrf(bang: list[list[str]], k: int = 60) -> list[str]:
    ...
```

```tests
case(rrf, [["a", "b", "c"], ["b", "c", "d"]], expected=["b", "c", "a", "d"])
case(rrf, [["a", "b"], ["b", "a"]], expected=["a", "b"], label="hòa điểm")
case(rrf, [["x", "a", "b", "c"], ["a"]], 1, expected=["a", "x", "b", "c"])
case(rrf, [[], ["q"]], expected=["q"], hidden=True)
```

```hint
`defaultdict(float)` để cộng điểm. Sắp xếp với `key=lambda d: (-diem[d], d)`.
```

````solution
```python
from collections import defaultdict


def rrf(bang: list[list[str]], k: int = 60) -> list[str]:
    diem = defaultdict(float)
    for ds in bang:
        for hang, d in enumerate(ds, start=1):
            diem[d] += 1 / (k + hang)
    return sorted(diem, key=lambda d: (-diem[d], d))
```
````
