---
title: Trung vị của dòng số
level: khó
track: thuat-toan
lesson: cau-truc-du-lieu
minutes: 40
source: Find Median from Data Stream <https://leetcode.com/problems/find-median-from-data-stream/>
---

Thời gian phản hồi của máy chủ đổ về liên tục. Sau **mỗi** số mới, bảng theo dõi phải hiện trung vị của mọi số từ đầu tới giờ. Số lượng lẻ thì trung vị là số đứng giữa, chẵn thì là trung bình hai số giữa.

Viết `trung_vi_chay(so)` trả về danh sách trung vị sau từng số. Sắp xếp lại từ đầu ở mỗi bước thì quá chậm.

```example
trung_vi_chay([5, 1, 9, 2, 8, 8])
# → [5, 3, 5, 3.5, 5, 6.5]
```

```starter
def trung_vi_chay(so: list[float]) -> list[float]:
    ...
```

```tests
import random
def dai(n):
    r = random.Random(0)
    tv = trung_vi_chay([r.randrange(10**6) for _ in range(n)])
    return len(tv), tv[-1], round(sum(tv) / n, 2)
case(trung_vi_chay, [5, 1, 9, 2, 8, 8], expected=[5, 3, 5, 3.5, 5, 6.5], tol=1e-9)
case(trung_vi_chay, [], expected=[])
case(trung_vi_chay, [4, 4, 4], expected=[4, 4, 4], tol=1e-9, label="toàn số giống nhau")
case(trung_vi_chay, [1, 2, 3, 4, 5], expected=[1, 1.5, 2, 2.5, 3], tol=1e-9, label="tăng dần")
case(trung_vi_chay, [3, 2, 1], expected=[3, 2.5, 2], tol=1e-9, label="giảm dần")
case(trung_vi_chay, [-1, 0, -5], expected=[-1, -0.5, -1], tol=1e-9, label="có số âm", hidden=True)
case(dai, 20000, expected=(20000, 499801.5, 500633.05), tol=0.01, label="20.000 số", hidden=True)
```

```hint
Chia các số thành hai nửa: nửa thấp và nửa cao. Trung vị chỉ phụ thuộc số **lớn nhất của nửa thấp** và số **nhỏ nhất của nửa cao**.
```

```hint
Giữ mỗi nửa trong một heap. `heapq` chỉ cho lấy số nhỏ nhất, nên nửa thấp cất số đổi dấu. Sau mỗi lần thêm, chuyển một phần tử qua lại để hai nửa lệch nhau không quá một.
```

````solution
```python
import heapq


def trung_vi_chay(so: list[float]) -> list[float]:
    thap, cao, kq = [], [], []  # thap cất số đổi dấu
    for x in so:
        # đi qua nửa cao trước, để số lạc chỗ tự về đúng nửa
        heapq.heappush(thap, -heapq.heappushpop(cao, x))
        if len(thap) > len(cao) + 1:
            heapq.heappush(cao, -heapq.heappop(thap))
        if len(thap) > len(cao):
            kq.append(-thap[0])
        else:
            kq.append((cao[0] - thap[0]) / 2)
    return kq
```

Mỗi số chỉ tốn vài thao tác $O(\log n)$. Mẹo ở dòng đầu trong vòng lặp: cứ cho số mới đi qua nửa cao, lấy số nhỏ nhất của nửa cao chuyển sang nửa thấp. Nhờ vậy khỏi phải viết `if` xem số mới thuộc nửa nào.

Nếu dòng số chạy vô tận, hai heap cứ phình mãi. Khi đó người ta chấp nhận trung vị *gần đúng* bằng những bản tóm tắt nhỏ gọn, như ở bài [dữ liệu lớn](/lesson/du-lieu-lon).
````
