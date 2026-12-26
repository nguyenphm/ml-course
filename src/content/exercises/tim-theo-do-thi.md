---
title: Hỏi đường qua hàng xóm
level: khó
track: thuat-toan
lesson: rag-nang-cao
minutes: 40
---

Đây là lõi của HNSW, cách tìm kiếm trong hầu hết vector database. Bạn có một đồ thị, mỗi điểm nối với vài hàng xóm, và một hàm đo khoảng cách từ mỗi điểm tới đích. Viết `tim(ke, kc, vao, ef)`:

- `ke`: list, `ke[u]` là các điểm nối với `u`. `kc`: list, `kc[u]` là khoảng cách từ `u` tới đích, đôi một khác nhau. `vao`: điểm bắt đầu.
- Giữ một túi tối đa `ef` điểm tốt nhất đã gặp. Mỗi bước, lấy điểm **chưa mở** có khoảng cách nhỏ nhất. Nếu túi đã đầy và điểm đó xa hơn điểm xa nhất trong túi thì dừng. Nếu không thì mở nó: nhìn mọi hàng xóm chưa từng nhìn.
- Hàng xóm được bỏ vào túi và vào hàng đợi khi túi chưa đầy hoặc khi nó gần hơn điểm xa nhất trong túi. Túi quá `ef` thì bỏ điểm xa nhất.

Trả về list các điểm trong túi, gần trước xa sau.

```example
tim([[1], [0, 2], [1, 3], [2]], [9, 5, 3, 1], 0, 2)
# → [3, 2]
```

```starter
import heapq


def tim(ke: list[list[int]], kc: list[float], vao: int,
        ef: int) -> list[int]:
    ...
```

```tests
case(tim, [[1], [0, 2], [1, 3], [2]], [9, 5, 3, 1], 0, 2, expected=[3, 2])
case(tim, [[1, 2], [0], [0, 3], [2]], [5, 3, 6, 1], 0, 1, expected=[1], label="ef = 1 thì mắc kẹt ở chỗ gần đó")
case(tim, [[1, 2], [0], [0, 3], [2]], [5, 3, 6, 1], 0, 3, expected=[3, 1, 0], label="túi lớn hơn thì vượt qua được đoạn đường vòng")
case(tim, [[], [2], [1]], [4, 1, 2], 0, 5, expected=[0], label="điểm vào không nối với ai")
case(tim, [[1], [0]], [2, 1], 0, 10, expected=[1, 0], label="ef lớn hơn số điểm")
def _luoi():
    import random
    r = random.Random(0); n = 900
    ke = [[v for v in ((u - 1 if u % 30 else -1), (u + 1 if u % 30 < 29 else -1), u - 30, u + 30) if 0 <= v < n] for u in range(n)]
    dem = []
    class Ke(list):
        def __getitem__(self, u): dem.append(u); return list.__getitem__(self, u)
    kc = [abs(u // 30 - 25) + abs(u % 30 - 27) + r.random() / 1000 for u in range(n)]
    return tim(Ke(ke), kc, 0, 4)[0] == 25 * 30 + 27, len(set(dem)) < 200
case(_luoi, expected=(True, True), label="lưới 30 x 30: tới đích mà không mở hết 900 điểm", hidden=True)
```

```hint
Cần hai heap: một min-heap chứa điểm chờ mở, một max-heap chứa túi. `heapq` chỉ có min-heap, nên túi lưu khoảng cách với dấu âm. Dùng một `set` để nhớ những điểm đã nhìn.
```

````solution
```python
import heapq


def tim(ke: list[list[int]], kc: list[float], vao: int,
        ef: int) -> list[int]:
    da_nhin = {vao}
    cho = [(kc[vao], vao)]
    tui = [(-kc[vao], vao)]
    while cho:
        d, u = heapq.heappop(cho)
        if len(tui) == ef and d > -tui[0][0]:
            break
        for v in ke[u]:
            if v in da_nhin:
                continue
            da_nhin.add(v)
            if len(tui) < ef or kc[v] < -tui[0][0]:
                heapq.heappush(cho, (kc[v], v))
                heapq.heappush(tui, (-kc[v], v))
                if len(tui) > ef:
                    heapq.heappop(tui)
    return [u for _, u in sorted((-d, u) for d, u in tui)]
```

Test thứ hai và thứ ba cho thấy vai trò của `ef`: đi kiểu tham lam một điểm thì kẹt ở điểm 1, dù điểm 3 gần đích hơn. Giữ thêm vài ứng viên thì vượt qua được. Đó chính là núm vặn giữa nhanh và đủ trong vector database.
````
