"""Chấm bài tập code bằng đúng bộ chấm của trình duyệt.

Đọc từ stdin một mảng JSON {id, reference, starter, tests, example}. Với mỗi bài: lời giải tham khảo phải đạt
mọi test và cho ra đúng kết quả ghi trong ví dụ, khung cho sẵn thì phải trượt ít nhất một test. In ra một mảng
JSON các lỗi.
"""
import ast
import json
import re
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "src" / "lib" / "python"))
from harness import judge, same  # noqa: E402

SLOW_SECONDS = 4  # Pyodide chậm hơn CPython vài lần, mà trình duyệt chỉ chờ 15 giây.



def check_example(reference: str, tests: str, example: str) -> list[str]:
    """Chạy ví dụ của đề với lời giải: mỗi dòng "# → X" phải khớp với biểu thức ngay phía trên nó."""
    space: dict[str, object] = {}
    # Bộ test import đủ thư viện mà ví dụ lấy từ đó cần tới.
    exec("\n".join(re.findall(r"^(?:import|from) .+", tests, re.M)) + "\n" + reference, space)
    wrong = []
    *steps, rest = re.split(r"^# → (.+)\n?", example + "\n", flags=re.M)
    if not steps or rest.strip():
        wrong.append("ví dụ phải kết thúc bằng một dòng `# → kết quả`")
    for code, expected in zip(steps[::2], steps[1::2]):
        *setup, last = ast.parse(code).body
        try:
            exec(compile(ast.Module(setup, []), "ví dụ", "exec"), space)
            actual = eval(compile(ast.Expression(last.value), "ví dụ", "eval"), space)
        except Exception as error:
            if expected != f"ném {type(error).__name__}":
                wrong.append(f"ví dụ cần {expected}, nhưng lời giải ném {error!r}")
            continue
        rough = expected.removeprefix("khoảng ")
        if expected.startswith("ném ") or not same(actual, eval(rough, space), 0.03 if rough != expected else 1e-4):
            wrong.append(f"ví dụ cần {expected}, nhưng lời giải ra {actual!r}")
    return wrong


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
    if item["example"]:
        problems += [f"{name}: {problem}" for problem in check_example(item["reference"], item["tests"], item["example"])]
    if seconds > SLOW_SECONDS:
        problems.append(f"{name}: chấm mất {seconds:.1f} giây, quá chậm cho trình duyệt")
    starter = judge(item["starter"], item["tests"])
    if not starter["error"] and all(case["ok"] for case in starter["cases"]):
        problems.append(f"{name}: khung cho sẵn đã đạt mọi test")
print(json.dumps(problems, ensure_ascii=False))
