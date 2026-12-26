"""Vẽ hình cho nhóm bài "Công cụ của người làm dữ liệu" (Module 0) vào public/images/.

- dong-lenh-va-git.svg (bài dong-lenh-va-git): dây chuyền năm lệnh đếm lỗi, và lịch sử git với hai nhánh.

Các con số trong hình là output của những lệnh và khối code trong bài.
Chạy từ thư mục gốc: python scripts/figures/module_0_cong_cu.py
"""

import matplotlib.pyplot as plt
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


if __name__ == "__main__":
    shell_and_git()
