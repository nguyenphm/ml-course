"""Vẽ hình cho các bài chuyên đề của Module 3 vào public/images/.

- phat-hien-vat-the.svg (bài phat-hien-vat-the-va-phan-vung): khung mà YOLO thu nhỏ đưa ra, đường precision-recall của một loại, mặt nạ của U-Net có và không có đường tắt.
- hoc-bieu-dien.svg: tỉ lệ nhận ra chữ lạ theo số bước học, lực đẩy ở bốn mức nhiệt độ, độ chính xác theo số nhãn. Số chép từ output của code trong bài.
- autoencoder-vae-gan.svg: bản đồ ẩn khi có và không có phần KL, ảnh vẽ ra trên cả bản đồ, ảnh của một GAN khỏe và một GAN bị mode collapse.
- hoc-tang-cuong.svg: số lượt bấm đánh mất của năm chiến lược chọn ảnh bìa, đường đi mà Q-learning và SARSA học được bên hồ.
- policy-gradient.svg: xác suất chọn đúng khi có và không có mốc, hàm mục tiêu bị cắt của PPO, điểm CartPole khi có và không có clip.
- mang-do-thi.svg: hàng xóm một bước và hai bước của một nút, độ đúng theo số vòng truyền tin, hai đồ thị mà GCN không phân biệt được.
- diffusion.svg: một chữ số hiện dần ra khỏi nhiễu, đường đi cong và đường đi thẳng, ảnh vẽ ra khi tăng độ nghe lời.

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


def representation():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13.4, 4.9))

    steps, scores = [0, 25, 50, 100, 200, 400], [0.302, 0.600, 0.711, 0.759, 0.776, 0.779]
    left.axhline(0.287, color=MUTED, lw=2.2, ls="--", label="so từng điểm ảnh")
    left.plot(steps, scores, color=GREEN, lw=2.8, marker="o", ms=7, label="mạng học kéo và đẩy")
    left.text(392, 0.70, "78%", color=TEXT, fontsize=12.5, ha="center")
    left.set(title="Nhận ra chữ chưa từng gặp", xlabel="số bước học", ylim=(0, 1), xticks=[0, 100, 200, 300, 400])
    legend_below(left)

    similarity = np.array([0.6, 0.4, 0.1, -0.3])
    spots = np.arange(4)
    for k, (tau, color) in enumerate(((1.0, MUTED), (0.5, BLUE), (0.1, ORANGE), (0.05, PINK))):
        push = np.exp(similarity / tau)
        middle.bar(spots + (k - 1.5) * 0.2, push / push.sum(), width=0.19, color=color, label=f"nhiệt độ {tau:g}".replace(".", ","))
    middle.set(title="Lực đẩy lên từng người lạ", xlabel="người lạ, từ giống nhất tới khác nhất", ylim=(0, 1))
    middle.set_xticks(spots, ["0,6", "0,4", "0,1", "−0,3"])
    legend_below(middle, columns=2)

    labels = [10, 30, 100, 1000]
    for values, color, name in (((0.476, 0.632, 0.767, 0.872), MUTED, "một lớp trên điểm ảnh"), ((0.453, 0.724, 0.865, 0.905), BLUE, "học từ đầu"), ((0.439, 0.698, 0.889, 0.963), GREEN, "SimCLR + một lớp")):
        right.plot(labels, values, color=color, lw=2.6, marker="o", ms=6.5, label=name)
    right.set_xscale("log")
    right.set_xticks(labels, ["10", "30", "100", "1.000"])
    right.minorticks_off()
    right.set(title="Đọc đúng chữ số viết tay", xlabel="số ảnh có nhãn", ylim=(0, 1))
    legend_below(right)
    for ax in (left, middle, right):
        ax.yaxis.set_major_formatter(PERCENT)

    fig.tight_layout(w_pad=2.0)
    save(fig, "hoc-bieu-dien")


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


def diffusion():
    d = np.load(DU_LIEU / "khuech_tan.npz")
    fig = plt.figure(figsize=(9.6, 6.7))
    grid = fig.add_gridspec(2, 1, height_ratios=(1, 1.22), hspace=0.24)

    ax = fig.add_subplot(grid[0].subgridspec(1, 2, width_ratios=(0.14, 1), wspace=0)[1])
    steps = d["xs"].shape[0]
    ax.imshow(tile(np.concatenate([d["xs"], d["gs"]]), steps), cmap="gray", vmin=0, vmax=255, interpolation="none")
    for k, y in enumerate((14, 44)):
        ax.text(-2.5, y, ("ảnh đang có", "mạng đoán\nảnh cuối")[k], color=TEXT, fontsize=13, ha="right", va="center", linespacing=1.4)
    for k, moment in enumerate(d["t"]):
        ax.text(k * 30 + 14, -2, f"t = {moment:g}".replace(".", ","), color=MUTED, fontsize=12, ha="center", va="bottom")
    ax.set_title("Từ nhiễu tới số 2", pad=24)
    ax.axis("off")

    bottom = grid[1].subgridspec(1, 3, width_ratios=(1, 1, 1.75), wspace=0.08)
    for k, (key, title) in enumerate((("ddim", "Đoán nhiễu: đường cong"), ("flow", "Đoán hướng: gần thẳng"))):
        ax = fig.add_subplot(bottom[k])
        ax.scatter(*d["that"].T, s=5, color=MUTED, alpha=0.45, lw=0)
        for path in d[key].transpose(1, 0, 2).astype(float):
            ax.plot(*path.T, color=(ORANGE, BLUE)[k], lw=1.5, alpha=0.9)
            ax.scatter(*path[0], s=16, color=SURFACE, ec=(ORANGE, BLUE)[k], lw=1.3, zorder=3)
            ax.scatter(*path[-1], s=18, color=TEXT, lw=0, zorder=3)
        ax.set(xlim=(-2.5, 2.5), ylim=(-2.5, 2.5), aspect="equal", title=title)
        ax.axis("off")

    ax = fig.add_subplot(bottom[2])
    ax.imshow(tile(d["w"].reshape(-1, 28, 28), d["w"].shape[1]), cmap="gray", vmin=0, vmax=255, interpolation="none")
    for k, w in enumerate((0, 1, 3, 8)):
        ax.text(-2.5, k * 30 + 14, f"w = {w}", color=TEXT, fontsize=13, ha="right", va="center")
    ax.set_title("Yêu cầu: vẽ 0, 1, 2, 3, 4, 5")
    ax.axis("off")
    fig.subplots_adjust(left=0.02, right=0.99, top=0.9, bottom=0.02)
    save(fig, "diffusion")


def regret_curves(customers=5000, runs=400):
    """Năm chiến lược trong bài, trả về số lượt bấm đánh mất cộng dồn."""
    rng = np.random.default_rng(0)
    rates = np.array([0.04, 0.05, 0.05, 0.06, 0.09])
    index = np.arange(runs)

    def choose(name, n, s, t):
        mean = s / np.maximum(n, 1)
        if name == "A/B test rồi chốt":
            return np.full(runs, t % 5) if t < customers // 2 else mean.argmax(1)
        if name == "thử 100 rồi chốt":
            return np.full(runs, t % 5) if t < 100 else mean.argmax(1)
        if name == "ε-greedy 10%":
            random = rng.random(runs) < 0.1
            return np.where(random, rng.integers(0, 5, runs), (mean + 1e-9 * rng.random(n.shape)).argmax(1))
        if name == "UCB, c = 0,2":
            return np.where(n == 0, np.inf, mean + 0.2 * np.sqrt(np.log(t + 1) / np.maximum(n, 1))).argmax(1)
        return rng.beta(1 + s, 1 + n - s).argmax(1)

    curves = {}
    for name in ("A/B test rồi chốt", "thử 100 rồi chốt", "ε-greedy 10%", "Thompson", "UCB, c = 0,2"):
        n, s, lost = np.zeros((runs, 5)), np.zeros((runs, 5)), np.zeros(customers)
        for t in range(customers):
            a = choose(name, n, s, t)
            n[index, a] += 1
            s[index, a] += rng.random(runs) < rates[a]
            lost[t] = (rates.max() - rates[a]).mean()
        curves[name] = lost.cumsum()
    return curves


def lake_values(sarsa, seed=0, games=800):
    """Cùng bản đồ và cùng cách học như trong bài. Trả về bảng Q."""
    board = ["........", "........", "........", "S~~~~~~D"]
    moves = [(-1, 0), (0, 1), (1, 0), (0, -1)]
    rng, Q = np.random.default_rng(seed), np.zeros((32, 4))

    def pick(s):
        return int(rng.integers(4) if rng.random() < 0.1 else Q[s].argmax())

    for _ in range(games):
        s, a, score, done = 24, pick(24), 0.0, False
        while not done and score > -300:
            y = min(max(s // 8 + moves[a][0], 0), 3)
            x = min(max(s % 8 + moves[a][1], 0), 7)
            cell, s2 = board[y][x], y * 8 + x
            r, done = (-50.0 if cell == "~" else -1.0), cell in "~D"
            a2 = pick(s2)
            after = Q[s2, a2] if sarsa else Q[s2].max()
            Q[s, a] += 0.1 * ((r if done else r + after) - Q[s, a])
            s, a, score = s2, a2, score + r
    return Q


def bandit_and_lake():
    fig = plt.figure(figsize=(9.6, 4.2))
    grid = fig.add_gridspec(2, 2, width_ratios=(1, 1.12), wspace=0.2, hspace=0.34)

    ax = fig.add_subplot(grid[:, 0])
    offsets = {"A/B test rồi chốt": 5, "thử 100 rồi chốt": -4}
    for (name, curve), color in zip(regret_curves().items(), (MUTED, PINK, ORANGE, BLUE, GREEN)):
        ax.plot(np.arange(1, 5001), curve, color=color, lw=2.4)
        ax.text(5080, curve[-1] + offsets.get(name, 0), name, color=color, fontsize=12, va="center")
    ax.set(xlim=(0, 5000), ylim=(0, 90), xlabel="số khách đã ghé", title="Số lượt bấm đánh mất")
    ax.set_xticks([0, 2500, 5000], ["0", "2.500", "5.000"])

    moves = [(-1, 0), (0, 1), (1, 0), (0, -1)]
    for k, (title, sarsa, color) in enumerate((("Q-learning: 9 bước, sát mép hồ", False, ORANGE), ("SARSA: 11 bước, tránh xa mép hồ", True, BLUE))):
        ax = fig.add_subplot(grid[k, 1])
        for y in range(4):
            for x in range(8):
                water = y == 3 and 1 <= x <= 6
                ax.add_patch(Rectangle((x, y), 1, 1, fc="#1c4f82" if water else SURFACE, ec=LINE, lw=1))
        ax.text(4, 3.5, "hồ", color=TEXT, fontsize=12, ha="center", va="center")
        Q, s, path = lake_values(sarsa), 24, [(0.5, 3.5)]
        for _ in range(30):
            a = int(Q[s].argmax())
            y, x = min(max(s // 8 + moves[a][0], 0), 3), min(max(s % 8 + moves[a][1], 0), 7)
            s = y * 8 + x
            path.append((x + 0.5, y + 0.5))
            if s == 31:
                break
        path = np.array(path)
        ax.plot(*path[:-1].T, color=color, lw=3, solid_joinstyle="round")
        arrow(ax, path[-2], path[-1] - (0, 0.12), color, 3)
        ax.scatter(*path[0], s=60, color=color, zorder=3)
        ax.text(0.5, 3.86, "xe", color=TEXT, fontsize=11, ha="center", va="center")
        ax.text(7.5, 3.8, "đích", color=TEXT, fontsize=11, ha="center", va="center")
        ax.set(xlim=(-0.05, 8.05), ylim=(4.05, -0.05), aspect="equal", title=title)
        ax.axis("off")
    fig.subplots_adjust(left=0.05, right=0.99, top=0.91, bottom=0.14)
    save(fig, "hoc-tang-cuong")


# Điểm CartPole sau mỗi 10 vòng, chép từ kết quả chạy thật trong bài policy-gradient
PPO_CLIP = [[261, 483, 464, 313, 500, 500], [467, 459, 500, 500, 228, 500], [437, 155, 314, 204, 500, 500]]
PPO_KHONG_CLIP = [[473, 134, 500, 500, 500, 404], [155, 127, 313, 500, 115, 172], [454, 105, 425, 170, 245, 261]]


def policy_gradient():
    fig = plt.figure(figsize=(9.6, 6.6))
    grid = fig.add_gridspec(2, 2, wspace=0.24, hspace=0.46)

    score = np.array([100.0, 101.0, 102.0])
    for k, (title, use, color) in enumerate((("Không mốc: học theo hên xui", False, ORANGE), ("Có mốc: lần nào cũng đúng", True, BLUE))):
        ax = fig.add_subplot(grid[0, k])
        rng, runs = np.random.default_rng(3), 9
        theta, base, history = np.zeros((runs, 3)), np.full(runs, score.mean() * use), []
        for _ in range(1000):
            p = np.exp(theta - theta.max(1, keepdims=True))
            p /= p.sum(1, keepdims=True)
            history.append(p[:, 2])
            a = (rng.random((runs, 1)) > p.cumsum(1)).sum(1).clip(0, 2)
            r = score[a] + rng.normal(size=runs)
            theta += 0.01 * (np.eye(3)[a] - p) * (r - base)[:, None]
            base += 0.05 * (r - base) * use
        ax.plot(np.array(history), color=color, lw=1.4, alpha=0.8)
        ax.set(xlim=(0, 1000), ylim=(-0.02, 1.02), xlabel="số ly đã pha", title=title)
        ax.set_xticks([0, 500, 1000], ["0", "500", "1.000"])
        ax.yaxis.set_major_formatter(PERCENT)
        if k == 0:
            ax.set_ylabel("xác suất chọn kiểu tốt nhất", fontsize=12)

    ax = fig.add_subplot(grid[1, 0])
    ratio = np.linspace(0.4, 1.6, 400)
    for sign, color, name in ((1, GREEN, "việc tốt"), (-1, PINK, "việc dở")):
        ax.plot(ratio, sign * ratio, color=color, lw=1.4, ls=(0, (4, 3)), alpha=0.7)
        ax.plot(ratio, np.minimum(sign * ratio, sign * ratio.clip(0.8, 1.2)), color=color, lw=2.8)
        ax.text(0.42, 0.86 if sign == 1 else -1.12, name, color=color, fontsize=13)
    for x in (0.8, 1.2):
        ax.axvline(x, color=LINE, lw=1.2)
    ax.set(xlim=(0.4, 1.6), ylim=(-1.75, 1.75), xlabel="xác suất mới / xác suất cũ", title="PPO: đi quá 20% thì thôi thưởng")
    ax.xaxis.set_major_formatter(COMMA)
    ax.yaxis.set_major_formatter(COMMA)

    ax = fig.add_subplot(grid[1, 1])
    steps = np.arange(1, 7) * 10.24
    for runs, color, name in ((PPO_KHONG_CLIP, ORANGE, "bỏ clip"), (PPO_CLIP, BLUE, "có clip")):
        for run in runs:
            ax.plot(steps, run, color=color, lw=2, marker="o", ms=5)
        ax.text(63.5, np.mean([run[-1] for run in runs]), name, color=color, fontsize=13, va="center")
    ax.set(xlim=(8, 76), ylim=(0, 530), xlabel="nghìn bước", title="CartPole: điểm thi, tối đa 500")
    ax.set_xticks(range(10, 70, 10))
    fig.subplots_adjust(left=0.085, right=0.97, top=0.94, bottom=0.095)
    save(fig, "policy-gradient")


def spring_layout(A, rounds=400, seed=2):
    """Đặt các nút lên mặt phẳng: ai cũng đẩy nhau ra, cạnh kéo lại gần."""
    rng = np.random.default_rng(seed)
    n = len(A)
    P, k = rng.uniform(-1, 1, (n, 2)), 1.6 / np.sqrt(n)
    for step in range(rounds):
        D = P[:, None] - P[None]
        far = np.maximum(np.linalg.norm(D, axis=2), 0.01)
        force = (D / far[..., None] * (k**2 / far - A * far**2 / k)[..., None]).sum(1) - 0.35 * P
        size = np.maximum(np.linalg.norm(force, axis=1, keepdims=True), 1e-9)
        P += force / size * np.minimum(size, 0.12 * (1 - step / rounds))
    return P


def school(seed, n=400, k=4, near=0.04, far=0.006):
    """Trường học giả lập giống hệt trong bài."""
    rng = np.random.default_rng(seed)
    y = np.arange(n) % k
    A = np.triu(rng.random((n, n)) < np.where(y[:, None] == y, near, far), 1)
    A = (A | A.T).astype(float)
    center = rng.normal(size=(k, 16))
    X = 0.4 * center[y] + rng.normal(size=(n, 16))
    known = np.concatenate([rng.choice(np.flatnonzero(y == c), 5, False) for c in range(k)])
    return A, X, y, known, np.setdiff1d(np.arange(n), known)


def graph_network():
    from sklearn.linear_model import LogisticRegression

    fig = plt.figure(figsize=(9.6, 4.5))
    grid = fig.add_gridspec(2, 3, width_ratios=(1.35, 1.1, 0.62), wspace=0.2, hspace=0.3)

    ax = fig.add_subplot(grid[:, 0])
    rng = np.random.default_rng(5)
    y = np.arange(64) % 4
    A = np.triu(rng.random((64, 64)) < np.where(y[:, None] == y, 0.2, 0.008), 1)
    A = (A | A.T).astype(float)
    keep = A.sum(1) > 0
    A, y = A[keep][:, keep], y[keep]
    P = spring_layout(A)
    me = int(np.argmin(np.abs(A.sum(1) - 4) + np.linalg.norm(P, axis=1)))
    one = np.flatnonzero(A[me])
    two = np.setdiff1d(np.flatnonzero(A[one].sum(0)), np.r_[one, me])
    for u, v in zip(*np.nonzero(np.triu(A))):
        near = me in (u, v)
        ax.plot(*P[[u, v]].T, color=TEXT if near else MUTED, lw=2 if near else 0.8, alpha=1 if near else 0.45, zorder=1)
    colors = np.array([BLUE, ORANGE, GREEN, PINK])
    ax.scatter(*P.T, s=62, color=colors[y], lw=0, zorder=2)
    ax.scatter(*P[two].T, s=62, color=colors[y[two]], ec=TEXT, lw=1.1, zorder=3)
    ax.scatter(*P[one].T, s=100, color=colors[y[one]], ec=TEXT, lw=2.2, zorder=3)
    ax.scatter(*P[me], s=260, color=SURFACE, ec=TEXT, lw=2.4, zorder=4)
    ax.text(*(P[me] - (0, 0.004)), "?", color=TEXT, fontsize=14, ha="center", va="center", zorder=5)
    ax.set(aspect="equal", title="Đoán nút ? từ những nút quanh nó")
    ax.axis("off")

    ax = fig.add_subplot(grid[:, 1])
    rounds, right, alike = (0, 1, 2, 3, 5, 7, 10, 14, 20, 30), [], []
    schools = [school(seed) for seed in range(5)]
    for K in rounds:
        score, cosine = [], []
        for A, X, y, known, rest in schools:
            S = A + np.eye(len(A))
            d = S.sum(1) ** -0.5
            S, H = S * d[:, None] * d, X.copy()
            for _ in range(K):
                H = S @ H
            U = H / np.linalg.norm(H, axis=1, keepdims=True).clip(1e-12)
            cosine.append(np.abs(U @ U.T).mean())
            H = H / H[known].std()
            score.append(LogisticRegression(max_iter=2000).fit(H[known], y[known]).score(H[rest], y[rest]))
        right.append(np.mean(score))
        alike.append(np.mean(cosine))
    ax.plot(rounds, right, color=BLUE, lw=2.6, marker="o", ms=5)
    ax.plot(rounds, alike, color=ORANGE, lw=2.6, marker="o", ms=5)
    ax.text(12.6, 0.68, "đoán đúng", color=BLUE, fontsize=13)
    ax.text(12.6, 0.89, "độ giống nhau", color=ORANGE, fontsize=13)
    ax.set(xlim=(-0.8, 30.8), ylim=(0, 1.04), xlabel="số vòng hỏi hàng xóm", title="Hỏi nhiều quá thì hỏng")
    ax.yaxis.set_major_formatter(PERCENT)

    turn = np.pi / 2
    for k, (title, rings) in enumerate((("hai tam giác", ((-0.85, 3), (0.85, 3))), ("lục giác", ((0, 6),)))):
        ax = fig.add_subplot(grid[k, 2])
        for x, sides in rings:
            angle = turn + np.arange(sides + 1) * 2 * np.pi / sides
            size = 0.72 if sides == 3 else 0.95
            points = np.stack([x + size * np.cos(angle), size * np.sin(angle)], 1)
            ax.plot(*points.T, color=MUTED, lw=2, zorder=1)
            ax.scatter(*points.T, s=90, color=GREEN, lw=0, zorder=2)
        ax.set(xlim=(-1.7, 1.7), ylim=(-1.15, 1.15), aspect="equal")
        ax.set_title(title, fontsize=13)
        ax.axis("off")
    fig.text(0.885, 0.045, "GCN thấy như nhau", color=TEXT, fontsize=12, ha="center")
    fig.subplots_adjust(left=0.01, right=0.99, top=0.91, bottom=0.14)
    save(fig, "mang-do-thi")


if __name__ == "__main__":
    detection()
    representation()
    generative()
    diffusion()
    bandit_and_lake()
    policy_gradient()
    graph_network()
