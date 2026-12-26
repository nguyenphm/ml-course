---
title: Đường rẻ nhất qua bản đồ
level: vừa
track: thuat-toan
lesson: tu-duy-thuat-toan
minutes: 20
source: Minimum Path Sum <https://leetcode.com/problems/minimum-path-sum/>
---

Bản đồ là một bảng số, mỗi ô ghi phí đi qua ô đó. Bạn đứng ở góc trên bên trái, muốn tới góc dưới bên phải, mỗi bước chỉ đi **sang phải** hoặc **xuống dưới**.

Viết `phi_re_nhat(bang)` trả về tổng phí nhỏ nhất, tính cả ô đầu và ô cuối.

```example
phi_re_nhat([[1, 3, 1], [1, 5, 1], [4, 2, 1]])
# → 7
```

Đường rẻ nhất là 1, 3, 1, 1, 1. Ở ô đầu tiên, đi xuống trông có vẻ rẻ hơn (1 so với 3) nhưng về sau lại đắt.

```starter
def phi_re_nhat(bang: list[list[int]]) -> int:
    ...
```

```tests
case(phi_re_nhat, [[1, 3, 1], [1, 5, 1], [4, 2, 1]], expected=7)
case(phi_re_nhat, [[5]], expected=5, label="chỉ có một ô")
case(phi_re_nhat, [[1, 2, 3]], expected=6, label="chỉ có một hàng")
case(phi_re_nhat, [[1], [2], [3]], expected=6, label="chỉ có một cột")
case(phi_re_nhat, [[1, 9, 1], [1, 9, 1], [1, 1, 1]], expected=5)
case(phi_re_nhat, [[1] * 300 for _ in range(300)], expected=599, label="300 × 300", hidden=True)
```

```hint
Muốn vào ô `(i, j)` thì chỉ có thể tới từ ô bên trên hoặc ô bên trái. Nếu đã biết phí rẻ nhất tới hai ô đó, phí tới ô này là bao nhiêu?
```

```hint
Tính lần lượt từng hàng, từ trái sang. Ô ở hàng đầu và cột đầu chỉ có một đường tới.
```

````solution
```python
def phi_re_nhat(bang: list[list[int]]) -> int:
    vo_cuc = float("inf")
    re = [vo_cuc] * len(bang[0])   # phí tới từng cột của hàng vừa tính
    re[0] = 0
    for hang in bang:
        for j, phi in enumerate(hang):
            trai = re[j - 1] if j else vo_cuc
            re[j] = min(re[j], trai) + phi
    return re[-1]
```

`re[j]` lúc chưa sửa chính là phí tới ô bên trên, nên chỉ cần nhớ một hàng thay vì cả bảng.

Đi tham lam, lúc nào cũng chọn ô rẻ hơn trước mắt, thì sai ngay ở ví dụ đầu tiên. Quy hoạch động đúng vì nó không quyết định sớm: nó nhớ phí rẻ nhất tới **mọi** ô, rồi mới chọn ở cuối. Khoảng cách soạn thảo giữa hai từ, và việc khớp hai đoạn âm thanh nói nhanh chậm khác nhau, đều là đường rẻ nhất qua một bảng như thế này.
````
