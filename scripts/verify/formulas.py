"""Đối soát 6 công thức trọng yếu của khóa học bằng tính toán độc lập.

Mỗi hàm chép công thức đúng như viết trong bài, rồi so với một cách tính khác:
sai phân, liệt kê, tìm đỉnh trên lưới, hoặc cộng kích thước từng tensor.
Chỉ cần NumPy. In một dòng JSON; mã thoát khác 0 khi có mục sai.
"""
import json
import sys
from collections.abc import Callable

import numpy as np

rng = np.random.default_rng(0)
checks: list[dict[str, object]] = []


def record(formula: str, check: str, error: float, tolerance: float) -> None:
    checks.append({"formula": formula, "check": check, "error": float(error),
                   "tolerance": tolerance, "ok": bool(error <= tolerance)})


def gap(a: object, b: object) -> float:
    return float(np.max(np.abs(np.asarray(a, float) - np.asarray(b, float))))


def numeric_gradient(loss: Callable[[np.ndarray], float], at: np.ndarray) -> np.ndarray:
    grad, step = np.zeros_like(at), 1e-6
    for i in np.ndindex(at.shape):
        up, down = at.copy(), at.copy()
        up[i] += step
        down[i] -= step
        grad[i] = (loss(up) - loss(down)) / (2 * step)
    return grad


def softmax(z: np.ndarray) -> np.ndarray:
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


def gradient_descent_and_adam() -> None:
    name = "Gradient descent và Adam"
    curvature, eta, theta = 4.0, 0.1, 3.0
    for _ in range(20):
        theta -= eta * curvature * theta
    record(name, "GD trên hàm bậc hai khớp nghiệm (1 - ηc)^t", abs(theta - 0.6**20 * 3), 1e-12)
    ends = [abs((1 - eta_c) ** 500) for eta_c in (1.99, 2.01)]
    record(name, "GD hội tụ khi η < 2/c, phân kỳ khi η > 2/c", float(not ends[0] < 1 < ends[1]), 0)

    grads, b1, b2, eps = rng.normal(size=(30, 5)), 0.9, 0.999, 1e-8
    m = v = np.zeros(5)
    theta, reference = np.ones(5), np.ones(5)
    for t, g in enumerate(grads, start=1):
        m = b1 * m + (1 - b1) * g
        v = b2 * v + (1 - b2) * g**2
        step = eta * (m / (1 - b1**t)) / (np.sqrt(v / (1 - b2**t)) + eps)
        theta = theta - step
        if t == 1:
            record(name, "Bước Adam đầu tiên dài đúng η mỗi tham số", gap(np.abs(step), eta), 1e-6)
        # Cách tính khác: trung bình có trọng số chuẩn hóa trên toàn bộ lịch sử gradient.
        w1, w2 = (b ** np.arange(t - 1, -1, -1.0) for b in (b1, b2))
        mean, square = w1 @ grads[:t] / w1.sum(), w2 @ grads[:t] ** 2 / w2.sum()
        reference = reference - eta * mean / (np.sqrt(square) + eps)
    record(name, "30 bước Adam khớp trung bình có trọng số trên lịch sử", gap(theta, reference), 1e-10)


def backpropagation() -> None:
    name = "Backpropagation"
    n, d, hidden, k = 6, 4, 5, 3
    x, labels = rng.normal(size=(n, d)), rng.integers(0, k, n)
    y = np.eye(k)[labels]
    p = {"W1": rng.normal(size=(d, hidden)), "b1": rng.normal(size=hidden),
         "W2": rng.normal(size=(hidden, k)), "b2": rng.normal(size=k)}

    def loss(q: dict[str, np.ndarray]) -> float:
        z2 = np.tanh(x @ q["W1"] + q["b1"]) @ q["W2"] + q["b2"]
        return float(-np.log(softmax(z2)[np.arange(n), labels]).mean())

    h = np.tanh(x @ p["W1"] + p["b1"])
    delta2 = (softmax(h @ p["W2"] + p["b2"]) - y) / n
    delta1 = (delta2 @ p["W2"].T) * (1 - h**2)
    grads = {"W2": h.T @ delta2, "b2": delta2.sum(0), "W1": x.T @ delta1, "b1": delta1.sum(0)}
    for key, grad in grads.items():
        assert grad.shape == p[key].shape
        numeric = numeric_gradient(lambda value, key=key: loss({**p, key: value}), p[key])
        record(name, f"Gradient của {key} khớp sai phân", gap(grad, numeric), 1e-7)


def cross_entropy() -> None:
    name = "Cross-entropy và log-sum-exp"
    z, y = rng.normal(size=8) * 3, rng.integers(0, 2, 8)
    p = 1 / (1 + np.exp(-z))
    direct = -(y * np.log(p) + (1 - y) * np.log(1 - p))
    stable = np.maximum(z, 0) - z * y + np.log(1 + np.exp(-np.abs(z)))
    record(name, "BCE tính từ logit khớp định nghĩa", gap(direct, stable), 1e-12)

    def bce(q: np.ndarray) -> float:
        return float(np.mean(np.maximum(q, 0) - q * y + np.log1p(np.exp(-np.abs(q)))))

    record(name, "Gradient BCE theo logit là (p - y)/n", gap((p - y) / 8, numeric_gradient(bce, z)), 1e-8)

    logits, labels = rng.normal(size=(5, 4)), rng.integers(0, 4, 5)

    def log_softmax(q: np.ndarray) -> np.ndarray:
        m = q.max(axis=1, keepdims=True)
        return q - (m + np.log(np.exp(q - m).sum(axis=1, keepdims=True)))

    naive = np.log(np.exp(logits) / np.exp(logits).sum(axis=1, keepdims=True))
    record(name, "Log-softmax qua LSE khớp định nghĩa", gap(log_softmax(logits), naive), 1e-12)
    ce = lambda q: float(-log_softmax(q)[np.arange(5), labels].mean())  # noqa: E731
    grad = (softmax(logits) - np.eye(4)[labels]) / 5
    record(name, "Gradient CE theo logit là (P - Y)/n", gap(grad, numeric_gradient(ce, logits)), 1e-8)
    extreme = log_softmax(np.array([[1000.0, 999.0, -1000.0]]))
    record(name, "LSE không tràn số với logit 1000",
           gap(extreme[0, :2], [-np.log1p(np.exp(-1)), -1 - np.log1p(np.exp(-1))]), 1e-12)


def bayes_and_map() -> None:
    name = "Định lý Bayes và MAP"
    posterior = 0.99 * 0.001 / (0.99 * 0.001 + 0.01 * 0.999)
    record(name, "Posterior gian lận khớp phép đếm 99/1098", gap(posterior, 99 / 1098), 1e-4)
    odds = 0.001 / 0.999 * (0.99 / 0.01)
    record(name, "Dạng odds cho cùng posterior", gap(odds / (1 + odds), posterior), 1e-12)

    s, m, n, k = 10.0, 0.5, 8, 7
    grid = np.linspace(0, 1, 200_001)[1:-1]
    log_post = ((k + s * m) * np.log(grid) + (n - k + s * (1 - m)) * np.log(1 - grid))
    record(name, "MAP Bernoulli với prior Beta là đỉnh posterior trên lưới",
           gap((s * m + k) / (s + n), grid[log_post.argmax()]), 1e-5)

    sigma, x = 1.5, rng.normal(2, 1.5, n)
    mu = np.linspace(-5, 5, 200_001)
    log_post = -((x[:, None] - mu) ** 2).sum(0) / (2 * sigma**2) - s * (mu - m) ** 2 / (2 * sigma**2)
    record(name, "MAP trung bình Gauss là đỉnh posterior trên lưới",
           gap((s * m + x.sum()) / (s + n), mu[log_post.argmax()]), 5e-5)

    a, noise, tau = rng.normal(size=(20, 3)), 0.5, 2.0
    y = a @ np.array([1.0, -2.0, 0.5]) + rng.normal(0, noise, 20)
    w = np.linalg.solve(a.T @ a + noise**2 / tau**2 * np.eye(3), a.T @ y)
    nlp = lambda q: float(((y - a @ q) ** 2).sum() / (2 * noise**2) + (q @ q) / (2 * tau**2))  # noqa: E731
    record(name, "Ridge với λ = σ²/τ² là điểm dừng của posterior", gap(numeric_gradient(nlp, w), 0), 1e-6)


def attention() -> None:
    name = "Scaled dot-product attention"
    length, d_k, d_v = 5, 4, 3
    q, k, v = rng.normal(size=(length, d_k)), rng.normal(size=(length, d_k)), rng.normal(size=(length, d_v))
    mask = np.triu(np.full((length, length), -np.inf), 1)
    for label, m in (("không mask", np.zeros((length, length))), ("causal mask", mask)):
        weights = softmax(q @ k.T / np.sqrt(d_k) + m)
        z = weights @ v
        loop = np.zeros((length, d_v))
        for i in range(length):
            allowed = range(i + 1) if label == "causal mask" else range(length)
            scores = {j: np.exp(sum(q[i, c] * k[j, c] for c in range(d_k)) / d_k**0.5) for j in allowed}
            for j in allowed:
                loop[i] += scores[j] / sum(scores.values()) * v[j]
        record(name, f"Dạng ma trận khớp dạng tổng từng token, {label}", gap(z, loop), 1e-12)
    record(name, "Trọng số tương lai bằng 0 khi có causal mask", gap(np.triu(weights, 1), 0), 0)
    for width in (16, 256):
        dots = (rng.normal(size=(100_000, width)) * rng.normal(size=(100_000, width))).sum(1)
        record(name, f"Var(q·k) = d_k với d_k = {width} (sai số tương đối)", abs(dots.var() / width - 1), 0.03)
    s = rng.normal(size=6)
    a = softmax(s)
    numeric = np.array([numeric_gradient(lambda t, i=i: float(softmax(t)[i]), s) for i in range(6)])
    record(name, "Jacobian của softmax khớp sai phân", gap(np.diag(a) - np.outer(a, a), numeric), 1e-8)


def kv_cache() -> None:
    name = "Bộ nhớ KV-cache"

    def formula(layers: int, kv_heads: int, head_dim: int, tokens: int, batch: int, size: int) -> int:
        return 2 * layers * kv_heads * head_dim * tokens * batch * size

    layers, kv_heads, head_dim, tokens, batch = 3, 2, 16, 40, 5
    cache = [np.zeros((batch, kv_heads, tokens, head_dim), dtype=np.float16) for _ in range(2 * layers)]
    record(name, "Công thức khớp tổng số byte của tensor thật",
           abs(sum(t.nbytes for t in cache) - formula(layers, kv_heads, head_dim, tokens, batch, 2)), 0)
    record(name, "Llama 3 8B: 128 KiB mỗi token", abs(formula(32, 8, 128, 1, 1, 2) - 128 * 1024), 0)
    record(name, "Llama 3 8B: 8.192 token chiếm 1 GiB", abs(formula(32, 8, 128, 8192, 1, 2) - 2**30), 0)
    record(name, "GQA 8/32 head giảm cache 4 lần",
           abs(formula(32, 32, 128, 1, 1, 2) / formula(32, 8, 128, 1, 1, 2) - 4), 0)
    ceiling = 1008e9 / (8e9 * 2 + 2**30)
    record(name, "Trần decode trên RTX 4090 khoảng 59 token/giây", abs(ceiling - 59), 0.5)


for run in (gradient_descent_and_adam, backpropagation, cross_entropy, bayes_and_map, attention, kv_cache):
    run()
print(json.dumps(checks, ensure_ascii=False))
sys.exit(0 if all(check["ok"] for check in checks) else 1)
