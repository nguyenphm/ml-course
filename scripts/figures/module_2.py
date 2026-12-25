"""Vẽ sáu hình minh họa của Module 2 vào public/images/.

- hoi-quy-phan-du.svg (bài 2.1): đường hồi quy, phần dư và biểu đồ phần dư.
- sigmoid-va-cross-entropy.svg (bài 2.2): sigmoid và loss theo logit.
- roc-va-precision-recall.svg (bài 2.3): cùng mô hình, hai tỉ lệ mẫu dương.
- ranh-gioi-cay-va-ensemble.svg (bài 2.4): một cây, random forest, gradient boosting.
- kmeans-tung-buoc.svg (bài 2.5): khởi tạo xấu, mắc kẹt và khởi tạo tốt.
- pca-truc-chinh.svg (bài 2.5): hai trục chính và phương sai tích lũy.

Chạy từ thư mục gốc: python scripts/figures/module_2.py
"""

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import LinearSegmentedColormap
from matplotlib.ticker import FuncFormatter
from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, SURFACE, TEXT, arrow, save
from sklearn.datasets import load_digits, make_moons
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.metrics import precision_recall_curve, roc_curve
from sklearn.tree import DecisionTreeClassifier

COMMA = FuncFormatter(lambda value, _: f"{value:g}".replace(".", ","))
PERCENT = FuncFormatter(lambda value, _: f"{value:.0%}")


def legend_below(ax, columns=1):
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, -0.2), ncols=columns, frameon=False, labelcolor=TEXT, fontsize=12)


def residuals():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.8))
    area = np.array([30.0, 45, 60, 75, 90])
    price = np.array([6.0, 8.1, 9.8, 12.4, 13.7])
    # Phóng đại nhiễu để nhìn thấy phần dư
    price = price + np.array([1.0, -1.3, 0.9, 1.2, -1.4])
    slope, intercept = np.polyfit(area, price, 1)
    x = np.array([22, 98])
    left.plot(x, slope * x + intercept, color=BLUE, lw=2.6, label="đường hồi quy")
    left.vlines(area, slope * area + intercept, price, color=ORANGE, lw=2.6, label="phần dư")
    left.plot(area, price, "o", color=TEXT, ms=9)
    left.set(xlabel="Diện tích (m²)", ylabel="Giá thuê (triệu)", title="Phần dư là đoạn thẳng đứng")
    legend_below(left, 2)

    rng = np.random.default_rng(4)
    fitted = rng.uniform(0, 10, 70)
    noise = rng.normal(0, 0.55, (2, 70))
    right.axhline(0, color=MUTED, lw=1.2)
    right.plot(fitted, noise[0], "o", color=GREEN, ms=6, label="đúng dạng: không có hình thù")
    right.plot(fitted, 0.16 * (fitted - 5) ** 2 - 1.33 + noise[1], "s", color=ORANGE, ms=6, label="thiếu bậc hai: hình chữ U")
    right.set(xlabel="Giá trị dự đoán", ylabel="Phần dư", title="Biểu đồ phần dư")
    legend_below(right)
    fig.tight_layout()
    save(fig, "hoi-quy-phan-du")


def sigmoid():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.6))
    z = np.linspace(-7, 7, 300)
    p = 1 / (1 + np.exp(-z))
    left.axhline(0.5, color=MUTED, lw=1.2, ls=(0, (4, 3)))
    left.axvline(0, color=MUTED, lw=1.2, ls=(0, (4, 3)))
    left.plot(z, p, color=BLUE, lw=2.8)
    left.plot([0], [0.5], "o", color=TEXT, ms=8)
    left.text(-6.8, 0.56, "đoán lớp 0", color=TEXT)
    left.text(6.8, 0.42, "đoán lớp 1", color=TEXT, ha="right", va="top")
    left.set(xlabel="logit z", ylabel="xác suất p", title="Sigmoid nén logit vào khoảng 0 tới 1")
    left.yaxis.set_major_formatter(COMMA)
    right.plot(z, np.log1p(np.exp(-z)), color=ORANGE, lw=2.8, label="cross-entropy")
    right.plot(z, (1 - p) ** 2, color=GREEN, lw=2.8, ls=(0, (5, 2)), label="bình phương sai số")
    right.set(xlabel="logit z", ylabel="loss", title="Loss của một mẫu dương (y = 1)")
    legend_below(right, 2)
    for ax in (left, right):
        ax.set_xticks(range(-6, 7, 2))
    fig.tight_layout()
    save(fig, "sigmoid-va-cross-entropy")


def roc_and_pr():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.8))
    rng = np.random.default_rng(0)
    for share, color, style, label in ((0.5, BLUE, "-", "50% mẫu dương"), (0.01, ORANGE, (0, (5, 2)), "1% mẫu dương")):
        n = 200_000
        y = (np.arange(n) < share * n).astype(int)
        scores = rng.normal(2.0 * y)
        fpr, tpr, _ = roc_curve(y, scores)
        precision, recall, _ = precision_recall_curve(y, scores)
        keep = recall > 0.03  # vài điểm đầu quá nhiễu
        for ax, xs, ys in ((left, fpr, tpr), (right, recall[keep], precision[keep])):
            at = np.abs(xs[:, None] - np.linspace(xs.min(), 1, 250)).argmin(axis=0)  # đều theo trục hoành
            ax.plot(xs[at], ys[at], color=color, ls=style, lw=2.6, label=label)
    left.plot([0, 1], [0, 1], color=MUTED, lw=1.2)
    left.text(0.62, 0.54, "đoán bừa", color=MUTED)
    left.set(xlabel="FPR", ylabel="TPR (recall)", title="ROC: hai đường trùng nhau")
    right.set(xlabel="Recall", ylabel="Precision", title="Precision-recall: khác hẳn", ylim=(0, 1.03), xlim=(0, 1))
    for ax in (left, right):
        ax.xaxis.set_major_formatter(COMMA)
        ax.yaxis.set_major_formatter(COMMA)
        legend_below(ax, 2)
    fig.tight_layout()
    save(fig, "roc-va-precision-recall")


def ensembles():
    X, y = make_moons(n_samples=220, noise=0.32, random_state=3)
    axis_x, axis_y = np.linspace(-2, 3, 220), np.linspace(-1.6, 2.1, 180)
    grid = np.stack([a.ravel() for a in np.meshgrid(axis_x, axis_y)], axis=1)
    colors = LinearSegmentedColormap.from_list("lop", [BLUE, SURFACE, ORANGE])
    models = (
        ("Một cây, không giới hạn", DecisionTreeClassifier(random_state=0)),
        ("Random forest, 300 cây", RandomForestClassifier(300, random_state=0)),
        ("Gradient boosting, 60 cây", GradientBoostingClassifier(n_estimators=60, max_depth=2, random_state=0)),
    )
    fig, axes = plt.subplots(1, 3, figsize=(10.8, 3.6))
    for ax, (title, model) in zip(axes, models):
        p = model.fit(X, y).predict_proba(grid)[:, 1].reshape(len(axis_y), -1)
        ax.imshow(p, origin="lower", extent=(-2, 3, -1.6, 2.1), cmap=colors, vmin=0, vmax=1, alpha=0.6, aspect="auto")
        for label, marker, color in ((0, "o", BLUE), (1, "s", ORANGE)):
            ax.scatter(*X[y == label].T, s=20, marker=marker, color=color, edgecolors=SURFACE, linewidths=0.7)
        ax.set(title=title, xticks=[], yticks=[])
    fig.tight_layout()
    save(fig, "ranh-gioi-cay-va-ensemble")


def lloyd(X, centers):
    """Vị trí các tâm ở từng vòng, từ khởi tạo tới khi hội tụ."""
    path = [centers]
    while len(path) < 2 or not np.allclose(path[-1], path[-2]):
        labels = nearest(X, path[-1])
        path.append(np.array([X[labels == k].mean(axis=0) for k in range(len(centers))]))
    return path


def nearest(X, centers):
    return ((X[:, None] - centers) ** 2).sum(axis=2).argmin(axis=1)


def kmeans_steps():
    rng = np.random.default_rng(2)
    X = np.concatenate([rng.normal(c, 0.62, (60, 2)) for c in ((0, 0), (4.4, 0.6), (2.0, 3.6))])
    stuck = lloyd(X, np.array([[-0.5, 0.4], [0.3, -0.5], [0.5, 0.6]]))
    good = lloyd(X, np.array([[-0.6, 0.6], [5.4, 0.9], [1.2, 4.4]]))
    fig, axes = plt.subplots(1, 3, figsize=(10.8, 3.9))
    for ax, path, title in zip(axes, (stuck[:1], stuck, good), ("Khởi tạo chụm một chỗ", "Mắc kẹt", "Khởi tạo rải xa")):
        labels = nearest(X, path[-1])
        if len(path) > 1:
            inertia = ((X - path[-1][labels]) ** 2).sum()
            title = f"{title}: J = {inertia:.0f}"
        for k, (color, marker) in enumerate(((BLUE, "o"), (ORANGE, "s"), (GREEN, "^"))):
            ax.scatter(*X[labels == k].T, s=24, color=color, marker=marker, alpha=0.75, linewidths=0)
            trail = np.array([centers[k] for centers in path])
            ax.plot(*trail.T, color=TEXT, lw=1.2)
            ax.plot(*trail[-1], "P", color=TEXT, ms=14, mec=SURFACE, mew=1.8)
        ax.set(title=title, xticks=[], yticks=[], aspect="equal")
    fig.tight_layout()
    save(fig, "kmeans-tung-buoc")


def pca():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.6))
    rng = np.random.default_rng(1)
    X = rng.normal(size=(180, 2)) * [2.0, 0.6]
    angle = np.radians(32)
    X = X @ np.array([[np.cos(angle), np.sin(angle)], [-np.sin(angle), np.cos(angle)]])
    X = X - X.mean(axis=0)
    values, vectors = np.linalg.eigh(X.T @ X / (len(X) - 1))
    left.scatter(*X.T, s=22, color=BLUE, alpha=0.6, linewidths=0)
    for k, color, name in ((1, ORANGE, "thành phần 1"), (0, GREEN, "thành phần 2")):
        v = vectors[:, k] * np.sign(vectors[1, k])
        end = v * 2 * np.sqrt(values[k])
        arrow(left, (0, 0), end, color, 3.4)
        left.plot([], [], color=color, lw=3, label=f"{name}: {values[k] / values.sum():.0%} phương sai")
    left.set(aspect="equal", title="Hai trục chính vuông góc", xticks=[], yticks=[])
    left.legend(loc="upper center", bbox_to_anchor=(0.5, -0.05), frameon=False, labelcolor=TEXT, fontsize=12)

    digits = load_digits().data
    s = np.linalg.svd(digits - digits.mean(axis=0), compute_uv=False)
    ratio = np.cumsum(s**2) / np.sum(s**2)
    k90 = int(np.searchsorted(ratio, 0.9)) + 1
    right.plot(np.arange(1, 65), ratio, color=BLUE, lw=2.8)
    right.plot([k90, k90, 0], [0, ratio[k90 - 1], ratio[k90 - 1]], color=MUTED, lw=1.2, ls=(0, (4, 3)))
    right.plot([k90], [ratio[k90 - 1]], "o", color=TEXT, ms=8)
    right.text(k90 + 2, 0.82, f"{k90} thành phần giữ 90%", color=TEXT)
    right.set(xlim=(0, 65), ylim=(0, 1.03), xlabel="Số thành phần giữ lại", title="Phương sai tích lũy, ảnh chữ số 8×8")
    right.yaxis.set_major_formatter(PERCENT)
    fig.tight_layout()
    save(fig, "pca-truc-chinh")


if __name__ == "__main__":
    plt.rcParams["axes.edgecolor"] = LINE
    residuals()
    sigmoid()
    roc_and_pr()
    ensembles()
    kmeans_steps()
    pca()
