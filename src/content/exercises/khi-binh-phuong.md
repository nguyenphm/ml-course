---
title: Khi bình phương từ một bảng đếm
level: dễ
track: toan-ung-dung
lesson: chon-kiem-dinh-thong-ke
minutes: 15
---

Cho bảng đếm `bang`, mỗi hàng là một nhóm khách, mỗi cột là một loại kết quả. Viết `khi_binh_phuong(bang)` trả về bộ đôi `(chi2, bac_tu_do)` của kiểm định độc lập:

$$
E_{ij} = \frac{R_i C_j}{n}, \qquad \chi^2 = \sum_{i, j} \frac{(O_{ij} - E_{ij})^2}{E_{ij}}
$$

với $R_i$, $C_j$ là tổng hàng, tổng cột, $n$ là tổng cả bảng. Bậc tự do bằng (số hàng − 1) nhân (số cột − 1). Đảm bảo không có hàng hay cột nào toàn số 0.

```example
khi_binh_phuong([[5, 0], [0, 5]])
# → (10.0, 1)
```

```starter
def khi_binh_phuong(bang: list[list[int]]) -> tuple[float, int]:
    ...
```

```tests
case(khi_binh_phuong, [[5, 0], [0, 5]], expected=(10.0, 1), tol=1e-9)
case(khi_binh_phuong, [[84, 316], [60, 340], [36, 264]], expected=(11.0, 2), tol=1e-9, label="ba kênh trong bài học")
case(khi_binh_phuong, [[10, 20], [30, 60]], expected=(0.0, 1), tol=1e-9, label="hai nhóm có cùng tỉ lệ")
case(khi_binh_phuong, [[12, 15, 9], [20, 14, 30]], expected=(5.970242042440318, 2), tol=1e-9, label="ba loại kết quả", hidden=True)
```

```hint
Tính tổng hàng, tổng cột và tổng cả bảng trước. Tổng cột có thể lấy bằng `[sum(cot) for cot in zip(*bang)]`.
```

````solution
```python
def khi_binh_phuong(bang: list[list[int]]) -> tuple[float, int]:
    hang = [sum(h) for h in bang]
    cot = [sum(c) for c in zip(*bang)]
    n = sum(hang)
    chi2 = 0.0
    for i, h in enumerate(bang):
        for j, dem in enumerate(h):
            mong_doi = hang[i] * cot[j] / n
            chi2 += (dem - mong_doi) ** 2 / mong_doi
    return chi2, (len(hang) - 1) * (len(cot) - 1)
```

Muốn ra p-value thì gọi `scipy.stats.chi2.sf(chi2, bac_tu_do)`. Nhớ đưa vào **số người đếm được**, không phải phần trăm.
````
