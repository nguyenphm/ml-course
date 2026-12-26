"""Vẽ tờ hóa đơn giả tưởng của tiệm Vòng Quay cho bài vit-clip-da-phuong-thuc.

Ghi public/images/hoa-don-vong-quay.jpg. Cần Pillow và matplotlib (để lấy font DejaVu có đủ dấu tiếng Việt):

    python scripts/data/hoa_don.py
"""

from pathlib import Path

import matplotlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONT = Path(matplotlib.get_data_path()) / "fonts" / "ttf"
DONG = [("Thay má phanh trước", 1, 120_000), ("Săm 26 inch", 2, 180_000), ("Cân vành sau", 1, 80_000),
        ("Dầu xích", 1, 65_000)]


def tien(n: int) -> str:
    return f"{n:,}".replace(",", ".")


def main() -> None:
    chu = ImageFont.truetype(FONT / "DejaVuSans.ttf", 22)
    dam = ImageFont.truetype(FONT / "DejaVuSans-Bold.ttf", 26)
    anh = Image.new("RGB", (640, 620), (250, 247, 240))
    ve = ImageDraw.Draw(anh)
    ve.text((320, 34), "TIỆM XE ĐẠP VÒNG QUAY", font=dam, fill=(30, 30, 40), anchor="mt")
    ve.text((320, 74), "Chi nhánh Huế", font=chu, fill=(30, 30, 40), anchor="mt")
    ve.text((40, 122), "Số HĐ: 0417", font=chu, fill=(30, 30, 40))
    ve.text((600, 122), "24/12/2026", font=chu, fill=(30, 30, 40), anchor="ra")
    y = 172
    ve.line((40, y - 10, 600, y - 10), fill=(120, 120, 130), width=2)
    for ten, sl, thanh in DONG:
        ve.text((40, y), ten, font=chu, fill=(30, 30, 40))
        ve.text((400, y), str(sl), font=chu, fill=(30, 30, 40), anchor="ra")
        ve.text((600, y), tien(thanh), font=chu, fill=(30, 30, 40), anchor="ra")
        y += 42
    ve.line((40, y + 2, 600, y + 2), fill=(120, 120, 130), width=2)
    tong = sum(t for *_, t in DONG)
    for ten, so, f in (("Cộng", tong, chu), ("Giảm thành viên 10%", -tong // 10, chu), ("PHẢI TRẢ", tong * 9 // 10, dam)):
        y += 22 if ten == "Cộng" else 44
        ve.text((40, y), ten, font=f, fill=(30, 30, 40))
        ve.text((600, y), tien(so), font=f, fill=(30, 30, 40), anchor="ra")
    ve.text((40, y + 62), "Khách: Lan    Thợ: Tín", font=chu, fill=(30, 30, 40))
    ve.text((320, y + 120), "Cảm ơn quý khách!", font=chu, fill=(90, 90, 100), anchor="mt")
    # Nghiêng nhẹ, nhòe và thêm hạt cho giống ảnh chụp bằng điện thoại
    anh = anh.rotate(1.6, resample=Image.Resampling.BICUBIC, expand=True, fillcolor=(96, 84, 72))
    anh = anh.filter(ImageFilter.GaussianBlur(0.7))
    hat = np.random.default_rng(0).normal(0, 7, (*anh.size[::-1], 1))
    anh = Image.fromarray(np.clip(np.asarray(anh) + hat, 0, 255).astype(np.uint8))
    anh.save("public/images/hoa-don-vong-quay.jpg", quality=82, optimize=True)


if __name__ == "__main__":
    main()
