"""Chấm bài tập code bằng đúng bộ chấm của trình duyệt.

Đọc từ stdin một mảng JSON {id, reference, starter, tests}. Với mỗi bài: lời giải tham khảo phải
đạt mọi test, khung cho sẵn thì phải trượt ít nhất một test. In ra một mảng JSON các lỗi.
"""
import json
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "src" / "lib" / "python"))
from harness import judge  # noqa: E402

SLOW_SECONDS = 4  # Pyodide chậm hơn CPython vài lần, mà trình duyệt chỉ chờ 15 giây.

problems = []
for item in json.load(sys.stdin):
    start = time.perf_counter()
    result = judge(item["reference"], item["tests"])
    seconds = time.perf_counter() - start
    name = item["id"]
    if result["error"]:
        problems.append(f"{name}: lời giải lỗi {result['error']}")
        continue
    if len(result["cases"]) < 3:
        problems.append(f"{name}: mới có {len(result['cases'])} test")
    for case in result["cases"]:
        if not case["ok"]:
            problems.append(f"{name}: lời giải trượt test {case}")
    if seconds > SLOW_SECONDS:
        problems.append(f"{name}: chấm mất {seconds:.1f} giây, quá chậm cho trình duyệt")
    starter = judge(item["starter"], item["tests"])
    if not starter["error"] and all(case["ok"] for case in starter["cases"]):
        problems.append(f"{name}: khung cho sẵn đã đạt mọi test")
print(json.dumps(problems, ensure_ascii=False))
