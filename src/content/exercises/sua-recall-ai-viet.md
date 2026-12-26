---
title: Sửa hàm recall do AI viết
level: vừa
track: mle
lesson: phong-van-va-xin-viec
minutes: 20
---

Bạn nhờ một trợ lý AI viết hàm tính **recall@k**: trong những món người dùng thật sự thích, có bao nhiêu phần nằm trong `k` gợi ý đầu. Nó đưa bạn đoạn code có sẵn trong khung soạn thảo. Chạy được, trông gọn, và **có ba lỗi**.

Sửa hàm `recall_tai_k(goi_y, thich, k)` cho đúng:

- `goi_y`: danh sách mã món theo thứ tự gợi ý. Danh sách thật đôi khi **lặp lại** một món, món lặp chỉ được tính một lần.
- `thich`: danh sách mã món người dùng thích, không trùng nhau.
- Mẫu số là số món người dùng thích.
- Người dùng không thích món nào thì trả về `None`, để bên ngoài biết mà bỏ người này ra khỏi trung bình.

```example
recall_tai_k(["phở", "bún", "chè"], ["phở", "chè", "nem", "xôi"], 3)
# → 0.5
recall_tai_k(["phở", "phở", "bún"], ["phở", "nem"], 2)
# → 0.5
```

```starter
def recall_tai_k(goi_y: list[str], thich: list[str],
                 k: int) -> float | None:
    """Tính recall@k cho một người dùng."""
    trung = sum(1 for mon in goi_y[:k] if mon in thich)
    return trung / k
```

```tests
case(recall_tai_k, ["phở", "bún", "chè"], ["phở", "chè", "nem", "xôi"], 3, expected=0.5)
case(recall_tai_k, ["phở", "phở", "bún"], ["phở", "nem"], 2, expected=0.5, label="món lặp chỉ tính một lần")
case(recall_tai_k, ["phở", "bún"], [], 2, expected=None, label="không thích món nào")
case(recall_tai_k, ["chè"], ["chè"], 5, expected=1.0, label="ít gợi ý hơn k")
case(recall_tai_k, ["a", "b", "c", "d"], ["d"], 3, expected=0.0, label="món đúng nằm ngoài k", hidden=True)
case(recall_tai_k, [], ["a"], 3, expected=0.0, label="không có gợi ý nào", hidden=True)
```

```hint
Chia cho `k` thì ra precision@k. Recall hỏi: trong số món *người dùng thích*, bắt được bao nhiêu?
```

```hint
Hai món phở đứng đầu danh sách: `sum` đếm hai lần. Đổi cả hai bên thành `set` rồi lấy phần giao.
```

````solution
```python
def recall_tai_k(goi_y: list[str], thich: list[str],
                 k: int) -> float | None:
    """Tính recall@k cho một người dùng."""
    if not thich:
        return None
    return len(set(goi_y[:k]) & set(thich)) / len(thich)
```

Ba lỗi của bản gốc: chia cho `k` nên thật ra là precision, đếm món lặp nhiều lần nên có thể vượt quá 100%, và coi người không thích món nào là 0 điểm, kéo trung bình xuống oan. Không lỗi nào làm chương trình dừng lại, nên phải đọc và thử bằng ví dụ tự tính tay.
````
