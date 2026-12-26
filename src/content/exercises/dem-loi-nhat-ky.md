---
title: Đếm lỗi trong nhật ký
level: dễ
track: python-co-ban
lesson: dong-lenh-va-git
minutes: 15
---

Mỗi dòng nhật ký có dạng `giờ MỨC loại chi-tiết`, cách nhau bằng dấu cách, ví dụ `08:01:20 ERROR anh_hong buoc=20`. Dây chuyền `grep ERROR | cut | sort | uniq -c | sort -rn` đếm được loại lỗi, nhưng có một lỗ hổng: nó đếm cả dòng INFO có chữ ERROR nằm trong phần chi tiết.

Viết `loi_hay_gap(nhat_ky, k)` nhận cả nhật ký dưới dạng **một chuỗi nhiều dòng**, trả về tối đa `k` bộ đôi `(loại, số lần)`:

- Chỉ tính dòng có cột thứ hai **đúng bằng** `ERROR` và có đủ ít nhất ba cột.
- Nhiều lần nhất đứng trước, bằng nhau thì theo thứ tự chữ cái.

```example
loi_hay_gap("08:00:04 INFO loss=2.2 buoc=1\n08:01:20 ERROR anh_hong buoc=20\n08:01:24 ERROR mat_mang buoc=21\n08:01:28 ERROR anh_hong buoc=22", 5)
# → [("anh_hong", 2), ("mat_mang", 1)]
```

```starter
def loi_hay_gap(nhat_ky: str, k: int) -> list[tuple[str, int]]:
    ...
```

```tests
case(loi_hay_gap, "08:00:04 INFO loss=2.2 buoc=1\n08:01:20 ERROR anh_hong buoc=20\n08:01:24 ERROR mat_mang buoc=21\n08:01:28 ERROR anh_hong buoc=22", 5, expected=[("anh_hong", 2), ("mat_mang", 1)])
case(loi_hay_gap, "08:00:04 INFO chu ERROR trong_cau\n08:00:08 ERROR het_bo_nho buoc=2", 5, expected=[("het_bo_nho", 1)], label="chữ ERROR nằm trong phần chi tiết")
case(loi_hay_gap, "1 ERROR c x\n2 ERROR b x\n3 ERROR a x\n4 ERROR b x", 2, expected=[("b", 2), ("a", 1)], label="bằng nhau thì theo chữ cái, chỉ lấy hai")
case(loi_hay_gap, "", 3, expected=[], label="nhật ký trống", hidden=True)
case(loi_hay_gap, "08:00:04 ERROR\n\n08:00:08 ERRORS la_gi x\n08:00:12 ERROR that x\n", 3, expected=[("that", 1)], label="dòng cụt, dòng trống, và mức viết na ná", hidden=True)
```

```hint
`nhat_ky.splitlines()` cho danh sách các dòng, `dong.split()` cho danh sách các cột. Kiểm tra độ dài trước khi lấy cột thứ ba.
```

```hint
Muốn xếp giảm dần theo số lần rồi tăng dần theo tên: `sorted(dem.items(), key=lambda x: (-x[1], x[0]))`.
```

````solution
```python
from collections import Counter


def loi_hay_gap(nhat_ky: str, k: int) -> list[tuple[str, int]]:
    dem = Counter()
    for dong in nhat_ky.splitlines():
        cot = dong.split()
        if len(cot) >= 3 and cot[1] == "ERROR":
            dem[cot[2]] += 1
    return sorted(dem.items(), key=lambda x: (-x[1], x[0]))[:k]
```

Trên dòng lệnh, `awk '$2 == "ERROR" {print $3}' train.log` cũng so đúng cột thứ hai như bài này, an toàn hơn `grep ERROR`.
````
