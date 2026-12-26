"""Vẽ hình cho các bài chuyên đề của Module 3 vào public/images/.

- phat-hien-vat-the.svg (bài phat-hien-vat-the-va-phan-vung): khung mà YOLO thu nhỏ đưa ra, đường precision-recall của một loại, mặt nạ của U-Net có và không có đường tắt.
- autoencoder-vae-gan.svg: bản đồ ẩn khi có và không có phần KL, ảnh vẽ ra trên cả bản đồ, ảnh của một GAN khỏe và một GAN bị mode collapse.

Kết quả của các mô hình trong bài học được lưu sẵn ở scripts/figures/du_lieu/, vì học lại cần PyTorch.
Chạy từ thư mục gốc: python scripts/figures/module_3_chuyen_de.py
"""

import json
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import ListedColormap
from matplotlib.patches import Rectangle
from matplotlib.ticker import FuncFormatter
from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, PINK, SURFACE, TEXT, arrow, save

COMMA = FuncFormatter(lambda value, _: f"{value:g}".replace(".", ","))
PERCENT = FuncFormatter(lambda value, _: f"{value:.0%}")
DU_LIEU = Path(__file__).parent / "du_lieu"


def data(name):
    return json.loads((DU_LIEU / f"{name}.json").read_text("utf-8"))


def legend_below(ax, columns=1, drop=-0.2):
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, drop), ncols=columns, frameon=False, labelcolor=TEXT, fontsize=12)


def detection():
    d, u = data("phat_hien"), data("unet")
    fig = plt.figure(figsize=(9.6, 3.9))
    grid = fig.add_gridspec(2, 6, width_ratios=(1.9, 0.24, 1.6, 0.02, 1, 1), wspace=0.16, hspace=0.24)

    ax = fig.add_subplot(grid[:, 0])
    ax.imshow(d["anh"], cmap="gray", vmin=0, vmax=1, extent=(0, 64, 64, 0))
    for k in range(8, 64, 8):
        ax.plot([k, k], [0, 64], color=LINE, lw=0.6, alpha=0.7)
        ax.plot([0, 64], [k, k], color=LINE, lw=0.6, alpha=0.7)
    for (score, kind, (x1, y1, x2, y2)), color in zip(d["doan"], (BLUE, GREEN, ORANGE)):
        ax.add_patch(Rectangle((x1, y1), x2 - x1, y2 - y1, fill=False, ec=color, lw=2.4))
        ax.text(x1, y1 - 1.2, f"số {kind}: {score:.2f}".replace(".", ","), color="white", fontsize=12, va="bottom", bbox=dict(fc="#111827", ec="none", pad=1.5))
    ax.set(xlim=(0, 64), ylim=(64, 0), title="Khung mà mô hình vẽ ra")
    ax.axis("off")

    ax = fig.add_subplot(grid[:, 2])
    r, p = np.array(d["r"]), np.array(d["p"])
    smooth = np.maximum.accumulate(p[::-1])[::-1]
    ax.fill_between(np.r_[0, r], np.r_[1, smooth], color=BLUE, alpha=0.22, step="pre", lw=0)
    ax.step(np.r_[0, r], np.r_[1, smooth], where="pre", color=BLUE, lw=2.4)
    ax.text(0.47, 0.42, f"diện tích\nAP = {d['ap8']:.0%}", color=TEXT, fontsize=14, ha="center", linespacing=1.5)
    ax.set(xlim=(0, 1.02), ylim=(0, 1.04), xlabel="recall", title="precision khi tìm số 8")
    ax.xaxis.set_major_formatter(PERCENT)
    ax.yaxis.set_major_formatter(PERCENT)

    colors = ListedColormap([SURFACE, BLUE, ORANGE])
    for k, (key, title) in enumerate((("anh", "ảnh"), ("dung", "đáp án"), ("khong", "không đường tắt"), ("co", "có đường tắt"))):
        ax = fig.add_subplot(grid[k // 2, 4 + k % 2])
        if key == "anh":
            ax.imshow(u[key], cmap="gray", vmin=-0.6, vmax=1.4)
        else:
            ax.imshow(u[key], cmap=colors, vmin=0, vmax=2, interpolation="nearest")
        ax.set_title(title, fontsize=12)
        ax.set_xticks([])
        ax.set_yticks([])
        for side in ax.spines.values():
            side.set(visible=True, color=LINE)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.9, bottom=0.17)
    save(fig, "phat-hien-vat-the")


def tile(images, columns, gap=2):
    """Xếp nhiều ảnh vuông thành một bảng, chừa khe đen giữa các ảnh."""
    n, side, _ = images.shape
    rows = -(-n // columns)
    board = np.zeros((rows * (side + gap) - gap, columns * (side + gap) - gap))
    for i, image in enumerate(images):
        y, x = (i // columns) * (side + gap), (i % columns) * (side + gap)
        board[y:y + side, x:x + side] = image
    return board


def generative():
    d = np.load(DU_LIEU / "sinh_anh.npz")
    fig = plt.figure(figsize=(9.6, 6.9))
    grid = fig.add_gridspec(2, 1, height_ratios=(1, 1.12), hspace=0.3)
    top, bottom = grid[0].subgridspec(1, 2, wspace=0.16), grid[1].subgridspec(1, 3, wspace=0.1)

    for k, (key, title, box) in enumerate((("ae", "Bỏ phần KL: tản ra, thủng lỗ chỗ", (-10, 10, -2.6, 8)), ("vae", "Có phần KL: kín chỗ quanh gốc", (-4.6, 4.6, -2.9, 2.5)))):
        ax = fig.add_subplot(top[k])
        points, digits = d[key].astype(float), d["so"]
        others = ~np.isin(digits, (0, 1, 6))
        ax.scatter(*points[others].T, s=9, color=MUTED, alpha=0.5, lw=0, label="các số khác")
        for digit, color in ((0, BLUE), (1, ORANGE), (6, GREEN)):
            ax.scatter(*points[digits == digit].T, s=16, color=color, lw=0, label=f"số {digit}")
        if key == "vae":
            angle = np.linspace(0, 2 * np.pi, 100)
            ax.plot(2 * np.cos(angle), 2 * np.sin(angle), color=TEXT, lw=1.4, ls=(0, (4, 3)))
        ax.set(xlim=box[:2], ylim=box[2:], title=title)
        ax.set_aspect("equal")
        ax.xaxis.set_major_formatter(COMMA)
        ax.yaxis.set_major_formatter(COMMA)
    handles, labels = ax.get_legend_handles_labels()
    order = (1, 2, 3, 0)
    fig.legend([handles[i] for i in order], [labels[i] for i in order], loc="upper center", bbox_to_anchor=(0.5, 0.515), ncols=4, frameon=False, labelcolor=TEXT, fontsize=12, markerscale=1.8)

    for k, (image, title) in enumerate(((tile(d["luoi"], 9, gap=1), "VAE vẽ khắp bản đồ"), (tile(d["gan_tot"], 4), "GAN khỏe"), (tile(d["gan_hong"], 4), "GAN chỉ vẽ mãi vài kiểu"))):
        ax = fig.add_subplot(bottom[k])
        ax.imshow(image, cmap="gray", vmin=0, vmax=255, interpolation="none")
        ax.set_title(title)
        ax.axis("off")
    fig.subplots_adjust(left=0.07, right=0.99, top=0.95, bottom=0.01)
    save(fig, "autoencoder-vae-gan")


if __name__ == "__main__":
    detection()
    generative()
