---
title: Robot trong kho
level: vừa
track: thuat-toan
lesson: cau-truc-du-lieu
minutes: 30
source: Nearest Exit from Entrance in Maze <https://leetcode.com/problems/nearest-exit-from-entrance-in-maze/>
---

Nhà kho là một lưới ô vuông, mỗi hàng là một chuỗi: `.` là lối đi, `#` là kệ hàng, `R` là robot, `H` là món hàng. Mỗi bước robot đi một ô lên, xuống, trái hoặc phải.

Viết `so_buoc(kho)` trả về số bước ít nhất để robot tới món hàng, hoặc `-1` nếu không có đường.

```example
so_buoc(["R.H"])
# → 2
so_buoc(["R#H"])
# → -1
```

```starter
def so_buoc(kho: list[str]) -> int:
    ...
```

```tests
def ziczac(tang):
    """Lối đi chạy ngang hết kho rồi mới xuống được một tầng."""
    kho = ["R" + "." * 29]
    for k in range(tang):
        kho += ["#" * 29 + "." if k % 2 == 0 else "." + "#" * 29, "." * 30]
    kho[-1] = "H" + kho[-1][1:] if tang % 2 else kho[-1][:-1] + "H"
    return kho
case(so_buoc, ["R.H"], expected=2)
case(so_buoc, ["R#H"], expected=-1, label="kệ chắn mất lối")
case(so_buoc, ["R..#....", ".#.#.##.", ".#...#..", ".####.#.", "......#H"], expected=15, label="phải đi vòng")
case(so_buoc, ["...", "R#.", "...", "H.."], expected=2, label="món hàng nằm phía dưới")
case(so_buoc, ziczac(15), expected=494, label="đường ziczac dài", hidden=True)
case(so_buoc, ["R" + "." * 119] + ["." * 120] * 118 + ["." * 119 + "H"], expected=238, label="kho trống 120 × 120, phải nhớ ô đã qua", hidden=True)
```

```hint
Ít bước nhất, mỗi bước như nhau: BFS với `deque`. Mỗi phần tử trong hàng đợi là `(hàng, cột, số bước)`.
```

```hint
Đánh dấu ô đã thăm ngay **lúc bỏ vào** hàng đợi, đừng chờ tới lúc lấy ra. Nếu không, một ô bị bỏ vào nhiều lần và hàng đợi phình to.
```

````solution
```python
from collections import deque


def so_buoc(kho: list[str]) -> int:
    cao, rong = len(kho), len(kho[0])
    dau = next((i, j) for i in range(cao) for j in range(rong)
               if kho[i][j] == "R")
    cho, da_qua = deque([(*dau, 0)]), {dau}
    while cho:
        i, j, buoc = cho.popleft()
        if kho[i][j] == "H":
            return buoc
        for a, b in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if (0 <= a < cao and 0 <= b < rong and kho[a][b] != "#"
                    and (a, b) not in da_qua):
                da_qua.add((a, b))
                cho.append((a, b, buoc + 1))
    return -1
```

BFS loang như gợn nước: mọi ô cách 1 bước, rồi mọi ô cách 2 bước. Vì thế lần đầu chạm tới món hàng chắc chắn là đường ngắn nhất. Đổi `popleft` thành `pop` là thành DFS, và câu trả lời sẽ sai ở kho trống.

Nếu đi qua chỗ đông người tốn thêm thời gian thì các bước không còn như nhau nữa. Khi đó thay `deque` bằng heap, và bạn có Dijkstra.
````
