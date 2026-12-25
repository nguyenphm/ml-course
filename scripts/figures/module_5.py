"""Vẽ năm hình minh họa của Module 5 vào public/images/.

- kien-truc-batch-va-online.svg (bài thiet-ke-he-thong-ml): hai đường phục vụ, chi phí theo ngưỡng.
- dag-va-registry.svg (bài pipeline-va-experiment-tracking): bước nào chạy lại, champion và rollback.
- batching-va-hang-doi.svg (bài serving-va-toi-uu-inference): static và continuous batching, hàng đợi M/M/1.
- drift-va-huan-luyen-lai.svg (bài giam-sat-va-drift): PSI và loss theo tuần.
- kien-truc-du-an-tong-ket.svg (bài du-an-tong-ket): các file trong capstone/ nối với nhau ra sao.

Chạy từ thư mục gốc: python scripts/figures/module_5.py
"""

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Rectangle
from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, PINK, SURFACE, TEXT, arrow, save
from module_3 import box
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import log_loss


def system_design():
    fig, (left, right) = plt.subplots(1, 2, figsize=(11.4, 4.9), width_ratios=(1.5, 1))
    left.set(xlim=(0, 10), ylim=(0, 6.2), title="Một kho đặc trưng, hai đường phục vụ")
    left.axis("off")
    box(left, (1.2, 3.1), "feature\nstore", LINE, (1.8, 1.3))
    size = (2.1, 0.95)
    for x, name in ((4.2, "job theo lịch\n+ mô hình"), (6.9, "bảng điểm"), (9.0, "ứng dụng")):
        box(left, (x, 4.8), name, BLUE, (1.5, 0.95) if x > 8 else size)
    for x, name in ((4.2, "API\n+ mô hình"), (9.0, "ứng dụng")):
        box(left, (x, 1.4), name, ORANGE, (1.5, 0.95) if x > 8 else size)
    arrow(left, (1.7, 3.8), (3.1, 4.8), BLUE, 2)
    arrow(left, (5.27, 4.8), (5.83, 4.8), BLUE, 2)
    arrow(left, (7.97, 4.8), (8.23, 4.8), BLUE, 2)
    arrow(left, (1.7, 2.4), (3.1, 1.4), ORANGE, 2)
    arrow(left, (8.2, 1.62), (5.3, 1.62), ORANGE, 2)
    arrow(left, (5.3, 1.18), (8.2, 1.18), ORANGE, 2)
    left.text(6.75, 1.74, "yêu cầu", ha="center", va="bottom", color=TEXT, fontsize=11.5)
    left.text(6.75, 1.04, "kết quả, dưới 100 ms", ha="center", va="top", color=TEXT, fontsize=11.5)
    left.text(4.2, 5.55, "batch: toàn bộ lịch sử", ha="center", color=BLUE, fontsize=12)
    left.text(4.2, 0.45, "online: giá trị mới nhất", ha="center", color=ORANGE, fontsize=12)

    # Cùng dữ liệu mô phỏng với khối code đầu tiên của bài thiet-ke-he-thong-ml
    rng = np.random.default_rng(0)
    n = 40_000
    X = np.column_stack([rng.beta(1, 6, n), rng.normal(size=n), rng.random(n) < 0.2])
    score = -3.4 + 6.0 * X[:, 0] + 0.6 * X[:, 1] + 0.9 * X[:, 2]
    y = (rng.random(n) < 1 / (1 + np.exp(-score))).astype(int)
    p = LogisticRegression().fit(X[:20_000], y[:20_000]).predict_proba(X[30_000:])[:, 1]
    y = y[30_000:]
    grid = np.linspace(0, 1, 101)
    cost = [np.mean(60 * y * np.where(p > t, 0.5, 1) + 6 * (p > t)) for t in grid]
    right.plot(grid, cost, color=GREEN, lw=2.8)
    right.plot([0.2, 0.2], [5.5, cost[20]], color=ORANGE, lw=2, ls=(0, (4, 3)))
    right.plot([0.2], [cost[20]], "o", color=ORANGE, ms=8)
    right.text(0.24, 5.62, "ngưỡng 0,2", color=TEXT, va="center")
    right.set(xlim=(0, 1), ylim=(5.5, 9.7), xlabel="ngưỡng gọi điện", ylabel="chi phí mỗi đơn (nghìn đồng)",
              title="Ngưỡng đến từ chi phí", xticks=[0, 0.2, 0.5, 1], xticklabels=["0", "0,2", "0,5", "1"],
              yticks=[6, 7, 8, 9])
    fig.tight_layout()
    save(fig, "kien-truc-batch-va-online")


def pipeline():
    fig, (left, right) = plt.subplots(1, 2, figsize=(11.4, 5.2), width_ratios=(1, 1.15))
    left.set(xlim=(0, 7), ylim=(0, 7), title="Đổi tham số lam: chỉ hai bước chạy lại")
    left.axis("off")
    places = {"load": (1.3, 5.7), "clean": (1.3, 3.8), "features": (1.3, 1.9), "train": (5.0, 3.8), "evaluate": (5.0, 1.9)}
    for name, place in places.items():
        box(left, place, name, ORANGE if name in ("train", "evaluate") else LINE, (1.9, 0.85))
    arrow(left, (1.3, 5.25), (1.3, 4.27), MUTED, 2)
    arrow(left, (1.3, 3.35), (1.3, 2.37), MUTED, 2)
    arrow(left, (2.28, 2.2), (4.02, 3.6), MUTED, 2)
    arrow(left, (2.28, 1.9), (4.0, 1.9), MUTED, 2)
    arrow(left, (5.0, 3.35), (5.0, 2.37), MUTED, 2)
    left.text(5.0, 5.7, "lam = 1", ha="center", va="center", color=TEXT)
    arrow(left, (5.0, 5.4), (5.0, 4.27), ORANGE, 2)
    left.text(1.3, 0.75, "lấy từ cache", ha="center", color=MUTED, fontsize=12)
    left.text(5.0, 0.75, "chạy lại", ha="center", color=ORANGE, fontsize=12)

    right.set(xlim=(0, 8), ylim=(0, 7), title="Registry: đổi con trỏ, không đổi file")
    right.axis("off")
    for y, name, note, color in ((5.6, "v1", "logistic", LINE), (3.6, "v2", "boosting", GREEN), (1.6, "v3", "nhãn lệch hàng", PINK)):
        box(right, (5.5, y), f"{name}: {note}", color, (3.4, 0.95))
    box(right, (1.4, 3.6), "champion", GREEN, (2.0, 0.95))
    arrow(right, (2.43, 3.6), (3.75, 3.6), GREEN, 2.6)
    arrow(right, (1.9, 4.12), (3.75, 5.6), MUTED, 2, linestyle=(0, (4, 3)))
    right.text(2.35, 5.25, "rollback", ha="right", va="center", color=TEXT, fontsize=12)
    right.text(5.5, 0.75, "cổng duyệt từ chối", ha="center", color=PINK, fontsize=12)
    fig.tight_layout()
    save(fig, "dag-va-registry")


def serving():
    fig, axes = plt.subplot_mosaic([["static", "queue"], ["continuous", "queue"]], figsize=(11.4, 5.4), width_ratios=(1.35, 1))
    length = [3, 9, 4, 6, 5, 3, 7, 4, 6, 3]
    colors = [BLUE, ORANGE, GREEN, PINK]
    for name in ("static", "continuous"):
        ax, free = axes[name], [0] * 4
        for i, steps in enumerate(length):
            if name == "static" and i % 4 == 0:
                free = [max(free)] * 4
            slot = i % 4 if name == "static" else int(np.argmin(free))
            ax.add_patch(Rectangle((free[slot] + 0.06, slot + 0.12), steps - 0.12, 0.76, facecolor=SURFACE,
                                   edgecolor=colors[i % 4], lw=2))
            ax.text(free[slot] + steps / 2, slot + 0.5, str(i + 1), ha="center", va="center", color=TEXT, fontsize=12)
            free[slot] += steps
        end = max(free)
        ax.plot([end, end], [0, 4], color=TEXT, lw=1.6, ls=(0, (4, 3)))
        ax.text(end + 0.25, 2, f"xong ở\nbước {end}", va="center", color=TEXT, fontsize=12)
        ax.set(xlim=(0, 25.5), ylim=(4.05, -0.05), yticks=[], ylabel="4 chỗ trên GPU",
               title="Static batching: chờ người dài nhất" if name == "static" else "Continuous batching: trống là vào ngay")
        ax.spines["left"].set_visible(False)
    axes["continuous"].set_xlabel("bước sinh token")
    ax, rho = axes["queue"], np.linspace(0, 0.975, 300)
    ax.axvspan(0.6, 0.7, color=GREEN, alpha=0.22, lw=0)
    ax.plot(rho, 1 / (1 - rho), color=ORANGE, lw=2.8)
    for x in (0.5, 0.9):
        ax.plot([x], [1 / (1 - x)], "o", color=TEXT, ms=7)
        ax.text(x - 0.03, 1 / (1 - x) + 0.6, f"gấp {1 / (1 - x):.0f} lần", ha="right", color=TEXT, fontsize=12)
    ax.text(0.65, 21, "vùng nên\nvận hành", ha="center", color=GREEN, fontsize=12)
    ax.set(xlim=(0, 1), ylim=(0, 30), xticks=[0, 0.25, 0.5, 0.75, 1], xticklabels=["0", "25%", "50%", "75%", "100%"],
           xlabel="mức sử dụng", ylabel="thời gian so với lúc vắng", title="Hàng đợi M/M/1")
    fig.tight_layout()
    save(fig, "batching-va-hang-doi")


def drift():
    fig, (left, right) = plt.subplots(1, 2, figsize=(11.4, 4.7))
    x = np.linspace(-3.6, 4.2, 300)
    for shift, color, name in ((0, BLUE, "lúc huấn luyện"), (0.5, ORANGE, "tuần này")):
        density = np.exp(-((x - shift) ** 2) / 2) / np.sqrt(2 * np.pi)
        left.plot(x, density, color=color, lw=2.8, label=name)
        left.fill_between(x, density, color=color, alpha=0.13, lw=0)
    left.set(ylim=(0, 0.52), xlabel="giá trị đặc trưng (độ lệch chuẩn)", ylabel="mật độ", yticks=[], title="Data drift: PSI = 0,25")
    left.legend(frameon=False, labelcolor=TEXT, loc="upper left", fontsize=12)

    # Cùng mô phỏng với khối "Không bao giờ, theo lịch, và theo tín hiệu" của bài giam-sat-va-drift
    rng = np.random.default_rng(0)
    weeks, n = 52, 2000
    angle = np.linspace(0, 1.0, weeks)
    angle[30:] += 0.8
    X = rng.normal(size=(weeks, n, 2))
    w = 2 * np.stack([np.cos(angle), np.sin(angle)], axis=1)
    y = (rng.random((weeks, n)) < 1 / (1 + np.exp(1 - np.einsum("tnd,td->tn", X, w)))).astype(int)

    def fit(last):
        part = slice(max(0, last - 3), last + 1)
        return LogisticRegression().fit(X[part].reshape(-1, 2), y[part].ravel())

    for every, color, name in ((None, PINK, "không huấn luyện lại"), (4, GREEN, "mỗi 4 tuần")):
        model, losses = fit(3), []
        for t in range(4, weeks):
            losses.append(log_loss(y[t], model.predict_proba(X[t])[:, 1]))
            if every and t % every == 3:
                model = fit(t - 1)
        right.plot(range(4, weeks), losses, color=color, lw=2.6, label=name)
    right.axvline(30, color=MUTED, lw=1.6, ls=(0, (4, 3)))
    right.text(29.3, 1.0, "đổi đột ngột", ha="right", color=TEXT, fontsize=12)
    right.set(xlabel="tuần", ylabel="log loss", title="Mô hình cũ dần theo thời gian", ylim=(0.3, 1.2),
              yticks=[0.4, 0.6, 0.8, 1.0], yticklabels=["0,4", "0,6", "0,8", "1,0"])
    right.legend(frameon=False, labelcolor=TEXT, loc="upper left", fontsize=12)
    fig.tight_layout()
    save(fig, "drift-va-huan-luyen-lai")


def capstone():
    fig, ax = plt.subplots(figsize=(10.2, 4.8))
    ax.set(xlim=(0, 11.4), ylim=(0, 5.4))
    ax.axis("off")
    ax.text(0.1, 5.05, "Lúc huấn luyện: chạy khi có dữ liệu mới hoặc sửa code", color=BLUE, fontsize=13)
    for x, name, width in ((1.05, "nha-tro.csv", 1.9), (7.0, "train.py\nhọc + chấm", 2.0), (10.1, "gia-thue.joblib", 2.3)):
        box(ax, (x, 4.05), name, BLUE, (width, 1.0))
    ax.text(0.1, 0.3, "Lúc phục vụ: chạy suốt ngày", color=ORANGE, fontsize=13)
    for x, name, width in ((1.05, "chủ nhà\nđiền form", 1.9), (7.0, "app.py\nPOST /goi-y", 2.0), (10.1, "giá gợi ý", 2.3)):
        box(ax, (x, 1.25), name, ORANGE, (width, 1.0))
    box(ax, (4.0, 2.65), "du_lieu.py\ncùng một code\ntạo đặc trưng", GREEN, (2.3, 1.7))
    arrow(ax, (2.03, 3.95), (2.8, 3.3), BLUE, 2)
    arrow(ax, (5.2, 3.2), (5.95, 3.85), BLUE, 2)
    arrow(ax, (8.03, 4.05), (8.9, 4.05), BLUE, 2)
    ax.text(8.47, 4.25, "đạt 80%", ha="center", va="bottom", color=TEXT, fontsize=12)
    arrow(ax, (2.03, 1.35), (2.8, 2.0), ORANGE, 2)
    arrow(ax, (5.2, 2.1), (5.95, 1.45), ORANGE, 2)
    arrow(ax, (8.03, 1.25), (8.9, 1.25), ORANGE, 2)
    arrow(ax, (9.6, 3.52), (7.75, 1.8), ORANGE, 2)
    ax.text(9.0, 2.55, "nạp lúc\nkhởi động", ha="left", va="center", color=TEXT, fontsize=12)
    arrow(ax, (6.55, 1.8), (6.55, 2.2), PINK, 2)
    ax.text(6.55, 2.65, "giam_sat.py\nđọc nhật ký", ha="center", va="center", color=PINK, fontsize=12.5)
    arrow(ax, (6.55, 3.05), (6.55, 3.5), PINK, 2, linestyle=(0, (4, 3)))
    fig.subplots_adjust(0.01, 0.01, 0.99, 0.99)
    save(fig, "kien-truc-du-an-tong-ket")


if __name__ == "__main__":
    system_design()
    pipeline()
    serving()
    drift()
    capstone()
