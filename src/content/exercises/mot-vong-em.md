---
title: Một vòng EM
level: khó
track: ml-tu-dau
lesson: phan-cum-gmm-dbscan
minutes: 25
---

Dữ liệu một chiều sinh ra từ `K` quả chuông Gauss chồng lên nhau. Viết `mot_vong_em(x, pi, mu, sigma)` chạy đúng một vòng của thuật toán EM:

1. **Bước E:** tính $r_{ik}$, xác suất điểm `i` thuộc nhóm `k`, bằng định lý Bayes với các tham số hiện tại.
2. **Bước M:** tính lại `pi`, `mu`, `sigma` từ $r_{ik}$. `sigma` là độ lệch chuẩn, tính quanh `mu` **mới**.

Trả về bộ `(pi, mu, sigma, log_likelihood)`, trong đó log-likelihood tính bằng tham số **cũ**, tức trước bước M. `x` có shape `(n,)`, các mảng tham số có shape `(K,)`.

Ví dụ với `x = [0, 0, 10, 10]`, hai nhóm đứng ở 1 và 9 với `sigma = 1`: mỗi điểm gần như chắc chắn thuộc nhóm gần nó, nên `mu` mới → `[0, 10]`.

```starter
import numpy as np


def mot_vong_em(x: np.ndarray, pi: np.ndarray, mu: np.ndarray,
                sigma: np.ndarray) -> tuple:
    ...
```

```tests
import numpy as np
def ba_tham_so(x, pi, mu, sigma):
    a, b, c, _ = mot_vong_em(x, pi, mu, sigma)
    return np.stack([a, b, c])
x = np.array([0.0, 2.0, 9.0, 11.0])
case(ba_tham_so, x, np.array([0.5, 0.5]), np.array([1.0, 10.0]), np.array([1.0, 1.0]), expected=np.array([[0.5, 0.5], [1.0, 10.0], [1.0, 1.0]]), label="đã ở đúng chỗ thì đứng yên")
case(ba_tham_so, np.array([0.0, 2.0]), np.array([0.5, 0.5]), np.array([1.0, 1.0]), np.array([1.0, 1.0]), expected=np.array([[0.5, 0.5], [1.0, 1.0], [1.0, 1.0]]), label="hai nhóm trùng nhau, mỗi điểm chia đôi")
case(lambda *a: mot_vong_em(*a)[3], np.array([0.0]), np.array([1.0]), np.array([0.0]), np.array([1.0]), expected=-0.9189385332046727, label="log-likelihood của một điểm")
def tang_dan(seed):
    r = np.random.default_rng(seed)
    d = np.concatenate([r.normal(0, 1, 40), r.normal(4, 2, 60)])
    t, ls = (np.array([0.5, 0.5]), np.array([-1.0, 1.0]), np.array([1.0, 1.0])), []
    for _ in range(30):
        a, b, c, l = mot_vong_em(d, *t)
        t = (a, b, c)
        ls.append(l)
    return bool(np.all(np.diff(ls) > -1e-9))
case(tang_dan, 0, expected=True, label="log-likelihood không bao giờ giảm", hidden=True)
```

```hint
Mật độ chuẩn: $\frac{1}{\sigma\sqrt{2\pi}} e^{-(x - \mu)^2 / (2\sigma^2)}$. Dùng `x[:, None]` để được bảng `(n, K)`.
```

```hint
`tong = (pi * mat_do).sum(axis=1)` vừa là mẫu số của Bayes, vừa là mật độ của từng điểm. Log-likelihood là tổng log của nó.
```

````solution
```python
import numpy as np


def mot_vong_em(x: np.ndarray, pi: np.ndarray, mu: np.ndarray,
                sigma: np.ndarray) -> tuple:
    z = (x[:, None] - mu) / sigma                          # (n, K)
    mat_do = np.exp(-0.5 * z**2) / (sigma * np.sqrt(2 * np.pi))
    chung = pi * mat_do
    tong = chung.sum(axis=1)                               # (n,)
    r = chung / tong[:, None]
    nk = r.sum(axis=0)                                     # (K,)
    mu_moi = (r * x[:, None]).sum(axis=0) / nk
    phuong_sai = (r * (x[:, None] - mu_moi) ** 2).sum(axis=0) / nk
    return nk / len(x), mu_moi, np.sqrt(phuong_sai), np.log(tong).sum()
```

Khi dữ liệu nhiều chiều hoặc điểm nằm rất xa, `mat_do` có thể tràn xuống 0. Lúc đó phải tính trên thang log và dùng `logsumexp`, như code trong bài học.
````
