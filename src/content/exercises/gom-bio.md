---
title: Gom nhãn BIO thành thực thể
level: vừa
track: deep-learning
lesson: bert-va-hugging-face
minutes: 20
---

Mô hình nhận diện thực thể trả về một nhãn cho mỗi từ: `B-X` mở đầu thực thể loại `X`, `I-X` nối tiếp, `O` là ngoài. Viết `gom_bio(tu, nhan)` trả về list các cặp `(loại, cụm từ)` theo thứ tự xuất hiện, các từ trong cụm nối bằng dấu cách.

Mô hình thỉnh thoảng cho ra nhãn không hợp lệ, ví dụ `I-LOC` đứng ngay sau `O` hoặc sau `B-PER`. Khi đó coi `I-` như `B-`: nó mở một thực thể mới.

```example
gom_bio(["Lan", "ở", "Đà", "Nẵng"], ["B-PER", "O", "B-LOC", "I-LOC"])
# → [("PER", "Lan"), ("LOC", "Đà Nẵng")]
```

```starter
def gom_bio(tu: list[str], nhan: list[str]) -> list[tuple[str, str]]:
    ...
```

```tests
case(gom_bio, ["Lan", "ở", "Đà", "Nẵng"], ["B-PER", "O", "B-LOC", "I-LOC"], expected=[("PER", "Lan"), ("LOC", "Đà Nẵng")])
case(gom_bio, ["gặp", "Lan", "Hùng"], ["O", "B-PER", "B-PER"], expected=[("PER", "Lan"), ("PER", "Hùng")], label="hai tên đứng sát nhau")
case(gom_bio, ["ở", "Huế", "đẹp"], ["O", "I-LOC", "O"], expected=[("LOC", "Huế")], label="I- không có B- phía trước")
case(gom_bio, ["Nam", "Hà", "Nội"], ["B-PER", "I-LOC", "I-LOC"], expected=[("PER", "Nam"), ("LOC", "Hà Nội")], label="I- khác loại với cụm trước")
case(gom_bio, ["đi", "ngủ"], ["O", "O"], expected=[], label="không có thực thể nào")
case(gom_bio, [], [], expected=[], label="câu rỗng")
case(gom_bio, ["A", "B", "C", "D"], ["B-ORG", "I-ORG", "I-ORG", "B-ORG"], expected=[("ORG", "A B C"), ("ORG", "D")], label="cụm chạm cuối câu", hidden=True)
```

```hint
Giữ biến `loai` là loại của cụm đang mở, rỗng nếu không có cụm nào. Nhãn `I-X` chỉ nối vào cụm cũ khi `loai == X`.
```

````solution
```python
def gom_bio(tu: list[str], nhan: list[str]) -> list[tuple[str, str]]:
    ra: list[tuple[str, list[str]]] = []
    loai = ""
    for w, n in zip(tu, nhan):
        if n == "O":
            loai = ""
        elif n[:2] == "I-" and n[2:] == loai:
            ra[-1][1].append(w)
        else:
            loai = n[2:]
            ra.append((loai, [w]))
    return [(x, " ".join(cum)) for x, cum in ra]
```

Từ đây tính F1 theo thực thể chỉ là so hai tập hợp. Trong thực tế một từ còn bị cắt thành nhiều token, và người ta thường chỉ lấy nhãn của token đầu tiên trong từ.
````
