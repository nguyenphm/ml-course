---
title: Tối đa k việc cùng lúc
level: vừa
track: mle
lesson: python-nang-cao
minutes: 25
---

Bạn có danh sách các lượt gọi API, lượt thứ `i` mất `giay[i]` giây. Máy chủ chỉ cho tối đa `k` lượt chạy cùng lúc. Các lượt được gửi theo đúng thứ tự, lượt sau gửi ngay khi có chỗ trống.

Viết `gio_xong(giay, k)` trả về danh sách thời điểm xong của từng lượt, tính từ lúc 0.

```example
gio_xong([3, 1, 2, 4], 2)
# → [3, 1, 3, 7]
```

Lượt 0 và 1 chạy ngay. Giây thứ 1, lượt 1 xong nhường chỗ cho lượt 2, xong lúc 3. Lúc đó lượt 3 mới được vào, xong lúc 7.

```starter
def gio_xong(giay: list[float], k: int) -> list[float]:
    ...
```

```tests
case(gio_xong, [3, 1, 2, 4], 2, expected=[3, 1, 3, 7])
case(gio_xong, [2, 2, 2], 1, expected=[2, 4, 6], label="mỗi lúc một lượt")
case(gio_xong, [5, 1, 3], 10, expected=[5, 1, 3], label="chỗ nhiều hơn việc")
case(gio_xong, [], 3, expected=[], label="không có việc nào")
case(gio_xong, [1] * 1000, 50, expected=[i // 50 + 1 for i in range(1000)], label="1.000 lượt, 50 chỗ")
case(gio_xong, [10, 1, 1, 1, 1], 2, expected=[10, 1, 2, 3, 4], label="một lượt chậm không chặn các lượt khác", hidden=True)
case(gio_xong, [i % 7 for i in range(200000)], 100, check=lambda r: (len(r), max(r)) == (200000, 6004), label="200.000 lượt", hidden=True)
```

```hint
Chỉ cần nhớ `k` con số: mỗi chỗ sẽ trống vào lúc nào. Lượt kế tiếp luôn vào chỗ trống **sớm nhất**.
```

```hint
"Luôn cần số nhỏ nhất, rồi thay nó bằng số khác" là việc của heap. `heapq.heapreplace` làm cả hai trong một bước.
```

````solution
```python
import heapq


def gio_xong(giay: list[float], k: int) -> list[float]:
    trong_luc = [0] * k  # heap: mỗi chỗ trống từ lúc nào
    kq = []
    for g in giay:
        xong = trong_luc[0] + g
        heapq.heapreplace(trong_luc, xong)
        kq.append(xong)
    return kq
```

Đây chính là thứ `Semaphore(k)` và `ThreadPoolExecutor(k)` làm giúp bạn. Dùng hàm này, bạn ước lượng được trước khi gửi: 5.000 lượt, mỗi lượt 2 giây, 50 chỗ thì mất bao lâu, và thêm chỗ có đáng không.

Lấy tổng thời gian chia cho `k` thì ra con số nhỏ nhất có thể. Thực tế luôn hơn một chút, vì ở cuối vài chỗ phải ngồi không chờ lượt chậm nhất.
````
