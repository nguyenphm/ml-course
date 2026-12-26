---
title: Khách chi nhiều nhất từng thành phố
level: vừa
track: numpy
lesson: du-lieu-voi-pandas
minutes: 12
---

Bảng `don` có `thanh_pho`, `khach`, `tien`. Với mỗi thành phố, tìm khách có **tổng** chi tiêu lớn nhất. Trả về dict `{thành phố: khách}`. Không có trường hợp bằng nhau.

```starter
import pandas as pd


def khach_lon_nhat(don: pd.DataFrame) -> dict[str, str]:
    ...
```

```tests
import pandas as pd
_d = pd.DataFrame({"thanh_pho": ["HN", "HN", "HN", "HCM"], "khach": ["an", "binh", "an", "chi"], "tien": [50, 80, 40, 10]})
case(khach_lon_nhat, _d, expected={"HN": "an", "HCM": "chi"})
case(khach_lon_nhat, pd.DataFrame({"thanh_pho": ["X"], "khach": ["a"], "tien": [1]}), expected={"X": "a"})
case(khach_lon_nhat, pd.DataFrame({"thanh_pho": ["X", "Y", "X"], "khach": ["a", "a", "b"], "tien": [1, 9, 2]}), expected={"X": "b", "Y": "a"}, hidden=True)
```

```hint
Cộng tiền theo cặp (thành phố, khách) trước. Sau đó xếp giảm dần rồi giữ dòng đầu của mỗi thành phố.
```

````solution
```python
import pandas as pd


def khach_lon_nhat(don: pd.DataFrame) -> dict[str, str]:
    tong = don.groupby(["thanh_pho", "khach"], as_index=False)["tien"].sum()
    dau = tong.sort_values("tien", ascending=False)
    dau = dau.drop_duplicates("thanh_pho")
    return dict(zip(dau["thanh_pho"], dau["khach"]))
```

Đây là dạng "top 1 của mỗi nhóm", câu hỏi SQL rất hay gặp khi phỏng vấn. Trong SQL người ta dùng `ROW_NUMBER() OVER (PARTITION BY ...)`. Thử viết lại bằng SQL ở bài [Mời khách chi nhiều nhất từng thành phố](/practice/sql-khach-chi-nhieu-nhat).
````
