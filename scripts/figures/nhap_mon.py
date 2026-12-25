"""Vẽ các hình minh họa cho nhóm bài nhập môn vào public/images/.

- ai-ml-deep-learning.svg: AI, ML, deep learning và LLM lồng vào nhau.
- van-num-w.svg: ba giá trị w cho ba đường thẳng, và độ sai theo w.
- vong-doi-du-an-ml.svg: bảy bước của một dự án ML.
- tu-code-toi-cpu.svg: code Python đi qua những bước nào trước khi CPU chạy.
- hai-ten-mot-danh-sach.svg: biến là tên dán lên giá trị, không phải cái hộp.
- so-buoc-theo-n.svg: số bước tăng theo kích thước dữ liệu.

Chạy từ thư mục gốc: python scripts/figures/nhap_mon.py
"""

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import FancyBboxPatch

from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, PINK, SURFACE, TEXT, arrow, save

RAISED = "#2f2d49"


def box(ax, x, y, width, height, title, note="", color=LINE, face=RAISED, size=13):
    """Ô chữ nhật bo góc, góc trái dưới tại (x, y), có tiêu đề và một dòng phụ ở giữa."""
    ax.add_patch(FancyBboxPatch(
        (x, y), width, height, boxstyle="round,pad=0,rounding_size=0.12", facecolor=face, edgecolor=color, lw=1.8,
    ))
    middle = y + height / 2
    ax.text(x + width / 2, middle + (0.17 if note else 0), title, ha="center", va="center", fontsize=size, fontweight="bold")
    if note:
        ax.text(x + width / 2, middle - 0.2, note, ha="center", va="center", fontsize=11, color=MUTED)


def nested():
    fig, ax = plt.subplots(figsize=(9.6, 4.6))
    layers = (
        (0.0, 0.0, 10.0, 4.5, LINE, "AI: mọi cách làm cho máy làm được việc cần trí khôn", "chơi cờ bằng quy tắc, tìm đường đi trên bản đồ"),
        (0.35, 0.25, 9.3, 3.2, BLUE, "Machine learning: quy tắc được học từ dữ liệu", "đoán giá nhà, lọc thư rác, gợi ý phim"),
        (0.7, 0.45, 8.6, 2.0, GREEN, "Deep learning: mạng nơ-ron nhiều lớp", "nhận diện khuôn mặt, dịch giọng nói"),
        (1.05, 0.62, 7.9, 0.85, ORANGE, "", ""),
    )
    for x, y, width, height, color, title, note in layers:
        ax.add_patch(FancyBboxPatch((x, y), width, height, boxstyle="round,pad=0,rounding_size=0.16", facecolor=SURFACE, edgecolor=color, lw=2.2))
        ax.text(x + 0.25, y + height - 0.33, title, fontsize=14, fontweight="bold", va="center")
        ax.text(x + 0.25, y + height - 0.68, note, fontsize=12, color=MUTED, va="center")
    ax.text(1.3, 1.17, "LLM: mạng rất lớn chuyên đoán chữ tiếp theo", fontsize=14, fontweight="bold", va="center")
    ax.text(1.3, 0.85, "GPT, Claude, Gemini", fontsize=12, color=MUTED, va="center")
    ax.set(xlim=(-0.05, 10.05), ylim=(-0.05, 4.55))
    ax.axis("off")
    fig.tight_layout(pad=0.6)
    save(fig, "ai-ml-deep-learning")


def knob():
    area = np.array([30, 45, 60, 75, 90])
    rent = np.array([6.0, 8.1, 9.8, 12.4, 13.7])
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.3))
    line = np.array([20, 100])
    tries = ((0.05, PINK), (0.10, ORANGE), (0.13, GREEN))
    for w, color in tries:
        left.plot(line, w * line + 2, color=color, lw=2.4)
        left.text(101.5, w * 100 + 2, f"w = {w:.2f}".replace(".", ","), va="center")
    left.plot(area, rent, "o", color=TEXT, ms=9)
    left.set(xlim=(18, 119), ylim=(2, 16.5), xlabel="diện tích (m²)", ylabel="giá thuê (triệu đồng/tháng)", title="Vặn w thì đường thẳng xoay")
    left.set_xticks([20, 40, 60, 80, 100])

    ws = np.linspace(0.03, 0.23, 201)
    errors = np.abs(ws[:, None] * area + 2 - rent).mean(axis=1)
    right.plot(ws, errors, color=BLUE, lw=2.6)
    for w, color in tries:
        right.plot([w], [np.abs(w * area + 2 - rent).mean()], "o", color=color, ms=10, mec=SURFACE, mew=2)
    right.annotate("ít sai nhất", xy=(0.132, 0.25), xytext=(0.132, 2.3), ha="center", color=TEXT,
                   arrowprops={"arrowstyle": "-|>", "color": MUTED, "lw": 1.4})
    right.set(ylim=(0, 7), xlabel="w", ylabel="độ sai trung bình (triệu đồng)", title="Mỗi w cho một độ sai")
    right.set_xticks([0.05, 0.10, 0.15, 0.20], ["0,05", "0,10", "0,15", "0,20"])
    fig.tight_layout()
    save(fig, "van-num-w")


def lifecycle():
    fig, ax = plt.subplots(figsize=(9.6, 3.9))
    top = (("1. Nêu vấn đề", "đo bằng con số nào?"), ("2. Tìm dữ liệu", "gom, làm sạch"),
           ("3. Baseline", "cách đơn giản nhất"), ("4. Huấn luyện", "thử, so, tìm chỗ sai"))
    bottom = (("7. Trông nom", "theo dõi, học lại"), ("6. Thử với ít người", "A/B test"), ("5. Đưa vào sản phẩm", "gói thành dịch vụ"))
    width, height = 2.3, 1.05
    for i, (title, note) in enumerate(top):
        box(ax, i * 2.75, 2.3, width, height, title, note, BLUE if i == 3 else LINE, size=12.5)
        if i:
            arrow(ax, (i * 2.75 - 0.4, 2.82), (i * 2.75 - 0.05, 2.82), MUTED, 1.8)
    xs = (2.75, 5.5, 8.25)
    for x, (title, note) in zip(xs, bottom):
        box(ax, x, 0.3, width, height, title, note, size=12.5)
    arrow(ax, (9.4, 2.25), (9.4, 1.42), MUTED, 1.8)
    arrow(ax, (8.2, 0.82), (7.86, 0.82), MUTED, 1.8)
    arrow(ax, (5.45, 0.82), (5.11, 0.82), MUTED, 1.8)
    arrow(ax, (3.9, 1.4), (3.9, 2.23), ORANGE, 2.4)
    ax.text(3.72, 1.82, "thực tế thay đổi,\nquay lại bước 2", ha="right", va="center", fontsize=12)
    ax.set(xlim=(-0.05, 10.6), ylim=(0.2, 3.45))
    ax.axis("off")
    fig.tight_layout(pad=0.6)
    save(fig, "vong-doi-du-an-ml")


def pipeline():
    fig, ax = plt.subplots(figsize=(9.6, 3.0))
    steps = (("Code bạn viết", "tong = a + b", BLUE), ("Kiểm tra", "sai ngữ pháp thì dừng", LINE),
             ("Bytecode", "lấy a, lấy b, cộng, cất", LINE), ("Trình thông dịch", "đọc từng lệnh", LINE), ("CPU", "00000001 11011000", ORANGE))
    width = 1.86
    for i, (title, note, color) in enumerate(steps):
        x = i * 2.1
        box(ax, x, 1.0, width, 1.1, title, "", color, size=12.5)
        ax.text(x + width / 2, 0.72, note, ha="center", va="center", fontsize=10.5, color=MUTED)
        if i:
            arrow(ax, (x - 0.23, 1.55), (x - 0.02, 1.55), MUTED, 1.8)
    ax.annotate("", xy=(-0.02, 2.35), xytext=(1.9, 2.35), arrowprops={"arrowstyle": "-", "color": BLUE, "lw": 2})
    ax.text(0.93, 2.56, "người đọc được", ha="center", fontsize=12)
    ax.annotate("", xy=(8.38, 2.35), xytext=(10.28, 2.35), arrowprops={"arrowstyle": "-", "color": ORANGE, "lw": 2})
    ax.text(9.33, 2.56, "chỉ máy hiểu", ha="center", fontsize=12)
    ax.set(xlim=(-0.08, 10.36), ylim=(0.5, 2.85))
    ax.axis("off")
    fig.tight_layout(pad=0.6)
    save(fig, "tu-code-toi-cpu")


def names():
    fig, axes = plt.subplots(1, 2, figsize=(9.6, 3.3))
    scenes = (("b = a: hai tên, một danh sách", (("a", 1.9), ("b", 0.7)), ((1.3, "[1, 2, 3, 4]"),)),
              ("c = a.copy(): hai danh sách", (("a", 1.9), ("c", 0.7)), ((1.9, "[1, 2, 3, 4]"), (0.7, "[1, 2, 3, 4, 99]"))))
    for ax, (title, labels, values) in zip(axes, scenes):
        for y, text in values:
            box(ax, 2.5, y - 0.32, 2.4, 0.64, text, color=GREEN, size=13)
        for i, (name, y) in enumerate(labels):
            box(ax, 0.3, y - 0.27, 0.75, 0.54, name, color=ORANGE, size=14)
            target = values[min(i, len(values) - 1)][0]
            arrow(ax, (1.1, y), (2.44, target + (y - target) * 0.25), MUTED, 2)
        ax.set(xlim=(0.1, 5.1), ylim=(0.2, 2.5), title=title)
        ax.axis("off")
    fig.tight_layout()
    save(fig, "hai-ten-mot-danh-sach")


def growth():
    fig, ax = plt.subplots(figsize=(9.6, 4.4))
    n = np.linspace(1, 40, 400)
    curves = ((n**2, PINK, "O(n²)", 23.4, 610), (n * np.log2(n), ORANGE, "O(n log n)", 40.5, 213), (n, GREEN, "O(n)", 40.5, 56), (np.log2(n), BLUE, "O(log n)", 40.5, 2))
    for y, color, label, x_text, y_text in curves:
        ax.plot(n, y, color=color, lw=2.6)
        ax.text(x_text, y_text, label, va="center", ha="right" if label == "O(n²)" else "left", fontsize=14)
    ax.set(xlim=(0, 45.5), ylim=(0, 700), xlabel="số phần tử n", ylabel="số bước", title="Dữ liệu tăng gấp đôi thì số bước tăng thế nào?")
    ax.set_xticks([0, 10, 20, 30, 40])
    ax.grid(axis="y", color=LINE, lw=0.8)
    ax.set_axisbelow(True)
    fig.tight_layout()
    save(fig, "so-buoc-theo-n")


if __name__ == "__main__":
    nested()
    knob()
    lifecycle()
    pipeline()
    names()
    growth()
