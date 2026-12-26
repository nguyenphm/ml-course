---
title: Đoàn tàu có chạy vòng không?
level: dễ
track: thuat-toan
lesson: cau-truc-du-lieu
minutes: 15
source: Linked List Cycle <https://leetcode.com/problems/linked-list-cycle/>
---

Danh sách liên kết được cho dưới dạng mảng `sau`: đứng ở toa `i` thì toa kế tiếp là `sau[i]`, hoặc `-1` nếu đã hết. Do lỗi nối toa, đoàn tàu có thể quay vòng lại một toa cũ, và ai đi theo nó sẽ đi mãi không dừng.

Viết `co_vong(sau, dau)` trả về `True` nếu xuất phát từ toa `dau` sẽ đi mãi. Hãy thử làm mà không nhớ danh sách các toa đã qua.

```example
co_vong([1, 2, 3, 1], 0)
# → True
```

Từ toa 0 sang 1, 2, 3, rồi lại về 1.

```starter
def co_vong(sau: list[int], dau: int) -> bool:
    ...
```

```tests
case(co_vong, [1, 2, 3, 1], 0, expected=True)
case(co_vong, [1, 2, -1], 0, expected=False)
case(co_vong, [0], 0, expected=True, label="toa nối vào chính nó")
case(co_vong, [-1], 0, expected=False, label="chỉ có một toa")
case(co_vong, [-1, 2, 1], 0, expected=False, label="có vòng, nhưng xuất phát từ chỗ khác")
case(co_vong, list(range(1, 200_000)) + [100_000], 0, expected=True, label="200.000 toa, vòng nằm ở nửa sau", hidden=True)
case(co_vong, list(range(1, 200_000)) + [-1], 0, expected=False, label="200.000 toa, không có vòng", hidden=True)
```

```hint
Cho hai người cùng đi: một người mỗi lượt đi một toa, người kia đi hai toa. Trên đường thẳng, người nhanh tới cuối trước. Trên đường vòng thì sao?
```

````solution
```python
def co_vong(sau: list[int], dau: int) -> bool:
    cham = nhanh = dau
    while nhanh != -1 and sau[nhanh] != -1:
        cham = sau[cham]
        nhanh = sau[sau[nhanh]]
        if cham == nhanh:
            return True     # người nhanh đã bắt kịp từ phía sau
    return False
```

Khi cả hai đã ở trong vòng, mỗi lượt khoảng cách giữa họ giảm đúng 1, nên chắc chắn gặp nhau. Cách này tên là **thuật toán rùa và thỏ** của Floyd, chỉ tốn hai biến. Dùng một `set` nhớ các toa đã qua cũng đúng và dễ viết hơn, chỉ tốn bộ nhớ theo độ dài đoàn tàu.
````
