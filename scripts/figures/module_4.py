"""Vẽ bốn hình minh họa của Module 4 vào public/images/.

- causal-mask-va-scaling.svg (bài self-attention): trọng số sau causal mask, softmax bão hòa.
- khoi-transformer-va-vi-tri.svg (bài kien-truc-transformer): khối pre-norm, positional encoding sin và cos.
- ba-giai-doan-va-temperature.svg (bài llm-va-fine-tuning): ba giai đoạn huấn luyện, temperature.
- rag-va-vong-lap-agent.svg (bài rag-va-ai-agent): hai luồng của RAG và vòng lặp agent.

Chạy từ thư mục gốc: python scripts/figures/module_4.py
"""

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import LinearSegmentedColormap
from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, SURFACE, TEXT, arrow, save
from module_3 import box


def softmax(s):
    e = np.exp(s - s.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


def attention():
    fig, (left, right) = plt.subplots(1, 2, figsize=(10.4, 4.8))
    rng = np.random.default_rng(3)
    size = 5
    scores = rng.normal(size=(size, size))
    hidden = np.triu(np.ones((size, size), dtype=bool), 1)
    weights = softmax(np.where(hidden, -np.inf, scores))
    left.imshow(weights, cmap=LinearSegmentedColormap.from_list("chu-y", [SURFACE, BLUE]), vmin=0, vmax=1)
    for i in range(size):
        for j in range(size):
            left.text(j, i, "che" if hidden[i, j] else f"{weights[i, j]:.2f}".replace(".", ","), ha="center", va="center",
                      color=MUTED if hidden[i, j] else TEXT, fontsize=12)
    for line in np.arange(-0.5, size):
        left.plot([line, line], [-0.5, size - 0.5], color=LINE, lw=1)
        left.plot([-0.5, size - 0.5], [line, line], color=LINE, lw=1)
    left.set(xticks=range(size), yticks=range(size), xlabel="token được nhìn (key)", ylabel="token đang hỏi (query)",
             title="Causal mask: mỗi hàng có tổng bằng 1")
    left.tick_params(length=0)
    left.spines[:].set_visible(False)

    dims = 2 ** np.arange(1, 11)
    raw, scaled = [], []
    for d in dims:
        s = (rng.normal(size=(1500, 1, d)) * rng.normal(size=(1500, 16, d))).sum(-1)
        raw.append(softmax(s).max(1).mean())
        scaled.append(softmax(s / np.sqrt(d)).max(1).mean())
    right.plot(dims, raw, color=ORANGE, lw=2.8, marker="o", label="không chia")
    right.plot(dims, scaled, color=GREEN, lw=2.8, marker="s", label="chia cho √dₖ")
    right.set_xscale("log", base=2)
    right.set(xticks=[2, 8, 32, 128, 512], xticklabels=["2", "8", "32", "128", "512"], ylim=(0, 1.05),
              xlabel="số chiều key", ylabel="trọng số lớn nhất", title="Softmax trên 16 token")
    right.legend(frameon=False, labelcolor=TEXT, fontsize=12, loc="upper left")
    fig.tight_layout()
    save(fig, "causal-mask-va-scaling")


def transformer():
    fig, (left, right) = plt.subplots(1, 2, figsize=(10.4, 6.2), width_ratios=(1, 1.1))
    left.set(xlim=(0, 7), ylim=(-0.3, 9.3), title="Một khối Transformer (pre-norm)")
    left.axis("off")
    x, side = 1.3, 4.8
    left.text(x, -0.05, "X: (T × d)", ha="center", va="center", color=TEXT)
    left.text(x, 9.0, "X': (T × d)", ha="center", va="center", color=TEXT)
    for base, color, name in ((0.9, BLUE, "multi-head attention"), (4.9, GREEN, "feed-forward")):
        box(left, (side, base + 0.3), "layer norm", LINE, (2.6, 0.75))
        box(left, (side, base + 1.75), name, color, (3.5, 0.75))
        arrow(left, (x, base + 0.3), (side - 1.32, base + 0.3), MUTED, 1.8)
        arrow(left, (side, base + 0.7), (side, base + 1.34), MUTED, 1.8)
        left.plot([side, side], [base + 2.15, base + 2.9], color=MUTED, lw=1.8)
        arrow(left, (side, base + 2.9), (x + 0.3, base + 2.9), MUTED, 1.8)
    for start, end in ((0.25, 3.5), (4.1, 7.5), (8.1, 8.75)):
        arrow(left, (x, start), (x, end), ORANGE, 4)
    for y in (3.8, 7.8):
        left.plot(x, y, "o", ms=23, mfc=SURFACE, mec=ORANGE, mew=2.4)
        left.text(x, y - 0.02, "+", ha="center", va="center", color=TEXT, fontsize=17)
    left.text(x - 0.3, 5.9, "đường chính", rotation=90, ha="center", va="center", color=ORANGE, fontsize=12)

    d, positions = 64, np.arange(64)
    omega = 10000.0 ** (-np.arange(0, d, 2) / d)
    table = np.zeros((len(positions), d))
    table[:, 0::2], table[:, 1::2] = np.sin(positions[:, None] * omega), np.cos(positions[:, None] * omega)
    image = right.imshow(table, cmap=LinearSegmentedColormap.from_list("dau", [BLUE, SURFACE, ORANGE]), vmin=-1, vmax=1,
                         aspect="auto", interpolation="nearest")
    right.set(xlabel="chiều của vector", ylabel="vị trí trong câu", title="Positional encoding sin và cos")
    right.spines[:].set_visible(False)
    bar = fig.colorbar(image, ax=right, ticks=[-1, 0, 1], fraction=0.05, pad=0.03)
    bar.outline.set_visible(False)
    fig.tight_layout()
    save(fig, "khoi-transformer-va-vi-tri")


def language_model():
    fig, (left, right) = plt.subplots(1, 2, figsize=(11, 5.0), width_ratios=(1, 1.25))
    left.set(xlim=(0, 6), ylim=(-0.3, 6.6), title="Từ văn bản thô tới trợ lý")
    left.axis("off")
    stages = [(5.6, BLUE, "Pre-training", "hàng nghìn tỉ token văn bản", "viết tiếp văn bản"),
              (3.3, GREEN, "SFT", "hội thoại mẫu", "trả lời đúng định dạng"),
              (1.0, ORANGE, "Căn chỉnh", "cặp câu tốt hơn, kém hơn", "trả lời theo ý người chấm")]
    for y, color, name, data, skill in stages:
        box(left, (3, y), "", color, (5.6, 1.5))
        left.text(3, y + 0.42, name, ha="center", va="center", color=color, fontweight="bold")
        left.text(3, y - 0.02, f"học từ: {data}", ha="center", va="center", color=TEXT, fontsize=11.5)
        left.text(3, y - 0.43, f"biết: {skill}", ha="center", va="center", color=TEXT, fontsize=11.5)
    for y in (4.85, 2.55):
        arrow(left, (3, y), (3, y - 0.78), MUTED, 2)

    logits = np.array([4.0, 3.2, 2.6, 2.2, 1.6, 1.0, 0.2, -0.5])
    slots = np.arange(len(logits))
    for shift, tau, color in ((-0.27, 0.5, BLUE), (0, 1.0, GREEN), (0.27, 2.0, ORANGE)):
        right.bar(slots + shift, softmax(logits / tau), width=0.24, color=color, label=f"τ = {tau:g}".replace(".", ","))
    right.set(xticks=slots, xticklabels=[str(k + 1) for k in slots], xlabel="token ứng viên, xếp theo logit",
              ylabel="xác suất", title="Temperature đổi độ nhọn của phân phối")
    right.legend(frameon=False, labelcolor=TEXT)
    fig.tight_layout()
    save(fig, "ba-giai-doan-va-temperature")


def applications():
    fig, (top, bottom) = plt.subplots(2, 1, figsize=(10.4, 7.6), height_ratios=(1.15, 1))
    top.set(xlim=(0, 13), ylim=(0, 5.2), title="RAG: hai luồng gặp nhau ở index")
    size = (2.2, 0.85)
    columns = [1.3, 4.0, 6.7, 9.4]
    for x, name in zip(columns, ("tài liệu", "cắt đoạn", "embedding", "index")):
        box(top, (x, 4.0), name, BLUE, size)
    for x in columns[:3]:
        arrow(top, (x + 1.13, 4.0), (x + 1.57, 4.0), BLUE, 2)
    lower = [1.3, 4.0, 6.7, 9.4, 11.8]
    for x, name in zip(lower, ("câu hỏi", "tìm k đoạn", "ghép prompt", "LLM", "trả lời\nkèm nguồn")):
        box(top, (x, 1.3), name, GREEN, (1.9, 0.95) if x > 11 else size)
    for x, end in zip(lower[:4], (2.87, 5.57, 8.27, 10.82)):
        arrow(top, (x + 1.13, 1.3), (end, 1.3), GREEN, 2)
    top.plot([9.4, 9.4, 4.0], [3.55, 2.6, 2.6], color=MUTED, lw=1.8)
    arrow(top, (4.0, 2.6), (4.0, 1.76), MUTED, 1.8)
    top.text(0.2, 4.75, "lập chỉ mục: khi tài liệu đổi", color=BLUE, fontsize=12)
    top.text(0.2, 0.35, "trả lời: mỗi câu hỏi", color=GREEN, fontsize=12)

    bottom.set(xlim=(0, 13), ylim=(0, 4.6), title="Agent: mô hình đề nghị, code quyết định")
    for x, name, color in ((1.3, "yêu cầu", LINE), (4.6, "LLM", ORANGE), (8.6, "code kiểm tra\ntham số, quyền", BLUE),
                           (11.7, "công cụ", GREEN)):
        box(bottom, (x, 2.9), name, color, (2.7, 1.1) if "code" in name else (2.0, 0.9))
    arrow(bottom, (2.33, 2.9), (3.57, 2.9), MUTED, 2)
    arrow(bottom, (5.63, 2.9), (7.22, 2.9), ORANGE, 2)
    bottom.text(6.42, 3.05, "đề nghị gọi", ha="center", va="bottom", color=TEXT, fontsize=11.5)
    arrow(bottom, (9.98, 2.9), (10.67, 2.9), BLUE, 2)
    bottom.plot([11.7, 11.7, 5.1], [2.43, 1.35, 1.35], color=GREEN, lw=2)
    arrow(bottom, (5.1, 1.35), (5.1, 2.42), GREEN, 2)
    bottom.text(8.4, 1.45, "kết quả hoặc thông báo lỗi", ha="center", va="bottom", color=TEXT, fontsize=11.5)
    arrow(bottom, (4.1, 2.43), (4.1, 0.75), MUTED, 2)
    bottom.text(4.1, 0.35, "câu trả lời cuối", ha="center", va="center", color=TEXT, fontsize=12)
    for ax in (top, bottom):
        ax.axis("off")
    fig.tight_layout()
    save(fig, "rag-va-vong-lap-agent")


if __name__ == "__main__":
    attention()
    transformer()
    language_model()
    applications()
