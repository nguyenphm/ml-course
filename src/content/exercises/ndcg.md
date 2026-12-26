---
title: NDCG@K
level: vừa
track: ml-tu-dau
lesson: he-goi-y
minutes: 15
---

Viết `ndcg(goi_y, diem_that, k)`:

- `goi_y` là list các món theo thứ tự được gợi ý, vị trí đầu là tốt nhất.
- `diem_that` là dict `{món: mức liên quan}`. Món không có trong dict có mức 0.
- Trả về

$$
\mathrm{NDCG@}K = \frac{\mathrm{DCG}}{\mathrm{IDCG}},
\qquad
\mathrm{DCG} = \sum_{j=1}^{K} \frac{g_j}{\log_2(j + 1)}
$$

$g_j$ là mức liên quan của món ở vị trí $j$. IDCG là DCG của danh sách xếp lý tưởng, tức là các mức liên quan trong `diem_that` xếp từ lớn tới nhỏ. Nếu IDCG bằng 0 thì trả về `0.0`.

```example
ndcg(["phở", "bún", "cơm"], {"bún": 1, "cơm": 1}, 3)
# → 0.6934
```

```starter
import math


def ndcg(goi_y: list[str], diem_that: dict[str, float], k: int) -> float:
    ...
```

```tests
import math
case(ndcg, ["phở", "bún", "cơm"], {"bún": 1, "cơm": 1}, 3, expected=(1 / math.log2(3) + 0.5) / (1 + 1 / math.log2(3)), tol=1e-9)
case(ndcg, ["a", "b"], {"a": 3, "b": 1}, 2, expected=1.0, tol=1e-9, label="xếp hoàn hảo")
case(ndcg, ["b", "a"], {"a": 3, "b": 1}, 2, expected=(1 + 3 / math.log2(3)) / (3 + 1 / math.log2(3)), tol=1e-9, label="đảo thứ tự thì mất điểm")
case(ndcg, ["x", "y"], {}, 2, expected=0.0, tol=1e-9, label="không có gì liên quan")
case(ndcg, ["a", "b", "c", "d"], {"d": 1}, 3, expected=0.0, tol=1e-9, label="món đúng nằm ngoài top K")
case(ndcg, ["a"], {"a": 1, "b": 1, "c": 1}, 5, expected=1 / (1 + 1 / math.log2(3) + 0.5), tol=1e-9, label="danh sách ngắn hơn K", hidden=True)
```

```hint
Viết một hàm con `dcg(muc)` nhận list mức liên quan. Rồi gọi nó hai lần: một lần cho danh sách gợi ý, một lần cho danh sách lý tưởng.
```

````solution
```python
import math


def ndcg(goi_y: list[str], diem_that: dict[str, float], k: int) -> float:
    def dcg(muc: list[float]) -> float:
        return sum(g / math.log2(j + 2) for j, g in enumerate(muc[:k]))

    tot_nhat = dcg(sorted(diem_that.values(), reverse=True))
    if tot_nhat == 0:
        return 0.0
    return dcg([diem_that.get(mon, 0) for mon in goi_y]) / tot_nhat
```

`enumerate` đếm từ 0 nên vị trí thứ nhất chia cho $\log_2 2 = 1$. Nhiều thư viện dùng $2^{g} - 1$ thay cho $g$ ở tử số, để phạt nặng hơn khi bỏ lỡ món rất hợp.
````
