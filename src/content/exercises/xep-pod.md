---
title: Xếp pod lên ít máy nhất có thể
level: vừa
track: thuat-toan
lesson: docker-cloud-kubernetes
minutes: 25
---

Mỗi pod cần một lượng bộ nhớ, mỗi máy có sức chứa như nhau. Viết `so_may(pod, suc_chua)` trả về **số máy ít nhất** đủ chứa hết các pod.

- `pod`: danh sách số nguyên dương, tối đa 12 pod. Một pod không chia ra hai máy được.
- Có pod nào to hơn `suc_chua` thì trả về `-1`. Không có pod nào thì trả về `0`.
- Cách "to trước, vừa đâu nhét đó" chạy nhanh nhưng không phải lúc nào cũng cho số nhỏ nhất. Bài này cần đáp án chính xác.

```example
so_may([4, 4, 4, 3, 3, 3, 3], 12)
# → 2
```

```starter
def so_may(pod: list[int], suc_chua: int) -> int:
    ...
```

```tests
case(so_may, [4, 4, 4, 3, 3, 3, 3], 12, expected=2)
case(so_may, [6, 5, 5, 4, 4, 3, 3], 10, expected=3, label="vừa khít")
case(so_may, [5, 4, 4, 3, 2, 2], 10, expected=2, label="phải ghép khéo: 5 + 3 + 2 và 4 + 4 + 2")
case(so_may, [11, 2], 10, expected=-1, label="có pod to hơn cả máy")
case(so_may, [], 10, expected=0, label="không có pod")
case(so_may, [7, 7, 7], 10, expected=3, label="không ghép được cặp nào", hidden=True)
case(so_may, [6, 6, 5, 5, 5, 4, 4, 3, 2, 2, 2, 1], 15, expected=3, label="12 pod", hidden=True)
case(so_may, [7, 6, 5, 4, 4, 4], 15, expected=2, label="to trước nhét liền sẽ ra 3 máy", hidden=True)
```

```hint
Quay lui: xếp từng pod, mỗi lần thử nhét vào từng máy đang mở, rồi thử mở máy mới. Bỏ nhánh khi số máy đã bằng hoặc vượt kết quả tốt nhất.
```

```hint
Sắp pod to trước và bỏ qua những máy có chỗ trống giống hệt nhau thì ít nhánh hơn rất nhiều. Cách khác: quy hoạch động trên tập con, trạng thái là tập pod đã xếp.
```

````solution
```python
def so_may(pod: list[int], suc_chua: int) -> int:
    if any(p > suc_chua for p in pod):
        return -1
    pod = sorted(pod, reverse=True)
    tot_nhat = len(pod)

    def xep(i: int, trong: list[int]) -> None:
        nonlocal tot_nhat
        if len(trong) >= tot_nhat:
            return
        if i == len(pod):
            tot_nhat = len(trong)
            return
        for cho in sorted(set(trong)):  # máy trống giống nhau: thử một lần
            if cho >= pod[i]:
                j = trong.index(cho)
                trong[j] -= pod[i]
                xep(i + 1, trong)
                trong[j] += pod[i]
        trong.append(suc_chua - pod[i])
        xep(i + 1, trong)
        trong.pop()

    xep(0, [])
    return tot_nhat
```

Đây là bin packing, bài toán chưa ai biết cách giải nhanh cho mọi trường hợp. Với vài chục pod trở lên, các hệ thống thật chấp nhận kết quả gần đúng: "to trước, vừa đâu nhét đó" dùng nhiều nhất khoảng 22% số máy hơn mức tốt nhất.
````
