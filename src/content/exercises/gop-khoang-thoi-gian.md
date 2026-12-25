---
title: Gộp các khoảng thời gian
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 20
source: Merge Intervals <https://leetcode.com/problems/merge-intervals/>
---

Phòng họp có danh sách đặt chỗ, mỗi lượt là `[bắt đầu, kết thúc]`. Gộp những lượt chồng lên nhau hoặc chạm nhau, trả về danh sách khoảng đã gộp, xếp theo giờ bắt đầu.

Ví dụ `[[8, 10], [9, 12], [14, 15]]` trả về `[[8, 12], [14, 15]]`.

```starter
def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    # Viết code của bạn ở đây
    ...
```

```tests
case(merge_intervals, [[8, 10], [9, 12], [14, 15]], expected=[[8, 12], [14, 15]])
case(merge_intervals, [[1, 4], [4, 5]], expected=[[1, 5]])
case(merge_intervals, [[5, 6], [1, 9], [2, 3]], expected=[[1, 9]])
case(merge_intervals, [], expected=[])
case(merge_intervals, [[3, 4], [1, 2]], expected=[[1, 2], [3, 4]], hidden=True)
```

```hint
Khi chưa có thứ tự thì phải so mọi cặp. Sắp xếp theo giờ bắt đầu trước thì mỗi khoảng chỉ cần so với khoảng nào?
```

````solution
```python
def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    ket_qua: list[list[int]] = []
    for dau, cuoi in sorted(intervals):
        if ket_qua and dau <= ket_qua[-1][1]:       # chạm hoặc chồng lên
            ket_qua[-1][1] = max(ket_qua[-1][1], cuoi)
        else:
            ket_qua.append([dau, cuoi])             # tạo list mới
    return ket_qua
```

Đừng quên `max`. Khoảng `[1, 9]` nuốt trọn `[2, 3]`, nên không thể lấy luôn giờ kết thúc của khoảng sau.
````
