"""Cho hai trợ lý trả lời 60 câu hỏi về sổ tay Vòng Quay, ghi ra tra-loi-vong-quay.json.

Cần một máy chủ LLM tương thích Ollama ở cổng 11434 với mô hình qwen3:4b-instruct,
và file so-tay-vecto.json do bài rag-nang-cao tạo ra. Chạy từ thư mục gốc của repo:

    python scripts/data/tra_loi_vong_quay.py

Trợ lý cũ: lấy một mục đứng đầu theo BM25, lời dặn sơ sài.
Trợ lý mới: trộn BM25 với tìm theo nghĩa, lấy bốn mục, dặn trích mã mục và được phép nói không biết.
Cột nhan (đúng hay sai, sai vì đâu) không sinh ra ở đây mà được ghi tay trong nhan-vong-quay.csv.
"""

import base64
import json
import re
import urllib.request
from collections import Counter
from pathlib import Path

import numpy as np

DATA = Path("public/data")
DAN_CU = "Trả lời câu hỏi của khách dựa vào đoạn văn."
DAN_MOI = """Bạn là trợ lý của tiệm xe đạp Vòng Quay. Chỉ dùng thông tin trong các mục sổ tay được đưa.
- Trả lời thẳng vào câu hỏi, từ một đến ba câu. Cần tính toán thì viết phép tính.
- Cuối câu trả lời ghi mã các mục đã dùng trong ngoặc vuông, ví dụ [CH-01].
- Nếu các mục không có thông tin để trả lời thì viết đúng một câu: Sổ tay không có thông tin."""


def doc(ten: str):
    return json.loads((DATA / f"{ten}.json").read_text("utf-8"))


def tu(chu: str) -> list[str]:
    return re.findall(r"\w+", chu.lower())


so_tay, hoi, tep = doc("so-tay-vong-quay"), doc("cau-hoi-vong-quay"), doc("so-tay-vecto")
tui = [Counter(tu(f"{m['chuong']} {m['tieu_de']} {m['noi_dung']}")) for m in so_tay]
dai = np.array([sum(t.values()) for t in tui])


def bm25(cau: str, k1: float = 1.5, b: float = 0.75) -> np.ndarray:
    diem = np.zeros(len(tui))
    for w in set(tu(cau)):
        f = np.array([t[w] for t in tui])
        co = np.count_nonzero(f)
        idf = np.log(1 + (len(tui) - co + 0.5) / (co + 0.5))
        diem += idf * f * (k1 + 1) / (f + k1 * (1 - b + b * dai / dai.mean()))
    return diem


def vecto(ten: str) -> np.ndarray:
    A = np.frombuffer(base64.b64decode(tep[ten]), dtype=np.int8).reshape(-1, 256).astype(float)
    return A / np.linalg.norm(A, axis=1, keepdims=True)


def hang(d: np.ndarray) -> np.ndarray:
    return np.argsort(np.argsort(-d))


def goi_llm(dan: str, noi_dung: str) -> str:
    goi = {"model": "qwen3:4b-instruct", "temperature": 0, "max_tokens": 300,
           "messages": [{"role": "system", "content": dan}, {"role": "user", "content": noi_dung}]}
    yc = urllib.request.Request("http://localhost:11434/v1/chat/completions", json.dumps(goi).encode(),
                                {"Content-Type": "application/json"})
    with urllib.request.urlopen(yc, timeout=900) as tra:
        return json.load(tra)["choices"][0]["message"]["content"].strip()


def main() -> None:
    nghia = vecto("cau_hoi") @ vecto("co_tieu_de").T
    ra = []
    for i, c in enumerate(hoi):
        d = bm25(c["cau_hoi"])
        cu = [int(d.argmax())]
        tron = 1 / (60 + hang(d)) + 1 / (60 + hang(nghia[i]))
        moi = [int(j) for j in np.argsort(-tron)[:4]]
        dong = {"cau_hoi": c["cau_hoi"], "loai": c["loai"], "dap_an": c["dap_an"]}
        for ten, chon, dan in (("cu", cu, DAN_CU), ("moi", moi, DAN_MOI)):
            if ten == "cu":
                doan = "Đoạn văn: " + so_tay[chon[0]]["noi_dung"]
            else:
                doan = "\n".join(f"[{so_tay[j]['ma']}] {so_tay[j]['tieu_de']}. {so_tay[j]['noi_dung']}" for j in chon)
            dong[ten] = {"muc": [so_tay[j]["ma"] for j in chon],
                         "tra_loi": goi_llm(dan, f"{doan}\n\nCâu hỏi: {c['cau_hoi']}")}
        ra.append(dong)
        print(i, dong["cau_hoi"], "|", dong["cu"]["tra_loi"][:60], "|", dong["moi"]["tra_loi"][:60], flush=True)
        (DATA / "tra-loi-vong-quay.json").write_text(json.dumps(ra, ensure_ascii=False, indent=1) + "\n", "utf-8")


if __name__ == "__main__":
    main()
