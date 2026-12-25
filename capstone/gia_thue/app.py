"""Dịch vụ gợi ý giá thuê.

Chạy: uvicorn gia_thue.app:app --reload
Rồi mở http://localhost:8000/docs để bấm thử.
"""
import json
import logging
import sys
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import datetime
from typing import Literal

import joblib
import pandas as pd
from fastapi import FastAPI, Request
from pydantic import BaseModel, Field

from gia_thue.du_lieu import dac_trung
from gia_thue.train import MO_HINH

# Dùng logging chứ không dùng print: nhiều luồng cùng print thì hai dòng
# có thể dính vào nhau và không đọc lại được nữa.
nhat_ky = logging.getLogger("yeu-cau")
nhat_ky.setLevel(logging.INFO)
nhat_ky.addHandler(logging.StreamHandler(sys.stdout))


class Tin(BaseModel):
    """Những gì chủ nhà điền. Sai kiểu hay sai khoảng thì bị từ chối ngay."""
    khu: str = Field(min_length=1, max_length=50)
    loai: Literal["phòng trọ", "căn hộ mini", "nhà nguyên căn"]
    cach_trung_tam: float = Field(ge=0, le=50)
    dien_tich: float | None = Field(default=None, ge=4, le=500)
    tang: int = Field(default=0, ge=0, le=50)
    noi_that: Literal["trống", "cơ bản", "đầy đủ"] | None = None
    wc_rieng: bool = True
    gac_lung: bool = False
    tuoi_nha: float | None = Field(default=None, ge=0, le=150)
    mo_ta: str = Field(default="", max_length=500)


class GoiY(BaseModel):
    gia: float
    thap: float
    cao: float
    phien_ban: str


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    app.state.goi = joblib.load(MO_HINH)      # chỉ nạp một lần lúc khởi động
    yield


app = FastAPI(title="Gợi ý giá thuê", lifespan=lifespan)


@app.get("/health")
def health(request: Request) -> dict[str, str]:
    return {"phien_ban": request.app.state.goi["phien_ban"]}


@app.post("/goi-y")
def goi_y(tin: Tin, request: Request) -> GoiY:
    goi, luc = request.app.state.goi, datetime.now()
    hang = tin.model_dump() | {"ngay_dang": luc}
    gia = float(goi["mo_hinh"].predict(dac_trung(pd.DataFrame([hang])))[0])
    # Mỗi yêu cầu một dòng JSON, để sau này còn biết người dùng gửi gì
    ghi = tin.model_dump() | {"luc": luc.isoformat(), "gia": round(gia, 2),
                              "phien_ban": goi["phien_ban"]}
    nhat_ky.info(json.dumps(ghi, ensure_ascii=False))
    thap, cao = goi["khoang"]
    return GoiY(gia=round(gia, 1), thap=round(gia * thap, 1),
                cao=round(gia * cao, 1), phien_ban=goi["phien_ban"])
