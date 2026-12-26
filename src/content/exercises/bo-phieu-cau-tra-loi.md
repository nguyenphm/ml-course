---
title: Hỏi nhiều lần rồi bỏ phiếu
level: dễ
track: mle
lesson: prompt-va-llm-api
minutes: 15
---

**Self-consistency**: hỏi mô hình cùng một bài toán nhiều lần, rồi lấy đáp số được nhiều phiếu nhất. Viết `bo_phieu(tra_loi)`:

- `tra_loi` là list các chuỗi, mỗi chuỗi là một lời giải dài. Đáp số là **số cuối cùng** xuất hiện trong chuỗi, có thể có dấu trừ và phần thập phân viết bằng dấu chấm, ví dụ `-3.5`.
- Chuỗi không có số nào thì bỏ qua.
- Trả về cặp `(đáp số, tỉ lệ phiếu)`. Tỉ lệ tính trên số chuỗi **có** đáp số. Bằng phiếu thì lấy đáp số xuất hiện sớm hơn trong list. Không có phiếu nào thì trả về `None`.

```example
bo_phieu(["3 thùng, mỗi thùng 12 là 36", "Đáp số: 36", "là 32"])
# → (36.0, 0.6666666666666666)
```

```starter
def bo_phieu(tra_loi: list[str]) -> tuple[float, float] | None:
    ...
```

```tests
case(bo_phieu, ["3 thùng, mỗi thùng 12 là 36", "Đáp số: 36", "là 32"], expected=(36.0, 2 / 3), tol=1e-9)
case(bo_phieu, ["Lạnh -3.5 độ", "-3.5", "3.5"], expected=(-3.5, 2 / 3), tol=1e-9, label="số âm có phần thập phân")
case(bo_phieu, ["bằng 5", "bằng 7", "bằng 7.0", "bằng 5"], expected=(5.0, 0.5), tol=1e-9, label="hòa thì lấy số gặp trước, 7 và 7.0 là một")
case(bo_phieu, ["Tôi không biết", "Khó quá"], expected=None, label="không có đáp số nào")
case(bo_phieu, ["Tôi không biết", "là 4", "chắc 4 nhỉ"], expected=(4.0, 1.0), tol=1e-9, label="bỏ qua chuỗi không có số")
case(bo_phieu, [], expected=None, label="chưa hỏi lần nào", hidden=True)
```

```hint
`re.findall(r"-?\d+(?:\.\d+)?", s)` trả về mọi số trong chuỗi. Lấy phần tử cuối rồi đổi sang `float` để `7` và `7.0` là một.
```

```hint
`Counter(...).most_common(1)` xếp theo thứ tự gặp lần đầu khi bằng phiếu.
```

````solution
```python
import re
from collections import Counter


def bo_phieu(tra_loi: list[str]) -> tuple[float, float] | None:
    so = [re.findall(r"-?\d+(?:\.\d+)?", s) for s in tra_loi]
    dap_so = [float(x[-1]) for x in so if x]
    if not dap_so:
        return None
    nhat, phieu = Counter(dap_so).most_common(1)[0]
    return nhat, phieu / len(dap_so)
```

Tỉ lệ phiếu còn cho biết mô hình chắc chắn tới đâu. Dưới 50% thì nên chuyển cho người xem.
````
