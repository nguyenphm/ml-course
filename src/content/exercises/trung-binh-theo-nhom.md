---
title: Trung bình theo nhóm
level: vừa
track: python-co-ban
lesson: python-list-dict-chuoi
minutes: 15
---

Dữ liệu là list các dict, mỗi dict là một hàng. Viết hàm `tb_theo_nhom(hang, nhom, gia_tri)`: gom các hàng có cùng giá trị ở cột `nhom`, rồi tính trung bình cột `gia_tri`. Trả về dict `{tên nhóm: trung bình}`.

```python
hang = [
    {"lop": "A", "diem": 8},
    {"lop": "B", "diem": 6},
    {"lop": "A", "diem": 9},
]
tb_theo_nhom(hang, "lop", "diem")     # {"A": 8.5, "B": 6.0}
```

```starter
def tb_theo_nhom(hang: list[dict], nhom: str, gia_tri: str) -> dict:
    # Viết code của bạn ở đây
    ...
```

```tests
diem = [{"lop": "A", "diem": 8}, {"lop": "B", "diem": 6}, {"lop": "A", "diem": 9}]
case(tb_theo_nhom, diem, "lop", "diem", expected={"A": 8.5, "B": 6.0})
case(tb_theo_nhom, [], "lop", "diem", expected={})
nha = [{"quan": 1, "gia": 10.0, "m2": 50}, {"quan": 3, "gia": 6.0, "m2": 40}, {"quan": 1, "gia": 14.0, "m2": 70}]
case(tb_theo_nhom, nha, "quan", "gia", expected={1: 12.0, 3: 6.0})
case(tb_theo_nhom, nha, "quan", "m2", expected={1: 60.0, 3: 40.0}, hidden=True)
```

```hint
Cần hai con số cho mỗi nhóm: tổng và số lượng. Dùng một dict giữ cặp đó, hoặc hai dict.
```

````solution
```python
def tb_theo_nhom(hang: list[dict], nhom: str, gia_tri: str) -> dict:
    gom: dict = {}
    for h in hang:
        gom.setdefault(h[nhom], []).append(h[gia_tri])
    return {ten: sum(ds) / len(ds) for ten, ds in gom.items()}
```

Đây là phép [`GROUP BY` của SQL](/lesson/sql-gom-nhom) và `groupby` của pandas. Dữ liệu hàng trăm triệu dòng thì không giữ cả list mà chỉ giữ tổng và số lượng, như vậy mỗi nhóm chỉ tốn hai ô nhớ.
````
