---
title: Gọi lại khi API lỗi
level: vừa
track: mle
lesson: rag-va-ai-agent
minutes: 15
---

Viết `goi_lai(ham, so_lan, cho, ngu)` gọi `ham()` tối đa `so_lan` lần. Chỉ thử lại khi gặp `TimeoutError` hoặc `ConnectionError`. Sau lần lỗi thứ `i` (đếm từ 0) thì gọi `ngu(cho * 2**i)` rồi mới thử tiếp. Lần cuối vẫn lỗi thì ném đúng lỗi đó, không ngủ thêm. Lỗi loại khác thì ném ngay.

```example
loi, da_ngu = [TimeoutError(), ConnectionError()], []

def ham():
    if loi:                # hai lần gọi đầu bị lỗi
        raise loi.pop(0)
    return "ok"

goi_lai(ham, so_lan=4, cho=0.5, ngu=da_ngu.append)
# → "ok"

da_ngu
# → [0.5, 1.0]
```

```starter
def goi_lai(ham, so_lan: int, cho: float, ngu):
    ...
```

```tests
def kich_ban(loi, so_lan=4, cho=0.5):
    """loi: list lỗi lần lượt xảy ra, hết lỗi thì trả về 'ok'."""
    cac_loi, da_ngu, dem = list(loi), [], [0]
    def ham():
        dem[0] += 1
        if cac_loi: raise cac_loi.pop(0)
        return "ok"
    try: kq = goi_lai(ham, so_lan, cho, da_ngu.append)
    except Exception as e: kq = type(e).__name__
    return kq, dem[0], da_ngu
case(kich_ban, [], expected=("ok", 1, []), label="chạy được ngay")
case(kich_ban, [TimeoutError(), ConnectionError()], expected=("ok", 3, [0.5, 1.0]), label="lỗi hai lần rồi thành công")
case(kich_ban, [TimeoutError()] * 9, 3, expected=("TimeoutError", 3, [0.5, 1.0]), label="hết lượt thì ném lỗi, không ngủ thêm")
case(kich_ban, [ValueError()], expected=("ValueError", 1, []), label="lỗi do mình thì không thử lại")
case(kich_ban, [TimeoutError()], 1, expected=("TimeoutError", 1, []), hidden=True)
```

```hint
`for i in range(so_lan): try: return ham()`. Trong `except`, nếu là lần cuối thì `raise`.
```

````solution
```python
def goi_lai(ham, so_lan: int, cho: float, ngu):
    for i in range(so_lan):
        try:
            return ham()
        except (TimeoutError, ConnectionError):
            if i == so_lan - 1:
                raise
            ngu(cho * 2**i)
```

Ngoài đời người ta cộng thêm một khoảng ngẫu nhiên vào thời gian chờ. Nếu không, một nghìn máy cùng lỗi sẽ cùng thử lại đúng một lúc và đánh sập server lần nữa.
````
