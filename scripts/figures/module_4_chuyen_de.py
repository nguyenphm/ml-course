"""Vẽ hình cho các bài chuyên đề của Module 4 vào public/images/.

- bert-va-hugging-face.svg (bài bert-va-hugging-face): PhoBERT điền chỗ trống khi phần sau câu khác nhau, và ba cách phân loại 360 bình luận.
- prompt-va-llm-api.svg (bài prompt-va-llm-api): độ chính xác của ba prompt trên 100 bình luận, và tiền của một cuộc trò chuyện khi có và không có bộ nhớ đệm.
- llm-hien-dai.svg (bài llm-hien-dai): KV cache theo số đầu key và value, bộ chia việc của MoE, số token mỗi lượt khi viết nháp.
- can-chinh-va-suy-luan.svg (bài can-chinh-va-suy-luan): GRPO từ hai điểm xuất phát, điểm máy chấm và chất lượng thật khi chọn trong nhiều câu, trả lời ngay so với viết ra các bước.
- rag-nang-cao.svg (bài rag-nang-cao): số lần so sánh và độ đầy đủ của HNSW, tỉ lệ tìm đủ mục theo loại câu hỏi.
- agent-va-cong-cu.svg (bài agent-va-cong-cu): xác suất xong việc theo số bước khi có và không được làm lại, số token gửi đi sau mỗi vòng.
- danh-gia-llm.svg (bài danh-gia-llm): sai vì đâu ở hai phiên bản, ba bên chấm cùng 120 câu, và cận trên của tỉ lệ lỗi. Hai hình đầu đọc từ public/data/.
- du-an-tro-ly-tai-lieu.svg (bài du-an-tro-ly-tai-lieu): đường đi của một câu hỏi, và bốn thước đo của hai phiên bản kèm khoảng tin cậy 95%.
- vit-va-clip.svg (bài vit-clip-da-phuong-thuc): ảnh cắt thành token, và bảng điểm của CLIP khi câu viết bằng tiếng Anh rồi tiếng Việt. Ảnh mẫu lấy từ scikit-image, đều thuộc phạm vi công cộng hoặc CC0.
- am-thanh.svg (bài am-thanh-va-giong-noi): một câu nói tiếng Anh qua ba dạng: sóng âm, phổ log-mel, và chữ mà wav2vec 2.0 nghe ra ở từng khung 20 ms. Câu ghi âm thuộc bộ VOiCES (Lab41 và SRI International), giấy phép CC BY 4.0.

Các con số đo từ mô hình thật được chép từ output của chính bài học, vì chạy lại cần tải mô hình hàng trăm MB.
Chạy từ thư mục gốc: python scripts/figures/module_4_chuyen_de.py
"""

import csv
import re
from itertools import groupby
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import LinearSegmentedColormap
from matplotlib.ticker import FuncFormatter
from module_0_cong_cu import box
from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, PINK, SURFACE, TEXT, arrow, save

HERE = Path(__file__).parent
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

    ways = [("đếm từ (TF-IDF)", MUTED, (0.617, 0.747)), ("PhoBERT đóng băng", BLUE, (0.839, 0.819)), ("PhoBERT tinh chỉnh", GREEN, (0.897, 0.847))]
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


# Đúng bao nhiêu phần trăm sau 0, 100, ..., 500 bước GRPO, khi chép lời giải mẫu 200 lượt và 80 lượt
GRPO_CAO = [0.245, 0.486, 0.652, 0.730, 0.820, 0.900]
GRPO_THAP = [0.024, 0.045, 0.123, 0.276, 0.421, 0.613]


def alignment():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13.2, 4.5), width_ratios=(1, 1, 1))
    steps = np.arange(6) * 100
    for scores, color, name in ((GRPO_CAO, GREEN, "chép nhiều lời giải mẫu trước"), (GRPO_THAP, ORANGE, "chép rất ít lời giải mẫu")):
        left.plot(steps, scores, color=color, lw=2.6, marker="o", ms=5, label=name)
        left.text(515, scores[-1], f"{scores[-1]:.0%}", color=color, fontsize=12, va="center")
    left.set(xlim=(0, 590), ylim=(0, 1.02), xlabel="số bước GRPO", title="Tỉ lệ làm đúng phép cộng")
    left.set_xticks(steps)
    left.yaxis.set_major_formatter(PERCENT)
    legend_below(left)

    rng = np.random.default_rng(0)
    counts, machine, truth = 2 ** np.arange(9), [], []
    for n in counts:
        hacked = rng.random((4000, n)) < 0.01
        quality = rng.normal(size=(4000, n)) - 3 * hacked
        score = quality + 6 * hacked + rng.normal(0, 0.5, (4000, n))
        pick = score.argmax(axis=1)
        machine.append(score[np.arange(4000), pick].mean())
        truth.append(quality[np.arange(4000), pick].mean())
    middle.axhline(0, color=MUTED, ls="--", lw=1.4, label="chọn bừa một câu")
    middle.plot(counts, machine, color=ORANGE, lw=2.6, label="điểm máy chấm")
    middle.plot(counts, truth, color=BLUE, lw=2.6, label="chất lượng thật")
    middle.set_xscale("log", base=2)
    middle.set_xticks([1, 4, 16, 64, 256], ["1", "4", "16", "64", "256"])
    middle.set(xlim=(1, 256), xlabel="chọn câu điểm cao nhất trong mấy câu", title="Điểm lên, chất lượng xuống")
    middle.yaxis.set_major_formatter(COMMA)
    legend_below(middle, 2)

    for k, (name, color, scores) in enumerate((("trả lời ngay", MUTED, (0.0, 0.35)), ("viết ra các bước", GREEN, (0.541, 0.975)))):
        at = np.arange(2) + (k - 0.5) * 0.36
        right.bar(at, scores, 0.34, color=color, label=name)
        for a, value in zip(at, scores):
            right.text(a, value + 0.015, f"{100 * value:g}%".replace(".", ","), color=TEXT, ha="center", fontsize=12)
    right.set(ylim=(0, 1.1), xlim=(-0.5, 1.5), title="Giải đúng, trên 40 bài toán đố")
    right.set_xticks([0, 1], ["mô hình 0,6 tỉ", "mô hình 4 tỉ"], fontsize=12, va="baseline")
    right.tick_params(axis="x", pad=17)
    right.set_yticks(np.linspace(0, 1, 6))
    right.yaxis.set_major_formatter(PERCENT)
    legend_below(right, 2, -0.12)
    fig.tight_layout(w_pad=2.2)
    save(fig, "can-chinh-va-suy-luan")


# Output của bài rag-nang-cao: (số lần so sánh, độ đầy đủ) khi ef = 10, 40, 80
HNSW = {"kho 1.000 vector": [(98, 0.901), (214, 0.981), (360, 0.999)], "kho 4.000 vector": [(132, 0.835), (210, 0.962), (304, 0.989)]}
# Phần câu hỏi có đủ mục đúng trong 3 mục đầu: thẳng, nói khác, mã số, nhiều mục
TIM = [("BM25", MUTED, (1, 0.94, 1, 0.6)), ("theo nghĩa, chỉ nội dung", ORANGE, (1, 0.75, 0.9, 0.6)), ("theo nghĩa, có tiêu đề", BLUE, (1, 0.94, 1, 0.6)), ("trộn rồi chấm lại", GREEN, (1, 0.94, 1, 0.8))]


def retrieval():
    fig, (left, right) = plt.subplots(1, 2, figsize=(11.4, 4.7), width_ratios=(1, 1.5))
    for (name, points), color in zip(HNSW.items(), (BLUE, ORANGE)):
        left.plot(*zip(*points), color=color, lw=2.6, marker="o", ms=6, label=name)
        for (x, y), ef in zip(points, (10, 40, 80)):
            above = color == BLUE
            left.text(x - 6 if above else x + 9, y + 0.006 if above else y - 0.004, f"ef={ef}", color=color, fontsize=11, ha="right" if above else "left", va="bottom" if above else "top")
    left.set(xlim=(40, 400), ylim=(0.8, 1.02), xlabel="số lần so sánh cho mỗi câu hỏi", title="HNSW: tìm đủ mấy phần")
    left.yaxis.set_major_formatter(PERCENT)
    legend_below(left)
    for k, (name, color, scores) in enumerate(TIM):
        at = np.arange(4) + (k - 1.5) * 0.21
        right.bar(at, scores, 0.19, color=color, label=name)
        for a, value in zip(at, scores):
            right.text(a, value + 0.012, f"{100 * value:.0f}", color=TEXT, ha="center", fontsize=11)
    right.set(ylim=(0, 1.1), xlim=(-0.5, 3.5), title="Đủ mục đúng trong 3 mục đầu, 52 câu hỏi (%)")
    right.set_xticks(range(4), ["thẳng", "nói khác", "mã số", "nhiều mục"], fontsize=12, va="baseline")
    right.tick_params(axis="x", pad=17)
    right.set_yticks(np.linspace(0, 1, 6))
    right.yaxis.set_major_formatter(PERCENT)
    legend_below(right, 2, -0.12)
    fig.tight_layout(w_pad=2.4)
    save(fig, "rag-nang-cao")


def patches_and_clip():
    d = np.load(HERE / "du_lieu" / "clip.npz")
    fig = plt.figure(figsize=(9.6, 6.6))
    rows = fig.add_gridspec(2, 1, height_ratios=(1, 2.2), hspace=0.2, left=0.02, right=0.98, top=0.97, bottom=0.17)
    top = fig.add_subplot(rows[0])
    top.imshow(d["meo"], extent=(0, 7, 0, 7), interpolation="none")
    for k in range(8):
        top.plot([k, k], [0, 7], color=SURFACE, lw=1.6)
        top.plot([0, 7], [k, k], color=SURFACE, lw=1.6)
    arrow(top, (7.5, 3.5), (9.1, 3.5), TEXT)
    size, gap = 1.5, 0.28
    names = ["gom", 1, 2, 3, 4, 5, 6, 7, 49]
    for k, name in enumerate(names):
        x = 9.6 + k * (size + gap) + (0.9 if name == 49 else 0)
        if name == "gom":
            top.add_patch(plt.Rectangle((x, 2.75), size, size, facecolor=ORANGE, edgecolor="none"))
        else:
            r, c = divmod(name - 1, 7)
            top.imshow(d["meo"][24 * r:24 * r + 24, 24 * c:24 * c + 24], extent=(x, x + size, 2.75, 2.75 + size), interpolation="none")
        top.text(x + size / 2, 2.35, name, color=ORANGE if name == "gom" else TEXT, ha="center", va="top", fontsize=12)
    top.text(9.6 + 8 * (size + gap) + 0.34, 3.5, "...", color=TEXT, ha="center", va="center", fontsize=14)
    top.text(9.6, 5.3, "ViT cắt ảnh thành 49 mảnh, mỗi mảnh là một token", color=TEXT, fontsize=13)
    top.text(9.6, 0.75, "thêm một token trống để gom thông tin cả bức ảnh", color=ORANGE, fontsize=12)
    top.set(xlim=(-1.2, 27.4), ylim=(-0.1, 7.1))
    top.axis("off")

    english = ["cat", "coffee", "rocket", "moon", "horse", "coins", "astronaut", "man, camera"]
    vietnamese = ["mèo", "cà phê", "tên lửa", "mặt trăng", "ngựa", "đồng xu", "phi hành gia", "máy ảnh"]
    shade = LinearSegmentedColormap.from_list("diem", [SURFACE, BLUE, "#dff1ff"])
    pair = rows[1].subgridspec(1, 2, wspace=0.12)
    for k, (key, words, title) in enumerate((("anh", english, "Câu tiếng Anh: đúng cả 8"), ("viet", vietnamese, "Câu tiếng Việt: đúng 3 trên 8"))):
        ax = fig.add_subplot(pair[k])
        S = d[key]
        ax.imshow(S, cmap=shade, vmin=0, vmax=0.37)
        for i in range(8):
            ax.imshow(d["nho"][i], extent=(-1.62, -0.66, i + 0.46, i - 0.46), interpolation="none")
            j = S[i].argmax()
            ax.add_patch(plt.Rectangle((j - 0.45, i - 0.45), 0.9, 0.9, fill=False, edgecolor=GREEN if i == j else PINK, lw=2.4))
        ax.set(xlim=(-1.7, 7.5), ylim=(7.5, -0.5), title=title)
        ax.set_xticks(range(8), words, rotation=40, ha="right", rotation_mode="anchor", fontsize=12)
        ax.set_yticks([])
        ax.tick_params(length=0)
        for side in ax.spines.values():
            side.set_visible(False)
    save(fig, "vit-va-clip")


def agent():
    fig, (left, right) = plt.subplots(1, 2, figsize=(12.6, 5.0))
    steps = np.arange(1, 21)
    for retries, color, label in ((1, GREEN, "được làm lại một lần"), (0, ORANGE, "không được làm lại")):
        left.plot(steps, (1 - 0.05 ** (retries + 1)) ** steps, color=color, lw=2.8, marker="o", ms=5, label=label)
    left.set(title="Xác suất xong việc, mỗi bước đúng 95%", xlabel="số bước", xlim=(0.5, 20.5), ylim=(0, 1.04), xticks=[1, 5, 10, 15, 20])
    left.yaxis.set_major_formatter(PERCENT)
    legend_below(left)

    prompt, result = 1.5, 0.8
    repeated = steps * prompt
    right.fill_between(steps, 0, repeated, color=BLUE, alpha=0.85, lw=0, label="lời dặn và danh sách công cụ")
    right.fill_between(steps, repeated, repeated + result * steps * (steps - 1) / 2, color=ORANGE, alpha=0.85, lw=0, label="kết quả công cụ của các vòng trước")
    right.set(title="Tổng số nghìn token đã gửi", xlabel="số vòng", xlim=(1, 20), ylim=(0, 200), xticks=[1, 5, 10, 15, 20], yticks=[0, 50, 100, 150])
    legend_below(right)
    fig.tight_layout(w_pad=3)
    save(fig, "agent-va-cong-cu")


def evaluation():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13.4, 4.9), width_ratios=[1.05, 1, 1])
    with open("public/data/nhan-vong-quay.csv", encoding="utf-8") as f:
        human = list(csv.DictReader(f))
    with open("public/data/cham-vong-quay.csv", encoding="utf-8") as f:
        judge = list(csv.DictReader(f))
    versions = (("cu", "bản cũ", ORANGE), ("moi", "bản mới", GREEN))

    # Sai vì đâu
    causes = ["tìm thiếu", "thiếu ý", "hiểu sai", "bịa", "từ chối nhầm"]
    for k, (version, name, color) in enumerate(versions):
        count = [sum(r["ban"] == version and r["loi"] == cause for r in human) for cause in causes]
        at = np.arange(len(causes)) + (k - 0.5) * 0.36
        left.barh(at, count, 0.34, color=color, label=name)
        for a, c in zip(at, count, strict=True):
            left.text(c + 0.25, a, str(c), color=TEXT, va="center", fontsize=12)
    left.set(title="Sai vì đâu, trên 60 câu hỏi", xlim=(0, 15.5), xticks=[0, 5, 10, 15], xlabel="số câu")
    left.set_yticks(range(len(causes)), causes, fontsize=12.5)
    left.invert_yaxis()
    legend_below(left, 2)

    # Ba bên chấm cùng một bộ câu trả lời
    graders = (("người", human, "dung"), ("LLM chấm\ncảm tính", judge, "cam_tinh"), ("LLM có\nđáp án, luật", judge, "co_luat"))
    for k, (version, name, color) in enumerate(versions):
        share = [np.mean([int(r[column]) for r in rows if r["ban"] == version]) for _, rows, column in graders]
        at = np.arange(3) + (k - 0.5) * 0.36
        middle.bar(at, share, 0.34, color=color, label=name)
        for a, s in zip(at, share, strict=True):
            middle.text(a, s + 0.015, f"{s:.0%}", color=TEXT, ha="center", fontsize=12)
    middle.set(title="Tỉ lệ đúng, theo ba người chấm", ylim=(0, 1.0), yticks=[0, 0.25, 0.5, 0.75, 1])
    middle.set_xticks(range(3), [g[0] for g in graders], fontsize=12, va="top")
    middle.yaxis.set_major_formatter(PERCENT)
    legend_below(middle, 2)

    # Quy tắc số 3
    n = np.arange(10, 301)
    right.plot(n, 1 - 0.05 ** (1 / n), color=GREEN, lw=4.5, alpha=0.6, label="tính chính xác")
    right.plot(n, 3 / n, color=TEXT, lw=1.8, ls="--", label="3 chia n")
    for tried, dx, dy in ((30, 12, 0.012), (100, 8, 0.016), (300, 2, 0.022)):
        right.plot(tried, 3 / tried, "o", color=ORANGE, ms=8)
        right.text(tried + dx, 3 / tried + dy, f"{tried} câu: {3 / tried:.0%}", color=TEXT, fontsize=12.5, ha="right" if dx < 0 else "left")
    right.set(title="Không thấy lỗi, lỗi thật vẫn có thể tới", xlabel="số câu đã thử", xlim=(0, 306), ylim=(0, 0.3), xticks=[0, 100, 200, 300])
    right.yaxis.set_major_formatter(PERCENT)
    legend_below(right, 2)

    fig.tight_layout(w_pad=2.0)
    save(fig, "danh-gia-llm")


def wilson(k, n, z=1.96):
    """Khoảng tin cậy 95% của một tỉ lệ, không bao giờ vượt khỏi [0, 1]."""
    share, denominator = k / n, 1 + z * z / n
    middle = (share + z * z / 2 / n) / denominator
    half = z * np.sqrt(share * (1 - share) / n + z * z / 4 / n / n) / denominator
    return middle - half, middle + half


def assistant_project():
    fig, (left, right) = plt.subplots(1, 2, figsize=(13, 5.3), width_ratios=[1.12, 1])

    # Đường đi của một câu hỏi
    steps = (("khách hỏi", LINE), ("tìm 4 mục trong 61 mục", BLUE), ("mô hình viết, kèm mã mục", BLUE), ("code soi mã và soi số", ORANGE))
    for i, (name, color) in enumerate(steps):
        y = 4.6 - i * 1.15
        box(left, 1.1, y, 3.6, 0.72, name, color, fontsize=13.5)
        if i:
            arrow(left, (2.9, y + 1.12), (2.9, y + 0.76), MUTED, 2)
    arrow(left, (2.0, 1.12), (1.2, 0.52), MUTED, 2)
    arrow(left, (3.8, 1.12), (4.6, 0.52), MUTED, 2)
    box(left, 0, -0.26, 2.4, 0.72, "gửi cho khách", GREEN, fontsize=13.5)
    box(left, 3.4, -0.26, 2.9, 0.72, "nhân viên xem lại", PINK, fontsize=13.5)
    left.text(1.25, 0.86, "không có gì lạ", color=MUTED, fontsize=12.5, ha="right")
    left.text(4.75, 0.86, "mã lạ hoặc số lạ", color=MUTED, fontsize=12.5)
    left.set(xlim=(-0.6, 6.7), ylim=(-0.45, 5.45), title="Một câu hỏi đi qua đâu")
    left.axis("off")

    # Bốn thước đo, hai phiên bản
    metrics = (("tìm đủ mục", 48, 48, 52, 0.85), ("trích đúng mục", 42, 45, 52, 0.85), ("có đủ con số", 40, 42, 52, 0.75), ("biết nói\nkhông biết", 8, 8, 8, 0.85))
    for row, (name, first, second, n, floor) in enumerate(metrics):
        for k, color, dy, label in ((first, ORANGE, -0.16, "bản đầu"), (second, GREEN, 0.16, "bản hai")):
            low, high = wilson(k, n)
            right.plot([low, high], [row + dy] * 2, color=color, lw=3, alpha=0.75, solid_capstyle="round")
            right.plot(k / n, row + dy, "o", color=color, ms=9, label=label if row == 0 else None)
        right.plot([floor] * 2, [row - 0.38, row + 0.38], color=TEXT, lw=1.8, ls=(0, (2, 1.6)), label="ngưỡng phải đạt" if row == 0 else None)
    right.set(title="Điểm số và khoảng tin cậy 95%", xlim=(0.55, 1.02), ylim=(3.55, -0.55))
    right.set_yticks(range(4), [m[0] for m in metrics], fontsize=13)
    right.xaxis.set_major_formatter(PERCENT)
    legend_below(right, 3, -0.12)

    fig.tight_layout(w_pad=1.5)
    save(fig, "du-an-tro-ly-tai-lieu")


def speech():
    d = np.load(HERE / "du_lieu" / "am_thanh.npz")
    seconds = float(d["giay"])
    fig, (wave, spectrum, letters) = plt.subplots(3, 1, figsize=(9.6, 6.2), sharex=True, height_ratios=(1, 2, 0.75))
    low, high = d["bien"] / 32768
    wave.fill_between(np.linspace(0, seconds, len(low)), low, high, color=BLUE, lw=0)
    wave.set(ylim=(-0.62, 0.62), title="1. Sóng âm: 16.000 con số mỗi giây")
    wave.set_yticks([])

    shade = LinearSegmentedColormap.from_list("pho", [SURFACE, BLUE, "#dff1ff"])
    spectrum.imshow(d["pho"], cmap=shade, origin="lower", aspect="auto", extent=(0, seconds, 0, 1), interpolation="none")
    mel = lambda hz: 2595 * np.log10(1 + hz / 700)
    marks = [200, 500, 1000, 2000, 4000]
    place = [(mel(hz) - mel(60)) / (mel(7600) - mel(60)) for hz in marks]
    spectrum.set_yticks(place, [f"{hz:,} Hz".replace(",", ".") for hz in marks])
    spectrum.set_title("2. Phổ log-mel: lúc nào, cao độ nào, to cỡ nào")

    text = str(d["chuoi"])
    step = seconds / len(text)
    for i, mark in enumerate(text):
        if mark == "-":
            letters.plot((i + 0.5) * step, 0.72, ".", color=MUTED, ms=3)
        elif mark != "|":
            letters.plot([(i + 0.5) * step] * 2, [0.58, 0.86], color=ORANGE, lw=2)
    for word in re.finditer(r"[A-Z](?:[A-Z-]*[A-Z])?", text):
        letters_only = "".join(mark for mark, _ in groupby(word[0]) if mark != "-")
        letters.text((word.start() + word.end()) / 2 * step, 0.3, letters_only, color=ORANGE, fontsize=12, ha="center", va="center")
    letters.set(ylim=(0, 1), xlim=(0, seconds), title="3. Mỗi 20 ms máy chọn một ký hiệu: vạch là một chữ cái, chấm là ô trống")
    letters.set_yticks([])
    letters.set_xticks(np.arange(0, 3.5, 0.5))
    letters.xaxis.set_major_formatter(COMMA)
    letters.set_xlabel("giây")
    for ax in (wave, letters):
        ax.grid(False)
    spectrum.grid(False)
    fig.tight_layout(h_pad=0.8)
    save(fig, "am-thanh")


if __name__ == "__main__":
    speech()
    bert()
    prompting()
    modern_llm()
    alignment()
    retrieval()
    agent()
    evaluation()
    assistant_project()
    patches_and_clip()
