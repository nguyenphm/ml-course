---
title: Ghép bảng mà không nhân đôi dòng
level: vừa
track: numpy
lesson: du-lieu-voi-pandas
minutes: 12
---

`don` có cột `khach`, `tien`. `khach` có cột `khach`, `hang` (hạng thành viên). Viết `ghep(don, khach)` thêm cột `hang` vào từng đơn. Khách không có trong bảng thì hạng là `"mới"`. Nếu bảng khách có mã bị trùng thì phải ném `ValueError`, vì ghép vào sẽ làm đơn hàng bị nhân đôi.

```example
don = pd.DataFrame({"khach": ["an", "binh", "an"], "tien": [10, 20, 30]})
khach = pd.DataFrame({"khach": ["an"], "hang": ["vàng"]})
ghep(don, khach)["hang"].tolist()
# → ["vàng", "mới", "vàng"]
```

```starter
import pandas as pd


def ghep(don: pd.DataFrame, khach: pd.DataFrame) -> pd.DataFrame:
    ...
```

```tests
import pandas as pd
_don = pd.DataFrame({"khach": ["an", "binh", "an"], "tien": [10, 20, 30]})
_kh = pd.DataFrame({"khach": ["an"], "hang": ["vàng"]})
case(ghep, _don, _kh, expected=pd.DataFrame({"khach": ["an", "binh", "an"], "tien": [10, 20, 30], "hang": ["vàng", "mới", "vàng"]}))
case(ghep, _don, pd.DataFrame({"khach": ["an", "an"], "hang": ["vàng", "bạc"]}), raises=ValueError)
case(ghep, _don.iloc[:0], _kh, check=lambda T: len(T) == 0 and list(T.columns) == ["khach", "tien", "hang"], label="không có đơn nào", hidden=True)
```

```hint
`merge(..., how="left", validate="many_to_one")` tự báo lỗi khi bảng bên phải có mã trùng. `MergeError` của pandas là một loại `ValueError`.
```

````solution
```python
import pandas as pd


def ghep(don: pd.DataFrame, khach: pd.DataFrame) -> pd.DataFrame:
    bang = don.merge(
        khach, on="khach", how="left", validate="many_to_one"
    )
    return bang.assign(hang=bang["hang"].fillna("mới"))
```

Quên `validate` thì tổng doanh thu âm thầm tăng lên, và thường chỉ được phát hiện khi có người hỏi vì sao số không khớp với kế toán.
````
