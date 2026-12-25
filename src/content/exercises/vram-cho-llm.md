---
title: Mô hình có vừa GPU không?
level: vừa
track: mle
lesson: serving-va-toi-uu-inference
minutes: 12
---

Viết `vram_gib(...)` tính GiB bộ nhớ ($1$ GiB $= 2^{30}$ byte) gồm trọng số và KV cache:

- trọng số: `so_tham_so * byte_trong_so`
- KV cache: `2 * so_lop * so_dau_kv * d_dau * so_token * so_nguoi * byte_kv`

```starter
def vram_gib(so_tham_so: float, byte_trong_so: float, so_lop: int,
             so_dau_kv: int, d_dau: int, so_token: int,
             so_nguoi: int, byte_kv: float = 2) -> float:
    ...
```

```tests
case(vram_gib, 2**30, 2, 1, 1, 1, 0, 1, expected=2.0)
case(vram_gib, 0, 2, 32, 8, 128, 8192, 1, expected=1.0, label="KV cache của 8.192 token, 8 đầu KV")
case(vram_gib, 8e9, 0.5, 32, 8, 128, 8192, 16, expected=8e9 * 0.5 / 2**30 + 16, label="8 tỉ tham số 4 bit, 16 người")
case(vram_gib, 0, 2, 32, 32, 128, 8192, 1, expected=4.0, label="32 đầu KV thì tốn gấp 4", hidden=True)
```

```hint
Số 2 đứng đầu công thức KV cache là vì phải lưu cả K lẫn V.
```

````solution
```python
def vram_gib(so_tham_so: float, byte_trong_so: float, so_lop: int,
             so_dau_kv: int, d_dau: int, so_token: int,
             so_nguoi: int, byte_kv: float = 2) -> float:
    trong_so = so_tham_so * byte_trong_so
    kv = 2 * so_lop * so_dau_kv * d_dau * so_token * so_nguoi * byte_kv
    return (trong_so + kv) / 2**30
```

Với 16 người dùng cùng lúc, KV cache tốn 16 GiB trong khi trọng số 4 bit chưa tới 4 GiB. Phục vụ nhiều người thì chính bộ nhớ đệm mới là thứ làm đầy GPU.
````
