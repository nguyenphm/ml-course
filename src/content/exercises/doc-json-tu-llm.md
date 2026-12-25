---
title: Đọc JSON do LLM trả về
level: vừa
track: mle
lesson: rag-va-ai-agent
minutes: 15
---

LLM được dặn "chỉ trả về JSON" nhưng hay kèm lời dẫn hoặc bọc trong khối ba dấu huyền. Viết `doc_json(van_ban, can_co)` tìm đối tượng JSON đầu tiên trong văn bản và trả về dict. Không tìm thấy, JSON hỏng, hoặc thiếu khóa nào trong `can_co` thì ném `ValueError`.

```starter
import json


def doc_json(van_ban: str, can_co: list[str]) -> dict:
    ...
```

```tests
case(doc_json, '{"ten": "An", "tuoi": 20}', ["ten"], expected={"ten": "An", "tuoi": 20})
case(doc_json, 'Đây là kết quả:\n```json\n{"diem": 8, "ly_do": "ổn"}\n```\nChúc bạn vui!', ["diem", "ly_do"], expected={"diem": 8, "ly_do": "ổn"})
case(doc_json, 'Kết quả: {"a": {"b": 1}} xong.', ["a"], expected={"a": {"b": 1}}, label="đối tượng lồng nhau")
case(doc_json, "Xin lỗi, tôi không biết.", [], raises=ValueError)
case(doc_json, '{"a": 1}', ["a", "b"], raises=ValueError, label="thiếu khóa b", hidden=True)
case(doc_json, 'Dùng cặp {} nhé: {"a": "có dấu } trong chuỗi"}', ["a"], expected={"a": "có dấu } trong chuỗi"}, label="bỏ qua đối tượng không đủ khóa", hidden=True)
```

```hint
`json.JSONDecoder().raw_decode(van_ban, i)` đọc một giá trị JSON bắt đầu ở vị trí `i` và bỏ qua phần thừa phía sau. `json.JSONDecodeError` là một loại `ValueError`.
```

```hint
Thử lần lượt tại mọi vị trí có dấu `{`.
```

````solution
```python
import json


def doc_json(van_ban: str, can_co: list[str]) -> dict:
    doc = json.JSONDecoder()
    i = van_ban.find("{")
    while i != -1:
        try:
            obj, _ = doc.raw_decode(van_ban, i)
            if all(k in obj for k in can_co):
                return obj
        except json.JSONDecodeError:
            pass
        i = van_ban.find("{", i + 1)
    raise ValueError("Không có JSON hợp lệ trong câu trả lời")
```

Đừng cắt bằng biểu thức chính quy: dấu `}` nằm trong chuỗi sẽ làm bạn cắt sai chỗ. Nếu API có chế độ trả về theo schema thì dùng nó, và vẫn kiểm tra lại.
````
