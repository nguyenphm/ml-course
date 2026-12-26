"""Vẽ hình của các bài dự án vào public/images/, từ chính code trong bài.

- du-an-gia-thue.svg (bài du-an-du-lieu-bang): giá đoán so với giá thật, và tỉ lệ đạt của từng cách làm.
- du-an-anh.svg: tỉ lệ đúng của năm cách làm, ngưỡng ghi "chắc", và điểm khi che nền hoặc che con vật.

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


def pets():
    # Hai cột ngoài chép từ output của moc.py, hoc.py và soi.py, vì chạy lại cần PyTorch và 800 MB ảnh.
    ways = [("đoán bừa", 0.027, MUTED), ("đếm màu", 0.078, MUTED), ("chỉnh thẳng", 0.854, ORANGE), ("đứng yên", 0.920, BLUE), ("chỉnh nhẹ", 0.925, BLUE)]
    hidden = [("nguyên ảnh", 0.916, BLUE), ("tô xám nền", 0.911, BLUE), ("tô xám\ncon vật", 0.030, ORANGE)]
    v = run_lesson("du-an-anh")
    sure, wrong = v["chac"], v["sai"]

    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(9.8, 4.0), width_ratios=(1.15, 1.1, 0.85))
    for ax, bars, title in ((left, ways, "Đúng ngay gợi ý đầu"), (right, hidden, "Che đi thì sao?")):
        for i, (name, share, color) in enumerate(bars):
            ax.barh(i, share, height=0.58, color=color)
            inside = share > 0.5
            ax.text(share + (-0.03 if inside else 0.03), i, f"{share:.1%}".replace(".", ","), va="center", ha="right" if inside else "left",
                    color="white" if inside else TEXT, fontsize=12)
        ax.set(yticks=range(len(bars)), yticklabels=[name for name, *_ in bars], xlim=(0, 1), xticks=[0, 0.5, 1], title=title)
        ax.xaxis.set_major_formatter(lambda value, _: f"{value:.0%}")
        ax.tick_params(axis="y", labelcolor=TEXT, length=0)
        ax.invert_yaxis()

    cut = np.linspace(0, 0.9, 91)
    middle.plot(cut, [(sure >= c).mean() for c in cut], color=MUTED, lw=2.4)
    middle.plot(cut, [(~wrong[sure >= c]).mean() for c in cut], color=GREEN, lw=2.4)
    middle.axvline(0.7, color=ORANGE, lw=1.6, ls=(0, (4, 3)))
    middle.text(0.02, 0.87, "đúng khi\nđã trả lời", color=GREEN, fontsize=12, va="top")
    middle.text(0.66, 0.4, "dám trả lời", color=MUTED, fontsize=12, ha="right")
    middle.text(0.68, 0.05, "ngưỡng 0,7", color=TEXT, fontsize=12, ha="right")
    middle.set(xlim=(0, 0.92), ylim=(0, 1.04), xlabel="ngưỡng để ghi “chắc”", title="Nói ít thì đúng nhiều")
    middle.xaxis.set_major_formatter(lambda value, _: f"{value:g}".replace(".", ","))
    middle.yaxis.set_major_formatter(lambda value, _: f"{value:.0%}")
    fig.tight_layout(w_pad=2.2)
    save(fig, "du-an-anh")


if __name__ == "__main__":
    rental()
    pets()
