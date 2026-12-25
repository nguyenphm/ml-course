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

Chỉ nhìn **thứ hạng** nên không phải đưa hai thang điểm về cùng một mức. Hằng số `k = 60` làm các hạng đầu không quá cách biệt: hạng 1 được 1/61, hạng 2 được 1/62. Với `k` rất nhỏ, đứng đầu một bảng là gần như đủ để thắng.

Khi sắp xếp, dấu trừ trước điểm giúp điểm cao đứng trước mà tên vẫn theo thứ tự chữ cái. Dùng `reverse=True` thì thứ tự tên cũng bị đảo theo.
````
