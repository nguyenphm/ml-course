---
title: Trộn kết quả từ nhiều máy
level: vừa
track: thuat-toan
lesson: thiet-ke-he-thong-tinh-huong
minutes: 30
source: Merge k Sorted Lists <https://leetcode.com/problems/merge-k-sorted-lists/>
---

Kho hàng chia ra nhiều máy cùng tìm. Mỗi máy gửi về một danh sách đã xếp từ điểm cao tới điểm thấp. Bạn chỉ cần `n` món cao điểm nhất của tất cả.

Viết `tron(cac_may, n)`:

- `cac_may`: danh sách các danh sách. Mỗi phần tử là `(điểm, mã món)`, mỗi danh sách con đã xếp điểm giảm dần. Có máy gửi về danh sách rỗng.
- Trả về danh sách tối đa `n` mã món, điểm cao trước. Điểm bằng nhau thì mã nhỏ hơn đứng trước. Trong mỗi danh sách con, thứ tự này cũng đã được giữ sẵn.

Đừng gộp hết lại rồi sắp xếp: 100 máy, mỗi máy 10.000 món là một triệu món, trong khi bạn chỉ cần 10.

```example
tron([[(9, "a"), (4, "b")], [(7, "c"), (5, "d")], []], 3)
# → ["a", "c", "d"]
```

```starter
def tron(cac_may: list[list[tuple[float, str]]], n: int) -> list[str]:
    ...
```

```tests
case(tron, [[(9, "a"), (4, "b")], [(7, "c"), (5, "d")], []], 3, expected=["a", "c", "d"])
case(tron, [[(5, "b"), (5, "d")], [(5, "a"), (5, "c")]], 4, expected=["a", "b", "c", "d"], label="bằng điểm thì xếp theo mã")
case(tron, [[(2, "x")], [(3, "y")]], 10, expected=["y", "x"], label="ít món hơn n")
case(tron, [], 5, expected=[], label="không có máy nào", hidden=True)
case(tron, [[(1, "a")]], 0, expected=[], label="n bằng 0", hidden=True)
_to = [[(1_000_000 - i * 100 - m, f"{m}-{i}") for i in range(10_000)] for m in range(100)]
case(lambda: [tron(_to, 10)[-1] for _ in range(300)][-1], expected="9-0", label="100 máy, mỗi máy 10.000 món, gọi 300 lần", hidden=True)
```

```hint
Món cao điểm nhất chắc chắn là món đầu tiên của một máy nào đó. Lấy nó ra rồi thì ứng viên mới chỉ có thêm món kế tiếp *của chính máy đó*.
```

```hint
Bỏ vào heap các bộ `(-điểm, mã, số thứ tự máy, vị trí)`. Mỗi lần lấy ra một bộ, bỏ vào món kế tiếp của máy đó nếu còn.
```

````solution
```python
import heapq


def tron(cac_may: list[list[tuple[float, str]]], n: int) -> list[str]:
    dong = [(-ds[0][0], ds[0][1], may, 0)
            for may, ds in enumerate(cac_may) if ds]
    heapq.heapify(dong)
    ket_qua = []
    while dong and len(ket_qua) < n:
        _, ma, may, i = heapq.heappop(dong)
        ket_qua.append(ma)
        if i + 1 < len(cac_may[may]):
            diem, ma = cac_may[may][i + 1]
            heapq.heappush(dong, (-diem, ma, may, i + 1))
    return ket_qua
```

Có $m$ máy thì chi phí là $O(m + n \log m)$, không phụ thuộc mỗi máy gửi về bao nhiêu món. Python có sẵn `heapq.merge` làm việc này, nhưng trong phỏng vấn người ta muốn bạn tự viết.
````
