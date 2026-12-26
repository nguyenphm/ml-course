---
title: Máy tìm phản ví dụ
level: vừa
track: python-co-ban
lesson: go-loi-va-kiem-thu
minutes: 20
---

Bạn có một hàm chậm mà chắc chắn đúng, và một hàm nhanh vừa viết xong. Cách kiểm tra tốt nhất là ném cùng đầu vào cho cả hai rồi xem có lần nào khác nhau không.

Viết `phan_vi_du(cham, nhanh, dau_vao)`, với `dau_vao` là danh sách các list số:

- Trả về đầu vào **ngắn nhất** làm hai hàm cho kết quả khác nhau. Bằng độ dài thì lấy cái gặp trước.
- Hàm nào báo lỗi (ném ngoại lệ) thì coi như kết quả của nó là "sập". Hai hàm cùng sập thì tính là giống nhau.
- Không có thì trả về `None`.

```example
phan_vi_du(max, lambda x: x[-1], [[1, 2], [3, 1, 2], [5, 4]])
# → [5, 4]
```

```starter
from collections.abc import Callable


def phan_vi_du(cham: Callable, nhanh: Callable,
               dau_vao: list[list]) -> list | None:
    ...
```

```tests
case(phan_vi_du, max, lambda x: x[-1], [[1, 2], [3, 1, 2], [5, 4]], expected=[5, 4], label="lấy số cuối thay cho số lớn nhất")
case(phan_vi_du, sum, lambda x: sum(x), [[1], [2, 3], []], expected=None, label="hai hàm giống nhau")
case(phan_vi_du, sum, lambda x: x[0] + sum(x[1:]), [[1, 2], [], [4]], expected=[], label="chỉ một hàm sập với danh sách trống")
case(phan_vi_du, max, lambda x: sorted(x)[-1], [[], [2, 1]], expected=None, label="cả hai cùng sập thì coi như giống", hidden=True)
case(phan_vi_du, min, max, [[1, 2, 3], [4, 5], [7, 9], [3]], expected=[4, 5], label="bằng độ dài thì lấy cái gặp trước", hidden=True)
```

```hint
Viết một hàm phụ `chay(f, x)` trả về `("ổn", kết quả)` hoặc `("sập", None)`. So hai bộ đôi là xong mọi trường hợp.
```

```hint
Các hàm có thể sửa `x` tại chỗ. Đưa cho mỗi hàm một bản sao, `f(list(x))`, thì mới công bằng.
```

````solution
```python
from collections.abc import Callable


def phan_vi_du(cham: Callable, nhanh: Callable,
               dau_vao: list[list]) -> list | None:
    def chay(f, x):
        try:
            return "ổn", f(list(x))
        except Exception:
            return "sập", None

    khac = [x for x in dau_vao if chay(cham, x) != chay(nhanh, x)]
    return min(khac, key=len, default=None)
```

`min` trả về phần tử gặp trước khi có nhiều cái bằng nhau, đúng ý đề bài.

Cách này tên là kiểm tra đối chiếu. Dân thi thuật toán dùng nó suốt: viết bản ngây thơ, sinh dữ liệu ngẫu nhiên thật *nhỏ*, chạy tới khi lệch. Dữ liệu nhỏ thì phản ví dụ mới dễ đọc.
````
