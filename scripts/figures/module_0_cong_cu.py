"""Vẽ hình cho nhóm bài "Công cụ của người làm dữ liệu" (Module 0) vào public/images/.

- dong-lenh-va-git.svg (bài dong-lenh-va-git): dây chuyền năm lệnh đếm lỗi, và lịch sử git với hai nhánh.
- go-loi-va-kiem-thu.svg (bài go-loi-va-kiem-thu): máy tự thu nhỏ dữ liệu gây lỗi, và chỗ hổng trong luật giảm giá.
- lay-du-lieu-tu-web-va-api.svg (bài lay-du-lieu-tu-web-va-api): khách dồn cục và khách tới rải rác, tin mới đẩy tin cũ sang trang sau.
- truc-quan-hoa-du-lieu.svg (bài truc-quan-hoa-du-lieu): tám loại hình, mỗi loại trả lời một câu hỏi.
- cau-truc-du-lieu.svg (bài cau-truc-du-lieu): ngày bán chạy hơn đầu tiên, hai cây cùng bảy khóa, ba đường đi trên một bản đồ.
- python-nang-cao.svg (bài python-nang-cao): một đầu bếp trông năm cái nồi, và luồng so với tiến trình ở hai loại việc.

Các con số trong hình là output của những lệnh và khối code trong bài, hoặc tính thẳng từ public/data/.
Chạy từ thư mục gốc: python scripts/figures/module_0_cong_cu.py
"""

import random
from collections import defaultdict

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from matplotlib.patches import Circle, FancyBboxPatch
from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, PINK, SURFACE, TEXT, arrow, save


def box(ax, x, y, width, height, text, color=LINE, **kwargs):
    """Ô chữ nhật bo góc, tâm chữ ở giữa ô."""
    ax.add_patch(FancyBboxPatch((x, y), width, height, boxstyle="round,pad=0,rounding_size=0.12", fc=color, ec="none"))
    ax.text(x + width / 2, y + height / 2, text, ha="center", va="center", **{"color": TEXT, "fontsize": 13, **kwargs})


def shell_and_git():
    fig, (left, right) = plt.subplots(1, 2, figsize=(12.6, 5.6), width_ratios=[1, 1.15])

    # Dây chuyền: mỗi lệnh một ô, bên cạnh là thứ chảy ra khỏi nó
    steps = (
        ("train.log", "2.400 dòng"),
        ("grep ERROR", "71 dòng có lỗi"),
        ("cut -f3", "71 chữ, còn lộn xộn"),
        ("sort", "chữ giống nhau đứng cạnh nhau"),
        ("uniq -c", "4 cụm, kèm số lần"),
        ("sort -rn", "43 anh_hong đứng đầu"),
    )
    for i, (command, out) in enumerate(steps):
        y = 5 - i
        box(left, 0, y - 0.28, 1.9, 0.56, command, BLUE if i else LINE, family="monospace")
        left.text(2.15, y, out, va="center", color=TEXT if i in (0, 5) else MUTED, fontsize=13)
        if i:
            arrow(left, (0.95, y + 0.7), (0.95, y + 0.3), MUTED, 1.8)
    left.set(xlim=(-0.1, 5.6), ylim=(-0.5, 5.5), title="Mỗi lệnh một việc, nối nhau bằng dấu |")

    # Lịch sử git: x là thứ tự, nhánh khuyen-mai đi phía trên
    commits = {
        "825e591": (0, 0, "giá đầu tiên"), "e112f44": (1, 0, "cà phê 20"), "6b4f27c": (2.05, -0.55, "trà đào 27"),
        "624f2fd": (2.05, 0.75, "trà đào 22"), "51bb825": (3.1, 0, "gộp"), "22121eb": (4.1, 0, "sinh tố"),
    }
    parents = (("825e591", "e112f44"), ("e112f44", "6b4f27c"), ("e112f44", "624f2fd"), ("6b4f27c", "51bb825"), ("624f2fd", "51bb825"), ("51bb825", "22121eb"))
    for parent, child in parents:
        (x0, y0, _), (x1, y1, _) = commits[parent], commits[child]
        right.plot([x0, x1], [y0, y1], color=MUTED, lw=2.4, zorder=1)
    for code, (x, y, note) in commits.items():
        right.add_patch(Circle((x, y), 0.17, fc=PINK if code == "624f2fd" else GREEN, ec=SURFACE, lw=3, zorder=2))
        right.text(x, y - 0.29, code, ha="center", va="center", color=TEXT, fontsize=11.5, family="monospace")
        right.text(x, y - 0.48, note, ha="center", va="center", color=MUTED, fontsize=12)
    for x, y, name in ((2.05, 1.18, "khuyen-mai"), (4.1, 0.43, "main")):
        box(right, x - 0.52, y - 0.13, 1.04, 0.28, name, ORANGE, family="monospace", fontsize=12.5)
    box(right, 3.78, 0.86, 0.64, 0.28, "HEAD", BLUE, family="monospace", fontsize=12.5)
    arrow(right, (4.1, 0.85), (4.1, 0.6), MUTED, 1.8)
    right.set(xlim=(-0.5, 4.7), ylim=(-1.35, 1.55), aspect="equal", title="Nhánh là mảnh giấy dán lên một commit")

    for ax in (left, right):
        ax.axis("off")
    fig.tight_layout(w_pad=1.5)
    save(fig, "dong-lenh-va-git")


def debugging():
    fig, (left, right) = plt.subplots(1, 2, figsize=(12.6, 4.7))

    # Cùng thuật toán và cùng dữ liệu với khối "Máy tự thu nhỏ dữ liệu gây lỗi"
    random.seed(4)
    orders, sizes = [random.randrange(8 * 3600, 20 * 3600) for _ in range(1000)], [1000]
    chunk = len(orders) // 2
    while chunk >= 1:
        i = 0
        while i < len(orders):
            rest = orders[:i] + orders[i + chunk:]
            if len(set(rest)) < len(rest):
                orders = rest
            else:
                i += chunk
            sizes.append(len(orders))
        chunk //= 2
    left.step(range(len(sizes)), sizes, where="post", color=GREEN, lw=2.6)
    left.set_yscale("log")
    left.set(title="Số đơn còn lại sau mỗi lần chạy thử", xlabel="lần chạy", xlim=(0, len(sizes) - 1), ylim=(1.4, 1500), yticks=[2, 10, 100, 1000], yticklabels=["2", "10", "100", "1.000"])
    left.minorticks_off()
    left.text(len(sizes) - 4.2, 2.1, f"còn 2 đơn sau {len(sizes) - 1} lần", color=TEXT, fontsize=13, ha="right", va="center")

    # Luật "từ 100 nghìn giảm 10%"
    before, after = np.array([60, 100]), np.array([100, 130])
    right.plot(before, before, color=BLUE, lw=2.6)
    right.plot(after, after * 0.9, color=BLUE, lw=2.6)
    right.plot([100, 100], [100, 90], color=MUTED, lw=1.6, ls=":")
    right.fill_between([90, 100], 90, [90, 100], color=ORANGE, alpha=0.45, lw=0)
    right.plot([90, 100], [90, 90], color=MUTED, lw=1.6, ls="--")
    right.plot(100, 100, "o", mfc=SURFACE, mec=BLUE, mew=2.2, ms=8)
    right.plot(100, 90, "o", color=BLUE, ms=8)
    right.annotate("mua thêm mà\ntrả ít đi", xy=(97.5, 92.5), xytext=(76, 107), color=TEXT, fontsize=13, ha="center", va="center", arrowprops={"arrowstyle": "-", "color": MUTED, "lw": 1.4})
    right.set(title="Khách trả bao nhiêu, nghìn đồng", xlabel="tiền hàng, nghìn đồng", xlim=(60, 130), ylim=(60, 122), xticks=[60, 80, 100, 120], yticks=[60, 80, 90, 100, 120])

    fig.tight_layout(w_pad=2.5)
    save(fig, "go-loi-va-kiem-thu")


def retry_load(rng, wait, clients=500, capacity=40, down=5, horizon=300):
    """Số lượt gọi tới mỗi giây, cùng luật và cùng thứ tự rút số ngẫu nhiên với khối "Cơn bão thử lại"."""
    arrivals, load, done = defaultdict(list, {0: [0] * clients}), [], 0
    for t in range(horizon):
        calls = arrivals.pop(t, [])
        load.append(len(calls))
        spare = max(0, int((capacity - 0.1 * len(calls)) / 0.9))
        served = 0 if t < down else min(len(calls), spare)
        rng.shuffle(calls)
        done += served
        for failed in calls[served:]:
            arrivals[t + 1 + int(wait(failed))].append(failed + 1)
        if done == clients:
            break
    return load


def web():
    fig, (left, right) = plt.subplots(1, 2, figsize=(12.6, 4.9), width_ratios=[1.15, 1])
    rng = np.random.default_rng(0)
    retry_load(rng, lambda n: 0)
    together = retry_load(rng, lambda n: 2 ** min(n, 5) - 1)[:70]
    spread = retry_load(rng, lambda n: rng.uniform(0, 2 ** min(n, 5)))
    assert len(spread) == 39 and sum(spread) == 2679, "khác số đã in trong bài"
    left.bar(range(len(together)), together, 0.9, color=ORANGE, label="chờ gấp đôi, ai cũng như ai")
    left.bar(range(len(spread)), spread, 0.9, color=GREEN, alpha=0.9, label="chờ gấp đôi, có xê dịch")
    left.set(title="Số lượt gọi tới máy chủ mỗi giây", xlabel="giây kể từ lúc máy chủ sập", xlim=(-1, 69), ylim=(0, 540), yticks=[0, 100, 300, 500])
    left.legend(loc="upper center", bbox_to_anchor=(0.5, -0.18), ncols=2, frameon=False, labelcolor=TEXT, fontsize=12)

    # Mười tin đầu danh sách ở hai thời điểm, mỗi trang năm tin
    columns = ((0.2, "lúc hỏi trang 1", list(range(100, 90, -1))), (2.6, "lúc hỏi trang 2", list(range(102, 92, -1))))
    for x, title, ads in columns:
        right.text(x + 0.6, 10.45, title, ha="center", color=TEXT, fontsize=13)
        for i, ad in enumerate(ads):
            fresh, seen = ad > 100, x > 1 and 96 <= ad <= 97 and i >= 5
            box(right, x, 9.1 - i - (0.35 if i >= 5 else 0), 1.2, 0.8, f"tin {ad}", PINK if fresh else ORANGE if seen else BLUE if i < 5 or x > 1 else LINE, fontsize=12)
    right.text(4.0, 8.98, "hai tin vừa đăng", color=TEXT, fontsize=12.5, va="center")
    right.text(4.0, 3.65, "đã thấy ở trang 1,\ngiờ gặp lại", color=TEXT, fontsize=12.5, va="center")
    for y, name in ((7.5, "trang 1"), (2.15, "trang 2")):
        right.text(0.05, y, name, color=MUTED, fontsize=12.5, ha="right", va="center")
    right.plot([0.1, 3.9], [4.88, 4.88], color=MUTED, lw=1.4, ls="--")
    right.set(xlim=(-0.75, 5.6), ylim=(-0.5, 10.9), title="Tin mới đẩy tin cũ sang trang sau")
    right.axis("off")

    fig.tight_layout(w_pad=1.5)
    save(fig, "lay-du-lieu-tu-web-va-api")


def charts():
    rent = pd.read_csv("public/data/nha-tro-sach.csv")
    cups = pd.read_csv("public/data/ca-phe-theo-ngay.csv", parse_dates=["ngay"])
    cups["so_ly"] = cups["so_ly"].where(cups["so_ly"].between(1, 1000))
    kinds = dict(zip(("phòng trọ", "căn hộ mini", "nhà nguyên căn"), (BLUE, ORANGE, GREEN)))
    prices = [rent.loc[rent["loai"] == kind, "gia"].to_numpy() for kind in kinds]
    fig, axes = plt.subplots(2, 4, figsize=(13.2, 7.2))
    (hist, boxes, line, dots), (bars, stacked, heat, ecdf) = axes

    hist.hist(rent["gia"], bins=40, color=BLUE)
    hist.set(title="Phân bố ra sao?", xlabel="giá thuê (triệu)", ylabel="số tin")

    lines = {"color": TEXT, "lw": 1.4}
    drawn = boxes.boxplot(prices, widths=0.55, patch_artist=True, medianprops=lines, whiskerprops=lines, capprops=lines, flierprops={"marker": "o", "ms": 3, "mec": MUTED})
    for patch, color in zip(drawn["boxes"], kinds.values()):
        patch.set(facecolor=color, edgecolor=TEXT)
    boxes.set_xticks([1, 2, 3], ["trọ", "mini", "nhà"])
    boxes.set(title="Nhóm nào cao hơn?", ylabel="giá thuê (triệu)", ylim=(0, None))

    line.plot(cups["ngay"], cups["so_ly"], color=LINE, lw=0.8)
    line.plot(cups["ngay"], cups["so_ly"].rolling(30, min_periods=10, center=True).mean(), color=GREEN, lw=2.6)
    line.set(title="Đổi thế nào theo thời gian?", ylabel="ly mỗi ngày", ylim=(0, None), xticks=pd.to_datetime(["2023-01-01", "2024-01-01", "2025-01-01"]), xticklabels=["2023", "2024", "2025"])

    dots.scatter(rent["dien_tich"], rent["gia"], s=7, color=PINK, alpha=0.45, lw=0)
    dots.set(title="Hai thứ có đi cùng nhau?", xlabel="diện tích (m²)", ylabel="giá thuê (triệu)")

    areas = rent["khu"].value_counts().head(6)[::-1]
    bars.barh(areas.index, areas, color=[LINE] * 5 + [ORANGE])
    bars.set(title="Ai nhiều, ai ít?", xlabel="số tin")

    share = pd.crosstab(rent["loai"], rent["noi_that"], normalize="index").loc[list(kinds), ["trống", "cơ bản", "đầy đủ"]]
    bottom = np.zeros(3)
    for (name, column), color in zip(share.items(), (LINE, BLUE, GREEN)):
        stacked.bar(range(3), column, 0.62, bottom=bottom, color=color)
        stacked.text(2.42, bottom[2] + column.iloc[2] / 2, name, color=TEXT, va="center", fontsize=11.5)
        bottom += column.to_numpy()
    stacked.set(title="Thành phần khác nhau ra sao?", ylabel="phần có nội thất", xlim=(-0.5, 3.5), yticks=[0, 0.5, 1], yticklabels=["0%", "50%", "100%"])
    stacked.set_xticks(range(3), ["trọ", "mini", "nhà"])

    table = cups.pivot_table(index=cups["ngay"].dt.dayofweek, columns=cups["ngay"].dt.month, values="so_ly")
    heat.imshow(table, cmap="viridis", aspect="auto")
    heat.set(title="Hai chiều cùng lúc?", xlabel="tháng", xticks=range(0, 12, 2), xticklabels=range(1, 13, 2), yticks=range(7), yticklabels=["T2", "T3", "T4", "T5", "T6", "T7", "CN"])

    for price, color in zip(prices, kinds.values()):
        ecdf.step(np.sort(price), np.arange(1, len(price) + 1) / len(price), color=color, lw=2.4)
    ecdf.axvline(4, color=MUTED, lw=1.4, ls=":")
    ecdf.set(title="Mấy % dưới một mốc?", xlabel="giá thuê (triệu)", yticks=[0, 0.5, 1], yticklabels=["0%", "50%", "100%"])

    fig.tight_layout(h_pad=2.2, w_pad=1.4)
    save(fig, "truc-quan-hoa-du-lieu")


def structures():
    fig, (left, middle, right) = plt.subplots(1, 3, figsize=(14, 5.2), width_ratios=[1, 1.08, 1.2])

    # Ngày bán nhiều hơn đầu tiên, cùng dãy số với khối "Mỗi ngày vào chồng một lần, ra một lần"
    sold = [210, 180, 160, 190, 175, 240, 200]
    for day, cups in enumerate(sold):
        after = next((k for k in range(day + 1, len(sold)) if sold[k] > cups), None)
        left.bar(day, cups, 0.62, color=LINE if after is None else BLUE)
        left.text(day, 12, str(cups), color=TEXT, ha="center", fontsize=12)
        if after is not None:
            arrow(left, (day, cups + 3), (after - 0.3, min(sold[after] - 6, cups + 18)), ORANGE, 1.8, connectionstyle="arc3,rad=-0.25")
    left.set(title="Bao giờ có ngày bán chạy hơn?", xlabel="ngày", xticks=range(7), ylim=(0, 275), yticks=[])
    left.spines["left"].set_visible(False)

    # Hai cây tìm kiếm cùng bảy khóa
    balanced = {4: (1.35, 4), 2: (0.6, 3), 6: (2.1, 3), 1: (0.2, 2), 3: (1.0, 2), 5: (1.7, 2), 7: (2.5, 2)}
    chain = {k: (3.0 + 0.42 * k, 5.05 - 0.72 * k) for k in range(1, 8)}
    for nodes, edges, color in ((balanced, ((4, 2), (4, 6), (2, 1), (2, 3), (6, 5), (6, 7)), GREEN), (chain, tuple((k, k + 1) for k in range(1, 7)), ORANGE)):
        for a, b in edges:
            middle.plot(*zip(nodes[a], nodes[b]), color=MUTED, lw=1.8, zorder=1)
        for key, (x, y) in nodes.items():
            middle.add_patch(Circle((x, y), 0.24, fc=color, ec="none", zorder=2))
            middle.text(x, y, str(key), color=TEXT, ha="center", va="center", fontsize=13, zorder=3)
    middle.text(1.35, 1.0, "xáo trộn:\nnhiều nhất 3 bước", color=TEXT, ha="center", va="center", fontsize=12.5)
    middle.text(3.6, 0.55, "tăng dần:\ntới 7 bước", color=TEXT, ha="center", va="center", fontsize=12.5)
    middle.set(title="Cùng bảy khóa, hai thứ tự thêm vào", xlim=(-0.2, 6.4), ylim=(-0.35, 4.75), aspect="equal")
    middle.axis("off")

    # Bản đồ kho, cùng số phút với khối "Đổi hộp là đổi thuật toán"
    places = {"Bến Đá": (0, 1.6), "Gò Sen": (1.5, 0.3), "Hàng Me": (2.9, 1.35), "Lò Gốm": (3.5, -0.9), "Chợ Cũ": (3.1, 3.2), "Nhà Ga": (5.2, 1.5)}
    minutes = {("Bến Đá", "Chợ Cũ"): 25, ("Bến Đá", "Gò Sen"): 6, ("Gò Sen", "Hàng Me"): 5, ("Gò Sen", "Lò Gốm"): 9, ("Hàng Me", "Chợ Cũ"): 4, ("Hàng Me", "Lò Gốm"): 8, ("Lò Gốm", "Nhà Ga"): 15, ("Chợ Cũ", "Nhà Ga"): 9}
    routes = (("Bến Đá Chợ Cũ Nhà Ga", BLUE, 0.09, "queue: 2 chặng, 34 phút"), ("Bến Đá Gò Sen Lò Gốm Nhà Ga", ORANGE, -0.09, "stack: 3 chặng, 30 phút"), ("Bến Đá Gò Sen Hàng Me Chợ Cũ Nhà Ga", GREEN, -0.0, "heap: 4 chặng, 24 phút"))
    for a, b in minutes:
        right.plot(*zip(places[a], places[b]), color=LINE, lw=9, zorder=1, solid_capstyle="round")
    for words, color, shift, name in routes:
        parts = words.split()
        stops = np.array([places[" ".join(parts[i : i + 2])] for i in range(0, len(parts), 2)])
        right.plot(stops[:, 0], stops[:, 1] + shift, color=color, lw=2.8, zorder=2, label=name)
    for (a, b), cost in minutes.items():
        x, y = np.mean([places[a], places[b]], axis=0)
        right.text(x, y, str(cost), color=TEXT, ha="center", va="center", fontsize=11.5, zorder=4, bbox={"boxstyle": "round,pad=0.18", "fc": SURFACE, "ec": "none"})
    for name, (x, y) in places.items():
        right.plot(x, y, "o", color=TEXT, ms=11, zorder=5)
        dx, dy, ha, va = {"Hàng Me": (0.25, 0.05, "left", "center"), "Lò Gốm": (0, -0.35, "center", "top")}.get(name, (0, 0.32, "center", "bottom"))
        right.text(x + dx, y + dy, name, color=TEXT, ha=ha, va=va, fontsize=12.5, zorder=6)
    right.set(title="Đổi hộp, đổi đường đi", xlim=(-0.7, 5.8), ylim=(-1.7, 4.0))
    right.axis("off")
    right.legend(loc="upper center", bbox_to_anchor=(0.5, 0.02), ncols=1, frameon=False, labelcolor=TEXT, fontsize=12)

    fig.tight_layout(w_pad=1.6)
    save(fig, "cau-truc-du-lieu")


def concurrency():
    fig, (left, right) = plt.subplots(1, 2, figsize=(12.6, 5), width_ratios=[1.35, 1])
    busy, wait, jobs, idle = 0.18, 3.0, 5, "#5d5a85"
    for job in range(jobs):
        for top, start in ((11.2, job * (busy + wait)), (4.6, job * busy)):  # lần lượt, rồi cùng lúc
            y = top - job
            left.barh(y, busy, left=start, height=0.66, color=ORANGE)
            left.barh(y, wait, left=start + busy, height=0.66, color=idle)
    for top, text, end, note in (
        (12.3, "Lần lượt: chờ xong nồi này mới bấm nồi kia", jobs * (busy + wait), "hơn 15 giây"),
        (5.7, "Cùng lúc: bấm xong thì quay sang nồi khác", jobs * busy + wait, "hơn 3 giây"),
    ):
        left.text(0, top, text, color=TEXT, fontsize=13, va="center")
        left.plot([end, end], [top - 5.7, top - 0.6], color=GREEN, lw=1.6, ls="--")
        inside = end > 10
        left.text(end - 0.2 if inside else end + 0.2, top - 1.3 if inside else top - 3.1, note, color=GREEN, fontsize=13, ha="right" if inside else "left", va="center")
    left.plot([], [], "s", color=ORANGE, ms=11, label="đầu bếp đang bận tay")
    left.plot([], [], "s", color=idle, ms=11, label="nồi tự chạy, chỉ có chờ")
    left.legend(loc="upper center", bbox_to_anchor=(0.5, 0.0), ncols=2, frameon=False, labelcolor=TEXT, fontsize=12)
    left.set(xlim=(-0.2, 16.2), ylim=(0, 12.9))
    left.axis("off")

    seconds = {"một mình": (3.0, 3.2, MUTED), "4 luồng": (2.9, 0.8, BLUE), "4 tiến trình": (0.7, 0.8, GREEN)}
    for k, (name, (heavy, network, color)) in enumerate(seconds.items()):
        at = np.arange(2) + (k - 1) * 0.27
        right.bar(at, (heavy, network), 0.25, color=color, label=name)
        for x, value in zip(at, (heavy, network)):
            right.text(x, value + 0.06, f"{value}".replace(".", ","), color=TEXT, ha="center", fontsize=12.5)
    right.set(xlim=(-0.5, 1.5), ylim=(0, 3.7), title="Bốn việc giống nhau, mất mấy giây?", yticks=[])
    right.set_xticks([0, 1], ["việc tính nặng", "việc chờ mạng"], fontsize=13)
    right.spines["left"].set_visible(False)
    right.legend(loc="upper center", bbox_to_anchor=(0.5, -0.1), ncols=3, frameon=False, labelcolor=TEXT, fontsize=12, columnspacing=1.2, handletextpad=0.5)
    fig.tight_layout(w_pad=2)
    save(fig, "python-nang-cao")


if __name__ == "__main__":
    shell_and_git()
    debugging()
    web()
    charts()
    structures()
    concurrency()
