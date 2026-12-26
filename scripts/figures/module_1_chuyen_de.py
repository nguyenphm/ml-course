"""Vẽ hình cho các bài chuyên đề của Module 1 vào public/images/.

- so-thuc-va-on-dinh-so.svg (bài so-thuc-va-on-dinh-so): vạch chia của số dấu phẩy động, sai số đạo hàm theo bước h, phương sai bằng FP32.

Chạy từ thư mục gốc: python scripts/figures/module_1_chuyen_de.py
"""

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.ticker import FuncFormatter
from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, PINK, SURFACE, TEXT, arrow, save

COMMA = FuncFormatter(lambda value, _: f"{value:g}".replace(".", ","))
PERCENT = FuncFormatter(lambda value, _: f"{value:.0%}")


def legend_below(ax, columns=1, drop=-0.2):
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, drop), ncols=columns, frameon=False, labelcolor=TEXT, fontsize=12)


def power_ticks(ax, axis, powers):
    """Nhãn 10 mũ k viết gọn, không để matplotlib tự chọn."""
    names = [f"$10^{{{k}}}$" for k in powers]
    (ax.set_xticks if axis == "x" else ax.set_yticks)([10.0**k for k in powers], names)
    ax.minorticks_off()


def floating():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13.2, 4.4), width_ratios=(1.15, 1, 1))
    for e, color in zip(range(-2, 3), (PINK, ORANGE, GREEN, BLUE, MUTED)):
        marks = (1 + np.arange(8) / 8) * 2.0**e
        left.vlines(marks, 0, 1, color=color, lw=2)
        left.text(marks[0] + 2.0**e / 2, 1.12 + 0.17 * (e % 2 == 0) * (e < 1), f"mũ {e}".replace("-", "−"), color=color, ha="center", fontsize=11)
    left.plot([0, 8], [0, 0], color=LINE, lw=1.5)
    for value in (0, 1, 2, 4, 6, 8):
        left.text(value, -0.06, str(value), color=MUTED, ha="center", va="top", fontsize=12)
    left.plot([5.2, 5.2], [-0.3, 0.55], color=TEXT, lw=1.6, ls=":")
    left.text(5.2, -0.36, "5,2 không có vạch,\nmáy cất thành 5", color=TEXT, ha="center", fontsize=12, va="top")
    left.set(xlim=(-0.1, 8.1), ylim=(-0.75, 1.5), xticks=[], yticks=[], title="Kiểu số tí hon: 3 bit lẻ, 5 số mũ")
    left.spines["left"].set_visible(False)
    left.spines["bottom"].set_visible(False)

    steps = 10.0 ** np.arange(-14, 0.01, 0.25)
    truth = np.cos(1.0)
    one = np.abs((np.sin(1 + steps) - np.sin(1)) / steps - truth)
    two = np.abs((np.sin(1 + steps) - np.sin(1 - steps)) / (2 * steps) - truth)
    middle.loglog(steps, one, color=ORANGE, lw=2.4, label="một phía")
    middle.loglog(steps, two, color=GREEN, lw=2.4, label="hai phía")
    power_ticks(middle, "x", (-13, -10, -7, -4, -1))
    power_ticks(middle, "y", (-12, -9, -6, -3, 0))
    middle.set(xlabel="bước h", title="Sai số đạo hàm bằng số")
    legend_below(middle, 2)

    noise = np.random.default_rng(0).normal(0, 0.1, 1000)
    offsets = 10.0 ** np.linspace(0, 5, 41)
    errors = []
    for offset in offsets:
        x64 = offset + noise
        x = x64.astype(np.float32)
        difference = float((x * x).mean() - x.mean() ** 2)
        centred = float(((x - x.mean()) ** 2).mean())
        errors.append([abs(difference - x64.var()) / x64.var(), abs(centred - x64.var()) / x64.var()])
    errors = np.maximum(np.array(errors), 1e-8)
    right.loglog(offsets, errors[:, 0], color=ORANGE, lw=2.4, label="E[x²] − E[x]²")
    right.loglog(offsets, errors[:, 1], color=GREEN, lw=2.4, label="E[(x − E[x])²]")
    right.axhline(1, color=MUTED, ls="--", lw=1.4)
    right.text(1.2, 1.9, "sai 100%", color=MUTED, fontsize=12)
    power_ticks(right, "x", (0, 1, 2, 3, 4, 5))
    power_ticks(right, "y", (-6, -4, -2, 0, 2, 4))
    right.set(xlabel="trung bình của dữ liệu", title="Sai số của phương sai, FP32")
    legend_below(right, 2)
    fig.tight_layout(w_pad=2.4)
    save(fig, "so-thuc-va-on-dinh-so")


if __name__ == "__main__":
    floating()
