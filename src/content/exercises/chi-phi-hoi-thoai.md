---
title: Chi phí một cuộc trò chuyện
level: dễ
track: mle
lesson: prompt-va-llm-api
minutes: 15
---

Mỗi lượt trò chuyện gửi lại **toàn bộ** phần trước đó, nên tiền tăng nhanh hơn bạn nghĩ. Viết `chi_phi(huong_dan, luot, gia_vao, gia_ra)`:

- `huong_dan` là số token của tin `system`, có mặt trong mọi lần gọi.
- `luot` là list các cặp `(token khách gõ, token mô hình trả lời)`.
- `gia_vao`, `gia_ra` là giá cho một triệu token gửi vào và nhận về.

Lần gọi thứ $i$ gửi vào: hướng dẫn, mọi lượt trước đó (cả hai chiều), và câu khách vừa gõ. Trả về tổng tiền của cả cuộc trò chuyện.

```example
chi_phi(1000, [(100, 200), (100, 200)], 2.0, 10.0)
# → 0.009
```

Lần một gửi 1.100 token, lần hai gửi 1.400 token, nhận về tổng cộng 400 token.

```starter
def chi_phi(huong_dan: int, luot: list[tuple[int, int]],
            gia_vao: float, gia_ra: float) -> float:
    ...
```

```tests
case(chi_phi, 1000, [(100, 200), (100, 200)], 2.0, 10.0, expected=0.009, tol=1e-12)
case(chi_phi, 0, [(1_000_000, 0)], 3.0, 15.0, expected=3.0, tol=1e-9, label="một triệu token gửi vào")
case(chi_phi, 500, [], 3.0, 15.0, expected=0.0, tol=1e-12, label="chưa nói gì thì chưa tốn tiền")
case(chi_phi, 0, [(10, 10)] * 100, 1.0, 1.0, expected=0.101, tol=1e-9, label="100 lượt ngắn")
case(chi_phi, 2000, [(100, 300)] * 20, 2.0, 10.0, expected=0.296, tol=1e-9, label="20 lượt với hướng dẫn dài", hidden=True)
```

```hint
Giữ một biến `lich_su`, bắt đầu bằng `huong_dan`. Mỗi lượt cộng thêm cả câu khách gõ lẫn câu mô hình trả lời.
```

````solution
```python
def chi_phi(huong_dan: int, luot: list[tuple[int, int]],
            gia_vao: float, gia_ra: float) -> float:
    lich_su, vao, ra = huong_dan, 0, 0
    for khach, may in luot:
        vao += lich_su + khach
        ra += may
        lich_su += khach + may
    return (vao * gia_vao + ra * gia_ra) / 1_000_000
```

Ở test 20 lượt, tiền gửi vào là 0,236 đô la, nhiều gấp gần bốn lần tiền viết ra, dù mỗi chữ viết ra đắt gấp năm. Đó là lúc nên bật prompt caching.
````
