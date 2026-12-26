---
title: Tạo n-gram
level: dễ
track: ml-tu-dau
lesson: van-ban-va-tf-idf
minutes: 10
---

Viết `n_gram(tu, a, b)` nhận list token và trả về mọi cụm gồm `a` tới `b` token liền nhau, các token trong một cụm nối bằng một dấu cách. Cụm ngắn xếp trước cụm dài. Cùng độ dài thì xếp theo thứ tự xuất hiện.

```example
n_gram(["món", "không", "ngon"], 1, 2)
# → ["món", "không", "ngon", "món không", "không ngon"]
```

```starter
def n_gram(tu: list[str], a: int, b: int) -> list[str]:
    ...
```

```tests
case(n_gram, ["món", "không", "ngon"], 1, 2, expected=["món", "không", "ngon", "món không", "không ngon"])
case(n_gram, ["giao", "nhanh"], 2, 2, expected=["giao nhanh"])
case(n_gram, ["phở"], 1, 3, expected=["phở"], label="câu ngắn hơn n thì không có cụm nào dài như vậy")
case(n_gram, [], 1, 2, expected=[], label="câu rỗng")
case(n_gram, ["a", "b", "a", "b"], 2, 3, expected=["a b", "b a", "a b", "a b a", "b a b"], label="giữ cả cụm lặp lại", hidden=True)
```

```hint
Với độ dài `n`, vị trí bắt đầu cuối cùng là `len(tu) - n`. Khi `n` lớn hơn `len(tu)`, `range` tự cho ra rỗng.
```

````solution
```python
def n_gram(tu: list[str], a: int, b: int) -> list[str]:
    return [" ".join(tu[i : i + n])
            for n in range(a, b + 1)
            for i in range(len(tu) - n + 1)]
```

Một câu có $L$ từ sinh ra $L - n + 1$ cụm dài $n$. Từ điển phình rất nhanh theo $n$, nên hiếm khi dùng quá 3.
````
