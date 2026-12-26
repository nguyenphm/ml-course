---
title: Đoạn ngày đúng chỉ tiêu
level: vừa
track: thuat-toan
lesson: cau-truc-du-lieu
minutes: 25
source: Subarray Sum Equals K <https://leetcode.com/problems/subarray-sum-equals-k/>
---

`lai` là tiền lãi từng ngày của quán, có ngày lỗ nên có số âm. Chủ quán hỏi: có bao nhiêu **đoạn ngày liên tiếp** (ít nhất một ngày) mà tổng lãi đúng bằng `k`?

Viết `dem_doan(lai, k)`. Danh sách có thể dài trăm nghìn ngày, nên thử mọi đoạn là quá chậm.

```example
dem_doan([3, 4, 7, 2, -3, 1, 4, 2], 7)
# → 4
```

Bốn đoạn đó là `[3, 4]`, `[7]`, `[7, 2, -3, 1]` và `[1, 4, 2]`.

```starter
def dem_doan(lai: list[int], k: int) -> int:
    ...
```

```tests
case(dem_doan, [3, 4, 7, 2, -3, 1, 4, 2], 7, expected=4)
case(dem_doan, [1, 1, 1], 2, expected=2)
case(dem_doan, [0, 0, 0], 0, expected=6, label="toàn số 0: đoạn nào cũng đúng")
case(dem_doan, [], 0, expected=0, label="không có ngày nào")
case(dem_doan, [5], 5, expected=1)
case(dem_doan, [1, -1] * 50000, 0, expected=2500000000, label="100.000 ngày", hidden=True)
case(dem_doan, [2, -2, 2, -2], 4, expected=0, label="không có đoạn nào", hidden=True)
```

```hint
Gọi `tong[i]` là tổng lãi từ đầu tới hết ngày `i`. Tổng của một đoạn là hiệu của hai con số như vậy.
```

```hint
Đang đứng ở ngày có tổng cộng dồn `t`, bạn cần biết: trước đó tổng cộng dồn từng bằng `t - k` **mấy lần**? Một `dict` đếm trả lời được ngay. Đừng quên lúc chưa bán gì thì tổng bằng 0, tính là một lần.
```

````solution
```python
from collections import defaultdict


def dem_doan(lai: list[int], k: int) -> int:
    da_gap = defaultdict(int, {0: 1})  # tổng cộng dồn -> gặp mấy lần
    tong = dem = 0
    for x in lai:
        tong += x
        dem += da_gap[tong - k]
        da_gap[tong] += 1
    return dem
```

Hai ý ghép lại: **tổng cộng dồn** biến một đoạn thành một phép trừ, còn **bảng băm** biến "có số nào bằng thế này không?" thành một lần tra. Cửa sổ trượt không dùng được ở đây vì có số âm: thêm một ngày vào, tổng có thể giảm.

Thứ tự hai dòng cuối trong vòng lặp có ý nghĩa. Đếm trước, ghi sau, để với `k = 0` không tính nhầm đoạn dài 0 ngày.
````
