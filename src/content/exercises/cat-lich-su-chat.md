---
title: Cắt bớt lịch sử trò chuyện
level: vừa
track: mle
lesson: prompt-va-llm-api
minutes: 20
---

Mô hình không nhớ gì giữa hai lần gọi, nên app phải gửi lại lịch sử. Lịch sử dài quá thì phải bỏ bớt phần cũ. Viết `cat_lich_su(tin, ngan_sach)`:

- `tin` là list các dict `{"role": ..., "token": số token}` theo thứ tự thời gian.
- Nếu tin đầu tiên có vai `"system"` thì luôn giữ nó.
- Trong các tin còn lại, giữ một đoạn **liền nhau ở cuối**, dài nhất có thể, sao cho tổng token (tính cả tin `system`) không vượt `ngan_sach`.
- Đoạn được giữ phải bắt đầu bằng vai `"user"`. Nếu đang bắt đầu bằng `"assistant"` thì bỏ tiếp cho tới khi gặp `"user"`.

Trả về list các tin được giữ. Không sửa `tin`.

```example
tin = [{"role": "system", "token": 50}, {"role": "user", "token": 30}, {"role": "assistant", "token": 40}, {"role": "user", "token": 20}]
cat_lich_su(tin, 115)
# → [{"role": "system", "token": 50}, {"role": "user", "token": 20}]
```

Ngân sách 115 đủ cho cả tin `assistant` 40 token, nhưng khi đó cuộc trò chuyện mở đầu bằng lời mô hình, nên phải bỏ luôn tin đó.

```starter
def cat_lich_su(tin: list[dict], ngan_sach: int) -> list[dict]:
    ...
```

```tests
S = {"role": "system", "token": 50}
U = lambda t: {"role": "user", "token": t}
A = lambda t: {"role": "assistant", "token": t}
case(cat_lich_su, [S, U(30), A(40), U(20)], 115, expected=[S, U(20)])
case(cat_lich_su, [S, U(30), A(40), U(20)], 140, expected=[S, U(30), A(40), U(20)], label="vừa khít thì giữ hết")
case(cat_lich_su, [S, U(30), A(40), U(20)], 139, expected=[S, U(20)], label="thiếu 1 token")
case(cat_lich_su, [U(10), A(10), U(10), A(10), U(10)], 30, expected=[U(10), A(10), U(10)], label="không có tin system")
case(cat_lich_su, [S, U(500)], 100, expected=[S], label="tin cuối quá dài")
case(cat_lich_su, [U(5), A(100), U(5)], 12, expected=[U(5)], label="không được nhảy qua tin ở giữa", hidden=True)
case(cat_lich_su, [], 10, expected=[], label="chưa có tin nào", hidden=True)
```

```hint
Tách phần `system` ra trước rồi trừ vào ngân sách. Sau đó đi từ cuối lên, dừng ngay khi tin tiếp theo không còn vừa.
```

````solution
```python
def cat_lich_su(tin: list[dict], ngan_sach: int) -> list[dict]:
    dau = tin[:1] if tin and tin[0]["role"] == "system" else []
    than = tin[len(dau):]
    con = ngan_sach - sum(t["token"] for t in dau)
    i = len(than)
    while i > 0 and than[i - 1]["token"] <= con:
        i -= 1
        con -= than[i]["token"]
    while i < len(than) and than[i]["role"] != "user":
        i += 1
    return dau + than[i:]
```

Cách này đơn giản nhưng quên sạch phần đầu. Nhiều app nhờ chính mô hình tóm tắt phần cũ thành vài câu, rồi gửi bản tóm tắt đó thay cho các tin đã bỏ.
````
