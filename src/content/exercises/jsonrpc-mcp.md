---
title: Bộ não của một máy chủ MCP
level: khó
track: mle
lesson: agent-va-cong-cu
minutes: 35
---

Viết `xu_ly(yeu_cau, cong_cu)` nhận một yêu cầu JSON-RPC đã đọc thành dict và trả về phản hồi. `cong_cu` là dict từ tên tới một hàm Python. Phản hồi luôn có `"jsonrpc": "2.0"` và `"id"` giống yêu cầu, kèm **đúng một** trong hai khóa `result` hoặc `error`.

- `method` là `"tools/list"`: `result` là `{"tools": [...]}`, danh sách tên công cụ **xếp theo bảng chữ cái**.
- `method` là `"tools/call"`: `params` có `name` và `arguments`. Gọi hàm với các tham số đó, `result` là `{"text": <kết quả đổi thành chuỗi>, "isError": False}`.
- Hàm báo lỗi (bất kỳ `Exception` nào) thì vẫn là `result`, với `text` là nội dung lỗi và `isError` là `True`, để mô hình đọc được và tự sửa.
- Tên công cụ không có: `error` là `{"code": -32602, "message": "không có công cụ <tên>"}`.
- `method` lạ: `error` là `{"code": -32601, "message": "không có phương thức <method>"}`.

Đây là bản rút gọn. Bản đầy đủ của giao thức có thêm phiên bản và khả năng của phía gọi trong mỗi yêu cầu.

```example
xu_ly({"jsonrpc": "2.0", "id": 7, "method": "tools/call", "params": {"name": "cong", "arguments": {"a": 2, "b": 3}}}, {"cong": lambda a, b: a + b})
# → {"jsonrpc": "2.0", "id": 7, "result": {"text": "5", "isError": False}}
```

```starter
from typing import Any, Callable


def xu_ly(yeu_cau: dict[str, Any],
          cong_cu: dict[str, Callable]) -> dict[str, Any]:
    ...
```

```tests
def cong(a, b):
    return a + b

def ton_kho(mau):
    if mau != "C26":
        raise ValueError(f"không có mẫu {mau}, chỉ có C26")
    return 4

BO = {"ton_kho": ton_kho, "cong": cong}
case(xu_ly, {"jsonrpc": "2.0", "id": 1, "method": "tools/list"}, BO, expected={"jsonrpc": "2.0", "id": 1, "result": {"tools": ["cong", "ton_kho"]}}, label="liệt kê công cụ")
case(xu_ly, {"jsonrpc": "2.0", "id": 7, "method": "tools/call", "params": {"name": "cong", "arguments": {"a": 2, "b": 3}}}, BO, expected={"jsonrpc": "2.0", "id": 7, "result": {"text": "5", "isError": False}}, label="gọi thành công")
case(xu_ly, {"jsonrpc": "2.0", "id": "x1", "method": "tools/call", "params": {"name": "ton_kho", "arguments": {"mau": "E9"}}}, BO, expected={"jsonrpc": "2.0", "id": "x1", "result": {"text": "không có mẫu E9, chỉ có C26", "isError": True}}, label="công cụ báo lỗi")
case(xu_ly, {"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "xoa", "arguments": {}}}, BO, expected={"jsonrpc": "2.0", "id": 3, "error": {"code": -32602, "message": "không có công cụ xoa"}}, label="công cụ không tồn tại")
case(xu_ly, {"jsonrpc": "2.0", "id": 4, "method": "tools/delete"}, BO, expected={"jsonrpc": "2.0", "id": 4, "error": {"code": -32601, "message": "không có phương thức tools/delete"}}, label="phương thức lạ")
case(xu_ly, {"jsonrpc": "2.0", "id": 5, "method": "tools/call", "params": {"name": "cong", "arguments": {"a": 2}}}, BO, check=lambda r: r["id"] == 5 and "error" not in r and r["result"]["isError"] is True and isinstance(r["result"]["text"], str), label="thiếu tham số cũng là lỗi của công cụ")
case(xu_ly, {"jsonrpc": "2.0", "id": 0, "method": "tools/list"}, {}, expected={"jsonrpc": "2.0", "id": 0, "result": {"tools": []}}, label="chưa có công cụ nào", hidden=True)
```

```hint
Viết hai hàm nhỏ bên trong, một hàm gói `result`, một hàm gói `error`, để khỏi lặp lại phần `jsonrpc` và `id`. Gọi hàm với dict tham số bằng `ham(**doi_so)`.
```

````solution
```python
from typing import Any, Callable


def xu_ly(yeu_cau: dict[str, Any],
          cong_cu: dict[str, Callable]) -> dict[str, Any]:
    def goi_lai(khoa: str, noi_dung: dict[str, Any]) -> dict[str, Any]:
        return {"jsonrpc": "2.0", "id": yeu_cau["id"], khoa: noi_dung}

    viec = yeu_cau["method"]
    if viec == "tools/list":
        return goi_lai("result", {"tools": sorted(cong_cu)})
    if viec != "tools/call":
        return goi_lai("error", {"code": -32601,
                                 "message": f"không có phương thức {viec}"})
    ten = yeu_cau["params"]["name"]
    if ten not in cong_cu:
        return goi_lai("error", {"code": -32602,
                                 "message": f"không có công cụ {ten}"})
    try:
        ra = str(cong_cu[ten](**yeu_cau["params"]["arguments"]))
        return goi_lai("result", {"text": ra, "isError": False})
    except Exception as loi:
        return goi_lai("result", {"text": str(loi), "isError": True})
```

Hai loại lỗi đi hai đường khác nhau là có chủ ý. Gọi sai *giao thức* là lỗi của lập trình viên. Công cụ báo lỗi vì dữ liệu sai là chuyện mô hình tự xử lý được, nên phải để nó đọc thấy lời giải thích.
````
