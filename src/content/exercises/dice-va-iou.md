---
title: Dice và IoU của hai mặt nạ
level: dễ
track: deep-learning
lesson: phat-hien-vat-the-va-phan-vung
minutes: 15
---

`A` và `B` là hai mặt nạ cùng shape $(H \times W)$, ô nào khác 0 là thuộc vật. Viết `dice_iou(A, B)` trả về tuple `(dice, iou)`:

$$
\mathrm{Dice} = \frac{2 \lvert A \cap B \rvert}{\lvert A \rvert + \lvert B \rvert}, \qquad
\mathrm{IoU} = \frac{\lvert A \cap B \rvert}{\lvert A \cup B \rvert}
$$

Hai mặt nạ cùng trống thì coi là trùng khít, trả về `(1.0, 1.0)`.

```example
dice_iou([[1, 1], [0, 0]], [[1, 0], [1, 0]])
# → (0.5, 0.3333333333333333)
```

```starter
import numpy as np


def dice_iou(A: np.ndarray, B: np.ndarray) -> tuple[float, float]:
    ...
```

```tests
import numpy as np

case(dice_iou, [[1, 1], [0, 0]], [[1, 0], [1, 0]], expected=(0.5, 0.3333333333333333), tol=1e-9)
case(dice_iou, np.eye(4), np.ones((4, 4)), expected=(0.4, 0.25), tol=1e-9, label="đường chéo so với cả ô vuông")
case(dice_iou, [[1, 0]], [[0, 1]], expected=(0.0, 0.0), tol=1e-9, label="không chạm nhau")
case(dice_iou, np.zeros((2, 2)), np.zeros((2, 2)), expected=(1.0, 1.0), tol=1e-9, label="cả hai đều trống")
case(dice_iou, np.array([[255, 255, 0]], dtype=np.uint8), np.array([[255, 255, 255]], dtype=np.uint8), expected=(0.8, 0.6666666666666666), tol=1e-9, label="mặt nạ lưu dạng 0 và 255", hidden=True)
```

```hint
Đổi cả hai sang kiểu `bool` trước, vì mặt nạ đọc từ file ảnh thường là 0 và 255 kiểu `uint8`, cộng vào nhau là tràn số.
```

````solution
```python
import numpy as np


def dice_iou(A: np.ndarray, B: np.ndarray) -> tuple[float, float]:
    A, B = np.asarray(A, dtype=bool), np.asarray(B, dtype=bool)
    giao, hop = int((A & B).sum()), int((A | B).sum())
    if hop == 0:
        return 1.0, 1.0
    return 2 * giao / (giao + hop), giao / hop
```

Vì $\lvert A \rvert + \lvert B \rvert = \lvert A \cap B \rvert + \lvert A \cup B \rvert$ nên mẫu số của Dice chính là `giao + hop`. Từ đó suy ra $\mathrm{Dice} = 2\,\mathrm{IoU} / (1 + \mathrm{IoU})$: hai thước đo luôn xếp hạng các mô hình giống nhau trên một ảnh, chỉ khác thang số.
````
