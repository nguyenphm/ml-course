---
title: Khởi hành từ trạm xăng nào?
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 20
source: Gas Station <https://leetcode.com/problems/gas-station/>
---

Có `n` trạm xăng trên một con đường vòng tròn. Trạm `i` cho bạn `xang[i]` lít, và đi từ trạm `i` sang trạm kế tiếp tốn `ton[i]` lít. Xe xuất phát với bình rỗng, tại một trạm do bạn chọn.

Viết `tram_dau(xang, ton)` trả về chỉ số trạm **nhỏ nhất** mà xuất phát từ đó đi được trọn một vòng. Không có trạm nào thì trả về `-1`.

```example
tram_dau([1, 2, 3, 4, 5], [3, 4, 5, 1, 2])
# → 3
```

```starter
def tram_dau(xang: list[int], ton: list[int]) -> int:
    ...
```

```tests
case(tram_dau, [1, 2, 3, 4, 5], [3, 4, 5, 1, 2], expected=3)
case(tram_dau, [2, 3, 4], [3, 4, 3], expected=-1, label="tổng xăng không đủ")
case(tram_dau, [5], [4], expected=0, label="chỉ có một trạm")
case(tram_dau, [2, 2], [2, 2], expected=0, label="vừa khít")
case(tram_dau, [0, 0, 9], [1, 1, 1], expected=2)
case(tram_dau, [0] * 99_999 + [100_000], [1] * 100_000, expected=99_999, label="100.000 trạm", hidden=True)
```

```hint
Nếu tổng xăng ít hơn tổng tiêu hao thì chắc chắn không đi được. Ngược lại, luôn có ít nhất một trạm đi được.
```

```hint
Xuất phát từ trạm `a`, chạy tới trạm `b` thì hết xăng. Liệu xuất phát từ một trạm nằm giữa `a` và `b` có khá hơn không? Lúc đi qua trạm đó, xe xuất phát từ `a` còn xăng hay hết?
```

````solution
```python
def tram_dau(xang: list[int], ton: list[int]) -> int:
    if sum(xang) < sum(ton):
        return -1
    dau, binh = 0, 0
    for i in range(len(xang)):
        binh += xang[i] - ton[i]
        if binh < 0:                # chết máy trước khi tới trạm i + 1
            dau, binh = i + 1, 0    # bỏ qua luôn mọi trạm từ dau tới i
    return dau
```

Mấu chốt là bước nhảy. Xe đi từ `a` tới mọi trạm ở giữa đều còn xăng, tức là *có lợi hơn hoặc bằng* so với bắt đầu tại đó với bình rỗng. Vậy mà nó vẫn chết máy ở `b`, nên các trạm ở giữa cũng thế. Nhờ vậy chỉ cần đi một lượt, $O(n)$.

Cách làm này là **tham lam**: gặp đâu quyết ngay ở đó, không quay lại. Ở đây nó đúng, vì ta vừa giải thích được tại sao bỏ qua các trạm ở giữa mà không hối hận. Khi chưa giải thích được như vậy, hãy thử so nó với cách vét cạn trên vài nghìn đề nhỏ sinh ngẫu nhiên, như trong bài [Gỡ lỗi và kiểm thử](/lesson/go-loi-va-kiem-thu).
````
