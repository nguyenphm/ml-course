---
title: Dừng đúng lúc
level: dễ
track: deep-learning
lesson: huan-luyen-mang-sau
minutes: 15
---

**Early stopping**: sau mỗi vòng, chấm trên tập theo dõi. Nếu `kien_nhan` vòng liên tiếp không khá hơn thì dừng, rồi lấy lại trọng số của vòng tốt nhất.

Viết `dung(loss, kien_nhan, it_nhat)`: `loss` là danh sách loss theo dõi qua từng vòng. "Khá hơn" nghĩa là thấp hơn mức tốt nhất **quá** `it_nhat`. Trả về cặp `(vong_dung, vong_tot)`: vòng cuối cùng thực sự được chạy, và vòng tốt nhất, đều tính từ 0. Không bị dừng sớm thì `vong_dung` là vòng cuối của danh sách.

```example
dung([1.0, 0.8, 0.7, 0.72, 0.71, 0.69], 2, 0.0)
# → (4, 2)
```

Vòng 3 và 4 không vòng nào tốt hơn 0,7 nên dừng ở vòng 4. Vòng 5 vốn sẽ tốt hơn, nhưng ta không bao giờ biết.

```starter
def dung(loss: list[float], kien_nhan: int, it_nhat: float) -> tuple:
    ...
```

```tests
case(dung, [1.0, 0.8, 0.7, 0.72, 0.71, 0.69], 2, 0.0, expected=(4, 2))
case(dung, [1.0, 0.8, 0.7, 0.72, 0.71, 0.69], 3, 0.0, expected=(5, 5), label="kiên nhẫn thêm một vòng")
case(dung, [3.0, 2.0, 1.0], 1, 0.0, expected=(2, 2), label="lúc nào cũng khá lên")
case(dung, [1.0, 0.999, 0.998, 0.997], 2, 0.01, expected=(2, 0), label="khá lên quá ít thì không tính")
case(dung, [1.0, 1.0, 1.0], 2, 0.0, expected=(2, 0), label="bằng nhau không phải là khá hơn")
case(dung, [5.0], 3, 0.0, expected=(0, 0), label="chỉ có một vòng")
case(dung, [1.0, float("nan"), float("nan"), 0.5], 2, 0.0, expected=(2, 0), label="loss thành nan", hidden=True)
```

```hint
Giữ ba thứ: loss tốt nhất, vòng tốt nhất, và số vòng liên tiếp chưa khá hơn. Khá hơn thì đặt bộ đếm về 0.
```

```hint
So sánh với `nan` luôn cho `False`. Viết điều kiện theo hướng `if l < tot - it_nhat` thì `nan` tự rơi vào nhánh "không khá hơn".
```

````solution
```python
def dung(loss: list[float], kien_nhan: int, it_nhat: float) -> tuple:
    tot, vong_tot, cho = float("inf"), 0, 0
    for vong, l in enumerate(loss):
        if l < tot - it_nhat:
            tot, vong_tot, cho = l, vong, 0
        else:
            cho += 1
            if cho == kien_nhan:
                return vong, vong_tot
    return len(loss) - 1, vong_tot
```

Quên lưu trọng số của `vong_tot` là lỗi hay gặp nhất: dừng đúng lúc rồi nhưng lại đem dùng mô hình của vòng cuối, vốn đã tệ đi `kien_nhan` vòng.

Con số tốt nhất trên tập theo dõi cũng hơi đẹp hơn thật, vì ta đã *chọn* nó trong nhiều vòng. Báo cáo cuối cùng phải lấy từ tập test.
````
