---
title: Đọc CSV bằng tay
level: vừa
track: python-co-ban
lesson: python-ham-file-va-class
minutes: 20
---

Viết hàm `doc_csv(noi_dung)` nhận nội dung một file CSV đơn giản (chuỗi nhiều dòng) và trả về list các dict.

- Dòng đầu là tên cột. Bỏ khoảng trắng thừa quanh mỗi ô.
- Ô viết được thành số nguyên thì đổi sang `int`, thành số thực thì đổi sang `float`, còn lại giữ chuỗi. Ô trống thành `None`.
- Bỏ qua dòng trống.

```text
ten, tuoi, diem
An, 20, 8.5
Bình, , 7
```

cho ra `[{"ten": "An", "tuoi": 20, "diem": 8.5}, {"ten": "Bình", "tuoi": None, "diem": 7}]`.

```starter
def doc_csv(noi_dung: str) -> list[dict]:
    # Viết code của bạn ở đây
    ...
```

```tests
case(doc_csv, "ten, tuoi, diem\nAn, 20, 8.5\nBình, , 7\n", expected=[{"ten": "An", "tuoi": 20, "diem": 8.5}, {"ten": "Bình", "tuoi": None, "diem": 7}])
case(doc_csv, "a,b\n", expected=[])
case(doc_csv, "a\n\n1\n\n-2\n", expected=[{"a": 1}, {"a": -2}])
case(doc_csv, "ma,so\nx01,1e3\n", expected=[{"ma": "x01", "so": 1000.0}], hidden=True)
def kieu(noi_dung):
    return [type(v).__name__ for v in doc_csv(noi_dung)[0].values()]
case(kieu, "a,b,c\n1,1.0,một\n", expected=["int", "float", "str"], label="kiểu của ba ô 1, 1.0, một")
```

```hint
Viết riêng một hàm nhỏ `doi(o)` lo việc đổi một ô. Thử `int` trước, gặp `ValueError` thì thử `float`, vẫn lỗi thì giữ chuỗi.
```

```hint
`dict(zip(ten_cot, cac_o))` ghép tên cột với giá trị.
```

````solution
```python
def doi(o: str):
    """Đổi một ô chữ sang kiểu hợp nhất."""
    o = o.strip()
    if o == "":
        return None
    for kieu in (int, float):       # thử int trước vì chặt hơn
        try:
            return kieu(o)
        except ValueError:
            pass
    return o


def doc_csv(noi_dung: str) -> list[dict]:
    dong = [d for d in noi_dung.splitlines() if d.strip()]
    ten_cot = [t.strip() for t in dong[0].split(",")]
    return [dict(zip(ten_cot, map(doi, d.split(",")))) for d in dong[1:]]
```

Đoạn này đủ để hiểu CSV hoạt động thế nào, nhưng đừng dùng trong công việc. File thật có ô chứa dấu phẩy nằm trong ngoặc kép, như `"Quận 1, TP.HCM"`, và cách cắt đơn giản sẽ hỏng. Module `csv` có sẵn lo được việc đó.

Tự đoán kiểu cũng có bẫy: mã `007` thành số 7, số điện thoại mất số 0 ở đầu. Dữ liệu dạng mã thì phải giữ nguyên là chuỗi.
````
