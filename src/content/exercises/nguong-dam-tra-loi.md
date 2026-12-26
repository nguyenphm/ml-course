---
title: Ngưỡng để dám trả lời
level: vừa
track: ml-tu-dau
lesson: du-an-anh
minutes: 25
---

Máy gợi ý giống chó mèo được phép nói "tôi không chắc". Trạm cứu hộ yêu cầu: những lần máy **đã dám trả lời** thì phải đúng ít nhất `yeu_cau` (ví dụ 98%). Bạn muốn máy trả lời càng nhiều càng tốt mà vẫn giữ lời hứa đó.

Viết `nguong_dam(chac, dung, yeu_cau)`:

- `chac[i]` là độ chắc của câu trả lời thứ `i`, `dung[i]` cho biết nó đúng hay sai.
- Máy trả lời khi `chac >= ngưỡng`. Ngưỡng chỉ chọn trong các giá trị có trong `chac`.
- Trả về `(ngưỡng, tỉ lệ trả lời)` với ngưỡng **thấp nhất** đạt yêu cầu. Tỉ lệ trả lời là phần câu mà máy dám lên tiếng, tiếng Anh gọi là coverage.
- Không ngưỡng nào đạt thì trả về `(float("inf"), 0.0)`.

```example
nguong_dam([0.9, 0.8, 0.6, 0.3], [True, True, False, True], 0.75)
# → (0.3, 1.0)
nguong_dam([0.9, 0.8, 0.6, 0.3], [True, True, False, True], 0.9)
# → (0.8, 0.5)
```

Để ý ví dụ đầu: ngưỡng 0,6 chỉ đúng 67%, *không* đạt, nhưng xuống thấp hơn nữa lại đạt. Vì vậy đừng dừng ở lần trượt đầu tiên. Danh sách có thể dài tới một triệu câu, nên đừng đếm lại từ đầu cho mỗi ngưỡng.

```starter
import numpy as np


def nguong_dam(chac: list[float], dung: list[bool],
               yeu_cau: float) -> tuple[float, float]:
    ...
```

```tests
import numpy as np
rng = np.random.default_rng(1)
c = np.round(rng.random(20000), 3)
d = rng.random(20000) < 0.5 + 0.5 * c
lon = rng.permutation(400000) / 400000
case(nguong_dam, [0.9, 0.8, 0.6, 0.3], [True, True, False, True], 0.75, expected=(0.3, 1.0), tol=1e-9)
case(nguong_dam, [0.9, 0.8, 0.6, 0.3], [True, True, False, True], 0.9, expected=(0.8, 0.5), tol=1e-9)
case(nguong_dam, [0.9, 0.2], [False, False], 0.5, expected=(float("inf"), 0.0), label="không ngưỡng nào đạt")
case(nguong_dam, [0.7, 0.7, 0.7, 0.2], [True, True, False, False], 0.9, expected=(float("inf"), 0.0), label="ba câu cùng độ chắc phải đi cùng nhau")
case(nguong_dam, c, d, 0.9, expected=(0.588, 0.4104), tol=1e-9, label="20.000 câu", hidden=True)
case(nguong_dam, lon, lon > 0.1, 0.95, expected=(0.052635, 0.947365), tol=1e-9, label="400.000 câu, phải nhanh", hidden=True)
```

```hint
Xếp các câu theo độ chắc giảm dần. Nếu trả lời `m` câu chắc nhất thì tỉ lệ đúng là `cumsum(dung)[m - 1] / m`. Một lần `cumsum` cho ra mọi `m`.
```

```hint
Những câu có cùng độ chắc thì phải trả lời cùng nhau. Chỉ xét những `m` mà câu ngay sau nó có độ chắc *khác*, và `m` cuối cùng.
```

````solution
```python
import numpy as np


def nguong_dam(chac: list[float], dung: list[bool],
               yeu_cau: float) -> tuple[float, float]:
    chac, dung = np.asarray(chac, float), np.asarray(dung, float)
    thu_tu = np.argsort(-chac)
    c = chac[thu_tu]
    m = np.arange(1, len(c) + 1)
    ti_le = np.cumsum(dung[thu_tu]) / m
    cuoi_nhom = np.append(c[1:] != c[:-1], True)
    dat = np.flatnonzero(cuoi_nhom & (ti_le >= yeu_cau))
    if len(dat) == 0:
        return float("inf"), 0.0
    return float(c[dat[-1]]), float(m[dat[-1]] / len(c))
```

Tốn công nhất là bước xếp hạng, $O(n \log n)$. Đếm lại từ đầu cho từng ngưỡng là $O(n^2)$, với 400.000 câu thì chờ cả tiếng.

Ngưỡng này được chọn trên chính những câu đã chấm, nên con số "đúng 98%" hơi đẹp hơn thực tế. Hãy chọn ngưỡng trên một nửa dữ liệu rồi báo cáo tỉ lệ đo trên nửa kia.
````
