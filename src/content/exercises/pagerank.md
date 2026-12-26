---
title: Xếp hạng trang web (PageRank)
level: vừa
track: toan-ung-dung
lesson: monte-carlo-va-chuoi-markov
minutes: 25
---

Một người lướt web đang ở một trang. Với xác suất $d$, người ấy bấm ngẫu nhiên một link trong trang. Với xác suất $1 - d$, người ấy chán và nhảy tới một trang bất kỳ, trang nào cũng như nhau. Gặp trang **không có link nào** thì người ấy cũng nhảy tới một trang bất kỳ.

Viết `pagerank(lien_ket, n, d)` với `lien_ket[i]` là danh sách các trang mà trang `i` trỏ tới (trang không có link thì vắng mặt trong dict). Trả về list `n` số: tỉ lệ thời gian người ấy ở mỗi trang về lâu dài. Kết quả được phép lệch $10^{-5}$.

```example
[round(x, 3) for x in pagerank({0: [1, 2], 1: [2], 2: [0]}, 3, 0.85)]
# → [0.388, 0.215, 0.397]
```

```starter
def pagerank(lien_ket: dict[int, list[int]], n: int,
             d: float) -> list[float]:
    ...
```

```tests
case(pagerank, {0: [1, 2], 1: [2], 2: [0]}, 3, 0.85, expected=[0.38779, 0.214811, 0.3974], tol=1e-5)
case(pagerank, {0: [1], 1: [0]}, 2, 0.85, expected=[0.5, 0.5], tol=1e-5, label="hai trang trỏ vào nhau")
case(pagerank, {0: [1]}, 2, 0.85, expected=[0.350877, 0.649123], tol=1e-5, label="trang 1 không có link nào")
case(pagerank, {}, 4, 0.85, expected=[0.25, 0.25, 0.25, 0.25], tol=1e-5, label="không ai trỏ tới ai")
case(pagerank, {0: [1, 2, 3], 1: [3], 2: [3], 3: [0]}, 4, 0.85, expected=[0.353288, 0.137598, 0.137598, 0.371515], tol=1e-5, label="trang được trỏ tới nhiều thì cao", hidden=True)
```

```hint
Bắt đầu với mọi trang bằng $1/n$ rồi lặp chừng 100 lần. Mỗi lần: trang nào cũng nhận sẵn $(1 - d)/n$, rồi mỗi trang chia đều $d$ lần điểm của nó cho các trang nó trỏ tới. Trang cụt thì chia đều cho cả `n` trang.
```

````solution
```python
def pagerank(lien_ket: dict[int, list[int]], n: int,
             d: float) -> list[float]:
    hang = [1 / n] * n
    for _ in range(200):
        moi = [(1 - d) / n] * n
        for i in range(n):
            # trang cụt: đi đâu cũng được
            dich = lien_ket.get(i) or range(n)
            for j in dich:
                moi[j] += d * hang[i] / len(dich)
        hang = moi
    return hang
```

Sau 200 vòng, phần sai số còn lại chỉ cỡ $0{,}85^{200}$, coi như bằng 0. Nhờ bước nhảy ngẫu nhiên, từ trang nào cũng có đường tới mọi trang khác, nên phân phối dừng luôn tồn tại và chỉ có một.
````
