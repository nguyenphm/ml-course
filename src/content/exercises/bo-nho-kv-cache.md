---
title: Bộ nhớ của KV cache
level: dễ
track: deep-learning
lesson: llm-hien-dai
minutes: 15
---

Trước khi thuê GPU, bạn cần biết mỗi cuộc trò chuyện ngốn bao nhiêu bộ nhớ. Viết hai hàm:

- `kv_gb(L, h_kv, d_k, T, so_byte=2)`: số GB mà KV cache chiếm sau `T` token. Mỗi lớp giữ một vector key và một vector value dài `d_k` cho mỗi đầu trong `h_kv` đầu. Mỗi con số tốn `so_byte` byte, 1 GB là $10^9$ byte.
- `do_dai_toi_da(gb, L, h_kv, d_k, so_byte=2)`: số token nhiều nhất (số nguyên) mà KV cache vẫn nằm gọn trong `gb` GB.

```example
kv_gb(32, 32, 128, 8000)
# → 4.194304
do_dai_toi_da(4, 32, 8, 128)
# → 30517
```

```starter
def kv_gb(L: int, h_kv: int, d_k: int, T: int, so_byte: float = 2) -> float:
    ...


def do_dai_toi_da(gb: float, L: int, h_kv: int, d_k: int,
                  so_byte: float = 2) -> int:
    ...
```

```tests
case(kv_gb, 32, 32, 128, 8000, expected=4.194304, tol=1e-9)
case(kv_gb, 32, 8, 128, 8000, expected=1.048576, tol=1e-9, label="GQA 8 đầu nhỏ đi bốn lần")
case(kv_gb, 36, 8, 128, 16000, kwargs={"so_byte": 1}, expected=1.179648, tol=1e-9, label="nén còn 1 byte mỗi số")
case(do_dai_toi_da, 4, 32, 8, 128, expected=30517)
case(do_dai_toi_da, 0.001, 2, 1, 250, expected=500, label="vừa khít thì vẫn tính")
case(do_dai_toi_da, 0, 32, 8, 128, expected=0, label="không còn chỗ trống")
case(do_dai_toi_da, 21.5, 36, 8, 128, expected=145806, label="GPU 24 GB sau khi nạp Qwen3 4B", hidden=True)
```

```hint
Tính trước số byte cho **một** token: hai loại vector, nhân số lớp, nhân số đầu, nhân độ dài, nhân số byte. Hàm thứ hai là phép chia lấy phần nguyên cho con số đó.
```

````solution
```python
def kv_gb(L: int, h_kv: int, d_k: int, T: int, so_byte: float = 2) -> float:
    return 2 * L * h_kv * d_k * so_byte * T / 1e9


def do_dai_toi_da(gb: float, L: int, h_kv: int, d_k: int,
                  so_byte: float = 2) -> int:
    mot_token = 2 * L * h_kv * d_k * so_byte
    return int(gb * 1e9 / mot_token)
```

Con số này là cho **một** cuộc trò chuyện. Mười khách cùng lúc thì nhân mười, trừ khi họ có chung phần đầu prompt và phần mềm phục vụ biết dùng chung phần đó.
````
