---
title: Chặn dữ liệu hỏng từ cửa
level: vừa
track: mle
lesson: pipeline-va-experiment-tracking
minutes: 15
---

Viết `kiem_tra(hang, quy_tac)` trả về list thông báo lỗi, không có lỗi thì list rỗng. `quy_tac` là dict `{cột: (kiểu, nhỏ nhất, lớn nhất)}`, hai cận có thể là `None`. Duyệt theo thứ tự cột trong `quy_tac`, mỗi cột báo tối đa một lỗi:

- `"<cột>: thiếu"` nếu không có cột đó hoặc giá trị là `None`
- `"<cột>: sai kiểu"` nếu không đúng kiểu (chấp nhận `int` khi cần `float`; `bool` không được tính là số)
- `"<cột>: ngoài khoảng"` nếu vượt cận

```example
quy_tac = {"gia": (float, 0, 1000), "phuong": (str, None, None)}
kiem_tra({"gia": 3.5, "phuong": "Bến Nghé"}, quy_tac)
# → []

kiem_tra({"gia": -1.0}, quy_tac)
# → ["gia: ngoài khoảng", "phuong: thiếu"]
```

```starter
def kiem_tra(hang: dict, quy_tac: dict) -> list[str]:
    ...
```

```tests
_q = {"gia": (float, 0, 1000), "dien_tich": (float, 1, None), "phuong": (str, None, None)}
case(kiem_tra, {"gia": 3.5, "dien_tich": 20, "phuong": "Bến Nghé"}, _q, expected=[])
case(kiem_tra, {"gia": -1.0, "dien_tich": "20", "phuong": None}, _q, expected=["gia: ngoài khoảng", "dien_tich: sai kiểu", "phuong: thiếu"])
case(kiem_tra, {}, _q, expected=["gia: thiếu", "dien_tich: thiếu", "phuong: thiếu"])
case(kiem_tra, {"gia": True, "dien_tich": 1, "phuong": ""}, _q, expected=["gia: sai kiểu"], label="True không phải là một mức giá", hidden=True)
case(kiem_tra, {"gia": float("nan"), "dien_tich": 5.0, "phuong": "x"}, _q, expected=["gia: ngoài khoảng"], label="nan không nằm trong khoảng nào", hidden=True)
```

```hint
`isinstance(True, int)` là `True` trong Python, nên phải loại `bool` riêng.
```

```hint
Mọi phép so sánh với `nan` đều cho `False`. Vì vậy hãy viết `not (gia_tri >= thap)` thay cho `gia_tri < thap`.
```

````solution
```python
def kiem_tra(hang: dict, quy_tac: dict) -> list[str]:
    loi = []
    for cot, (kieu, thap, cao) in quy_tac.items():
        x = hang.get(cot)
        nhan = (int, float) if kieu is float else kieu
        if x is None:
            loi.append(f"{cot}: thiếu")
        elif not isinstance(x, nhan) or (
            isinstance(x, bool) and kieu is not bool
        ):
            loi.append(f"{cot}: sai kiểu")
        elif (thap is not None and not x >= thap) or (
            cao is not None and not x <= cao
        ):
            loi.append(f"{cot}: ngoài khoảng")
    return loi
```

Hai cái bẫy đều đến từ Python. Thứ nhất, `bool` là một loại `int`, nên `True` lọt qua phép kiểm tra số nếu không loại riêng. Thứ hai, `nan < 0` và `nan > 1000` đều là `False`, nên viết `x < thap` thì `nan` được coi là hợp lệ. Hỏi ngược lại bằng `not x >= thap` thì `nan` bị chặn.

Hàm trả về **mọi** lỗi thay vì dừng ở lỗi đầu tiên, để người gửi dữ liệu sửa một lần là xong.
````
