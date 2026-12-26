"""Tạo bộ dữ liệu mô phỏng về khách chấm sao cho quán ăn, dùng ở bài he-goi-y.

Đây KHÔNG phải quán thật hay khách thật: tên quán ghép từ vài danh sách ngắn, số sao sinh từ sở
thích ẩn của từng khách cộng nhiễu. Khách hay tới quán hợp gu, nên các ô trống không trống ngẫu
nhiên. Đó cũng là điều hay gặp ở dữ liệu thật.

Chạy từ thư mục gốc: python scripts/data/make_danh_gia.py
Ghi ra public/data/quan-an.csv và public/data/danh-gia.csv.
"""

from pathlib import Path

import numpy as np
import pandas as pd

OUT = Path("public/data")
KHACH = 600

# Loại quán: (các tên món, mức giá trung bình, vị trí trên năm trục sở thích ẩn)
# Trục: món nước nóng, nhiều thịt, ngọt, món nước ngoài, thanh đạm
LOAI = {
    "phở và bún": (["Phở", "Bún bò", "Bún riêu", "Hủ tiếu", "Mì quảng"], 1.6, [1.3, 0.4, -0.4, -0.7, 0.2]),
    "cơm": (["Cơm tấm", "Cơm gà", "Cơm niêu", "Cơm nhà"], 1.6, [-0.2, 0.7, -0.4, -0.7, 0.3]),
    "đồ nướng": (["Bò nướng", "Nướng than", "Lẩu nướng", "Sườn nướng"], 3.0, [0.2, 1.5, -0.3, 0.1, -0.9]),
    "hải sản": (["Ốc", "Hải sản", "Cua", "Lẩu cá"], 3.0, [0.5, 0.2, -0.3, -0.3, 0.3]),
    "chay": (["Chay", "Cơm chay", "Bếp chay"], 1.8, [0.2, -1.5, 0.1, -0.2, 1.4]),
    "trà sữa và bánh": (["Trà sữa", "Tiệm bánh", "Chè", "Kem"], 1.5, [-0.8, -0.6, 1.6, 0.3, -0.2]),
    "gà rán và pizza": (["Gà rán", "Pizza", "Burger"], 2.4, [-0.8, 0.8, 0.5, 1.1, -1.0]),
    "món Nhật và Hàn": (["Sushi", "Mì cay", "Tokbokki", "Cơm trộn"], 2.8, [0.2, 0.2, 0.2, 1.4, 0.3]),
}
CHU = ["Cô Ba", "Bà Tám", "Ông Tư", "Chị Hai", "Anh Sáu", "O Lan", "Dì Bảy", "Chú Năm", "Hẻm 12", "Góc Phố", "Bờ Kè", "Cây Bàng", "Chợ Cũ", "Nhà Ga", "Đêm"]


def make() -> tuple[pd.DataFrame, pd.DataFrame]:
    rng = np.random.default_rng(11)
    rows, taste = [], []
    for loai, (mon, gia, vec) in LOAI.items():
        for chu in rng.permutation(CHU):
            rows.append((f"{rng.choice(mon)} {chu}", loai, int(np.clip(round(gia + rng.normal(0, 0.6)), 1, 4))))
            taste.append(np.array(vec) + rng.normal(0, 0.3, 5))
    order = rng.permutation(len(rows))
    shops = pd.DataFrame([rows[i] for i in order], columns=["ten", "loai", "muc_gia"])
    shops.insert(0, "quan", range(len(shops)))
    Q = np.column_stack([np.array(taste)[order], (shops["muc_gia"] - 2.2) * 0.7])

    m = len(shops)
    P = rng.normal(0, 1, (KHACH, 6)) * [0.42, 0.42, 0.42, 0.42, 0.42, 0.45]
    P[:, 5] -= 0.15  # đa số thích rẻ
    like = P @ Q.T
    quality, mood = rng.normal(0, 0.35, m), rng.normal(0, 0.35, KHACH)
    stars = np.clip(np.round(3.5 + quality + mood[:, None] + like + rng.normal(0, 0.55, like.shape)), 1, 5).astype(int)
    fame = 1.1 * rng.normal(0, 1, m) + 0.8 * quality
    visits = []
    for u in range(KHACH):
        weight = np.exp(fame + 1.1 * like[u])
        count = int(np.clip(rng.lognormal(2.75, 0.45), 8, 50))
        chosen = rng.choice(m, count, replace=False, p=weight / weight.sum())
        day = np.sort(rng.integers(0, 365, count))
        visits += [(u, i, stars[u, i], d) for i, d in zip(chosen, day)]
    log = pd.DataFrame(visits, columns=["khach", "quan", "sao", "ngay"])
    log["ngay"] = (pd.Timestamp("2025-01-01") + pd.to_timedelta(log["ngay"], unit="D")).dt.strftime("%Y-%m-%d")
    return shops, log.sort_values(["ngay", "khach", "quan"], ignore_index=True)


if __name__ == "__main__":
    shops, log = make()
    shops.to_csv(OUT / "quan-an.csv", index=False)
    log.to_csv(OUT / "danh-gia.csv", index=False)
