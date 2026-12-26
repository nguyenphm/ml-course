---
title: Nén tín hiệu bằng vài sóng sin
level: vừa
track: toan-ung-dung
lesson: truc-giao-va-hinh-chieu
minutes: 20
---

Nhiệt độ theo giờ, số khách theo ngày, một giây âm thanh: tất cả đều là dãy số, và phần lớn nội dung thường nằm ở vài nhịp lên xuống. Thay vì lưu cả dãy, ta lưu vài nhịp mạnh nhất.

Viết `nen_fourier(x, m)`:

1. Đổi dãy `x` sang tần số bằng `np.fft.rfft`.
2. Giữ `m` hệ số có độ lớn lớn nhất, cho các hệ số còn lại về 0.
3. Đổi ngược bằng `np.fft.irfft` rồi trả về dãy dựng lại, dài đúng bằng `x`.

```example
t = np.arange(8) * 2 * np.pi / 8
nen_fourier(3 * np.sin(t) + np.cos(2 * t), 1).round(3)
# → np.array([0.0, 2.121, 3.0, 2.121, 0.0, -2.121, -3.0, -2.121])
```

Ở ví dụ này, giữ một hệ số thì chỉ còn lại nhịp mạnh nhất là $3\sin t$.

```starter
import numpy as np


def nen_fourier(x: np.ndarray, m: int) -> np.ndarray:
    ...
```

```tests
import numpy as np
_t = np.arange(64) * 2 * np.pi / 64
_x = 3 * np.sin(2 * _t) + np.cos(5 * _t)
case(nen_fourier, _x, 2, expected=_x, label="hai nhịp, giữ cả hai")
case(nen_fourier, _x, 1, expected=3 * np.sin(2 * _t), label="hai nhịp, giữ một")
case(nen_fourier, 10 + np.sin(3 * _t), 1, expected=np.full(64, 10.0), label="phần trung bình cũng là một hệ số")
_le = np.sin(4 * np.arange(101) * 2 * np.pi / 101)
case(nen_fourier, _le, 1, expected=_le, label="dãy có số phần tử lẻ")
_sach = 5 * np.sin(np.arange(400) * 2 * np.pi / 50) + 3 * np.cos(np.arange(400) * 2 * np.pi / 20)
_nhieu = _sach + np.random.default_rng(0).normal(0, 1.5, 400)
case(nen_fourier, _nhieu, 2, check=lambda r: r.shape == (400,) and float(np.abs(r - _sach).max()) < 0.5, label="bỏ hệ số nhỏ là bỏ luôn tiếng ồn", hidden=True)
case(nen_fourier, _x, 0, expected=np.zeros(64), label="không giữ gì", hidden=True)
```

```hint
Hệ số Fourier là số phức. Độ lớn của nó là `np.abs(c)`. Lấy vị trí của `m` số lớn nhất bằng `np.argsort`.
```

```hint
`irfft` không biết dãy gốc dài chẵn hay lẻ, nên mặc định trả về số chẵn. Hãy truyền `n=len(x)`.
```

````solution
```python
import numpy as np


def nen_fourier(x: np.ndarray, m: int) -> np.ndarray:
    c = np.fft.rfft(x)                             # (n // 2 + 1,), số phức
    giu = np.argsort(-np.abs(c))[:m]               # vị trí m hệ số lớn nhất
    gon = np.zeros_like(c)
    gon[giu] = c[giu]
    return np.fft.irfft(gon, n=len(x))
```

Viết `np.argsort(np.abs(c))[-m:]` thì sai khi `m = 0`, vì lát cắt `[-0:]` lấy **tất cả**.

Tiếng ồn trải đều ra mọi tần số nên mỗi hệ số chỉ nhận một ít, còn tín hiệu thật dồn vào vài hệ số. Vì vậy giữ vài hệ số lớn vừa nén được dữ liệu vừa lọc được nhiễu.
````
