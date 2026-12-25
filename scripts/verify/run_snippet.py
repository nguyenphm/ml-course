"""Chạy một khối code của bài: python run_snippet.py <file> <file chạy trước hoặc ""> [dòng nhập] ...

Giống trình duyệt: input() lấy lần lượt các dòng cho sẵn và hiện lại dòng vừa đọc; khối "tiep" chạy lại
các khối phía trên trong cùng namespace mà không hiện gì. Nhờ vậy output ở đây khớp với khi người học bấm Chạy.
"""
import builtins
import contextlib
import io
import sys
import types
import warnings

path, prelude, *lines = sys.argv[1:]
answers = iter(lines)


def read(prompt: str = "") -> str:
    print(prompt, end="")
    try:
        line = next(answers)
    except StopIteration:
        raise EOFError("EOF when reading a line") from None
    print(line)
    return line


def run(file: str, scope: dict[str, object]) -> None:
    with open(file, encoding="utf-8") as source:
        exec(compile(source.read(), file, "exec"), scope)


builtins.input = read
# Máy có màn hình thì matplotlib nhắc rằng backend AGG không mở được cửa sổ; ở đây chỉ cần code chạy hết.
warnings.filterwarnings("ignore", message="FigureCanvasAgg is non-interactive")
sys.argv = [path]
# Code của bài phải thấy mình là __main__, để pickle và các cách kiểm tra __name__ hoạt động như thật.
main = types.ModuleType("__main__")
sys.modules["__main__"] = main
if prelude:
    with contextlib.redirect_stdout(io.StringIO()):
        run(prelude, main.__dict__)
    if "matplotlib.pyplot" in sys.modules:
        sys.modules["matplotlib.pyplot"].close("all")
run(path, main.__dict__)
