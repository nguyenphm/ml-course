---
title: Dây chuyền bốn máy chạy xong lúc nào?
level: vừa
track: thuat-toan
lesson: huan-luyen-phan-tan
minutes: 20
---

Mô hình bị cắt thành nhiều chặng, mỗi máy giữ một chặng. Lô dữ liệu chia thành `m` phần nhỏ chạy nối đuôi nhau. Mỗi máy một lúc chỉ xử lý một phần, theo đúng thứ tự, và phần nào cũng phải đi qua các máy từ đầu tới cuối.

Viết `day_chuyen(giay, m)`:

- `giay`: danh sách thời gian mỗi máy cần cho một phần, có thể khác nhau.
- Trả về bộ `(tong, choi)`: lúc phần cuối cùng ra khỏi máy cuối, và tỉ lệ thời gian ngồi chơi tính trên mọi máy (0 tới 1).

```example
day_chuyen([2, 1, 1], 3)
# → (8, 0.5)
```

```starter
def day_chuyen(giay: list[float], m: int) -> tuple[float, float]:
    ...
```

```tests
case(day_chuyen, [2, 1, 1], 3, expected=(8, 0.5), tol=1e-9)
case(day_chuyen, [1, 1, 1, 1], 1, expected=(4, 0.75), tol=1e-9, label="không chia nhỏ: 3/4 thời gian là chờ")
case(day_chuyen, [1, 1, 1, 1], 4, expected=(7, 3 / 7), tol=1e-9, label="chia bốn phần")
case(day_chuyen, [1, 3, 1], 10, expected=(32, 1 - 50 / 96), tol=1e-9, label="máy giữa chậm, cả dây chuyền chờ nó")
case(day_chuyen, [5], 3, expected=(15, 0.0), tol=1e-9, label="chỉ một máy", hidden=True)
case(day_chuyen, [1, 1], 100, expected=(101, 1 - 200 / 202), tol=1e-9, label="chia thật nhỏ thì gần như không chờ", hidden=True)
```

```hint
Phần `i` bắt đầu ở máy `k` khi hai việc đã xong: phần `i` ra khỏi máy `k - 1`, và phần `i - 1` ra khỏi máy `k`.
```

```hint
Chỉ cần nhớ một danh sách: lúc rảnh của từng máy. Thời gian làm việc thật là `m * sum(giay)`, còn tổng thời gian có mặt là `len(giay) * tong`.
```

````solution
```python
def day_chuyen(giay: list[float], m: int) -> tuple[float, float]:
    ranh = [0.0] * len(giay)  # máy k rảnh từ lúc nào
    for _ in range(m):
        ra = 0.0  # phần này ra khỏi máy trước lúc nào
        for k, g in enumerate(giay):
            ra = ranh[k] = max(ranh[k], ra) + g
    tong = ranh[-1]
    return tong, 1 - m * sum(giay) / (len(giay) * tong)
```

Khi các chặng dài ngắn khác nhau, cả dây chuyền chạy theo nhịp của chặng chậm nhất. Vì vậy cắt mô hình cho các phần nặng bằng nhau quan trọng không kém việc chia lô.
````
