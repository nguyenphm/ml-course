---
title: Chiều sâu của cây
level: dễ
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 12
source: Maximum Depth of Binary Tree <https://leetcode.com/problems/maximum-depth-of-binary-tree/>
---

Cây nhị phân được viết bằng tuple lồng nhau: `(giá trị, cây trái, cây phải)`, cây rỗng là `None`. Trả về số tầng của cây.

```text
    3
   / \
  9   20         (3, (9, None, None), (20, (15, None, None), None))
     /
    15           có 3 tầng
```

```starter
def max_depth(tree) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
case(max_depth, (3, (9, None, None), (20, (15, None, None), None)), expected=3)
case(max_depth, None, expected=0)
case(max_depth, (1, None, None), expected=1)
case(max_depth, (1, (2, (3, (4, None, None), None), None), None), expected=4)
```

```hint
Nếu biết chiều sâu của cây trái và cây phải thì chiều sâu của cả cây là bao nhiêu?
```

````solution
```python
def max_depth(tree) -> int:
    if tree is None:                 # điểm dừng
        return 0
    _, trai, phai = tree
    return 1 + max(max_depth(trai), max_depth(phai))
```

Ba dòng code cho một cây to bao nhiêu cũng được. Bài về cây thường ngắn như vậy: xử lý cây rỗng, gọi lại cho hai cây con, ghép kết quả.

Cây quyết định trong ML cũng là cây như thế. Tham số `max_depth` của scikit-learn bằng con số này trừ 1, vì nó đếm số lần chia chứ không đếm số tầng: cây chỉ có một nút thì chưa chia lần nào, nên chiều sâu là 0.
````
