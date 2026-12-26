"""Tạo cơ sở dữ liệu mô phỏng của một chuỗi quán cà phê, dùng cho nhóm bài SQL.

Đây KHÔNG phải dữ liệu thật: tên quán, tên khách và mọi đơn hàng đều do máy sinh ra từ các quy tắc bên dưới.
Dữ liệu cố ý có những chỗ hay gặp ở cơ sở dữ liệu thật:
- khách vãng lai (don_hang.ma_khach là NULL), khách không khai năm sinh hoặc thành phố;
- phi_giao chỉ có ở đơn giao hàng;
- giá món tăng từ ngày 1/7/2025, nên giá trong thực đơn khác giá lúc bán;
- một quán chưa mở cửa, một món chưa ai gọi, khách đăng ký rồi không mua;
- hai người khác nhau trùng cả họ tên;
- một phần khách thưa dần rồi ngừng ghé, để bài cuối có thứ mà dự đoán.

Chạy từ thư mục gốc: python scripts/data/make_quan_ca_phe.py
Ghi ra public/data/quan-ca-phe.db và src/data/database.json (mô tả các bảng để trang web hiện ra).
"""

import json
import sqlite3
from pathlib import Path

import numpy as np

DB = Path("public/data/quan-ca-phe.db")
INFO = Path("src/data/database.json")
KHACH = 400
FIRST, DAYS = np.datetime64("2025-01-01"), 365
TANG_GIA = 181                                      # ngày 1/7/2025

SCHEMA = """
CREATE TABLE cua_hang (
    ma_cua_hang      INTEGER PRIMARY KEY,
    ten              TEXT NOT NULL,
    thanh_pho        TEXT NOT NULL,
    so_ghe           INTEGER NOT NULL,
    ngay_khai_truong TEXT NOT NULL
);
CREATE TABLE mon (
    ma_mon INTEGER PRIMARY KEY,
    ten    TEXT NOT NULL UNIQUE,
    loai   TEXT NOT NULL,
    gia    INTEGER NOT NULL CHECK (gia > 0),
    calo   INTEGER
);
CREATE TABLE khach_hang (
    ma_khach         INTEGER PRIMARY KEY,
    ten              TEXT NOT NULL,
    nam_sinh         INTEGER,
    thanh_pho        TEXT,
    ngay_dang_ky     TEXT NOT NULL,
    ma_gioi_thieu    INTEGER REFERENCES khach_hang (ma_khach)
);
CREATE TABLE don_hang (
    ma_don      INTEGER PRIMARY KEY,
    ma_khach    INTEGER REFERENCES khach_hang (ma_khach),
    ma_cua_hang INTEGER NOT NULL REFERENCES cua_hang (ma_cua_hang),
    thoi_gian   TEXT NOT NULL,
    kenh        TEXT NOT NULL,
    phi_giao    INTEGER,
    trang_thai  TEXT NOT NULL
);
CREATE TABLE chi_tiet_don (
    ma_don   INTEGER NOT NULL REFERENCES don_hang (ma_don),
    ma_mon   INTEGER NOT NULL REFERENCES mon (ma_mon),
    so_luong INTEGER NOT NULL CHECK (so_luong > 0),
    don_gia  INTEGER NOT NULL,
    PRIMARY KEY (ma_don, ma_mon)
);
CREATE TABLE danh_gia (
    ma_don   INTEGER PRIMARY KEY REFERENCES don_hang (ma_don),
    so_sao   INTEGER NOT NULL CHECK (so_sao BETWEEN 1 AND 5),
    nhan_xet TEXT
);
"""

# Mô tả hiện trên trang web: (bảng, một hàng là gì, {cột: ý nghĩa})
MO_TA = [
    ("cua_hang", "Mỗi hàng là một quán trong chuỗi.", {
        "ma_cua_hang": "mã quán", "ten": "tên quán", "thanh_pho": "quán ở thành phố nào", "so_ghe": "số chỗ ngồi",
        "ngay_khai_truong": "ngày mở cửa",
    }),
    ("mon", "Mỗi hàng là một món trong thực đơn.", {
        "ma_mon": "mã món", "ten": "tên món", "loai": "cà phê, trà, đá xay hoặc bánh", "gia": "giá hiện tại, tính bằng đồng",
        "calo": "lượng calo, NULL là chưa đo",
    }),
    ("khach_hang", "Mỗi hàng là một khách đã đăng ký thành viên.", {
        "ma_khach": "mã khách", "ten": "họ tên", "nam_sinh": "năm sinh, NULL là khách không khai",
        "thanh_pho": "nơi ở, NULL là khách không khai", "ngay_dang_ky": "ngày đăng ký thành viên",
        "ma_gioi_thieu": "mã của người đã giới thiệu khách này, NULL là tự tới",
    }),
    ("don_hang", "Mỗi hàng là một đơn hàng, tức một lần khách tới quầy trả tiền.", {
        "ma_don": "mã đơn", "ma_khach": "ai mua, NULL là khách vãng lai", "ma_cua_hang": "mua ở quán nào",
        "thoi_gian": "lúc đặt đơn, dạng 2025-03-08 07:45", "kenh": "tại quán, mang đi hoặc giao hàng",
        "phi_giao": "tiền giao hàng, NULL khi không phải đơn giao", "trang_thai": "hoàn thành hoặc đã hủy",
    }),
    ("chi_tiet_don", "Mỗi hàng là một món nằm trong một đơn. Đơn có ba món khác nhau thì có ba hàng.", {
        "ma_don": "thuộc đơn nào", "ma_mon": "món gì", "so_luong": "mấy phần", "don_gia": "giá một phần tại lúc bán",
    }),
    ("danh_gia", "Mỗi hàng là lời đánh giá của khách cho một đơn. Phần lớn đơn không có đánh giá.", {
        "ma_don": "đánh giá đơn nào", "so_sao": "từ 1 tới 5 sao", "nhan_xet": "lời nhận xét, NULL là chỉ chấm sao",
    }),
]

CUA_HANG = [
    (1, "Hiên Nhà", "Hà Nội", 42, "2022-03-12"),
    (2, "Gốc Đa", "Hà Nội", 28, "2023-08-05"),
    (3, "Bến Nước", "Đà Nẵng", 36, "2023-04-29"),
    (4, "Vườn Sau", "TP.HCM", 60, "2022-11-18"),
    (5, "Cầu Gỗ", "TP.HCM", 34, "2024-06-01"),
    (6, "Đồi Chè", "Đà Lạt", 50, "2026-01-10"),
]
SUC_HUT = np.array([0.27, 0.16, 0.17, 0.26, 0.14])

# (tên, loại, giá trước 1/7, giá từ 1/7, calo, độ được ưa thích, thích vào mùa nóng)
MON = [
    ("Cà phê đen", "cà phê", 25000, 27000, 15, 10, 0.0),
    ("Cà phê sữa đá", "cà phê", 29000, 32000, 180, 22, 0.3),
    ("Bạc xỉu", "cà phê", 32000, 35000, 210, 14, 0.2),
    ("Cà phê muối", "cà phê", 35000, 35000, 240, 11, 0.1),
    ("Cold brew cam", "cà phê", 45000, 49000, 95, 5, 0.6),
    ("Latte nóng", "cà phê", 49000, 49000, 190, 6, -0.8),
    ("Trà đào cam sả", "trà", 42000, 45000, 160, 13, 0.7),
    ("Trà vải", "trà", 42000, 45000, 170, 7, 0.7),
    ("Trà sen vàng", "trà", 45000, 45000, None, 5, 0.3),
    ("Trà gừng mật ong", "trà", 38000, 38000, 110, 4, -1.2),
    ("Matcha đá xay", "đá xay", 55000, 59000, 380, 6, 0.8),
    ("Sô cô la đá xay", "đá xay", 55000, 59000, 420, 4, 0.7),
    ("Croissant bơ", "bánh", 28000, 30000, 270, 8, 0.0),
    ("Bánh mì que", "bánh", 15000, 18000, 190, 9, 0.0),
    ("Tiramisu", "bánh", 42000, 42000, None, 5, 0.0),
    ("Bánh chuối nướng", "bánh", 25000, 25000, 230, 4, -0.1),
    ("Trà ô long sữa", "trà", 48000, 48000, None, 0, 0.0),
]

HO = ["Nguyễn"] * 9 + ["Trần"] * 4 + ["Lê"] * 3 + ["Phạm"] * 3 + ["Hoàng", "Phan", "Vũ", "Võ", "Đặng", "Bùi", "Đỗ", "Hồ", "Ngô", "Dương"]
DEM = ["Thị", "Văn", "Minh", "Thu", "Đức", "Ngọc", "Quang", "Thanh", "Hoài", "Gia", "Anh", "Khánh"]
TEN = ["An", "Bình", "Châu", "Dung", "Giang", "Hà", "Hải", "Hiếu", "Hoa", "Hùng", "Hương", "Khoa", "Lan", "Linh", "Long", "Mai",
       "Nam", "Nga", "Ngân", "Nhung", "Phong", "Phúc", "Quân", "Quỳnh", "Sơn", "Tâm", "Thảo", "Trang", "Trung", "Tú", "Vy", "Yến"]
KHEN = ["Đồ uống ngon, lên nhanh", "Nhân viên dễ thương", "Chỗ ngồi yên tĩnh, hợp để làm việc", "Vị vừa miệng", "Sẽ quay lại"]
TAM = ["Cũng được", "Hơi ngọt so với mình", "Quán đông nên hơi ồn"]
CHE = ["Chờ lâu quá", "Giao tới nơi thì đá tan hết", "Làm nhầm món", "Cà phê nhạt"]


def day(index: int) -> str:
    return str(FIRST + np.timedelta64(int(index), "D"))


def customers(rng: np.random.Generator) -> list[dict]:
    """Mỗi khách có nhịp ghé quán riêng, và một ngày mà họ bắt đầu thưa dần rồi thôi hẳn (nếu có)."""
    # Khoảng 40% khách đã đăng ký từ trước năm 2025.
    joined = np.sort(np.where(rng.random(KHACH) < 0.4, rng.integers(-900, 0, KHACH), rng.integers(0, 350, KHACH)))
    names: list[str] = []
    while len(names) < KHACH:
        name = f"{rng.choice(HO)} {rng.choice(DEM)} {rng.choice(TEN)}"
        if name not in names:
            names.append(name)
    names[317] = names[41]                          # hai người khác nhau, trùng họ tên
    people = []
    for i in range(KHACH):
        home = int(rng.choice(5, p=SUC_HUT))
        rate = float(rng.gamma(1.6, 1.1)) + 0.12   # số đơn trung bình mỗi tháng
        joined_day = int(joined[i])
        # Cứ mỗi tháng có khoảng 5% khách bắt đầu bỏ quán. Người ghé thưa và người hay gặp chuyện bực thì dễ bỏ hơn.
        annoyed = float(rng.beta(1.5, 6))
        hazard = 0.05 * (1.7 if rate < 1 else 0.8) * (0.5 + 2.5 * annoyed)
        leaves = max(joined_day, 0) + 20 + float(rng.exponential(30 / hazard))
        people.append({
            "ma": i + 1, "ten": names[i], "home": home, "rate": rate, "annoyed": annoyed, "leaves": leaves,
            "nam_sinh": None if rng.random() < 0.22 else int(np.clip(round(rng.normal(1997, 7)), 1962, 2009)),
            "thanh_pho": None if rng.random() < 0.08 else (CUA_HANG[home][2] if rng.random() < 0.93 else "Hải Phòng"),
            "ngay": joined_day, "gioi_thieu": int(rng.integers(1, i + 1)) if i > 30 and rng.random() < 0.28 else None,
            "never": bool(rng.random() < 0.05),
        })
    return people


def visits(person: dict, rng: np.random.Generator) -> list[int]:
    """Các ngày khách ghé quán. Sắp bỏ quán thì khoảng cách giữa hai lần ghé dài dần ra."""
    if person["never"]:
        return []
    now, days = max(person["ngay"], 0) + float(rng.exponential(4)), []
    while now < DAYS:
        days.append(int(now))
        gap = rng.gamma(2.2, 30.4 / person["rate"] / 2.2)
        fading = np.clip((now - (person["leaves"] - 45)) / 45, 0, 1)
        now += max(1.0, gap * (1 + 2.2 * fading))
        if now > person["leaves"]:
            break
    return days


def main() -> None:
    rng = np.random.default_rng(2025)
    people = customers(rng)
    dates = FIRST + np.arange(DAYS).astype("timedelta64[D]")
    weekday = (dates.astype("datetime64[D]").view("int64") - 4) % 7      # 0 là thứ hai
    heat = np.sin(2 * np.pi * (np.arange(DAYS) - 105) / 365)             # nóng nhất vào khoảng tháng 7

    # Khách thành viên, rồi khách vãng lai: cuối tuần đông hơn, cả chuỗi đông dần lên trong năm.
    orders = [(d, p) for p in people for d in visits(p, rng)]
    crowd = 2.2 * (1 + 0.35 * (weekday >= 5)) * (1 + 0.25 * np.arange(DAYS) / DAYS)
    orders += [(d, None) for d in range(DAYS) for _ in range(rng.poisson(crowd[d]))]

    rows = []
    for d, person in orders:
        peak = rng.choice([8.0, 15.0, 20.0], p=[0.48, 0.34, 0.18])
        minute = int(np.clip(rng.normal(peak, 1.1) * 60, 6 * 60 + 30, 22 * 60 + 29))
        rows.append((f"{day(d)} {minute // 60:02d}:{minute % 60:02d}", d, minute, person))
    rows.sort(key=lambda row: (row[0], row[3]["ma"] if row[3] else 0))

    don_hang, chi_tiet, danh_gia = [], [], []
    popular = np.array([m[5] for m in MON], dtype=float)
    warm = np.array([m[6] for m in MON])
    cake = np.array([m[1] == "bánh" for m in MON])
    for ma_don, (time, d, minute, person) in enumerate(rows, start=1):
        store = person["home"] if person and rng.random() < 0.88 else int(rng.choice(5, p=SUC_HUT))
        kenh = str(rng.choice(["tại quán", "mang đi", "giao hàng"], p=[0.46, 0.33, 0.21] if person else [0.55, 0.41, 0.04]))
        phi = int(rng.choice([0, 15000, 20000, 25000], p=[0.15, 0.45, 0.28, 0.12])) if kenh == "giao hàng" else None
        cancelled = rng.random() < (0.12 if kenh == "giao hàng" else 0.025) * (1 + 1.5 * (person["annoyed"] if person else 0.2))
        don_hang.append((ma_don, person["ma"] if person else None, store + 1, time, kenh, phi, "đã hủy" if cancelled else "hoàn thành"))

        weight = popular * np.exp(0.9 * warm * heat[d]) * np.where(cake & (minute < 11 * 60), 1.7, 1.0)
        kinds = int(rng.choice([1, 2, 3, 4], p=[0.47, 0.34, 0.14, 0.05]))
        for m in sorted(rng.choice(len(MON), kinds, replace=False, p=weight / weight.sum())):
            chi_tiet.append((ma_don, int(m) + 1, int(rng.choice([1, 2, 3], p=[0.8, 0.16, 0.04])), MON[m][3 if d >= TANG_GIA else 2]))

        if not cancelled and rng.random() < (0.17 if person else 0.05):
            annoyed = person["annoyed"] if person else 0.2
            stars = int(rng.choice([1, 2, 3, 4, 5], p=(1 - annoyed) * np.array([0.02, 0.03, 0.15, 0.35, 0.45]) + annoyed * np.array([0.45, 0.35, 0.15, 0.04, 0.01])))
            words = KHEN if stars >= 4 else TAM if stars == 3 else CHE
            danh_gia.append((ma_don, stars, str(rng.choice(words)) if rng.random() < 0.55 else None))

    DB.parent.mkdir(parents=True, exist_ok=True)
    DB.unlink(missing_ok=True)
    con = sqlite3.connect(DB)
    con.executescript("PRAGMA page_size = 4096;" + SCHEMA)
    con.executemany("INSERT INTO cua_hang VALUES (?, ?, ?, ?, ?)", CUA_HANG)
    con.executemany("INSERT INTO mon VALUES (?, ?, ?, ?, ?)", [(i, m[0], m[1], m[3], m[4]) for i, m in enumerate(MON, start=1)])
    con.executemany("INSERT INTO khach_hang VALUES (?, ?, ?, ?, ?, ?)", [(p["ma"], p["ten"], p["nam_sinh"], p["thanh_pho"], day(p["ngay"]), p["gioi_thieu"]) for p in people])
    con.executemany("INSERT INTO don_hang VALUES (?, ?, ?, ?, ?, ?, ?)", don_hang)
    con.executemany("INSERT INTO chi_tiet_don VALUES (?, ?, ?, ?)", chi_tiet)
    con.executemany("INSERT INTO danh_gia VALUES (?, ?, ?)", danh_gia)
    con.commit()
    con.execute("VACUUM")

    tables = []
    for name, about, notes in MO_TA:
        info = con.execute("SELECT name, type, pk FROM pragma_table_info(?)", (name,)).fetchall()
        links = {row[0]: f"{row[1]}.{row[2]}" for row in con.execute('SELECT "from", "table", "to" FROM pragma_foreign_key_list(?)', (name,))}
        assert [column for column, _, _ in info] == list(notes), f"Mô tả của {name} không khớp với các cột."
        tables.append({
            "name": name, "about": about, "count": con.execute(f"SELECT COUNT(*) FROM {name}").fetchone()[0],
            "columns": [{"name": c, "type": t, "note": notes[c], **({"key": True} if pk else {}), **({"ref": links[c]} if c in links else {})} for c, t, pk in info],
            "sample": [list(row) for row in con.execute(f"SELECT * FROM {name} LIMIT 3")],
        })
    con.close()
    INFO.write_text(json.dumps(tables, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print({t["name"]: t["count"] for t in tables}, f"{DB.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
