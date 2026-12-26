---
title: Bảng rộng sang bảng dài
level: dễ
track: numpy
lesson: du-lieu-voi-pandas
minutes: 15
---

Kế toán gửi bảng "rộng": mỗi quán một hàng, mỗi tháng một cột. Muốn vẽ biểu đồ hay huấn luyện mô hình thì cần bảng "dài": mỗi hàng là một cặp quán và tháng.

Viết `sang_dai(bang)`: cột `quan` là tên quán, các cột còn lại là tên tháng. Trả về DataFrame có ba cột `quan`, `thang`, `doanh_thu`, bỏ những ô trống, sắp xếp theo `quan` rồi `thang`, chỉ số đánh lại từ 0.

```example
b = pd.DataFrame({"quan": ["B", "A"], "2025-02": [20, 30], "2025-01": [10, None]})
sang_dai(b)["doanh_thu"].tolist()
# → [30.0, 10.0, 20.0]
```

```starter
import pandas as pd


def sang_dai(bang: pd.DataFrame) -> pd.DataFrame:
    ...
```

```tests
import pandas as pd

b = pd.DataFrame({"quan": ["B", "A"], "2025-02": [20, 30], "2025-01": [10, None]})
case(sang_dai, b, expected=pd.DataFrame({"quan": ["A", "B", "B"], "thang": ["2025-02", "2025-01", "2025-02"], "doanh_thu": [30.0, 10.0, 20.0]}))
case(sang_dai, pd.DataFrame({"quan": ["X"], "2025-01": [0]}), expected=pd.DataFrame({"quan": ["X"], "thang": ["2025-01"], "doanh_thu": [0]}), label="doanh thu 0 không phải là ô trống")
to = pd.DataFrame({"quan": [f"q{i:04d}" for i in range(2000)]} | {f"2025-{m:02d}": range(2000) for m in range(1, 13)})
case(sang_dai, to, check=lambda r: r.shape == (24_000, 3) and list(r.columns) == ["quan", "thang", "doanh_thu"] and r.loc[12, "quan"] == "q0001" and list(r.index[:3]) == [0, 1, 2], label="2.000 quán, 12 tháng", hidden=True)
```

```hint
`bang.melt(id_vars="quan", var_name=..., value_name=...)` làm phần chính. Sau đó là `dropna`, `sort_values`, `reset_index(drop=True)`.
```

````solution
```python
import pandas as pd


def sang_dai(bang: pd.DataFrame) -> pd.DataFrame:
    return (bang.melt(id_vars="quan", var_name="thang",
                      value_name="doanh_thu")
            .dropna(subset="doanh_thu")
            .sort_values(["quan", "thang"])
            .reset_index(drop=True))
```

Bảng rộng dễ đọc với người, bảng dài dễ tính với máy. Sang tháng mới, bảng rộng phải thêm một *cột*, và mọi đoạn code gọi tên cột đều phải sửa. Bảng dài chỉ thêm *hàng*.

Chiều ngược lại là `pivot_table`, như trong bài [Bảng doanh thu theo tháng](/practice/doanh-thu-thang).
````
