---
title: Cần bao nhiêu GPU để huấn luyện mô hình này?
level: vừa
track: mle
lesson: huan-luyen-phan-tan
minutes: 20
---

Viết `so_gpu(so_ti, gb_gpu, gb_trung_gian, ti_le_hoc=1.0, byte_dong_bang=2.0)` trả về số GPU ít nhất để huấn luyện mô hình bằng FSDP:

- `so_ti`: số trọng số, tính bằng tỉ. Một tỉ trọng số, mỗi cái 1 byte, là 1 GB.
- `ti_le_hoc`: phần trọng số **được học**. Mỗi trọng số được học tốn 16 byte: 4 cho chính nó, 4 cho gradient, 8 cho Adam.
- Phần còn lại bị **đóng băng**, mỗi trọng số tốn `byte_dong_bang` byte.
- Phần tĩnh ở trên được chia đều cho các GPU. Ngoài ra, mỗi GPU phải chừa `gb_trung_gian` GB cho kết quả trung gian.
- Không còn chỗ nào cho phần tĩnh (`gb_trung_gian` từ `gb_gpu` trở lên) thì trả về `-1`.

```example
so_gpu(7, 24, 4)
# → 6
so_gpu(7, 24, 4, 0.01)
# → 1
```

```starter
def so_gpu(so_ti: float, gb_gpu: float, gb_trung_gian: float,
           ti_le_hoc: float = 1.0, byte_dong_bang: float = 2.0) -> int:
    ...
```

```tests
case(so_gpu, 7, 24, 4, expected=6, label="7 tỉ, học hết, GPU 24 GB")
case(so_gpu, 7, 80, 20, expected=2, label="7 tỉ, học hết, GPU 80 GB")
case(so_gpu, 7, 24, 4, 0.01, expected=1, label="LoRA 1%, nền FP16")
case(so_gpu, 70, 80, 10, expected=16, label="70 tỉ, học hết")
case(so_gpu, 3, 24, 24, expected=-1, label="kết quả trung gian chiếm hết chỗ")
case(so_gpu, 1.5, 24, 0, expected=1, label="vừa khít một GPU", hidden=True)
case(so_gpu, 70, 24, 4, 0.01, 0.5, expected=3, label="QLoRA 70 tỉ, nền 4 bit", hidden=True)
case(so_gpu, 0.5, 24, 2, expected=1, label="mô hình nhỏ vẫn cần một GPU", hidden=True)
```

```hint
Phần tĩnh tính bằng GB: `so_ti * (16 * r + byte_dong_bang * (1 - r))`, với `r` là phần được học.
```

```hint
Chia cho chỗ còn trống trên một GPU rồi làm tròn lên. Trừ một lượng rất nhỏ trước khi làm tròn để khỏi bị sai số số thực đẩy lên một.
```

````solution
```python
import math


def so_gpu(so_ti: float, gb_gpu: float, gb_trung_gian: float,
           ti_le_hoc: float = 1.0, byte_dong_bang: float = 2.0) -> int:
    trong = gb_gpu - gb_trung_gian
    if trong <= 0:
        return -1
    tinh = so_ti * (16 * ti_le_hoc + byte_dong_bang * (1 - ti_le_hoc))
    return max(1, math.ceil(tinh / trong - 1e-9))
```

Cùng mô hình 7 tỉ trọng số, học hết cần 6 GPU loại 24 GB, còn LoRA chỉ cần một. Đây là lý do LoRA phổ biến tới vậy ở những nhóm ít tiền.
````
