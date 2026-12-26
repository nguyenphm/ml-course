---
title: Đường mật độ (KDE) bằng NumPy
level: vừa
track: numpy
lesson: truc-quan-hoa-du-lieu
minutes: 15
---

Histogram đổi hình khi bạn đổi số cột. Đường mật độ đặt lên mỗi điểm dữ liệu một hình chuông rộng `h`, rồi lấy trung bình các chuông:

$$
\hat{p}(x) = \frac{1}{n} \sum_{i=1}^{n} \frac{1}{h \sqrt{2\pi}} \exp\left( -\frac{(x - x_i)^2}{2h^2} \right)
$$

Viết `mat_do(luoi, du_lieu, h)` trả về mảng NumPy cùng độ dài với `luoi`, là mật độ tại từng điểm trên lưới. Không dùng vòng lặp.

```example
mat_do([0, 1], [0], 1.0).round(4)
# → np.array([0.3989, 0.242])
```

```starter
import numpy as np


def mat_do(luoi: list[float], du_lieu: list[float], h: float) -> np.ndarray:
    ...
```

```tests
case(mat_do, [0, 1], [0], 1.0, expected=np.array([0.39894228, 0.24197072]), tol=1e-6, label="một điểm thì ra đúng hình chuông chuẩn")
case(mat_do, [0, 5], [1, 2, 4, 8], 2.0, expected=np.array([0.08099, 0.08310]), tol=2e-4, label="bốn điểm, chuông rộng")
case(lambda: float(mat_do(np.linspace(-20, 30, 5001), [1, 2, 4, 8], 0.7).sum() * 0.01), expected=1.0, tol=1e-6, label="diện tích dưới đường bằng 1")
case(lambda: mat_do(np.linspace(0, 1, 7), np.linspace(0, 1, 50), 0.1).shape, expected=(7,), label="lưới 7 điểm thì ra 7 con số", hidden=True)
```

```hint
Biến lưới thành cột `(m, 1)` và dữ liệu thành hàng `(1, n)`, phép trừ sẽ cho bảng `(m, n)`.
```

````solution
```python
import numpy as np


def mat_do(luoi: list[float], du_lieu: list[float], h: float) -> np.ndarray:
    x = np.asarray(luoi, dtype=float)[:, None]        # (m, 1)
    d = np.asarray(du_lieu, dtype=float)[None, :]     # (1, n)
    chuong = np.exp(-((x - d) / h) ** 2 / 2)          # (m, n)
    return chuong.mean(axis=1) / (h * np.sqrt(2 * np.pi))
```

Lưới 1.000 điểm với một triệu dòng dữ liệu thì bảng $(m, n)$ có một tỉ ô, không vừa RAM. Khi đó hãy đếm vào các ô nhỏ trước rồi mới làm nhòe, hoặc chỉ vẽ trên một mẫu vài chục nghìn dòng.
````
