"""Vẽ hình cho các bài chuyên đề của Module 1 vào public/images/.

- so-thuc-va-on-dinh-so.svg (bài so-thuc-va-on-dinh-so): vạch chia của số dấu phẩy động, sai số đạo hàm theo bước h, phương sai bằng FP32.
- suy-luan-bayes.svg (bài suy-luan-bayes): posterior nhọn dần theo số đánh giá, dự báo ngày mai khi tin một con số và khi giữ cả phân phối.
- monte-carlo-va-chuoi-markov.svg (bài monte-carlo-va-chuoi-markov): sai số của chia lưới và Monte Carlo ở 1 và 8 chiều, đường đi của Metropolis với ba cỡ bước.
- chon-kiem-dinh-thong-ke.svg (bài chon-kiem-dinh-thong-ke): cùng ba trung bình nhưng độ ồn khác nhau, và phân phối của F khi xáo nhãn.
- ho-hang-phan-phoi.svg (bài phan-phoi-xac-suat): phân phối nào sinh ra phân phối nào.
- giai-tich-2.svg (bài giai-tich-2): tổng riêng của ba chuỗi, xác suất hai người gặp nhau, các bước Euler của ly cà phê nguội.
- quy-hoach-tuyen-tinh-va-doi-ngau.svg (bài quy-hoach-tuyen-tinh-va-doi-ngau): vùng làm được của lò bánh, hàm đối ngẫu là cái sàn, dưới đạo hàm của |x|.

Chạy từ thư mục gốc: python scripts/figures/module_1_chuyen_de.py
"""

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.ticker import FuncFormatter
from module_0_cong_cu import box
from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, PINK, SURFACE, TEXT, arrow, save
from scipy import integrate, stats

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


def bayes():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.6), width_ratios=(1, 1.12))
    theta = np.linspace(0.35, 0.999, 600)
    for (k, n), color, name in (((0, 0), MUTED, "chưa có đánh giá"), ((3, 3), ORANGE, "3 khen trên 3"), ((18, 20), BLUE, "18 khen trên 20"), ((180, 200), GREEN, "180 khen trên 200")):
        curve = stats.beta(8 + k, 2 + n - k).pdf(theta)
        left.plot(theta, curve, color=color, lw=2.6, label=name)
        left.fill_between(theta, curve, color=color, alpha=0.12)
    left.set(xlim=(0.35, 1), ylim=(0, 20), xlabel="tỉ lệ khách khen thật", title="Càng nhiều đánh giá, càng ít nghi ngờ")
    left.set_yticks([])
    left.xaxis.set_major_formatter(PERCENT)
    legend_below(left, 2)

    count = np.arange(3, 31)
    right.bar(count - 0.21, stats.poisson(15).pmf(count), 0.4, color=ORANGE, label="tin chắc sức mua là 15")
    right.bar(count + 0.21, stats.nbinom(49, 3.25 / 4.25).pmf(count), 0.4, color=BLUE, label="giữ cả phân phối")
    right.plot([21.5, 21.5], [0, 0.062], color=TEXT, lw=1.4, ls="--")
    right.text(22, 0.058, "bán hơn 21 ổ", color=TEXT, fontsize=12, va="center")
    right.text(22, 0.050, "5%", color=ORANGE, fontsize=13, va="center")
    right.text(25, 0.050, "8%", color=BLUE, fontsize=13, va="center")
    right.set(xlim=(2.4, 30.6), ylim=(0, 0.112), xlabel="số ổ bán được ngày mai", title="Hai cách đoán ngày mai")
    right.set_yticks([0, 0.05, 0.1])
    right.yaxis.set_major_formatter(PERCENT)
    legend_below(right, 2)
    fig.tight_layout(w_pad=2)
    save(fig, "suy-luan-bayes")


def random_sampling():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.7), width_ratios=(1, 1.15))
    rng = np.random.default_rng(0)
    exact = integrate.quad(lambda x: np.exp(-3 * (x - 0.3) ** 2), 0, 1)[0]
    for d, color, sides in ((1, BLUE, (4, 8, 16, 64, 256, 1024)), (8, ORANGE, (2, 3, 4, 5))):
        grid = [abs((np.exp(-3 * ((np.arange(m) + 0.5) / m - 0.3) ** 2).mean() / exact) ** d - 1) for m in sides]
        left.plot([m**d for m in sides], grid, color=color, lw=2.4, ls="--", marker="s", ms=5, label=f"chia lưới, {d} chiều")
        sizes = [4, 16, 64, 256, 1024, 4096, 16384, 65536]
        errors = []
        for n in sizes:
            runs = [np.exp(-3 * ((rng.random((n, d)) - 0.3) ** 2).sum(axis=1)).mean() / exact**d - 1 for _ in range(60)]
            errors.append(np.sqrt(np.mean(np.square(runs))))
        left.plot(sizes, errors, color=color, lw=2.4, marker="o", ms=5, label=f"Monte Carlo, {d} chiều")
    left.set(xscale="log", yscale="log", xlim=(3, 6e5), ylim=(6e-6, 2), xlabel="số điểm phải tính", title="Sai số khi số chiều tăng")
    power_ticks(left, "x", (1, 2, 3, 4, 5))
    power_ticks(left, "y", (-5, -4, -3, -2, -1, 0))
    legend_below(left, 2)

    x = (np.array([24, 26, 27, 28, 29, 30, 30, 31, 32, 33, 34, 35]) - 30) / 3
    y = np.array([0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 1])
    height = lambda t: np.sum(y * (t[0] + t[1] * x) - np.logaddexp(0, t[0] + t[1] * x)) - t @ t / 12.5
    right.axhspan(0.28, 3.96, color=LINE, alpha=0.45, lw=0)
    for step, color, name in ((0.05, ORANGE, "bước 0,05"), (12, PINK, "bước 12"), (1, GREEN, "bước 1")):
        t, path = np.array([0.0, -4.0]), []
        for _ in range(1000):
            new = t + step * rng.normal(size=2)
            if np.log(rng.random()) < height(new) - height(t):
                t = new
            path.append(t[1])
        right.plot(path, color=color, lw=1.6 if step == 1 else 2.6, label=name)
    right.text(990, -0.7, "dải 95% của posterior", color=MUTED, fontsize=11, ha="right")
    right.set(xlim=(0, 1000), ylim=(-4.6, 7), xlabel="bước đi thứ mấy", title="Ba người đi lang thang")
    right.set_yticks([-4, -2, 0, 2, 4, 6])
    legend_below(right, 3)
    fig.tight_layout(w_pad=2)
    save(fig, "monte-carlo-va-chuoi-markov")


def anova_f(groups):
    everything = np.concatenate(groups)
    between = sum(len(g) * (g.mean() - everything.mean()) ** 2 for g in groups) / (len(groups) - 1)
    within = sum(((g - g.mean()) ** 2).sum() for g in groups) / (len(everything) - len(groups))
    return between / within


def choose_test():
    fig, axes = plt.subplots(1, 3, figsize=(12.6, 4.2), width_ratios=(1, 1, 1.25))
    quiet = np.array([[31, 28, 35, 30, 33, 29], [36, 38, 33, 40, 35, 37], [30, 34, 32, 29, 36, 31]], float)
    means = quiet.mean(axis=1, keepdims=True)
    noisy = means + 4 * (quiet - means)
    for ax, data, title in zip(axes, (quiet, noisy), ("Ít ồn", "Ồn gấp bốn")):
        for k, (row, color) in enumerate(zip(data, (BLUE, ORANGE, GREEN))):
            ax.scatter(k + np.linspace(-0.24, 0.24, 6), row, color=color, s=46, alpha=0.9, lw=0)
            ax.plot([k - 0.36, k + 0.36], [row.mean()] * 2, color=TEXT, lw=2.4)
        ax.set(xlim=(-0.6, 2.6), ylim=(10, 58), title=f"{title}: F = {anova_f(list(data)):.1f}".replace(".", ","))
        ax.set_xticks(range(3), ["thợ 0", "thợ 1", "thợ 2"], fontsize=12)
        ax.tick_params(axis="x", length=0)
    axes[0].set_ylabel("phút thay xích")

    rng = np.random.default_rng(0)
    pool = quiet.ravel()
    shuffled = [anova_f(np.split(rng.permutation(pool), 3)) for _ in range(10_000)]
    right = axes[2]
    right.hist(np.minimum(shuffled, 9.9), bins=np.arange(0, 10.2, 0.25), color=MUTED, alpha=0.75)
    seen = anova_f(list(quiet))
    right.plot([seen, seen], [0, 1500], color=PINK, lw=2.6)
    right.text(seen, 1580, "F thật: 7,9", color=PINK, ha="center", va="bottom", fontsize=13)
    right.set(xlim=(0, 10), xlabel="F sau mỗi lần xáo nhãn thợ", title="Xáo nhãn 10.000 lần")
    right.set_yticks([])
    fig.tight_layout(w_pad=2)
    save(fig, "chon-kiem-dinh-thong-ke")


def family():
    """Sơ đồ họ hàng: mũi tên đi từ phân phối gốc tới phân phối nó sinh ra."""
    fig, ax = plt.subplots(figsize=(12.6, 6.4))
    width, height, columns, rows = 2.2, 0.8, (0, 3.9, 7.8, 11.7), (5.4, 3.6, 1.8, 0)
    places = {
        "Bernoulli": (0, 0, BLUE), "Nhị thức": (1, 0, BLUE), "Poisson": (2, 0, BLUE), "Nhị thức âm": (3, 0, BLUE),
        "Hình học": (0, 1, BLUE), "Đa thức": (1, 1, BLUE), "Mũ": (2, 1, GREEN), "Gamma": (3, 1, GREEN),
        "Chuẩn": (1, 2, ORANGE), "Khi bình phương": (2, 2, ORANGE), "F": (3, 2, ORANGE),
        "Log-chuẩn": (1, 3, ORANGE), "t": (2, 3, ORANGE),
    }
    for name, (column, row, color) in places.items():
        box(ax, columns[column], rows[row], width, height, name, color=color, fontweight="bold")
    across = [
        ("Bernoulli", "Nhị thức", "đếm qua\nn lần thử"), ("Nhị thức", "Poisson", "n rất lớn,\np rất nhỏ"),
        ("Poisson", "Nhị thức âm", "tốc độ mỗi\nngày mỗi khác"), ("Mũ", "Gamma", "chờ đủ\na lần"),
        ("Chuẩn", "Khi bình phương", "cộng bình\nphương k số"), ("Khi bình phương", "F", "tỉ số của\nhai cái"),
    ]
    down = [
        ("Bernoulli", "Hình học", "thử tới khi có"), ("Nhị thức", "Đa thức", "hơn hai kết quả"),
        ("Poisson", "Mũ", "chờ lần kế tiếp"), ("Chuẩn", "Log-chuẩn", "lấy e mũ"),
        ("Khi bình phương", "t", "số chuẩn chia cho căn của nó"),
    ]
    for start, end, note in across:
        (a, r, _), (b, _, _) = places[start], places[end]
        y = rows[r] + height / 2
        arrow(ax, (columns[a] + width + 0.08, y), (columns[b] - 0.08, y), MUTED, width=1.8)
        ax.text((columns[a] + width + columns[b]) / 2, y + 0.12, note, color=TEXT, ha="center", va="bottom", fontsize=11.5)
    for start, end, note in down:
        (a, r, _), (_, q, _) = places[start], places[end]
        x = columns[a] + width / 2
        arrow(ax, (x, rows[r] - 0.08), (x, rows[q] + height + 0.08), MUTED, width=1.8)
        ax.text(x + 0.16, (rows[r] + rows[q] + height) / 2, note, color=TEXT, ha="left", va="center", fontsize=11.5)
    arrow(ax, (columns[1] - 1.6, rows[2] + height / 2), (columns[1] - 0.08, rows[2] + height / 2), MUTED, width=1.8)
    ax.text(columns[1] - 1.7, rows[2] + height / 2, "cộng rất nhiều\nthứ nhỏ lại", color=TEXT, ha="right", va="center", fontsize=11.5)
    for y, name, color in ((1.05, "đếm", BLUE), (0.55, "chờ", GREEN), (0.05, "đo", ORANGE)):
        ax.plot(0.1, y, "s", color=color, ms=13)
        ax.text(0.35, y, name, color=TEXT, va="center", fontsize=12.5)
    ax.set(xlim=(-0.1, 14), ylim=(-0.3, 6.6))
    ax.axis("off")
    fig.tight_layout()
    save(fig, "ho-hang-phan-phoi")


def calculus_two():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13.2, 4.5), width_ratios=(1.1, 0.95, 1.1))
    n = np.arange(1, 100_001, dtype=float)
    for terms, color, name in ((1 / n, ORANGE, "1/n"), (0.7 ** (n - 1), GREEN, "0,7ⁿ⁻¹"), (1 / n**2, BLUE, "1/n²")):
        left.semilogx(n, np.cumsum(terms), color=color, lw=2.6)
        left.text(1.4e5, terms.sum(), name, color=color, va="center", fontweight="bold")
    left.set(xlim=(1, 1.6e6), ylim=(0, 13), xlabel="số hạng đã cộng", title="Tổng riêng của ba chuỗi")
    power_ticks(left, "x", (0, 1, 2, 3, 4, 5))

    wait = 0.25
    middle.fill([0, wait, 1, 1, 1 - wait, 0], [0, 0, 1 - wait, 1, 1, wait], color=GREEN, alpha=0.45, lw=0)
    middle.plot([0, 1, 1, 0, 0], [0, 0, 1, 1, 0], color=MUTED, lw=1.6)
    middle.text(0.5, 0.5, "gặp nhau\n43,75%", color=TEXT, ha="center", va="center", fontweight="bold")
    for x, y in ((0.24, 0.8), (0.78, 0.2)):
        middle.text(x, y, "lỡ hẹn", color=MUTED, ha="center", va="center")
    ticks = [0, 0.25, 0.5, 0.75, 1]
    names = ["5:00", "5:15", "5:30", "5:45", "6:00"]
    middle.set_xticks(ticks, names, fontsize=11)
    middle.set_yticks(ticks, names, fontsize=11)
    middle.set(xlim=(0, 1), ylim=(0, 1), aspect="equal", xlabel="người thứ nhất tới", ylabel="người thứ hai tới", title="Hẹn từ 5 tới 6 giờ, chờ 15 phút")

    k = np.log(65 / 40) / 10
    t = np.linspace(0, 40, 200)
    right.plot(t, 25 + 65 * np.exp(-k * t), color=TEXT, lw=2.8, label="đúng")
    for h, color in ((5, BLUE), (10, ORANGE)):
        steps = np.arange(0, 41, h)
        right.plot(steps, 25 + 65 * (1 - k * h) ** (steps / h), "o-", color=color, lw=2, ms=6, label=f"Euler, bước {h} phút")
    right.axhline(25, color=MUTED, ls=(0, (4, 3)), lw=1.6)
    right.text(40, 21.5, "nhiệt độ phòng", color=MUTED, ha="right", va="top", fontsize=12)
    right.set(xlim=(0, 41), ylim=(10, 95), xlabel="phút", title="Ly cà phê nguội dần (độ C)")
    right.legend(frameon=False, labelcolor=TEXT, fontsize=12, loc="upper right")
    fig.tight_layout()
    save(fig, "giai-tich-2")


def duality():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13.2, 4.6), width_ratios=(1.15, 1, 1))
    left.fill([0, 5, 3, 0], [0, 0, 4, 7], color=GREEN, alpha=0.35, lw=0)
    left.plot([1.5, 5], [7, 0], color=BLUE, lw=2)
    left.plot([0, 7], [7, 0], color=PINK, lw=2)
    left.text(1.95, 7.25, "giờ lò", color=BLUE, va="center")
    left.text(5.75, 1.55, "giờ công", color=PINK, va="center")
    for profit, style in ((12, (0, (2, 3))), (18, (0, (2, 3))), (24, "-")):
        left.plot([0, profit / 4], [profit / 3, 0], color=ORANGE, ls=style, lw=2.4 if style == "-" else 1.7)
    for x, y, dx, dy in ((0, 0, 0.2, 0.35), (5, 0, -0.45, 0.35), (3, 4, 0.3, 0.3), (0, 7, 0.2, -0.75)):
        left.plot(x, y, "o", color=TEXT, ms=8, clip_on=False, zorder=5)
        left.text(x + dx, y + dy, f"{4 * x + 3 * y}", color=TEXT, fontweight="bold", ha="right" if x == 5 else "left")
    left.text(1.35, 1.35, "làm được", color=GREEN, ha="center", fontweight="bold")
    left.set(xlim=(0, 7.4), ylim=(0, 8.3), xlabel="mẻ bánh mì", ylabel="mẻ bánh ngọt", title="Lời giải nằm ở góc (3, 4)")

    lam = np.linspace(0, 4, 200)
    middle.plot(lam, lam - lam**2 / 4, color=BLUE, lw=2.8)
    middle.fill_between(lam, lam - lam**2 / 4, color=BLUE, alpha=0.18, lw=0)
    middle.axhline(1, color=ORANGE, lw=2.2)
    middle.plot(2, 1, "o", color=TEXT, ms=9, zorder=5)
    middle.text(0.06, 1.05, "đáp số bài gốc = 1", color=ORANGE, va="bottom")
    middle.text(2, 0.4, "mỗi λ cho\nmột cái sàn q(λ)", color=TEXT, ha="center", va="center")
    middle.set(xlim=(0, 4), ylim=(0, 1.3), xlabel="mức phạt λ", title="Sàn cao nhất chạm đáp số")
    middle.yaxis.set_major_formatter(COMMA)

    x = np.linspace(-2, 2, 201)
    right.fill_between(x, -np.abs(x), np.abs(x), color=GREEN, alpha=0.18, lw=0)
    for slope in (-0.6, 0, 0.35, 0.8):
        right.plot(x, slope * x, color=GREEN, lw=1.7)
    right.plot(x, np.abs(x), color=TEXT, lw=3)
    right.plot(0, 0, "o", color=ORANGE, ms=9, zorder=5)
    right.text(-1.15, 1.45, "|x|", color=TEXT, fontweight="bold", ha="left")
    right.text(0, -1.35, "mọi độ dốc từ −1 tới 1\nđều là dưới đạo hàm tại 0", color=GREEN, ha="center", va="center")
    right.set(xlim=(-2, 2), ylim=(-1.8, 2), xlabel="x", title="Góc nhọn có nhiều dưới đạo hàm")
    right.set(xticks=(-2, -1, 0, 1, 2), yticks=(-1, 0, 1, 2))
    fig.tight_layout()
    save(fig, "quy-hoach-tuyen-tinh-va-doi-ngau")


if __name__ == "__main__":
    floating()
    bayes()
    random_sampling()
    choose_test()
    family()
    calculus_two()
    duality()
