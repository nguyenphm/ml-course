---
title: Điền chỗ thiếu theo nhóm
level: vừa
track: numpy
lesson: du-lieu-voi-pandas
minutes: 12
---

Bảng nhà cho thuê có cột `quan` và `gia`, một số giá bị thiếu. Điền giá thiếu bằng **trung vị của quận đó**. Quận không có giá nào thì dùng trung vị của cả bảng. Trả về bảng mới, không sửa bảng gốc.

```starter
import pandas as pd


def dien_gia(bang: pd.DataFrame) -> pd.DataFrame:
    ...
```

```tests
import pandas as pd
_b = pd.DataFrame({"quan": ["1", "1", "1", "7", "7"], "gia": [10.0, None, 20.0, 5.0, None]})
case(dien_gia, _b, expected=pd.DataFrame({"quan": ["1", "1", "1", "7", "7"], "gia": [10.0, 15.0, 20.0, 5.0, 5.0]}))
case(dien_gia, pd.DataFrame({"quan": ["1", "1", "9"], "gia": [4.0, 8.0, None]}), expected=pd.DataFrame({"quan": ["1", "1", "9"], "gia": [4.0, 8.0, 6.0]}))
def _khong_sua(bang):
    goc = bang.copy(); dien_gia(bang); return bang.equals(goc)
case(_khong_sua, _b, expected=True, label="bảng gốc không bị sửa", hidden=True)
```

```hint
`groupby("quan")["gia"].transform("median")` trả về một cột dài bằng bảng gốc, mỗi hàng là trung vị của nhóm mình.
```

````solution
```python
import pandas as pd


def dien_gia(bang: pd.DataFrame) -> pd.DataFrame:
    trung_vi_quan = bang.groupby("quan")["gia"].transform("median")
    gia = bang["gia"].fillna(trung_vi_quan).fillna(bang["gia"].median())
    return bang.assign(gia=gia)
```

Trong bài toán thật, trung vị phải tính từ tập train. Tính trên cả bảng rồi mới chia train/test là để lộ thông tin của tập test.
````
