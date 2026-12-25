---
title: Dropout đúng cách
level: dễ
track: deep-learning
lesson: huan-luyen-mang-sau
minutes: 10
---

Viết `dropout(X, p, huan_luyen, rng)`. Khi `huan_luyen=True`: mỗi phần tử bị tắt với xác suất `p`, phần còn lại nhân `1 / (1 - p)`. Khi `huan_luyen=False`: trả về nguyên `X`. Tạo mặt nạ bằng `rng.random(X.shape) >= p`.

```starter
import numpy as np


def dropout(X: np.ndarray, p: float, huan_luyen: bool, rng) -> np.ndarray:
    ...
```

```tests
import numpy as np
_X = np.ones((200, 100))
case(dropout, np.array([[1.0, 2.0]]), 0.5, False, np.random.default_rng(0), expected=np.array([[1.0, 2.0]]), label="lúc dự đoán: giữ nguyên")
case(dropout, _X, 0.2, True, np.random.default_rng(0), check=lambda Y: set(np.unique(Y)) == {0.0, 1.25} or f"các giá trị gặp phải: {np.unique(Y)}", label="p = 0,2: mỗi số thành 0 hoặc 1,25")
case(dropout, _X, 0.2, True, np.random.default_rng(0), check=lambda Y: abs(Y.mean() - 1) < 0.02 or f"trung bình là {Y.mean():.3f}, cần gần 1", label="trung bình không đổi")
case(dropout, _X, 0.0, True, np.random.default_rng(0), expected=_X, label="p = 0 thì không tắt gì", hidden=True)
```

```hint
Nhân `X` với mặt nạ rồi chia cho `1 - p`.
```

````solution
```python
import numpy as np


def dropout(X: np.ndarray, p: float, huan_luyen: bool, rng) -> np.ndarray:
    if not huan_luyen:
        return X
    giu = rng.random(X.shape) >= p
    return X * giu / (1 - p)
```

Quên gọi `model.eval()` lúc dự đoán thì dropout vẫn bật, và cùng một ảnh cho ra kết quả khác nhau mỗi lần chạy.
````
