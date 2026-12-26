---
title: Xe nhỏ nhất chở kịp
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 25
source: Capacity To Ship Packages Within D Days <https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/>
---

Kho có một dãy kiện hàng, kiện thứ `i` nặng `kien[i]` cân. Mỗi ngày một chuyến xe, bốc hàng **theo đúng thứ tự trong dãy** cho tới khi kiện tiếp theo làm quá tải thì để sang hôm sau. Bạn muốn chở hết trong nhiều nhất `ngay` ngày.

Viết `xe_nho_nhat(kien, ngay)` trả về tải trọng nhỏ nhất mà chiếc xe phải có.

```example
xe_nho_nhat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5)
# → 15
```

Xe 15 cân: ngày đầu chở 1 tới 5, rồi 6 và 7, rồi 8, rồi 9, rồi 10. Xe 14 cân thì ngày đầu chỉ được 1 tới 4, và phải mất 6 ngày.

```starter
def xe_nho_nhat(kien: list[int], ngay: int) -> int:
    ...
```

```tests
case(xe_nho_nhat, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5, expected=15)
case(xe_nho_nhat, [3, 2, 2, 4, 1, 4], 3, expected=6)
case(xe_nho_nhat, [1, 2, 3, 1, 1], 4, expected=3)
case(xe_nho_nhat, [7, 7, 7], 1, expected=21, label="chỉ có một ngày")
case(xe_nho_nhat, [9, 1, 1], 10, expected=9, label="nhiều ngày hơn kiện")
case(xe_nho_nhat, [10**9] * 50_000, 100, expected=500 * 10**9, label="50.000 kiện rất nặng", hidden=True)
case(xe_nho_nhat, [i % 97 + 1 for i in range(100_000)], 1000, expected=4934, label="100.000 kiện", hidden=True)
```

```hint
Tìm thẳng đáp án thì khó, nhưng **kiểm tra** một đáp án thì dễ: cho trước tải trọng, bốc hàng thử một lượt là biết mất mấy ngày.
```

```hint
Xe to hơn thì không bao giờ mất nhiều ngày hơn. Vậy dãy câu trả lời "có kịp không?" theo tải trọng có dạng sai, sai, sai, đúng, đúng. Tìm chỗ đổi từ sai sang đúng là việc của tìm kiếm nhị phân.
```

```hint
Khoảng cần tìm: ít nhất phải chở nổi kiện nặng nhất, nhiều nhất là chở hết trong một chuyến. Tức là từ `max(kien)` tới `sum(kien)`.
```

````solution
```python
def so_ngay(kien: list[int], tai: int) -> int:
    ngay, dang_cho = 1, 0
    for k in kien:
        if dang_cho + k > tai:
            ngay, dang_cho = ngay + 1, 0
        dang_cho += k
    return ngay


def xe_nho_nhat(kien: list[int], ngay: int) -> int:
    thap, cao = max(kien), sum(kien)
    while thap < cao:
        giua = (thap + cao) // 2
        if so_ngay(kien, giua) <= ngay:
            cao = giua          # xe này đủ, thử xe nhỏ hơn
        else:
            thap = giua + 1     # xe này thiếu, phải to hơn
    return thap
```

Chiêu này tên là **tìm kiếm nhị phân trên đáp án**. Dấu hiệu nhận ra nó: đề hỏi "nhỏ nhất sao cho được" hoặc "lớn nhất mà vẫn được", và kiểm tra một con số cụ thể thì dễ. Thời gian là $O(n \log S)$ với $S$ là tổng cân nặng, nên dù tổng lên tới 50 nghìn tỉ cũng chỉ thử khoảng 46 lần.

Trong nghề, bạn sẽ gặp lại nó khi tìm batch size lớn nhất còn vừa GPU, hoặc số máy ít nhất còn giữ được độ trễ.
````
