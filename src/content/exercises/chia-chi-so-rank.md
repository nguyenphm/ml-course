---
title: Chia chỉ số mẫu cho từng GPU
level: dễ
track: mle
lesson: huan-luyen-phan-tan
minutes: 15
---

Khi huấn luyện trên nhiều GPU, mỗi máy chỉ đọc phần dữ liệu của mình, và mọi máy phải có **số mẫu bằng nhau**, nếu không máy hết việc trước sẽ làm cả nhóm treo. Viết `chia_chi_so(thu_tu, so_may, rank, bo_le)`:

- `thu_tu`: danh sách chỉ số mẫu đã xáo trộn, mọi máy cùng thấy một danh sách. `rank`: số thứ tự của máy này, từ 0.
- `bo_le` là `True`: bỏ bớt các mẫu ở **cuối** danh sách cho tới khi chia hết cho `so_may`.
- `bo_le` là `False`: nối thêm các mẫu lấy lại từ **đầu** danh sách cho tới khi chia hết. Nếu danh sách quá ngắn thì lặp lại nhiều vòng.
- Sau đó máy `rank` nhận các phần tử ở vị trí `rank`, `rank + so_may`, `rank + 2 * so_may`, ...
- Danh sách rỗng thì trả về rỗng.

```example
chia_chi_so([5, 2, 0, 4, 1, 3, 6], 3, 0, False)
# → [5, 4, 6]
chia_chi_so([5, 2, 0, 4, 1, 3, 6], 3, 0, True)
# → [5, 4]
```

```starter
def chia_chi_so(thu_tu: list[int], so_may: int, rank: int,
                bo_le: bool) -> list[int]:
    ...
```

```tests
_a = [5, 2, 0, 4, 1, 3, 6]
case(chia_chi_so, _a, 3, 0, False, expected=[5, 4, 6])
case(chia_chi_so, _a, 3, 1, False, expected=[2, 1, 5], label="mẫu 5 bị lặp để đủ chia đều")
case(chia_chi_so, _a, 3, 2, False, expected=[0, 3, 2])
case(chia_chi_so, _a, 3, 2, True, expected=[0, 3], label="bỏ mẫu lẻ cuối cùng")
case(chia_chi_so, [3, 1, 2, 0], 2, 1, False, expected=[1, 0], label="đã chia hết thì không thêm gì")
case(chia_chi_so, [7, 9], 5, 4, False, expected=[7], label="ít mẫu hơn số máy, phải lặp nhiều vòng", hidden=True)
case(chia_chi_so, [7, 9], 5, 0, True, expected=[], label="ít mẫu hơn số máy, bỏ hết", hidden=True)
case(chia_chi_so, [], 4, 2, False, expected=[], label="danh sách rỗng", hidden=True)
```

```hint
Tính độ dài cần có: làm tròn `n / so_may` lên hoặc xuống rồi nhân lại với `so_may`.
```

```hint
Lấy phần tử cách quãng bằng `ds[rank::so_may]`.
```

````solution
```python
import math


def chia_chi_so(thu_tu: list[int], so_may: int, rank: int,
                bo_le: bool) -> list[int]:
    n = len(thu_tu)
    if bo_le:
        thu_tu = thu_tu[:n - n % so_may]
    elif n:
        dai = math.ceil(n / so_may) * so_may
        thu_tu = (thu_tu * math.ceil(dai / n))[:dai]
    return thu_tu[rank::so_may]
```

`DistributedSampler` của PyTorch làm đúng như vậy. Vì có mẫu bị lặp, điểm trên tập kiểm tra tính bằng nhiều GPU sẽ lệch một chút so với tính trên một GPU.
````
