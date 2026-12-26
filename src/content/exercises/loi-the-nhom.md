---
title: Lợi thế trong nhóm của GRPO
level: vừa
track: deep-learning
lesson: can-chinh-va-suy-luan
minutes: 20
---

GRPO cho mô hình viết nhiều câu trả lời cho mỗi đề, rồi so điểm mỗi câu với các câu **cùng đề**. Viết `loi_the(diem, de, eps=1e-6)`:

- `diem`: mảng `(N,)`, điểm của từng câu trả lời. `de`: mảng `(N,)`, mã đề mà câu đó trả lời. Các câu cùng đề có thể nằm rải rác.
- Trả về mảng `(N,)`: $A_i = (r_i - \bar{r}) / (s_r + \epsilon)$, với trung bình $\bar{r}$ và độ lệch chuẩn $s_r$ (chia cho số câu, không trừ 1) tính trong các câu cùng đề.

```example
loi_the(np.array([1.0, 5.0, 0.0, 1.0]), np.array([0, 1, 0, 1]), 0.5).tolist()
# → [0.5, 0.8, -0.5, -0.8]
```

```starter
import numpy as np


def loi_the(diem: np.ndarray, de: np.ndarray, eps: float = 1e-6
            ) -> np.ndarray:
    ...
```

```tests
import numpy as np

case(loi_the, np.array([1.0, 5.0, 0.0, 1.0]), np.array([0, 1, 0, 1]), 0.5, expected=np.array([0.5, 0.8, -0.5, -0.8]), tol=1e-9)
case(loi_the, np.array([1.0, 0, 0, 1.0]), np.array([0, 0, 0, 0]), expected=np.array([1.0, -1, -1, 1.0]), tol=1e-4, label="hai đúng hai sai")
case(loi_the, np.array([1.0, 0, 0, 0]), np.array([7, 7, 7, 7]), expected=np.array([1.732051, -0.57735, -0.57735, -0.57735]), tol=1e-4, label="một câu đúng giữa ba câu sai")
case(loi_the, np.array([1.0, 1, 1, 0, 0]), np.array([2, 2, 2, 5, 5]), expected=np.zeros(5), tol=1e-9, label="cả nhóm như nhau thì không học được gì")
case(loi_the, np.array([0.5]), np.array([3]), expected=np.zeros(1), tol=1e-9, label="nhóm chỉ có một câu")
_r = np.random.default_rng(0)
_diem, _de = _r.normal(size=600), _r.integers(0, 40, 600)
case(lambda: np.bincount(_de, loi_the(_diem, _de)), expected=np.zeros(40), tol=1e-8, label="tổng lợi thế mỗi nhóm bằng 0", hidden=True)
```

```hint
`np.unique(de, return_inverse=True)` đổi mã đề thành 0, 1, 2... Khi đó `np.bincount(nhom, diem)` cộng điểm theo nhóm. Viết bằng vòng `for` qua từng đề cũng được.
```

````solution
```python
import numpy as np


def loi_the(diem: np.ndarray, de: np.ndarray, eps: float = 1e-6
            ) -> np.ndarray:
    _, nhom = np.unique(de, return_inverse=True)
    n = np.bincount(nhom)
    tb = np.bincount(nhom, diem) / n
    lech = diem - tb[nhom]
    s = np.sqrt(np.bincount(nhom, lech**2) / n)
    return lech / (s[nhom] + eps)
```

Trừ trung bình của nhóm có hai tác dụng: đề khó và đề dễ được đối xử công bằng, và gradient bớt dao động. Bạn sẽ thấy lại phép trừ này với tên baseline trong học tăng cường.
````
