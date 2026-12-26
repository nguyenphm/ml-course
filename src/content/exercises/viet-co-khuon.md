---
title: Viết theo khuôn
level: khó
track: deep-learning
lesson: prompt-va-llm-api
minutes: 25
---

Để câu trả lời luôn nằm trong một danh sách cho trước, ở mỗi bước ta chỉ cho mô hình chọn những token còn dẫn tới một câu hợp lệ. Viết `viet(cac_cau, mo_hinh)`:

- `cac_cau` là list các câu hợp lệ, mỗi câu là một tuple token. Không câu nào là phần đầu của câu khác.
- `mo_hinh(da_viet)` nhận tuple các token đã viết, trả về dict `{token: điểm}`. Token không có trong dict có điểm `0`.
- Bắt đầu từ tuple rỗng. Mỗi bước, trong các token **hợp lệ**, chọn token điểm cao nhất, bằng điểm thì lấy token đứng trước theo bảng chữ cái. Dừng khi đã viết xong một câu hợp lệ.

Trả về câu đã viết, dạng tuple.

```example
viet([("giá", "cả"), ("giao", "hàng")], lambda da_viet: {"dạ": 9, "giao": 3, "giá": 2})
# → ("giao", "hàng")
```

```starter
from collections.abc import Callable


def viet(cac_cau: list[tuple[str, ...]],
         mo_hinh: Callable[[tuple[str, ...]], dict[str, float]]
         ) -> tuple[str, ...]:
    ...
```

```tests
case(viet, [("giá", "cả"), ("giao", "hàng")], lambda s: {"dạ": 9, "giao": 3, "giá": 2}, expected=("giao", "hàng"))
J = [("{", "khen", ":", "true", "}"), ("{", "khen", ":", "false", "}")]
case(viet, J, lambda s: {"false": 0.8, "true": 0.3} if s[-1:] == (":",) else {"xin": 1.0}, expected=("{", "khen", ":", "false", "}"), label="khuôn JSON có một chỗ được chọn")
case(viet, [("b",), ("a",), ("c",)], lambda s: {}, expected=("a",), label="không có điểm nào thì theo bảng chữ cái")
case(viet, [("a", "x"), ("a", "y"), ("b", "z")], lambda s: {(): {"b": 1, "a": 2}, ("a",): {"z": 9, "y": 1}}.get(s, {}), expected=("a", "y"), label="chỉ nhìn những câu còn khớp phần đầu")
case(viet, [("a", "b", "c"), ("a", "b", "d", "e")], lambda s: {"d": 1.0, "e": 0.1}, expected=("a", "b", "d", "e"), hidden=True)
```

```hint
Ở mỗi bước, lọc các câu có phần đầu trùng với những gì đã viết: `c[:len(da)] == da`. Token hợp lệ là phần tử kế tiếp của các câu đó.
```

```hint
`min(hop_le, key=lambda w: (-diem.get(w, 0), w))` lấy điểm cao nhất, và lấy theo bảng chữ cái khi hòa.
```

````solution
```python
from collections.abc import Callable


def viet(cac_cau: list[tuple[str, ...]],
         mo_hinh: Callable[[tuple[str, ...]], dict[str, float]]
         ) -> tuple[str, ...]:
    da: tuple[str, ...] = ()
    while da not in cac_cau:
        hop_le = {c[len(da)] for c in cac_cau if c[:len(da)] == da}
        diem = mo_hinh(da)
        da += (min(hop_le, key=lambda w: (-diem.get(w, 0), w)),)
    return da
```

Thư viện thật biến JSON Schema thành một máy trạng thái để biết ngay token nào hợp lệ, thay vì so từng câu. Lưu ý: mô hình bị chặn miệng từ token đầu tiên thì không có chỗ để nghĩ. Bài khó nên cho nó một trường `suy_nghi` đứng trước trường đáp án.
````
