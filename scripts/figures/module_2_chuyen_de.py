"""Vẽ hình cho các bài chuyên đề của Module 2 vào public/images/.

- do-sieu-tham-so.svg (bài chon-mo-hinh-va-do-sieu-tham-so): lưới so với ngẫu nhiên, và điểm của người thắng cuộc.
- giai-thich-mo-hinh.svg (bài giai-thich-mo-hinh): PDP nằm ngang trong khi ICE tách đôi, và thác nước Shapley của một tin đăng.

Chạy từ thư mục gốc: python scripts/figures/module_2_chuyen_de.py
"""

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.ticker import FuncFormatter
from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, PINK, SURFACE, TEXT, arrow, save

COMMA = FuncFormatter(lambda value, _: f"{value:g}".replace(".", ","))
PERCENT = FuncFormatter(lambda value, _: f"{value:.0%}")


def legend_below(ax, columns=1, drop=-0.2):
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, drop), ncols=columns, frameon=False, labelcolor=TEXT, fontsize=12)


def tuning():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.9), width_ratios=(1.15, 1))
    x = np.linspace(0, 1, 300)
    peak = np.exp(-(((x - 0.68) / 0.09) ** 2))
    left.fill_between(x, 1.06, 1.06 + 0.3 * peak, color=BLUE, alpha=0.35, lw=0)
    left.plot(x, 1.06 + 0.3 * peak, color=BLUE, lw=2)
    grid = np.array([[a, b] for a in (1 / 6, 0.5, 5 / 6) for b in (1 / 6, 0.5, 5 / 6)])
    rng = np.random.default_rng(5)
    # Chín cột đều nhau, lệch nhẹ, để hình không phụ thuộc may rủi
    bua = np.column_stack([(np.arange(9) + rng.uniform(0.2, 0.8, 9)) / 9, rng.permutation(9) / 9 + 0.05])
    left.plot(*grid.T, "s", color=ORANGE, ms=10, label="lưới: 3 giá trị")
    left.plot(*bua.T, "o", color=GREEN, ms=9, label="ngẫu nhiên: 9 giá trị")
    left.plot(np.unique(grid[:, 0]), [-0.045] * 3, "|", color=ORANGE, ms=16, mew=4)
    left.plot(bua[:, 0], [-0.11] * 9, "|", color=GREEN, ms=16, mew=3)
    left.text(0.68, 1.4, "chỗ tốt nhất", color=TEXT, ha="center", va="bottom", fontsize=12)
    left.set(xlim=(-0.02, 1.02), ylim=(-0.16, 1.52), xticks=[], yticks=[], xlabel="núm quan trọng", ylabel="núm không quan trọng")
    left.set_title("Cùng 9 lần chạy")
    legend_below(left, 2, -0.1)

    n = np.unique(np.round(np.geomspace(1, 1000, 40)).astype(int))
    noise = np.random.default_rng(0).normal(0, 0.01, (4000, 1000))
    best = 0.8 + np.maximum.accumulate(noise, axis=1).mean(axis=0)
    right.plot(n, best[n - 1], color=ORANGE, lw=2.8, label="điểm cao nhất được báo cáo")
    right.axhline(0.8, color=GREEN, lw=2.4, ls=(0, (5, 3)), label="năng lực thật của mọi bộ")
    right.set(xscale="log", xticks=[1, 10, 100, 1000], xticklabels=["1", "10", "100", "1.000"], ylim=(0.795, 0.836))
    right.set(xlabel="số bộ đã thử", ylabel="accuracy", title="Người thắng cuộc được khen quá lời")
    right.yaxis.set_major_formatter(PERCENT)
    right.set_yticks([0.80, 0.81, 0.82, 0.83])
    legend_below(right)
    fig.tight_layout()
    save(fig, "do-sieu-tham-so")


def explain():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.9), width_ratios=(1, 1.2))
    rng = np.random.default_rng(1)
    t = np.linspace(18, 38, 60)
    for i in range(24):
        sign, color = (1, BLUE) if i % 2 else (-1, ORANGE)
        slope, wave = sign * rng.normal(0.8, 0.12), rng.normal(0, 0.8)
        left.plot(t, 30 + slope * (t - 28) + 1.2 * np.tanh((t - 28) / 3) * sign + wave, color=color, lw=1.1, alpha=0.55)
    left.plot([], [], color=BLUE, lw=2, label="ICE quán đồ đá")
    left.plot([], [], color=ORANGE, lw=2, label="ICE quán đồ nóng")
    left.plot(t, 30 + 0 * t, color=TEXT, lw=3.4, label="PDP")
    left.set(xlabel="nhiệt độ (°C)", ylabel="doanh thu dự đoán", title="Trung bình nằm ngang che hai chiều ngược")
    left.title.set_fontsize(12.5)
    legend_below(left, 2)

    # Số lấy từ khối Shapley của bài học
    names = ["trung bình", "diện tích 45,9 m²", "cách trung tâm 0,7 km", "tầng 2", "căn hộ mini", "không nguyên căn", "dự đoán"]
    phi = [2.15, 1.49, -0.16, 0.41, -0.05]
    start = 4.15
    rows = range(len(names))
    right.barh(0, start, color=MUTED, height=0.62)
    here = start
    for row, value in enumerate(phi, start=1):
        right.barh(row, value, left=here, color=BLUE if value > 0 else ORANGE, height=0.62)
        right.plot([here, here], [row - 1 + 0.31, row - 0.31], color=MUTED, lw=1)
        here += value
        right.text(max(here, here - value) + 0.08, row, f"{value:+.2f}".replace(".", ",").replace("-", "−"), va="center", fontsize=12)
    right.barh(6, here, color=GREEN, height=0.62)
    for row, value in ((0, start), (6, here)):
        right.text(value + 0.08, row, f"{value:.2f}".replace(".", ","), va="center", fontsize=12)
    right.set(yticks=list(rows), yticklabels=names, xlim=(3, 9), xlabel="triệu đồng mỗi tháng", title="Thác nước của một tin đăng")
    right.tick_params(axis="y", length=0)
    right.invert_yaxis()
    fig.tight_layout()
    save(fig, "giai-thich-mo-hinh")


if __name__ == "__main__":
    tuning()
    explain()
