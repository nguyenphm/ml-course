---
title: Cắt tài liệu cho RAG
level: dễ
track: mle
lesson: rag-va-ai-agent
minutes: 12
---

Trước khi tìm kiếm, tài liệu dài phải được cắt thành các đoạn nhỏ, đoạn sau lặp lại một phần cuối của đoạn trước để không mất ngữ cảnh. Viết `cat(tu, co, chong)`: `tu` là list từ, mỗi đoạn tối đa `co` từ, hai đoạn liền nhau chung `chong` từ. Dừng khi đoạn đã chứa từ cuối cùng. `chong >= co` thì ném `ValueError`.

```starter
def cat(tu: list[str], co: int, chong: int) -> list[list[str]]:
    ...
```

```tests
case(cat, list("abcdefgh"), 4, 1, expected=[list("abcd"), list("defg"), list("gh")])
case(cat, list("abcdefg"), 4, 1, expected=[list("abcd"), list("defg")], label="không tạo thêm đoạn chỉ gồm phần lặp lại")
case(cat, ["a", "b"], 10, 3, expected=[["a", "b"]])
case(cat, [], 4, 1, expected=[])
case(cat, list("abc"), 2, 2, raises=ValueError, label="chồng lấn bằng cả đoạn thì chạy mãi không xong", hidden=True)
```

```hint
Mỗi đoạn bắt đầu cách đoạn trước `co - chong` từ.
```

````solution
```python
def cat(tu: list[str], co: int, chong: int) -> list[list[str]]:
    if chong >= co:
        raise ValueError("Phần chồng lấn phải nhỏ hơn cỡ đoạn")
    doan, dau = [], 0
    while dau < len(tu):
        doan.append(tu[dau : dau + co])
        if dau + co >= len(tu):
            break
        dau += co - chong
    return doan
```

Điều kiện dừng là chỗ dễ sai nhất. Chỉ viết `while dau < len(tu)` mà không có `break` thì `abcdefg` sinh thêm đoạn thừa `["g"]`, trong khi chữ `g` đã nằm ở đoạn trước. Vì vậy phải dừng ngay khi đoạn vừa cắt chạm từ cuối cùng.

Nếu `chong >= co` thì vị trí bắt đầu không tiến lên và vòng lặp chạy mãi. Báo lỗi ngay từ đầu tốt hơn là để chương trình treo.
````
