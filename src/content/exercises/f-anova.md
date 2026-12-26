---
title: Con số F của ANOVA
level: vừa
track: toan-ung-dung
lesson: chon-kiem-dinh-thong-ke
minutes: 20
---

Cho `cac_nhom`, mỗi phần tử là danh sách số đo của một nhóm, các nhóm có thể dài ngắn khác nhau. Viết `f_anova(cac_nhom)` trả về:

$$
F = \frac{ \frac{1}{g - 1} \sum_j n_j (\bar{x}_j - \bar{x})^2 }{ \frac{1}{n - g} \sum_j \sum_i (x_{ij} - \bar{x}_j)^2 }
$$

- $g$: số nhóm, $n$: tổng số lần đo, $\bar{x}$: trung bình của **mọi** số đo.

Nếu bên trong mọi nhóm không có dao động nào (mẫu số bằng 0) thì trả về `float("inf")`, trừ khi các nhóm cũng bằng nhau hết, lúc đó trả về `0.0`.

```example
round(f_anova([[5, 6], [7, 8, 9], [1, 2, 3, 4]]), 6)
# → 21.0
```

```starter
def f_anova(cac_nhom: list[list[float]]) -> float:
    ...
```

```tests
case(f_anova, [[5, 6], [7, 8, 9], [1, 2, 3, 4]], expected=21.0, tol=1e-9)
case(f_anova, [[31, 28, 35, 30, 33, 29], [36, 38, 33, 40, 35, 37], [30, 34, 32, 29, 36, 31]], expected=7.923076923076919, tol=1e-9, label="ba người thợ trong bài học")
case(f_anova, [[1, 2, 3], [1, 2, 3]], expected=0.0, tol=1e-9, label="hai nhóm giống hệt nhau")
case(f_anova, [[1, 1], [2, 2]], expected=float("inf"), label="trong nhóm không dao động, giữa nhóm khác nhau")
case(f_anova, [[4, 4], [4, 4, 4]], expected=0.0, tol=1e-9, label="mọi số đều bằng nhau", hidden=True)
```

```hint
Trung bình chung **không** phải trung bình của các trung bình nhóm khi các nhóm dài ngắn khác nhau. Gộp hết số đo lại rồi mới tính.
```

````solution
```python
def f_anova(cac_nhom: list[list[float]]) -> float:
    n = sum(len(x) for x in cac_nhom)
    g = len(cac_nhom)
    chung = sum(sum(x) for x in cac_nhom) / n
    giua = trong = 0.0
    for x in cac_nhom:
        tb = sum(x) / len(x)
        giua += len(x) * (tb - chung) ** 2
        trong += sum((v - tb) ** 2 for v in x)
    if trong == 0:
        return float("inf") if giua > 0 else 0.0
    return (giua / (g - 1)) / (trong / (n - g))
```

Với đúng hai nhóm, $F$ bằng bình phương của $t$ trong kiểm định t giả định hai phương sai bằng nhau. ANOVA là bản mở rộng của kiểm định t, không phải một thứ hoàn toàn mới.
````
