"""Vẽ hình cho các bài chuyên đề của Module 4 vào public/images/.

- bert-va-hugging-face.svg (bài bert-va-hugging-face): PhoBERT điền chỗ trống khi phần sau câu khác nhau, và ba cách phân loại 360 bình luận.
- prompt-va-llm-api.svg (bài prompt-va-llm-api): độ chính xác của ba prompt trên 100 bình luận, và tiền của một cuộc trò chuyện khi có và không có bộ nhớ đệm.
- llm-hien-dai.svg (bài llm-hien-dai): KV cache theo số đầu key và value, bộ chia việc của MoE, số token mỗi lượt khi viết nháp.

Các con số đo từ mô hình thật được chép từ output của chính bài học, vì chạy lại cần tải mô hình hàng trăm MB.
Chạy từ thư mục gốc: python scripts/figures/module_4_chuyen_de.py
"""

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.ticker import FuncFormatter
from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, PINK, SURFACE, TEXT, arrow, save

COMMA = FuncFormatter(lambda value, _: f"{value:g}".replace(".", ","))
PERCENT = FuncFormatter(lambda value, _: f"{value:.0%}")


def legend_below(ax, columns=1, drop=-0.2):
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, drop), ncols=columns, frameon=False, labelcolor=TEXT, fontsize=12)


def bert():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.7), width_ratios=(1.15, 1))
    guesses = [
        ("..., bệnh nhân nào cũng quý", BLUE, [("bác sĩ", 0.70), ("bác sỹ", 0.10), ("thầy thuốc", 0.03)]),
        ("..., học sinh nào cũng quý", ORANGE, [("giáo viên", 0.48), ("thầy giáo", 0.34), ("học sinh", 0.04)]),
    ]
    y = 0
    for ending, color, words in guesses:
        left.text(-0.3, y, ending, color=TEXT, fontsize=13, va="center")
        for word, p in words:
            y -= 1
            left.barh(y, p, color=color, height=0.68)
            left.text(-0.02, y, word, color=TEXT, fontsize=12, ha="right", va="center")
            left.text(p + 0.02, y, f"{p:.0%}", color=TEXT, fontsize=12, va="center")
        y -= 1.5
    left.set(xlim=(-0.3, 0.85), ylim=(y + 0.9, 0.7), title="“Anh ấy là một ____ giỏi, ...”")
    left.axis("off")

    ways = [("đếm từ (TF-IDF)", MUTED, (0.617, 0.747)), ("PhoBERT đóng băng", BLUE, (0.839, 0.819)), ("PhoBERT tinh chỉnh", GREEN, (0.897, KHIA_CANH))]
    for k, (name, color, scores) in enumerate(ways):
        at = np.arange(2) + (k - 1) * 0.27
        right.bar(at, scores, 0.25, color=color, label=name)
        for a, s in zip(at, scores):
            right.text(a, s + 0.012, f"{s:.0%}", color=TEXT, ha="center", fontsize=12)
    right.plot([-0.46, 0.46], [0.5, 0.5], color=TEXT, lw=1.4, ls="--", label="đoán bừa")
    right.plot([0.54, 1.46], [0.2, 0.2], color=TEXT, lw=1.4, ls="--")
    right.set(ylim=(0, 1.02), xlim=(-0.5, 1.5), title="Độ chính xác, 360 bình luận")
    right.set_xticks([0, 1], ["khen hay chê", "nói về khía cạnh nào"], fontsize=12, va="baseline")
    right.tick_params(axis="x", pad=17)
    right.yaxis.set_major_formatter(PERCENT)
    legend_below(right, 2, -0.12)
    fig.tight_layout()
    save(fig, "bert-va-hugging-face")


KHIA_CANH = 0.85  # sẽ thay bằng số đo


def prompting():
    fig, (left, right) = plt.subplots(1, 2, figsize=(9.6, 4.5), width_ratios=(1.15, 1))
    prompts = [("prompt ngắn", MUTED, (0.49, 0.89)), ("tả rõ từng nhóm", BLUE, (0.81, 0.93)), ("tả rõ và 10 ví dụ", GREEN, (0.84, 0.98))]
    for k, (name, color, scores) in enumerate(prompts):
        at = np.arange(2) + (k - 1) * 0.27
        left.bar(at, scores, 0.25, color=color, label=name)
        for a, s in zip(at, scores):
            left.text(a, s + 0.012, f"{s:.0%}", color=TEXT, ha="center", fontsize=12)
    left.set(ylim=(0, 1.1), xlim=(-0.5, 1.5), title="LLM đoán đúng, trên 100 bình luận")
    left.set_xticks([0, 1], ["nói về khía cạnh nào", "khen hay chê"], fontsize=12, va="baseline")
    left.tick_params(axis="x", pad=17)
    left.set_yticks(np.linspace(0, 1, 6))
    left.yaxis.set_major_formatter(PERCENT)
    legend_below(left, 2, -0.12)

    turns = np.arange(1, 41)
    for cached, color, name in ((False, ORANGE, "không có bộ nhớ đệm"), (True, GREEN, "có bộ nhớ đệm")):
        cost, history, seen, total = 0.0, 2000, 0, []
        for _ in turns:
            sent = history + 100
            cost += ((sent - seen) * 2.0 + seen * 0.2 + 300 * 10.0) / 1e6
            seen = sent if cached else 0
            history = sent + 300
            total.append(cost)
        right.plot(turns, total, color=color, lw=2.6, label=name)
        right.text(40.6, total[-1], f"{total[-1]:.2f}".replace(".", ","), color=color, fontsize=12, va="center")
    right.set(xlim=(0, 45), ylim=(0, 1), xlabel="số lượt trò chuyện", title="Tiền của cả cuộc trò chuyện (đô la)")
    right.set_xticks([0, 10, 20, 30, 40])
    right.yaxis.set_major_formatter(COMMA)
    legend_below(right, 1)
    fig.tight_layout(w_pad=2.5)
    save(fig, "prompt-va-llm-api")


def modern_llm():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13.2, 4.6), width_ratios=(1, 1.25, 1))
    tokens = np.linspace(0, 32_000, 50)
    for heads, color, name in ((32, ORANGE, "đủ 32 đầu"), (8, GREEN, "GQA, 8 đầu"), (1, BLUE, "MQA, 1 đầu")):
        size = 2 * 36 * heads * 128 * tokens * 2 / 1e9
        left.plot(tokens / 1000, size, color=color, lw=2.6, label=name)
        left.text(32.6, size[-1], f"{size[-1]:.1f}".replace(".", ","), color=color, fontsize=12, va="center")
    left.axhline(2.5, color=MUTED, ls="--", lw=1.4, label="trọng số, bản 4 bit")
    left.set(xlim=(0, 37), ylim=(0, 20), xlabel="độ dài văn bản (nghìn token)", title="KV cache của Qwen3 4B (GB)")
    left.set_xticks([0, 8, 16, 24, 32])
    legend_below(left, 2)

    words = ["quán", "phở", "tính", "17", "×"]
    chosen = [(0, 3), (0, 5), (1, 3), (1, 6), (1, 6)]
    hues = [BLUE, BLUE, PINK, ORANGE, ORANGE]
    for i, (word, pair, hue) in enumerate(zip(words, chosen, hues)):
        x = 0.7 + i * 1.65
        middle.text(x, 0.2, word, color=TEXT, ha="center", va="center", fontsize=13, bbox=dict(boxstyle="round,pad=0.35", fc=SURFACE, ec=LINE))
        for rank, e in enumerate(pair):
            middle.plot([x, 0.5 + e], [0.62, 2.6], color=hue, lw=2.4 if rank == 0 else 1.2, alpha=0.95 if rank == 0 else 0.7)
    used = {e for pair in chosen for e in pair}
    for e in range(8):
        on = e in used
        middle.add_patch(plt.Rectangle((0.1 + e, 2.6), 0.8, 0.9, fc=SURFACE, ec=GREEN if on else LINE, lw=1.8 if on else 1))
        middle.text(0.5 + e, 3.05, str(e + 1), color=TEXT if on else MUTED, ha="center", va="center", fontsize=13)
    middle.text(4, 3.85, "8 chuyên gia, mỗi token gặp 2 người", color=TEXT, ha="center", fontsize=12.5)
    middle.text(4, -0.55, "các token của một câu", color=MUTED, ha="center", fontsize=12)
    middle.set(xlim=(-0.1, 8.1), ylim=(-1.0, 4.3), title="MoE: bộ chia việc")
    middle.axis("off")

    accept = np.linspace(0, 0.999, 200)
    for k, color in ((2, BLUE), (4, GREEN), (8, ORANGE)):
        right.plot(accept, (1 - accept ** (k + 1)) / (1 - accept), color=color, lw=2.6, label=f"nháp {k} token")
    right.axhline(1, color=MUTED, ls="--", lw=1.4, label="không viết nháp")
    right.set(xlim=(0, 1), ylim=(0, 9.3), xlabel="tỉ lệ token nháp được nhận", title="Token mỗi lượt của mô hình lớn")
    right.xaxis.set_major_formatter(PERCENT)
    legend_below(right, 2)
    fig.tight_layout(w_pad=2.2)
    save(fig, "llm-hien-dai")


if __name__ == "__main__":
    bert()
    prompting()
    modern_llm()
