---
title: Lớp nào của image phải xây lại?
level: dễ
track: mle
lesson: docker-cloud-kubernetes
minutes: 15
---

Docker dùng lại một lớp khi cả câu lệnh lẫn các file chép vào đều chưa đổi. Một lớp phải làm lại thì **mọi lớp phía sau** cũng phải làm lại. Viết `lop_phai_xay(cac_lop, da_sua)`:

- `cac_lop`: danh sách các bộ `(lenh, file_chep)` theo thứ tự trong `Dockerfile`, `file_chep` là danh sách tên file mà lớp đó chép vào, có thể rỗng.
- `da_sua`: tập tên các file vừa sửa.
- Trong `file_chep`, tên `"."` nghĩa là chép tất cả, nên sửa file nào cũng ảnh hưởng.
- Trả về danh sách câu lệnh phải làm lại, theo đúng thứ tự. Không có gì phải làm lại thì trả về danh sách rỗng.

```example
lop_phai_xay([("FROM python", []), ("COPY req", ["req.txt"]), ("RUN pip", []), ("COPY code", ["app.py"])], {"app.py"})
# → ['COPY code']
```

```starter
def lop_phai_xay(cac_lop: list[tuple[str, list[str]]],
                 da_sua: set[str]) -> list[str]:
    ...
```

```tests
_tot = [("FROM python", []), ("COPY req", ["req.txt"]), ("RUN pip", []), ("COPY code", ["app.py", "mo_hinh.py"]), ("USER app", [])]
_xau = [("FROM python", []), ("COPY hết", ["."]), ("RUN pip", [])]
case(lop_phai_xay, _tot, {"app.py"}, expected=["COPY code", "USER app"], label="sửa code: khỏi cài lại thư viện")
case(lop_phai_xay, _tot, {"req.txt"}, expected=["COPY req", "RUN pip", "COPY code", "USER app"], label="thêm thư viện: làm lại gần hết")
case(lop_phai_xay, _xau, {"app.py"}, expected=["COPY hết", "RUN pip"], label="chép hết trước: sửa một chữ cũng cài lại")
case(lop_phai_xay, _tot, set(), expected=[], label="không sửa gì")
case(lop_phai_xay, _tot, {"README.md"}, expected=[], label="file không được chép vào", hidden=True)
case(lop_phai_xay, _xau, set(), expected=[], label="chép tất cả nhưng không có gì đổi", hidden=True)
case(lop_phai_xay, [], {"a"}, expected=[], label="không có lớp nào", hidden=True)
```

```hint
Tìm vị trí của lớp đầu tiên bị ảnh hưởng. Từ đó trở đi lấy hết.
```

````solution
```python
def lop_phai_xay(cac_lop: list[tuple[str, list[str]]],
                 da_sua: set[str]) -> list[str]:
    for i, (_, file_chep) in enumerate(cac_lop):
        if da_sua & set(file_chep) or (da_sua and "." in file_chep):
            return [lenh for lenh, _ in cac_lop[i:]]
    return []
```

Từ bài này rút ra cách viết `Dockerfile`: đặt phần ít đổi mà tốn thời gian (thư viện) lên trước, phần hay đổi (code) xuống sau.
````
