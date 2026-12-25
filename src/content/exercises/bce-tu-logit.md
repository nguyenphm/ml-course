---
title: Loss phân loại hai lớp, bản an toàn
level: vừa
track: ml-tu-dau
lesson: hoi-quy-logistic-va-cross-entropy
minutes: 15
---

Viết `bce(z, y)` tính binary cross-entropy trung bình từ **logit** `z` và nhãn 0/1 `y`. Hàm không được ra `inf` hay `nan` kể cả khi `z = 1000`, và không được in cảnh báo tràn số.

```starter
import numpy as np


def bce(z: np.ndarray, y: np.ndarray) -> float:
    ...
```

```tests
import numpy as np, warnings
def _nghiem(z, y):
    with warnings.catch_warnings():
        warnings.simplefilter("error"); return bce(z, y)
case(bce, np.array([0.0, 0.0]), np.array([1.0, 0.0]), expected=0.693147, tol=1e-5)
case(bce, np.array([2.0, -1.0]), np.array([1.0, 0.0]), expected=0.220095, tol=1e-5)
case(_nghiem, np.array([1000.0, -1000.0]), np.array([1.0, 0.0]), expected=0.0, label="tự tin và đúng, z = ±1000")
case(_nghiem, np.array([1000.0]), np.array([0.0]), expected=1000.0, label="tự tin mà sai, z = 1000")
case(_nghiem, np.array([-800.0, 3.0]), np.array([1.0, 1.0]), expected=400.024294, tol=1e-5, hidden=True)
```

```hint
Biến đổi trên giấy: $-y\log\sigma(z) - (1 - y)\log(1 - \sigma(z)) = \log(1 + e^{z}) - yz$.
```

```hint
$\log(1 + e^z) = \max(z, 0) + \log(1 + e^{-\lvert z \rvert})$. `np.log1p(x)` tính $\log(1 + x)$ chính xác khi x rất nhỏ.
```

````solution
```python
import numpy as np


def bce(z: np.ndarray, y: np.ndarray) -> float:
    softplus = np.maximum(z, 0) + np.log1p(np.exp(-np.abs(z)))
    return float((softplus - y * z).mean())
```

Đây là công thức bên trong `BCEWithLogitsLoss` của PyTorch. Tính sigmoid rồi mới lấy log thì `sigmoid(1000)` bị làm tròn thành đúng 1, và `log(1 - 1)` ra âm vô cực.
````
