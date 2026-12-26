"""Vẽ ba hình minh họa của Module 1 vào public/images/.

- tich-vo-huong.svg (bài vector-va-ma-tran): phép chiếu và dấu của tích vô hướng.
- gradient-va-duong-dong-muc.svg (bài dao-ham-gradient-chain-rule): tiếp tuyến và gradient trên đường đồng mức.
- bayes-tan-suat.svg (bài xac-suat-va-bayes): đếm giao dịch thay cho nhân xác suất.

Chạy từ thư mục gốc: python scripts/figures/module_1.py
"""

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Rectangle
from matplotlib.ticker import ScalarFormatter

SURFACE, TEXT, MUTED, LINE = "#242338", "#e8e6f1", "#aeabc6", "#3b3956"
BLUE, ORANGE, GREEN, PINK = "#3987e5", "#e0662a", "#2bb795", "#d64ab8"

plt.rcParams.update(
    {
        "figure.facecolor": SURFACE, "axes.facecolor": SURFACE, "savefig.facecolor": SURFACE,
        "text.color": TEXT, "axes.titlecolor": TEXT, "axes.labelcolor": MUTED,
        "xtick.color": MUTED, "ytick.color": MUTED, "axes.edgecolor": LINE,
        "axes.spines.top": False, "axes.spines.right": False,
        "font.size": 13, "axes.titlesize": 14, "mathtext.fontset": "dejavuserif",
        "svg.fonttype": "path", "svg.hashsalt": "ml-course",
    }
)


class CommaFormatter(ScalarFormatter):
    """Số trên trục viết dấu phẩy thập phân, giống trong bài."""

    def __call__(self, x, pos=None):
        return super().__call__(x, pos).replace(".", ",")


def save(fig, name):
    for ax in fig.axes:
        for axis in (ax.xaxis, ax.yaxis):
            if type(axis.get_major_formatter()) is ScalarFormatter:
                axis.set_major_formatter(CommaFormatter())
    fig.savefig(f"public/images/{name}.svg", metadata={"Date": None})
    plt.close(fig)


def arrow(ax, start, end, color, width=2.6, **kwargs):
    ax.annotate(
        "", xy=end, xytext=start,
        arrowprops={"arrowstyle": "-|>", "color": color, "lw": width, "mutation_scale": 18,
                    "shrinkA": 0, "shrinkB": 0, **kwargs},
    )


def dot_product():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.4))
    a, b = np.array([2.0, 3.0]), np.array([4.4, 1.1])
    p = (a @ b) / (b @ b) * b
    arrow(left, (0, 0), b, ORANGE)
    arrow(left, (0, 0), a, BLUE)
    arrow(left, (0, 0), p, GREEN, 5)
    left.plot(*zip(p, a), color=MUTED, ls=(0, (4, 3)), lw=1.8)
    # Dấu góc vuông tại chân đường chiếu
    u, v = b / np.linalg.norm(b) * 0.25, (a - p) / np.linalg.norm(a - p) * 0.25
    left.plot(*zip(p - u, p - u + v, p + v), color=MUTED, lw=1.4)
    left.text(*(a + [-0.1, 0.18]), "a", color=TEXT, fontsize=17, fontweight="bold", ha="center")
    left.text(*(b + [0.12, 0.05]), "b", color=TEXT, fontsize=17, fontweight="bold")
    left.text(1.5, -0.12, "hình chiếu của a lên b", color=TEXT, ha="left", va="top")
    left.text(*((a + p) / 2 + [0.15, 0.05]), "phần dư", color=MUTED)
    left.set(xlim=(-0.3, 5), ylim=(-0.75, 3.7), aspect="equal", title="Phép chiếu")

    q = np.array([0.0, 2.4])
    arrow(right, (0, 0), q, ORANGE)
    right.text(0, 2.55, "q", fontsize=17, fontweight="bold", ha="center")
    for angle, color, label, align in (
        (42, GREEN, "góc nhọn\ntích dương", "left"),
        (0, BLUE, "góc vuông\ntích bằng 0", "left"),
        (216, PINK, "góc tù\ntích âm", "right"),
    ):
        end = 2.1 * np.array([np.cos(np.radians(angle)), np.sin(np.radians(angle))])
        arrow(right, (0, 0), end, color)
        right.text(*(end + [0.15 if align == "left" else -0.15, 0]), label, ha=align, va="center")
    right.set(xlim=(-3.5, 4.1), ylim=(-1.9, 3.1), aspect="equal", title="Dấu của tích vô hướng")
    for ax in (left, right):
        ax.axis("off")
    fig.tight_layout()
    save(fig, "tich-vo-huong")


def gradient():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.4))
    x = np.linspace(-0.6, 3.1, 200)
    left.plot(x, x**2, color=BLUE, lw=2.6)
    x0 = 1.5
    t = np.linspace(0.4, 2.7, 2)
    left.plot(t, x0**2 + 2 * x0 * (t - x0), color=ORANGE, lw=2.2)
    left.plot([x0], [x0**2], "o", color=TEXT, ms=8)
    left.text(0.05, 6.4, "f(x) = x²", color=TEXT)
    left.text(1.75, 1.6, "tiếp tuyến tại x = 1,5\nđộ dốc 3", color=TEXT, va="top")
    left.set(xlim=(-0.6, 3.4), ylim=(-1.2, 8.5), xlabel="x", title="Đạo hàm: độ dốc tại một điểm")

    X, Y = np.meshgrid(np.linspace(-3, 3, 200), np.linspace(-2, 2, 200))
    right.contour(X, Y, 0.5 * (X**2 + 3 * Y**2), levels=[0.25, 1, 2.2, 4, 6.2, 9], colors=MUTED, linewidths=1.1, alpha=0.7)
    for px, py in ((-2.2, 0.5), (-0.6, -1.0), (1.6, 0.9)):
        g = np.array([px, 3 * py])
        step = g / np.linalg.norm(g) * 0.85
        arrow(right, (px, py), (px + step[0], py + step[1]), ORANGE)
        arrow(right, (px, py), (px - step[0], py - step[1]), GREEN)
        right.plot([px], [py], "o", color=TEXT, ms=7)
    right.plot([0], [0], "+", color=TEXT, ms=13, mew=2.2)
    right.plot([], [], color=ORANGE, lw=2.6, label="gradient: tăng nhanh nhất")
    right.plot([], [], color=GREEN, lw=2.6, label="ngược gradient: giảm nhanh nhất")
    right.legend(loc="upper center", bbox_to_anchor=(0.5, -0.12), frameon=False, labelcolor=TEXT, fontsize=12)
    right.set(aspect="equal", title="Gradient vuông góc với đường đồng mức")
    fig.tight_layout()
    save(fig, "gradient-va-duong-dong-muc")


def bayes():
    fig, ax = plt.subplots(figsize=(9.6, 4.2))
    rows = (
        (2.2, "Giao dịch gian lận: 100", 99, 1, "99 bị báo động", "1 lọt lưới"),
        (0.9, "Giao dịch thật: 99.900", 999, 98_901, "999 bị báo động nhầm", "98.901 đi qua"),
    )
    for y, title, flagged, passed, flagged_label, passed_label in rows:
        share = flagged / (flagged + passed)
        width = max(share * 10, 0.1)
        color = PINK if y > 2 else ORANGE
        ax.add_patch(Rectangle((0, y), 10, 0.5, facecolor=LINE))
        ax.add_patch(Rectangle((0, y), width, 0.5, facecolor=color))
        ax.text(0, y + 0.62, title, fontsize=14)
        inside = share > 0.5
        ax.text(0.2 if inside else width + 0.15, y + 0.25, flagged_label, va="center")
        ax.text(10, y - 0.1, passed_label, ha="right", va="top", color=MUTED)
    total = 99 + 999
    ax.text(0, 0.42, f"Trong {total:,} báo động".replace(",", "."), fontsize=14)
    fraud = 99 / total * 10
    ax.add_patch(Rectangle((0, -0.2), fraud, 0.5, facecolor=PINK))
    ax.add_patch(Rectangle((fraud + 0.03, -0.2), 10 - fraud - 0.03, 0.5, facecolor=ORANGE))
    ax.text(0.45, 0.05, "9%", ha="center", va="center", color="#ffffff")
    ax.text(5.4, 0.05, "91% là báo động nhầm", ha="center", va="center", color="#ffffff")
    ax.set(xlim=(-0.05, 10.05), ylim=(-0.35, 3.15))
    ax.axis("off")
    fig.tight_layout()
    save(fig, "bayes-tan-suat")


if __name__ == "__main__":
    dot_product()
    gradient()
    bayes()
