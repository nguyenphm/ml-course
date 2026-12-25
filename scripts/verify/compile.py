"""Đọc một mảng JSON các đoạn code từ stdin và biên dịch từng đoạn, không chạy."""
import json
import sys

snippets = json.load(sys.stdin)
errors = []
for snippet in snippets:
    try:
        compile(snippet["code"], snippet["name"], "exec")
    except SyntaxError as error:
        errors.append(f"{snippet['name']}, dòng {error.lineno}: {error.msg}")
print(json.dumps(errors, ensure_ascii=False))
