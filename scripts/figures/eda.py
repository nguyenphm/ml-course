"""Chạy khối code vẽ EDA của bài du-lieu-voi-pandas và lưu hình vào public/images/eda-thue-nha.svg.

Chạy từ thư mục gốc: python scripts/figures/eda.py
"""

import re
from pathlib import Path

import matplotlib.pyplot as plt

SURFACE, TEXT, MUTED, LINE = "#242338", "#e8e6f1", "#aeabc6", "#3b3956"

lesson = Path("src/content/lessons/du-lieu-voi-pandas.md").read_text(encoding="utf-8")
code = re.search(r"```python no-run title=\"EDA[^\n]*\n(.*?)\n```", lesson, re.S).group(1)

# Bài học chỉ dùng kiểu mặc định; màu nền tối ở đây để hình hợp với trang.
plt.rcParams.update(
    {
        "figure.facecolor": SURFACE, "axes.facecolor": SURFACE, "savefig.facecolor": SURFACE,
        "text.color": TEXT, "axes.titlecolor": TEXT, "axes.labelcolor": MUTED,
        "xtick.color": MUTED, "ytick.color": MUTED, "axes.edgecolor": LINE,
        "axes.spines.top": False, "axes.spines.right": False,
        "axes.prop_cycle": plt.cycler(color=["#3987e5"]),
        "font.size": 13, "axes.titlesize": 14,
        "svg.fonttype": "path", "svg.hashsalt": "ml-course",
    }
)
code = code.replace(
    'fig.savefig("eda.svg")',
    'fig.savefig("public/images/eda-thue-nha.svg", metadata={"Date": None})',
)
scope: dict[str, object] = {}
exec(code, scope)
print(scope["rate"].round(1).to_dict())
