---
title: Đoán thời tiết từ cái ô
level: khó
track: toan-ung-dung
lesson: monte-carlo-va-chuoi-markov
minutes: 30
---

Bạn không nhìn thấy trời, chỉ thấy bạn cùng phòng có cầm ô hay không. Hãy tìm chuỗi thời tiết **nhiều khả năng nhất** bằng thuật toán Viterbi.

Viết `viterbi(P, E, dau, dich)`:

- `P[i][j]`: xác suất trời từ trạng thái `i` hôm nay sang `j` ngày mai.
- `E[i][o]`: xác suất thấy dấu vết `o` khi trời ở trạng thái `i`.
- `dau[i]`: xác suất ngày đầu tiên ở trạng thái `i`.
- `dich`: danh sách dấu vết từng ngày, ít nhất một ngày.

Trả về danh sách trạng thái, dài bằng `dich`. Dữ liệu có thể dài hàng nghìn ngày, nên cẩn thận với tích của hàng nghìn số nhỏ hơn 1. Mọi xác suất đều lớn hơn 0.

```example
P = [[0.8, 0.2], [0.4, 0.6]]  # 0 là nắng, 1 là mưa
E = [[0.8, 0.2], [0.1, 0.9]]  # 0 là không ô, 1 là có ô
viterbi(P, E, [0.7, 0.3], [1, 1, 0, 1])
# → [1, 1, 0, 1]
viterbi(P, E, [0.7, 0.3], [0, 0, 1, 0, 0])
# → [0, 0, 0, 0, 0]
```

Ở ví dụ thứ hai, một cái ô lẻ loi giữa mấy ngày nắng thì nhiều khả năng là ô che nắng.

```starter
import numpy as np


def viterbi(P: list, E: list, dau: list, dich: list[int]) -> list[int]:
    ...
```

```tests
import itertools
import numpy as np

P = [[0.8, 0.2], [0.4, 0.6]]
E = [[0.8, 0.2], [0.1, 0.9]]
D = [0.7, 0.3]
P3 = [[0.6, 0.3, 0.1], [0.2, 0.5, 0.3], [0.1, 0.3, 0.6]]
E3 = [[0.7, 0.2, 0.1], [0.2, 0.6, 0.2], [0.1, 0.2, 0.7]]


def thu_het(P, E, dau, dich):
    def p(s):
        x = dau[s[0]] * E[s[0]][dich[0]]
        for a, b, o in zip(s, s[1:], dich[1:]):
            x *= P[a][b] * E[b][o]
        return x
    return list(max(itertools.product(range(len(P)), repeat=len(dich)), key=p))


def log_xac_suat(s, dich):
    s = [int(v) for v in s]
    x = np.log(D[s[0]]) + np.log(E[s[0]][dich[0]])
    for a, b, o in zip(s, s[1:], dich[1:]):
        x += np.log(P[a][b]) + np.log(E[b][o])
    return float(x)


def rat_dai(f):
    dich = np.random.default_rng(1).integers(0, 2, 3000).tolist()
    s = f(P, E, D, dich)
    return len(s) == 3000 and log_xac_suat(s, dich) > log_xac_suat([o for o in dich], dich)


case(viterbi, P, E, D, [1, 1, 0, 1], expected=[1, 1, 0, 1])
case(viterbi, P, E, D, [0, 0, 1, 0, 0], expected=[0, 0, 0, 0, 0], label="một cái ô lẻ loi")
case(viterbi, P, E, D, [1], expected=[1], label="chỉ một ngày")
case(viterbi, P3, E3, [1 / 3] * 3, [0, 1, 2, 2, 1, 0], expected=[0, 1, 2, 2, 1, 0], label="ba trạng thái")
case(viterbi, P, E, D, [1, 0, 1, 0, 1, 0], expected=thu_het(P, E, D, [1, 0, 1, 0, 1, 0]), label="so với cách thử hết", hidden=True)
case(rat_dai, viterbi, expected=True, label="ba nghìn ngày, tích xác suất không được về 0", hidden=True)
```

```hint
Đổi hết sang logarit thì tích thành tổng. Giữ một vector: điểm của con đường tốt nhất kết thúc ở từng trạng thái hôm nay.
```

```hint
Mỗi ngày, lập bảng `diem[:, None] + log_P`: hàng là "từ đâu tới", cột là "đang ở đâu". Lấy `max` và `argmax` theo hàng, nhớ lại `argmax` để lần ngược.
```

````solution
```python
import numpy as np


def viterbi(P: list, E: list, dau: list, dich: list[int]) -> list[int]:
    log_P, log_E = np.log(P), np.log(E)
    diem = np.log(dau) + log_E[:, dich[0]]  # shape: (m,)
    tu_dau = []
    for o in dich[1:]:
        bang = diem[:, None] + log_P  # (m, m): từ hàng i sang cột j
        tu_dau.append(bang.argmax(axis=0))
        diem = bang.max(axis=0) + log_E[:, o]
    duong = [int(diem.argmax())]
    for ve in reversed(tu_dau):  # lần ngược từ ngày cuối
        duong.append(int(ve[duong[-1]]))
    return duong[::-1]
```

Mỗi ngày chỉ làm một bảng $m \times m$, nên 3.000 ngày vẫn xong trong nháy mắt, trong khi thử hết thì có $2^{3000}$ chuỗi.

Không đổi sang logarit thì sau khoảng một nghìn ngày, mọi tích đều bị làm tròn thành 0 và `argmax` trả lời bừa. Không có lỗi nào hiện ra cả, chỉ có đáp án sai.
````
