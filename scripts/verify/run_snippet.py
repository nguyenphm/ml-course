"""Chạy một khối code của bài: python run_snippet.py <file> [dòng nhập 1] [dòng nhập 2] ...

Giống trình duyệt, input() lấy lần lượt các dòng cho sẵn và hiện lại dòng vừa đọc,
nên output ở đây khớp với output khi người học bấm Chạy.
"""
import builtins
import runpy
import sys

path, *lines = sys.argv[1:]
answers = iter(lines)


def read(prompt: str = "") -> str:
    print(prompt, end="")
    try:
        line = next(answers)
    except StopIteration:
        raise EOFError("EOF when reading a line") from None
    print(line)
    return line


builtins.input = read
sys.argv = [path]
runpy.run_path(path, run_name="__main__")
