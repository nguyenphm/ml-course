"""Vẽ các hình minh họa cho những bài toán mới của Module 1 vào public/images/.

- vong-tron-don-vi.svg: cos và sin là tọa độ của đầu kim, radian là quãng đường nó đi.
- he-phuong-trinh-hai-cach-nhin.svg: hệ 2 ẩn nhìn theo hàng và theo cột.
- hinh-chieu-len-mat-phang.svg: hình chiếu lên mặt phẳng, và trung bình cộng là một phép chiếu.
- chuoi-fourier-song-vuong.svg: hai sóng vuông góc với nhau, ghép các sóng sin thành sóng vuông.
- svd-nen-anh.svg: một ảnh dựng lại từ 1, 4, 12 lớp SVD.
- dao-ham-taylor-tich-phan.svg: cát tuyến thành tiếp tuyến, khai triển Taylor, tổng Riemann.
- ham-loi-va-lagrange.svg: hàm lồi, hàm không lồi, điểm tiếp xúc của bài toán có ràng buộc.
- sinh-nhat-va-luat-so-lon.svg: bài toán ngày sinh và tỉ lệ mặt ngửa hội tụ.
- cac-phan-phoi.svg: năm phân phối hay gặp và định lý giới hạn trung tâm.
- khoang-tin-cay-va-p-value.svg: 40 khoảng tin cậy và ý nghĩa của p-value.
- entropy-va-kl.svg: entropy của đồng xu, loss -log q, KL theo hai chiều.
- entropy-hai-bien.svg: entropy chung và thông tin tương hỗ, ba phân phối liên tục cùng phương sai.

Chạy từ thư mục gốc: python scripts/figures/toan.py
"""

import math

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.ticker import FuncFormatter
from mpl_toolkits.mplot3d.art3d import Poly3DCollection

from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, PINK, SURFACE, TEXT, arrow, save

COMMA = FuncFormatter(lambda value, _: f"{value:g}".replace(".", ","))


def unit_circle():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.5), width_ratios=[1, 1.15])
    t = np.linspace(0, 2 * np.pi, 400)
    angle = np.pi / 3
    tip = np.array([np.cos(angle), np.sin(angle)])
    left.plot(np.cos(t), np.sin(t), color=MUTED, lw=1.8)
    left.plot([-1.15, 1.25], [0, 0], color=LINE, lw=1.6)
    left.plot([0, 0], [-1.15, 1.25], color=LINE, lw=1.6)
    walked = np.linspace(0, angle, 60)
    left.plot(np.cos(walked), np.sin(walked), color=PINK, lw=4.5, solid_capstyle="round")
    arrow(left, (0, 0), tip, TEXT)
    left.plot([0, tip[0], tip[0]], [tip[1], tip[1], 0], color=MUTED, ls=(0, (4, 3)), lw=1.6)
    left.plot([0, tip[0]], [0, 0], color=BLUE, lw=5, solid_capstyle="round")
    left.plot([0, 0], [0, tip[1]], color=ORANGE, lw=5, solid_capstyle="round")
    left.text(tip[0] / 2, -0.07, "cos θ", color=BLUE, ha="center", va="top", fontweight="bold")
    left.text(-0.07, tip[1] / 2, "sin θ", color=ORANGE, ha="right", va="center", fontweight="bold")
    left.text(0.2, 0.09, "θ", ha="center")
    left.text(1.02, 0.56, "quãng đường\n= θ radian", color=PINK, va="center")
    left.set(xlim=(-1.25, 1.95), ylim=(-1.25, 1.3), aspect="equal", title="Đầu kim ở (cos θ, sin θ)")
    left.axis("off")

    right.axhline(0, color=LINE, lw=1.6)
    right.plot(t, np.cos(t), color=BLUE, lw=2.6)
    right.plot(t, np.sin(t), color=ORANGE, lw=2.6)
    right.plot([angle] * 2, tip, "o", color=TEXT, ms=7)
    right.text(5.55, 0.9, "cos θ", color=BLUE, fontweight="bold", ha="right")
    right.text(1.95, 1.06, "sin θ", color=ORANGE, fontweight="bold")
    right.set(ylim=(-1.2, 1.35), xlabel="góc θ (radian)", title="Quay đủ một vòng thì lặp lại")
    right.set_xticks([0, np.pi / 2, np.pi, 1.5 * np.pi, 2 * np.pi], ["0", "π/2", "π", "3π/2", "2π"])
    right.set_yticks([-1, 0, 1])
    fig.tight_layout()
    save(fig, "vong-tron-don-vi")


def linear_system():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.5))
    x = np.array([5, 45])
    left.plot(x, 70 - 2 * x, color=BLUE, lw=2.6)
    left.plot(x, (85 - x) / 3, color=ORANGE, lw=2.6)
    left.plot([25], [20], "o", color=TEXT, ms=10)
    left.text(12.5, 50, "2x + y = 70")
    left.text(34, 9.5, "x + 3y = 85")
    left.text(26.5, 24, "(25, 20)", fontweight="bold")
    left.set(xlim=(4, 48), ylim=(0, 62), xlabel="x: giá ly trà (nghìn)", ylabel="y: giá cái bánh (nghìn)", title="Theo hàng: hai đường cắt nhau")

    first, second = np.array([2, 1]) * 25, np.array([1, 3]) * 20
    arrow(right, (0, 0), first, BLUE)
    arrow(right, first, first + second, ORANGE)
    arrow(right, (0, 0), first + second, GREEN, 3)
    right.text(30, 6, "25 × cột 1", ha="center")
    right.text(63, 50, "20 × cột 2")
    right.text(66, 88.5, "b = (70, 85)", ha="center", fontweight="bold")
    right.set(xlim=(0, 92), ylim=(0, 97), xlabel="hóa đơn 1", ylabel="hóa đơn 2", title="Theo cột: ghép hai vector thành b")
    fig.tight_layout()
    save(fig, "he-phuong-trinh-hai-cach-nhin")


def projection():
    fig = plt.figure(figsize=(9.6, 4.4))
    ax = fig.add_subplot(1, 2, 1, projection="3d")
    corners = [(-0.6, -0.6, 0), (3.4, -0.6, 0), (3.4, 2.8, 0), (-0.6, 2.8, 0)]
    ax.add_collection3d(Poly3DCollection([corners], facecolor=BLUE, alpha=0.16, edgecolor=BLUE))
    b, p = np.array([2.2, 1.5, 2.3]), np.array([2.2, 1.5, 0])
    ax.quiver(0, 0, 0, *b, color=ORANGE, lw=2.8, arrow_length_ratio=0.09)
    ax.quiver(0, 0, 0, *p, color=GREEN, lw=2.8, arrow_length_ratio=0.11)
    ax.plot(*zip(p, b), color=MUTED, ls=(0, (4, 3)), lw=1.8)
    ax.text(2.25, 1.55, 2.45, "b", fontsize=16, fontweight="bold")
    ax.text(2.45, 1.45, -0.32, "p", fontsize=16, fontweight="bold")
    ax.text(2.4, 1.6, 1.15, "b − p", color=MUTED)
    ax.text(1.2, -1.0, -0.3, "span của các cột", color=MUTED, fontsize=12)
    ax.set(xlim=(-0.4, 3.2), ylim=(-0.4, 2.8), zlim=(0, 2.4), title="Điểm gần b nhất trong mặt phẳng")
    ax.view_init(elev=20, azim=-62)
    ax.set_axis_off()

    right = fig.add_subplot(1, 2, 2)
    values = np.array([5.1, 4.9, 5.3])
    right.axhline(5.1, color=GREEN, lw=2.6)
    right.vlines([1, 2, 3], values, 5.1, color=MUTED, ls=(0, (4, 3)), lw=2)
    right.plot([1, 2, 3], values, "o", color=ORANGE, ms=12, mec=SURFACE, mew=2)
    right.text(1.12, 5.088, "trung bình 5,1", va="top")
    for x, value in zip((1, 2, 3), values):
        up = value >= 5.1
        right.text(x, value + (0.035 if up else -0.035), f"{value:.1f} kg".replace(".", ","), ha="center", va="bottom" if up else "top")
    right.set(xlim=(0.5, 3.5), ylim=(4.78, 5.45), xlabel="lần cân", ylabel="khối lượng (kg)", title="Trung bình cộng cũng là một phép chiếu")
    right.set_xticks([1, 2, 3])
    fig.tight_layout()
    save(fig, "hinh-chieu-len-mat-phang")


def fourier():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13.2, 4.4), width_ratios=(1, 1.25, 1))
    ticks, labels = [0, np.pi, 2 * np.pi], ["0", "π", "2π"]
    t = np.linspace(0, 2 * np.pi, 1201)
    product = np.sin(t) * np.sin(2 * t)
    left.axhline(0, color=LINE, lw=1.6)
    left.fill_between(t, product, where=product > 0, color=GREEN, alpha=0.5, lw=0)
    left.fill_between(t, product, where=product < 0, color=ORANGE, alpha=0.5, lw=0)
    left.plot(t, product, color=TEXT, lw=2.2)
    left.text(np.pi, 0.93, "phần xanh bằng phần cam,\ncộng lại bằng 0", ha="center", va="bottom")
    left.set(ylim=(-0.95, 1.35), yticks=(-0.5, 0, 0.5), title="sin t nhân sin 2t")
    left.yaxis.set_major_formatter(COMMA)

    square = np.where(t < np.pi, 1.0, -1.0)
    middle.plot(t, square, color=MUTED, lw=2, ls=(0, (4, 3)))
    for waves, color, width in ((1, ORANGE, 2.2), (3, BLUE, 2.2), (15, GREEN, 2.2)):
        total = sum(4 / np.pi / k * np.sin(k * t) for k in range(1, 2 * waves, 2))
        middle.plot(t, total, color=color, lw=width, label=f"{waves} sóng")
    middle.set(ylim=(-1.4, 1.95), yticks=(-1, 0, 1), title="Ghép dần thành sóng vuông")
    middle.legend(frameon=False, labelcolor=TEXT, fontsize=12, loc="upper right", ncols=3, columnspacing=1.0, handlelength=1.2)
    for ax in (left, middle):
        ax.set(xlabel="t")
        ax.set_xticks(ticks, labels)

    k = np.arange(1, 10)
    size = np.where(k % 2, 4 / np.pi / k, 0)
    right.bar(k, size, color=BLUE, width=0.62)
    for wave in (1, 3, 5, 7, 9):
        right.text(wave, size[wave - 1] + 0.03, f"{size[wave - 1] ** 2 / 2:.0%}", ha="center", va="bottom", color=TEXT, fontweight="bold")
    right.set(ylim=(0, 1.5), xticks=k, yticks=(0, 0.5, 1), xlabel="k", title="Hệ số của sin kt,\nvà phần năng lượng nó giữ")
    right.yaxis.set_major_formatter(COMMA)
    fig.tight_layout()
    save(fig, "chuoi-fourier-song-vuong")


def svd_layers():
    y, x = np.mgrid[0:120, 0:160]
    image = 0.3 * x / 160 + 0.2 * y / 120
    image[(x - 50) ** 2 + (y - 60) ** 2 < 900] += 0.5
    image[30:90, 100:140] += 0.4
    U, s, Vt = np.linalg.svd(image, full_matrices=False)
    fig = plt.figure(figsize=(9.6, 4.6))
    grid = fig.add_gridspec(2, 3, width_ratios=[1, 1, 1.25])
    for cell, k in zip(((0, 0), (0, 1), (1, 0), (1, 1)), (1, 4, 12, None)):
        ax = fig.add_subplot(grid[cell])
        ax.imshow(image if k is None else U[:, :k] * s[:k] @ Vt[:k], cmap="gray", vmin=0, vmax=1)
        ax.set_title("ảnh gốc" if k is None else f"{k} lớp", fontsize=13)
        ax.axis("off")
    right = fig.add_subplot(grid[:, 2])
    right.semilogy(range(1, 21), s[:20], "o-", color=BLUE, lw=2, ms=6)
    right.set(xlabel="lớp thứ i", ylabel="giá trị suy biến (thang log)", title="Lớp đầu quan trọng nhất")
    fig.tight_layout()
    save(fig, "svd-nen-anh")


def calculus():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(11.4, 4.0))
    x = np.linspace(-0.3, 3.2, 200)
    left.plot(x, x**2, color=TEXT, lw=2.4)
    for h, color in ((1.6, PINK), (0.8, ORANGE)):
        slope = ((1 + h) ** 2 - 1) / h
        left.plot(x, 1 + slope * (x - 1), color=color, lw=1.8, label=f"h = {h:.1f}".replace(".", ","))
        left.plot([1 + h], [(1 + h) ** 2], "o", color=color, ms=8)
    left.plot(x, 1 + 2 * (x - 1), color=GREEN, lw=2.6, label="tiếp tuyến")
    left.plot([1], [1], "o", color=TEXT, ms=8)
    left.set(ylim=(-1.6, 9), xlabel="x", title="Cát tuyến thành tiếp tuyến")
    left.legend(frameon=False, labelcolor=TEXT, fontsize=12, loc="upper left")

    x = np.linspace(-5, 5, 400)
    middle.plot(x, np.sin(x), color=TEXT, lw=2.6, label="sin x")
    series = np.zeros_like(x)
    for order, color in ((1, PINK), (3, ORANGE), (5, GREEN)):
        series = series + (-1) ** (order // 2) * x**order / math.factorial(order)
        middle.plot(x, series, color=color, lw=2, label=f"bậc {order}")
    middle.set(ylim=(-2.6, 4.3), xlabel="x", title="Taylor chỉ đúng ở gần")
    middle.legend(frameon=False, labelcolor=TEXT, fontsize=11, ncols=2, loc="upper center")

    def curve(t):
        return 0.5 + 0.35 * t + 0.6 * np.sin(1.6 * t)

    edges = np.linspace(0, 4, 13)
    right.bar(edges[:-1], curve((edges[:-1] + edges[1:]) / 2), width=np.diff(edges), align="edge", color=BLUE, alpha=0.55, edgecolor=SURFACE, lw=2)
    t = np.linspace(-0.2, 4.2, 200)
    right.plot(t, curve(t), color=TEXT, lw=2.6)
    right.set(ylim=(0, 2.1), xlabel="x", title="Cộng 12 lát mỏng")
    fig.tight_layout()
    save(fig, "dao-ham-taylor-tich-phan")


def convexity():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(11.4, 4.0))
    x = np.linspace(-2.2, 2.6, 300)
    left.plot(x, 0.8 * x**2 - 0.2 * x, color=BLUE, lw=2.6)
    a, b = -1.6, 2.1
    fa, fb = 0.8 * a**2 - 0.2 * a, 0.8 * b**2 - 0.2 * b
    left.plot([a, b], [fa, fb], "o-", color=ORANGE, lw=2.2, ms=8)
    left.text(0.1, 3.35, "dây cung nằm trên", ha="center")
    left.set(ylim=(-0.6, 5), title="Lồi: một đáy duy nhất")

    def bumpy(t):
        return 0.25 * t**4 - 1.1 * t**2 + 0.45 * t + 2

    middle.plot(x, bumpy(x), color=BLUE, lw=2.6)
    a, b = -2.05, 1.9
    middle.plot([a, b], [bumpy(a), bumpy(b)], "o-", color=ORANGE, lw=2.2, ms=8)
    middle.text(-1.45, 0.02, "đáy thật", ha="center", va="top")
    middle.text(1.45, 0.98, "hố giả", ha="center", va="top")
    middle.set(ylim=(-0.7, 4.4), title="Không lồi: nhiều hố")
    for ax in (left, middle):
        ax.set_xticks([])
        ax.set_yticks([])

    X, Y = np.meshgrid(np.linspace(0.5, 21, 200), np.linspace(0.5, 21, 200))
    right.contour(X, Y, X * Y, levels=[25, 60, 100, 160, 240], colors=MUTED, linewidths=1.3)
    right.plot([0, 20], [20, 0], color=ORANGE, lw=2.8)
    right.plot([10], [10], "o", color=TEXT, ms=9)
    arrow(right, (10, 10), (13.6, 13.6), GREEN)
    plain = {"facecolor": SURFACE, "edgecolor": "none", "pad": 2}
    right.text(14, 14.2, "gradient", va="center", bbox=plain)
    right.text(4.6, 2.6, "x + y = 20", ha="center", va="center", bbox=plain)
    right.annotate("", xy=(16.6, 3.2), xytext=(8.4, 2.6), arrowprops={"arrowstyle": "-", "color": TEXT, "lw": 1})
    right.set(xlim=(0, 21), ylim=(0, 21), aspect="equal", xlabel="x", ylabel="y", title="Ràng buộc chạm đồng mức")
    fig.tight_layout()
    save(fig, "ham-loi-va-lagrange")


def probability():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.2))
    people = np.arange(1, 81)
    shared = 1 - np.cumprod(1 - (people - 1) / 365)
    left.plot(people, shared, color=BLUE, lw=2.8)
    left.plot([23], [shared[22]], "o", color=ORANGE, ms=10, mec=SURFACE, mew=2)
    left.text(25, shared[22] - 0.02, "23 người: 50,7%", va="center")
    left.set(xlabel="số người trong phòng", ylabel="xác suất có trùng ngày sinh", title="Trùng ngày sinh", ylim=(0, 1.03))
    left.set_yticks([0, 0.25, 0.5, 0.75, 1], ["0%", "25%", "50%", "75%", "100%"])

    flips = np.unique(np.geomspace(1, 10_000, 260).astype(int))
    rng = np.random.default_rng(3)
    for color in (BLUE, ORANGE, GREEN, PINK, MUTED):
        heads = np.cumsum(rng.random(10_000) < 0.5)
        right.semilogx(flips, heads[flips - 1] / flips, color=color, lw=1.7)
    right.axhline(0.5, color=TEXT, lw=1.4, ls=(0, (4, 3)))
    right.set(ylim=(0, 1), xlabel="số lần tung (thang log)", ylabel="tỉ lệ mặt ngửa", title="Năm chuỗi tung đồng xu")
    right.set_xticks([1, 10, 100, 1000, 10_000], ["1", "10", "100", "1.000", "10.000"])
    right.set_yticks([0, 0.25, 0.5, 0.75, 1], ["0%", "25%", "50%", "75%", "100%"])
    fig.tight_layout()
    save(fig, "sinh-nhat-va-luat-so-lon")


def distributions():
    fig, axes = plt.subplots(2, 3, figsize=(11.4, 5.6))
    k = np.arange(0, 21)
    binomial = [math.comb(20, i) * 0.3**i * 0.7 ** (20 - i) for i in k]
    axes[0, 0].bar(k, binomial, color=BLUE, width=0.75)
    axes[0, 0].set_title("Nhị thức: n = 20, p = 0,3")
    poisson = [12.0**i * math.exp(-12) / math.factorial(i) for i in range(26)]
    axes[0, 1].bar(range(26), poisson, color=BLUE, width=0.75)
    axes[0, 1].set_title("Poisson: trung bình 12")
    axes[0, 2].fill_between([0, 10], [0.1, 0.1], color=BLUE, alpha=0.55)
    axes[0, 2].plot([0, 0, 10, 10], [0, 0.1, 0.1, 0], color=BLUE, lw=2.4)
    axes[0, 2].set(xlim=(-2, 12), ylim=(0, 0.16), title="Đều trên [0, 10]")
    x = np.linspace(0, 20, 300)
    axes[1, 0].fill_between(x, np.exp(-x / 4) / 4, color=BLUE, alpha=0.55)
    axes[1, 0].plot(x, np.exp(-x / 4) / 4, color=BLUE, lw=2.4)
    axes[1, 0].set(ylim=(0, 0.28), title="Mũ: trung bình 4")

    def normal(t, mean=0.0, sd=1.0):
        return np.exp(-(((t - mean) / sd) ** 2) / 2) / (sd * math.sqrt(2 * math.pi))

    z = np.linspace(-4, 4, 400)
    axes[1, 1].plot(z, normal(z), color=BLUE, lw=2.4)
    inner = np.abs(z) <= 1
    axes[1, 1].fill_between(z[inner], normal(z[inner]), color=BLUE, alpha=0.55)
    axes[1, 1].text(0, 0.15, "68%", ha="center", fontweight="bold")
    axes[1, 1].set(ylim=(0, 0.46), title="Chuẩn: trung bình 0, lệch chuẩn 1")
    rng = np.random.default_rng(0)
    last = axes[1, 2]
    for n, color in ((1, PINK), (5, ORANGE), (30, GREEN)):
        means = rng.exponential(1.0, size=(200_000, n)).mean(axis=1)
        heights, edges = np.histogram(means, bins=np.linspace(0, 3, 61), density=True)
        last.plot((edges[1:] + edges[:-1]) / 2, heights, color=color, lw=2.4, label=f"n = {n}")
    last.legend(frameon=False, labelcolor=TEXT, fontsize=12)
    last.set(ylim=(0, 2.4), title="Trung bình của n giá trị mũ")
    for ax in axes.flat:
        ax.set_yticks([])
        ax.spines["left"].set_visible(False)
    fig.tight_layout()
    save(fig, "cac-phan-phoi")


def inference():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.6))
    rng = np.random.default_rng(2)
    truth, n = 0.05, 2000
    for row in range(40):
        rate = rng.binomial(n, truth) / n
        half = 1.96 * math.sqrt(rate * (1 - rate) / n)
        hit = abs(rate - truth) <= half
        left.plot([rate - half, rate + half], [row, row], color=BLUE if hit else ORANGE, lw=2 if hit else 3.2)
        left.plot([rate], [row], "o", color=BLUE if hit else ORANGE, ms=4)
    left.axvline(truth, color=TEXT, lw=1.6)
    left.set(xlabel="tỉ lệ bấm", ylabel="lần khảo sát", title="40 khoảng tin cậy 95%", yticks=[])
    left.set_xticks([0.035, 0.05, 0.065], ["3,5%", "5% (thật)", "6,5%"])

    se = 0.00718
    x = np.linspace(-0.028, 0.028, 500)
    density = np.exp(-((x / se) ** 2) / 2)
    right.plot(x, density, color=BLUE, lw=2.6)
    for side in (x <= -0.009, x >= 0.009):
        right.fill_between(x[side], density[side], color=ORANGE, alpha=0.8)
    right.axvline(0.009, color=TEXT, lw=1.4, ls=(0, (4, 3)))
    right.text(0.0098, 0.86, "quan sát được:\nhơn 0,9 điểm %", va="center", fontsize=12)
    right.text(0, 0.33, "p-value\nlà hai đuôi\ntô màu:\n0,21", ha="center", va="center", fontsize=12)
    right.set(ylim=(0, 1.12), xlabel="chênh lệch giữa hai nút", title="Nếu hai nút như nhau", yticks=[])
    right.spines["left"].set_visible(False)
    right.set_xticks([-0.02, -0.01, 0, 0.01, 0.02], ["−2%", "−1%", "0", "+1%", "+2%"])
    fig.tight_layout()
    save(fig, "khoang-tin-cay-va-p-value")


def information():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(11.4, 4.0))
    p = np.linspace(0.001, 0.999, 400)
    left.plot(p, -(p * np.log2(p) + (1 - p) * np.log2(1 - p)), color=BLUE, lw=2.8)
    left.plot([0.5, 0.9], [1, 0.469], "o", color=ORANGE, ms=9, mec=SURFACE, mew=2)
    left.text(0.5, 1.04, "cân: 1 bit", ha="center")
    left.text(0.87, 0.44, "lệch 90%:\n0,47 bit", ha="right", va="center")
    left.set(ylim=(0, 1.16), xlabel="xác suất ra ngửa", ylabel="entropy (bit)", title="Khó đoán nhất ở giữa")

    q = np.linspace(0.005, 1, 400)
    middle.plot(q, -np.log(q), color=BLUE, lw=2.8)
    for value, label, dx in ((0.01, "0,01: phạt 4,6", 0.05), (0.7, "0,7: phạt 0,36", -0.12)):
        middle.plot([value], [-math.log(value)], "o", color=ORANGE, ms=9, mec=SURFACE, mew=2)
        middle.text(value + dx, -math.log(value) + (0 if dx > 0 else 0.45), label, va="center")
    middle.set(ylim=(0, 5.4), xlabel="xác suất gán cho lớp đúng", ylabel="loss (nat)", title="Tự tin mà sai thì đau")

    truth, belief = np.array([0.5, 0.3, 0.15, 0.05]), np.full(4, 0.25)
    x = np.arange(4)
    right.bar(x - 0.21, truth, width=0.38, color=BLUE, label="thực tế p")
    right.bar(x + 0.21, belief, width=0.38, color=ORANGE, label="niềm tin q")
    forward, backward = (truth * np.log(truth / belief)).sum(), (belief * np.log(belief / truth)).sum()
    right.text(3.45, 0.41, f"KL(p‖q) = {forward:.2f}\nKL(q‖p) = {backward:.2f}".replace(".", ","), ha="right", va="center")
    right.legend(frameon=False, labelcolor=TEXT, fontsize=12, loc="upper right", ncols=2, columnspacing=1.0)
    right.set(ylim=(0, 0.62), title="KL không đối xứng", xticks=x)
    right.set_xticklabels(["A", "B", "C", "D"])
    fig.tight_layout()
    save(fig, "entropy-va-kl")


def joint_entropy():
    fig, (left, right) = plt.subplots(1, 2, figsize=(11.4, 4.2), width_ratios=(1.25, 1))
    joint, first, second = 1.5, 1.0, 0.811
    start = joint - second
    rows = (
        (3, 0, joint, start / 2, MUTED, "H(X, Y) = 1,5"),
        (2, 0, first, start / 2, BLUE, "H(X) = 1"),
        (1, start, second, (first + joint) / 2, ORANGE, "H(Y) = 0,811"),
        (0, start, first - start, (start + first) / 2, GREEN, "I = 0,311"),
    )
    for row, begin, width, middle, color, label in rows:
        left.barh(row, width, left=begin, height=0.62, color=color, alpha=0.55, edgecolor=color, lw=1.6)
        left.text(middle, row, label, ha="center", va="center", color=TEXT, fontweight="bold")
    for x in (start, first):
        left.plot([x, x], [-0.31, 3.31], color=TEXT, ls=(0, (4, 3)), lw=1.4)
    left.text(start / 2, 0, "H(X | Y) = 0,689", ha="center", va="center", color=MUTED)
    left.text((first + joint) / 2, 0, "H(Y | X) = 0,5", ha="center", va="center", color=MUTED)
    left.set(xlim=(-0.02, 1.52), ylim=(-0.5, 3.6), yticks=[], xlabel="bit", title="Hai biến chồng lên nhau bao nhiêu?")
    left.set_xticks([0, 0.5, 1, 1.5])
    left.xaxis.set_major_formatter(COMMA)

    x = np.linspace(-3.6, 3.6, 1441)
    half = math.sqrt(3)
    curves = (
        (np.exp(-(x**2) / 2) / math.sqrt(2 * math.pi), GREEN, "chuẩn: 2,05 bit"),
        (np.exp(-math.sqrt(2) * np.abs(x)) / math.sqrt(2), ORANGE, "Laplace: 1,94 bit"),
        (np.where(np.abs(x) < half, 1 / (2 * half), 0), BLUE, "đều: 1,79 bit"),
    )
    for density, color, label in curves:
        right.plot(x, density, color=color, lw=2.6, label=label)
    right.legend(frameon=False, labelcolor=TEXT, fontsize=12, loc="upper right")
    right.set(xlim=(-3.6, 3.6), ylim=(0, 0.95), yticks=(0, 0.4, 0.8), xlabel="x", title="Cùng phương sai 1,\nphân phối chuẩn khó đoán nhất")
    right.yaxis.set_major_formatter(COMMA)
    fig.tight_layout()
    save(fig, "entropy-hai-bien")


if __name__ == "__main__":
    unit_circle()
    linear_system()
    projection()
    fourier()
    svd_layers()
    calculus()
    convexity()
    probability()
    distributions()
    inference()
    information()
    joint_entropy()
