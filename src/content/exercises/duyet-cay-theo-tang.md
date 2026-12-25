---
title: Duyệt cây theo từng tầng
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 15
source: Binary Tree Level Order Traversal <https://leetcode.com/problems/binary-tree-level-order-traversal/>
---

Cây viết như bài trước: `(giá trị, trái, phải)`, rỗng là `None`. Trả về list các tầng, mỗi tầng là list giá trị từ trái sang phải.

```starter
def level_order(tree) -> list[list[int]]:
    # Viết code của bạn ở đây
    ...
```

```tests
case(level_order, (3, (9, None, None), (20, (15, None, None), (7, None, None))), expected=[[3], [9, 20], [15, 7]])
case(level_order, None, expected=[])
case(level_order, (1, None, (2, None, (3, None, None))), expected=[[1], [2], [3]])
case(level_order, (1, (2, (4, None, None), None), (3, None, (5, None, None))), expected=[[1], [2, 3], [4, 5]], hidden=True)
```

```hint
Giữ list các cây con của tầng hiện tại. Từ đó tạo ra list các cây con của tầng dưới.
```

````solution
```python
def level_order(tree) -> list[list[int]]:
    tang = [tree] if tree else []
    ket_qua = []
    while tang:
        ket_qua.append([nut[0] for nut in tang])
        tang = [con for nut in tang for con in nut[1:] if con]
    return ket_qua
```

`nut[1:]` là cặp (trái, phải). Đây là duyệt theo chiều rộng. Trên bản đồ hay mạng xã hội, cùng cách này tìm ra đường đi qua ít bước nhất.
````
