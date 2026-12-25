---
title: Bao nhiêu khách quay lại?
level: khó
track: numpy
lesson: du-lieu-voi-pandas
minutes: 18
---

Bảng `mua` có cột `khach` và `thang` (số nguyên 1, 2, 3…). Với mỗi tháng `t` (trừ tháng cuối cùng có trong bảng), tính tỉ lệ khách mua ở tháng `t` mà cũng mua ở tháng `t + 1`. Trả về dict `{tháng: tỉ lệ}`. Một khách có thể mua nhiều lần trong tháng.

```starter
import pandas as pd


def ti_le_quay_lai(mua: pd.DataFrame) -> dict[int, float]:
    ...
```

```tests
import pandas as pd
_m = pd.DataFrame({"khach": ["an", "an", "binh", "chi", "an", "chi", "an"], "thang": [1, 1, 1, 1, 2, 2, 3]})
case(ti_le_quay_lai, _m, expected={1: 2 / 3, 2: 0.5})
case(ti_le_quay_lai, pd.DataFrame({"khach": ["a", "b"], "thang": [1, 2]}), expected={1: 0.0})
case(ti_le_quay_lai, pd.DataFrame({"khach": ["a", "a"], "thang": [1, 3]}), expected={1: 0.0}, label="nghỉ hẳn một tháng thì không tính là quay lại ngay", hidden=True)
```

```hint
Gom mỗi tháng thành một `set` khách: `mua.groupby("thang")["khach"].agg(set)`. Phần giao của hai `set` là những người mua cả hai tháng.
```

````solution
```python
import pandas as pd


def ti_le_quay_lai(mua: pd.DataFrame) -> dict[int, float]:
    khach = mua.groupby("thang")["khach"].agg(set).to_dict()
    cuoi = max(khach)
    return {
        thang: len(nhom & khach.get(thang + 1, set())) / len(nhom)
        for thang, nhom in khach.items()
        if thang != cuoi
    }
```

Bỏ tháng cuối vì dữ liệu của tháng sau chưa có. Nếu tính luôn thì tỉ lệ bằng 0 và ai nhìn biểu đồ cũng tưởng khách bỏ đi hết.
````
