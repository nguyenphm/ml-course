---
title: Sửa hàm trung bình trượt
level: vừa
track: python-co-ban
lesson: go-loi-va-kiem-thu
minutes: 20
---

Hàm `truot(x, k)` phải trả về trung bình của **mọi** nhóm `k` số đứng liền nhau trong `x`, theo thứ tự từ trái sang. Danh sách ngắn hơn `k` thì trả về danh sách trống.

Bản dưới đây của đồng nghiệp có **ba lỗi**. Chạy thử một lần với dữ liệu đẹp thì khó thấy hết. Hãy tìm và sửa cả ba, giữ nguyên tên hàm và hai tham số đầu.

```example
truot([1, 2, 3, 5], 2)
# → [1.5, 2.5, 4.0]
```

```starter
def truot(x: list[float], k: int, kq: list = []) -> list[float]:
    for i in range(len(x) - k):
        kq.append(sum(x[i:i + k]) // k)
    return kq
```

```tests
def hai_lan():
    truot([1, 2, 3], 1)
    return truot([4, 6], 2)
case(truot, [1, 2, 3, 5], 2, expected=[1.5, 2.5, 4.0], tol=1e-9)
case(truot, [4, 6, 8], 3, expected=[6.0], tol=1e-9, label="cửa sổ dài bằng cả danh sách")
case(hai_lan, expected=[5.0], tol=1e-9, label="gọi hàm lần thứ hai")
case(truot, [1, 2], 5, expected=[], label="danh sách ngắn hơn cửa sổ")
case(truot, [0.5, 1.0, -2.0], 1, expected=[0.5, 1.0, -2.0], tol=1e-9, label="cửa sổ dài 1", hidden=True)
case(truot, [], 3, expected=[], label="danh sách trống", hidden=True)
```

```hint
Danh sách 4 số với cửa sổ 2 có mấy nhóm? Đếm trên giấy rồi so với `range(len(x) - k)`.
```

```hint
Danh sách làm giá trị mặc định chỉ được tạo **một lần** khi định nghĩa hàm, nên mọi lần gọi dùng chung nó. Hãy tạo danh sách mới bên trong hàm.
```

````solution
```python
def truot(x: list[float], k: int) -> list[float]:
    kq = []
    for i in range(len(x) - k + 1):
        kq.append(sum(x[i:i + k]) / k)
    return kq
```

Ba lỗi: thiếu nhóm cuối cùng (`+ 1`), chia lấy phần nguyên (`//`), và danh sách mặc định bị dùng chung giữa các lần gọi.

Lỗi thứ ba nguy hiểm nhất, vì lần gọi đầu tiên luôn đúng. Để ý cách bài này bắt nó: gọi hàm hai lần liên tiếp. Hàm nào cũng nên có một test như vậy.
````
