---
title: Tô màu để so hai đồ thị
level: vừa
track: thuat-toan
lesson: mang-do-thi
minutes: 30
---

Hai đồ thị có cùng một hình dạng không? Có một phép thử nhanh và rất đẹp, tên là **Weisfeiler–Leman**. Nó cũng chính là giới hạn của GNN: hai đồ thị mà phép thử này không phân biệt được thì truyền tin bao nhiêu vòng cũng không phân biệt được.

- Lúc đầu mọi nút của cả hai đồ thị cùng một màu.
- Mỗi vòng, màu mới của một nút được quyết định bởi màu cũ của nó **và** danh sách màu của các hàng xóm (không kể thứ tự, nhưng có kể số lượng). Hai nút giống nhau ở cả hai điều đó thì nhận cùng một màu mới, khác nhau thì nhận hai màu khác nhau. Bảng màu dùng chung cho cả hai đồ thị.
- Sau `so_vong` vòng, đếm số nút của từng màu ở mỗi đồ thị. Nếu hai bảng đếm giống nhau thì hai đồ thị **có thể** giống nhau. Nếu khác thì chắc chắn chúng khác nhau.

Viết `co_the_giong(n1, canh1, n2, canh2, so_vong)`, trả về `True` nếu hai bảng đếm giống nhau. Đồ thị vô hướng, các nút đánh số từ 0.

```example
hang = [(0, 1), (1, 2), (2, 3)]
sao = [(0, 1), (0, 2), (0, 3)]
co_the_giong(4, hang, 4, sao, 1)
# → False
co_the_giong(4, hang, 4, [(2, 0), (0, 3), (3, 1)], 3)
# → True
```

```starter
def co_the_giong(n1: int, canh1: list[tuple[int, int]],
                 n2: int, canh2: list[tuple[int, int]],
                 so_vong: int) -> bool:
    ...
```

```tests
hang = [(0, 1), (1, 2), (2, 3)]
sao = [(0, 1), (0, 2), (0, 3)]
hai_tam_giac = [(0, 1), (1, 2), (2, 0), (3, 4), (4, 5), (5, 3)]
luc_giac = [(i, (i + 1) % 6) for i in range(6)]
nhanh_o_1 = [(0, 1), (1, 2), (2, 3), (3, 4), (1, 5)]
nhanh_o_2 = [(0, 1), (1, 2), (2, 3), (3, 4), (2, 5)]
case(co_the_giong, 4, hang, 4, sao, 1, expected=False, label="hàng và hình sao")
case(co_the_giong, 4, hang, 4, [(2, 0), (0, 3), (3, 1)], 3, expected=True, label="cùng một hàng, đánh số khác")
case(co_the_giong, 3, [], 4, [], 2, expected=False, label="số nút khác nhau")
case(co_the_giong, 6, hai_tam_giac, 6, luc_giac, 6, expected=True, label="hai tam giác và lục giác: phép thử bó tay")
case(co_the_giong, 6, nhanh_o_1, 6, nhanh_o_2, 1, expected=True, label="hai cây, một vòng chưa đủ", hidden=True)
case(co_the_giong, 6, nhanh_o_1, 6, nhanh_o_2, 2, expected=False, label="hai cây, hai vòng thì lộ", hidden=True)
```

```hint
Ghép hai đồ thị thành một đồ thị có $n_1 + n_2$ nút, cộng $n_1$ vào số thứ tự của các nút thuộc đồ thị thứ hai. Tô màu một lần cho cả hai thì bảng màu tự khắc dùng chung.
```

```hint
Khóa của một nút là `(màu cũ, tuple(sorted(màu các hàng xóm)))`. Dùng dict để đổi mỗi khóa thành một số: `bang.setdefault(khoa, len(bang))`.
```

````solution
```python
def co_the_giong(n1: int, canh1: list[tuple[int, int]],
                 n2: int, canh2: list[tuple[int, int]],
                 so_vong: int) -> bool:
    ke = [[] for _ in range(n1 + n2)]
    for u, v in canh1 + [(u + n1, v + n1) for u, v in canh2]:
        ke[u].append(v)
        ke[v].append(u)

    mau = [0] * (n1 + n2)
    for _ in range(so_vong):
        khoa = [(mau[v], tuple(sorted(mau[u] for u in ke[v])))
                for v in range(n1 + n2)]
        bang = {}  # mỗi khóa mới gặp nhận một số mới
        mau = [bang.setdefault(k, len(bang)) for k in khoa]
    return sorted(mau[:n1]) == sorted(mau[n1:])
```

Thay "màu" bằng "vector" và "tra bảng" bằng "mạng nơ-ron" thì đây chính là một GNN gộp bằng tổng. Hai tam giác và lục giác làm nó bó tay, vì đứng ở nút nào nhìn quanh cũng thấy y như nhau: ai cũng có hai hàng xóm, mà hàng xóm nào cũng có hai hàng xóm.

Hai cây ở test ẩn có cùng dãy bậc nên một vòng chưa đủ. Vòng thứ hai mới lộ ra: ở cây này, nút ba nhánh đứng cạnh hai chiếc lá, còn ở cây kia nó chỉ cạnh một chiếc.
````
