---
title: Chấm đáp số của LLM
level: vừa
track: mle
lesson: can-chinh-va-suy-luan
minutes: 25
---

Muốn LLM tự luyện toán, bạn cần một bộ chấm đọc được đáp số nằm trong câu trả lời. Viết `lay_dap_so(van_ban)` trả về một số `float`, hoặc `None` nếu không có số nào:

1. Nếu có cụm "đáp số" (không phân biệt hoa thường), lấy **số đầu tiên** nằm sau lần xuất hiện **cuối cùng** của cụm đó. Nếu sau cụm đó không có số nào thì trả về `None`.
2. Nếu không có cụm đó, lấy **số cuối cùng** trong cả văn bản.
3. Số viết theo kiểu Việt Nam: dấu chấm theo sau bởi đúng ba chữ số là dấu phân cách hàng nghìn, dấu phẩy là dấu thập phân. Dấu chấm trong các trường hợp khác là dấu thập phân kiểu Anh, ví dụ `3.5`. Số có thể âm.

```example
lay_dap_so("2 x 35 = 70. Đáp số: 1.250.000 đồng")
# → 1250000.0
lay_dap_so("Vậy còn 5 bạn trên xe")
# → 5.0
```

```starter
def lay_dap_so(van_ban: str) -> float | None:
    ...
```

```tests
case(lay_dap_so, "2 x 35 = 70. Đáp số: 1.250.000 đồng", expected=1250000.0)
case(lay_dap_so, "Vậy còn 5 bạn trên xe", expected=5.0)
case(lay_dap_so, "**Đáp số: 12,5** kg", expected=12.5, label="dấu phẩy thập phân, có định dạng Markdown")
case(lay_dap_so, "đáp số: 3.5", expected=3.5, label="dấu chấm kiểu Anh")
case(lay_dap_so, "Đáp số: 10\nKhoan, mình tính nhầm.\nĐáp số: 12 (vì 3 x 4)", expected=12.0, label="sửa lại đáp số ở cuối")
case(lay_dap_so, "Có 24 bạn, mỗi bàn 4 bạn thì cần 6 bàn", expected=6.0, label="lấy số cuối cùng")
case(lay_dap_so, "Nhiệt độ là: Đáp số: -3 độ", expected=-3.0, label="số âm")
case(lay_dap_so, "Mình không biết", expected=None, label="không có số nào")
case(lay_dap_so, "Có 7 quả. Đáp số: không xác định", expected=None, label="có cụm đáp số mà không có số", hidden=True)
case(lay_dap_so, "Đáp số: 1.234.567,89 đồng", expected=1234567.89, label="vừa hàng nghìn vừa thập phân", hidden=True)
case(lay_dap_so, "Đáp số: 2.5000", expected=2.5, label="chấm theo sau bởi bốn chữ số", hidden=True)
```

```hint
Dùng một biểu thức chính quy hai nhánh nối bằng `|`: nhánh đầu cho số có dấu phân cách hàng nghìn, nhánh sau cho số thường. Đặt `(?!\d)` sau nhóm hàng nghìn để `2.5000` không bị hiểu nhầm.
```

````solution
```python
import re

SO = re.compile(r"-?\d{1,3}(?:\.\d{3})+(?!\d)(?:,\d+)?|-?\d+(?:[.,]\d+)?")


def doi(chu: str) -> float:
    if re.fullmatch(r"-?\d{1,3}(\.\d{3})+(,\d+)?", chu):
        chu = chu.replace(".", "")
    return float(chu.replace(",", "."))


def lay_dap_so(van_ban: str) -> float | None:
    vi_tri = van_ban.lower().rfind("đáp số")
    if vi_tri >= 0:
        so = SO.search(van_ban, vi_tri)
        return doi(so.group()) if so else None
    tat_ca = SO.findall(van_ban)
    return doi(tat_ca[-1]) if tat_ca else None
```

Bộ chấm sai thì mô hình học sai theo. Trước khi dùng nó làm phần thưởng, hãy chạy trên vài trăm câu trả lời thật rồi đọc những câu nó chấm khác với bạn.
````
