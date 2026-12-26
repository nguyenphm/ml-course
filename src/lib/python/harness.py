"""Chấm bài tập và gom hình, bảng để hiện lên trang.

File này chạy ở hai nơi: trong Pyodide (trình duyệt) và trong scripts/check-content.mjs
(CPython). Nhờ dùng chung, lời giải đã qua kiểm tra thì trình duyệt cũng chấm đúng.
"""

import base64
import contextlib
import copy
import io
import json
import linecache
import math
import sys
import time

ANSWER_FILE = "<bài làm>"
TEST_FILE = "<bộ test>"
_MISSING = object()


def _plain(value):
    """Đổi số của NumPy về số Python, để không hiện np.float64(1.0)."""
    numpy = sys.modules.get("numpy")
    if numpy is not None and isinstance(value, numpy.generic):
        return value.item()
    if type(value) in (list, tuple, set):
        return type(value)(_plain(item) for item in value)
    if type(value) is dict:
        return {_plain(key): _plain(item) for key, item in value.items()}
    return value


def show(value, limit=400):
    """Chuỗi mô tả một giá trị, cắt bớt khi quá dài."""
    numpy = sys.modules.get("numpy")
    pandas = sys.modules.get("pandas")
    try:
        if numpy is not None and isinstance(value, numpy.ndarray):
            with numpy.printoptions(threshold=40, precision=6, suppress=True):
                text = repr(value)
        elif pandas is not None and isinstance(value, (pandas.DataFrame, pandas.Series)):
            text = value.to_string(max_rows=12)
        else:
            value = _plain(value)
            text = repr(round(value, 10) if isinstance(value, float) else value)
    except Exception:
        text = object.__repr__(value)
    return text if len(text) <= limit else text[:limit] + " …"


def same(actual, expected, tol):
    """So sánh kết quả với đáp án, bỏ qua sai số làm tròn nhỏ hơn `tol`."""
    numpy = sys.modules.get("numpy")
    pandas = sys.modules.get("pandas")
    if pandas is not None and isinstance(expected, (pandas.DataFrame, pandas.Series)):
        if type(actual) is not type(expected) or actual.shape != expected.shape:
            return False
        if isinstance(expected, pandas.DataFrame) and list(actual.columns) != list(expected.columns):
            return False
        return same(list(actual.index), list(expected.index), tol) and same(
            actual.to_numpy().tolist(), expected.to_numpy().tolist(), tol
        )
    if numpy is not None and isinstance(expected, numpy.ndarray):
        if not isinstance(actual, (numpy.ndarray, list, tuple)):
            return False
        actual = numpy.asarray(actual)
        if actual.shape != expected.shape:
            return False
        if expected.dtype.kind in "biufc" and actual.dtype.kind in "biufc":
            return bool(numpy.allclose(actual, expected, rtol=tol, atol=tol, equal_nan=True))
        return bool((actual == expected).all())
    if numpy is not None and isinstance(actual, numpy.ndarray) and isinstance(expected, (list, tuple)):
        actual = actual.tolist()
    actual, expected = _plain(actual), _plain(expected)
    if isinstance(expected, bool) or isinstance(actual, bool) or expected is None:
        return type(actual) is type(expected) and actual == expected
    if isinstance(expected, (int, float)):
        if not isinstance(actual, (int, float)):
            return False
        if math.isnan(expected) or math.isnan(actual):
            return math.isnan(expected) and math.isnan(actual)
        return actual == expected or math.isclose(actual, expected, rel_tol=tol, abs_tol=tol)
    if isinstance(expected, (list, tuple)):
        return (
            isinstance(actual, (list, tuple))
            and len(actual) == len(expected)
            and all(same(a, b, tol) for a, b in zip(actual, expected))
        )
    if isinstance(expected, dict):
        return (
            isinstance(actual, dict)
            and actual.keys() == expected.keys()
            and all(same(actual[key], expected[key], tol) for key in expected)
        )
    return type(actual) is type(expected) and actual == expected


def _last_line(error, filename):
    """Dòng cuối cùng của file này mà lỗi đi qua, None nếu lỗi không chạm tới nó."""
    line = error.lineno if isinstance(error, SyntaxError) and error.filename == filename else None
    trace = error.__traceback__
    while trace is not None:
        if trace.tb_frame.f_code.co_filename == filename:
            line = trace.tb_lineno
        trace = trace.tb_next
    return line


def _describe(error):
    """Một dòng mô tả lỗi, kèm số dòng trong bài làm nếu tìm được.

    Không bao giờ kèm số dòng của bộ test: người học không thấy file đó và sẽ đi tìm nhầm trong bài của mình.
    """
    line = _last_line(error, ANSWER_FILE)
    if line is None and isinstance(error, NameError) and error.name:
        text = f"Không tìm thấy “{error.name}” trong bài làm. Giữ nguyên tên hàm và tên class như khung cho sẵn."
    else:
        message = error.msg if isinstance(error, SyntaxError) else str(error)
        text = type(error).__name__ + (f": {message}" if message else "")
    return {"text": text, "line": line}


WRONG_FORM = (
    "Kết quả không đúng dạng đề yêu cầu nên bộ test không đọc được. "
    "Xem lại kiểu dữ liệu, số phần tử hoặc shape của thứ mà hàm trả về."
)


def judge(code, tests):
    """Chạy bài làm rồi chạy bộ test. Trả về dict có thể đổi thẳng sang JSON."""
    cases = []
    printed = io.StringIO()
    space = {"__name__": "__main__"}

    def finish(error=None):
        return {"error": error, "stdout": printed.getvalue()[:4000], "cases": cases}

    try:
        with contextlib.redirect_stdout(printed):
            exec(compile(code, ANSWER_FILE, "exec"), space)
    except BaseException as error:
        return finish(_describe(error))

    def case(
        fn,
        *args,
        expected=_MISSING,
        tol=1e-6,
        hidden=False,
        check=None,
        raises=None,
        prints=None,
        kwargs=None,
        label=None,
        inplace=False,
    ):
        """Một ca kiểm tra.

        expected: giá trị phải trả về.  check(kết quả): hàm trả về True/False hoặc câu báo lỗi.
        raises: loại lỗi phải ném ra.   prints: đúng nội dung phải in ra.
        inplace: so sánh tham số đầu tiên sau khi gọi, cho bài sửa trực tiếp vào list.
        """
        kwargs = kwargs or {}
        shown = [show(arg, 160) for arg in args] + [f"{key}={show(value, 160)}" for key, value in kwargs.items()]
        call = label or f"{getattr(fn, '__name__', 'f')}({', '.join(shown)})"
        inputs = copy.deepcopy(args)
        output = io.StringIO()
        result = {"ok": False, "hidden": hidden, "call": call, "expected": None, "actual": None, "error": None, "note": None}
        actual = caught = None
        start = time.perf_counter()
        try:
            with contextlib.redirect_stdout(output):
                actual = fn(*inputs, **kwargs)
        except BaseException as error:
            caught = error
        result["ms"] = round(1000 * (time.perf_counter() - start), 2)
        result["stdout"] = output.getvalue()[:2000]

        if raises is not None:
            result["expected"] = f"ném lỗi {raises.__name__}"
            result["actual"] = f"ném lỗi {type(caught).__name__}" if caught else show(actual)
            result["ok"] = isinstance(caught, raises)
        elif caught is not None:
            result["error"] = _describe(caught)
            if _last_line(caught, ANSWER_FILE) is None and _last_line(caught, TEST_FILE) and not isinstance(caught, NameError):
                # Hàm phụ của bộ test vấp phải kết quả của bài làm, bản thân bài làm không ném lỗi.
                result["note"] = WRONG_FORM
            if expected is not _MISSING:
                result["expected"] = show(expected)
        elif prints is not None:
            text = output.getvalue()
            result["expected"], result["actual"] = prints.rstrip("\n"), text.rstrip("\n")
            tidy = lambda s: [line.rstrip() for line in s.rstrip().split("\n")]
            result["ok"] = tidy(text) == tidy(prints)
        else:
            if inplace:
                actual = inputs[0]
            result["actual"] = show(actual)
            if check is not None:
                result["expected"] = (check.__doc__ or "").strip() or None
            if expected is not _MISSING:
                result["expected"] = show(expected)
            # Kết quả sai kiểu hoặc sai shape có thể làm chính phép so sánh vấp lỗi. Đó là một test trượt,
            # không phải lý do để bỏ dở các test sau.
            try:
                verdict = expected is not _MISSING if check is None else check(actual)
                result["ok"] = type(verdict).__name__ in ("bool", "bool_") and bool(verdict)
                result["note"] = verdict if isinstance(verdict, str) else None
                if expected is not _MISSING:
                    result["ok"] = same(actual, expected, tol) and result["ok"]
            except BaseException as error:
                result["ok"] = False
                if _last_line(error, ANSWER_FILE):
                    result["error"] = _describe(error)
                elif actual is not None:
                    result["note"] = WRONG_FORM
            if not result["ok"] and actual is None and not inplace and not result["note"] and not result["error"]:
                result["note"] = "Hàm trả về None. Kiểm tra xem bạn đã viết return chưa."
        cases.append(result)

    scope = {**space, "case": case}
    try:
        exec(compile(tests, TEST_FILE, "exec"), scope)
    except BaseException as error:
        return finish(_describe(error))
    return finish()


def judge_json(code, tests):
    return json.dumps(judge(code, tests), ensure_ascii=False)


def table_of(value, max_rows=60, max_columns=30):
    """DataFrame hoặc Series thành bảng chữ để trang tự vẽ, None nếu không phải bảng."""
    pandas = sys.modules.get("pandas")
    if pandas is None or not isinstance(value, (pandas.DataFrame, pandas.Series)):
        return None
    frame = value.to_frame() if isinstance(value, pandas.Series) else value
    part = frame.iloc[:max_rows, :max_columns]

    def text(cell):
        cell = _plain(cell)
        if isinstance(cell, float):
            return "NaN" if math.isnan(cell) else f"{cell:.6g}"
        return str(cell)

    return {
        "columns": [str(name) for name in part.columns],
        "index": [str(name) for name in part.index],
        "rows": [[text(cell) for cell in row] for row in part.itertuples(index=False, name=None)],
        "shape": list(frame.shape),
    }


def figures():
    """Mọi hình matplotlib đang mở, dạng PNG mã hóa base64, rồi đóng chúng lại."""
    plt = sys.modules.get("matplotlib.pyplot")
    if plt is None:
        return []
    images = []
    for number in plt.get_fignums():
        buffer = io.BytesIO()
        plt.figure(number).savefig(buffer, format="png", dpi=110, bbox_inches="tight")
        images.append(base64.b64encode(buffer.getvalue()).decode())
    plt.close("all")
    return images


def remember(code, filename):
    """Cho traceback biết nội dung từng dòng, vì code không nằm trong file nào cả."""
    linecache.cache[filename] = (len(code), None, [line + "\n" for line in code.splitlines()], filename)
