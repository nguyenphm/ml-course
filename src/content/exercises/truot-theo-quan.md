---
title: Trung bình bảy ngày của từng quán
level: vừa
track: numpy
lesson: du-lieu-voi-pandas
minutes: 20
---

Để dự báo doanh thu **ngày mai**, bạn muốn thêm cột "trung bình `k` ngày gần nhất" cho từng quán. Có hai cái bẫy: con số của quán này lẫn sang quán kia, và con số của *chính ngày đó* lọt vào đặc trưng.

Viết `them_cot(df, k)`: `df` có cột `quan`, `ngay`, `ban`, thứ tự hàng bất kỳ. Trả về một Series cùng chỉ số với `df`: với mỗi hàng là trung bình của `ban` trong tối đa `k` ngày **trước đó** của cùng quán. Ngày đầu tiên của mỗi quán thì là `NaN`. Không sửa `df`.

```example
df = pd.DataFrame({"quan": ["A", "A", "A", "B"], "ngay": [1, 2, 3, 1], "ban": [10, 20, 60, 5]})
them_cot(df, 2)
# → pd.Series([float("nan"), 10.0, 15.0, float("nan")])
```

```starter
import pandas as pd


def them_cot(df: pd.DataFrame, k: int) -> pd.Series:
    ...
```

```tests
import pandas as pd

NAN = float("nan")
df = pd.DataFrame({"quan": ["A", "A", "A", "B"], "ngay": [1, 2, 3, 1], "ban": [10, 20, 60, 5]})
case(them_cot, df, 2, expected=pd.Series([NAN, 10.0, 15.0, NAN]))
xao = pd.DataFrame({"quan": ["A", "B", "A", "B", "A"], "ngay": [3, 1, 1, 2, 2], "ban": [60, 5, 10, 7, 20]}, index=[9, 8, 7, 6, 5])
case(them_cot, xao, 2, expected=pd.Series([15.0, NAN, NAN, 5.0, 10.0], index=[9, 8, 7, 6, 5]), label="hàng bị xáo trộn, chỉ số lạ")
case(them_cot, df, 1, expected=pd.Series([NAN, 10.0, 20.0, NAN]), label="k = 1 là giá trị hôm qua")
to = pd.DataFrame({"quan": [i % 100 for i in range(20_000)], "ngay": [i // 100 for i in range(20_000)], "ban": [float(i // 100) for i in range(20_000)]})
case(them_cot, to, 7, check=lambda r: len(r) == 20_000 and int(r.isna().sum()) == 100 and r.iloc[-1] == 195.0, label="100 quán, 200 ngày", hidden=True)
```

```hint
Trong mỗi quán, đã xếp theo ngày: `s.shift(1)` đẩy mọi giá trị lùi một ngày, rồi `.rolling(k, min_periods=1).mean()`.
```

```hint
`groupby("quan")["ban"].transform(ham)` chạy `ham` riêng cho từng quán và trả về đúng chỉ số cũ. Cuối cùng dùng `.reindex(df.index)` để về đúng thứ tự hàng ban đầu.
```

````solution
```python
import pandas as pd


def them_cot(df: pd.DataFrame, k: int) -> pd.Series:
    xep = df.sort_values(["quan", "ngay"])
    truot = xep.groupby("quan")["ban"].transform(
        lambda s: s.shift(1).rolling(k, min_periods=1).mean())
    return truot.reindex(df.index)
```

Quên `shift(1)` thì trung bình có chứa chính con số cần đoán. Lúc thử nghiệm điểm sẽ đẹp bất thường, còn lúc chạy thật thì cột này không tồn tại, vì doanh thu hôm nay chưa có. Đây là kiểu [rò rỉ dữ liệu](/lesson/dac-trung-va-du-lieu-bang) phổ biến nhất trong dự báo.
````
