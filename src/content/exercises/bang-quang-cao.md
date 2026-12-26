---
title: Tấm quảng cáo lớn nhất
level: khó
track: thuat-toan
lesson: cau-truc-du-lieu
minutes: 40
source: Largest Rectangle in Histogram <https://leetcode.com/problems/largest-rectangle-in-histogram/>
---

Một dãy nhà liền vách, nhà nào cũng rộng 1 mét, `cao[i]` là chiều cao nhà thứ `i`. Bạn muốn treo một tấm quảng cáo **hình chữ nhật** lên mặt tiền: chân chạm đất, phủ qua một số nhà liên tiếp, và không được nhô cao hơn bất kỳ nhà nào nó phủ qua.

Viết `dien_tich(cao)` trả về diện tích lớn nhất có thể.

```example
dien_tich([3, 5, 4, 6, 2, 4])
# → 12
```

Có hai cách đạt 12: cao 4 mét phủ qua ba nhà 5, 4, 6, hoặc cao 2 mét phủ cả sáu nhà.

```starter
def dien_tich(cao: list[int]) -> int:
    ...
```

```tests
case(dien_tich, [3, 5, 4, 6, 2, 4], expected=12)
case(dien_tich, [4, 4, 4, 1, 9], expected=12, label="ba nhà bằng nhau")
case(dien_tich, [1, 2, 3, 4, 5], expected=9, label="cao dần")
case(dien_tich, [7], expected=7)
case(dien_tich, [2, 0, 2], expected=2, label="có bãi đất trống ở giữa")
case(dien_tich, [], expected=0, label="không có nhà nào", hidden=True)
case(dien_tich, list(range(1, 50001)) + list(range(50000, 0, -1)), expected=1250050000, label="100.000 nhà", hidden=True)
```

```hint
Tấm lớn nhất chắc chắn cao đúng bằng một nhà nào đó. Vậy với mỗi nhà, hỏi: tấm cao bằng nó thì kéo sang trái và sang phải được tới đâu? Tới nhà *thấp hơn* đầu tiên ở mỗi bên.
```

```hint
"Nhà thấp hơn đầu tiên bên phải" là việc của ngăn xếp đơn điệu: giữ các nhà có chiều cao tăng dần. Khi gặp nhà thấp hơn đỉnh, lấy đỉnh ra. Mép phải của nó là nhà hiện tại, mép trái là phần tử nằm ngay dưới nó trong ngăn xếp.
```

````solution
```python
def dien_tich(cao: list[int]) -> int:
    cho, tot_nhat = [], 0  # cho: vị trí các nhà, chiều cao tăng dần
    for i, h in enumerate([*cao, 0]):  # nhà ảo cao 0 để dọn sạch ngăn xếp
        while cho and cao[cho[-1]] >= h:
            chieu_cao = cao[cho.pop()]
            trai = cho[-1] + 1 if cho else 0
            tot_nhat = max(tot_nhat, chieu_cao * (i - trai))
        cho.append(i)
    return tot_nhat
```

Mỗi nhà vào ngăn xếp một lần, ra một lần, nên tổng cộng $O(n)$. Nhà ảo cao 0 ở cuối là một mẹo hay dùng: nó buộc mọi nhà còn sót phải được tính, khỏi phải viết thêm một vòng lặp dọn dẹp.

Đây là bài "khó" kinh điển. Lần đầu gặp mà không nghĩ ra thì hoàn toàn bình thường. Hãy chạy tay với ví dụ sáu nhà, ghi ngăn xếp ra giấy sau mỗi bước, rồi ba hôm nữa viết lại từ đầu.
````
