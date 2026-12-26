## Trực giác

Tháng trước bạn báo cáo mô hình đúng 91%. Hôm nay sếp nhờ chạy lại để so với bản mới. Cùng file notebook, cùng máy, kết quả ra 87%. Chuyện gì đã xảy ra? Có ít nhất năm khả năng:

- Ai đó đã sửa một ô trong notebook.
- File dữ liệu được xuất lại, có thêm hai tuần mới.
- Thư viện scikit-learn đã lên phiên bản khác.
- Bạn từng đổi một con số cài đặt bằng tay rồi quên ghi lại.
- Không có gì thay đổi cả. Dữ liệu được chia ngẫu nhiên thành phần học và phần thi, và lần này kém may hơn.

Không phân biệt được năm khả năng này thì con số 91% chẳng nói lên điều gì. Giống như món ăn ngon mà không ghi công thức: lần sau nấu dở, bạn không biết tại lửa, tại muối hay tại con cá.

**Reproducibility** (tính tái lập) nghĩa là chạy lại thì ra cùng kết quả. Và khi kết quả khác đi, bạn biết *vì sao*. Phần mềm thường chỉ cần giữ lại code. Dự án ML phải giữ thêm dữ liệu và các con số cài đặt, nên cần vài công cụ và vài thói quen mà bài này sẽ dạy.

```video
{
  "title": "Từ gà tới pro Git và Github trong 20 phút - Tự học Git siêu tốc",
  "source": "Phạm Huy Hoàng",
  "youtubeId": "1JuYQgpbrW0",
  "searchQuery": "Phạm Huy Hoàng Từ gà tới pro Git và Github trong 20 phút - Tự học Git siêu tốc",
  "length": "17:40",
  "lang": "vi",
  "note": "Git và GitHub trong chưa đầy 20 phút, bằng tiếng Việt. Đây là công cụ quan trọng nhất của bài."
}
```

Bạn đã xem [một dự án ML đi qua những bước nào](/lesson/nghe-machine-learning) ở đầu khóa. Từ bước huấn luyện trở đi, mỗi bước đều dựa trên một câu hỏi: kết quả này có làm lại được không?

## Nền tảng toán học

### Kết quả là hàm số của năm thứ

Trong toán, một **hàm số** nhận đầu vào và trả ra đầu ra, đầu vào giống nhau thì đầu ra giống nhau. Coi một lần huấn luyện là một hàm như thế:

$$
m = f(C, D, E, \boldsymbol{\lambda}, s)
\tag{1}
$$

- $C$: code. $D$: dữ liệu. $E$: môi trường, gồm phiên bản Python, thư viện và phần cứng.
- $\boldsymbol{\lambda}$ (đọc "lam-đa"): $(p)$, danh sách $p$ con số cài đặt. Trong ML chúng gọi là **siêu tham số** (hyperparameter).
- $s$: **seed**, một số nguyên quyết định mọi thứ ngẫu nhiên.
- $m$: một con số, ví dụ tỉ lệ đoán đúng.

Ghi lại đủ năm thứ thì làm lại được. Mỗi thứ có công cụ riêng:

| Thứ cần giữ | Giữ bằng | Dấu vết cần ghi lại |
|---|---|---|
| Code | Git | Mã commit |
| Dữ liệu | File gốc không bao giờ sửa, hoặc DVC | Mã băm SHA-256 |
| Môi trường | Môi trường ảo kèm lockfile, Docker | File `uv.lock` |
| Siêu tham số | File cấu hình, `dataclass` | Bản sao cấu hình |
| Seed | Truyền vào rõ ràng | Giá trị seed |

Khi so hai thí nghiệm, chỉ đổi **một** thứ. Đổi hai thứ cùng lúc mà kết quả tốt lên thì không biết công thuộc về ai.

### Số ngẫu nhiên trên máy tính không hề ngẫu nhiên

Máy tính chỉ biết làm theo lệnh, vậy nó tung xúc xắc kiểu gì? Nó dùng một công thức. Cách đơn giản nhất là lấy số trước nhân với một hằng số lớn, rồi lấy phần dư của phép chia cho một hằng số khác:

$$
\begin{aligned}
x_{t+1} &= (a \, x_t) \bmod M \\
u_t &= \frac{x_t}{M}
\end{aligned}
\tag{2}
$$

- $x_t$: một số nguyên, là "trạng thái" sau $t$ bước. Số đầu tiên $x_0$ chính là **seed**, và phải khác 0. Bắt đầu bằng 0 thì nhân mãi vẫn là 0.
- $a$ và $M$: hai hằng số chọn trước. $\bmod$ là phép lấy phần dư, trong Python viết là `%`.
- $u_t$: số "ngẫu nhiên" nằm giữa 0 và 1 mà bạn nhận được.

Công thức này tên là bộ sinh số của Lehmer. Các số nhảy lung tung, nhìn không ra quy luật, nhưng cùng seed thì cả dãy giống hệt nhau. Vì vậy cố định seed là lặp lại được kết quả. Nó cũng cho biết khi nào seed **không** đủ: ai đó chèn thêm một lần lấy số ở giữa là mọi số phía sau dịch đi một vị trí. NumPy dùng công thức tốt hơn nhiều, nhưng ý tưởng y hệt.

### Tốt hơn thật, hay chỉ may mắn?

Đổi seed thì kết quả đổi, nên mỗi lần chạy giống một lần rút thăm. Muốn biết mô hình tốt cỡ nào thì phải rút nhiều lần. Chạy $k$ seed được $k$ kết quả $m_1, \dots, m_k$, ta tóm tắt bằng ba con số:

$$
\begin{aligned}
\bar{m} &= \frac{1}{k}\sum_{j=1}^{k} m_j \\[1.4em]
s_m &= \sqrt{\frac{1}{k-1}\sum_{j=1}^{k}(m_j - \bar{m})^2} \\[1.4em]
\operatorname{SE} &= \frac{s_m}{\sqrt{k}}
\end{aligned}
\tag{3}
$$

- $\bar{m}$ là trung bình, $s_m$ là độ lệch chuẩn: một lần chạy lệch khỏi trung bình cỡ bao nhiêu.
- $\operatorname{SE}$ (**standard error**, sai số chuẩn): con số *trung bình* mà bạn báo cáo còn lệch khỏi sự thật cỡ bao nhiêu. Chạy càng nhiều lần thì nó càng nhỏ. Muốn nhỏ đi một nửa thì phải chạy gấp bốn, vì có dấu căn.

Còn một nguồn may rủi nữa: tập thi có hạn. Tung đồng xu 10 lần được 7 mặt ngửa là chuyện thường, tung 1.000 lần được 700 mặt ngửa thì đồng xu có vấn đề. Mô hình cũng vậy: nếu nó đoán đúng với xác suất thật là $p$ và được thi $n$ câu, thì tỉ lệ đúng đo được dao động cỡ

$$
\sigma_{\text{acc}} = \sqrt{\frac{p(1-p)}{n}}
\tag{4}
$$

Với $p = 0{,}9$ và $n = 500$, kết quả là khoảng 0,013, tức 1,3 điểm phần trăm. Vậy hai con số 91% và 89% hoàn toàn có thể đến từ cùng một mô hình, chỉ khác đề thi. Lần tới định ăn mừng vì tăng được 0,5%, hãy tính (4) trước. Bài [thống kê suy luận](/lesson/thong-ke-suy-luan) sẽ giải thích công thức này từ đâu ra.

## Trực quan hóa và video

### Bản đồ của một dự án

Mở một dự án lạ ra, câu đầu tiên ai cũng hỏi là "cái này nằm ở đâu?". Cấu trúc thư mục tốt trả lời luôn câu đó. Đây là bố cục đủ dùng cho phần lớn dự án:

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

Có hai quy tắc ẩn trong đó:

- Dữ liệu đi một chiều, từ `raw` sang `processed`. Bản gốc không ai được sửa. Bản đã xử lý thì xóa lúc nào cũng được, vì có code để tạo lại.
- Notebook là giấy nháp. Đoạn code nào dùng tới lần thứ hai thì chuyển sang `src/`.

**Tự thử:**

1. Đưa một dự án cũ của bạn cho người khác, chỉ kèm README. Đếm xem họ phải hỏi bao nhiêu câu. Mỗi câu hỏi là một thứ trong (1) chưa được ghi lại.
2. Ở khối "Tự làm bộ sinh số ngẫu nhiên" bên dưới, thêm một dòng `next(gen)` trước khi lấy dãy số. Dãy dịch đi ra sao?
3. Ở khối "Một mô hình, mười seed", đổi `N_TEST` từ 200 thành 2000. Theo (4), dao động phải nhỏ đi khoảng mấy lần? Chạy lại xem có đúng không.

````solution title="Đáp án phần Tự thử"
1. Mỗi dự án mỗi khác, nhưng câu hỏi thường rơi vào đúng năm nhóm: "chạy file nào trước?" (code), "tải dữ liệu ở đâu, bản nào?" (dữ liệu), "Python mấy, thư viện phiên bản mấy?" (môi trường), "learning rate bao nhiêu?" (siêu tham số), "sao tôi ra số khác?" (seed).
2. Cả dãy dịch đi một vị trí: số đầu tiên giờ là 282475249, tức số thứ hai của dãy cũ. Chỉ một lần lấy số thừa ra ở đầu chương trình là mọi con số ngẫu nhiên phía sau đều khác.
3. Đề thi dài gấp 10 thì dao động nhỏ đi $\sqrt{10} \approx 3{,}2$ lần, từ 0,026 còn khoảng 0,008. Chạy lại đo được độ lệch chuẩn 0,006, và seed hên nhất chỉ còn hơn seed xui nhất 2 điểm phần trăm thay vì 9,5.
````

```video
{
  "title": "Hướng Dẫn Sử Dụng Virtual Environment Trong Lập Trình Python",
  "source": "CodeXplore",
  "youtubeId": "jAdxBJDORSU",
  "searchQuery": "CodeXplore Hướng Dẫn Sử Dụng Virtual Environment Trong Lập Trình Python",
  "length": "13:35",
  "lang": "vi",
  "note": "Môi trường ảo trong Python là gì, vì sao cần, và cách tạo."
}
```

```video
{
  "title": "Git and GitHub for Beginners - Crash Course",
  "source": "freeCodeCamp.org",
  "youtubeId": "RGOj5yH7evk",
  "searchQuery": "freeCodeCamp.org Git and GitHub for Beginners - Crash Course",
  "length": "1:08:30",
  "lang": "en",
  "note": "Khóa Git đầy đủ trong hơn một giờ. Xem khi bạn đã quen những lệnh cơ bản."
}
```

```video
{
  "title": "Lecture 02: Development Infrastructure & Tooling (FSDL 2022)",
  "source": "The Full Stack",
  "youtubeId": "BPYOsDCZbno",
  "searchQuery": "The Full Stack Lecture 02: Development Infrastructure & Tooling (FSDL 2022)",
  "length": "51:52",
  "lang": "en",
  "note": "Bộ công cụ mà một nhóm ML thật sự dùng, từ trình soạn thảo tới theo dõi thí nghiệm."
}
```

## Code thực hành

### Dựng dự án

Dự án A cần scikit-learn cũ, dự án B cần bản mới. Cài chung một chỗ thì cái này phá cái kia. **Môi trường ảo** (virtual environment) giải quyết bằng cách cho mỗi dự án một thư mục thư viện riêng.

Công cụ `uv` làm cả ba việc: tạo môi trường, cài thư viện, và ghi **lockfile**, tức danh sách phiên bản chính xác của từng thư viện, kể cả những thư viện mà thư viện của bạn cần. Gõ các lệnh sau trong terminal (chưa quen terminal thì xem lại [bài máy tính và ngôn ngữ lập trình](/lesson/may-tinh-va-ngon-ngu-lap-trinh)):

```bash title="Bạn, người tạo dự án"
uv init rent-price --python 3.13   # tạo thư mục, pyproject.toml, kho Git
cd rent-price
uv add numpy scikit-learn          # cài gói và ghi vào uv.lock
uv add --dev pytest                # gói chỉ cần khi phát triển
```

Trước khi lưu mốc đầu tiên, mở file `.gitignore` mà `uv` vừa tạo và thêm ba dòng `data/`, `runs/`, `.env`. Đó là những thứ không bao giờ được đưa lên Git. Xong rồi mới gõ tiếp:

```bash title="Lưu mốc đầu tiên"
git add .                          # chọn thay đổi cho commit tới
git commit -m "Khởi tạo dự án"     # lưu một mốc có thể quay lại
```

Đồng nghiệp lấy về và chạy lại chỉ cần bốn dòng:

```bash title="Đồng nghiệp chạy lại"
git clone <địa-chỉ-kho>            # lấy code
cd rent-price
uv sync --locked                   # cài đúng phiên bản trong uv.lock
uv run python main.py              # chạy bằng môi trường của dự án
```

`--locked` nghĩa là "cài đúng y như lockfile, có gì lệch thì báo lỗi". Không dùng `uv` cũng được: `python -m venv .venv` rồi `pip freeze > requirements.txt` làm được phần lớn việc này. Đọc dự án của người khác, bạn sẽ gặp thêm **Poetry**, cách dùng gần giống `uv`, và **conda**, cài được cả những thứ không phải Python như trình biên dịch hay CUDA. Một dự án chỉ nên dùng một công cụ, trộn conda với pip lâu ngày là môi trường hỏng mà không ai biết vì sao.

### Git: máy quay ngược thời gian cho code

**Git** lưu lịch sử của dự án thành từng mốc gọi là **commit**. Sửa hỏng thì quay về mốc trước. Muốn thử ý tưởng mới thì mở một **nhánh** riêng, thành công mới gộp vào nhánh chính.

```bash title="Một ngày làm việc với Git"
git switch -c exp/log-target       # nhánh mới cho một ý tưởng
# ... sửa code ...
git diff                           # xem lại mình đã đổi gì
git add src/                       # chọn phần vừa sửa
git commit -m "Dự đoán log của giá thuê"
git rev-parse HEAD                 # mã commit, ghi vào log thí nghiệm
git switch -                       # quay lại nhánh trước đó
```

Thói quen quan trọng nhất: chỉ chạy thí nghiệm trên code *đã commit*. Khi đó mã commit ghi trong nhật ký cho biết chính xác code nào đã ra kết quả đó.

### Seed

```python title="Tự làm bộ sinh số ngẫu nhiên"
from collections.abc import Iterator
from itertools import islice

import numpy as np


def lcg(seed: int, a: int = 16807, m: int = 2**31 - 1) -> Iterator[int]:
    """Công thức (2) với hằng số của Park và Miller. seed khác 0."""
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

Số thứ 10.000 phải là 1043618065. Đó là con số mà Park và Miller công bố để người khác kiểm tra, nên ta biết code của mình đúng.

Trong dự án thật, hãy tạo `rng = np.random.default_rng(seed)` rồi truyền nó vào các hàm cần tới. Đừng gọi `np.random.seed(0)` ở đầu file: seed kiểu đó dùng chung cho cả chương trình, chỉ cần một thư viện lấy thêm một số là dãy của bạn đổi hết.

### Một thí nghiệm, nhiều seed

Mô hình ở đây đơn giản nhất có thể: tính điểm trung tâm của mỗi lớp, gặp mẫu mới thì xem nó gần tâm nào hơn. Tên nó là **nearest centroid**. Ta chọn nó để tập trung vào chuyện may rủi.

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

Cùng code, cùng cài đặt, vậy mà seed hên nhất và seed xui nhất chênh nhau 9,5 điểm phần trăm. Công thức (4) đoán dao động là 0,026, đo được 0,028. Nghĩa là phần lớn chênh lệch chỉ do đề thi có 200 câu.

Báo cáo "0,844 ± 0,009 qua 10 seed" trung thực hơn nhiều so với báo cáo con số đẹp nhất.

### Ghi lại đủ năm thứ

```python title="Tờ khai của một lần chạy"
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
    """Gom đủ năm thứ của công thức (1) vào một chỗ."""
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

**Mã băm** (hash) là dấu vân tay của dữ liệu: sửa đúng một chữ số là ra một mã khác hẳn. So hai mã là biết hai file có giống nhau không, khỏi cần so từng dòng.

Lưu tờ khai này cùng kết quả vào thư mục `runs/`, mỗi lần chạy một thư mục. Khi số lần chạy lên tới hàng trăm, các công cụ như MLflow làm việc này giúp bạn. Ta sẽ gặp chúng ở bài [pipeline và theo dõi thí nghiệm](/lesson/pipeline-va-experiment-tracking).

## Bẫy thường gặp trong production

### Chia người dùng bằng hàm hash có sẵn của Python

Muốn một người dùng luôn nằm cùng một phía, nhiều người viết `hash(user_id) % 10 == 0` thì cho vào tập thi. Nhưng với chuỗi, mỗi lần khởi động Python lại trộn thêm một số ngẫu nhiên vào `hash`. Hôm sau chạy lại, người dùng nhảy sang phía khác, mô hình được thi lại đúng những người nó đã học, và điểm đẹp lên một cách giả tạo. Dùng `hashlib.sha256` như trong bài tập bên dưới.

### Chọn seed đẹp nhất

Thử 20 seed rồi báo cáo seed cao nhất cũng giống tung đồng xu nhiều lần rồi chỉ kể lần được toàn mặt ngửa. Nếu mỗi lần chạy dao động cỡ 0,02 thì con số cao nhất trong 20 lần thường hơn trung bình khoảng 0,037, dù mô hình chẳng tốt lên chút nào. Hãy chọn trước danh sách seed, rồi báo cáo trung bình kèm độ lệch chuẩn.

### Notebook chạy không theo thứ tự

Bạn chạy ô 5, sửa ô 2, rồi chạy ô 7. Các biến trong bộ nhớ lúc này không ứng với bất kỳ phiên bản code nào từng tồn tại. Trước khi tin một con số trong notebook, hãy khởi động lại rồi chạy hết từ trên xuống. Không chạy hết được thì con số đó chưa có thật.

### Đưa dữ liệu hoặc mật khẩu lên Git

Git nhớ hết. Xóa file `.env` ở commit sau không xóa được nó khỏi các commit trước, và có những con bot quét GitHub tìm khóa API suốt ngày đêm. Lỡ đưa khóa lên thì việc đầu tiên là **hủy khóa đó**, rồi mới dọn lịch sử. Còn commit nhầm một file CSV 2 GB thì từ nay ai tải dự án về cũng phải chờ. Viết `.gitignore` trước commit đầu tiên.

### Tưởng rằng có seed là đủ trên GPU

GPU cộng các số theo thứ tự không cố định, mà trên máy tính thì $(a + b) + c$ có thể khác $a + (b + c)$ ở chữ số cuối cùng. Qua hàng nghìn bước, chút lệch đó lớn dần. PyTorch có `torch.use_deterministic_algorithms(True)` để ép ra kết quả giống hệt, đổi lại chạy chậm hơn. Với đa số dự án, tái lập được *trong khoảng dao động đã biết* là đủ tốt rồi.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "tang-nua-phan-tram",
    "prompt": "Mô hình A đạt 90,0%, mô hình B đạt 90,5%. Mỗi cái chạy một seed, và thi trên hai tập khác nhau, mỗi tập 500 mẫu. Kết luận nào hợp lý?",
    "options": [
      { "text": "B tốt hơn 0,5 điểm phần trăm, mức chênh này đủ để chọn B", "explanation": "Theo (4), mỗi con số dao động cỡ 1,3 điểm phần trăm. Chênh 0,5 điểm nhỏ hơn nhiều so với mức đó." },
      { "text": "Chưa đủ bằng chứng, cần thi lại trên cùng một tập lớn, với nhiều seed", "explanation": "Đúng. Thi cùng đề thì bỏ được phần may rủi do đề khác nhau. Nhiều câu và nhiều seed làm nhỏ phần còn lại.", "correct": true },
      { "text": "Hai mô hình tốt ngang nhau, vì chênh lệch 0,5 điểm là quá nhỏ", "explanation": "Chưa thấy khác biệt không có nghĩa là không có khác biệt. Cái thước đang dùng chỉ là quá thô để đo." },
      { "text": "Cố định seed 42 cho cả hai, so lại một lần rồi chọn mô hình cao hơn", "explanation": "Cố định seed làm kết quả lặp lại được, nhưng vẫn chỉ là một lần rút thăm." }
    ]
  },
  {
    "id": "may-dong-nghiep",
    "prompt": "Code chạy trên máy bạn, còn máy đồng nghiệp báo `ImportError` ở một hàm của scikit-learn. Cả hai dùng cùng commit. Dự án ghi `scikit-learn>=1.4` và không có lockfile. Sửa tận gốc thế nào?",
    "options": [
      { "text": "Commit `uv.lock` và yêu cầu mọi người cài bằng `uv sync --locked`", "explanation": "Đúng. Điều kiện `>=1.4` cho phép hai máy nhận hai phiên bản khác nhau. Lockfile ghi chính xác từng phiên bản.", "correct": true },
      { "text": "Commit luôn thư mục `.venv` để ai kéo code về cũng có sẵn thư viện", "explanation": "Trong đó có những file chỉ chạy được trên máy bạn, và nó làm dự án phình to hàng trăm MB." },
      { "text": "Bảo đồng nghiệp cài bản scikit-learn mới nhất", "explanation": "Có thể hết lỗi hôm nay. Tháng sau \"mới nhất\" lại là bản khác." },
      { "text": "Cố định seed ở đầu chương trình để hai máy chạy giống nhau", "explanation": "Seed chỉ điều khiển số ngẫu nhiên, không liên quan tới việc một hàm có tồn tại trong thư viện hay không." }
    ]
  },
  {
    "id": "seed-khong-du",
    "prompt": "Bạn gọi `np.random.seed(0)` ở đầu file. Sau khi thêm một dòng vẽ biểu đồ lấy ngẫu nhiên 100 điểm *trước* bước huấn luyện, kết quả đổi từ 88% thành 86%. Mô hình và dữ liệu vẫn như cũ. Vì sao?",
    "options": [
      { "text": "Dòng vẽ biểu đồ đã lấy mất 100 điểm khỏi dữ liệu huấn luyện", "explanation": "Lấy mẫu để vẽ thì không sửa gì. Có một nguyên nhân chắc chắn hơn nằm ngay trong đề bài." },
      { "text": "`np.random.seed(0)` chỉ có tác dụng với lần lấy số ngẫu nhiên đầu tiên sau đó", "explanation": "Seed đặt trạng thái ban đầu, và ảnh hưởng tới mọi số sinh ra sau đó." },
      { "text": "Lần lấy mẫu mới dùng mất một đoạn của dãy số, nên phần huấn luyện nhận số khác", "explanation": "Đúng. Cho mỗi việc một bộ sinh số riêng, cái để vẽ và cái để huấn luyện, thì chúng không ảnh hưởng nhau.", "correct": true }
    ]
  },
  {
    "id": "metric-tut",
    "prompt": "Kết quả tụt từ 91% xuống 87% giữa hai lần chạy. Tờ khai cho thấy cùng commit, cùng cấu hình, cùng seed, cùng phiên bản thư viện, chỉ khác `data_sha256`. Làm gì tiếp?",
    "options": [
      { "text": "Thử thêm vài seed, lần 87% có thể chỉ là một lần xui", "explanation": "Seed không đổi giữa hai lần nên không phải nguyên nhân. Đi tìm seed đẹp là tự lừa mình." },
      { "text": "Chỉnh lại siêu tham số cho hợp với dữ liệu mới, rồi xem có về lại 91% không", "explanation": "Có thể cần về sau. Nhưng nếu dữ liệu mới bị lỗi thì bạn đang chỉnh mô hình cho vừa với dữ liệu hỏng." },
      { "text": "So hai phiên bản dữ liệu: số hàng, tỉ lệ ô trống, phân phối từng cột", "explanation": "Đúng. Chỉ có $D$ thay đổi nên câu trả lời nằm ở đó. Dùng lại đúng những bước đã học ở [bài pandas](/lesson/du-lieu-voi-pandas).", "correct": true }
    ]
  }
]
```

### Bài tập

Viết hàm `assign_split(user_id, test_fraction, salt)` trả về `"train"` hoặc `"test"`, sao cho:

1. Cùng `user_id` thì luôn ra cùng kết quả, trên mọi máy và mọi lần chạy.
2. Tỉ lệ vào `"test"` xấp xỉ `test_fraction`.
3. Tăng `test_fraction` từ 0,1 lên 0,2 thì không ai đang ở `"test"` bị chuyển về `"train"`.
4. Đổi `salt` thì ra một cách chia khác.

Gợi ý: biến mã băm SHA-256 thành một số từ 0 tới 1, rồi so với `test_fraction`.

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

Thử thêm bài [chia tập bằng hash](/practice/chia-tap-bang-hash) và [kiểm tra schema](/practice/kiem-tra-schema) nếu muốn máy chấm giúp.

Tới đây bạn đã viết được Python, xử lý được dữ liệu và biết giữ cho mọi thứ làm lại được. Còn một kỹ năng nữa mà dự án nào cũng cần: tự lấy dữ liệu ra khỏi cơ sở dữ liệu của công ty. Bài tiếp theo, [cơ sở dữ liệu và câu SELECT đầu tiên](/lesson/co-so-du-lieu-va-select), mở đầu bảy bài về SQL.

Nếu bạn nóng lòng muốn biết các mô hình hoạt động nhờ đâu thì cứ sang [ôn toán phổ thông](/lesson/toan-pho-thong-cho-ml) trước. Bảy bài SQL và sáu bài công cụ theo sau nó đứng riêng được, quay lại học lúc nào cũng được.
