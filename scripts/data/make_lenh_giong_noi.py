"""Trích 1.200 đoạn ghi âm từ bộ Speech Commands, dùng ở bài am-thanh-va-giong-noi.

Đây là giọng người thật: Speech Commands v0.01 của Pete Warden (Google), giấy phép CC BY 4.0. Script đọc bản
rút gọn mini_speech_commands của TensorFlow, tải về và giải nén trước:

    https://storage.googleapis.com/download.tensorflow.org/data/mini_speech_commands.zip

Chạy từ thư mục gốc, kèm đường dẫn tới thư mục vừa giải nén:

    python scripts/data/make_lenh_giong_noi.py duong/dan/mini_speech_commands

Ghi ra public/data/lenh-giong-noi.json gồm:
- pho: bảng log-mel của 1.200 đoạn, mỗi đoạn 24 x 24, làm tròn thành số nguyên 8 bit;
- nhan, nguoi: từ được nói và số thứ tự người nói của từng đoạn;
- song: sóng âm gốc của 8 đoạn, hai đoạn cho mỗi từ, chọn từ phần kiểm tra và được SVM trong bài nghe đúng.
"""

import base64
import json
import sys
import wave
import zlib
from pathlib import Path

import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

OUT = Path("public/data/lenh-giong-noi.json")
SR = 16_000
WORDS = ["go", "stop", "left", "right"]
PER_WORD = 300


def read(path: Path) -> np.ndarray:
    """Một giây sóng âm, đoạn nào ngắn hơn thì thêm im lặng vào cuối."""
    with wave.open(str(path)) as w:
        assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (SR, 1, 2)
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16)
    return np.pad(x, (0, max(0, SR - len(x))))[:SR]


def mel_filters(n_fft: int, bands: int) -> np.ndarray:
    mel = np.linspace(2595 * np.log10(1 + 60 / 700), 2595 * np.log10(1 + 7600 / 700), bands + 2)
    edge = 700 * (10 ** (mel / 2595) - 1)[:, None]
    f = np.arange(n_fft // 2 + 1) * SR / n_fft
    rise, fall = (f - edge[:-2]) / (edge[1:-1] - edge[:-2]), (edge[2:] - f) / (edge[2:] - edge[1:-1])
    return np.clip(np.minimum(rise, fall), 0, None)


def log_mel(x: np.ndarray, n_fft: int = 1024, hop: int = 640, bands: int = 24) -> np.ndarray:
    frames = (x / 32768)[np.arange(0, SR - n_fft + 1, hop)[:, None] + np.arange(n_fft)]
    power = np.abs(np.fft.rfft(frames * np.hanning(n_fft))) ** 2
    return np.log(power @ mel_filters(n_fft, bands).T + 1e-6)


def pack(a: np.ndarray) -> str:
    return base64.b64encode(zlib.compress(a.tobytes(), 9)).decode()


def main(folder: Path) -> None:
    files = [(k, p) for k, word in enumerate(WORDS) for p in sorted((folder / word).glob("*.wav"))]
    label = np.array([k for k, _ in files])
    rng = np.random.default_rng(3)
    chosen = np.concatenate([rng.permutation(np.flatnonzero(label == k))[:PER_WORD] for k in range(len(WORDS))])
    rng.shuffle(chosen)

    y = label[chosen]
    clips = [read(files[i][1]) for i in chosen]
    # Tên file bắt đầu bằng mã người nói, ví dụ 004ae714_nohash_0.wav
    speaker = np.unique([files[i][1].name.split("_")[0] for i in chosen], return_inverse=True)[1]
    spec = np.stack([np.clip(np.round((log_mel(x) + 14) * 10), 0, 255).astype(np.uint8) for x in clips])

    # Chọn 8 đoạn để nghe thử bằng đúng mô hình và đúng cách chia người nói của bài học
    X = spec.reshape(len(spec), -1) / 10
    X = X - X.mean(1, keepdims=True)
    test = speaker % 4 == 0
    right = make_pipeline(StandardScaler(), SVC(C=5)).fit(X[~test], y[~test]).predict(X) == y
    samples = [i for k in range(len(WORDS)) for i in np.flatnonzero(test & right & (y == k))[:2]]

    data = {
        "nguon": "Speech Commands v0.01, Pete Warden (Google), CC BY 4.0. Trích 1.200 đoạn từ bản mini_speech_commands "
        "của TensorFlow. 8 đoạn sóng âm trong khóa song đều thuộc phần kiểm tra và được mô hình trong bài nghe đúng.",
        "lenh": ["đi", "dừng", "trái", "phải"],
        "tieng_anh": WORDS,
        "nhan": y.tolist(),
        "nguoi": speaker.tolist(),
        "pho": pack(spec),
        "song": pack(np.stack([clips[i] for i in samples]).astype("<i2")),
        "nhan_song": y[samples].tolist(),
    }
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{OUT}: {len(clips)} đoạn, {len(set(speaker.tolist()))} người, {OUT.stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
