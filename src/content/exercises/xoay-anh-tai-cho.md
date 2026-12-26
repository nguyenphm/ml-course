---
title: Xoay ảnh ngay tại chỗ
level: vừa
track: thuat-toan
lesson: numpy-va-vectorization
minutes: 15
source: Rotate Image <https://leetcode.com/problems/rotate-image/>
---

Ảnh vuông `n × n` lưu dưới dạng danh sách các hàng. Hãy xoay ảnh 90 độ theo chiều kim đồng hồ **ngay trên chính danh sách đó**, không tạo ảnh thứ hai.

Viết `xoay(anh)` sửa thẳng vào `anh`, không trả về gì.

```example
xoay([[1, 2], [3, 4]])
# → None
```

Sau lời gọi, `[[1, 2], [3, 4]]` trở thành `[[3, 1], [4, 2]]`: cột trái đọc từ dưới lên trở thành hàng đầu.

```starter
def xoay(anh: list[list[int]]) -> None:
    ...
```

```tests
case(xoay, [[1, 2], [3, 4]], expected=[[3, 1], [4, 2]], inplace=True)
case(xoay, [[1, 2, 3], [4, 5, 6], [7, 8, 9]], expected=[[7, 4, 1], [8, 5, 2], [9, 6, 3]], inplace=True)
case(xoay, [[5]], expected=[[5]], inplace=True, label="ảnh một điểm")
case(xoay, [[i * 400 + j for j in range(400)] for i in range(400)], expected=[[(399 - j) * 400 + i for j in range(400)] for i in range(400)], inplace=True, label="400 × 400", hidden=True)
```

```hint
Lấy một tờ giấy, viết số vào bốn góc rồi thử: lật ngược trên xuống dưới, sau đó lật qua đường chéo. Kết quả là gì?
```

```hint
Lật trên xuống dưới: `anh.reverse()`. Lật qua đường chéo: đổi chỗ `anh[i][j]` với `anh[j][i]`, chỉ làm với `j > i`, nếu không thì đổi hai lần lại về như cũ.
```

````solution
```python
def xoay(anh: list[list[int]]) -> None:
    anh.reverse()                       # hàng cuối lên đầu
    n = len(anh)
    for i in range(n):
        for j in range(i + 1, n):       # chỉ nửa trên đường chéo
            anh[i][j], anh[j][i] = anh[j][i], anh[i][j]
```

Một phép xoay bằng hai phép lật. Trong đại số tuyến tính cũng vậy: tích của hai [phép phản xạ](/lesson/bien-doi-tuyen-tinh-va-eigenvector) là một phép quay.

NumPy có sẵn `np.rot90(anh, -1)`. Nó còn nhanh hơn nhiều vì không chép số nào cả, chỉ đổi cách đọc bộ nhớ, giống như chuyển vị.
````
