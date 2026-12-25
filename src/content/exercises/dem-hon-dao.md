---
title: Đếm số hòn đảo
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 25
source: Number of Islands <https://leetcode.com/problems/number-of-islands/>
---

Bản đồ là lưới ô vuông, `1` là đất và `0` là nước. Hai ô đất kề nhau theo chiều ngang hoặc dọc thuộc cùng một đảo. Đếm số đảo.

Không làm thay đổi bản đồ được đưa vào.

```starter
def count_islands(grid: list[list[int]]) -> int:
    # Viết code của bạn ở đây
    ...
```

```tests
case(count_islands, [[1, 1, 0], [0, 1, 0], [0, 0, 1]], expected=2)
case(count_islands, [[0, 0], [0, 0]], expected=0)
case(count_islands, [[1, 0, 1], [0, 1, 0], [1, 0, 1]], expected=5)
case(count_islands, [[1] * 200 for _ in range(200)], expected=1, label="count_islands(lưới 200 x 200 toàn đất)")
def giu(grid):
    count_islands(grid)
    return grid
case(giu, [[1, 0], [0, 1]], expected=[[1, 0], [0, 1]], label="bản đồ sau khi gọi count_islands")
```

```hint
Đi từng ô. Gặp ô đất chưa thăm thì đó là một đảo mới: đếm thêm 1, rồi đánh dấu **toàn bộ** các ô của đảo đó để không đếm lại.
```

```hint
Loang bằng một list các ô cần xem. Dùng đệ quy thì lưới 200 × 200 toàn đất sẽ vượt giới hạn khoảng 1000 tầng gọi của Python.
```

````solution
```python
def count_islands(grid: list[list[int]]) -> int:
    hang, cot = len(grid), len(grid[0])
    da_tham = set()
    so_dao = 0
    for r in range(hang):
        for c in range(cot):
            if grid[r][c] == 0 or (r, c) in da_tham:
                continue
            so_dao += 1
            can_xem = [(r, c)]
            da_tham.add((r, c))
            while can_xem:                       # loang hết đảo này
                y, x = can_xem.pop()
                ke = ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1))
                for v, u in ke:
                    trong = 0 <= v < hang and 0 <= u < cot
                    if trong and grid[v][u] and (v, u) not in da_tham:
                        da_tham.add((v, u))
                        can_xem.append((v, u))
    return so_dao
```

Lấy từ cuối list ra (`pop()`) là duyệt theo **chiều sâu**. Lấy từ đầu ra (`deque.popleft()`) là duyệt theo **chiều rộng**. Bài này dùng cách nào cũng được.

Đánh dấu ngay lúc **cho vào** list, đừng đợi tới lúc lấy ra, nếu không một ô bị thêm vào nhiều lần. Xử lý ảnh dùng đúng thuật toán này để tách từng vật thể ra khỏi nền.
````
