"""Hỏi hai mô hình 40 bài toán đố theo hai cách, ghi ra public/data/toan-do-tra-loi.csv.

Cần một máy chủ LLM tương thích Ollama ở cổng 11434 có qwen3:4b-instruct và qwen3:0.6b. Chạy từ thư mục gốc:

    python scripts/data/tra_loi_toan_do.py

Cột: mo_hinh, kieu (trả lời ngay hoặc nghĩ trước), cau, lan, tra_loi. Mô hình 4 tỉ tham số được hỏi một lần mỗi kiểu ở
nhiệt độ 0. Mô hình 0,6 tỉ được hỏi thêm tám lần ở nhiệt độ 0,7 cho kiểu nghĩ trước, để thử biểu quyết.
"""

import csv
import json
import re
import urllib.request

DAN = {
    "trả lời ngay": "Chỉ trả lời bằng một con số, không giải thích gì thêm.",
    "nghĩ trước": "Giải ngắn gọn từng bước. Dòng cuối ghi đúng mẫu: Đáp số: <một con số>",
}
# Chỉ dặn bằng lời thì mô hình 4 tỉ vẫn viết lời giải, nên phải ép khuôn để nó thật sự trả lời ngay
KHUON = {"type": "object", "required": ["dap_so"], "properties": {"dap_so": {"type": "integer"}}}


def hoi(mo_hinh: str, kieu: str, de: str, nhiet: float, hat: int) -> str:
    dan = DAN[kieu] + (" /no_think" if "0.6b" in mo_hinh else "")
    goi = {"model": mo_hinh, "temperature": nhiet, "seed": hat, "max_tokens": 600,
           "messages": [{"role": "system", "content": dan}, {"role": "user", "content": de}]}
    if kieu == "trả lời ngay":
        goi["response_format"] = {"type": "json_schema", "json_schema": {"name": "dap", "schema": KHUON}}
    yc = urllib.request.Request("http://localhost:11434/v1/chat/completions", json.dumps(goi).encode(),
                                {"Content-Type": "application/json"})
    with urllib.request.urlopen(yc, timeout=900) as tra:
        chu = json.load(tra)["choices"][0]["message"]["content"]
    return re.sub(r"^<think>.*?</think>\s*", "", chu, flags=re.S).strip()


def main() -> None:
    with open("public/data/toan-do.csv", encoding="utf-8") as tep:
        de = list(csv.DictReader(tep))
    with open("public/data/toan-do-tra-loi.csv", "w", encoding="utf-8", newline="") as tep:
        ghi = csv.writer(tep, lineterminator="\n")
        ghi.writerow(["mo_hinh", "kieu", "cau", "lan", "tra_loi"])
        for mo_hinh, kieu, so_lan, nhiet in (("qwen3:4b-instruct", "trả lời ngay", 1, 0), ("qwen3:4b-instruct", "nghĩ trước", 1, 0),
                                             ("qwen3:0.6b", "trả lời ngay", 1, 0), ("qwen3:0.6b", "nghĩ trước", 8, 0.7)):
            for lan in range(so_lan):
                for d in de:
                    ghi.writerow([mo_hinh, kieu, d["cau"], lan, hoi(mo_hinh, kieu, d["de_bai"], nhiet, lan)])


if __name__ == "__main__":
    main()
