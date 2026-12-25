---
title: Bình chứa nhiều nước nhất
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 20
source: Container With Most Water <https://leetcode.com/problems/container-with-most-water/>
---

`height[i]` là chiều cao của vách thẳng đứng đặt tại vị trí `i`. Chọn hai vách để cùng với mặt đất tạo thành một cái bình. Lượng nước bằng khoảng cách giữa hai vách nhân với chiều cao vách **thấp hơn**. Trả về lượng nước lớn nhất.

```starter
def max_area(height: list[int]) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
case(max_area, [1, 8, 6, 2, 5, 4, 8, 3, 7], expected=49)
case(max_area, [1, 1], expected=1)
case(max_area, [4, 3, 2, 1, 4], expected=16)
case(max_area, [1, 2, 4, 3], expected=4)
case(max_area, list(range(1, 50_001)) + list(range(50_000, 0, -1)), expected=1_250_025_000, label="max_area(100.000 vách)")
```

```hint
Bắt đầu với hai vách ngoài cùng, bình rộng nhất có thể. Bây giờ phải bước vào trong. Nên bỏ vách cao hay vách thấp?
```

````solution
```python
def max_area(height: list[int]) -> int:
    trai, phai = 0, len(height) - 1
    tot_nhat = 0
    while trai < phai:
        thap = min(height[trai], height[phai])
        tot_nhat = max(tot_nhat, thap * (phai - trai))
        if height[trai] < height[phai]:    # bỏ vách thấp hơn
            trai += 1
        else:
            phai -= 1
    return tot_nhat
```

**Vì sao bỏ vách thấp là an toàn?** Giữ vách thấp lại thì mọi bình tiếp theo đều hẹp hơn, mà mực nước không thể vượt quá vách thấp đó. Vậy không bình nào dùng nó còn tốt hơn được nữa.

Kiểu lập luận "loại một lựa chọn mà chắc chắn không mất đáp án" là linh hồn của kỹ thuật **hai con trỏ**.
````
