"""So những gì người dùng gửi với dữ liệu huấn luyện.

Chạy: python -m gia_thue.giam_sat yeu-cau.jsonl
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

from gia_thue.du_lieu import lam_sach
from gia_thue.train import DU_LIEU, TU_NGAY_THI

NGUONG = 0.25                       # PSI trên mức này là đã đổi đáng kể


def psi(goc: pd.Series, moi: pd.Series, so_khoang: int = 5) -> float:
    """Cột số thì chia khoảng theo phân vị của dữ liệu gốc."""
    if pd.api.types.is_numeric_dtype(goc):
        moc = np.unique(goc.quantile(np.arange(1, so_khoang) / so_khoang))
        goc = pd.Series(np.searchsorted(moc, goc.dropna(), side="right"))
        moi = pd.Series(np.searchsorted(moc, moi.dropna(), side="right"))
    e = goc.value_counts(normalize=True)
    a = moi.value_counts(normalize=True)
    e, a = e.align(a, fill_value=0)
    e, a = e.clip(lower=1e-3), a.clip(lower=1e-3)
    return float(((a - e) * np.log(a / e)).sum())


def doc_nhat_ky(duong_dan: str) -> pd.DataFrame:
    tho = Path(duong_dan).read_bytes()
    # PowerShell 5 ghi file bằng UTF-16, các shell khác bằng UTF-8
    chu = tho.decode("utf-16" if tho[:2] == b"\xff\xfe" else "utf-8")
    # Nhật ký của server có lẫn các dòng khác, chỉ lấy dòng JSON
    dong = [json.loads(d) for d in chu.splitlines() if d.startswith("{")]
    return pd.DataFrame(dong)


def bao_cao(goc: pd.DataFrame, moi: pd.DataFrame) -> dict[str, float]:
    cot = ["dien_tich", "cach_trung_tam", "tang", "loai"]
    kq = {c: round(psi(goc[c], moi[c]), 2) for c in cot}
    kq["khu_la"] = round(float((~moi["khu"].isin(goc["khu"])).mean()), 2)
    return kq


if __name__ == "__main__":
    goc = lam_sach(pd.read_csv(DU_LIEU, parse_dates=["ngay_dang"]))
    goc = goc[goc["ngay_dang"] < TU_NGAY_THI]       # chỉ phần mô hình đã học
    moi = doc_nhat_ky(sys.argv[1])
    kq = bao_cao(goc, moi)
    print(len(moi), "yêu cầu:", kq)
    canh_bao = [c for c, v in kq.items() if v > NGUONG]
    if canh_bao:
        sys.exit(f"Cần xem lại các cột: {', '.join(canh_bao)}")
