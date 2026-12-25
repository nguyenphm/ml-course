---
title: Hai số có tổng cho trước
level: dễ
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 15
source: Two Sum <https://leetcode.com/problems/two-sum/>
---

Cho một list số nguyên `nums` và một số `target`. Tìm hai vị trí khác nhau `i < j` sao cho `nums[i] + nums[j] == target`, trả về `[i, j]`.

Đề bảo đảm luôn có đúng một cặp như vậy.

Ví dụ `nums = [2, 7, 11, 15]`, `target = 9` thì trả về `[0, 1]` vì $2 + 7 = 9$.

**Yêu cầu tốc độ:** một test có 200.000 số. Thử mọi cặp thì cần khoảng 20 tỉ phép cộng, chạy không kịp. Hãy tìm cách chỉ đi qua list một lần.

```starter
def two_sum(nums: list[int], target: int) -> list[int]:
    # Viết code của bạn ở đây
    ...
```

```tests
case(two_sum, [2, 7, 11, 15], 9, expected=[0, 1])
case(two_sum, [3, 2, 4], 6, expected=[1, 2])
case(two_sum, [3, 3], 6, expected=[0, 1])
case(two_sum, [-5, 10, 4, 1], -4, expected=[0, 3])
big = list(range(1, 200_001))
case(two_sum, big, 399_999, expected=[199_998, 199_999], label="two_sum(list 200.000 số, 399999)")
```

```hint
Đang đứng ở số `x`. Để đủ `target` thì cần một số bằng `target - x`. Câu hỏi duy nhất là: số đó đã xuất hiện ở phía trước chưa, và ở vị trí nào?
```

```hint
Tra "đã thấy số này chưa" trong list phải dò từng phần tử. Tra trong `dict` thì gần như tức thì. Hãy dùng `dict` ghi lại `số -> vị trí`.
```

````solution
```python
def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}          # số đã gặp -> vị trí của nó
    for j, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], j]
        seen[x] = j                    # ghi sau khi kiểm tra, để không ghép số với chính nó
    return []
```

**Vì sao nhanh.** Cách thử mọi cặp cần khoảng $n^2/2$ phép so sánh. Ở đây mỗi số được xem đúng một lần, và mỗi lần tra `dict` tốn thời gian gần như không đổi, nên tổng cộng là $O(n)$.

**Chi tiết dễ sai.** Nếu ghi `seen[x] = j` trước khi kiểm tra, thì với `nums = [3, 2, 4]` và `target = 6`, số 3 đầu tiên sẽ tự ghép với chính nó và trả về `[0, 0]`.
````
