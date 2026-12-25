import pandas as pd

from gia_thue.du_lieu import dac_trung, lam_sach

TIN = {
    "ma_tin": "T1", "ngay_dang": pd.Timestamp("2025-08-20"),
    "khu": "Gò Sen", "loai": "phòng trọ", "dien_tich": 20.0,
    "cach_trung_tam": 3.0, "tang": 4,
    "noi_that": None, "wc_rieng": 1, "gac_lung": 0, "tuoi_nha": None,
    "mo_ta": "máy lạnh, an ninh", "tien_coc": 3.0, "gia": 3.0,
}


def test_sua_don_vi_va_bo_tin_trung():
    df = lam_sach(pd.DataFrame([
        TIN,
        TIN | {"ma_tin": "T2", "khu": "gò sen "},           # đăng lại
        TIN | {"ma_tin": "T3", "dien_tich": 2250.0, "gia": 3500.0},
    ]))
    assert df["khu"].tolist() == ["Gò Sen", "Gò Sen"]
    assert df["dien_tich"].tolist() == [20.0, 22.5]
    assert df["gia"].tolist() == [3.0, 3.5]


def test_dac_trung_khong_dung_cot_lo_dap_an():
    X = dac_trung(pd.DataFrame([TIN]))
    assert {"gia", "tien_coc", "so_ngay_cho"}.isdisjoint(X.columns)
    hang = X.iloc[0]
    assert hang["máy lạnh"] == 1 and hang["ban công"] == 0
    assert hang["tang_tro"] == 4 and hang["tang_mini"] == 0
    assert hang["mua_nhap_hoc"] == 1
