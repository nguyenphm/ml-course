---
title: Tìm commit hỏng
level: dễ
track: thuat-toan
lesson: go-loi-va-kiem-thu
minutes: 20
source: First Bad Version <https://leetcode.com/problems/first-bad-version/>
---

Dự án có `n` commit, đánh số từ 0 tới `n - 1`. Từ một commit nào đó trở đi, chương trình bị hỏng và hỏng mãi. Chạy thử một commit mất mười phút, nên bạn muốn thử **càng ít càng tốt**.

Viết `commit_hong(n, hong)`: `hong(i)` trả về `True` nếu commit `i` bị hỏng. Trả về số của commit hỏng **đầu tiên**. Biết chắc commit cuối cùng bị hỏng. Không được gọi `hong` quá `n.bit_length()` lần (với 1.000 commit là 10 lần).

```example
commit_hong(8, lambda i: i >= 5)
# → 5
```

```starter
from collections.abc import Callable


def commit_hong(n: int, hong: Callable[[int], bool]) -> int:
    ...
```

```tests
def thu(n, dau_tien):
    lan = [0]
    def hong(i):
        lan[0] += 1
        return i >= dau_tien
    kq = commit_hong(n, hong)
    return kq, "đủ ít lần" if lan[0] <= n.bit_length() else f"gọi tới {lan[0]} lần"
case(commit_hong, 8, lambda i: i >= 5, expected=5, label="8 commit, hỏng từ commit 5")
case(thu, 1000, 357, expected=(357, "đủ ít lần"), label="1.000 commit")
case(thu, 1000, 0, expected=(0, "đủ ít lần"), label="hỏng ngay từ commit đầu")
case(thu, 1, 0, expected=(0, "đủ ít lần"), label="chỉ có một commit", hidden=True)
case(thu, 1000, 999, expected=(999, "đủ ít lần"), label="chỉ commit cuối bị hỏng", hidden=True)
case(thu, 10**9, 123456789, expected=(123456789, "đủ ít lần"), label="một tỉ commit", hidden=True)
```

```hint
Giữ hai mốc: `thap` và `cao`, với lời hứa là commit cần tìm luôn nằm trong đoạn từ `thap` tới `cao`. Mỗi lần thử điểm giữa thì bỏ được một nửa đoạn.
```

```hint
Điểm giữa bị hỏng thì đáp án là nó hoặc đứng trước nó: `cao = giua`. Điểm giữa còn tốt thì đáp án đứng sau: `thap = giua + 1`. Dừng khi `thap == cao`.
```

````solution
```python
from collections.abc import Callable


def commit_hong(n: int, hong: Callable[[int], bool]) -> int:
    thap, cao = 0, n - 1
    while thap < cao:
        giua = (thap + cao) // 2
        if hong(giua):
            cao = giua
        else:
            thap = giua + 1
    return thap
```

Mỗi lần thử, đoạn còn lại ngắn đi một nửa, nên cần khoảng $\log_2 n$ lần. Một tỉ commit cũng chỉ mất 30 lần thử.

Cái khó khi viết tìm kiếm nhị phân là hai dòng gán. Viết `cao = giua - 1` thì bỏ mất đáp án khi `giua` chính là nó. Viết `thap = giua` thì có lúc đoạn không ngắn đi và vòng lặp chạy mãi. Ghi "lời hứa" ra giấy trước rồi mới viết code thì tránh được cả hai.
````
