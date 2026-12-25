## Trực giác

Tháng trước bạn báo cáo mô hình đạt accuracy 0,91. Hôm nay sếp nhờ chạy lại để so với phiên bản mới. Cùng file notebook, cùng máy, kết quả là 0,87. Chuyện gì đã xảy ra? Có ít nhất năm khả năng:

- Ai đó đã sửa một ô trong notebook.
- File dữ liệu được xuất lại, có thêm hai tuần mới.
- scikit-learn đã lên phiên bản khác.
- Bạn từng đổi `max_depth` bằng tay và không ghi lại.
- Không có gì thay đổi cả, chỉ là lần chia train/test ngẫu nhiên này kém may mắn hơn.

Nếu không phân biệt được năm khả năng trên, bạn không biết con số 0,91 có nghĩa gì. **Reproducibility** (tính tái lập) là khả năng chạy lại và nhận được cùng kết quả, để khi kết quả thay đổi thì bạn biết *vì sao* nó thay đổi.

Đó cũng là ranh giới giữa một thí nghiệm và một sản phẩm. Phần mềm thông thường được quyết định bởi code. Hệ thống ML được quyết định bởi code, dữ liệu và cấu hình cùng lúc, nên cần thêm kỷ luật để theo dõi cả ba.

### Vòng đời một dự án ML và công việc của MLE

| Giai đoạn | Câu hỏi chính | Sản phẩm |
|---|---|---|
| 1. Xác định bài toán | Quyết định nào sẽ tốt hơn nhờ dự đoán? Đo bằng gì? | Metric, baseline, ràng buộc |
| 2. Dữ liệu | Lấy ở đâu, sạch chưa, nhãn có tin được không? | Pipeline dữ liệu, báo cáo EDA |
| 3. Huấn luyện | Mô hình có hơn baseline một cách đáng tin không? | Code huấn luyện, log thí nghiệm |
| 4. Đánh giá | Sai ở nhóm người dùng nào? | Báo cáo đánh giá, quyết định đi tiếp hay dừng |
| 5. Triển khai | Trả lời trong bao nhiêu mili giây, tốn bao nhiêu tiền? | API hoặc batch job |
| 6. Giám sát | Dữ liệu thật còn giống dữ liệu huấn luyện không? | Dashboard, cảnh báo, lịch huấn luyện lại |

Đây là một **vòng lặp**: giám sát phát hiện dữ liệu thay đổi thì quay lại giai đoạn 2. Các vai trò chia nhau vòng này. Data Engineer lo dữ liệu chảy đúng và đủ. Data Scientist nghiêng về giai đoạn 1 đến 4. **ML Engineer** (MLE) chịu trách nhiệm để mô hình chạy được, chạy lại được và chạy bền ở giai đoạn 3 đến 6. Ở công ty nhỏ, một người thường làm cả ba. [Module 5](/lesson/thiet-ke-he-thong-ml) đi sâu vào các giai đoạn sau; bài này dựng cái nền để làm được chúng.

## Nền tảng toán học

### Một lần huấn luyện là một hàm số

Hãy viết kết quả của một lần huấn luyện thành

$$
m = f(C, D, E, \boldsymbol{\lambda}, s)
\tag{1}
$$

- $C$: phiên bản code. $D$: phiên bản dữ liệu. $E$: môi trường (Python, thư viện, phần cứng).
- $\boldsymbol{\lambda}$: $(p)$, vector gồm $p$ siêu tham số như learning rate.
- $s$: seed, một số nguyên. $m$: vô hướng, ví dụ accuracy.

Tái lập nghĩa là ghi lại đủ năm đối số. Mỗi đối số có một công cụ riêng:

| Đối số | Cố định bằng | Dấu vết cần lưu |
|---|---|---|
| Code $C$ | Git | Mã commit |
| Dữ liệu $D$ | File chỉ ghi thêm, DVC, hoặc bảng có phiên bản | Mã băm SHA-256 |
| Môi trường $E$ | Môi trường ảo và lockfile, Docker | File `uv.lock` |
| Siêu tham số $\boldsymbol{\lambda}$ | File cấu hình, `dataclass` | Bản sao cấu hình |
| Seed $s$ | Truyền tường minh | Giá trị seed |

Khi so sánh hai thí nghiệm, chỉ thay đổi **một** đối số. Đổi hai thứ cùng lúc thì không biết công thuộc về ai.

### Số ngẫu nhiên trên máy tính không hề ngẫu nhiên

Máy tính sinh "số ngẫu nhiên" bằng một công thức xác định. Loại đơn giản nhất là **linear congruential generator**:

$$
x_{t+1} = (a \, x_t) \bmod M, \qquad u_t = \frac{x_t}{M} \in (0, 1)
\tag{2}
$$

- $x_t$: số nguyên, là trạng thái ở bước $t$. $x_0 = s$ chính là **seed**.
- $a, M$: hai hằng số chọn trước. $u_t$: vô hướng, số "ngẫu nhiên" trả ra.

Trạng thái đầu giống nhau thì cả dãy giống nhau. Đó là lý do cố định seed làm kết quả lặp lại được. Nó cũng cho biết khi nào seed **không** đủ: nếu ai đó chèn thêm một lần lấy số ở giữa, mọi số phía sau đều dịch đi một vị trí. NumPy dùng thuật toán tốt hơn nhiều (PCG64), nhưng nguyên lý không đổi.

### Kết quả tốt hơn thật hay chỉ may mắn?

Vì $m$ phụ thuộc vào $s$, một lần chạy chỉ là một lần rút thăm. Chạy với $k$ seed, ta có vector kết quả $\mathbf{m} \in \mathbb{R}^{k}$ và tóm tắt bằng

$$
\bar{m} = \frac{1}{k}\sum_{j=1}^{k} m_j,
\quad
s_m = \sqrt{\frac{1}{k-1}\sum_{j=1}^{k}(m_j - \bar{m})^2},
\quad
\operatorname{SE} = \frac{s_m}{\sqrt{k}}
\tag{3}
$$

- $\mathbf{m}$: $(k)$; $\bar{m}, s_m, \operatorname{SE}$: vô hướng.
- $s_m$ cho biết một lần chạy dao động bao nhiêu. **Standard error** $\operatorname{SE}$ cho biết trung bình của $k$ lần chạy còn dao động bao nhiêu, với điều kiện các lần chạy độc lập.

Riêng việc tập test hữu hạn đã tạo ra dao động. Nếu xác suất đoán đúng thật là $p$ và tập test có $n$ mẫu độc lập, độ lệch chuẩn của accuracy đo được là

$$
\sigma_{\text{acc}} = \sqrt{\frac{p(1-p)}{n}}
\tag{4}
$$

- $p, n, \sigma_{\text{acc}}$: vô hướng.

Với $p = 0.9$ và $n = 500$, $\sigma_{\text{acc}} \approx 0.013$. Vậy trên hai tập test khác nhau, 0,91 và 0,89 có thể đến từ cùng một mô hình. Trước khi ăn mừng mức tăng 0,5%, hãy tính (4).

## Trực quan hóa và video

### Bản đồ của một dự án

Cấu trúc thư mục tốt trả lời ngay câu "cái này nằm ở đâu?". Đây là một bố cục nhỏ gọn, đủ cho phần lớn dự án:

```text title="Cấu trúc thư mục"
rent-price/
├── pyproject.toml      # tên dự án, phiên bản Python, thư viện cần dùng
├── uv.lock             # phiên bản chính xác của mọi gói, có commit
├── .gitignore          # chặn data/, runs/, .venv/, .env
├── README.md           # ba lệnh để chạy lại từ đầu
├── configs/
│   └── base.json       # siêu tham số, tách khỏi code
├── data/               # KHÔNG commit; README ghi cách tải
│   ├── raw/            # bản gốc, chỉ đọc
│   └── processed/      # sinh ra từ raw bằng code
├── src/rent_price/
│   ├── data.py         # đọc, làm sạch, chia tập
│   ├── model.py        # định nghĩa mô hình
│   └── train.py        # điểm bắt đầu: đọc config, huấn luyện, ghi log
├── tests/              # kiểm tra tự động cho data.py và model.py
├── notebooks/          # chỉ để khám phá, không để production
└── runs/               # mỗi lần chạy một thư mục: config, metric, log
```

Hai quy tắc ẩn trong bố cục này. Dữ liệu đi một chiều, từ `raw` sang `processed`, và `processed` xóa đi lúc nào cũng tạo lại được. Code trong `notebooks/` mà dùng tới lần thứ hai thì chuyển vào `src/`.

**Tự thử:**

1. Đưa một dự án cũ của bạn cho người khác (hoặc một máy khác), chỉ kèm README. Đếm số câu họ phải hỏi. Mỗi câu hỏi là một đối số của công thức (1) chưa được ghi lại.
2. Ở khối code "Bộ sinh số từ đầu" bên dưới, thêm một lần gọi `next(gen)` trước khi lấy dãy số. Dãy dịch đi thế nào?
3. Ở khối "Một mô hình, mười seed", đổi `N_TEST` từ 200 thành 2000. Theo công thức (4), dao động phải giảm khoảng bao nhiêu lần? Kiểm tra lại bằng kết quả chạy.

### Video tham khảo

```video
{
  "title": "Git and GitHub for Beginners - Crash Course",
  "source": "freeCodeCamp",
  "youtubeId": "RGOj5yH7evk",
  "searchQuery": "freeCodeCamp Git and GitHub for Beginners Crash Course"
}
```

```video
{
  "title": "Lecture 2: Development Infrastructure & Tooling",
  "source": "Full Stack Deep Learning 2022",
  "youtubeId": "BPYOsDCZbno",
  "searchQuery": "Full Stack Deep Learning 2022 lecture 2 development infrastructure and tooling"
}
```

## Code thực hành

### Dựng dự án: môi trường ảo và Git

**Môi trường ảo** (virtual environment) là một thư mục chứa thư viện riêng cho một dự án, để dự án A dùng scikit-learn cũ mà không làm hỏng dự án B. Công cụ `uv` tạo môi trường, cài gói và ghi **lockfile**, tức danh sách phiên bản chính xác của mọi gói, kể cả gói phụ thuộc gián tiếp.

```bash title="Người tạo dự án"
uv init rent-price --python 3.13   # tạo thư mục, pyproject.toml, kho Git
cd rent-price
uv add numpy scikit-learn          # cài gói và ghi vào uv.lock
uv add --dev pytest                # gói chỉ cần khi phát triển

printf 'data/\nruns/\n.env\n' >> .gitignore   # chặn trước khi commit
git add .                          # chọn thay đổi cho commit tới
git commit -m "Khởi tạo dự án"     # lưu một mốc có thể quay lại
```

```bash title="Đồng nghiệp chạy lại"
git clone <địa-chỉ-kho>            # lấy code
cd rent-price
uv sync --locked                   # cài đúng phiên bản trong uv.lock
uv run python main.py              # chạy bằng môi trường của dự án
```

`--locked` làm lệnh thất bại nếu `uv.lock` không khớp với `pyproject.toml`, thay vì lặng lẽ cập nhật. Không có `uv` thì `python -m venv .venv` cùng `pip freeze > requirements.txt` vẫn làm được phần lớn việc này.

**Git** lưu lịch sử của code thành chuỗi **commit**. Mỗi thí nghiệm nên chạy trên code đã commit, trong một nhánh riêng:

```bash title="Vòng làm việc hằng ngày với Git"
git switch -c exp/log-target       # nhánh mới cho một ý tưởng
# ... sửa code ...
git diff                           # xem lại mình đã đổi gì
git add src/ && git commit -m "Dự đoán log của giá thuê"
git rev-parse HEAD                 # mã commit, ghi vào log thí nghiệm
git switch -                       # quay lại nhánh trước đó
```

### Seed: bộ sinh số từ đầu

```python title="Bộ sinh số từ đầu"
from collections.abc import Iterator
from itertools import islice

import numpy as np


def lcg(seed: int, a: int = 16807, m: int = 2**31 - 1) -> Iterator[int]:
    """Công thức (2) với hằng số của Park và Miller."""
    x = seed  # trạng thái ban đầu
    while True:  # dãy vô hạn, chỉ tính khi được hỏi
        x = (a * x) % m
        yield x


gen = lcg(seed=1)
print("5 số đầu:", list(islice(gen, 5)))  # islice lấy 5 số rồi dừng
print("cùng seed, cùng dãy:", next(lcg(1)) == next(lcg(1)))
tenth_k = next(islice(lcg(1), 9999, None))  # bỏ qua 9999 số đầu
print("số thứ 10000:", tenth_k)  # giá trị chuẩn: 1043618065

# NumPy: mỗi Generator giữ trạng thái riêng, không đụng tới nhau
a, b = np.random.default_rng(42), np.random.default_rng(42)
print("NumPy giống nhau:", np.array_equal(a.random(3), b.random(3)))
a.random()  # chèn thêm một lần lấy số ở một bên
print("sau khi chèn thêm:", np.array_equal(a.random(3), b.random(3)))
```

```output
5 số đầu: [16807, 282475249, 1622650073, 984943658, 1144108930]
cùng seed, cùng dãy: True
số thứ 10000: 1043618065
NumPy giống nhau: True
sau khi chèn thêm: False
```

Số thứ 10.000 bằng 1043618065 là giá trị kiểm chứng mà Park và Miller công bố cho bộ hằng số này, nên ta biết code đúng.

Hãy truyền `rng` như một tham số của hàm thay vì gọi `np.random.seed(0)` ở đầu file. Seed toàn cục bị mọi thư viện dùng chung, nên chỉ cần một thư viện lấy thêm một số là dãy của bạn thay đổi.

### Một thí nghiệm, nhiều seed

Mô hình ở đây là **nearest centroid**: tính điểm trung tâm của mỗi lớp trên tập train, rồi gán mẫu mới cho lớp có tâm gần nhất. Nó đủ đơn giản để ta tập trung vào chuyện dao động.

```python title="Một mô hình, mười seed"
import numpy as np
from sklearn.neighbors import NearestCentroid

N_TRAIN, N_TEST = 300, 200


def make_data(
    n: int, rng: np.random.Generator
) -> tuple[np.ndarray, np.ndarray]:
    """Hai lớp, tâm cách nhau 2 đơn vị. X: (n, 2), y: (n,)."""
    y = np.arange(n) % 2  # hai lớp cân bằng
    X = rng.normal(size=(n, 2))  # nhiễu chuẩn
    X[:, 0] += 2.0 * y  # dịch lớp 1 sang phải
    return X, y


def predict(
    X_train: np.ndarray, y_train: np.ndarray, X: np.ndarray
) -> np.ndarray:
    """Nearest centroid từ đầu. X: (n, d) -> nhãn (n,)."""
    centers = np.stack(
        [X_train[y_train == c].mean(axis=0) for c in (0, 1)]
    )  # shape: (2, d)
    diff = X[:, None, :] - centers[None, :, :]  # shape: (n, 2, d)
    return (diff**2).sum(axis=2).argmin(axis=1)  # tâm gần nhất


scores: list[float] = []
for seed in range(10):
    rng = np.random.default_rng(seed)  # mọi ngẫu nhiên đi từ đây ra
    X_train, y_train = make_data(N_TRAIN, rng)
    X_test, y_test = make_data(N_TEST, rng)
    y_hat = predict(X_train, y_train, X_test)
    sk = NearestCentroid().fit(X_train, y_train).predict(X_test)
    assert np.array_equal(y_hat, sk)  # khớp với scikit-learn
    scores.append(float(np.mean(y_hat == y_test)))

m = np.array(scores)  # shape: (k,), k = 10
p = m.mean()
print("accuracy từng seed:", m)
print(f"thấp nhất {m.min():.3f}, cao nhất {m.max():.3f}")
print(f"trung bình {p:.3f}, độ lệch chuẩn {m.std(ddof=1):.3f}")
print(f"standard error {m.std(ddof=1) / np.sqrt(len(m)):.3f}")
print(f"công thức (4) dự đoán: {np.sqrt(p * (1 - p) / N_TEST):.3f}")
```

```output
accuracy từng seed: [0.865 0.855 0.79  0.84  0.81  0.835 0.885 0.855 0.835 0.87 ]
thấp nhất 0.790, cao nhất 0.885
trung bình 0.844, độ lệch chuẩn 0.028
standard error 0.009
công thức (4) dự đoán: 0.026
```

Cùng code, cùng siêu tham số, vậy mà khoảng cách giữa seed tốt nhất và tệ nhất là 9,5 điểm phần trăm. Phần lớn dao động được giải thích chỉ bằng cỡ tập test, như công thức (4) dự đoán. Báo cáo "0,844 ± 0,009 (standard error, 10 seed)" trung thực hơn hẳn so với báo cáo con số cao nhất.

### Ghi lại đủ năm đối số

```python title="Bản kê của một lần chạy"
import hashlib
import json
import platform
from dataclasses import asdict, dataclass

import numpy as np


@dataclass(frozen=True)
class Config:
    learning_rate: float = 0.01
    max_depth: int = 6
    seed: int = 0


def sha256(data: bytes) -> str:
    """Mã băm: đổi một byte trong data là đổi hẳn kết quả."""
    return hashlib.sha256(data).hexdigest()


def manifest(config: Config, data: bytes, commit: str) -> dict[str, object]:
    """Gom (C, D, E, lambda, s) của công thức (1) vào một chỗ."""
    return {
        "commit": commit,  # C: lấy từ `git rev-parse HEAD`
        "data_sha256": sha256(data),  # D
        "python": platform.python_version(),  # E, cùng với uv.lock
        "numpy": np.__version__,  # E
        "config": asdict(config),  # lambda và s
    }


# Với file thật: raw = Path("rent.csv").read_bytes()
raw = b"area,price\n45,18\n60,25\n"
run = manifest(Config(), raw, commit="3f9c2ab")
print("các trường:", sorted(run))
print("config:", json.dumps(run["config"], sort_keys=True))
print("dữ liệu:", run["data_sha256"][:12])

changed = raw.replace(b"25", b"26")  # sửa đúng một chữ số
print("sửa 1 số:", sha256(changed)[:12])
```

```output
các trường: ['commit', 'config', 'data_sha256', 'numpy', 'python']
config: {"learning_rate": 0.01, "max_depth": 6, "seed": 0}
dữ liệu: 5131084757db
sửa 1 số: fb0154a421dc
```

Lưu bản kê này thành `runs/<thời-gian>/manifest.json` cùng với metric. Các công cụ như MLflow hay Weights & Biases tự động hóa đúng việc đó; chúng là chủ đề của bài [Pipeline dữ liệu và theo dõi thí nghiệm](/lesson/pipeline-va-experiment-tracking).

## Bẫy thường gặp trong production

### Chia tập bằng hàm hash có sẵn của Python

Để một người dùng luôn nằm cùng một tập, nhiều người viết `hash(user_id) % 10 == 0` làm điều kiện vào tập test. Với chuỗi, Python thêm một giá trị ngẫu nhiên vào `hash` mỗi khi khởi động, nên lần chạy sau người dùng nhảy sang tập khác. Mô hình huấn luyện tiếp từ hôm trước vì vậy đã thấy một phần tập test hôm nay, và điểm số đẹp lên một cách giả tạo. Dùng `hashlib.sha256`, như trong bài tập bên dưới.

### Chọn seed đẹp nhất

Thử 20 seed rồi báo cáo seed cao nhất là một dạng overfitting lên tập test. Với $s_m = 0.02$, giá trị lớn nhất trong 20 lần chạy thường cao hơn trung bình khoảng 0,037 dù mô hình không hề tốt lên. Cố định danh sách seed từ trước, báo cáo trung bình và độ lệch chuẩn. Nếu cần chọn một mô hình để triển khai, hãy chọn trên tập validation.

### Notebook chạy không theo thứ tự

Bạn chạy ô 5, sửa ô 2, rồi chạy ô 7. Biến trong bộ nhớ lúc này không tương ứng với bất kỳ phiên bản code nào từng tồn tại. Trước khi tin một con số từ notebook, chọn **Restart kernel and run all**. Nếu không chạy hết được từ trên xuống, con số đó chưa tồn tại.

### Commit dữ liệu hoặc mật khẩu vào Git

Git giữ toàn bộ lịch sử. Xóa file `.env` ở commit sau không xóa nó khỏi các commit trước, và bot quét GitHub có thể tìm thấy khóa API trong vài phút. Khi lỡ đẩy khóa lên, việc đầu tiên là **thu hồi khóa đó**, sau đó mới dọn lịch sử. Với dữ liệu, một file CSV 2 GB commit nhầm sẽ làm mọi lần `git clone` về sau chậm đi mãi mãi. Viết `.gitignore` trước commit đầu tiên.

### Tưởng rằng seed là đủ trên GPU

Một số phép tính trên GPU cộng các số theo thứ tự không cố định. Phép cộng số thực trên máy không có tính kết hợp, nên kết quả lệch ở các chữ số cuối, và qua hàng nghìn bước cập nhật thì độ lệch lớn dần. PyTorch có `torch.use_deterministic_algorithms(True)` để ép dùng thuật toán xác định, đổi lại tốc độ thường chậm hơn. Với đa số dự án, mục tiêu hợp lý là tái lập **trong khoảng dao động đã biết**, không phải trùng từng bit.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "tang-nua-phan-tram",
    "prompt": "Mô hình A đạt 0,900 và mô hình B đạt 0,905, mỗi mô hình chạy một seed và được đo trên một tập test riêng gồm 500 mẫu. Kết luận nào hợp lý?",
    "options": [
      { "text": "B tốt hơn, nên triển khai B", "explanation": "Theo công thức (4), mỗi con số có độ lệch chuẩn khoảng 0,013. Chênh lệch 0,005 nhỏ hơn nhiều so với dao động đó." },
      { "text": "Chưa đủ bằng chứng; cần nhiều seed và so sánh trên cùng một tập test lớn hơn", "explanation": "Đúng. Dùng cùng tập test loại bỏ phần dao động do hai tập khác nhau, còn nhiều mẫu và nhiều seed làm giảm phần còn lại.", "correct": true },
      { "text": "Hai mô hình tốt ngang nhau", "explanation": "Không thấy khác biệt không phải là bằng chứng rằng không có khác biệt. Phép đo hiện tại chỉ là quá thô để phân biệt." },
      { "text": "Cần cố định seed 42 cho cả hai rồi so sánh lại một lần", "explanation": "Cố định một seed làm kết quả lặp lại được, nhưng vẫn chỉ là một lần rút thăm. Nó không cho biết dao động lớn bao nhiêu." }
    ]
  },
  {
    "id": "may-dong-nghiep",
    "prompt": "Code chạy trên máy bạn, nhưng trên máy đồng nghiệp báo `ImportError` ở một hàm của scikit-learn. Cả hai dùng cùng commit, dự án có `pyproject.toml` ghi `scikit-learn>=1.4` và không có lockfile. Cách sửa tận gốc?",
    "options": [
      { "text": "Commit `uv.lock` và yêu cầu mọi người cài bằng `uv sync --locked`", "explanation": "Đúng. Điều kiện `>=1.4` cho phép hai máy nhận hai phiên bản khác nhau. Lockfile ghi chính xác phiên bản của mọi gói, kể cả gói gián tiếp.", "correct": true },
      { "text": "Commit luôn thư mục `.venv`", "explanation": "Môi trường ảo chứa file nhị phân và đường dẫn tuyệt đối của riêng máy bạn, nên thường không chạy trên máy khác và làm kho Git phình to." },
      { "text": "Bảo đồng nghiệp cài lại scikit-learn bản mới nhất", "explanation": "Có thể hết lỗi hôm nay, nhưng bản mới nhất của tháng sau lại khác. Vấn đề gốc là phiên bản không được ghi lại." },
      { "text": "Cố định random seed", "explanation": "Seed điều khiển số ngẫu nhiên, không liên quan tới việc một hàm có tồn tại trong thư viện hay không." }
    ]
  },
  {
    "id": "seed-khong-du",
    "prompt": "Bạn gọi `np.random.seed(0)` ở đầu file. Sau khi thêm một dòng vẽ biểu đồ lấy mẫu ngẫu nhiên 100 điểm trước bước huấn luyện, accuracy đổi từ 0,88 thành 0,86. Mô hình và dữ liệu không đổi. Vì sao?",
    "options": [
      { "text": "Dòng vẽ biểu đồ đã sửa dữ liệu huấn luyện", "explanation": "Có thể xảy ra nếu hàm vẽ sửa mảng tại chỗ, nhưng lấy mẫu thông thường không làm vậy. Có một nguyên nhân chắc chắn hơn ngay trong đề bài." },
      { "text": "`np.random.seed(0)` chỉ có tác dụng cho lần gọi đầu tiên", "explanation": "Seed đặt trạng thái ban đầu, và ảnh hưởng tới mọi số sinh ra sau đó." },
      { "text": "Lần lấy mẫu mới tiêu thụ thêm số từ cùng một dãy, nên phần huấn luyện nhận các số khác", "explanation": "Đúng. Trạng thái toàn cục bị dịch đi. Dùng một `Generator` riêng cho từng việc, ví dụ một cái để vẽ và một cái để huấn luyện, thì chúng không ảnh hưởng nhau.", "correct": true }
    ]
  },
  {
    "id": "metric-tut",
    "prompt": "Metric tụt từ 0,91 xuống 0,87 giữa hai lần chạy. Bản kê cho thấy cùng commit, cùng config, cùng seed, cùng phiên bản thư viện, khác `data_sha256`. Bước tiếp theo?",
    "options": [
      { "text": "Thử thêm vài seed để tìm lại mức 0,91", "explanation": "Seed không đổi giữa hai lần nên không phải nguyên nhân. Đi tìm seed đẹp là tự lừa mình." },
      { "text": "Tinh chỉnh lại siêu tham số cho dữ liệu mới", "explanation": "Có thể cần về sau. Nhưng nếu dữ liệu mới bị lỗi, bạn đang tối ưu mô hình cho dữ liệu hỏng." },
      { "text": "So sánh hai phiên bản dữ liệu: số hàng, tỉ lệ thiếu, phân phối từng cột", "explanation": "Đúng. Theo công thức (1), chỉ có $D$ thay đổi, nên câu trả lời nằm ở đó. Đây là lúc dùng lại các bước EDA của bài trước.", "correct": true }
    ]
  }
]
```

### Bài tập

Viết hàm `assign_split(user_id, test_fraction, salt)` trả về `"train"` hoặc `"test"`, thỏa các yêu cầu:

1. Cùng `user_id` luôn cho cùng kết quả, trên mọi máy và mọi lần chạy.
2. Tỉ lệ vào `"test"` xấp xỉ `test_fraction`.
3. Tăng `test_fraction` từ 0,1 lên 0,2 thì không ai đang ở `"test"` bị chuyển về `"train"`.
4. Đổi `salt` cho một cách chia khác.

Gợi ý: biến mã băm SHA-256 thành một số trong khoảng $[0, 1)$ rồi so với ngưỡng.

````solution title="Lời giải"
Lấy 8 byte đầu của mã băm, đọc thành số nguyên $h$ từ $0$ tới $2^{64} - 1$, rồi đặt $u = h / 2^{64}$. SHA-256 trộn đều đầu vào nên $u$ phân bố gần như đều, và $u < q$ xảy ra với tỉ lệ xấp xỉ $q$. Vì $u$ của mỗi người không đổi, tăng ngưỡng $q$ chỉ thêm người vào tập test.

```python title="Chia tập ổn định theo người dùng"
import hashlib


def assign_split(
    user_id: str, test_fraction: float = 0.2, salt: str = "v1"
) -> str:
    """Chia theo mã băm nên không phụ thuộc máy hay lần chạy."""
    digest = hashlib.sha256(f"{salt}:{user_id}".encode()).digest()
    u = int.from_bytes(digest[:8], "big") / 2**64  # số trong [0, 1)
    return "test" if u < test_fraction else "train"


users = [f"user-{i}" for i in range(10_000)]
test_10 = {u for u in users if assign_split(u, 0.1) == "test"}
test_20 = {u for u in users if assign_split(u, 0.2) == "test"}
other = {u for u in users if assign_split(u, 0.2, salt="v2") == "test"}

print("tỉ lệ:", len(test_10) / len(users), len(test_20) / len(users))
print("tập 10% nằm trong tập 20%:", test_10 <= test_20)
print("salt khác cho tập khác:", other != test_20)
```

```output
tỉ lệ: 0.0982 0.2032
tập 10% nằm trong tập 20%: True
salt khác cho tập khác: True
```

Chia theo `user_id` thay vì theo từng hàng còn tránh một dạng leakage khác: cùng một người xuất hiện ở cả train lẫn test, khiến mô hình được điểm nhờ nhớ mặt người quen.
````

### Mang theo sang Module 1

- Kết quả là hàm của code, dữ liệu, môi trường, cấu hình và seed. Ghi lại cả năm.
- Một con số đi kèm độ dao động mới là một kết quả.
- Dự án tốt là dự án mà người khác chạy lại được chỉ với README.

Bạn đã có đủ công cụ để viết và chạy code ML. [Module 1](/lesson/vector-va-ma-tran) xây phần toán giải thích vì sao các mô hình hoạt động.
