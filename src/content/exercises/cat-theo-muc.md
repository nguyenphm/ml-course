---
title: Cắt tài liệu theo tiêu đề
level: vừa
track: mle
lesson: rag-nang-cao
minutes: 30
---

Cắt tài liệu theo số từ dễ làm một quy định đứt làm đôi. Tài liệu có tiêu đề thì nên cắt theo tiêu đề, và mỗi đoạn phải mang theo "địa chỉ" của nó. Viết `cat_theo_muc(md)` nhận một chuỗi Markdown, trả về list các tuple `(dia_chi, noi_dung)`:

- Dòng bắt đầu bằng `# `, `## `, `### `... là tiêu đề cấp 1, 2, 3... Mỗi tiêu đề mở một mục mới.
- `dia_chi` là các tiêu đề từ cấp cao nhất xuống mục hiện tại, nối bằng `" > "`. Gặp tiêu đề cấp $c$ thì bỏ mọi tiêu đề cũ có cấp lớn hơn hoặc bằng $c$.
- `noi_dung` là các dòng khác rỗng của mục, nối bằng một dấu cách. Mục không có nội dung thì bỏ qua.
- Chữ đứng trước tiêu đề đầu tiên có `dia_chi` là chuỗi rỗng.

```example
cat_theo_muc("# Đổi trả\n## Xe điện\nTrong 7 ngày.\nPin chưa sạc quá 10 lần.\n## Xe thường\nTrong 15 ngày.")
# → [("Đổi trả > Xe điện", "Trong 7 ngày. Pin chưa sạc quá 10 lần."), ("Đổi trả > Xe thường", "Trong 15 ngày.")]
```

```starter
def cat_theo_muc(md: str) -> list[tuple[str, str]]:
    ...
```

```tests
case(cat_theo_muc, "# Đổi trả\n## Xe điện\nTrong 7 ngày.\nPin chưa sạc quá 10 lần.\n## Xe thường\nTrong 15 ngày.", expected=[("Đổi trả > Xe điện", "Trong 7 ngày. Pin chưa sạc quá 10 lần."), ("Đổi trả > Xe thường", "Trong 15 ngày.")])
case(cat_theo_muc, "Lời nói đầu\n\n# A\nmột", expected=[("", "Lời nói đầu"), ("A", "một")], label="chữ trước tiêu đề đầu tiên")
case(cat_theo_muc, "# A\n## B\n### C\nsâu\n# D\nnông", expected=[("A > B > C", "sâu"), ("D", "nông")], label="nhảy từ cấp 3 về cấp 1")
case(cat_theo_muc, "# A\nmở đầu\n## B\nhai", expected=[("A", "mở đầu"), ("A > B", "hai")], label="mục cha cũng có nội dung riêng")
case(cat_theo_muc, "# A\n#không phải tiêu đề\n  \nxong", expected=[("A", "#không phải tiêu đề xong")], label="dấu thăng phải có dấu cách theo sau")
case(cat_theo_muc, "", expected=[], label="tài liệu rỗng")
case(cat_theo_muc, "### C\nx\n## B\ny\n### C2\nz", expected=[("C", "x"), ("B", "y"), ("B > C2", "z")], label="bắt đầu bằng tiêu đề cấp thấp", hidden=True)
```

```hint
Giữ một ngăn xếp các cặp `(cấp, tiêu đề)`. Gặp tiêu đề mới thì đẩy ra mọi phần tử có cấp lớn hơn hoặc bằng cấp mới, rồi mới đặt vào. `re.match(r"(#+) +(.*)", dong)` tách được cấp và tên.
```

````solution
```python
import re


def cat_theo_muc(md: str) -> list[tuple[str, str]]:
    ra: list[tuple[str, str]] = []
    duong: list[tuple[int, str]] = []
    dong_muc: list[str] = []

    def dong_lai() -> None:
        if dong_muc:
            ra.append((" > ".join(t for _, t in duong), " ".join(dong_muc)))
            dong_muc.clear()

    for dong in md.split("\n"):
        dong = dong.strip()
        tieu_de = re.match(r"(#+) +(.+)", dong)
        if tieu_de:
            dong_lai()
            cap = len(tieu_de[1])
            while duong and duong[-1][0] >= cap:
                duong.pop()
            duong.append((cap, tieu_de[2]))
        elif dong:
            dong_muc.append(dong)
    dong_lai()
    return ra
```

Khi tính vector, ghép cả `dia_chi` vào đầu đoạn. Câu "Trong 7 ngày." đứng một mình thì vô nghĩa, còn "Đổi trả > Xe điện. Trong 7 ngày." thì tìm được.
````
