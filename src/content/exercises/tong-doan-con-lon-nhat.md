---
title: Đoạn con có tổng lớn nhất
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 20
source: Maximum Subarray <https://leetcode.com/problems/maximum-subarray/>
---

Cho list lời lỗ từng ngày. Tìm đoạn ngày **liên tiếp** có tổng lớn nhất, trả về tổng đó. Đoạn phải có ít nhất một ngày.

Ví dụ `[-2, 1, -3, 4, -1, 2, 1, -5, 4]` trả về `6`, từ đoạn `[4, -1, 2, 1]`.

**Yêu cầu tốc độ:** một test có 200.000 số.

```starter
def max_subarray(nums: list[int]) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
case(max_subarray, [-2, 1, -3, 4, -1, 2, 1, -5, 4], expected=6)
case(max_subarray, [5], expected=5)
case(max_subarray, [-3, -1, -2], expected=-1)
case(max_subarray, [1, 2, 3], expected=6)
case(max_subarray, [1, -1] * 100_000 + [7], expected=7, label="max_subarray(200.001 số)")
```

```hint
Hỏi tại mỗi ngày: đoạn tốt nhất **kết thúc đúng hôm nay** có tổng bao nhiêu?
```

```hint
Đoạn đó hoặc nối tiếp đoạn tốt nhất kết thúc hôm qua, hoặc bắt đầu lại từ hôm nay. Khi nào nên bắt đầu lại?
```

````solution
```python
def max_subarray(nums: list[int]) -> int:
    hom_nay = tot_nhat = nums[0]
    for x in nums[1:]:
        hom_nay = max(x, hom_nay + x)      # bắt đầu lại, hay nối tiếp?
        tot_nhat = max(tot_nhat, hom_nay)
    return tot_nhat
```

Tên của cách này là thuật toán Kadane. Mấu chốt: nếu phần tích lũy từ trước đang âm thì mang theo chỉ thêm thiệt, nên bỏ.

Khởi tạo bằng 0 sẽ sai với list toàn số âm: kết quả thành 0 trong khi đề bắt chọn ít nhất một ngày.
````
