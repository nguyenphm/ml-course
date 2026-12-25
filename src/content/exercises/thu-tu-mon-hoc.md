---
title: Xếp thứ tự môn học
level: khó
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 25
source: Course Schedule II <https://leetcode.com/problems/course-schedule-ii/>
---

Có `n` môn, đánh số từ 0 tới `n - 1`. Mỗi cặp `(a, b)` trong `can_truoc` nghĩa là phải học `b` trước `a`. Trả về một thứ tự học hợp lệ. Nếu các yêu cầu tạo thành vòng tròn thì trả về list rỗng.

```starter
def study_order(n: int, can_truoc: list[tuple[int, int]]) -> list[int]:
    # Viết code của bạn ở đây
    ...
```

```tests
def hop_le(n, can_truoc):
    thu_tu = study_order(n, can_truoc)
    vi_tri = {mon: i for i, mon in enumerate(thu_tu)}
    return sorted(thu_tu) == list(range(n)) and all(vi_tri[b] < vi_tri[a] for a, b in can_truoc)
case(hop_le, 4, [(1, 0), (2, 0), (3, 1), (3, 2)], expected=True, label="thứ tự có hợp lệ không, 4 môn")
case(study_order, 2, [(0, 1), (1, 0)], expected=[])
case(study_order, 3, [(0, 0)], expected=[])
case(hop_le, 3, [], expected=True, label="thứ tự có hợp lệ không, 3 môn không ràng buộc")
case(hop_le, 20_000, [(i + 1, i) for i in range(19_999)], expected=True, label="thứ tự có hợp lệ không, chuỗi 20.000 môn")
```

```hint
Môn nào học được ngay bây giờ? Môn không còn chờ môn nào. Học xong nó thì những môn nào được mở khóa?
```

```hint
Đếm cho mỗi môn số môn phải học trước mà chưa học. Đưa các môn có số đếm bằng 0 vào hàng chờ.
```

````solution
```python
from collections import deque


def study_order(n: int, can_truoc: list[tuple[int, int]]) -> list[int]:
    mo_khoa: list[list[int]] = [[] for _ in range(n)]
    con_cho = [0] * n              # số môn phải học trước mà chưa học
    for a, b in can_truoc:
        mo_khoa[b].append(a)
        con_cho[a] += 1
    san_sang = deque(m for m in range(n) if con_cho[m] == 0)
    thu_tu = []
    while san_sang:
        b = san_sang.popleft()
        thu_tu.append(b)
        for a in mo_khoa[b]:
            con_cho[a] -= 1
            if con_cho[a] == 0:
                san_sang.append(a)
    return thu_tu if len(thu_tu) == n else []   # thiếu môn nghĩa là có vòng
```

Tên của thuật toán là **sắp xếp tô pô** (topological sort). PyTorch dùng nó để biết phải tính đạo hàm của phép toán nào trước. Airflow dùng nó để xếp thứ tự các bước của một pipeline dữ liệu.
````
