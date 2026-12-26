---
title: Hai người gán nhãn có hiểu giống nhau?
level: dễ
track: ml-tu-dau
lesson: hoc-khi-it-nhan
minutes: 12
---

Viết `kappa(a, b)` tính Cohen's kappa của hai danh sách nhãn cùng độ dài:

$$
\kappa = \frac{p_o - p_e}{1 - p_e}
$$

- $p_o$: tỉ lệ vị trí hai người gán giống nhau.
- $p_e = \sum_c P_1(c)\,P_2(c)$, với $P_1(c), P_2(c)$ là tỉ lệ người 1 và người 2 dùng nhãn $c$.
- Nếu $p_e = 1$ (cả hai chỉ dùng đúng một nhãn giống nhau) thì trả về `1.0`.

```example
kappa(["mèo", "chó", "mèo", "chó"], ["mèo", "chó", "chó", "chó"])
# → 0.5
```

Hai người giống nhau 3 trên 4 lần, còn may rủi cho $p_e = 0{,}5 \cdot 0{,}25 + 0{,}5 \cdot 0{,}75 = 0{,}5$.

```starter
def kappa(a: list, b: list) -> float:
    ...
```

```tests
case(kappa, ["mèo", "chó", "mèo", "chó"], ["mèo", "chó", "chó", "chó"], expected=0.5, tol=1e-9)
case(kappa, [1, 2, 3], [1, 2, 3], expected=1.0, tol=1e-9, label="giống hệt")
case(kappa, [0] * 85 + [0] * 5 + [1] * 5 + [1] * 5, [0] * 85 + [1] * 5 + [0] * 5 + [1] * 5, expected=4 / 9, tol=1e-9, label="giống nhau 90% nhưng kappa chỉ 0,44")
case(kappa, [0, 1, 0, 1], [1, 0, 1, 0], expected=-1.0, tol=1e-9, label="luôn nói ngược nhau")
case(kappa, ["ok", "ok"], ["ok", "ok"], expected=1.0, tol=1e-9, label="chỉ có một nhãn")
case(kappa, ["a", "b", "c", "a", "b", "c"], ["a", "b", "c", "b", "c", "a"], expected=0.25, tol=1e-9, label="ba nhãn", hidden=True)
```

```hint
`collections.Counter(a)` đếm số lần dùng từng nhãn. Nhãn không có trong Counter thì trả về 0, nên không cần kiểm tra riêng.
```

````solution
```python
from collections import Counter


def kappa(a: list, b: list) -> float:
    n = len(a)
    po = sum(x == y for x, y in zip(a, b)) / n
    dem_a, dem_b = Counter(a), Counter(b)
    pe = sum(dem_a[c] * dem_b[c] for c in dem_a) / n**2
    return 1.0 if pe == 1 else (po - pe) / (1 - pe)
```

`sklearn.metrics.cohen_kappa_score` tính cùng công thức. Có từ ba người gán trở lên thì tìm hiểu Fleiss' kappa hoặc Krippendorff's alpha.
````
