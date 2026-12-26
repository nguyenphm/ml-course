---
title: Bản sao đi chậm của mô hình
level: dễ
track: deep-learning
lesson: huan-luyen-mang-sau
minutes: 15
---

Trong lúc huấn luyện, trọng số nhảy qua nhảy lại quanh chỗ tốt. **EMA** giữ thêm một bản sao đi chậm: sau mỗi bước,

$$
\bar{\mathbf{w}} \leftarrow \beta\, \bar{\mathbf{w}} + (1 - \beta)\, \mathbf{w}
$$

rồi dùng bản sao đó để chấm điểm.

Viết class `BanSao` với:

- `BanSao(w, beta)`: khởi đầu bằng bản **chép riêng** của `w`, một dict tên tới mảng NumPy.
- `cap_nhat(w)`: trộn trọng số mới vào.
- `lay()`: trả về dict các mảng hiện tại.

```example
b = BanSao({"w": np.array([0.0])}, 0.9)
b.cap_nhat({"w": np.array([1.0])})
b.lay()
# → {"w": np.array([0.1])}
```

```starter
import numpy as np


class BanSao:
    def __init__(self, w: dict[str, np.ndarray], beta: float) -> None:
        ...

    def cap_nhat(self, w: dict[str, np.ndarray]) -> None:
        ...

    def lay(self) -> dict[str, np.ndarray]:
        ...
```

```tests
import numpy as np


def chay(dau, cac_buoc, beta):
    b = BanSao({"w": np.array(dau, float)}, beta)
    for w in cac_buoc:
        b.cap_nhat({"w": np.array(w, float)})
    return b.lay()["w"]


def sua_tai_cho():
    w = {"w": np.zeros(2)}
    b = BanSao(w, 0.5)
    w["w"] += 4.0                 # bộ tối ưu sửa thẳng vào mảng gốc
    truoc = b.lay()["w"].copy()
    b.cap_nhat(w)
    return truoc, b.lay()["w"]


case(chay, [0.0], [[1.0]], 0.9, expected=np.array([0.1]), tol=1e-9)
case(chay, [2.0, 4.0], [], 0.99, expected=np.array([2.0, 4.0]), tol=1e-9, label="chưa cập nhật lần nào")
case(chay, [0.0], [[1.0]] * 3, 0.5, expected=np.array([0.875]), tol=1e-9)
case(sua_tai_cho, expected=(np.zeros(2), np.full(2, 2.0)), tol=1e-9, label="mảng gốc bị sửa tại chỗ thì bản sao không đổi theo")
case(chay, [0.0], [[(-1.0) ** i] for i in range(10_000)], 0.999, check=lambda r: abs(r[0]) < 0.01, label="trọng số nhảy qua lại quanh 0", hidden=True)
```

```hint
Lỗi dễ mắc nhất là `self.w = w`: hai tên cùng trỏ vào một mảng, mà bộ tối ưu lại sửa thẳng vào mảng đó. Phải chép bằng `.copy()`.
```

````solution
```python
import numpy as np


class BanSao:
    def __init__(self, w: dict[str, np.ndarray], beta: float) -> None:
        self.beta = beta
        self.w = {ten: mang.copy() for ten, mang in w.items()}

    def cap_nhat(self, w: dict[str, np.ndarray]) -> None:
        for ten, mang in w.items():
            self.w[ten] = self.beta * self.w[ten] + (1 - self.beta) * mang

    def lay(self) -> dict[str, np.ndarray]:
        return self.w
```

Nhớ xa tới đâu? Khoảng $1 / (1 - \beta)$ bước: $\beta = 0{,}999$ là trung bình của chừng một nghìn bước gần nhất. Mới huấn luyện vài trăm bước mà đã dùng 0,999 thì bản sao còn dính nặng vào trọng số ngẫu nhiên ban đầu, nên nhiều thư viện cho $\beta$ tăng dần.

Mô hình [diffusion](/lesson/diffusion) gần như luôn vẽ ảnh bằng bản sao này. Nhớ rằng BatchNorm có số liệu riêng, phải chép theo cả những số đó.
````
