"""Vẽ hình cho các bài chuyên đề của Module 5 vào public/images/.

- ab-test-va-nhan-qua.svg (bài ab-test-va-nhan-qua): tỉ lệ báo nhầm khi ngó mỗi ngày, hiệu của hai hiệu, và vì sao trừ thẳng hai nhóm thì sai.

Dữ liệu của hình này là mô phỏng, cùng công thức với code trong bài.
Chạy từ thư mục gốc: python scripts/figures/module_5_chuyen_de.py
"""

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.ticker import FuncFormatter
from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, PINK, SURFACE, TEXT, arrow, save

PERCENT = FuncFormatter(lambda value, _: f"{value:.0%}")


def legend_below(ax, columns=1, drop=-0.2):
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, drop), ncols=columns, frameon=False, labelcolor=TEXT, fontsize=12)


def causal():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13.4, 5.0))

    # Ngó mỗi ngày: hai nhóm giống hệt nhau, tỉ lệ đã từng báo khác nhau tính tới mỗi ngày
    rng = np.random.default_rng(0)
    tests, days, per_day = 10_000, 28, 800
    n = per_day * np.arange(1, days + 1)
    a, b = np.cumsum(rng.binomial(per_day, 0.12, (2, tests, days)), axis=2)
    pooled = (a + b) / (2 * n)
    diff, var = (b - a) / n, 2 * pooled * (1 - pooled) / n
    money = np.sqrt(var / (var + 0.01**2)) * np.exp(diff**2 * 0.01**2 / (2 * var * (var + 0.01**2)))
    for found, color, label in ((np.abs(diff) / np.sqrt(var) > 1.96, ORANGE, "dừng khi p < 0,05"), (money >= 20, GREEN, "đặt cược, dừng khi đủ 20 đồng")):
        left.plot(np.arange(1, days + 1), np.logical_or.accumulate(found, axis=1).mean(axis=0), color=color, lw=2.6, label=label)
    left.axhline(0.05, color=MUTED, lw=1.4, ls="--", label="mức 5% đã hứa")
    left.set(title="Hai nhóm y hệt nhau, đã báo nhầm", xlabel="số ngày đã ngó", ylim=(0, 0.3), xlim=(1, 28), xticks=[1, 7, 14, 21, 28])
    left.yaxis.set_major_formatter(PERCENT)
    legend_below(left)

    # Hiệu của hai hiệu
    rng = np.random.default_rng(3)
    t = np.arange(24)
    common = 4 * t + 25 * np.sin(t / 3)
    others = 250 + common + rng.normal(0, 4, 24)
    branch = 330 + common + rng.normal(0, 7, 24)
    branch[12:] += 30
    middle.plot(t + 1, branch, color=ORANGE, lw=2.6, label="chi nhánh mở xưởng tối")
    middle.plot(t[11:] + 1, 330 + common[11:], color=ORANGE, lw=2, ls=":", label="nếu không mở (không ai thấy được)")
    middle.plot(t + 1, others, color=BLUE, lw=2.6, label="trung bình các nơi khác")
    middle.axvline(12.5, color=MUTED, lw=1.4, ls="--")
    middle.text(12.1, 482, "mở xưởng", color=TEXT, fontsize=12, ha="right", va="center")
    arrow(middle, (21.6, 330 + common[20:22].mean()), (21.6, 330 + common[20:22].mean() + 30), GREEN)
    middle.text(21.6, 330 + common[20:22].mean() - 26, "tác dụng 30", color=GREEN, fontsize=12.5, ha="center", va="center")
    middle.set(title="Doanh thu, triệu đồng mỗi tuần", xlabel="tuần", ylim=(225, 500), xticks=[1, 6, 12, 18, 24])
    legend_below(middle)

    # Mỗi cột cách nhau 25, hai trung bình cách nhau gấp ba
    rng = np.random.default_rng(0)
    n = 200_000
    visits = rng.poisson(3, n)
    sent = rng.random(n) < 1 / (1 + np.exp(-0.75 * (visits - 3)))
    spend = 60 + 35 * visits + 25 * sent
    for group, color, label in ((sent, ORANGE, "được gửi mã"), (~sent, BLUE, "không được gửi")):
        xs = np.arange(8)
        size = np.array([(visits[group] == x).mean() for x in xs])
        right.scatter(xs, 60 + 35 * xs + 25 * (color == ORANGE), s=1500 * size + 12, color=color, edgecolor=SURFACE, lw=1, zorder=3, label=label)
        mean = spend[group].mean()
        right.axhline(mean, color=color, lw=1.6, ls="--", zorder=1)
        x, dy, side, base = (-0.45, 5, "left", "bottom") if color == ORANGE else (7.45, -6, "right", "top")
        right.text(x, mean + dy, f"trung bình {mean:.0f}", color=color, fontsize=12, ha=side, va=base)
    right.set(title="Chi tiêu, chấm to là đông khách", xlabel="số lần ghé năm ngoái", xlim=(-0.6, 7.6), xticks=range(8))
    legend_below(right)
    for handle in right.get_legend().legend_handles:
        handle.set_sizes([110])
    fig.tight_layout(w_pad=2.2)
    save(fig, "ab-test-va-nhan-qua")


if __name__ == "__main__":
    causal()
