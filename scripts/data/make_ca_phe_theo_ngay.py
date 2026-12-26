"""Tạo bộ dữ liệu mô phỏng về số ly bán ra mỗi ngày của một quán cà phê.

Dùng ở hai bài chuoi-thoi-gian và arima-va-du-bao-bang-ml.

Đây KHÔNG phải số liệu của quán thật. Ngày Tết và ngày lễ là ngày có thật, còn số ly, lượng mưa và
ngày khuyến mãi sinh từ công thức bên dưới cộng nhiễu. Dữ liệu cố ý có vài ngày bỏ trống và một ngày
gõ thừa số 0.

Chạy từ thư mục gốc: python scripts/data/make_ca_phe_theo_ngay.py
Ghi ra public/data/ca-phe-theo-ngay.csv.
"""

from pathlib import Path

import numpy as np
import pandas as pd

OUT = Path("public/data/ca-phe-theo-ngay.csv")
TET = ["2023-01-22", "2024-02-10", "2025-01-29"]  # mùng 1
LE = [
    "2023-01-01", "2023-04-29", "2023-04-30", "2023-05-01", "2023-09-02",
    "2024-01-01", "2024-04-18", "2024-04-30", "2024-05-01", "2024-09-02",
    "2025-01-01", "2025-04-07", "2025-04-30", "2025-05-01", "2025-09-02",
]
THU = np.array([0.93, 0.90, 0.92, 0.96, 1.07, 1.24, 1.16])  # thứ hai tới chủ nhật


def make() -> pd.DataFrame:
    rng = np.random.default_rng(7)
    day = pd.date_range("2023-01-01", "2025-12-31", freq="D")
    n = len(day)
    t = np.arange(n)

    level = 170 + 110 / (1 + np.exp(-(t - 480) / 190))  # quán đông dần rồi chững lại
    yearly = 1 + 0.13 * np.sin(2 * np.pi * (day.dayofyear.to_numpy() - 75) / 365.25)  # mùa nóng bán chạy
    wet = np.isin(day.month, [5, 6, 7, 8, 9, 10])
    rain = np.where(rng.random(n) < np.where(wet, 0.5, 0.12), rng.gamma(1.3, 14, n), 0).round(1)
    promo = rng.random(n) < 0.06
    holiday = day.isin(pd.to_datetime(LE))

    effect = np.ones(n)
    effect *= np.where(rain > 30, 0.80, np.where(rain > 10, 0.92, 1.0))
    effect *= np.where(promo, 1.35, 1.0)
    effect *= np.where(holiday, 1.25, 1.0)
    for first in pd.to_datetime(TET):
        gap = (day - first).days.to_numpy()
        effect *= np.where((gap >= -14) & (gap < -2), 1.15, 1.0)  # gặp mặt cuối năm
        effect *= np.where((gap >= 4) & (gap < 12), 0.75, 1.0)  # khách còn ở quê

    noise = np.zeros(n)
    shock = rng.normal(0, 0.055, n)
    for i in range(1, n):
        noise[i] = 0.5 * noise[i - 1] + shock[i]
    cups = np.round(level * yearly * THU[day.dayofweek] * effect * np.exp(noise))
    for first in pd.to_datetime(TET):
        gap = (day - first).days.to_numpy()
        cups[(gap >= -2) & (gap < 4)] = 0  # quán nghỉ Tết
        holiday |= (gap >= -2) & (gap < 4)

    frame = pd.DataFrame({"ngay": day, "so_ly": cups, "mua_mm": rain, "khuyen_mai": promo.astype(int), "nghi_le": holiday.astype(int)})
    frame.loc[frame["ngay"] == "2024-07-18", "so_ly"] *= 10  # gõ thừa một số 0
    lost = rng.choice(np.flatnonzero(cups > 0), 7, replace=False)
    frame.loc[lost, "so_ly"] = np.nan  # quên ghi sổ
    frame["so_ly"] = frame["so_ly"].astype("Int64")
    return frame


if __name__ == "__main__":
    make().to_csv(OUT, index=False)
