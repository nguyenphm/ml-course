"""Đo độ trễ khi nhiều người gọi cùng lúc. Chạy server trước đã.

Chạy: python tai_thu.py http://localhost:8000
"""
import sys
import time
from concurrent.futures import ThreadPoolExecutor

import httpx2 as httpx
import numpy as np

PHONG = {"khu": "Gò Sen", "loai": "phòng trọ", "cach_trung_tam": 3.0,
         "dien_tich": 22.0}
SO_LAN, CUNG_LUC = 500, 8

with httpx.Client(base_url=sys.argv[1], timeout=10) as client:
    def goi(_: int) -> tuple[float, bool]:
        dau = time.perf_counter()
        ok = client.post("/goi-y", json=PHONG).status_code == 200
        return (time.perf_counter() - dau) * 1000, ok

    goi(0)                                    # lần đầu luôn chậm, bỏ qua
    dau = time.perf_counter()
    with ThreadPoolExecutor(CUNG_LUC) as ex:
        ms, ok = zip(*ex.map(goi, range(SO_LAN)))
    giay = time.perf_counter() - dau

p50, p95, p99 = np.percentile(ms, [50, 95, 99])
print(f"{SO_LAN / giay:.0f} yêu cầu/giây, lỗi {ok.count(False)}")
print(f"p50 {p50:.0f} ms, p95 {p95:.0f} ms, p99 {p99:.0f} ms")
