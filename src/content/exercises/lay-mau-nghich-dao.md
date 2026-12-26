---
title: Biến số ngẫu nhiên đều thành phân phối bạn cần
level: vừa
track: toan-ung-dung
lesson: phan-phoi-xac-suat
minutes: 20
---

Máy tính chỉ giỏi sinh số ngẫu nhiên đều trong khoảng từ 0 tới 1. Muốn có số tuân theo phân phối khác thì phải biến đổi. Cách tổng quát nhất: coi số đều `u` là một *mức phần trăm*, rồi hỏi "giá trị nào nằm đúng ở mức đó?".

Viết `lay_mau(gia_tri, xac_suat, u)`: `gia_tri` là mảng các giá trị có thể, `xac_suat` là xác suất từng giá trị (cộng lại bằng 1), `u` là mảng số đều trong nửa khoảng [0, 1). Trả về mảng cùng cỡ với `u`: với mỗi `u`, lấy giá trị **đầu tiên** mà xác suất cộng dồn **lớn hơn** `u`.

```example
lay_mau([10, 20, 30], [0.2, 0.5, 0.3], [0.1, 0.2, 0.69, 0.95])
# → np.array([10, 20, 20, 30])
```

```starter
import numpy as np


def lay_mau(gia_tri, xac_suat, u) -> np.ndarray:
    ...
```

```tests
import numpy as np

case(lay_mau, [10, 20, 30], [0.2, 0.5, 0.3], [0.1, 0.2, 0.69, 0.95], expected=[10, 20, 20, 30])
case(lay_mau, [1, 2, 3], [0.5, 0.0, 0.5], [0.0, 0.5, 0.999], expected=[1, 3, 3], label="giá trị có xác suất 0 không bao giờ ra")
case(lay_mau, [7], [1.0], [0.0, 0.4], expected=[7, 7], label="chỉ có một giá trị")
case(lay_mau, list(range(10)), [0.1] * 10, [1 - 1e-16], expected=[9], label="u sát 1, tổng cộng dồn bị làm tròn")
rng = np.random.default_rng(0)
case(lay_mau, np.arange(6), [0.05, 0.1, 0.15, 0.2, 0.2, 0.3], rng.random(200_000), check=lambda r: np.abs(np.bincount(r, minlength=6) / 200_000 - [0.05, 0.1, 0.15, 0.2, 0.2, 0.3]).max() < 0.005, label="200.000 lượt ra đúng tỉ lệ", hidden=True)
```

```hint
Xác suất cộng dồn là `np.cumsum(xac_suat)`. Với ví dụ trên là `[0.2, 0.7, 1.0]`. Số `u = 0.2` không nhỏ hơn 0,2 nên phải sang ô kế tiếp.
```

```hint
`np.searchsorted(cong_don, u, side="right")` tìm ô đầu tiên có giá trị lớn hơn `u`, cho cả mảng một lúc. Cuối cùng nhớ chặn chỉ số, vì cộng `0.1` mười lần không ra đúng 1.
```

````solution
```python
import numpy as np


def lay_mau(gia_tri, xac_suat, u) -> np.ndarray:
    cong_don = np.cumsum(xac_suat)
    o = np.searchsorted(cong_don, u, side="right")
    return np.asarray(gia_tri)[np.minimum(o, len(cong_don) - 1)]
```

Đây chính là cách LLM chọn token kế tiếp: một dãy vài chục nghìn xác suất, một số ngẫu nhiên, rồi tìm xem nó rơi vào ô nào.

Với phân phối liên tục cũng làm y vậy, chỉ thay việc tra bảng bằng hàm ngược. Thời gian chờ trung bình $m$ phút theo phân phối mũ chẳng hạn: $F(x) = 1 - e^{-x/m}$, giải ngược ra $x = -m \log(1 - u)$.

Trường hợp `u` sát 1 trông vô lý nhưng có thật: `np.cumsum([0.1] * 10)[-1]` là `0.9999999999999999` chứ không phải 1. Với số 64-bit, khe hở nhỏ tới mức gần như không ai rơi vào. Số 32-bit trên GPU có khe hở rộng hơn thế hàng trăm triệu lần, nên một dịch vụ sinh vài chục triệu token mỗi ngày thì sớm muộn cũng gặp.
````
