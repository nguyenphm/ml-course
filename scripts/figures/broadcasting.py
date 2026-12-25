"""Vẽ public/images/broadcasting.svg cho bài 0.2.

Chạy từ thư mục gốc: python scripts/figures/broadcasting.py
"""

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Rectangle

SURFACE, TEXT, MUTED = "#242338", "#e8e6f1", "#aeabc6"
GIVEN, REPEATED, RESULT = "#3987e5", "#3b3956", "#0f8a70"


def grid(ax, x, y, values, given, color=GIVEN):
    """Vẽ một mảng 2 chiều; ô không có trong `given` là ô được lặp lại."""
    for (i, j), value in np.ndenumerate(values):
        real = given[i, j]
        ax.add_patch(
            Rectangle(
                (x + j, y + i), 0.94, 0.94,
                facecolor=color if real else REPEATED,
                edgecolor="none" if real else MUTED,
                linestyle="-" if real else (0, (3, 2)),
            )
        )
        ax.text(
            x + j + 0.47, y + i + 0.47, str(value), ha="center", va="center",
            fontsize=15, color="#ffffff" if real else MUTED,
        )


def row(ax, y, left, left_given, right, right_given, labels):
    n = left.shape[0]
    for x, label in zip((1.5, 6.0, 10.5), labels):
        ax.text(x, y - 0.35, label, ha="center", fontsize=14, color=TEXT)
    grid(ax, 0, y, left, left_given)
    grid(ax, 4.5, y, right, right_given)
    grid(ax, 9, y, left + right, np.ones((n, 3), bool), RESULT)
    for x, sign in ((3.72, "+"), (8.22, "=")):
        ax.text(x, y + n / 2, sign, ha="center", va="center", fontsize=20, color=TEXT)


plt.rcParams.update({"svg.fonttype": "path", "svg.hashsalt": "ml-course"})
fig, ax = plt.subplots(figsize=(8, 5.4), facecolor=SURFACE)
matrix = np.array([[0, 1, 2], [10, 11, 12]])
line = np.array([100, 200, 300])
row(
    ax, 0, matrix, np.ones((2, 3), bool),
    np.tile(line, (2, 1)), np.array([[True] * 3, [False] * 3]),
    ("(2, 3)", "(3,) → (2, 3)", "(2, 3)"),
)
column = np.array([[1], [2], [3]])
row(
    ax, 3.6, np.tile(column, (1, 3)), np.array([[True, False, False]] * 3),
    np.tile(line, (3, 1)), np.array([[True] * 3, [False] * 3, [False] * 3]),
    ("(3, 1) → (3, 3)", "(3,) → (3, 3)", "(3, 3)"),
)
ax.set(xlim=(-0.3, 12.3), ylim=(6.8, -0.9), aspect="equal")
ax.axis("off")
fig.subplots_adjust(0, 0, 1, 1)
fig.savefig("public/images/broadcasting.svg", facecolor=SURFACE, metadata={"Date": None})
fig.savefig("/tmp/w/b.png", facecolor=SURFACE, dpi=80)
