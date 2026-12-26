---
title: Perplexity của một điểm
level: vừa
track: ml-tu-dau
lesson: tsne-va-umap
minutes: 15
---

t-SNE đo "số bạn thân hiệu dụng" của một điểm bằng perplexity. Viết `perplexity(d2, sigma)`:

- `d2`: mảng khoảng cách **bình phương** từ điểm đang xét tới các điểm khác (không có chính nó).
- Tính $p_j = e^{-d_j^2 / (2\sigma^2)} / \sum_k e^{-d_k^2 / (2\sigma^2)}$, rồi trả về $2^{H}$ với $H = -\sum_j p_j \log_2 p_j$.

Hàm phải chạy đúng cả khi mọi khoảng cách đều rất lớn, lúc đó $e^{-d^2/(2\sigma^2)}$ tròn thành 0.

```example
perplexity(np.array([1.0, 1.0, 1.0, 1.0]), 1.0)
# → 4.0
```

```starter
import numpy as np


def perplexity(d2: np.ndarray, sigma: float) -> float:
    ...
```

```tests
import numpy as np
case(perplexity, np.array([1.0, 1.0, 1.0, 1.0]), 1.0, expected=4.0, label="bốn bạn thân như nhau")
case(perplexity, np.array([0.0, 1e6]), 1.0, expected=1.0, label="một bạn thân, một người rất xa")
case(perplexity, np.array([5000.0, 5000.0, 5000.0]), 1.0, expected=3.0, label="ai cũng xa như nhau, không được chia cho 0")
case(perplexity, np.array([1.0, 4.0, 9.0]), 2.0, expected=2.7864474397, label="ba khoảng cách khác nhau", hidden=True)
```

```hint
Trừ khoảng cách nhỏ nhất trước khi lấy mũ: tử và mẫu cùng nhân một số nên $p_j$ không đổi, mà không còn tràn về 0.
```

```hint
$0 \log 0$ được coi là 0. Chỉ cộng những $p_j$ lớn hơn 0.
```

````solution
```python
import numpy as np


def perplexity(d2: np.ndarray, sigma: float) -> float:
    p = np.exp(-(d2 - d2.min()) / (2 * sigma**2))
    p /= p.sum()
    p = p[p > 0]
    return float(2 ** -np.sum(p * np.log2(p)))
```

Đây chính là mẹo ổn định của [softmax](/practice/softmax-on-dinh). Trong t-SNE, người ta chia đôi trên `sigma` cho tới khi hàm này trả về đúng perplexity mong muốn.
````
