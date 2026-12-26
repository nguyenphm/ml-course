"""Vẽ các hình minh họa cho nhóm bài SQL vào public/images/.

- sql-group-by.svg: hóa đơn chia thành từng chồng, mỗi chồng ra một hàng.
- sql-thu-tu-thuc-hien.svg: thứ tự viết câu lệnh và thứ tự máy làm.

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


if __name__ == "__main__":
    group_by()
    execution_order()
