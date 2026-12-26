"""Vẽ hình của hai bài dự án vào public/images/, từ chính code trong bài.

- du-an-gia-thue.svg (bài du-an-du-lieu-bang): giá đoán so với giá thật, và tỉ lệ đạt của từng cách làm.

Chạy từ thư mục gốc: python scripts/figures/du_an.py
"""

import contextlib
import io
import os
import re
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np

from module_1 import BLUE, GREEN, MUTED, ORANGE, TEXT, save

ROOT = Path.cwd()


def run_lesson(slug: str) -> dict[str, object]:
    """Chạy lần lượt các khối Python của bài trong một namespace, trả về các biến."""
    text = (ROOT / f"src/content/lessons/{slug}.md").read_text(encoding="utf-8")
    scope: dict[str, object] = {"__name__": "__main__"}
    os.chdir(ROOT / "public")                     # code trong bài đọc data/...
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            for meta, code in re.findall(r"^```python([^\n]*)\n(.*?)\n```$", text, re.S | re.M):
                if "no-run" not in meta:
                    exec(code, scope)
    finally:
        os.chdir(ROOT)
    return scope


def rental():
    v = run_lesson("du-an-du-lieu-bang")
    train, val, y_val = v["train"], v["val"], v["y_val"].to_numpy()

    def within(guess) -> float:
        return float((np.abs(np.asarray(guess) / y_val - 1) <= 0.15).mean())

    first = v["mo_hinh"](v["SO"], v["Ridge"](1.0)).fit(v["X_train"], v["y_train"])
    better = v["mo_hinh"](v["SO"] + ["tang_tro", "tang_mini", "xa_nha", "so_ngay"], v["Ridge"](1.0)).fit(v["X_train"], v["y_train"])
    ways = [
        ("luôn đoán trung vị", within(np.full(len(val), train["gia"].median())), MUTED),
        ("giá mỗi m² × diện tích", within(v["nhan_tay"](train, val)), MUTED),
        ("ridge ban đầu", within(first.predict(v["X_val"])), BLUE),
        ("ridge sau khi đọc lỗi", within(better.predict(v["X_val"])), BLUE),
    ]
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.6), width_ratios=(1, 1.1))
    edge = np.array([0.5, 14.5])
    left.fill_between(edge, edge * 0.85, edge * 1.15, color=GREEN, alpha=0.16, lw=0)
    left.plot(edge, edge, color=GREEN, lw=1.8)
    left.plot(v["y_test"], v["doan"], "o", color=BLUE, ms=4.5, alpha=0.75, mew=0)
    left.text(8.0, 3.1, "vùng xanh: lệch\nkhông quá 15%", color=TEXT, fontsize=12)
    left.set(xlim=edge, ylim=edge, xlabel="Giá thật (triệu)", ylabel="Giá mô hình đoán (triệu)", title="254 tin của tập test")

    for i, (name, share, color) in enumerate(ways):
        right.barh(i, share, height=0.55, color=color)
        right.text(share + 0.015, i, f"{share:.0%}", va="center", color=TEXT)
    right.axvline(0.8, color=ORANGE, lw=1.8, ls=(0, (4, 3)))
    right.text(0.785, 0.02, "mục tiêu 80%", color=TEXT, ha="right", va="center", fontsize=12)
    right.set(yticks=range(len(ways)), yticklabels=[name for name, *_ in ways], xlim=(0, 1), xticks=[0, 0.25, 0.5, 0.75, 1],
              title="Tỉ lệ tin lệch không quá 15% (tập val)")
    right.xaxis.set_major_formatter(lambda value, _: f"{value:.0%}")
    right.tick_params(axis="y", labelcolor=TEXT, length=0)
    right.invert_yaxis()
    fig.tight_layout()
    save(fig, "du-an-gia-thue")


if __name__ == "__main__":
    rental()
