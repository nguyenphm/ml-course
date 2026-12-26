---
title: "Lật một đoạn đường: dài thêm bao nhiêu?"
level: vừa
track: thuat-toan
lesson: monte-carlo-va-chuoi-markov
minutes: 15
---

Người giao hàng đi một vòng khép kín qua mọi địa chỉ theo thứ tự `duong`, rồi quay về chỗ đầu. Tôi luyện mô phỏng thử hàng triệu lần động tác *lật ngược đoạn từ vị trí `i` tới vị trí `j`*. Tính lại cả vòng mỗi lần thì quá chậm.

Viết `dai_them(D, duong, i, j)` trả về độ dài mới trừ độ dài cũ, với `0 <= i < j < len(duong)`. `D[a][b]` là khoảng cách giữa hai địa chỉ và `D[a][b] == D[b][a]`. Chỉ được nhìn vào **bốn** khoảng cách, không cộng lại cả vòng.

```example
D = [[0, 1, 5, 2], [1, 0, 2, 5], [5, 2, 0, 1], [2, 5, 1, 0]]
dai_them(D, [0, 2, 1, 3], 1, 2)
# → -8
```

```starter
def dai_them(D: list[list[float]], duong: list[int],
             i: int, j: int) -> float:
    ...
```

```tests
D4 = [[0, 1, 5, 2], [1, 0, 2, 5], [5, 2, 0, 1], [2, 5, 1, 0]]
def dai(D, p): return sum(D[a][b] for a, b in zip(p, p[1:] + p[:1]))
def lat(p, i, j): return p[:i] + p[i:j + 1][::-1] + p[j + 1:]
def moi_cap(D, p): return [dai_them(D, p, i, j) for i in range(len(p)) for j in range(i + 1, len(p))]
def dap_an(D, p): return [dai(D, lat(p, i, j)) - dai(D, p) for i in range(len(p)) for j in range(i + 1, len(p))]
case(dai_them, D4, [0, 2, 1, 3], 1, 2, expected=-8, label="gỡ được một chỗ đường chéo nhau")
case(moi_cap, D4, [0, 1, 2, 3], expected=dap_an(D4, [0, 1, 2, 3]), label="mọi cặp i, j trên vòng 4 địa chỉ")
D7 = [[abs(a - b) ** 2 % 11 + abs(a - b) for b in range(7)] for a in range(7)]
case(moi_cap, D7, [3, 0, 6, 2, 5, 1, 4], expected=dap_an(D7, [3, 0, 6, 2, 5, 1, 4]), label="lật cả đoạn chạm tới hai đầu danh sách")
```

```hint
Lật ngược một đoạn thì các chặng *bên trong* đoạn đó giữ nguyên độ dài, chỉ đi theo chiều ngược lại. Chặng nào thay đổi?
```

```hint
Trong Python, `duong[-1]` là phần tử cuối, nên `duong[i - 1]` vẫn đúng khi `i = 0`. Phía sau thì cần `% len(duong)`.
```

````solution
```python
def dai_them(D: list[list[float]], duong: list[int],
             i: int, j: int) -> float:
    n = len(duong)
    if i == 0 and j == n - 1:
        return 0                      # lật cả vòng: vẫn là vòng cũ
    truoc, dau = duong[i - 1], duong[i]
    cuoi, sau = duong[j], duong[(j + 1) % n]
    return D[truoc][cuoi] + D[dau][sau] - D[truoc][dau] - D[cuoi][sau]
```

Tính lại cả vòng mất $O(n)$, cách này mất $O(1)$. Với 1.000 địa chỉ, cùng một thời gian máy thử được nhiều hơn hàng trăm lần số bước.
````
