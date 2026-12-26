"""Vẽ hình cho các bài chuyên đề của Module 5 vào public/images/.

- ab-test-va-nhan-qua.svg (bài ab-test-va-nhan-qua): tỉ lệ báo nhầm khi ngó mỗi ngày, hiệu của hai hiệu, và vì sao trừ thẳng hai nhóm thì sai.
- du-lieu-lon.svg (bài du-lieu-lon): xếp theo dòng và theo cột, sáu máy chia việc lệch và đều, đếm lượt đặt xe theo giờ tới và theo giờ xảy ra.
- docker-cloud-kubernetes.svg (bài docker-cloud-kubernetes): lên bản mới có và không có readinessProbe, tự co giãn theo lượng khách.
- thiet-ke-he-thong-tinh-huong.svg (bài thiet-ke-he-thong-tinh-huong): cỡ phễu, đuôi chậm khi hỏi nhiều máy, chờ nhãn gian lận.
- ai-co-trach-nhiem.svg (bài ai-co-trach-nhiem): ai bị từ chối oan, nhiễu che được một người tới đâu, ảnh bị phá có chủ ý.
- nen-mo-hinh.svg (bài nen-mo-hinh): xóa dần trọng số, làm tròn có bù và không bù, học trò chưa từng thấy số 3.
- huan-luyen-phan-tan.svg (bài huan-luyen-phan-tan): họp qua một máy và họp vòng tròn, tốc độ DDP đo thật, bộ nhớ cho mô hình 7 tỉ trọng số.

Dữ liệu của các hình này là mô phỏng, cùng công thức với code trong bài. Riêng hai hình "lên bản mới" vẽ lại số đo thật
trên một cụm Kubernetes nhỏ, lưu trong du_lieu/len_ban_moi.json. Hình tốc độ DDP cũng là số đo thật trên một máy bốn lõi.
Các hình của bài thiet-ke-he-thong-tinh-huong, nen-mo-hinh và ai-co-trach-nhiem chép số từ output của code trong bài.
Chạy từ thư mục gốc: python scripts/figures/module_5_chuyen_de.py
"""

import json
import math
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
from matplotlib.ticker import FuncFormatter
from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, PINK, SURFACE, TEXT, arrow, save

PERCENT = FuncFormatter(lambda value, _: f"{value:.0%}")
DATA = Path(__file__).parent / "du_lieu"


def legend_below(ax, columns=1, drop=-0.2):
    ax.legend(loc="upper center", bbox_to_anchor=(0.5, drop), ncols=columns, frameon=False, labelcolor=TEXT, fontsize=12)


def causal():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13.4, 5.0))

    # Ngó mỗi ngày: hai nhóm giống hệt nhau, tỉ lệ đã từng báo khác nhau tính tới mỗi ngày
    rng = np.random.default_rng(0)
    tests, days, per_day = 10_000, 28, 800
    n = per_day * np.arange(1, days + 1)
    a, b = np.cumsum(rng.binomial(per_day, 0.12, (2, tests, days)), axis=2)
    pooled = (a + b) / (2 * n)
    diff, var = (b - a) / n, 2 * pooled * (1 - pooled) / n
    money = np.sqrt(var / (var + 0.01**2)) * np.exp(diff**2 * 0.01**2 / (2 * var * (var + 0.01**2)))
    for found, color, label in ((np.abs(diff) / np.sqrt(var) > 1.96, ORANGE, "dừng khi p < 0,05"), (money >= 20, GREEN, "đặt cược, dừng khi đủ 20 đồng")):
        left.plot(np.arange(1, days + 1), np.logical_or.accumulate(found, axis=1).mean(axis=0), color=color, lw=2.6, label=label)
    left.axhline(0.05, color=MUTED, lw=1.4, ls="--", label="mức 5% đã hứa")
    left.set(title="Hai nhóm y hệt nhau, đã báo nhầm", xlabel="số ngày đã ngó", ylim=(0, 0.3), xlim=(1, 28), xticks=[1, 7, 14, 21, 28])
    left.yaxis.set_major_formatter(PERCENT)
    legend_below(left)

    # Hiệu của hai hiệu
    rng = np.random.default_rng(3)
    t = np.arange(24)
    common = 4 * t + 25 * np.sin(t / 3)
    others = 250 + common + rng.normal(0, 4, 24)
    branch = 330 + common + rng.normal(0, 7, 24)
    branch[12:] += 30
    middle.plot(t + 1, branch, color=ORANGE, lw=2.6, label="chi nhánh mở xưởng tối")
    middle.plot(t[11:] + 1, 330 + common[11:], color=ORANGE, lw=2, ls=":", label="nếu không mở (không ai thấy được)")
    middle.plot(t + 1, others, color=BLUE, lw=2.6, label="trung bình các nơi khác")
    middle.axvline(12.5, color=MUTED, lw=1.4, ls="--")
    middle.text(12.1, 482, "mở xưởng", color=TEXT, fontsize=12, ha="right", va="center")
    arrow(middle, (21.6, 330 + common[20:22].mean()), (21.6, 330 + common[20:22].mean() + 30), GREEN)
    middle.text(21.6, 330 + common[20:22].mean() - 26, "tác dụng 30", color=GREEN, fontsize=12.5, ha="center", va="center")
    middle.set(title="Doanh thu, triệu đồng mỗi tuần", xlabel="tuần", ylim=(225, 500), xticks=[1, 6, 12, 18, 24])
    legend_below(middle)

    # Mỗi cột cách nhau 25, hai trung bình cách nhau gấp ba
    rng = np.random.default_rng(0)
    n = 200_000
    visits = rng.poisson(3, n)
    sent = rng.random(n) < 1 / (1 + np.exp(-0.75 * (visits - 3)))
    spend = 60 + 35 * visits + 25 * sent
    for group, color, label in ((sent, ORANGE, "được gửi mã"), (~sent, BLUE, "không được gửi")):
        xs = np.arange(8)
        size = np.array([(visits[group] == x).mean() for x in xs])
        right.scatter(xs, 60 + 35 * xs + 25 * (color == ORANGE), s=1500 * size + 12, color=color, edgecolor=SURFACE, lw=1, zorder=3, label=label)
        mean = spend[group].mean()
        right.axhline(mean, color=color, lw=1.6, ls="--", zorder=1)
        x, dy, side, base = (-0.45, 5, "left", "bottom") if color == ORANGE else (7.45, -6, "right", "top")
        right.text(x, mean + dy, f"trung bình {mean:.0f}", color=color, fontsize=12, ha=side, va=base)
    right.set(title="Chi tiêu, chấm to là đông khách", xlabel="số lần ghé năm ngoái", xlim=(-0.6, 7.6), xticks=range(8))
    legend_below(right)
    for handle in right.get_legend().legend_handles:
        handle.set_sizes([110])
    fig.tight_layout(w_pad=2.2)
    save(fig, "ab-test-va-nhan-qua")


def big_data():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13.4, 4.9), width_ratios=(1.15, 1, 1.15))

    # Một file chỉ là một dải byte: ô nào thuộc cột cần đọc thì tô cam
    columns, rows, width = 6, 8, 12
    needed = {2, 5}
    for top, title, order in ((3.4, "xếp theo dòng (CSV)", lambda r, c: r * columns + c), (-2.2, "xếp theo cột (Parquet)", lambda r, c: c * rows + r)):
        left.text(0, top + 0.75, title, color=TEXT, fontsize=13, va="bottom")
        for r in range(rows):
            for c in range(columns):
                place = order(r, c)
                x, y = place % width, top - place // width
                left.add_patch(plt.Rectangle((x + 0.05, y - 0.45), 0.9, 0.86, color=ORANGE if c in needed else LINE, lw=0))
    left.set(xlim=(-0.2, width + 0.2), ylim=(-6.2, 5.2), title="Chỉ cần đọc các ô cam")
    left.axis("off")

    rng = np.random.default_rng(0)
    n, workers = 300_000, 6
    share = 1 / np.arange(1, 201) ** 1.3
    district = rng.choice(200, n, p=share / share.sum())
    customer = rng.integers(0, 40_000, n)
    place = rng.integers(0, workers, n)
    bucket = lambda k: k * 2_654_435_761 % 2**32 // 1009 % workers
    pairs = np.unique(np.column_stack([place, district, customer]), axis=0)
    by_district = np.bincount(bucket(pairs[:, 1]), minlength=workers)
    by_both = np.bincount((bucket(pairs[:, 1]) + bucket(pairs[:, 2])) % workers, minlength=workers)
    at = np.arange(workers)
    middle.bar(at - 0.2, np.sort(by_district)[::-1] / 1000, 0.38, color=ORANGE, label="chia theo quận")
    middle.bar(at + 0.2, by_both / 1000, 0.38, color=GREEN, label="chia theo quận và khách")
    middle.axhline(len(pairs) / workers / 1000, color=MUTED, lw=1.4, ls="--", label="nếu chia thật đều")
    middle.set(title="Nghìn dòng mỗi máy phải gộp", xlabel="sáu máy", xticks=at, xticklabels=at + 1)
    legend_below(middle)

    rng = np.random.default_rng(0)
    n = 20_000
    happened = np.sort(rng.uniform(0, 60, n))
    arrived = happened + rng.exponential(0.1, n)
    cut = (happened > 21) & (happened < 27)
    arrived[cut] = 27 + rng.uniform(0, 1, cut.sum())
    edges = np.arange(0, 65, 5)
    right.axvspan(21, 27, color=LINE, alpha=0.75, lw=0, label="đứt mạng")
    for minutes, color, label in ((arrived, ORANGE, "đếm theo giờ tin tới"), (happened, GREEN, "đếm theo giờ xảy ra")):
        right.stairs(np.histogram(minutes, edges)[0], edges, baseline=None, color=color, lw=2.6, label=label)
    right.set(title="Lượt đặt xe mỗi 5 phút", xlabel="phút", ylim=(0, 3500), xlim=(0, 60), xticks=range(0, 61, 15), yticks=[0, 1000, 2000, 3000], yticklabels=["0", "1.000", "2.000", "3.000"])
    legend_below(right)

    fig.tight_layout(w_pad=2.2)
    save(fig, "du-lieu-lon")


def containers():
    fig, axes = plt.subplots(1, 3, figsize=(13.4, 4.9))
    measured = json.loads((DATA / "len_ban_moi.json").read_text(encoding="utf-8"))
    panels = (("không hỏi 'sẵn sàng chưa'", "Không hỏi 'sẵn sàng chưa?'", 10, 3), ("có thêm 3 giây chào khách", "Có hỏi, và chào khách 3 giây", 31, 10))
    for ax, (key, title, last, step) in zip(axes, panels, strict=False):
        seconds, bottom = np.arange(-2, last), 0
        for kind, color, label in (("bản 1", BLUE, "bản 1 trả lời"), ("bản 2", GREEN, "bản 2 trả lời"), ("lỗi", ORANGE, "khách gặp lỗi")):
            count = np.array([measured[key][kind].get(str(s), 0) if kind in measured[key] else 0 for s in seconds])
            ax.bar(seconds, count, 0.92, bottom=bottom, color=color, label=label)
            bottom = bottom + count
        ax.axvline(-0.5, color=TEXT, lw=1.4, ls="--")
        ax.set(title=title, xlabel="giây kể từ lúc đổi bản", ylim=(0, 122), xticks=range(0, last, step), yticks=[0, 50, 100], xlim=(-2.6, last - 0.4))
        ax.text(-0.5 + (last + 2) * 0.02, 112, "đổi bản", color=TEXT, fontsize=12, va="center")
        legend_below(ax)
    axes[0].set_ylabel("lượt mỗi giây")

    # Tự co giãn, cùng số với khối code trong bài
    right, minutes, per_copy, warm_up = axes[2], 240, 50, 2
    rng = np.random.default_rng(0)
    t = np.arange(minutes)
    traffic = 80 + 60 * np.sin(t / 40) + 380 * np.exp(-(((t - 135) / 12) ** 2))
    traffic = np.maximum(traffic + rng.normal(0, 6, minutes), 5)
    wanted, asked, running = [3], [], []
    for i in range(minutes):
        running.append(min(wanted[-1], wanted[max(0, i - warm_up)]))
        busy = min(traffic[i] / (running[i] * per_copy), 2.0)
        need = running[i]
        if abs(busy / 0.7 - 1) > 0.1:
            need = min(20, math.ceil(running[i] * busy / 0.7))
        asked.append(need)
        wanted.append(max(asked[-5:]) if need < wanted[-1] else need)
    capacity = np.array(running) * per_copy
    right.fill_between(t, 150, traffic, where=traffic > 150, color=ORANGE, alpha=0.25, lw=0)
    right.plot(t, traffic, color=ORANGE, lw=2.2, label="khách tới")
    right.step(t, capacity, color=GREEN, lw=2.4, where="post", label="tự co giãn, nhắm bận 70%")
    right.axhline(150, color=BLUE, lw=2.2, ls="--", label="cố định ba bản sao")
    right.set(title="Sức phục vụ, lượt mỗi giây", xlabel="phút", xlim=(0, 239), ylim=(0, 720), xticks=range(0, 241, 60), yticks=[0, 200, 400, 600])
    legend_below(right)

    fig.tight_layout(w_pad=2.0)
    save(fig, "docker-cloud-kubernetes")


def distributed():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13.4, 4.9))

    # Máy bận nhất phải gửi bao nhiêu lần cỡ gradient
    p = np.arange(2, 17)
    left.plot(p, p - 1, color=ORANGE, lw=2.6, label="một máy đứng giữa")
    left.plot(p, 2 * (p - 1) / p, color=GREEN, lw=2.6, label="ngồi vòng tròn")
    left.set(title="Máy bận nhất phải gửi", xlabel="số máy", ylabel="lần cỡ gradient", xlim=(2, 16), ylim=(0, 16), xticks=[2, 4, 8, 12, 16], yticks=[0, 5, 10, 15])
    legend_below(left)

    # Đo thật: ms mỗi bước với 1, 2, 4 tiến trình (khối DDP của bài)
    workers = np.array([1, 2, 4])
    middle.plot(workers, workers, color=MUTED, lw=1.6, ls="--", label="lý tưởng")
    for ms, color, label in (([1320, 671, 348], GREEN, "10 nghìn trọng số, nhiều phép tính"), ([142, 120, 121], ORANGE, "10 triệu trọng số, ít phép tính")):
        middle.plot(workers, ms[0] / np.array(ms), color=color, lw=2.6, marker="o", ms=7, label=label)
    middle.set(title="Nhanh gấp mấy lần, đo thật", xlabel="số tiến trình", xlim=(0.85, 4.15), ylim=(0.8, 4.3), xticks=workers, yticks=[1, 2, 3, 4])
    legend_below(middle)

    # Mô hình 7 tỉ trọng số, 32 lớp, lô 2 đoạn x 2048 token, mỗi vị trí 4096 chiều x 2 byte
    layer = 32 * 2 * 2048 * 4096 * 2 / 1e9
    rows = [("một GPU", 112, 17 * layer), ("chia cho\n8 GPU", 14, 17 * layer), ("8 GPU, tính\nlại khi cần", 14, layer)]
    for i, (_, static, passing) in enumerate(rows):
        right.bar(i, static, color=BLUE, width=0.62, label="trọng số, gradient, Adam" if i == 0 else None)
        right.bar(i, passing, bottom=static, color=PINK, width=0.62, label="kết quả trung gian" if i == 0 else None)
        right.text(i, static + passing + 3, f"{static + passing:.0f} GB", color=TEXT, fontsize=13, ha="center")
    right.axhline(80, color=MUTED, lw=1.6, ls="--")
    right.text(2.42, 83, "GPU 80 GB", color=TEXT, fontsize=12, ha="right")
    right.set(title="Bộ nhớ mỗi GPU, mô hình 7 tỉ", ylim=(0, 148), xlim=(-0.5, 2.5))
    right.set_xticks(range(3), [r[0] for r in rows])
    right.set_yticks([0, 40, 80, 120])
    legend_below(right, drop=-0.24)

    fig.tight_layout(w_pad=2.0)
    save(fig, "huan-luyen-phan-tan")


def compression():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13.4, 4.9))

    removed = [0, 50, 80, 90, 95, 98]
    left.plot(removed, [98.5, 98.2, 97.5, 96.5, 95.4, 49.6], color=GREEN, lw=2.6, marker="o", ms=6, label="xóa rồi học tiếp 10 vòng")
    left.plot(removed, [98.5, 98.0, 93.5, 86.7, 53.3, 19.1], color=ORANGE, lw=2.6, marker="o", ms=6, label="xóa rồi dùng ngay")
    left.set(title="Đúng bao nhiêu sau khi xóa", xlabel="phần trọng số bị xóa", xlim=(-3, 101), ylim=(0, 104), xticks=[0, 25, 50, 75, 100])
    legend_below(left)

    bits = np.arange(4)
    middle.bar(bits - 0.2, [98.5, 98.2, 98.1, 75.5], width=0.38, color=ORANGE, label="làm tròn bừa")
    middle.bar(bits + 0.2, [98.5, 98.6, 98.2, 95.9], width=0.38, color=GREEN, label="làm tròn có bù")
    for x, value, color in ((2.8, 75.5, ORANGE), (3.2, 95.9, GREEN)):
        middle.text(x, value + 1, f"{value:.0f}%", color=color, fontsize=12.5, ha="center")
    middle.set(title="Đúng bao nhiêu sau khi làm tròn", ylim=(0, 104))
    middle.set_xticks(bits, ["8 bit", "4 bit", "3 bit", "2 bit"])
    legend_below(middle)

    found = [0, 0, 14.0, 82.0, 80.6, 82.0]
    right.bar(range(6), found, width=0.62, color=[ORANGE] + [BLUE] * 5)
    for x, value in enumerate(found):
        right.text(x, value + 2, f"{value:.0f}%", color=TEXT, fontsize=12.5, ha="center")
    right.set(title="Số 3 nhận ra được, dù chưa từng thấy", ylim=(0, 104), xlabel="học từ điểm của thầy, ở nhiệt độ T")
    right.set_xticks(range(6), ["nhãn\ncứng", "T = 1", "2", "4", "8", "16"])
    for ax in (left, middle, right):
        ax.yaxis.set_major_formatter(FuncFormatter(lambda value, _: f"{value:.0f}%"))
    left.xaxis.set_major_formatter(FuncFormatter(lambda value, _: f"{value:.0f}%"))

    fig.tight_layout(w_pad=2.0)
    save(fig, "nen-mo-hinh")


def responsible():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13.4, 4.9))

    spots = np.arange(2)
    for shift, values, color, label in ((-0.2, (79, 57), ORANGE, "đủ bốn cột"), (0.2, (73, 72), GREEN, "chỉ lương và thâm niên")):
        left.bar(spots + shift, values, width=0.38, color=color, label=label)
        for x, value in zip(spots + shift, values):
            left.text(x, value + 2, f"{value}%", color=TEXT, fontsize=12.5, ha="center")
    left.set(title="Người trả đủ được duyệt", ylim=(0, 104))
    left.set_xticks(spots, ["thành phố", "huyện xa"])
    legend_below(left)

    x = np.linspace(4, 21, 1200)
    for eps, style in ((0.5, "-"), (2, ":")):
        for center, color, who in ((12, BLUE, "không có An"), (13, PINK, "có An")):
            middle.plot(x, eps / 2 * np.exp(-eps * np.abs(x - center)), color=color, lw=2.4, ls=style, label=f"{who}, ε = {eps:g}".replace(".", ","))
    middle.set(title="Con số công bố có thể là bao nhiêu", xlabel="số người trả góp sau khi cộng nhiễu", ylabel="mật độ", xlim=(4, 21), ylim=(0, 1.08), yticks=[0, 0.5, 1])
    middle.yaxis.set_major_formatter(FuncFormatter(lambda value, _: f"{value:g}".replace(".", ",")))
    legend_below(middle, columns=2)

    change = [0, 0.05, 0.1, 0.15, 0.2]
    for values, color, label in (((98, 98, 97, 94, 92), MUTED, "đổi ngẫu nhiên"), ((97, 92, 86, 67, 47), GREEN, "cố ý phá, mạng đã tập chống đỡ"), ((98, 82, 46, 14, 1), ORANGE, "cố ý phá, mạng thường")):
        right.plot(change, values, color=color, lw=2.6, marker="o", ms=6, label=label)
    right.set(title="Đọc đúng bao nhiêu chữ số", xlabel="mỗi điểm ảnh đổi tối đa", ylim=(-3, 104), xticks=change)
    right.xaxis.set_major_formatter(FuncFormatter(lambda value, _: f"{value:g}".replace(".", ",")))
    legend_below(right)
    for ax in (left, right):
        ax.yaxis.set_major_formatter(FuncFormatter(lambda value, _: f"{value:.0f}%"))

    fig.tight_layout(w_pad=2.0)
    save(fig, "ai-co-trach-nhiem")


def situations():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13.4, 4.9))

    spots = np.arange(5)
    left.plot(spots, [25, 69, 93, 99, 100], color=MUTED, lw=2.4, marker="o", ms=6, label="còn sống sau tầng một")
    left.plot(spots, [25, 63, 73, 74, 75], color=GREEN, lw=2.8, marker="o", ms=7, label="lọt vào mười món cuối")
    for x, share, time in zip(spots, (25, 63, 73, 74, 75), ("5 ms", "7 ms", "15 ms", "45 ms", "2 giây")):
        left.text(x + 0.12, share - 10, time, color=TEXT, fontsize=11.5, ha="left" if x == 1 else "center")
    left.set(title="Món tốt giữ được", xlabel="số ứng viên lấy ở tầng một", ylim=(0, 106), xlim=(-0.4, 4.4))
    left.set_xticks(spots, ["10", "100", "500", "2.000", "tất cả"])
    legend_below(left)

    machines = np.arange(1, 101)
    middle.plot(machines, 100 * (1 - 0.99 ** machines), color=ORANGE, lw=2.8, label="chờ đủ mọi máy")
    middle.plot(machines, 100 * (1 - (1 - 0.01**2) ** machines), color=BLUE, lw=2.8, label="gọi kép")
    middle.text(99, 66, "63%", color=TEXT, fontsize=12.5, ha="right")
    middle.set(title="Lượt gọi bị chậm", xlabel="số máy phải hỏi, mỗi máy chậm 1%", ylim=(-2, 72), xlim=(0, 102))
    legend_below(middle)

    wait = [0, 10, 30, 60]
    right.plot(wait, [47, 47, 47, 47], color=MUTED, lw=2.4, marker="o", ms=6, label="kẻ gian đứng yên")
    right.plot(wait, [42, 38, 23, 10], color=PINK, lw=2.8, marker="o", ms=7, label="kẻ gian đổi chiêu từ từ")
    right.set(title="Tiền gian lận cứu được", xlabel="số ngày chờ nhãn về trước khi học", ylim=(0, 56), xticks=wait)
    legend_below(right)
    for ax in (left, middle, right):
        ax.yaxis.set_major_formatter(FuncFormatter(lambda value, _: f"{value:.0f}%"))

    fig.tight_layout(w_pad=2.0)
    save(fig, "thiet-ke-he-thong-tinh-huong")


if __name__ == "__main__":
    causal()
    big_data()
    containers()
    distributed()
    compression()
    responsible()
    situations()
