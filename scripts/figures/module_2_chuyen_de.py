"""Vẽ hình cho các bài chuyên đề của Module 2 vào public/images/.

- do-sieu-tham-so.svg (bài chon-mo-hinh-va-do-sieu-tham-so): lưới so với ngẫu nhiên, và điểm của người thắng cuộc.
- giai-thich-mo-hinh.svg (bài giai-thich-mo-hinh): PDP nằm ngang trong khi ICE tách đôi, và thác nước Shapley của một tin đăng.
- hoi-quy-mo-rong.svg (bài hoi-quy-mo-rong): Poisson so với tuyến tính, và ba đường phân vị.
- phan-cum-nang-cao.svg (bài phan-cum-gmm-dbscan): elip của GMM, DBSCAN trên hai vầng trăng, cây phân cấp.
- tsne-va-umap.svg (bài tsne-va-umap): PCA so với t-SNE trên ảnh chữ số, và cụm giả trên dữ liệu nhiễu.
- phat-hien-bat-thuong.svg (bài phat-hien-bat-thuong): elip Mahalanobis, và số lần chia để cô lập một điểm.
- hoc-khi-it-nhan.svg (bài hoc-khi-it-nhan): active learning, lan truyền nhãn trên hai vầng trăng, tự học khi quá ít nhãn.
- van-ban-va-tf-idf.svg (bài van-ban-va-tf-idf): bảng TF-IDF của năm bình luận, và đường học của hai bài toán.
- chuoi-thoi-gian.svg (bài chuoi-thoi-gian): ba năm bán cà phê, tự tương quan, và sơ đồ backtest.
- arima-va-du-bao-bang-ml.svg (bài arima-va-du-bao-bang-ml): hai bước ngẫu nhiên, một lần dự báo 28 ngày, và bảng sai số.
- he-goi-y.svg (bài he-goi-y): bảng khách và quán, bản đồ quán theo vector tự học, đoán sao so với gợi ý.

Chạy từ thư mục gốc: python scripts/figures/module_2_chuyen_de.py
"""

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from matplotlib.colors import LinearSegmentedColormap
from matplotlib.ticker import FuncFormatter
from matplotlib.patches import Ellipse
from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, PINK, SURFACE, TEXT, arrow, save
from scipy.cluster.hierarchy import dendrogram, linkage
from scipy.stats import chi2
from sklearn.cluster import DBSCAN
from sklearn.datasets import load_digits, make_blobs, make_moons
from sklearn.decomposition import PCA
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.manifold import TSNE
from sklearn.mixture import GaussianMixture
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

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


def beyond_least_squares():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.8))
    rng = np.random.default_rng(3)
    t = rng.uniform(16, 38, 130)
    cups = rng.poisson(np.exp(0.9 + 0.09 * (t - 28)))
    left.plot(t, cups + rng.uniform(-0.12, 0.12, t.size), "o", color=MUTED, ms=4, alpha=0.6)
    grid = np.linspace(14, 38, 100)
    slope, intercept = np.polyfit(t, cups, 1)
    left.axhline(0, color=LINE, lw=1.4)
    left.plot(grid, slope * grid + intercept, color=ORANGE, lw=2.8, ls=(0, (6, 3)), label="tuyến tính: có lúc âm")
    left.plot(grid, np.exp(0.9 + 0.09 * (grid - 28)), color=BLUE, lw=2.8, label="Poisson: luôn dương")
    left.set(xlabel="nhiệt độ (°C)", ylabel="số ly mỗi giờ", title="Nhãn là số đếm")
    legend_below(left)

    km = rng.uniform(0.5, 10, 260)
    minutes = 8 + 3 * km + rng.gamma(2, 0.6 * km)
    right.plot(km, minutes, "o", color=MUTED, ms=4, alpha=0.55)
    x = np.linspace(0.3, 10, 50)
    # Phân vị của Gamma(2) có thang 1: 0,532; 1,678; 3,890
    for q, color, style, label in ((3.89, ORANGE, "-", "90%"), (1.678, TEXT, "-", "50%"), (0.532, BLUE, "-", "10%")):
        line = 8 + 3 * x + 0.6 * q * x
        right.plot(x, line, color=color, lw=2.6, ls=style)
        right.text(10.15, line[-1], label, color=color, va="center", fontsize=13)
    right.set(xlim=(0, 11.4), xlabel="quãng đường (km)", ylabel="phút giao hàng", title="Ba đường phân vị xòe ra")
    fig.tight_layout()
    save(fig, "hoi-quy-mo-rong")


def clustering():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(9.6, 3.9))
    X, _ = make_blobs(330, centers=3, random_state=170)
    X = X @ np.array([[0.6, -0.63], [-0.4, 0.85]])
    gmm = GaussianMixture(3, random_state=0).fit(X)
    group = gmm.predict(X)
    for k, color in enumerate((BLUE, ORANGE, GREEN)):
        left.plot(*X[group == k].T, "o", color=color, ms=3.5, alpha=0.75)
        values, vectors = np.linalg.eigh(gmm.covariances_[k])
        angle = np.degrees(np.arctan2(*vectors[::-1, 1]))
        for scale in (1.6, 2.6):
            left.add_patch(Ellipse(gmm.means_[k], *(2 * scale * np.sqrt(values[::-1])), angle=angle, fill=False, ec=TEXT, lw=1.4))
    left.set_title("GMM: nhóm bầu dục")

    rng = np.random.default_rng(0)
    moons, _ = make_moons(300, noise=0.06, random_state=0)
    P = np.vstack([moons, rng.uniform([-1.5, -1], [2.5, 1.5], (20, 2))])
    label = DBSCAN(eps=0.15, min_samples=5).fit_predict(P)
    for k, color, marker in ((0, BLUE, "o"), (1, ORANGE, "o"), (-1, MUTED, "x")):
        middle.plot(*P[label == k].T, marker, color=color, ms=4 if k >= 0 else 6)
    middle.set_title("DBSCAN: hình gì cũng được")

    Q = np.array([[0, 0], [0.5, 0.3], [0.3, 0.9], [4, 0], [4.6, 0.4], [4.1, 1], [3.4, 0.5], [2, 5], [2.6, 5.3], [2.2, 5.9]])
    dendrogram(linkage(Q, "average"), ax=right, link_color_func=lambda _: BLUE, labels=list("abcdefghij"))
    right.axhline(2.6, color=ORANGE, lw=2, ls=(0, (5, 3)))
    right.text(0.98, 2.75, "cắt ở đây: 3 nhóm", color=ORANGE, transform=right.get_yaxis_transform(), ha="right", va="bottom", fontsize=11.5)
    right.set_title("Cây phân cấp")
    right.set_yticks([0, 2, 4])
    right.set_ylabel("khoảng cách lúc gộp")
    for ax in (left, middle):
        ax.set(xticks=[], yticks=[])
    for ax in (left, middle, right):
        ax.title.set_fontsize(13)
    fig.tight_layout()
    save(fig, "phan-cum-nang-cao")


def embedding():
    fig, axes = plt.subplots(1, 3, figsize=(9.6, 3.9))
    X, digit = load_digits(return_X_y=True)
    X, digit = X[:900], digit[:900]
    colors = plt.get_cmap("tab10")(np.arange(10))
    for ax, Z, title in ((axes[0], PCA(2).fit_transform(X), "PCA: 10 chữ số chồng nhau"), (axes[1], TSNE(random_state=0).fit_transform(X), "t-SNE: tách thành đảo")):
        ax.scatter(*Z.T, c=colors[digit], s=7, lw=0)
        for k in range(10):
            middle = np.median(Z[digit == k], axis=0)
            ax.text(*middle, str(k), color=TEXT, fontsize=13, fontweight="bold", ha="center", va="center")
        ax.set_title(title)
    noise = np.random.default_rng(0).normal(size=(500, 20))
    axes[2].scatter(*TSNE(perplexity=2, random_state=0).fit_transform(noise).T, color=ORANGE, s=8, lw=0)
    axes[2].set_title("Nhiễu cũng ra cụm")
    for ax in axes:
        ax.set(xticks=[], yticks=[])
        ax.title.set_fontsize(13)
    fig.tight_layout()
    save(fig, "tsne-va-umap")


def isolate(X, target, rng):
    """Chia ngẫu nhiên tới khi chỉ còn một điểm. Trả về các vạch chia, mỗi vạch là hai đầu mút."""
    low, high, keep, cuts = X.min(axis=0) - 0.4, X.max(axis=0) + 0.4, np.full(len(X), True), []
    while keep.sum() > 1:
        axis = rng.integers(2)
        threshold = rng.uniform(X[keep, axis].min(), X[keep, axis].max())
        start, end = low.copy(), high.copy()
        start[axis] = end[axis] = threshold
        cuts.append((start, end))
        side = X[:, axis] < threshold
        if X[target, axis] < threshold:
            high[axis] = threshold
            keep &= side
        else:
            low[axis] = threshold
            keep &= ~side
    return cuts


def anomaly():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.8))
    rng = np.random.default_rng(0)
    height = rng.normal(162, 8, 1000)
    P = np.column_stack([height, 56 + 0.9 * (height - 162) + rng.normal(0, 4, 1000)])
    left.plot(*P[:500].T, "o", color=BLUE, ms=3.2, alpha=0.6)
    values, vectors = np.linalg.eigh(np.cov(P.T))
    angle = np.degrees(np.arctan2(*vectors[::-1, 1]))
    for level in (0.9, 0.999):
        radius = np.sqrt(chi2.ppf(level, 2) * values[::-1])
        left.add_patch(Ellipse(P.mean(axis=0), *(2 * radius), angle=angle, fill=False, ec=TEXT, lw=1.5))
    low = (128, 20)
    for x, y in ((150, 66), (174, 50)):
        left.plot([x, x], [low[1], y], color=ORANGE, lw=1.2, ls=(0, (3, 3)))
        left.plot([low[0], x], [y, y], color=ORANGE, lw=1.2, ls=(0, (3, 3)))
        left.plot(x, y, "o", color=ORANGE, ms=11)
    left.plot(178, 70, "o", color=GREEN, ms=11)
    left.annotate("cao và nặng:\nbình thường", (178, 70), (148, 82), color=TEXT, ha="center", va="center", fontsize=11.5, arrowprops={"arrowstyle": "-", "color": MUTED})
    left.text(149, 68, "lạ", color=TEXT, ha="right", va="bottom", fontsize=13)
    left.text(175.5, 48.5, "lạ", color=TEXT, va="top", fontsize=13)
    left.set(xlim=(low[0], 197), ylim=(low[1], 91), xlabel="chiều cao (cm)", ylabel="cân nặng (kg)", title="Tổ hợp lạ")

    rng = np.random.default_rng(3)
    X = np.vstack([rng.normal(0, 0.8, (90, 2)), [[3.6, 3.1]]])
    inside = int(np.argmin(np.linalg.norm(X, axis=1)))
    right.plot(*X.T, "o", color=MUTED, ms=4.5, alpha=0.8)
    for target, color in ((inside, BLUE), (90, ORANGE)):
        cuts = isolate(X, target, np.random.default_rng(1))
        for start, end in cuts:
            right.plot(*zip(start, end), color=color, lw=1.7)
        right.plot(*X[target], "o", color=color, ms=11, label=f"tách riêng sau {len(cuts)} lần chia", zorder=5)
    right.set(xticks=[], yticks=[], title="Isolation forest: đếm số lần chia")
    legend_below(right, 2, -0.04)
    fig.tight_layout()
    save(fig, "phat-hien-bat-thuong")


def spread_labels(X, label, k=7, rounds=50):
    squares = (X**2).sum(axis=1)
    distance = squares[:, None] + squares - 2 * X @ X.T
    np.fill_diagonal(distance, np.inf)
    W = np.zeros_like(distance)
    np.put_along_axis(W, np.argsort(distance, axis=1)[:, :k], 1, axis=1)
    W = np.maximum(W, W.T)
    known, F = label >= 0, np.zeros((len(X), label.max() + 1))
    for _ in range(rounds):
        F[known] = np.eye(F.shape[1])[label[known]]
        F = W @ F / W.sum(axis=1, keepdims=True)
    return F.argmax(axis=1)


def few_labels():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(9.6, 3.9), width_ratios=(1.1, 1, 1))
    X, y = load_digits(return_X_y=True)
    X = X / 16
    model = LogisticRegression(C=5, max_iter=1000)
    for method, color, name in (("margin", ORANGE, "hỏi chỗ phân vân"), ("random", BLUE, "hỏi ngẫu nhiên")):
        scores = np.zeros((5, 9))
        for seed in range(5):
            A, T, a, t = train_test_split(X, y, test_size=600, random_state=seed)
            rng = np.random.default_rng(seed)
            known = rng.choice(len(A), 20, replace=False)
            for step in range(9):
                scores[seed, step] = model.fit(A[known], a[known]).score(T, t)
                rest = np.setdiff1d(np.arange(len(A)), known)
                p = np.sort(model.predict_proba(A[rest]), axis=1)
                ranked = rest[np.argsort(p[:, -1] - p[:, -2])] if method == "margin" else rng.permutation(rest)
                known = np.append(known, ranked[:20])
        left.plot(20 * np.arange(1, 10), scores.mean(axis=0), "o-", color=color, lw=2.4, ms=5, label=name)
    left.set(xlabel="số nhãn đã xin", title="Active learning", xticks=[20, 100, 180])
    left.yaxis.set_major_formatter(PERCENT)
    left.legend(loc="lower right", bbox_to_anchor=(1.04, 0), handlelength=1.2, frameon=False, labelcolor=TEXT, fontsize=10.5)

    P, moon = make_moons(300, noise=0.05, random_state=0)
    label = np.full(300, -1)
    chosen = [np.flatnonzero(moon == c)[np.argmin(np.abs(P[moon == c, 0] - x))] for c, x in ((0, 0.0), (1, 1.0))]
    label[chosen] = moon[chosen]
    spread = spread_labels(P, label, rounds=3000)
    for c, color in ((0, BLUE), (1, ORANGE)):
        middle.plot(*P[spread == c].T, "o", color=color, ms=4, alpha=0.75)
        middle.plot(*P[chosen[c]], "*", color=color, ms=22, mec=TEXT, mew=1.4)
    middle.set(xticks=[], yticks=[], title="2 nhãn, lan ra 300 điểm")

    sizes, bars = (30, 50, 200), []
    for n in sizes:
        rows = []
        for seed in range(3):
            chosen = np.random.default_rng(seed).choice(len(X), n, replace=False)
            label = np.full(len(X), -1)
            label[chosen] = y[chosen]
            rest, guess = label < 0, label.copy()
            only = (model.fit(X[chosen], y[chosen]).predict(X) == y)[rest].mean()
            for _ in range(5):
                known = guess >= 0
                p = model.fit(X[known], guess[known]).predict_proba(X)
                sure = ~known & (p.max(axis=1) > 0.9)
                guess[sure] = model.classes_[p[sure].argmax(axis=1)]
            rows.append([only, (model.predict(X) == y)[rest].mean(), (spread_labels(X, label) == y)[rest].mean()])
        bars.append(np.mean(rows, axis=0))
    for k, (name, color) in enumerate((("chỉ dùng nhãn", MUTED), ("tự học", PINK), ("lan truyền", GREEN))):
        right.bar(np.arange(3) + 0.27 * (k - 1), [b[k] for b in bars], 0.24, color=color, label=name)
    right.set(xticks=range(3), xticklabels=sizes, ylim=(0.5, 1.0), xlabel="số nhãn", title="Học từ mẫu chưa nhãn")
    right.yaxis.set_major_formatter(PERCENT)
    right.legend(loc="upper center", bbox_to_anchor=(0.42, -0.2), ncols=3, handlelength=0.8, handletextpad=0.4, columnspacing=0.9, frameon=False, labelcolor=TEXT, fontsize=10.5)
    for ax in (left, middle, right):
        ax.title.set_fontsize(13)
    fig.tight_layout()
    save(fig, "hoc-khi-it-nhan")


def text():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.8), width_ratios=(1.35, 1))
    data = pd.read_csv("public/data/binh-luan-quan-an.csv")
    vectorizer = TfidfVectorizer(token_pattern=r"\w+").fit(data["noi_dung"])
    sentences = ["quán ngon, giao nhanh", "quán có wifi", "món không ngon", "shipper giao chậm", "món 50 nghìn"]
    words = ["quán", "món", "có", "không", "ngon", "nhanh", "chậm", "giao", "nghìn", "wifi", "shipper"]
    column = [vectorizer.vocabulary_[w] for w in words]
    X = vectorizer.transform(sentences).toarray()[:, column]
    shade = LinearSegmentedColormap.from_list("tfidf", [SURFACE, BLUE, "#9cc4f5"])
    left.imshow(X, cmap=shade, aspect="auto", vmin=0, vmax=0.95)
    for i, row in enumerate(X):
        for j, value in enumerate(row):
            if value > 0:
                left.text(j, i, f"{value:.1f}".replace(".", ","), ha="center", va="center", color="#ffffff" if value < 0.75 else SURFACE, fontsize=11)
    left.set_xticks(range(len(words)), words, rotation=55, ha="right", rotation_mode="anchor")
    left.set_yticks(range(len(sentences)), sentences)
    left.tick_params(length=0, colors=TEXT, labelsize=11.5)
    left.set_xticks(np.arange(len(words) + 1) - 0.5, minor=True)
    left.set_yticks(np.arange(len(sentences) + 1) - 0.5, minor=True)
    left.grid(which="minor", color=LINE, lw=1)
    left.tick_params(which="minor", length=0)
    left.set_title("Mỗi câu là một hàng số")

    sizes = (40, 80, 120, 180, 240, 288)
    for target, color, name, chance in (("khia_canh", GREEN, "đoán khía cạnh", 0.2), ("khen", ORANGE, "đoán khen hay chê", 0.5)):
        curve = []
        for n in sizes:
            scores = []
            for seed in range(10):
                train, test = train_test_split(data, train_size=n, test_size=72, stratify=data[target], random_state=seed)
                model = make_pipeline(TfidfVectorizer(token_pattern=r"\w+"), LogisticRegression(C=10, max_iter=2000))
                scores.append(model.fit(train["noi_dung"], train[target]).score(test["noi_dung"], test[target]))
            curve.append(np.mean(scores))
        right.plot(sizes, curve, "o-", color=color, lw=2.6, ms=6, label=name)
        right.axhline(chance, color=color, lw=1.4, ls=(0, (4, 4)))
        right.text(292, chance + 0.012, "đoán bừa", color=MUTED, ha="right", va="bottom", fontsize=11)
        print(target, np.round(curve, 3))
    right.set(xlabel="số câu đã học", ylim=(0.12, 0.85), xticks=[40, 120, 200, 288], title="Thêm dữ liệu có giúp không?")
    right.yaxis.set_major_formatter(PERCENT)
    legend_below(right, 2, -0.17)
    for label in right.get_legend().get_texts():
        label.set_fontsize(11)
    fig.tight_layout()
    save(fig, "van-ban-va-tf-idf")


def load_cups():
    cups = pd.read_csv("public/data/ca-phe-theo-ngay.csv", parse_dates=["ngay"]).set_index("ngay")["so_ly"].astype(float)
    cups = cups.where(cups.between(1, 1000))
    filled = cups.copy()
    for week in (1, 2, 3):
        filled = filled.fillna(filled.shift(7 * week))
    return cups, filled


def time_series():
    fig = plt.figure(figsize=(9.6, 6.4))
    grid = fig.add_gridspec(2, 2, height_ratios=(1.25, 1), hspace=0.5, wspace=0.22)
    top, left, right = fig.add_subplot(grid[0, :]), fig.add_subplot(grid[1, 0]), fig.add_subplot(grid[1, 1])
    cups, filled = load_cups()
    top.plot(cups.index, cups, color=BLUE, lw=0.9, alpha=0.75, label="số ly mỗi ngày")
    top.plot(cups.index, cups.rolling(28, center=True, min_periods=14).mean(), color=ORANGE, lw=2.8, label="trung bình trượt 28 ngày")
    for first in ("2023-01-22", "2024-02-10", "2025-01-29"):
        first = pd.Timestamp(first)
        top.axvspan(first - pd.Timedelta(days=4), first + pd.Timedelta(days=5), color=PINK, alpha=0.55, lw=0)
        top.text(first + pd.Timedelta(days=9), 455, "Tết", color=TEXT, fontsize=12, va="top")
    top.set(ylim=(60, 470), xlim=(cups.index[0], cups.index[-1]), title="Ba năm bán cà phê")
    ticks = pd.to_datetime(["2023-01-01", "2023-07-01", "2024-01-01", "2024-07-01", "2025-01-01", "2025-07-01"])
    top.set_xticks(ticks, [f"{d.month}/{d.year}" for d in ticks])
    top.legend(loc="lower right", ncols=2, frameon=False, labelcolor=TEXT, fontsize=11.5)

    gap = filled.to_numpy() - filled.mean()
    lags = np.arange(1, 29)
    r = np.array([(gap[k:] * gap[:-k]).sum() / (gap**2).sum() for k in lags])
    left.bar(lags, r, color=[ORANGE if k % 7 == 0 else BLUE for k in lags], width=0.7)
    left.set(xticks=[1, 7, 14, 21, 28], xlabel="độ trễ (ngày)", ylim=(0, 0.85), title="Tự tương quan: đỉnh mỗi 7 ngày")
    left.yaxis.set_major_formatter(COMMA)

    for row in range(5):
        right.barh(4 - row, 5 + row, color=BLUE, height=0.55, label="học" if row == 0 else None)
        right.barh(4 - row, 1, left=5 + row, color=ORANGE, height=0.55, label="đoán rồi chấm" if row == 0 else None)
        right.barh(4 - row, 4 - row, left=6 + row, color=LINE, height=0.55, alpha=0.6)
    right.set(yticks=range(5), yticklabels=[f"lần {k}" for k in range(5, 0, -1)], xticks=[], xlabel="thời gian", title="Backtest")
    right.legend(loc="upper center", bbox_to_anchor=(0.5, -0.14), ncols=2, frameon=False, labelcolor=TEXT, fontsize=11.5)
    for side in ("left", "bottom"):
        right.spines[side].set_visible(False)
    right.tick_params(length=0)
    fig.savefig("public/images/chuoi-thoi-gian.svg", metadata={"Date": None}, bbox_inches="tight", pad_inches=0.15)
    plt.close(fig)


def forecasting():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(9.6, 4.1), width_ratios=(0.9, 1.25, 1))
    walks = np.random.default_rng(12).normal(size=(200, 2, 400)).cumsum(axis=2)
    r = np.array([np.corrcoef(w)[0, 1] for w in walks])
    pair = walks[int(np.argmax(r))]
    for walk, color in zip(pair, (BLUE, ORANGE)):
        left.plot(walk, color=color, lw=1.8)
    left.set(xticks=[], yticks=[], xlabel="thời gian", title="Độc lập, mà tương quan " + f"{r.max():.2f}".replace(".", ","))

    cups, filled = load_cups()
    raw = pd.read_csv("public/data/ca-phe-theo-ngay.csv", parse_dates=["ngay"]).set_index("ngay")
    day, H = cups.index, 28
    level = filled.shift(H).rolling(28).mean()
    gap = np.array([(day - t).days for t in pd.to_datetime(["2023-01-22", "2024-02-10", "2025-01-29"])])
    angle = 2 * np.pi * day.dayofyear.to_numpy() / 365.25
    X = np.column_stack(
        [filled.shift(H + 7 * k) / level for k in range(4)] + [day.dayofweek == d for d in range(7)]
        + [np.sin(angle), np.cos(angle), raw["khuyen_mai"], raw["nghi_le"], ((gap >= -14) & (gap < -2)).any(axis=0), ((gap >= 4) & (gap < 12)).any(axis=0)]
    ).astype(float)
    usable = ~np.isnan(X).any(axis=1) & cups.notna().to_numpy() & level.notna().to_numpy()
    start = len(day) - H * 4  # đoạn này có bốn ngày khuyến mãi
    train, test = np.flatnonzero(usable[:start]), slice(start, start + H)
    model = make_pipeline(StandardScaler(), Ridge(1.0)).fit(X[train], np.log(cups / level).iloc[train])
    guess = np.exp(model.predict(X[test])) * level.iloc[test]
    x = np.arange(1, H + 1)
    middle.plot(x, cups.iloc[test], "o-", color=TEXT, lw=1.6, ms=4, label="số thật")
    middle.plot(x, guess, color=GREEN, lw=2.6, label="Ridge có lịch")
    middle.plot(x, np.tile(filled.iloc[start - 7 : start], 4), color=ORANGE, lw=1.8, ls=(0, (4, 2)), label="chép tuần trước")
    promo = np.flatnonzero(raw["khuyen_mai"].to_numpy()[test]) + 1
    middle.plot(promo, np.full(len(promo), 178), "^", color=PINK, ms=9, label="khuyến mãi")
    middle.set(xlabel="ngày thứ mấy", xticks=[1, 7, 14, 21, 28], ylim=(165, None), title="Đoán trước 28 ngày")
    middle.legend(loc="upper center", bbox_to_anchor=(0.5, -0.2), ncols=2, handlelength=1.4, frameon=False, labelcolor=TEXT, fontsize=10.5)

    # Số lấy từ phần code của bài arima-va-du-bao-bang-ml và bài chuoi-thoi-gian
    bars = [("như hôm qua", 45.3), ("chép tuần trước", 35.8), ("TB 4 tuần cùng thứ", 31.1), ("AR(28)", 30.5), ("Holt-Winters", 29.6), ("Boosting có lịch", 25.6), ("Ridge có lịch", 22.4)]
    for k, (name, value) in enumerate(bars):
        right.barh(len(bars) - k, value, color=GREEN if "lịch" in name else BLUE if k > 1 else MUTED, height=0.68)
        right.text(1.2, len(bars) - k, name, color=SURFACE if k < 2 else "#ffffff", va="center", fontsize=10.5)
        right.text(value + 0.8, len(bars) - k, f"{value:.1f}".replace(".", ","), color=TEXT, va="center", fontsize=11)
    right.set(yticks=[], xticks=[], xlim=(0, 53), xlabel="sai trung bình (ly/ngày)", title="12 lần backtest")
    right.spines["bottom"].set_visible(False)
    for ax in (left, middle, right):
        ax.title.set_fontsize(12.5)
    fig.tight_layout()
    save(fig, "arima-va-du-bao-bang-ml")


def recommender():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(9.6, 4.6), width_ratios=(0.8, 1.35, 1))
    log, shops = pd.read_csv("public/data/danh-gia.csv"), pd.read_csv("public/data/quan-an.csv")
    stars = np.full((600, 120), np.nan)
    stars[log["khach"], log["quan"]] = log["sao"]
    popular = np.argsort(-np.isfinite(stars).sum(axis=0))[:22]
    shade = LinearSegmentedColormap.from_list("stars", [PINK, ORANGE, "#f0c24b", GREEN])
    left.imshow(stars[:34, popular], cmap=shade, vmin=1, vmax=5, aspect="auto")
    left.set_xticks(np.arange(23) - 0.5, minor=True)
    left.set_yticks(np.arange(35) - 0.5, minor=True)
    left.grid(which="minor", color=LINE, lw=0.6)
    left.tick_params(which="both", length=0)
    left.set(xticks=[], yticks=[], xlabel="quán", ylabel="khách", title="Đa số ô còn trống")

    seen, k = np.isfinite(stars).astype(float), 4
    rng = np.random.default_rng(0)
    P, Q = rng.normal(0, 0.1, (600, k)), rng.normal(0, 0.1, (120, k))
    for _ in range(12):
        for A, B, x in ((P, Q, seen), (Q, P, seen.T)):
            for a in range(len(A)):
                weighted = B * (1 + 5 * x[a])[:, None]
                A[a] = np.linalg.solve(weighted.T @ B + 5 * np.eye(k), weighted.T @ x[a])
    # Chỉ nhìn hướng của vector: độ dài chủ yếu nói quán đó nổi tiếng tới đâu
    Z = PCA(2).fit_transform(Q / np.linalg.norm(Q, axis=1, keepdims=True))
    looks = {"phở và bún": (BLUE, "o"), "cơm": (BLUE, "s"), "đồ nướng": (ORANGE, "o"), "hải sản": (ORANGE, "s"), "chay": (GREEN, "o"),
             "trà sữa và bánh": (PINK, "o"), "gà rán và pizza": ("#f0c24b", "o"), "món Nhật và Hàn": (MUTED, "o")}
    for kind, (color, marker) in looks.items():
        inside = (shops["loai"] == kind).to_numpy()
        middle.plot(*Z[inside].T, marker, color=color, ms=6, alpha=0.9, label=kind)
    middle.set(xticks=[], yticks=[], title="Bản đồ quán tự học")
    middle.legend(loc="upper center", bbox_to_anchor=(0.5, -0.03), ncols=2, handletextpad=0.2, columnspacing=1, frameon=False, labelcolor=TEXT, fontsize=10.5)

    # Số lấy từ khối "Recall@10 và NDCG@10" của bài
    bars = [("sao trung bình", 0.140, MUTED), ("ALS đoán sao", 0.253, ORANGE), ("phổ biến", 0.307, MUTED), ("item-item", 0.356, BLUE), ("ALS ngầm", 0.391, GREEN)]
    for row, (name, value, color) in enumerate(bars):
        right.barh(-row, value, color=color, height=0.42)
        right.text(0, -row + 0.27, name, color=TEXT, va="bottom", fontsize=11)
        right.text(value + 0.01, -row, f"{value:.2f}".replace(".", ","), color=TEXT, va="center", fontsize=11)
    right.set(yticks=[], xticks=[], xlim=(0, 0.48), ylim=(-4.4, 0.75), xlabel="Recall@10", title="Gợi ý trúng tới đâu?")
    right.spines["bottom"].set_visible(False)
    for ax in (left, middle, right):
        ax.title.set_fontsize(12.5)
    fig.tight_layout()
    save(fig, "he-goi-y")


if __name__ == "__main__":
    tuning()
    explain()
    beyond_least_squares()
    clustering()
    embedding()
    anomaly()
    few_labels()
    text()
    time_series()
    forecasting()
    recommender()
