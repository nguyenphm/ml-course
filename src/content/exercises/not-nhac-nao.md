---
title: Tìm nốt nhạc trong sóng âm
level: vừa
track: toan-ung-dung
lesson: am-thanh-va-giong-noi
minutes: 25
---

Ai đó gảy một hợp âm, tức là nhiều nốt cùng vang lên. Micro ghi lại thành mảng `x`, đo `fs` lần mỗi giây. Hãy tìm xem trong đó có những nốt nào.

Viết `tim_not(x, fs, k)`:

1. Tính độ to của từng vạch bằng biến đổi Fourier. Với `n` lần đo, vạch thứ `j` ứng với tần số `j * fs / n`.
2. Một vạch là **đỉnh** nếu nó cao hơn cả hai vạch cạnh nó. Vạch đầu và vạch cuối không có đủ hai hàng xóm nên không tính.
3. Trả về tần số của `k` đỉnh cao nhất, xếp từ thấp lên cao, làm tròn 1 chữ số.

```example
t = np.arange(8000) / 8000
x = np.sin(2 * np.pi * 262 * t) + 0.5 * np.sin(2 * np.pi * 392 * t)
tim_not(x, 8000, 2)
# → [262.0, 392.0]
```

```starter
import numpy as np


def tim_not(x: np.ndarray, fs: int, k: int) -> list[float]:
    ...
```

```tests
import numpy as np
def _song(not_nhac, fs, giay):
    t = np.arange(int(fs * giay)) / fs
    return sum(a * np.sin(2 * np.pi * f * t + p) for f, a, p in not_nhac)
case(tim_not, _song([(262, 1, 0), (392, 0.5, 0)], 8000, 1), 8000, 2, expected=[262.0, 392.0])
case(tim_not, _song([(392, 1, 0.3), (262, 0.7, 1.9), (330, 0.9, 0.8)], 8000, 1), 8000, 3, expected=[262.0, 330.0, 392.0], label="hợp âm Đô trưởng, mỗi nốt bắt đầu một kiểu")
case(tim_not, _song([(440, 1, 1.57)], 16000, 0.25), 16000, 1, expected=[440.0], label="đoạn ngắn, tốc độ khác")
case(tim_not, 5 + _song([(100, 1, 0)], 2000, 0.5), 2000, 1, expected=[100.0], label="micro bị lệch, sóng không nằm quanh số 0")
rng = np.random.default_rng(0)
case(tim_not, _song([(437.5, 1, 0), (550, 0.8, 1), (1210, 0.6, 2)], 8000, 0.4) + rng.normal(0, 0.8, 3200), 8000, 3, expected=[437.5, 550.0, 1210.0], label="có tiếng ồn", hidden=True)
```

```hint
`np.abs(np.fft.rfft(x))` cho độ to của các vạch từ 0 tới `n // 2`. Phần còn lại của phổ chỉ lặp lại nên không cần.
```

```hint
So vạch với hàng xóm bằng cách trượt mảng: `d[1:-1] > d[:-2]` và `d[1:-1] > d[2:]`. Nhớ cộng 1 khi đổi lại thành số thứ tự của vạch.
```

````solution
```python
import numpy as np


def tim_not(x: np.ndarray, fs: int, k: int) -> list[float]:
    d = np.abs(np.fft.rfft(x))
    dinh = np.flatnonzero((d[1:-1] > d[:-2]) & (d[1:-1] > d[2:])) + 1
    lon = dinh[np.argsort(-d[dinh])[:k]]
    return [round(float(j * fs / len(x)), 1) for j in np.sort(lon)]
```

Luật "phải là đỉnh" cứu bạn hai lần. Khi micro bị lệch, vạch số 0 cao vọt nhưng nó không phải nốt nhạc. Khi một nốt không rung trọn số vòng trong đoạn ghi, nó loang ra các vạch bên cạnh, và nếu chỉ lấy `k` vạch cao nhất thì bạn sẽ báo cùng một nốt hai lần.
````
