---
title: Bảng doanh thu theo tháng
level: vừa
track: numpy
lesson: du-lieu-voi-pandas
minutes: 12
---

Mỗi hàng là một đơn: `ngay` (chuỗi `"2024-01-15"`), `cua_hang`, `tien`. Trả về bảng có hàng là tháng (chuỗi `"2024-01"`), cột là cửa hàng, giá trị là tổng tiền. Tháng nào cửa hàng không bán được gì thì ghi 0.

```example
don = pd.DataFrame({
    "ngay": ["2024-01-15", "2024-01-20", "2024-02-01"],
    "cua_hang": ["A", "B", "A"],
    "tien": [100, 50, 30],
})
doanh_thu(don).to_dict("index")
# → {"2024-01": {"A": 100, "B": 50}, "2024-02": {"A": 30, "B": 0}}
```

```starter
import pandas as pd


def doanh_thu(don: pd.DataFrame) -> pd.DataFrame:
    ...
```

```tests
import pandas as pd
_d = pd.DataFrame({"ngay": ["2024-01-15", "2024-01-20", "2024-02-01", "2024-02-03"], "cua_hang": ["A", "B", "A", "A"], "tien": [100, 50, 30, 20]})
case(doanh_thu, _d, check=lambda T: (list(T.index) == ["2024-01", "2024-02"] or f"hàng đang là {list(T.index)}"), label="hàng là các tháng")
case(doanh_thu, _d, check=lambda T: (T["A"].tolist() == [100, 50] and T["B"].tolist() == [50, 0]) or f"A = {T['A'].tolist()}, B = {T['B'].tolist()}", label="tổng tiền từng cửa hàng")
case(doanh_thu, _d.iloc[[2, 0]], check=lambda T: list(T.index) == ["2024-01", "2024-02"] and list(T.columns) == ["A"], label="đơn không theo thứ tự ngày", hidden=True)
```

```hint
Bảy ký tự đầu của `"2024-01-15"` là tháng: `don["ngay"].str[:7]`.
```

```hint
`pivot_table(index=..., columns=..., values=..., aggfunc="sum", fill_value=0)`.
```

````solution
```python
import pandas as pd


def doanh_thu(don: pd.DataFrame) -> pd.DataFrame:
    co_thang = don.assign(thang=don["ngay"].str[:7])
    return co_thang.pivot_table(
        index="thang", columns="cua_hang", values="tien",
        aggfunc="sum", fill_value=0,
    )
```

`pivot_table` làm ba việc một lúc: nhóm theo tháng và cửa hàng, cộng tiền, rồi xoay cửa hàng thành cột. Viết từng bước thì là `groupby(["thang", "cua_hang"])["tien"].sum().unstack(fill_value=0)`, và ra cùng một bảng.

Hai tham số hay bị quên. Bỏ `aggfunc` thì pandas lấy **trung bình** chứ không lấy tổng. Bỏ `fill_value` thì tháng không bán được gì hiện `NaN`. Còn `assign` tạo cột mới trên một bản sao, nên bảng của người gọi không bị sửa.
````
