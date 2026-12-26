---
title: Kéo gradient lại khi nó quá dài
level: dễ
track: deep-learning
lesson: huan-luyen-mang-sau
minutes: 15
---

Mạng có nhiều tham số, mỗi tham số có một mảng gradient. **Độ dài chung** của chúng là căn bậc hai của tổng bình phương *mọi* con số trong *mọi* mảng. Nếu độ dài chung vượt `toi_da`, nhân tất cả với cùng một hệ số để độ dài đúng bằng `toi_da`.

Viết `cat(grads, toi_da)` trả về `(grads_moi, do_dai_cu)`, với `grads` là danh sách các mảng NumPy. Không sửa mảng gốc.

```example
moi, dai = cat([np.array([3.0]), np.array([4.0])], 1.0)
dai
# → 5.0

moi
# → [np.array([0.6]), np.array([0.8])]
```

```starter
import numpy as np


def cat(grads: list, toi_da: float) -> tuple[list, float]:
    ...
```

```tests
import numpy as np

case(cat, [np.array([3.0]), np.array([4.0])], 1.0, expected=([np.array([0.6]), np.array([0.8])], 5.0), tol=1e-9)
case(cat, [np.array([3.0]), np.array([4.0])], 10.0, expected=([np.array([3.0]), np.array([4.0])], 5.0), tol=1e-9, label="đủ ngắn thì giữ nguyên")
case(cat, [np.zeros((2, 2))], 1.0, expected=([np.zeros((2, 2))], 0.0), tol=1e-9, label="gradient bằng 0")
case(cat, [np.full((100, 100), 1.0), np.full(10_000, -1.0)], 1.0, check=lambda kq: abs(np.sqrt(sum((g**2).sum() for g in kq[0])) - 1) < 1e-6 and abs(kq[1] - np.sqrt(20_000)) < 1e-6 and kq[0][0].shape == (100, 100), label="hai mảng lớn", hidden=True)
```

```hint
Tính một độ dài chung cho cả danh sách, rồi nhân mọi mảng với `min(1, toi_da / do_dai)`. Nhớ tránh chia cho 0.
```

````solution
```python
import numpy as np


def cat(grads: list, toi_da: float) -> tuple[list, float]:
    dai = float(np.sqrt(sum((g**2).sum() for g in grads)))
    he_so = min(1.0, toi_da / dai) if dai > 0 else 1.0
    return [g * he_so for g in grads], dai
```

Mọi mảng nhân với *cùng một* hệ số nên hướng đi không đổi, chỉ ngắn lại. Cắt riêng từng mảng, hoặc kẹp từng con số, thì hướng bị bẻ lệch.

Trong PyTorch là `torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)`, và nó cũng trả về độ dài cũ. Hãy ghi con số đó vào nhật ký: đường loss chưa có gì lạ mà độ dài gradient đã tăng vọt là dấu hiệu sớm nhất của một lần huấn luyện sắp hỏng.
````
