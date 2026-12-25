"""Tạo bộ dữ liệu mô phỏng về tin cho thuê nhà.

Dùng ở bài dac-trung-va-du-lieu-bang, bài du-an-du-lieu-bang và trang Notebook.

Đây KHÔNG phải giá thuê thật: các khu là tên đặt ra, giá sinh từ công thức bên dưới cộng nhiễu.
Dữ liệu cố ý có những chỗ bẩn hay gặp ở tin đăng thật: ô trống, tin đăng lại, nhầm đơn vị,
tên khu viết không thống nhất, và hai cột làm lộ đáp án (tien_coc, so_ngay_cho).

Chạy từ thư mục gốc: python scripts/data/make_nha_tro.py
Ghi ra public/data/nha-tro.csv, public/data/nha-tro-sach.csv và bản dùng cho
dự án tổng kết: capstone/data/nha-tro.csv.
"""

from pathlib import Path

import numpy as np
import pandas as pd

OUT = Path("public/data")
CAPSTONE = Path("capstone/data")
N = 1200

# (tên khu, cách trung tâm trung bình (km), mức đắt rẻ riêng của khu so với khoảng cách)
KHU = [
    ("Bến Đá", 1.2, 0.10), ("Chợ Cũ", 1.6, 0.02), ("Hàng Me", 1.9, 0.16), ("Cầu Mới", 2.6, -0.04),
    ("Gò Sen", 3.1, 0.12), ("An Lạc", 3.4, -0.02), ("Vườn Dừa", 3.9, 0.05), ("Nhà Ga", 4.2, -0.12),
    ("Đồi Thông", 4.6, 0.20), ("Bình Phước", 5.1, -0.05), ("Lò Gốm", 5.4, -0.10), ("Tân Kiểng", 5.9, 0.06),
    ("Hồ Bơi", 6.3, 0.14), ("Rạch Cát", 6.8, -0.08), ("Xóm Chài", 7.2, -0.14), ("Đại Học", 7.7, 0.24),
    ("Phú Mỹ", 8.4, 0.18), ("Cây Gòn", 9.1, -0.06), ("Kho Bạc", 9.7, -0.10), ("Suối Mơ", 10.6, 0.02),
    ("Bàu Sen", 11.5, -0.09), ("Khu Công Nghệ", 12.4, 0.16), ("Đồng Trong", 13.6, -0.12), ("Bến Phà", 15.0, -0.15),
]
LOAI = ["phòng trọ", "căn hộ mini", "nhà nguyên căn"]
NOI_THAT = ["trống", "cơ bản", "đầy đủ"]
TIEN_ICH = {
    "máy lạnh": 0.055, "ban công": 0.03, "gần trường": 0.03, "giờ tự do": 0.02,
    "chỗ để xe": 0.0, "an ninh": 0.0, "gần chợ": 0.01, "mới sơn": 0.015,
}


def make() -> pd.DataFrame:
    rng = np.random.default_rng(2025)
    khu = rng.choice(len(KHU), N, p=np.linspace(1.4, 0.6, len(KHU)) / len(KHU))
    loai = rng.choice(3, N, p=[0.58, 0.32, 0.10])
    log_area = np.array([3.0, 3.55, 4.35])[loai] + rng.normal(0, [0.24, 0.24, 0.28], (N, 3))[np.arange(N), loai]
    area = np.round(np.exp(log_area), 1)
    distance = np.round(np.clip(np.array([k[1] for k in KHU])[khu] + rng.normal(0, 0.5, N), 0.3, None), 1)
    furniture = np.array([rng.choice(3, p=p) for p in np.array([[0.5, 0.4, 0.1], [0.1, 0.4, 0.5], [0.4, 0.35, 0.25]])[loai]])
    floor = np.where(loai == 2, 0, rng.integers(0, np.where(loai == 1, 11, 6)))
    private_wc = np.where(loai == 0, rng.random(N) < 0.6, True).astype(int)
    loft = np.where(loai == 0, rng.random(N) < 0.35, False).astype(int)
    age = rng.integers(0, 26, N)
    day = np.sort(rng.integers(0, 349, N))
    names = list(TIEN_ICH)
    extras = [sorted(rng.choice(len(names), rng.integers(1, 4), replace=False)) for _ in range(N)]

    # Giá: diện tích gấp đôi thì giá tăng khoảng 1,5 lần; tầng cao làm phòng trọ rẻ đi (không thang máy)
    # nhưng làm căn hộ mini đắt lên; tháng 8 và 9 đắt hơn vì sinh viên nhập học.
    month = pd.to_datetime("2025-01-01") + pd.to_timedelta(day, unit="D")
    log_price = (
        -0.80
        + 0.60 * np.log(area)
        + np.array([0.0, 0.17, 0.22])[loai]
        - 0.036 * distance * np.array([1.0, 1.0, 0.5])[loai]
        + np.array([k[2] for k in KHU])[khu]
        + np.array([0.0, 0.07, 0.19])[furniture]
        + 0.10 * private_wc
        + 0.05 * loft
        - 0.007 * age
        + floor * np.array([-0.022, 0.009, 0.0])[loai]
        + 0.07 * day / 365
        + 0.06 * np.isin(month.month, (8, 9))
        + np.array([sum(TIEN_ICH[names[i]] for i in e) for e in extras])
    )
    noise = rng.normal(0, 0.075, N)
    price = np.round(np.exp(log_price + noise), 1)

    df = pd.DataFrame({
        "ngay_dang": month.strftime("%Y-%m-%d"),
        "khu": [KHU[k][0] for k in khu],
        "loai": [LOAI[i] for i in loai],
        "dien_tich": area,
        "cach_trung_tam": distance,
        "tang": floor,
        "noi_that": [NOI_THAT[i] for i in furniture],
        "wc_rieng": private_wc,
        "gac_lung": loft,
        "tuoi_nha": age.astype(float),
        "mo_ta": [", ".join(names[i] for i in e) for e in extras],
        # Đăng giá cao hơn mức hợp lý thì lâu có người thuê. Con số này chỉ biết sau khi đã cho thuê xong.
        "so_ngay_cho": np.maximum(1, np.round(12 + 90 * noise + rng.normal(0, 4, N))).astype(int),
        "tien_coc": np.round(price * rng.choice([1, 2], N, p=[0.88, 0.12]), 1),
        "gia": price,
    })

    # Người đăng hay bỏ trống nội thất khi nhà không có gì; tuổi nhà thì thiếu ngẫu nhiên.
    df.loc[rng.random(N) < np.where(furniture == 0, 0.30, 0.04), "noi_that"] = None
    df.loc[rng.random(N) < 0.18, "tuoi_nha"] = np.nan
    df.loc[rng.random(N) < 0.03, "dien_tich"] = np.nan

    # Tin đăng lại: chép nguyên tin cũ, đổi ngày.
    again = df.iloc[np.sort(rng.choice(N, 45, replace=False))].copy()
    later = pd.to_datetime(again["ngay_dang"]) + pd.to_timedelta(rng.integers(3, 25, 45), unit="D")
    again["ngay_dang"] = later.clip(upper=pd.Timestamp("2025-12-15")).dt.strftime("%Y-%m-%d")

    # Nhầm đơn vị, chọn trong những dòng không bị đăng lại.
    single = rng.permutation(np.setdiff1d(np.arange(N), again.index))
    wrong_area = [i for i in single if df.loc[i, "dien_tich"] == df.loc[i, "dien_tich"]][:8]
    wrong_price = [i for i in single if i not in wrong_area][:6]
    df.loc[wrong_area, "dien_tich"] *= 100                      # gõ 2250 thay vì 22.50
    df.loc[wrong_price, ["gia", "tien_coc"]] *= 1000            # ghi theo nghìn đồng
    messy = rng.random(N) < 0.05
    df.loc[messy, "khu"] = [k.lower() if i % 2 else k + " " for i, k in enumerate(df.loc[messy, "khu"])]

    df = pd.concat([df, again]).sort_values("ngay_dang", kind="stable").reset_index(drop=True)
    df.insert(0, "ma_tin", [f"T{i:04d}" for i in range(1, len(df) + 1)])
    return df.round({"dien_tich": 1, "gia": 1, "tien_coc": 1})


def clean(df: pd.DataFrame) -> pd.DataFrame:
    """Đúng các bước làm sạch trong bài du-an-du-lieu-bang."""
    df = df.copy()
    df["khu"] = df["khu"].str.strip().str.title()
    df.loc[df["dien_tich"] > 500, "dien_tich"] /= 100
    df.loc[df["gia"] > 500, ["gia", "tien_coc"]] /= 1000
    giong = [c for c in df.columns if c not in ("ma_tin", "ngay_dang")]
    return df.drop_duplicates(subset=giong, keep="first").reset_index(drop=True)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    raw = make()
    raw.to_csv(OUT / "nha-tro.csv", index=False)
    CAPSTONE.mkdir(parents=True, exist_ok=True)
    raw.to_csv(CAPSTONE / "nha-tro.csv", index=False)
    clean(raw).to_csv(OUT / "nha-tro-sach.csv", index=False)
    print(raw.shape, clean(raw).shape)
