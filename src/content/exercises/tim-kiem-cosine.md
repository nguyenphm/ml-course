---
title: Công cụ tìm kiếm nhỏ
level: vừa
track: ml-tu-dau
lesson: van-ban-va-tf-idf
minutes: 25
---

Viết `tim_kiem(tai_lieu, hoi, k)` trả về list vị trí của tối đa `k` tài liệu giống câu hỏi nhất. Tài liệu và câu hỏi đều là list token.

- $\mathrm{idf}(t) = \log \dfrac{1 + n}{1 + \mathrm{df}(t)} + 1$, tính **chỉ trên tài liệu**.
- Trọng số của từ $t$ trong một văn bản là số lần xuất hiện nhân idf.
- Từ trong câu hỏi mà không tài liệu nào có thì bỏ qua.
- Độ giống là cosine giữa hai vector trọng số.
- Bỏ các tài liệu có độ giống bằng 0. Bằng nhau thì vị trí nhỏ đứng trước.

```example
tai_lieu = [["phở", "bò", "ngon"], ["giao", "hàng", "chậm"], ["giao", "phở", "nhanh"]]
tim_kiem(tai_lieu, ["giao", "chậm"], 2)
# → [1, 2]
```

```starter
import math
from collections import Counter


def tim_kiem(tai_lieu: list[list], hoi: list[str], k: int) -> list[int]:
    ...
```

```tests
T = [["phở", "bò", "ngon"], ["giao", "hàng", "chậm"], ["giao", "phở", "nhanh"]]
case(tim_kiem, T, ["giao", "chậm"], 2, expected=[1, 2])
case(tim_kiem, T, ["bún", "chả"], 3, expected=[], label="không tài liệu nào có từ đó")
case(tim_kiem, T, ["phở", "bún"], 5, expected=[2, 0], label="bỏ qua từ lạ, và k lớn hơn số kết quả")
case(tim_kiem, [["a", "b"], ["a", "a", "a", "a", "b"], ["a"]], ["a"], 3, expected=[2, 1, 0], label="nhắc nhiều lần thì gần hơn")
case(tim_kiem, [["x", "hiếm"], ["x", "x"], ["x", "y"], ["x", "z"]], ["x", "hiếm"], 2, expected=[0, 1], label="từ hiếm nặng hơn", hidden=True)
```

```hint
Dùng dict `{từ: trọng số}` cho mỗi văn bản. Tích vô hướng của hai dict chỉ cần cộng trên các từ chung.
```

```hint
Độ dài câu hỏi giống nhau với mọi tài liệu nên không ảnh hưởng tới thứ tự. Chia cho độ dài của tài liệu là đủ.
```

````solution
```python
import math
from collections import Counter


def tim_kiem(tai_lieu: list[list], hoi: list[str], k: int) -> list[int]:
    df = Counter(t for vb in tai_lieu for t in set(vb))
    idf = {t: math.log((1 + len(tai_lieu)) / (1 + so)) + 1
           for t, so in df.items()}
    cau_hoi = {t: so * idf[t] for t, so in Counter(hoi).items() if t in idf}
    diem = []
    for i, vb in enumerate(tai_lieu):
        w = {t: so * idf[t] for t, so in Counter(vb).items()}
        dai = math.sqrt(sum(v * v for v in w.values()))
        tich = sum(v * w.get(t, 0) for t, v in cau_hoi.items())
        if tich > 0:
            diem.append((-tich / dai, i))
    return [i for _, i in sorted(diem)[:k]]
```

Với hàng triệu tài liệu, không ai duyệt hết như vậy. Người ta lập sẵn **chỉ mục ngược**: với mỗi từ, lưu danh sách tài liệu chứa nó, rồi chỉ chấm các tài liệu nằm trong danh sách của từ được hỏi.
````
