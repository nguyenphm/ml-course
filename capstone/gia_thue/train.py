"""Huấn luyện, chấm điểm, và chỉ lưu mô hình khi đạt tiêu chí.

Chạy: python -m gia_thue.train
"""
import hashlib
import json
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer, TransformedTargetRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from gia_thue.du_lieu import NHOM, SO, dac_trung, lam_sach

DU_LIEU = Path("data/nha-tro.csv")
MO_HINH = Path("models/gia-thue.joblib")
TU_NGAY_THI = "2025-10-01"
MUC_TIEU = 0.80                     # tỉ lệ tin lệch không quá 15%


def tao_mo_hinh() -> TransformedTargetRegressor:
    dien = SimpleImputer(strategy="median", add_indicator=True)
    xu_ly = ColumnTransformer([
        ("so", make_pipeline(dien, StandardScaler()), SO),
        ("nhom", OneHotEncoder(handle_unknown="ignore"), NHOM),
    ])
    return TransformedTargetRegressor(
        make_pipeline(xu_ly, Ridge(1.0)), func=np.log, inverse_func=np.exp
    )


def ti_le_dat(y: np.ndarray, doan: np.ndarray) -> float:
    return float((np.abs(doan / y - 1) <= 0.15).mean())


def phien_ban() -> str:
    """Đổi dữ liệu hoặc đổi code huấn luyện thì mã này đổi theo."""
    ma = hashlib.sha256(DU_LIEU.read_bytes())
    for ten in ("du_lieu.py", "train.py"):
        ma.update((Path(__file__).parent / ten).read_bytes())
    return ma.hexdigest()[:8]


def main() -> None:
    df = lam_sach(pd.read_csv(DU_LIEU, parse_dates=["ngay_dang"]))
    hoc = df[df["ngay_dang"] < TU_NGAY_THI]
    thi = df[df["ngay_dang"] >= TU_NGAY_THI]
    m = tao_mo_hinh().fit(dac_trung(hoc), hoc["gia"])
    y, doan = thi["gia"].to_numpy(), m.predict(dac_trung(thi))

    ket_qua = {
        "phien_ban": phien_ban(),
        "so_tin_hoc": len(hoc),
        "so_tin_thi": len(thi),
        "mae": round(float(np.abs(doan - y).mean()), 3),
        "ti_le_dat": round(ti_le_dat(y, doan), 3),
    }
    print(json.dumps(ket_qua, ensure_ascii=False, indent=2))
    if ket_qua["ti_le_dat"] < MUC_TIEU:
        sys.exit("Chưa đạt tiêu chí nên không lưu mô hình.")

    MO_HINH.parent.mkdir(exist_ok=True)
    khoang = np.quantile(y / doan, [0.1, 0.9]).tolist()
    joblib.dump({"mo_hinh": m, "khoang": khoang, **ket_qua}, MO_HINH)


if __name__ == "__main__":
    main()
