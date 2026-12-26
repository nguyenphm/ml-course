---
title: Sửa con số của giám khảo hiền tay
level: dễ
track: ml-tu-dau
lesson: danh-gia-llm
minutes: 15
---

Một LLM chấm thay người và cho qua tỉ lệ `q` trên bộ lớn. Trên một bộ nhỏ có nhãn chuẩn, bạn đếm được:

- `dung_qua` câu đúng mà nó cho qua, trong tổng số `dung` câu đúng.
- `sai_truot` câu sai mà nó đánh trượt, trong tổng số `sai` câu sai.

Viết `ti_le_that(q, dung_qua, dung, sai_truot, sai)` ước lượng tỉ lệ câu thật sự đúng:

$$
\hat{p} = \frac{q + t_0 - 1}{t_1 + t_0 - 1}
$$

với $t_1$ là `dung_qua / dung` và $t_0$ là `sai_truot / sai`. Kẹp kết quả vào đoạn từ 0 đến 1. Nếu $t_1 + t_0 \le 1$ thì giám khảo không hơn gì tung đồng xu, hãy báo `ValueError`.

```example
ti_le_that(0.8, 95, 100, 60, 100)
# → 0.7272727272727273
```

```starter
def ti_le_that(q: float, dung_qua: int, dung: int, sai_truot: int,
               sai: int) -> float:
    ...
```

```tests
case(ti_le_that, 0.8, 95, 100, 60, 100, expected=0.7272727272727273, tol=1e-9, label="giám khảo hiền tay")
case(ti_le_that, 0.5, 40, 40, 20, 20, expected=0.5, tol=1e-9, label="giám khảo hoàn hảo thì giữ nguyên")
case(ti_le_that, 0.3, 95, 100, 60, 100, expected=0.0, tol=1e-9, label="không được ra số âm")
case(ti_le_that, 0.97, 95, 100, 90, 100, expected=1.0, tol=1e-9, label="không được vượt quá 1")
case(ti_le_that, 0.8, 50, 100, 50, 100, raises=ValueError, label="giám khảo tung đồng xu")
case(ti_le_that, 0.6, 30, 100, 40, 100, raises=ValueError, label="còn tệ hơn tung đồng xu", hidden=True)
```

```hint
Kiểm tra điều kiện trước rồi mới chia. Kẹp vào đoạn từ 0 đến 1 bằng `min(1.0, max(0.0, p))`.
```

````solution
```python
def ti_le_that(q: float, dung_qua: int, dung: int, sai_truot: int,
               sai: int) -> float:
    t1, t0 = dung_qua / dung, sai_truot / sai
    if t1 + t0 <= 1:
        raise ValueError("giám khảo không hơn gì tung đồng xu")
    return min(1.0, max(0.0, (q + t0 - 1) / (t1 + t0 - 1)))
```

Con số này cũng có sai số, vì $t_1$ và $t_0$ chỉ được đo trên bộ nhỏ. Bộ có nhãn càng ít câu sai thì $t_0$ càng lung lay, nên hãy cố gom đủ vài chục câu **sai** chứ đừng chỉ toàn câu đúng.
````
