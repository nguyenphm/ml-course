"""Dọn dữ liệu và tạo đặc trưng. Huấn luyện và phục vụ cùng dùng file này."""
import numpy as np
import pandas as pd

TIEN_ICH = ["máy lạnh", "ban công", "gần trường", "giờ tự do", "chỗ để xe",
            "an ninh", "gần chợ", "mới sơn"]
NHOM = ["khu", "loai", "noi_that"]
SO = ["log_dt", "dien_tich", "cach_trung_tam", "tang", "wc_rieng",
      "gac_lung", "tuoi_nha", "tang_tro", "tang_mini", "xa_nha",
      "mua_nhap_hoc"] + TIEN_ICH

# Kiểu của từng cột đầu vào. Lúc phục vụ phải ép về đúng các kiểu này.
KIEU = {
    "ngay_dang": "datetime64[us]", "khu": "str", "loai": "str",
    "dien_tich": "float64", "cach_trung_tam": "float64", "tang": "int64",
    "noi_that": "str", "wc_rieng": "int64", "gac_lung": "int64",
    "tuoi_nha": "float64", "mo_ta": "str",
}


def lam_sach(df: pd.DataFrame) -> pd.DataFrame:
    """Sửa tên khu, sửa đơn vị, bỏ tin đăng lại."""
    df = df.copy()
    df["khu"] = df["khu"].str.strip().str.title()
    df.loc[df["dien_tich"] > 500, "dien_tich"] /= 100
    df.loc[df["gia"] > 500, ["gia", "tien_coc"]] /= 1000
    giong = [c for c in df.columns if c not in ("ma_tin", "ngay_dang")]
    return df.drop_duplicates(subset=giong).reset_index(drop=True)


def dac_trung(df: pd.DataFrame) -> pd.DataFrame:
    """Từ các cột người dùng điền thành các cột mô hình đọc."""
    X = df[list(KIEU)].astype(KIEU)
    X["log_dt"] = np.log(X["dien_tich"])
    for t in TIEN_ICH:
        X[t] = X["mo_ta"].str.contains(t, regex=False).astype(int)
    X["tang_tro"] = X["tang"] * (X["loai"] == "phòng trọ")
    X["tang_mini"] = X["tang"] * (X["loai"] == "căn hộ mini")
    X["xa_nha"] = X["cach_trung_tam"] * (X["loai"] == "nhà nguyên căn")
    X["mua_nhap_hoc"] = X["ngay_dang"].dt.month.isin([8, 9]).astype(int)
    return X[SO + NHOM]
