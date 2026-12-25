---
title: Dãy con tăng dài nhất
level: khó
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 30
source: Longest Increasing Subsequence <https://leetcode.com/problems/longest-increasing-subsequence/>
---

Bỏ đi một số phần tử (giữ nguyên thứ tự phần còn lại) sao cho phần còn lại tăng dần. Trả về độ dài lớn nhất có thể.

Ví dụ `[10, 9, 2, 5, 3, 7, 101, 18]` trả về `4`, chẳng hạn `[2, 3, 7, 18]`.

**Yêu cầu tốc độ:** một test có 50.000 số, cần nhanh hơn $O(n^2)$.

```starter
def longest_increasing(nums: list[int]) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
case(longest_increasing, [10, 9, 2, 5, 3, 7, 101, 18], expected=4)
case(longest_increasing, [7, 7, 7], expected=1)
case(longest_increasing, [], expected=0)
case(longest_increasing, [0, 1, 0, 3, 2, 3], expected=4)
case(longest_increasing, [x * 7919 % 50_021 for x in range(1, 50_001)], expected=238, label="longest_increasing(50.000 số xáo trộn)")
```

```hint
Làm cách $O(n^2)$ trước: `dai[i]` là độ dài dãy tăng dài nhất kết thúc tại `i`, bằng 1 cộng giá trị lớn nhất của `dai[j]` với `j < i` và `nums[j] < nums[i]`.
```

```hint
Để nhanh hơn, giữ `cuoi[k]`: số nhỏ nhất có thể đứng cuối một dãy tăng dài `k + 1`. List này luôn tăng dần, nên tìm chỗ thay bằng tìm nhị phân (`bisect_left`).
```

````solution
```python
from bisect import bisect_left


def longest_increasing(nums: list[int]) -> int:
    cuoi: list[int] = []
    for x in nums:
        k = bisect_left(cuoi, x)       # chỗ đầu tiên có giá trị >= x
        if k == len(cuoi):
            cuoi.append(x)             # nối dài thêm được một phần tử
        else:
            cuoi[k] = x                # cùng độ dài, nhưng kết thúc nhỏ hơn
    return len(cuoi)
```

`cuoi` không phải là một dãy con có thật trong đề. Nó chỉ ghi lại "với mỗi độ dài thì số cuối nhỏ nhất là bao nhiêu", vì số cuối càng nhỏ càng dễ nối tiếp.

Dùng `bisect_left` cho dãy tăng nghiêm ngặt. Đổi sang `bisect_right` thì được dãy không giảm.
````
