---
title: Học chung mà không gửi dữ liệu
level: dễ
track: deep-learning
lesson: ai-co-trach-nhiem
minutes: 10
---

Mười bệnh viện cùng huấn luyện một mô hình, nhưng hồ sơ bệnh nhân không được rời khỏi bệnh viện. Mỗi nơi học trên dữ liệu của mình rồi gửi trọng số về.

Viết `gop(trong_so, so_mau)` trả về trọng số chung, là trung bình có trọng số theo số mẫu:

$$
\boldsymbol{\theta} = \sum_{k=1}^{K} \frac{n_k}{n}\,\boldsymbol{\theta}_k
$$

`trong_so` là một danh sách, mỗi phần tử là một `dict` từ tên lớp tới mảng NumPy, và mọi nơi có cùng các tên lớp. Trả về một `dict` cùng dạng. Nơi nào có 0 mẫu thì không góp gì. Tổng số mẫu bằng 0 thì ném `ValueError`.

```example
gop([{"w": np.array([1.0, 3.0])}, {"w": np.array([5.0, 7.0])}], [300, 100])["w"]
# → np.array([2.0, 4.0])
```

```starter
import numpy as np


def gop(trong_so: list[dict], so_mau: list[int]) -> dict:
    ...
```

```tests
import numpy as np
case(lambda: gop([{"w": np.array([1.0, 3.0])}, {"w": np.array([5.0, 7.0])}], [300, 100])["w"], expected=np.array([2.0, 4.0]), tol=1e-9)
case(lambda: gop([{"W": np.ones((2, 2)), "b": np.array([0.0])}, {"W": 3 * np.ones((2, 2)), "b": np.array([4.0])}], [1, 1]), check=lambda d: set(d) == {"W", "b"} and np.allclose(d["W"], 2) and np.allclose(d["b"], 2), label="hai lớp, chia đều")
case(lambda: gop([{"w": np.array([1.0])}, {"w": np.array([1e9])}], [50, 0])["w"], expected=np.array([1.0]), tol=1e-9, label="nơi không có mẫu nào thì không góp gì")
case(gop, [{"w": np.array([1.0])}], [0], raises=ValueError, label="không có mẫu nào cả")
case(lambda: (lambda a: (gop(a, [1, 3]), a[0]["w"].tolist())[1])([{"w": np.array([1.0, 2.0])}, {"w": np.array([5.0, 6.0])}]), expected=[1.0, 2.0], label="không sửa trọng số người ta gửi", hidden=True)
```

```hint
Với mỗi tên lớp, cộng dồn `n_k / n * trong_so[k][ten]` qua mọi nơi.
```

````solution
```python
import numpy as np


def gop(trong_so: list[dict], so_mau: list[int]) -> dict:
    n = sum(so_mau)
    if n == 0:
        raise ValueError("Không nơi nào có mẫu")
    return {ten: sum(m / n * t[ten] for m, t in zip(so_mau, trong_so))
            for ten in trong_so[0]}
```

Thuật toán này tên là FedAvg. Trung bình theo số mẫu là hợp lý khi dữ liệu các nơi giống nhau. Nếu một nơi chỉ toàn ca nặng, một nơi chỉ toàn ca nhẹ, thì trung bình có thể dở với cả hai, và đó là bài toán khó nhất của học liên kết.
````
