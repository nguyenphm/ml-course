---
title: Biến hàm Python thành công cụ
level: vừa
track: mle
lesson: agent-va-cong-cu
minutes: 25
---

Muốn LLM gọi được một hàm, ta phải mô tả hàm đó cho nó. Viết `so_do_ham(ham)` đọc chữ ký của hàm và trả về dict:

- `name`: tên hàm.
- `description`: **dòng đầu tiên** của docstring, hoặc chuỗi rỗng nếu hàm không có docstring.
- `parameters`: dict có `type` là `"object"`, `properties` là dict từ tên tham số tới `{"type": ...}`, và `required` là list tên các tham số **không có giá trị mặc định**.

Đổi kiểu theo bảng: `str` thành `"string"`, `int` thành `"integer"`, `float` thành `"number"`, `bool` thành `"boolean"`. Gặp kiểu khác, hoặc tham số không ghi kiểu, thì báo `TypeError`.

```example
def gui_thu(den: str, tieu_de: str, gap: bool = False):
    """Gửi một lá thư.

    Chỉ dùng khi khách đã đồng ý."""

so_do_ham(gui_thu)["parameters"]["required"]
# → ["den", "tieu_de"]
so_do_ham(gui_thu)["description"]
# → "Gửi một lá thư."
```

```starter
from typing import Any, Callable


def so_do_ham(ham: Callable) -> dict[str, Any]:
    ...
```

```tests
def gui_thu(den: str, tieu_de: str, gap: bool = False):
    """Gửi một lá thư.

    Chỉ dùng khi khách đã đồng ý."""

def doi_tien(so_tien: float, lan: int):
    pass

def khong_ghi_kieu(x):
    """Hàm thiếu kiểu."""

def kieu_la(x: list):
    """Hàm nhận list."""

def khong_tham_so():
    """Giờ mở cửa hôm nay."""

case(so_do_ham, gui_thu, expected={"name": "gui_thu", "description": "Gửi một lá thư.", "parameters": {"type": "object", "properties": {"den": {"type": "string"}, "tieu_de": {"type": "string"}, "gap": {"type": "boolean"}}, "required": ["den", "tieu_de"]}}, label="có tham số tùy chọn")
case(so_do_ham, doi_tien, expected={"name": "doi_tien", "description": "", "parameters": {"type": "object", "properties": {"so_tien": {"type": "number"}, "lan": {"type": "integer"}}, "required": ["so_tien", "lan"]}}, label="không có docstring")
case(so_do_ham, khong_tham_so, expected={"name": "khong_tham_so", "description": "Giờ mở cửa hôm nay.", "parameters": {"type": "object", "properties": {}, "required": []}}, label="hàm không có tham số")
case(so_do_ham, khong_ghi_kieu, raises=TypeError, label="thiếu kiểu tham số")
case(so_do_ham, kieu_la, raises=TypeError, label="kiểu không có trong bảng", hidden=True)
```

```hint
`inspect.signature(ham).parameters` là một dict có thứ tự, mỗi giá trị có `annotation` và `default`. Tham số không có mặc định thì `default is inspect.Parameter.empty`. `inspect.getdoc(ham)` trả về `None` khi không có docstring.
```

````solution
```python
import inspect
from typing import Any, Callable

KIEU = {str: "string", int: "integer", float: "number", bool: "boolean"}


def so_do_ham(ham: Callable) -> dict[str, Any]:
    tham_so = inspect.signature(ham).parameters
    khuon = {}
    for ten, t in tham_so.items():
        if t.annotation not in KIEU:
            raise TypeError(f"tham số {ten} thiếu kiểu hoặc kiểu lạ")
        khuon[ten] = {"type": KIEU[t.annotation]}
    return {
        "name": ham.__name__,
        "description": (inspect.getdoc(ham) or "").split("\n")[0],
        "parameters": {
            "type": "object",
            "properties": khuon,
            "required": [ten for ten, t in tham_so.items()
                         if t.default is inspect.Parameter.empty],
        },
    }
```

Báo lỗi ngay lúc khởi động khi một tham số thiếu kiểu thì tốt hơn nhiều so với để mô hình đoán rồi gọi sai lúc nửa đêm. Các thư viện agent đều làm bước này cho bạn, thường qua một decorator đặt trên hàm.
````
