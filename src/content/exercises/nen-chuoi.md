---
title: Nén chuỗi lặp
level: vừa
track: python-co-ban
lesson: python-list-dict-chuoi
minutes: 15
source: String Compression <https://leetcode.com/problems/string-compression/>
---

Thay mỗi đoạn ký tự giống nhau liền kề bằng ký tự đó kèm số lần lặp. Lặp 1 lần thì không ghi số. Viết hàm `nen(s)`.

Ví dụ `nen("aaabccd")` trả về `"a3bc2d"`.

```starter
def nen(s: str) -> str:
    # Viết code của bạn ở đây
    ...
```

```tests
case(nen, "aaabccd", expected="a3bc2d")
case(nen, "abc", expected="abc")
case(nen, "", expected="")
case(nen, "zzzzzzzzzzzz", expected="z12")
case(nen, "aabaa", expected="a2ba2", hidden=True)
```

```hint
Đi từng ký tự, đếm số lần lặp. Khi ký tự đổi thì ghi đoạn cũ ra. Đoạn **cuối cùng** được ghi ra ở đâu?
```

````solution
```python
def nen(s: str) -> str:
    ket_qua = []
    i = 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1                          # j dừng ở đầu đoạn kế tiếp
        dai = j - i
        ket_qua.append(s[i] + (str(dai) if dai > 1 else ""))
        i = j
    return "".join(ket_qua)
```

Viết theo từng đoạn như trên thì đoạn cuối không cần xử lý riêng. Cách "ghi khi ký tự đổi" ngắn hơn một chút nhưng rất hay quên đoạn cuối.

Gom mảnh vào list rồi `join` một lần nhanh hơn nhiều so với cộng chuỗi trong vòng lặp, vì mỗi lần cộng Python phải chép lại cả chuỗi.
````
