---
title: Xoay hàng thành cột
level: dễ
track: python-co-ban
lesson: python-list-dict-chuoi
minutes: 15
source: Transpose Matrix <https://leetcode.com/problems/transpose-matrix/>
---

Một bảng số là list các hàng, mỗi hàng là một list. Viết hàm `chuyen_vi(bang)` đổi hàng thành cột: hàng đầu của kết quả là cột đầu của bảng cũ.

```text
[[1, 2, 3],          [[1, 4],
 [4, 5, 6]]    ->     [2, 5],
                      [3, 6]]
```

Tự viết bằng vòng lặp, không dùng NumPy.

```starter
def chuyen_vi(bang: list[list[int]]) -> list[list[int]]:
    # Viết code của bạn ở đây
    ...
```

```tests
case(chuyen_vi, [[1, 2, 3], [4, 5, 6]], expected=[[1, 4], [2, 5], [3, 6]])
case(chuyen_vi, [[1, 2], [3, 4]], expected=[[1, 3], [2, 4]])
case(chuyen_vi, [[7, 8, 9]], expected=[[7], [8], [9]])
case(chuyen_vi, [[5]], expected=[[5]])
```

```hint
Kết quả có bao nhiêu hàng? Bằng số cột của bảng cũ, tức `len(bang[0])`.
```

```hint
Hàng thứ `j` của kết quả gồm các phần tử `hang[j]` lấy từ mọi hàng cũ.
```

````solution
```python
def chuyen_vi(bang: list[list[int]]) -> list[list[int]]:
    so_cot = len(bang[0])
    return [[hang[j] for hang in bang] for j in range(so_cot)]
```

Python còn có cách nổi tiếng là `[list(cot) for cot in zip(*bang)]`: dấu `*` tách từng hàng ra làm một tham số, `zip` gom phần tử cùng vị trí.

Phép xoay này tên là **chuyển vị** (transpose), ký hiệu $\mathbf{A}^\top$. Module 1 dùng nó trong hầu hết công thức.
````
