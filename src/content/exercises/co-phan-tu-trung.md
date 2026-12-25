---
title: Có phần tử trùng không?
level: dễ
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 8
source: Contains Duplicate <https://leetcode.com/problems/contains-duplicate/>
---

Viết hàm `contains_duplicate(nums)` trả về `True` nếu có giá trị nào xuất hiện từ hai lần trở lên.

**Yêu cầu tốc độ:** một test có 200.000 số khác nhau.

```starter
def contains_duplicate(nums: list[int]) -> bool:
    # Viết code của bạn ở đây
    ...
```

```tests
case(contains_duplicate, [1, 2, 3, 1], expected=True)
case(contains_duplicate, [1, 2, 3], expected=False)
case(contains_duplicate, [], expected=False)
case(contains_duplicate, list(range(200_000)), expected=False, label="contains_duplicate(200.000 số khác nhau)")
```

```hint
Loại hộp nào không bao giờ chứa hai phần tử giống nhau?
```

````solution
```python
def contains_duplicate(nums: list[int]) -> bool:
    return len(set(nums)) != len(nums)
```

So từng cặp tốn $O(n^2)$, với 200.000 số là 20 tỉ phép so sánh. Đổ vào set chỉ tốn $O(n)$.

Muốn dừng sớm khi gặp số trùng đầu tiên thì đi từng số và hỏi `if x in da_gap`. Dữ liệu trùng ngay từ đầu thì cách đó nhanh hơn hẳn. Trước khi huấn luyện mô hình, kiểm tra trùng lặp giữa tập huấn luyện và tập kiểm tra cũng dùng đúng ý này.
````
