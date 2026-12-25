import pytest
from fastapi.testclient import TestClient

from gia_thue.app import app

PHONG = {"khu": "Gò Sen", "loai": "phòng trọ", "cach_trung_tam": 3.0,
         "dien_tich": 22.0, "tang": 1, "noi_that": "cơ bản"}


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:                # "with" để lifespan được chạy
        yield c


def goi_y(client, **doi) -> dict:
    r = client.post("/goi-y", json=PHONG | doi)
    assert r.status_code == 200, r.text
    return r.json()


def test_gia_hop_ly(client):
    kq = goi_y(client)
    assert kq["thap"] < kq["gia"] < kq["cao"]
    assert 1 < kq["gia"] < 10


def test_phong_rong_hon_thi_dat_hon(client):
    assert goi_y(client, dien_tich=40)["gia"] > goi_y(client)["gia"]


@pytest.mark.parametrize("doi", [{"khu": "Khu Chưa Có"}, {"dien_tich": None},
                                 {"noi_that": None}, {"mo_ta": "🙂 (đẹp*"}])
def test_khong_sap_khi_dau_vao_la(client, doi):
    assert goi_y(client, **doi)["gia"] > 0


@pytest.mark.parametrize("doi", [{"dien_tich": -5}, {"loai": "lâu đài"},
                                 {"cach_trung_tam": "xa"}])
def test_tu_choi_dau_vao_sai(client, doi):
    assert client.post("/goi-y", json=PHONG | doi).status_code == 422
