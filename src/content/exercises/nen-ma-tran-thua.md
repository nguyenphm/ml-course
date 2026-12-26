---
title: Nén ma trận nhiều số 0
level: vừa
track: thuat-toan
lesson: nen-mo-hinh
minutes: 20
---

Ma trận nhiều số 0 thường được lưu kiểu **CSR**: chỉ ghi các số khác 0, kèm theo cột của chúng, và một danh sách mốc cho biết mỗi hàng bắt đầu từ đâu.

Viết `nhan_thua(A, x)` làm hai việc:

- Nén ma trận `A` (danh sách các hàng) thành ba danh sách `gia_tri`, `cot`, `moc`. Hàng `i` nằm ở các vị trí từ `moc[i]` tới trước `moc[i + 1]`, nên `moc` dài hơn số hàng một phần tử và bắt đầu bằng 0.
- Dùng **chính ba danh sách đó** để nhân `A` với vector `x`, không đụng tới số 0 nào.

Trả về `(gia_tri, cot, moc, y)`, trong đó `y` là kết quả phép nhân.

```example
nhan_thua([[0, 2, 0], [0, 0, 0], [3, 0, 4]], [1, 10, 100])
# → ([2, 3, 4], [1, 0, 2], [0, 1, 1, 3], [20, 0, 403])
```

```starter
def nhan_thua(A: list[list[float]], x: list[float]) -> tuple:
    ...
```

```tests
case(nhan_thua, [[0, 2, 0], [0, 0, 0], [3, 0, 4]], [1, 10, 100], expected=([2, 3, 4], [1, 0, 2], [0, 1, 1, 3], [20, 0, 403]))
case(nhan_thua, [[0, 0], [0, 0]], [5, 6], expected=([], [], [0, 0, 0], [0, 0]), label="toàn số 0")
case(nhan_thua, [[1, 2], [3, 4]], [1, 1], expected=([1, 2, 3, 4], [0, 1, 0, 1], [0, 2, 4], [3, 7]), label="không có số 0 nào")
case(nhan_thua, [[0, -1, 0, 5]], [9, 2, 9, 1], expected=([-1, 5], [1, 3], [0, 2], [3]), label="một hàng, có số âm")
case(nhan_thua, [], [1, 2], expected=([], [], [0], []), label="không có hàng nào", hidden=True)
case(nhan_thua, [[0], [7], [0]], [2], expected=([7], [0], [0, 0, 1, 1], [0, 14, 0]), label="hàng trống ở đầu và cuối", hidden=True)
```

```hint
Đi qua từng hàng, gặp số khác 0 thì ghi giá trị và cột. Hết mỗi hàng thì ghi `len(gia_tri)` vào `moc`.
```

```hint
`y[i]` là tổng của `gia_tri[k] * x[cot[k]]` với `k` chạy từ `moc[i]` tới trước `moc[i + 1]`.
```

````solution
```python
def nhan_thua(A: list[list[float]], x: list[float]) -> tuple:
    gia_tri, cot, moc = [], [], [0]
    for hang in A:
        for j, v in enumerate(hang):
            if v != 0:
                gia_tri.append(v)
                cot.append(j)
        moc.append(len(gia_tri))
    y = [sum(gia_tri[k] * x[cot[k]] for k in range(dau, cuoi))
         for dau, cuoi in zip(moc, moc[1:])]
    return gia_tri, cot, moc, y
```

Số phép nhân bằng đúng số ô khác 0. `scipy.sparse.csr_matrix` lưu y hệt như vậy, bạn đã dùng nó khi làm [TF-IDF](/lesson/van-ban-va-tf-idf): mỗi bình luận chỉ có vài chục từ trong một từ điển hàng nghìn từ.
````
