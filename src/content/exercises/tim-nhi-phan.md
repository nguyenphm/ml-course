---
title: Tìm kiếm nhị phân
level: dễ
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 15
source: Binary Search <https://leetcode.com/problems/binary-search/>
---

Cho list số `nums` đã sắp xếp tăng dần, không có số trùng. Viết hàm `search(nums, target)` trả về vị trí của `target`, không có thì trả về `-1`.

Phải tự viết, và chỉ được xem khoảng $\log_2 n$ phần tử. Bộ chấm đếm số lần bạn đọc list.

```starter
def search(nums: list[int], target: int) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
case(search, [-1, 0, 3, 5, 9, 12], 9, expected=4)
case(search, [-1, 0, 3, 5, 9, 12], 2, expected=-1)
case(search, [], 5, expected=-1)
case(search, [5], 5, expected=0)
case(search, [1, 2], 2, expected=1)
class DemLanDoc(list):
    lan = 0
    def __getitem__(self, i):
        type(self).lan += 1
        return super().__getitem__(i)
def dem(n, target):
    ds = DemLanDoc(range(n))
    DemLanDoc.lan = 0
    vi_tri = search(ds, target)
    return vi_tri, DemLanDoc.lan <= 60
case(dem, 1_000_000, 777_777, expected=(777_777, True), label="vị trí trong 1 triệu số, và số lần đọc list không quá 60")
```

```hint
Giữ hai đầu `trai` và `phai` của khoảng còn khả năng chứa đáp án. Mỗi vòng xem phần tử giữa và bỏ đi một nửa.
```

```hint
Nếu `nums[giua]` đã bị loại thì đầu mới phải là `giua + 1` hoặc `giua - 1`. Gán bằng `giua` dễ gây lặp vô tận.
```

````solution
```python
def search(nums: list[int], target: int) -> int:
    trai, phai = 0, len(nums) - 1
    while trai <= phai:                    # còn ít nhất một phần tử
        giua = (trai + phai) // 2
        gia_tri = nums[giua]
        if gia_tri == target:
            return giua
        if gia_tri < target:
            trai = giua + 1
        else:
            phai = giua - 1
    return -1
```

Thuật toán ngắn nhưng nổi tiếng là khó viết đúng ngay lần đầu. Ba chỗ dễ sai: `<=` hay `<`, cộng trừ 1, và giá trị ban đầu của `phai`. Kiểm tra bằng list 0, 1 và 2 phần tử là bắt được gần hết.
````
