"""Vẽ các hình minh họa của Module 2 vào public/images/.

- hoi-quy-phan-du.svg (bài hoi-quy-tuyen-tinh): đường hồi quy, phần dư và biểu đồ phần dư.
- sigmoid-va-cross-entropy.svg (bài hoi-quy-logistic-va-cross-entropy): sigmoid và loss theo logit.
- roc-va-precision-recall.svg (bài overfitting-va-danh-gia-mo-hinh): cùng mô hình, hai tỉ lệ mẫu dương.
- so-chieu-vc.svg (bài overfitting-va-danh-gia-mo-hinh): đường thẳng tô được mọi kiểu của 3 điểm, bó tay với 4 điểm chéo nhau.
- dac-trung-tung-buoc.svg (bài dac-trung-va-du-lieu-bang): sai số giảm khi thêm đặc trưng; số tầng ảnh hưởng ngược chiều theo loại nhà.
- ba-bo-phan-loai.svg (bài knn-naive-bayes-svm): ranh giới của KNN, naive Bayes và SVM trên cùng dữ liệu.
- svm-le-va-kernel.svg (bài knn-naive-bayes-svm): lề rộng nhất, và cách thêm chiều để tách được bằng đường thẳng.
- ranh-gioi-cay-va-ensemble.svg (bài cay-quyet-dinh-va-ensemble): một cây, random forest, gradient boosting.
- kmeans-tung-buoc.svg (bài kmeans-va-pca): khởi tạo xấu, mắc kẹt và khởi tạo tốt.
- pca-truc-chinh.svg (bài kmeans-va-pca): hai trục chính và phương sai tích lũy.

Chạy từ thư mục gốc: python scripts/figures/module_2.py
"""

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from matplotlib.colors import LinearSegmentedColormap
from matplotlib.ticker import FuncFormatter
from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, SURFACE, TEXT, arrow, save
from sklearn.datasets import load_digits, make_moons
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LinearRegression
from sklearn.metrics import precision_recall_curve, roc_curve
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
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


def vc_dimension():
    fig = plt.figure(figsize=(9.6, 4.3))
    grid = fig.add_gridspec(2, 6, width_ratios=(1, 1, 1, 1, 0.18, 2.1), wspace=0.12, hspace=0.16)
    points = np.array([[-1.0, -0.7], [1.0, -0.7], [0.0, 0.95]])
    for index in range(8):
        ax = fig.add_subplot(grid[index // 4, index % 4])
        label = np.array([(index >> k) & 1 for k in range(3)])
        # Đường tách: SVM lề cứng khi có cả hai màu, đường nằm ngoài cả ba điểm khi chỉ có một màu
        if 0 < label.sum() < 3:
            model = SVC(kernel="linear", C=1e6).fit(points, label)
            (a, b), c = model.coef_[0], model.intercept_[0]
        else:
            a, b, c = 0.35, 1.0, -1.65
        if abs(b) > 1e-6:
            x = np.array([-2.0, 2.0])
            ax.plot(x, -(c + a * x) / b, color=GREEN, lw=2.4)
        else:
            ax.axvline(-c / a, color=GREEN, lw=2.4)
        for value, color, marker in ((0, BLUE, "o"), (1, ORANGE, "s")):
            ax.plot(*points[label == value].T, marker, color=color, ms=10, mec=SURFACE, mew=0.8)
        ax.set(xlim=(-1.7, 1.7), ylim=(-1.5, 1.9), xticks=[], yticks=[])
    ax = fig.add_subplot(grid[:, 5])
    ax.plot([-1, 1], [1, -1], "o", color=BLUE, ms=13, mec=SURFACE, mew=0.8)
    ax.plot([-1, 1], [-1, 1], "s", color=ORANGE, ms=13, mec=SURFACE, mew=0.8)
    x = np.array([-2.0, 2.0])
    for slope, offset in ((1.0, 0.75), (-0.9, 0.55), (0.12, -0.2)):
        ax.plot(x, slope * x + offset, color=MUTED, lw=1.6, ls=(0, (5, 3)))
    ax.set(xlim=(-1.7, 1.7), ylim=(-1.7, 1.7), xticks=[], yticks=[], aspect="equal")
    ax.set_title("4 điểm chéo nhau: bó tay")
    fig.text(0.37, 0.93, "3 điểm: tô kiểu nào cũng tách được", ha="center", color=TEXT, fontsize=14)
    save(fig, "so-chieu-vc")


def features():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.7), width_ratios=(1.15, 1))
    # Số lấy từ khối code "Thêm dần đặc trưng" của bài dac-trung-va-du-lieu-bang.
    steps = [
        ("chỉ các cột số", 0.708), ("+ loại nhà, nội thất", 0.587), ("+ khu", 0.479),
        ("+ log diện tích, log giá", 0.361), ("+ mùa, tiện ích", 0.334), ("+ tầng × loại nhà", 0.322),
    ]
    names, errors = zip(*steps)
    left.barh(range(len(steps)), errors, height=0.58, color=BLUE)
    for i, value in enumerate(errors):
        left.text(value + 0.012, i, f"{value:.2f}".replace(".", ","), va="center", color=TEXT)
    left.set(yticks=range(len(steps)), yticklabels=names, xlim=(0, 0.82), xlabel="Sai số tuyệt đối trung bình (triệu/tháng)",
             title="Cùng một mô hình, thêm dần đặc trưng")
    left.tick_params(axis="y", labelcolor=TEXT, length=0)
    left.invert_yaxis()
    left.xaxis.set_major_formatter(COMMA)

    # Phần giá còn lại sau khi trừ ảnh hưởng của mọi cột trừ số tầng.
    df = pd.read_csv("public/data/nha-tro-sach.csv").dropna(subset=["dien_tich"])
    df = df[df["loai"] != "nhà nguyên căn"]
    base = pd.get_dummies(df[["khu", "loai", "noi_that"]], dummy_na=True).assign(
        area=np.log(df["dien_tich"]), wc=df["wc_rieng"], loft=df["gac_lung"], distance=df["cach_trung_tam"]
    )
    log_price = np.log(df["gia"])
    rest = log_price - LinearRegression().fit(base, log_price).predict(base)
    for kind, color, marker, place in (("phòng trọ", ORANGE, "o", (3.3, -5.0)), ("căn hộ mini", GREEN, "s", (3.0, 6.0))):
        chosen = df["loai"] == kind
        by_floor = rest[chosen].groupby(df.loc[chosen, "tang"]).mean()
        percent = (np.exp(by_floor - by_floor.iloc[0]) - 1) * 100
        right.plot(percent.index, percent, color=color, lw=2.4, marker=marker, ms=7)
        right.text(*place, kind, color=TEXT)
    right.axhline(0, color=MUTED, lw=1)
    right.set(xlabel="Tầng", ylabel="Giá so với tầng trệt (%)", title="Tầng cao: tốt hay xấu tùy loại nhà",
              xticks=range(0, 11, 2), yticks=range(-8, 13, 4))
    right.yaxis.set_major_formatter(FuncFormatter(lambda v, _: f"{v:+.0f}" if v else "0"))
    fig.tight_layout()
    save(fig, "dac-trung-tung-buoc")


def classifiers():
    X, y = make_moons(n_samples=220, noise=0.32, random_state=3)
    axis_x, axis_y = np.linspace(-2, 3, 220), np.linspace(-1.6, 2.1, 180)
    grid = np.stack([a.ravel() for a in np.meshgrid(axis_x, axis_y)], axis=1)
    svm = SVC(C=1.0, gamma=1.0).fit(X, y)
    panels = [
        ("KNN, k = 1", KNeighborsClassifier(1).fit(X, y)),
        ("KNN, k = 25", KNeighborsClassifier(25).fit(X, y)),
        ("Naive Bayes", GaussianNB().fit(X, y)),
        ("SVM, kernel RBF", svm),
    ]
    fig, axes = plt.subplots(2, 2, figsize=(9.6, 7.4))
    cmap = LinearSegmentedColormap.from_list("two", [BLUE, ORANGE])
    for ax, (title, model) in zip(axes.flat, panels):
        region = model.predict(grid).reshape(len(axis_y), len(axis_x))
        ax.pcolormesh(axis_x, axis_y, region, cmap=cmap, alpha=0.24, shading="auto", rasterized=True)
        ax.contour(axis_x, axis_y, region, levels=[0.5], colors=TEXT, linewidths=1.6)
        for label, color, marker in ((0, BLUE, "o"), (1, ORANGE, "s")):
            ax.plot(*X[y == label].T, marker, color=color, ms=5, mec=SURFACE, mew=0.6)
        ax.set(title=title, xticks=[], yticks=[], xlim=(-2, 3), ylim=(-1.6, 2.1))
    fig.tight_layout()
    save(fig, "ba-bo-phan-loai")


def margin_and_kernel():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.8))
    rng = np.random.default_rng(7)
    X = np.concatenate([rng.normal((1.4, 1.5), 0.55, (16, 2)), rng.normal((4.4, 3.9), 0.6, (16, 2))])
    y = np.repeat([-1, 1], 16)
    model = SVC(kernel="linear", C=1e4).fit(X, y)
    (a, b), c = model.coef_[0], model.intercept_[0]
    x = np.array([-0.4, 6.4])
    line = lambda offset: (offset - c - a * x) / b
    left.fill_between(x, line(-1), line(1), color=GREEN, alpha=0.16, lw=0)
    left.plot(x, line(0), color=GREEN, lw=2.8)
    for offset in (-1, 1):
        left.plot(x, line(offset), color=GREEN, lw=1.4, ls=(0, (5, 3)))
    flat = (X[y == -1, 1].max() + X[y == 1, 1].min()) / 2
    left.plot(x, [flat - 0.05, flat + 0.05], color=MUTED, lw=2, ls=(0, (1, 2)))
    for label, color, marker in ((-1, BLUE, "o"), (1, ORANGE, "s")):
        left.plot(*X[y == label].T, marker, color=color, ms=8, mec=SURFACE, mew=0.8)
    left.plot(*model.support_vectors_.T, "o", ms=15, mfc="none", mec=TEXT, mew=1.6)
    left.text(6.15, flat - 0.14, "quá sát điểm", color=MUTED, fontsize=11.5, va="top", ha="right")
    left.set(xlim=(-0.2, 6.2), ylim=(-0.2, 5.8), xticks=[], yticks=[], title="Lề rộng nhất và các vector hỗ trợ")

    t = np.array([-2.4, -2.0, -1.7, -0.7, -0.3, 0.1, 0.5, 0.9, 1.6, 2.1, 2.5])
    inside = np.abs(t) < 1.2
    curve = np.linspace(-2.7, 2.7, 100)
    right.plot(curve, curve**2, color=MUTED, lw=1.2)
    right.axhline(1.7, color=GREEN, lw=2.6)
    right.plot(t, np.full_like(t, -0.9), color=MUTED, lw=1)
    for chosen, color, marker in ((inside, BLUE, "o"), (~inside, ORANGE, "s")):
        right.plot(t[chosen], np.full(chosen.sum(), -0.9), marker, color=color, ms=8, mec=SURFACE, mew=0.8)
        right.plot(t[chosen], t[chosen] ** 2, marker, color=color, ms=8, mec=SURFACE, mew=0.8)
        right.vlines(t[chosen], -0.9, t[chosen] ** 2, color=color, lw=0.8, alpha=0.45)
    right.text(0, 2.0, "đường thẳng tách được", ha="center", color=TEXT)
    right.text(0, -1.75, "trên một trục thì không điểm cắt nào tách nổi", ha="center", color=MUTED, fontsize=11.5)
    right.set(xlabel="x", ylabel="x²", ylim=(-2.2, 7.3), xlim=(-2.9, 2.9), yticks=[0, 2, 4, 6], title="Thêm chiều x² rồi tách")
    fig.tight_layout()
    save(fig, "svm-le-va-kernel")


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
    features()
    classifiers()
    margin_and_kernel()
    roc_and_pr()
    vc_dimension()
    ensembles()
    kmeans_steps()
    pca()
