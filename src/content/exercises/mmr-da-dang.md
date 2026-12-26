---
title: Xếp lại cho đa dạng (MMR)
level: vừa
track: ml-tu-dau
lesson: he-goi-y
minutes: 20
---

Mười món điểm cao nhất thường giống hệt nhau. **MMR** chọn từng món một, mỗi lần cân giữa "hợp" và "khác những món đã chọn":

$$
\text{chon} = \operatorname*{arg\,max}_{i \notin S} \; \lambda\, d_i - (1 - \lambda) \max_{j \in S} s_{ij}
$$

- `diem[i]` là điểm hợp $d_i$. `giong[i][j]` là độ giống $s_{ij}$ giữa hai món.
- $S$ là các món đã chọn. Khi $S$ rỗng, phần trừ bằng 0.

Viết `mmr(diem, giong, k, lam)` trả về list `k` món theo thứ tự được chọn. Bằng nhau thì lấy món có số nhỏ hơn. Nếu có ít hơn `k` món thì trả về tất cả.

```example
giong = [[1, 0.9, 0], [0.9, 1, 0], [0, 0, 1]]
mmr([1.0, 0.95, 0.6], giong, 2, 0.5)
# → [0, 2]
```

Món 1 điểm cao hơn món 2, nhưng gần như trùng với món 0 nên bị nhường chỗ.

```starter
def mmr(diem: list[float], giong: list[list], k: int,
        lam: float) -> list[int]:
    ...
```

```tests
G = [[1, 0.9, 0], [0.9, 1, 0], [0, 0, 1]]
case(mmr, [1.0, 0.95, 0.6], G, 2, 0.5, expected=[0, 2])
case(mmr, [1.0, 0.95, 0.6], G, 3, 1.0, expected=[0, 1, 2], label="lam = 1 là xếp theo điểm như thường")
case(mmr, [0.5, 0.5], [[1, 0], [0, 1]], 5, 0.5, expected=[0, 1], label="k lớn hơn số món")
case(mmr, [], [], 3, 0.5, expected=[], label="không có món nào")
case(mmr, [0.9, 0.88, 0.86, 0.5, 0.4], [[1, 1, 1, 0, 0], [1, 1, 1, 0, 0], [1, 1, 1, 0, 0], [0, 0, 0, 1, 0.5], [0, 0, 0, 0.5, 1]], 4, 0.7, expected=[0, 3, 1, 2], hidden=True)
```

```hint
Dùng `max(con_lai, key=...)`. Khi có nhiều phần tử cùng lớn nhất, `max` trả về phần tử gặp đầu tiên.
```

```hint
`max((giong[i][j] for j in chon), default=0)` xử lý luôn trường hợp chưa chọn món nào.
```

````solution
```python
def mmr(diem: list[float], giong: list[list], k: int,
        lam: float) -> list[int]:
    chon: list[int] = []
    con_lai = list(range(len(diem)))
    while con_lai and len(chon) < k:
        def gia_tri(i: int) -> float:
            trung = max((giong[i][j] for j in chon), default=0)
            return lam * diem[i] - (1 - lam) * trung

        tot = max(con_lai, key=gia_tri)
        chon.append(tot)
        con_lai.remove(tot)
    return chon
```

MMR cũng dùng trong [RAG](/lesson/rag-va-ai-agent): năm đoạn văn giống hệt nhau đưa vào prompt thì phí chỗ, thà lấy năm đoạn nói về năm ý khác nhau.
````
