"""Vẽ sáu hình minh họa của Module 3 vào public/images/.

- xor-khong-gian-an.svg (bài mang-neural-va-backpropagation): XOR trước và sau lớp ẩn.
- vong-lap-huan-luyen.svg (bài pytorch-va-training-loop): vòng lặp huấn luyện và nhánh đánh giá.
- khoi-tao-va-lich-learning-rate.svg (bài huan-luyen-mang-sau): std qua 30 lớp, warmup và cosine.
- convolution-va-receptive-field.svg (bài mang-tich-chap-cnn): feature map và receptive field.
- cac-mang-cnn.svg (bài mang-tich-chap-cnn): số phép nhân, số tham số và độ chính xác của chín kiến trúc.
- tri-nho-rnn-va-nut-co-chai.svg (bài mo-hinh-chuoi-rnn-lstm): trí nhớ theo khoảng cách, seq2seq.

Chạy từ thư mục gốc: python scripts/figures/module_3.py
"""

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import LinearSegmentedColormap
from matplotlib.patches import FancyBboxPatch, Rectangle
from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, SURFACE, TEXT, arrow, save
from module_2 import legend_below
from scipy.signal import correlate2d
from sklearn.datasets import load_digits


def box(ax, center, text, color=LINE, size=(2.3, 0.8), **kwargs):
    width, height = size
    ax.add_patch(FancyBboxPatch((center[0] - width / 2, center[1] - height / 2), width, height,
                                boxstyle="round,pad=0,rounding_size=0.12", fc=SURFACE, ec=color, lw=2))
    ax.text(*center, text, ha="center", va="center", color=TEXT, **{"fontsize": 12.5, **kwargs})


def xor():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.8))
    safe, broken = np.array([[0, 0], [1, 1]]), np.array([[1, 0], [0, 1]])
    for ax in (left, right):
        ax.set(xlim=(-0.35, 1.45), ylim=(-0.35, 1.45), xticks=[0, 1], yticks=[0, 1], aspect="equal")
    for points, color, marker, label in ((safe, BLUE, "o", "không sự cố"), (broken, ORANGE, "s", "sự cố")):
        left.scatter(*points.T, s=170, color=color, marker=marker, label=label, zorder=3)
    left.set(xlabel="van A", ylabel="van B", title="Đầu vào: không đường thẳng nào tách được")

    right.fill_between([-0.35, 0.85], [0.85, -0.35], -0.35, color=BLUE, alpha=0.14, lw=0)
    right.plot([-0.35, 0.85], [0.85, -0.35], color=TEXT, lw=2.2)
    right.scatter(0, 0, s=170, color=BLUE, marker="o", zorder=3, label="không sự cố")
    right.scatter([1, 0], [0, 1], s=170, color=ORANGE, marker="s", zorder=3, label="sự cố")
    right.text(0, 0.11, "hai điểm\ntrùng nhau", color=TEXT, fontsize=11.5, ha="center", va="bottom")
    right.text(0.38, 0.42, "ranh giới\nh₁ + h₂ = 0,5", color=TEXT, fontsize=11.5, va="bottom")
    right.set(xlabel="h₁: chỉ A mở", ylabel="h₂: chỉ B mở", title="Sau lớp ẩn: một đường thẳng là đủ")
    for ax in (left, right):
        legend_below(ax, 2)
    fig.tight_layout()
    save(fig, "xor-khong-gian-an")


def training_loop():
    fig, ax = plt.subplots(figsize=(9.6, 5.0))
    ax.set(xlim=(0, 12), ylim=(0, 6.2), aspect="equal")
    ax.axis("off")
    ax.text(3.6, 5.9, "Mỗi batch", ha="center", color=BLUE, fontsize=14, fontweight="bold")
    ax.text(10.2, 5.9, "Sau mỗi epoch", ha="center", color=GREEN, fontsize=14, fontweight="bold")
    steps = [((3.6, 5.0), "lấy batch (x, y)"), ((5.85, 3.5), "lượt xuôi, loss"), ((5.0, 1.4), "zero_grad()"),
             ((2.2, 1.4), "backward()"), ((1.35, 3.5), "step()")]
    for center, text in steps:
        box(ax, center, text, BLUE)
    for start, end in (((4.4, 4.55), (5.5, 3.98)), ((5.7, 3.05), (5.2, 1.88)), ((3.8, 1.4), (3.42, 1.4)),
                       ((2.0, 1.85), (1.5, 3.02)), ((1.7, 3.95), (2.8, 4.55))):
        arrow(ax, start, end, BLUE, 2)
    checks = ["eval() và no_grad()", "loss trên validation", "lưu nếu tốt hơn", "train()"]
    heights = [5.0, 3.8, 2.6, 1.4]
    for y, text in zip(heights, checks):
        box(ax, (10.2, y), text, GREEN, size=(3.0, 0.8))
    for top, bottom in zip(heights, heights[1:]):
        arrow(ax, (10.2, top - 0.42), (10.2, bottom + 0.44), GREEN, 2)
    arrow(ax, (4.8, 5.0), (8.65, 5.0), MUTED, 1.8)
    ax.text(6.75, 5.12, "hết dữ liệu", ha="center", va="bottom", color=MUTED, fontsize=12)
    ax.plot([10.2, 10.2, 0.02, 0.02], [0.98, 0.4, 0.4, 5.0], color=MUTED, lw=1.8)
    arrow(ax, (0.02, 5.0), (2.4, 5.0), MUTED, 1.8)
    ax.text(6.75, 0.5, "epoch tiếp theo", ha="center", va="bottom", color=MUTED, fontsize=12)
    fig.tight_layout()
    save(fig, "vong-lap-huan-luyen")


def initialization():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.8))
    d, layers = 256, np.arange(1, 31)
    for scale, color, style, label in ((0.15, ORANGE, "-", "quá lớn: 0,15"), (np.sqrt(2 / d), GREEN, "-", "He: 0,088"),
                                       (0.05, BLUE, (0, (5, 2)), "quá nhỏ: 0,05")):
        rng = np.random.default_rng(0)
        H, sizes = rng.normal(size=(200, d)), []
        for _ in layers:
            Z = H @ rng.normal(0, scale, (d, d))
            sizes.append(Z.std())
            H = np.maximum(0, Z)
        left.plot(layers, sizes, color=color, ls=style, lw=2.6, label=label)
    left.set(yscale="log", xlabel="lớp", ylabel="độ lệch chuẩn của z", title="Tín hiệu qua 30 lớp ReLU")
    left.legend(frameon=False, labelcolor=TEXT, fontsize=12, loc="upper left")
    left.set_ylim(1e-9, 1e13)

    t, warmup, total = np.arange(1001), 100, 1000
    rate = np.where(t < warmup, t / warmup, 0.5 * (1 + np.cos(np.pi * (t - warmup) / (total - warmup))))
    right.axvspan(0, warmup, color=ORANGE, alpha=0.16, lw=0)
    right.plot(t, rate, color=BLUE, lw=2.8)
    right.text(125, 0.1, "warmup", color=ORANGE)
    right.text(640, 0.62, "cosine decay", color=TEXT)
    right.set(xlabel="bước", yticks=[0, 1], yticklabels=["0", "tối đa"], ylim=(0, 1.08), title="Lịch learning rate")
    fig.tight_layout()
    save(fig, "khoi-tao-va-lich-learning-rate")


def convolution():
    fig, axes = plt.subplots(1, 4, figsize=(11.2, 3.3))
    image = load_digits().images[7] / 16
    sobel = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])
    signed = LinearSegmentedColormap.from_list("dau", [BLUE, SURFACE, ORANGE])
    light = LinearSegmentedColormap.from_list("sang", ["#171626", "#f3f1fa"])
    axes[0].imshow(image, cmap=light)
    axes[0].set_title("Ảnh đầu vào")
    for ax, kernel, title in ((axes[1], sobel, "Dò cạnh dọc"), (axes[2], sobel.T, "Dò cạnh ngang")):
        ax.imshow(correlate2d(image, kernel, mode="same"), cmap=signed, vmin=-4, vmax=4)
        ax.set_title(title)
    field = axes[3]
    for size, color in ((7, BLUE), (5, GREEN), (3, ORANGE)):
        start = (9 - size) / 2 - 0.5
        field.add_patch(Rectangle((start, start), size, size, fc=color, alpha=0.32, lw=0))
        field.add_patch(Rectangle((start, start), size, size, fc="none", ec=color, lw=2.2))
        field.text(4, start + 0.5, f"{size}×{size}", ha="center", va="center", color=TEXT, fontsize=11)
    for line in np.arange(-0.5, 9):
        field.plot([line, line], [-0.5, 8.5], color=LINE, lw=0.8, zorder=0)
        field.plot([-0.5, 8.5], [line, line], color=LINE, lw=0.8, zorder=0)
    field.plot(4, 4, "o", color=TEXT, ms=7)
    field.set(xlim=(-0.6, 8.6), ylim=(8.6, -0.6), aspect="equal", title="Vùng nhìn sau 1, 2, 3 lớp")
    for ax in axes:
        ax.set(xticks=[], yticks=[])
        ax.spines[:].set_visible(False)
    fig.tight_layout()
    save(fig, "convolution-va-receptive-field")


def influence(scale, steps=60, m=64):
    """Chuẩn Frobenius chia căn m của tích (3) theo số bước lùi lại.

    W_h là scale nhân ma trận trực giao, nên khi chưa lùi bước nào giá trị này đúng bằng 1.
    """
    rng = np.random.default_rng(0)
    W = scale * np.linalg.qr(rng.normal(size=(m, m)))[0]
    h, factors = np.zeros(m), []
    for _ in range(steps + 20):
        h = np.tanh(W @ h + rng.normal(0, 0.25, m))
        factors.append((1 - h**2)[:, None] * W)
    product, norms = np.eye(m), [1.0]
    for factor in reversed(factors[-steps:]):
        product = product @ factor
        norms.append(np.linalg.norm(product) / np.sqrt(m))
    return np.array(norms)


def memory():
    fig, (left, right) = plt.subplots(1, 2, figsize=(10.8, 4.8), width_ratios=(1, 1.15))
    lag = np.arange(61)
    left.plot(lag, 0.98**lag, color=GREEN, lw=2.8, label="LSTM, cổng quên 0,98")
    left.plot(lag, influence(1.0), color=BLUE, lw=2.6, label="RNN, độ lớn W 1,0")
    left.plot(lag, influence(0.7), color=ORANGE, lw=2.6, ls=(0, (5, 2)), label="RNN, độ lớn W 0,7")
    left.set(yscale="log", ylim=(1e-8, 3), xlabel="khoảng cách k (bước)", ylabel="ảnh hưởng còn lại", title="Trí nhớ theo khoảng cách")
    legend_below(left)

    right.set(xlim=(0, 10.4), ylim=(-0.3, 5.6), aspect="equal", title="Seq2seq: cả câu chui qua một vector")
    right.axis("off")
    size = (0.95, 0.8)
    for k, word in enumerate(("tôi", "thích", "học", "máy")):
        x = 0.7 + 1.25 * k
        box(right, (x, 2.8), f"h{'₁₂₃₄'[k]}", BLUE, size)
        right.text(x, 1.25, word, ha="center", color=TEXT, fontsize=12.5)
        arrow(right, (x, 1.65), (x, 2.36), MUTED, 1.6)
        if k:
            arrow(right, (x - 0.76, 2.8), (x - 0.49, 2.8), BLUE, 1.8)
    for k, word in enumerate(("I", "like", "ML")):
        x = 7.2 + 1.25 * k
        box(right, (x, 2.8), f"s{'₁₂₃'[k]}", GREEN, size)
        right.text(x, 4.2, word, ha="center", color=TEXT, fontsize=12.5)
        arrow(right, (x, 3.24), (x, 4.0), MUTED, 1.6)
        if k:
            arrow(right, (x - 0.76, 2.8), (x - 0.49, 2.8), GREEN, 1.8)
    arrow(right, (4.95, 2.8), (6.7, 2.8), ORANGE, 4)
    right.text(5.83, 3.1, "nút\ncổ chai", ha="center", va="bottom", color=ORANGE, fontsize=12)
    right.text(2.6, 0.2, "encoder", ha="center", color=BLUE)
    right.text(8.45, 0.2, "decoder", ha="center", color=GREEN)
    fig.tight_layout()
    save(fig, "tri-nho-rnn-va-nut-co-chai")
    print("sau 20 bước:", influence(0.7)[20], influence(1.0)[20], 0.98**20)


def architectures():
    """Số liệu lấy từ bảng thông tin đi kèm torchvision, cùng bảng in ra trong bài."""
    nets = [
        ("AlexNet 2012", 61.1, 0.7, 56.5, (8, -20)), ("VGG-16 2014", 138.4, 15.5, 71.6, (-46, -44)),
        ("GoogLeNet 2014", 6.6, 1.5, 69.8, (-40, -22)), ("ResNet-18 2015", 11.7, 1.8, 69.8, (13, -5)),
        ("ResNet-50 2015", 25.6, 4.1, 76.1, (16, -5)), ("MobileNetV2 2018", 3.5, 0.3, 71.9, (10, -4)),
        ("EfficientNet-B0 2019", 5.3, 0.4, 77.7, (10, 6)), ("ViT-B/16 2020", 86.6, 17.6, 81.1, (-52, 30)),
        ("ConvNeXt-T 2022", 28.6, 4.5, 82.5, (-46, 18)),
    ]
    fig, ax = plt.subplots(figsize=(9.6, 5))
    for name, params, flops, top1, shift in nets:
        color = GREEN if name.startswith("ViT") else BLUE
        ax.scatter(flops, top1, s=params * 11, color=color, alpha=0.75, lw=0)
        ax.annotate(name, (flops, top1), xytext=shift, textcoords="offset points", color=TEXT, fontsize=12)
    ax.set(xscale="log", xlim=(0.2, 40), ylim=(50, 88), xlabel="tỉ phép nhân cho mỗi ảnh", title="Độ chính xác trên ImageNet, chấm to là nhiều tham số")
    ax.set_xticks([0.3, 1, 3, 10, 30], ["0,3", "1", "3", "10", "30"])
    ax.minorticks_off()
    ax.set_yticks([50, 60, 70, 80], ["50%", "60%", "70%", "80%"])
    fig.tight_layout()
    save(fig, "cac-mang-cnn")


if __name__ == "__main__":
    xor()
    training_loop()
    initialization()
    convolution()
    memory()
    architectures()
