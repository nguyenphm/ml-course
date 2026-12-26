"""Vẽ các hình minh họa cho nhóm bài SQL vào public/images/.

- sql-group-by.svg: hóa đơn chia thành từng chồng, mỗi chồng ra một hàng.
- sql-thu-tu-thuc-hien.svg: thứ tự viết câu lệnh và thứ tự máy làm.
- sql-so-do-bang.svg: sáu bảng của cơ sở dữ liệu mẫu và các khóa ngoại.
- sql-cac-kieu-join.svg: INNER JOIN và LEFT JOIN trên cùng dữ liệu.
- sql-nhan-hang.svg: nối với bên "nhiều" thì hàng bên "một" bị chép ra.
- sql-window.svg: GROUP BY gộp hàng lại, window function giữ nguyên từng hàng.
- sql-chi-muc.svg: đọc cả bảng và đi theo chỉ mục.
- sql-ngay-chot.svg: đặc trưng lấy từ trước ngày chốt, nhãn lấy từ sau ngày chốt.

Chạy từ thư mục gốc: python scripts/figures/sql.py
"""

import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle

from module_1 import BLUE, GREEN, LINE, MUTED, ORANGE, PINK, SURFACE, TEXT, arrow, save
from nhap_mon import RAISED, box

ROW = 0.42


def table(ax, x, top, widths, header, rows, colors=None, size=12):
    """Bảng dữ liệu, góc trái trên tại (x, top). `colors`: màu vạch ở đầu mỗi hàng. Trả về tung độ giữa của từng hàng."""
    edges = [x]
    for width in widths:
        edges.append(edges[-1] + width)
    lines = [header, *rows]
    middles = []
    numeric = [isinstance(cell, (int, float)) for cell in rows[0]]
    for i, line in enumerate(lines):
        y = top - (i + 1) * ROW
        ax.add_patch(Rectangle((x, y), sum(widths), ROW, facecolor=RAISED if i == 0 else SURFACE, edgecolor=LINE, lw=1.2))
        if i and colors:
            ax.add_patch(Rectangle((x, y), 0.09, ROW, color=colors[i - 1], lw=0))
        for left, right, number, cell in zip(edges, edges[1:], numeric, line):
            text = f"{cell:,}".replace(",", ".") if isinstance(cell, (int, float)) else cell
            muted = cell == "NULL"
            ax.text(right - 0.12 if number else left + 0.2, y + ROW / 2 - 0.01, text, ha="right" if number else "left", va="center",
                    fontsize=size, fontweight="bold" if i == 0 else "normal", color=MUTED if muted else TEXT, style="italic" if muted else "normal")
        middles.append(y + ROW / 2)
    return middles[1:]


def canvas(width, height, size):
    fig, ax = plt.subplots(figsize=size)
    ax.set(xlim=(0, width), ylim=(0, height))
    ax.axis("off")
    return fig, ax


def group_by():
    fig, ax = canvas(12.4, 4.6, (9.6, 3.6))
    kinds = {"tại quán": BLUE, "mang đi": ORANGE, "giao hàng": GREEN}
    bills = [("tại quán", 59), ("mang đi", 32), ("tại quán", 35), ("giao hàng", 94), ("mang đi", 45), ("tại quán", 27)]
    tops = {"tại quán": 4.05, "mang đi": 2.55, "giao hàng": 1.45}
    for x, title in ((0.1, "1. Mọi đơn hàng"), (4.55, "2. Chia thành chồng"), (8.35, "3. Mỗi chồng một hàng")):
        ax.text(x, 4.32, title, fontsize=13, fontweight="bold")
    starts = table(ax, 0.1, 3.7, (1.75, 1.0), ("kenh", "tien"), bills, [kinds[kind] for kind, _ in bills])
    results = table(ax, 8.35, 3.3, (1.75, 0.95, 1.1), ("kenh", "so_don", "tong"),
                    [(kind, sum(k == kind for k, _ in bills), sum(tien for k, tien in bills if k == kind)) for kind in kinds], list(kinds.values()))
    for (kind, color), result in zip(kinds.items(), results):
        amounts = [tien for k, tien in bills if k == kind]
        top = tops[kind]
        height = len(amounts) * ROW
        for i, amount in enumerate(amounts):
            y = top - (i + 1) * ROW
            ax.add_patch(Rectangle((4.9, y), 1.7, ROW, facecolor=SURFACE, edgecolor=color, lw=1.8))
            ax.text(5.75, y + ROW / 2 - 0.01, f"{amount}", ha="center", va="center", fontsize=12)
        slots = iter(top - (i + 0.5) * ROW for i in range(len(amounts)))
        for (k, _), start in zip(bills, starts):
            if k == kind:
                arrow(ax, (2.92, start), (4.84, next(slots)), color, 1.4)
        arrow(ax, (6.68, top - height / 2), (8.28, result), color, 2)
    ax.text(0.1, 0.32, "tien tính bằng nghìn đồng", fontsize=11, color=MUTED)
    ax.text(7.45, 0.32, "COUNT(*) và SUM(tien) tính riêng trong từng chồng", fontsize=11, color=MUTED, ha="left")
    fig.tight_layout(pad=0.5)
    save(fig, "sql-group-by")


def execution_order():
    fig, ax = canvas(12.4, 5.6, (9.6, 4.4))
    ax.set_xlim(-0.4, 12)
    written = ("SELECT", "FROM", "WHERE", "GROUP BY", "HAVING", "ORDER BY", "LIMIT")
    done = (("FROM", "mở bảng"), ("WHERE", "bỏ bớt hàng"), ("GROUP BY", "chia chồng"), ("HAVING", "bỏ bớt chồng"),
            ("SELECT", "tính cột, đặt tên AS"), ("ORDER BY", "xếp thứ tự"), ("LIMIT", "cắt bớt"))
    ax.text(1.75, 5.25, "Bạn viết", fontsize=14, fontweight="bold", ha="center")
    ax.text(7.05, 5.25, "Máy làm", fontsize=14, fontweight="bold", ha="center")
    step, height = 0.7, 0.54
    row = {name: 4.4 - i * step for i, name in enumerate(written)}
    for i, (name, note) in enumerate(done):
        y = 4.4 - i * step
        color = ORANGE if name == "SELECT" else LINE
        box(ax, 0.6, row[name], 2.3, height, name, color=color, size=12.5)
        box(ax, 5.9, y, 2.3, height, f"{i + 1}. {name}", color=color, size=12.5)
        ax.text(8.45, y + height / 2, note, va="center", fontsize=12, color=TEXT if name == "SELECT" else MUTED)
        arrow(ax, (3.0, row[name] + height / 2), (5.82, y + height / 2), ORANGE if name == "SELECT" else MUTED, 2.6 if name == "SELECT" else 1.3)
    fig.tight_layout(pad=0.5)
    save(fig, "sql-thu-tu-thuc-hien")


def schema():
    fig, ax = canvas(12.6, 6.1, (9.6, 4.65))
    tables = {
        "khach_hang": (0.1, 5.75, ("ma_khach", "ten", "nam_sinh", "thanh_pho", "ngay_dang_ky", "ma_gioi_thieu")),
        "don_hang": (4.9, 5.75, ("ma_don", "ma_khach", "ma_cua_hang", "thoi_gian", "kenh", "phi_giao", "trang_thai")),
        "cua_hang": (9.7, 5.75, ("ma_cua_hang", "ten", "thanh_pho", "so_ghe", "ngay_khai_truong")),
        "danh_gia": (0.1, 1.75, ("ma_don", "so_sao", "nhan_xet")),
        "chi_tiet_don": (4.9, 1.75, ("ma_don", "ma_mon", "so_luong", "don_gia")),
        "mon": (9.7, 2.6, ("ma_mon", "ten", "loai", "gia", "calo")),
    }
    keys = {("khach_hang", "ma_khach"), ("don_hang", "ma_don"), ("cua_hang", "ma_cua_hang"), ("mon", "ma_mon"),
            ("danh_gia", "ma_don"), ("chi_tiet_don", "ma_don"), ("chi_tiet_don", "ma_mon")}
    width, row = 2.7, 0.4
    y_of = {}
    for name, (x, top, columns) in tables.items():
        ax.add_patch(Rectangle((x, top - 0.02), width, 0.44, facecolor=RAISED, edgecolor=LINE, lw=1.2))
        ax.text(x + 0.18, top + 0.2, name, fontsize=13, fontweight="bold", va="center")
        for i, column in enumerate(columns):
            y = top - (i + 1) * row
            ax.add_patch(Rectangle((x, y), width, row, facecolor=SURFACE, edgecolor=LINE, lw=1))
            key = (name, column) in keys
            ax.text(x + 0.18, y + row / 2, column, fontsize=12, va="center", color=TEXT if key else MUTED, fontweight="bold" if key else "normal")
            y_of[name, column] = y + row / 2
    right = lambda name: tables[name][0] + width
    left = lambda name: tables[name][0]
    links = (
        ((left("don_hang"), y_of["don_hang", "ma_khach"]), (right("khach_hang"), y_of["khach_hang", "ma_khach"]), BLUE),
        ((right("don_hang"), y_of["don_hang", "ma_cua_hang"]), (left("cua_hang"), y_of["cua_hang", "ma_cua_hang"]), ORANGE),
        ((right("chi_tiet_don"), y_of["chi_tiet_don", "ma_mon"]), (left("mon"), y_of["mon", "ma_mon"]), GREEN),
    )
    for start, end, color in links:
        arrow(ax, start, end, color, 2.2)
    # Hai bảng dưới cùng trỏ lên khóa chính của don_hang, đi vòng bên trái cho khỏi đè lên các cột.
    top = y_of["don_hang", "ma_don"]
    for name, side, lane, color in (("danh_gia", right("danh_gia"), 3.5, MUTED), ("chi_tiet_don", left("chi_tiet_don"), 4.35, PINK)):
        y = y_of[name, "ma_don"]
        ax.plot([side, lane, lane], [y, y, top], color=color, lw=2.2, solid_joinstyle="round")
        arrow(ax, (lane, top), (left("don_hang"), top), color, 2.2)
    ax.text(12.4, 0.08, "chữ đậm: khóa chính", fontsize=11.5, color=MUTED, ha="right")
    ax.set_ylim(-0.05, 6.25)
    fig.tight_layout(pad=0.5)
    save(fig, "sql-so-do-bang")


def joins():
    fig, ax = canvas(12.4, 6.0, (9.6, 4.65))
    orders = [("101", "1"), ("102", "2"), ("103", "1"), ("104", "NULL")]
    people = [("1", "An"), ("2", "Bình"), ("3", "Chi")]
    colors = {"1": BLUE, "2": ORANGE, "3": PINK, "NULL": MUTED}
    ax.text(0.6, 5.62, "don_hang", fontsize=13, fontweight="bold")
    ax.text(6.3, 5.62, "khach_hang", fontsize=13, fontweight="bold")
    left = table(ax, 0.6, 5.42, (1.2, 1.5), ("ma_don", "ma_khach"), orders, [colors[key] for _, key in orders])
    right = table(ax, 6.3, 5.42, (1.5, 1.2), ("ma_khach", "ten"), people, [colors[key] for key, _ in people])
    for (_, key), y in zip(orders, left):
        if key != "NULL":
            target = right[[k for k, _ in people].index(key)]
            arrow(ax, (3.38, y), (6.24, target), colors[key], 1.8)
    ax.text(3.45, left[3], "không có mã nên không có cặp", fontsize=11.5, color=MUTED, va="center")
    ax.text(9.15, right[2], "chưa có đơn nào", fontsize=11.5, color=MUTED, va="center")
    names = dict(people)
    kept = [(order, key, names[key]) for order, key in orders if key != "NULL"]
    ax.text(0.6, 2.62, "INNER JOIN: chỉ hàng có cặp", fontsize=13, fontweight="bold")
    table(ax, 0.6, 2.42, (1.2, 1.5, 1.2), ("ma_don", "ma_khach", "ten"), kept, [colors[key] for _, key, _ in kept])
    ax.text(6.3, 2.62, "LEFT JOIN: đủ mọi hàng bên trái", fontsize=13, fontweight="bold")
    table(ax, 6.3, 2.42, (1.2, 1.5, 1.2), ("ma_don", "ma_khach", "ten"), [*kept, ("104", "NULL", "NULL")], [*(colors[key] for _, key, _ in kept), MUTED])
    fig.tight_layout(pad=0.5)
    save(fig, "sql-cac-kieu-join")


def fan_out():
    fig, ax = canvas(12.4, 3.5, (9.6, 2.75))
    ax.text(0.1, 3.18, "don_hang: 1 hàng", fontsize=13, fontweight="bold")
    ax.text(3.35, 3.18, "chi_tiet_don: 3 hàng", fontsize=13, fontweight="bold")
    ax.text(7.5, 3.18, "sau khi nối: 3 hàng", fontsize=13, fontweight="bold")
    start = table(ax, 0.1, 2.5, (1.1, 1.25), ("ma_don", "phi_giao"), [("752", 20000)], [ORANGE])[0]
    lines = table(ax, 3.35, 2.92, (1.1, 1.75), ("ma_don", "món"), [("752", "Cà phê sữa đá"), ("752", "Trà đào cam sả"), ("752", "Trà vải")], [BLUE] * 3)
    joined = table(ax, 7.5, 2.92, (1.1, 1.75, 1.35), ("ma_don", "món", "phi_giao"),
                   [("752", "Cà phê sữa đá", 20000), ("752", "Trà đào cam sả", 20000), ("752", "Trà vải", 20000)], [BLUE] * 3)
    for line, result in zip(lines, joined):
        arrow(ax, (2.52, start), (3.29, line), ORANGE, 1.6)
        arrow(ax, (6.27, line), (7.44, result), MUTED, 1.6)
    ax.add_patch(Rectangle((10.35, 2.92 - 4 * ROW), 1.35, 3 * ROW, facecolor="none", edgecolor=PINK, lw=2.4))
    ax.text(11.7, 0.72, "SUM(phi_giao) = 60.000", fontsize=13, fontweight="bold", color=TEXT, ha="right")
    ax.text(11.7, 0.32, "phí thật chỉ có 20.000", fontsize=12, color=MUTED, ha="right")
    fig.tight_layout(pad=0.5)
    save(fig, "sql-nhan-hang")


def window():
    fig, ax = canvas(12.4, 5.0, (9.6, 3.9))
    rows = [("Croissant bơ", "bánh", 30), ("Tiramisu", "bánh", 42), ("Trà gừng", "trà", 38), ("Trà vải", "trà", 45)]
    colors = [BLUE, BLUE, GREEN, GREEN]
    ax.text(0.1, 3.72, "mon", fontsize=13, fontweight="bold")
    start = table(ax, 0.1, 3.52, (1.75, 0.95, 0.75), ("ten", "loai", "gia"), rows, colors)
    ax.text(6.4, 4.66, "GROUP BY loai: mỗi nhóm còn một hàng", fontsize=13, fontweight="bold")
    grouped = table(ax, 6.4, 4.46, (0.95, 1.6), ("loai", "trung_binh"), [("bánh", "36"), ("trà", "41,5")], [BLUE, GREEN])
    ax.text(6.4, 2.62, "OVER (PARTITION BY loai): đủ bốn hàng", fontsize=13, fontweight="bold")
    kept = table(ax, 6.4, 2.42, (1.75, 0.95, 0.75, 1.6), ("ten", "loai", "gia", "trung_binh"),
                 [(*row, "36" if row[1] == "bánh" else "41,5") for row in rows], colors)
    for y, color, target in zip(start, colors, (0, 0, 1, 1)):
        arrow(ax, (3.62, y), (6.34, grouped[target]), color, 1.4)
    for y, color, end in zip(start, colors, kept):
        arrow(ax, (3.62, y), (6.34, end), color, 1.4)
    fig.tight_layout(pad=0.5)
    save(fig, "sql-window")


def index():
    fig, ax = canvas(12.5, 4.9, (9.6, 3.8))
    ax.text(0.1, 4.6, "Không có chỉ mục: đọc cả bảng", fontsize=13, fontweight="bold")
    ax.text(5.0, 4.6, "Có chỉ mục: đi ba bước", fontsize=13, fontweight="bold")
    rows = [("1", "47"), ("2", "121"), ("3", "72"), ("…", "…"), ("18", "2"), ("…", "…"), ("5946", "335")]
    middles = table(ax, 0.1, 4.3, (1.2, 1.4), ("ma_don", "ma_khach"), rows, [ORANGE if key == "2" else LINE for _, key in rows])
    arrow(ax, (3.1, middles[0]), (3.1, middles[-1] - 0.1), MUTED, 2.2)
    ax.text(3.3, (middles[0] + middles[-1]) / 2, "5.946\nhàng", fontsize=12, color=MUTED, va="center")
    levels = (
        (3.35, ((7.3, "nhỏ hơn 200?"),)),
        (2.1, ((5.6, "nhỏ hơn 100?"), (9.2, "nhỏ hơn 300?"))),
        (0.85, ((5.0, "1, 2, 3 …"), (6.95, "100, 101 …"), (8.9, "200, 201 …"), (10.85, "300, 301 …"))),
    )
    path = {(3.35, 7.3), (2.1, 5.6), (0.85, 5.0)}
    width, height = 1.55, 0.6
    for (upper, parents), (lower, children) in zip(levels, levels[1:]):
        for i, (x, _) in enumerate(children):
            parent = parents[i // 2][0]
            hot = (lower, x) in path
            arrow(ax, (parent + width / 2, upper - 0.04), (x + width / 2, lower + height + 0.04), ORANGE if hot else LINE, 2.8 if hot else 1.4)
    for y, nodes in levels:
        for x, label in nodes:
            hot = (y, x) in path
            box(ax, x, y, width, height, label, color=ORANGE if hot else LINE, size=11)
    ax.text(5.0, 0.42, "khách 2 nằm ở các đơn 18, 994, 1448 …", fontsize=12, color=MUTED)
    fig.tight_layout(pad=0.5)
    save(fig, "sql-chi-muc")


def snapshot():
    fig, ax = canvas(12.4, 4.4, (9.6, 3.4))
    ax.set_ylim(0.15, 4.05)
    start, cut, end = 0.4, 7.3, 11.9
    base = 1.75
    ax.add_patch(Rectangle((start, base), cut - start, 1.5, facecolor=BLUE, alpha=0.16, lw=0))
    ax.add_patch(Rectangle((cut, base), end - cut, 1.5, facecolor=ORANGE, alpha=0.16, lw=0))
    ax.text((start + cut) / 2, 3.62, "90 ngày trước: tính đặc trưng", fontsize=13, fontweight="bold", ha="center")
    ax.text((cut + end) / 2, 3.62, "60 ngày sau: chỉ tính nhãn", fontsize=13, fontweight="bold", ha="center")
    # Hai khách, mỗi chấm là một lần mua.
    for y, name, days in ((2.9, "An", (0.9, 2.1, 3.0, 4.4, 5.2, 6.6, 8.0, 9.7)), (2.15, "Bình", (1.4, 2.6, 4.9))):
        ax.plot([start, end], [y, y], color=LINE, lw=1.4, zorder=1)
        ax.plot([x for x in days], [y] * len(days), "o", color=TEXT, ms=8, zorder=3)
        ax.text(start + 0.12, y + 0.2, name, fontsize=12, color=TEXT, va="center")
    ax.plot([cut, cut], [base - 0.15, 3.45], color=TEXT, lw=2.4)
    ax.text(cut, 1.38, "ngày chốt", fontsize=13, fontweight="bold", ha="center", va="center")
    ax.text((start + cut) / 2, 0.88, "An: vắng 9 ngày, mua 6 lần", fontsize=12, ha="center", color=MUTED)
    ax.text((start + cut) / 2, 0.45, "Bình: vắng 31 ngày, mua 3 lần", fontsize=12, ha="center", color=MUTED)
    ax.text((cut + end) / 2, 0.88, "An: có quay lại, nhãn 0", fontsize=12, ha="center", color=MUTED)
    ax.text((cut + end) / 2, 0.45, "Bình: bặt tăm, nhãn 1", fontsize=12, ha="center", color=MUTED)
    fig.tight_layout(pad=0.5)
    save(fig, "sql-ngay-chot")


if __name__ == "__main__":
    group_by()
    execution_order()
    schema()
    joins()
    fan_out()
    window()
    index()
    snapshot()
