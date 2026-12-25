---
title: TF-IDF
level: vừa
track: ml-tu-dau
lesson: dac-trung-va-du-lieu-bang
minutes: 15
---

Viết `tf_idf(van_ban)` nhận list các văn bản (mỗi văn bản là list từ), trả về list dict `{từ: trọng số}` với

$$
\text{tf}(t, d) = \frac{\text{count}(t, d)}{\lvert d \rvert}, \qquad \text{idf}(t) = \log\frac{N}{\text{df}(t)}
$$

$N$ là số văn bản, $\text{df}(t)$ là số văn bản có chứa từ $t$.

```starter
import math


def tf_idf(van_ban: list[list[str]]) -> list[dict[str, float]]:
    ...
```

```tests
import math
case(tf_idf, [["mèo", "ngủ"], ["mèo", "ăn", "cá", "cá"]], expected=[{"mèo": 0.0, "ngủ": math.log(2) / 2}, {"mèo": 0.0, "ăn": math.log(2) / 4, "cá": math.log(2) / 2}])
case(tf_idf, [["a"]], expected=[{"a": 0.0}])
case(tf_idf, [["a", "b"], ["b"], ["b", "c"]], expected=[{"a": math.log(3) / 2, "b": 0.0}, {"b": 0.0}, {"b": 0.0, "c": math.log(3) / 2}], hidden=True)
```

```hint
Muốn đếm số văn bản chứa một từ, đổi mỗi văn bản thành `set` trước để từ lặp lại chỉ tính một lần.
```

````solution
```python
import math
from collections import Counter


def tf_idf(van_ban: list[list[str]]) -> list[dict[str, float]]:
    df = Counter(t for vb in van_ban for t in set(vb))
    N = len(van_ban)
    return [
        {t: so / len(vb) * math.log(N / df[t])
         for t, so in Counter(vb).items()}
        for vb in van_ban
    ]
```

"mèo" có mặt ở mọi văn bản nên trọng số bằng 0: nó không giúp phân biệt văn bản nào với văn bản nào.
````
