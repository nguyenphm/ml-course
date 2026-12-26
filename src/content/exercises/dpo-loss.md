---
title: Loss của DPO
level: vừa
track: deep-learning
lesson: llm-va-fine-tuning
minutes: 20
---

DPO dạy mô hình từ những cặp câu trả lời tốt và kém. Với mỗi cặp, đặt:

$$
m = \beta \left[ (\log \pi^{+} - \log \pi^{+}_{\mathrm{ref}}) - (\log \pi^{-} - \log \pi^{-}_{\mathrm{ref}}) \right]
$$

trong đó $\pi^{+}, \pi^{-}$ là xác suất mô hình đang học viết ra câu tốt và câu kém, còn chỉ số $\mathrm{ref}$ là của mô hình gốc. Loss của cặp là $-\log \sigma(m)$.

Viết `dpo(tot, kem, ref_tot, ref_kem, beta)` nhận bốn mảng log xác suất cùng độ dài, trả về tuple `(loss, ti_le)`: loss trung bình, và tỉ lệ cặp có $m > 0$, tức là mô hình đã nghiêng về câu tốt nhiều hơn mô hình gốc. Log xác suất của cả câu có thể lên tới âm hàng nghìn, đừng để tràn số.

```example
dpo([-10.0], [-12.0], [-11.0], [-11.0], 0.1)
# → (0.5981388693815918, 1.0)
```

```starter
import numpy as np


def dpo(tot, kem, ref_tot, ref_kem, beta: float) -> tuple[float, float]:
    ...
```

```tests
case(dpo, [-10.0], [-12.0], [-11.0], [-11.0], 0.1, expected=(0.5981388693815918, 1.0), tol=1e-9)
case(dpo, [-10.0, -20.0, -5.0], [-12.0, -18.0, -9.0], [-11.0, -19.0, -6.0], [-11.0, -19.0, -6.0], 0.5, expected=(0.584483795359806, 0.6666666666666666), tol=1e-9, label="ba cặp, một cặp sai chiều")
case(dpo, [-3.0, -3.0], [-3.0, -3.0], [-3.0, -3.0], [-3.0, -3.0], 0.1, expected=(0.6931471805599453, 0.0), tol=1e-9, label="chưa học gì thì loss bằng log 2")
case(dpo, [-5000.0], [-10.0], [-10.0], [-10.0], 1.0, expected=(4990.0, 0.0), tol=1e-6, label="không tràn số khi sai nặng")
case(dpo, [-10.0], [-5000.0], [-10.0], [-10.0], 1.0, expected=(0.0, 1.0), tol=1e-9, label="không tràn số khi rất đúng", hidden=True)
```

```hint
$-\log \sigma(m) = \log(1 + e^{-m})$, và `np.logaddexp(0, -m)` tính đúng biểu thức đó mà không tràn số.
```

````solution
```python
import numpy as np


def dpo(tot, kem, ref_tot, ref_kem, beta: float) -> tuple[float, float]:
    tot, kem, ref_tot, ref_kem = (np.asarray(a, dtype=float)
                                  for a in (tot, kem, ref_tot, ref_kem))
    m = beta * ((tot - ref_tot) - (kem - ref_kem))
    return float(np.logaddexp(0, -m).mean()), float((m > 0).mean())
```

Khi theo dõi một lần chạy DPO, hãy xem cả tỉ lệ này lẫn log xác suất của câu tốt. Có lúc loss giảm vì mô hình ghét câu kém hơn, trong khi xác suất của câu tốt cũng tụt theo.
````
