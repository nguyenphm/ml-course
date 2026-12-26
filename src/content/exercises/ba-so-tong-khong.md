---
title: Ba khoản triệt tiêu nhau
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 25
source: 3Sum <https://leetcode.com/problems/3sum/>
---

Kế toán có một danh sách các khoản thu (số dương) và chi (số âm). Hãy tìm mọi bộ **ba khoản** cộng lại bằng 0.

Viết `ba_khoan(so)` trả về danh sách các bộ ba. Mỗi bộ viết từ nhỏ tới lớn, không lặp lại bộ nào, và cả danh sách cũng sắp xếp tăng dần.

```example
ba_khoan([-1, 0, 1, 2, -1, -4])
# → [[-1, -1, 2], [-1, 0, 1]]
```

```starter
def ba_khoan(so: list[int]) -> list[list[int]]:
    ...
```

```tests
case(ba_khoan, [-1, 0, 1, 2, -1, -4], expected=[[-1, -1, 2], [-1, 0, 1]])
case(ba_khoan, [0, 1, 1], expected=[], label="không có bộ nào")
case(ba_khoan, [0, 0, 0, 0], expected=[[0, 0, 0]], label="bốn số 0 vẫn chỉ một bộ")
case(ba_khoan, [-2, 0, 0, 2, 2], expected=[[-2, 0, 2]])
case(ba_khoan, [3, -3], expected=[], label="không đủ ba khoản")
case(ba_khoan, list(range(-500, 501)), check=lambda r: len(r) == 125_000, label="1.001 khoản, đúng 125.000 bộ", hidden=True)
```

```hint
Sắp xếp trước. Chốt khoản nhỏ nhất, việc còn lại là tìm hai khoản có tổng cho trước trong một dãy đã sắp xếp: hai con trỏ đi từ hai đầu vào.
```

```hint
Tránh lặp: nếu khoản đang chốt giống khoản vừa chốt trước đó thì bỏ qua. Sau khi tìm được một bộ, cũng nhảy qua các số giống hệt.
```

````solution
```python
def ba_khoan(so: list[int]) -> list[list[int]]:
    so = sorted(so)
    kq = []
    for i in range(len(so) - 2):
        if so[i] > 0:
            break                       # ba số dương không thể ra 0
        if i > 0 and so[i] == so[i - 1]:
            continue                    # đã chốt số này rồi
        trai, phai = i + 1, len(so) - 1
        while trai < phai:
            tong = so[i] + so[trai] + so[phai]
            if tong < 0:
                trai += 1
            elif tong > 0:
                phai -= 1
            else:
                kq.append([so[i], so[trai], so[phai]])
                trai += 1
                while trai < phai and so[trai] == so[trai - 1]:
                    trai += 1
    return kq
```

Thử mọi bộ ba tốn $O(n^3)$. Sắp xếp rồi dùng hai con trỏ còn $O(n^2)$: với 1.001 khoản, từ khoảng 167 triệu bộ xuống còn chừng nửa triệu bước.
````
