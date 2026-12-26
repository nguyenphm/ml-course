## Trực giác

Sáng thứ Hai, mô hình dự đoán bom hàng bắt đầu cho kết quả lạ. Bạn mở máy chủ và thấy file `model_final_v2_THAT_SU_CUOI.pkl`. Ai huấn luyện nó? Trên dữ liệu ngày nào? Bản tốt của tuần trước đâu rồi? Người duy nhất biết câu trả lời đang nghỉ phép.

Bài [hệ sinh thái MLE](/lesson/he-sinh-thai-mle) đã nói: muốn làm lại được một kết quả, phải giữ đủ năm thứ là code, dữ liệu, môi trường, cấu hình và seed. Ghi tay cả năm thì làm được vài lần. Cả nhóm huấn luyện lại mỗi tuần thì phải để máy ghi.

Hãy nghĩ tới quán phở của mẹ và một chuỗi 20 quán phở. Mẹ nấu ngon vì mẹ nhớ hết trong đầu, giống như notebook của bạn. Chuỗi quán thì cần:

- **Công thức viết ra giấy**, bước nào trước bước nào sau. Đó là **pipeline** (dây chuyền).
- **Nhãn ngày trên từng lô xương, lô rau.** Đó là **data versioning** (đánh phiên bản dữ liệu).
- **Sổ ghi mọi lần nấu thử**, cho gì, bao nhiêu, ngon hay dở. Đó là **experiment tracking** (theo dõi thí nghiệm).
- **Bảng ghi món nào đang bán.** Đó là **model registry** (sổ đăng ký mô hình).

Khách kêu dở, quản lý tra ngược được tới đúng lô xương, và đổi lại công thức cũ trong một phút.

| Việc | Câu hỏi nó trả lời | Công cụ hay gặp |
|---|---|---|
| Chạy dây chuyền | Bước nào chạy trước, hỏng thì làm sao? | Airflow, Dagster, Prefect |
| Đánh phiên bản dữ liệu | Mô hình học từ đúng dữ liệu nào? | DVC, lakeFS |
| Theo dõi thí nghiệm | Đã thử gì, kết quả ra sao? | MLflow, Weights & Biases |
| Sổ đăng ký mô hình | Bản nào đang chạy, quay lại bản nào? | MLflow Model Registry |
| Kiểm tra tự động (CI/CD) | Thay đổi này đưa lên có an toàn không? | GitHub Actions, GitLab CI |

Bạn không cần tất cả ngay ngày đầu. Bài này tự viết bản tí hon của từng thứ, để thấy bên trong không có phép màu nào, rồi mới dùng công cụ thật.

```video
{
  "title": "MLOps Cho Người Mới Bắt Đầu | Tổng Quan Từ A-Z | Series MLOps #1",
  "source": "Huy Veo",
  "youtubeId": "lRa4xcTSAvY",
  "searchQuery": "Huy Veo MLOps Cho Người Mới Bắt Đầu Tổng Quan Từ A-Z Series MLOps 1",
  "length": "7:59",
  "lang": "vi",
  "note": "MLOps là gì, nhìn toàn cảnh trong 8 phút."
}
```

## Nền tảng toán học

### Dây chuyền là một sơ đồ mũi tên

Vẽ mỗi bước là một chấm, mũi tên $u \to v$ nghĩa là $v$ cần kết quả của $u$. Sơ đồ không được có vòng tròn (A chờ B, B chờ A thì không ai chạy được), nên gọi là **DAG** (directed acyclic graph, đồ thị có hướng không vòng). Không có vòng thì luôn xếp được thứ tự sao cho bước nào cũng đứng sau thứ nó cần, đúng bài toán [sắp thứ tự môn học](/practice/thu-tu-mon-hoc).

Các bước không phụ thuộc nhau có thể chạy cùng lúc. Khi đủ máy, bước $v$ xong sớm nhất vào lúc:

$$
f_v = a_v + \max_{u \in \operatorname{pre}(v)} f_u
\tag{1}
$$

- $a_v$: thời gian chạy bước $v$. $\operatorname{pre}(v)$: các bước mà $v$ phải chờ, không chờ ai thì phần $\max$ bằng 0. $f_v$: một con số.

Đọc: "tôi xong sau người chậm nhất mà tôi phải chờ, cộng thời gian của tôi". Chuỗi bước quyết định tổng thời gian gọi là **đường găng** (critical path). Nấu phở mất 8 tiếng vì nồi nước dùng, thái hành nhanh gấp đôi cũng chẳng ăn sớm hơn phút nào.

### Dấu vân tay: khỏi làm lại việc đã làm

Sửa một tham số mà phải chạy lại từ đầu thì quá chậm. Ta gán cho mỗi bước một **dấu vân tay**, tính từ mọi thứ ảnh hưởng tới kết quả của nó:

$$
k_v = H\left(c_v \,\|\, \theta_v \,\|\, h_{u_1} \,\|\, \cdots \,\|\, h_{u_m}\right),
\qquad
h_u = H(o_u)
\tag{2}
$$

- $H$: hàm băm SHA-256, biến nội dung bất kỳ thành một chuỗi 256 bit, đổi một chữ là ra chuỗi khác hẳn. $\|$: nối chuỗi.
- $c_v$: code của bước $v$. $\theta_v$ (đọc "tê-ta"): tham số của nó. $o_u$: kết quả của bước $u$ đứng trước.

Dấu vân tay đã có trong kho thì lấy kết quả cũ, không chạy. Vì tính từ **nội dung** chứ không phải giờ sửa file, một thay đổi không làm đổi kết quả sẽ không lan xuống dưới. Git và DVC cũng lưu dữ liệu theo kiểu này: hai file giống hệt nhau chỉ tốn chỗ một lần.

Hai nội dung khác nhau có thể trùng dấu vân tay không? Với $n$ file, xác suất có ít nhất một cặp trùng xấp xỉ:

$$
P \approx \frac{n^2}{2^{257}}
\tag{3}
$$

- $n$: số file. $P$: một con số.

Một nghìn tỉ file ($n = 10^{12}$) thì $P \approx 4 \times 10^{-54}$. Bạn ngủ ngon được.

### Cổng duyệt: mô hình mới có thật sự tốt hơn?

Mô hình đang chạy gọi là **champion** (đương kim vô địch). Mô hình mới, **challenger** (người thách đấu), chỉ được lên thay khi có bằng chứng. Cho cả hai thi trên **cùng** một tập test, rồi tính hiệu loss của từng mẫu:

$$
d_i = \ell\left(y_i, \hat{p}_i^{\mathrm{new}}\right) - \ell\left(y_i, \hat{p}_i^{\mathrm{old}}\right),
\qquad
\bar{d} \pm 1{,}96 \, \frac{s_d}{\sqrt{n}}
\tag{4}
$$

- $\ell$: loss của một mẫu, ví dụ log loss. $\mathbf{d}$, $\hat{\mathbf{p}}^{\mathrm{new}}$, $\hat{\mathbf{p}}^{\mathrm{old}}$: $(n)$.
- $\bar{d}, s_d$: trung bình và độ lệch chuẩn của $\mathbf{d}$. Vế phải là [khoảng tin cậy 95%](/lesson/thong-ke-suy-luan) của mức chênh.

Duyệt khi **cả khoảng** nằm dưới 0: ngay trong trường hợp xấu, bản mới vẫn tốt hơn. So từng mẫu nhạy hơn nhiều so với so hai con số trung bình, vì mẫu khó thì khó với cả hai, và phần đó tự triệt tiêu.

Có lúc bạn chỉ cần bản mới **không tệ hơn bao nhiêu**, ví dụ khi nó rẻ hơn mười lần. Khi đó so cận trên với một mức chấp nhận được, thay cho 0.

### Hẹn giờ chạy: cron

Dây chuyền chạy tay thì sớm muộn cũng có hôm quên. Công cụ hẹn giờ lâu đời nhất, có sẵn trên mọi máy Linux, là **cron**. Gõ `crontab -e` rồi thêm một dòng:

```bash
# phút giờ ngày tháng thứ   lệnh
  15   2   *    *     *     cd /srv/gia-thue && ./chay.sh >> cron.log 2>&1
```

Năm ô đầu là lịch, dấu `*` nghĩa là "mọi giá trị". Dòng trên chạy lúc 2 giờ 15 sáng mỗi ngày. `0 8 * * 1` là 8 giờ sáng thứ hai hằng tuần, `*/10 * * * *` là mười phút một lần. Airflow và GitHub Actions cũng dùng đúng cách viết này.

Ba chuyện làm người mới mất ngủ. Cron chạy theo *múi giờ của máy chủ*, thường là UTC, nên 2 giờ sáng ở đó là 9 giờ sáng ở Việt Nam. Cron không nạp các biến môi trường bạn có khi gõ tay, nên hãy viết đường dẫn đầy đủ. Và khi lệnh hỏng thì cron im lặng, nên phải tự ghi log và tự gửi báo động. Khi có nhiều bước phụ thuộc nhau, cần chạy lại từng bước, cần xem lịch sử trên màn hình thì lúc đó hãy chuyển sang Airflow, Dagster hay Prefect.

## Trực quan hóa và video

![Trái: một pipeline gồm năm bước, đổi tham số huấn luyện thì chỉ hai bước train và evaluate phải chạy lại, ba bước đầu lấy từ cache. Phải: model registry với ba phiên bản, alias champion trỏ vào phiên bản 2, phiên bản 3 bị cổng duyệt từ chối, và mũi tên rollback về phiên bản 1.](/images/dag-va-registry.svg)

**Tự thử:**

1. Ở hình trái, thêm một dòng dữ liệu thô thì những bước nào phải chạy lại? Chỉ đổi cách trình bày báo cáo trong bước evaluate thì sao?
2. Ở hình phải, quay về bản cũ (rollback) thay đổi điều gì? Có file mô hình nào bị chép hay xóa không?
3. Vẽ dây chuyền của dự án gần nhất bạn làm. Bước nào đang được làm bằng tay?

````solution title="Đáp án phần Tự thử"
**Câu 1.** Thêm một dòng dữ liệu thô thì `load` đổi kết quả, và cả năm bước chạy lại. Có một ngoại lệ hay: nếu `clean` vứt đúng dòng đó đi, chẳng hạn vì nó trùng, thì kết quả của `clean` vẫn như cũ và ba bước sau lấy từ kho. Chỉ đổi cách trình bày báo cáo thì chỉ `evaluate` chạy lại.

**Câu 2.** Chỉ đổi chỗ mà cái tên `champion` trỏ tới, từ phiên bản 2 về phiên bản 1. Không file nào bị chép hay xóa, nên quay về chỉ mất một giây, và quay lại phiên bản 2 cũng vậy.

**Câu 3.** Câu này không có đáp án chung. Thường gặp nhất là hai đầu dây chuyền: tải file dữ liệu bằng tay, và chép file mô hình lên máy chủ bằng tay. Hãy tự động hóa hai chỗ đó trước.
````

```video
{
  "title": "Introduction To MLflow - Giới Thiệu về MLflow #python #mlops #llm #chatgpt #machinelearning #nlp",
  "source": "AI Coding",
  "youtubeId": "sO5NcaARq3g",
  "searchQuery": "AI Coding Introduction To MLflow - Giới Thiệu về MLflow python mlops llm chatgpt machinelearning nlp",
  "length": "6:59",
  "lang": "vi",
  "note": "Làm quen MLflow trong 7 phút."
}
```

```video
{
  "title": "Thử dùng Airflow để crawl dữ liệu, train model hoàn toàn tự động - Mì AI",
  "source": "Mì AI",
  "youtubeId": "LtInPTXfdb8",
  "searchQuery": "Mì AI Thử dùng Airflow để crawl dữ liệu, train model hoàn toàn tự động - Mì AI",
  "length": "46:27",
  "lang": "vi",
  "note": "Dùng Airflow để tự động lấy dữ liệu và huấn luyện mô hình."
}
```

```video
{
  "title": "CI/CD với GitHub Action Trong 15 Phút – Không Cần Biết DevOps",
  "source": "CuliOps",
  "youtubeId": "lQzpuHGlqcw",
  "searchQuery": "CuliOps CI/CD với GitHub Action Trong 15 Phút – Không Cần Biết DevOps",
  "length": "17:18",
  "lang": "vi",
  "note": "CI/CD với GitHub Actions cho người mới."
}
```

```video
{
  "title": "MLOps Zoomcamp 2.2 - Getting started with MLflow",
  "source": "DataTalksClub ⬛",
  "youtubeId": "cESCQE9J3ZE",
  "searchQuery": "DataTalksClub ⬛ MLOps Zoomcamp 2.2 - Getting started with MLflow",
  "lang": "en",
  "note": "MLflow từng bước, trong khóa MLOps Zoomcamp miễn phí."
}
```

```video
{
  "title": "Versioning Data with DVC (Hands-On Tutorial!)",
  "source": "DVCorg",
  "youtubeId": "kLKBcPonMYw",
  "searchQuery": "DVCorg Versioning Data with DVC (Hands-On Tutorial )",
  "length": "13:04",
  "lang": "en",
  "note": "Đánh phiên bản dữ liệu với DVC, làm theo được ngay."
}
```

## Code thực hành

### Một dây chuyền có trí nhớ

Năm bước, mỗi bước là một hàm. `version` đóng vai dấu vân tay của code: sửa hàm thì tăng lên. Để gọn, bước `evaluate` chấm ngay trên dữ liệu đã học. Dự án thật phải có thêm bước chia train và test.

```python title="DAG, dấu vân tay và cache theo nội dung"
import hashlib
import json
from collections.abc import Callable
from dataclasses import dataclass, replace
from graphlib import TopologicalSorter
from typing import Any

import numpy as np


def digest(value: Any) -> str:
    """SHA-256 của nội dung. sort_keys để thứ tự khóa không ảnh hưởng."""
    return hashlib.sha256(
        json.dumps(value, sort_keys=True).encode()).hexdigest()


@dataclass(frozen=True)
class Step:
    run: Callable[..., Any]
    needs: tuple[str, ...] = ()  # các bước phải xong trước
    params: tuple[str, ...] = ()  # tham số mà bước này đọc
    version: int = 1


def train(rows: list, lam: float) -> list[float]:
    """Hồi quy ridge, trả về trọng số."""
    data = np.array(rows, dtype=float)
    X, y = data[:, :-1], data[:, -1]
    return np.linalg.solve(X.T @ X + lam * np.eye(X.shape[1]),
                           X.T @ y).tolist()


def evaluate(rows: list, w: list[float]) -> float:
    """MSE trên chính dữ liệu đã học, chỉ để minh họa dây chuyền."""
    data = np.array(rows, dtype=float)
    return float(np.mean((data[:, :-1] @ w - data[:, -1]) ** 2))


steps = {
    "load": Step(lambda raw: raw, params=("raw",)),
    "clean": Step(lambda rows: [r for r in rows if None not in r],
                  ("load",)),
    "features": Step(lambda rows: [[1.0, *r] for r in rows], ("clean",)),
    "train": Step(train, ("features",), ("lam",)),
    "evaluate": Step(evaluate, ("features", "train")),
}
cache: dict[str, Any] = {}


def run_pipeline(steps: dict[str, Step], params: dict[str, Any]
                 ) -> tuple[dict[str, Any], list[str]]:
    outputs, executed = {}, []
    graph = {name: step.needs for name, step in steps.items()}
    for name in TopologicalSorter(graph).static_order():
        step = steps[name]
        used = {p: params[p] for p in step.params}
        key = digest([name, step.version, used,  # công thức (2)
                      [digest(outputs[u]) for u in step.needs]])
        if key not in cache:
            executed.append(name)
            cache[key] = step.run(*(outputs[u] for u in step.needs),
                                  **used)
        outputs[name] = cache[key]
    return outputs, executed


raw = [[1.0, 3.1], [2.0, 4.9], [3.0, None], [4.0, 9.2], [5.0, 10.8]]
base = {"raw": raw, "lam": 0.1}
rewritten = {**steps, "clean": replace(
    steps["clean"], version=2,
    run=lambda rows: [r for r in rows if all(v is not None for v in r)])}
for title, pipeline, params in (
        ("lần đầu", steps, base), ("chạy lại y nguyên", steps, base),
        ("đổi lam", steps, {**base, "lam": 1.0}),
        ("thêm một dòng dữ liệu", steps,
         {**base, "raw": raw + [[6.0, 13.1]]}),
        ("viết lại clean, cùng kết quả", rewritten, base),
        ("quay về lam cũ", steps, base)):
    outputs, executed = run_pipeline(pipeline, params)
    print(f"{title:29s} mse {outputs['evaluate']:.3f} | chạy: "
          f"{', '.join(executed) or 'không bước nào'}")
```

```output
lần đầu                       mse 0.024 | chạy: load, clean, features, train, evaluate
chạy lại y nguyên             mse 0.024 | chạy: không bước nào
đổi lam                       mse 0.065 | chạy: train, evaluate
thêm một dòng dữ liệu         mse 0.022 | chạy: load, clean, features, train, evaluate
viết lại clean, cùng kết quả  mse 0.024 | chạy: clean
quay về lam cũ                mse 0.024 | chạy: không bước nào
```

Đổi `lam` thì chỉ `train` và `evaluate` chạy lại. Dòng thứ năm thú vị hơn: hàm `clean` được viết lại nên phải chạy, nhưng kết quả y như cũ, nên mọi bước sau dùng lại kho. Dòng cuối cho thấy kho nhớ cả các bản cũ, quay về một thí nghiệm trước không tốn gì.

Airflow, Dagster hay Prefect thêm vào đây lịch chạy, tự thử lại khi lỗi, chạy song song nhiều máy, và một giao diện để xem. Ý tưởng cốt lõi vẫn vậy.

### Kiểm tra nguyên liệu trước khi nấu

Code có test thì dữ liệu cũng cần test. Mỗi lô mới phải qua một danh sách điều kiện, và dây chuyền **dừng** nếu có lỗi, thay vì lặng lẽ học trên rác:

```python title="Data validation cho một lô đơn hàng"
import numpy as np
import pandas as pd


def make_batch(day: str, n: int, seed: int) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    return pd.DataFrame({
        "order_id": np.arange(n) + seed * 100_000,
        "day": pd.Timestamp(day),
        "value": rng.lognormal(5.3, 0.6, n),  # nghìn đồng
        "city": rng.choice(["HN", "HCM", "DN"], n),
    })


def validate(new: pd.DataFrame, reference: pd.DataFrame,
             today: str) -> list[str]:
    """Trả về danh sách lỗi, rỗng nghĩa là đạt."""
    if list(new.columns) != list(reference.columns):
        return [f"cột khác thường: {list(new.columns)}"]
    errors = []
    if new["order_id"].duplicated().any():
        errors.append(f"{new['order_id'].duplicated().sum()} mã đơn trùng")
    worst = new.isna().mean()
    for column in worst.index[worst > 0.01]:
        errors.append(f"{column}: thiếu {worst[column]:.0%}")
    ratio = len(new) / len(reference)
    if not 0.5 < ratio < 2:
        errors.append(f"số dòng bằng {ratio:.0%} so với lô trước")
    scale = new["value"].median() / reference["value"].median()
    if not 0.5 < scale < 2:
        errors.append(f"median của value gấp {scale:,.0f} lần, sai đơn vị?")
    unknown = set(new["city"].dropna()) - set(reference["city"])
    if unknown:
        errors.append(f"thành phố lạ: {sorted(unknown)}")
    age = (pd.Timestamp(today) - new["day"].max()).days
    if age > 1:
        errors.append(f"dữ liệu cũ {age} ngày")
    return errors


reference = make_batch("2026-11-30", 5000, 1)
good = make_batch("2026-12-01", 5200, 2)
wrong_unit = good.assign(value=good["value"] * 1000)  # ghi bằng đồng
appended_twice = pd.concat([good, good])
renamed = good.replace({"city": {"HCM": "TP.HCM"}})
stale = make_batch("2026-11-24", 5100, 3)
for name, batch in (("bình thường", good), ("đổi đơn vị", wrong_unit),
                    ("ghi hai lần", appended_twice),
                    ("đổi mã thành phố", renamed), ("nguồn bị kẹt", stale)):
    errors = validate(batch, reference, today="2026-12-02")
    print(f"{name:17s}", "ĐẠT" if not errors else "; ".join(errors))
```

```output
bình thường       ĐẠT
đổi đơn vị        median của value gấp 1,023 lần, sai đơn vị?
ghi hai lần       5200 mã đơn trùng; số dòng bằng 208% so với lô trước
đổi mã thành phố  thành phố lạ: ['TP.HCM']
nguồn bị kẹt      dữ liệu cũ 8 ngày
```

Cả bốn lô lỗi đều đúng kiểu dữ liệu và không có ô trống, nên code huấn luyện sẽ chạy trơn tru trên cả bốn. Lô "đổi mã thành phố" là loại hiểm nhất: sau one-hot, mọi đơn ở TP.HCM thành một hàng toàn số 0.

Khi danh sách điều kiện dài ra, hãy dùng thư viện khai báo sẵn: Pandera hoặc Great Expectations cho bảng Python, còn kho dữ liệu SQL thì có phần test của **dbt**, công cụ quản lý các bước biến đổi viết bằng SQL giống như quản lý code.

Các ngưỡng 0,5 và 2 cố tình rất rộng. Bước này chỉ để chặn dữ liệu **hỏng**. Phát hiện dữ liệu **thay đổi từ từ** là việc của [bài về drift](/lesson/giam-sat-va-drift).

### Sổ đăng ký và cổng duyệt

```python title="Champion, challenger và rollback"
import hashlib
import pickle
from dataclasses import dataclass, field
from typing import Any

import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression


@dataclass
class Registry:
    versions: list[dict[str, Any]] = field(default_factory=list)
    aliases: dict[str, int] = field(default_factory=dict)
    history: list[int] = field(default_factory=list)  # champion cũ

    def register(self, model: Any, **lineage: str) -> int:
        blob = pickle.dumps(model)  # bất biến: chỉ thêm, không sửa
        self.versions.append({
            "blob": blob, "sha": hashlib.sha256(blob).hexdigest(),
            **lineage})
        return len(self.versions)  # số phiên bản, bắt đầu từ 1

    def promote(self, version: int) -> None:
        if "champion" in self.aliases:
            self.history.append(self.aliases["champion"])
        self.aliases["champion"] = version

    def rollback(self) -> None:
        self.aliases["champion"] = self.history.pop()

    def load(self, version: int) -> Any:
        entry = self.versions[version - 1]
        # Từ chối file đã bị sửa sau khi đăng ký
        assert hashlib.sha256(entry["blob"]).hexdigest() == entry["sha"]
        return pickle.loads(entry["blob"])


def losses(model: Any, X: np.ndarray, y: np.ndarray) -> np.ndarray:
    """Log loss từng mẫu, (n,)."""
    p = np.clip(model.predict_proba(X)[:, 1], 1e-6, 1 - 1e-6)
    return -(y * np.log(p) + (1 - y) * np.log(1 - p))


def gate(new: np.ndarray, old: np.ndarray) -> tuple[bool, float, float]:
    """Công thức (4). Duyệt khi cận trên của khoảng 95% dưới 0."""
    d = new - old
    margin = 1.96 * d.std(ddof=1) / np.sqrt(len(d))
    return bool(d.mean() + margin < 0), d.mean() - margin, d.mean() + margin


def data(n: int, seed: int) -> tuple[np.ndarray, np.ndarray]:
    rng = np.random.default_rng(seed)
    X = rng.normal(size=(n, 4))
    score = X[:, 0] + X[:, 1] * X[:, 2] - 1  # có tương tác
    return X, (rng.random(n) < 1 / (1 + np.exp(-score))).astype(int)


(X, y), (X_test, y_test) = data(6000, 0), data(4000, 1)
half = slice(0, 3000)
boost = {"max_iter": 60, "learning_rate": 0.1, "random_state": 0}
candidates = [
    ("logistic", LogisticRegression().fit(X, y)),
    ("boosting", HistGradientBoostingClassifier(**boost).fit(X, y)),
    ("boosting, dữ liệu mới bị lỗi", HistGradientBoostingClassifier(
        **boost).fit(X[half], y[half][::-1])),  # nhãn lệch hàng
]
registry = Registry()
for name, model in candidates:
    version = registry.register(model, name=name, data="orders@2026-12-01")
    current = registry.aliases.get("champion")
    if current is None:
        registry.promote(version)
        print(f"v{version} {name}: champion đầu tiên")
        continue
    ok, low, high = gate(losses(model, X_test, y_test),
                         losses(registry.load(current), X_test, y_test))
    if ok:
        registry.promote(version)
    print(f"v{version} {name}: hiệu loss so với v{current} "
          f"[{low:+.3f}, {high:+.3f}] -> {'DUYỆT' if ok else 'TỪ CHỐI'}")
print("đang phục vụ: v", registry.aliases["champion"], sep="")
registry.rollback()
print("sau rollback: v", registry.aliases["champion"], sep="")
```

```output
v1 logistic: champion đầu tiên
v2 boosting: hiệu loss so với v1 [-0.052, -0.032] -> DUYỆT
v3 boosting, dữ liệu mới bị lỗi: hiệu loss so với v2 [+0.134, +0.168] -> TỪ CHỐI
đang phục vụ: v2
sau rollback: v1
```

Bản 2 thắng vì dữ liệu có tương tác mà hồi quy logistic không vẽ được. Bản 3 học trên nhãn bị lệch hàng, và bị chặn lại dù dây chuyền chạy không báo lỗi gì. Quay về bản cũ chỉ là đổi một con trỏ, nên xong ngay lập tức.

### Cùng việc đó với MLflow

```python no-run title="Theo dõi thí nghiệm và model registry bằng MLflow"
import tempfile
from pathlib import Path

import mlflow
import numpy as np
from mlflow import MlflowClient
from sklearn.metrics import log_loss, roc_auc_score
from sklearn.tree import DecisionTreeClassifier

rng = np.random.default_rng(0)
X = rng.normal(size=(4000, 5))
y = (rng.random(4000) < 1 / (1 + np.exp(2 - X[:, 0] - X[:, 1]))).astype(int)
train, test = slice(0, 3000), slice(3000, None)

folder = Path(tempfile.mkdtemp())  # dự án thật: địa chỉ tracking server
mlflow.set_tracking_uri(f"sqlite:///{folder}/mlflow.db")
mlflow.create_experiment("bom-hang", (folder / "artifacts").as_uri())
mlflow.set_experiment("bom-hang")
for depth in (2, 5, 12):
    with mlflow.start_run(run_name=f"depth={depth}"):
        model = DecisionTreeClassifier(max_depth=depth, random_state=0)
        model.fit(X[train], y[train])
        p = model.predict_proba(X[test])[:, 1]
        mlflow.log_params({"max_depth": depth,
                           "data_version": "2026-12-01"})
        mlflow.log_metrics({"auc": roc_auc_score(y[test], p),
                            "log_loss": log_loss(y[test], p)})
        mlflow.sklearn.log_model(
            model, name="model", registered_model_name="bom-hang",
            # Mô hình do chính ta tạo, nên chấp nhận kiểu dữ liệu này
            skops_trusted_types=["sklearn.tree._tree.Tree"])

runs = mlflow.search_runs(order_by=["metrics.log_loss"])
columns = ["params.max_depth", "metrics.auc", "metrics.log_loss"]
print(runs[columns].round(3).to_string(index=False))
client = MlflowClient()
best = client.search_model_versions(
    f"run_id = '{runs.loc[0, 'run_id']}'")[0].version
client.set_registered_model_alias("bom-hang", "champion", best)
# Code phục vụ chỉ biết tên và alias, không biết số phiên bản
champion = mlflow.sklearn.load_model("models:/bom-hang@champion")
print("champion là phiên bản", best, "với max_depth =", champion.max_depth)
```

```output
params.max_depth  metrics.auc  metrics.log_loss
               2        0.690             0.410
               5        0.775             0.603
              12        0.591             5.689
champion là phiên bản 1 với max_depth = 2
```

Đây là MLflow 3.19. Mỗi `run` lưu tham số, điểm số và mô hình. Gõ `mlflow ui` là có trang web để xem, lọc và so sánh. File `mlflow.db` chỉ là một cơ sở dữ liệu SQLite, loại đã gặp ở [nhóm bài SQL](/lesson/co-so-du-lieu-va-select). Code phục vụ chỉ gọi `models:/bom-hang@champion`, nên đổi mô hình không phải sửa code. Hướng dẫn cũ hay nhắc các **stage** như "Staging", "Production": chúng đã bị thay bằng alias.

Để ý: hai thước đo chọn hai mô hình khác nhau. AUC cao nhất ở `max_depth=5`, log loss thấp nhất ở `max_depth=2`. Cây sâu có những lá toàn một lớp, cho xác suất đúng bằng 0 hoặc 1, và log loss phạt rất nặng khi chúng sai. Chọn thước nào thì phải quay về [quyết định cần đưa ra](/lesson/thiet-ke-he-thong-ml).

### Đánh phiên bản dữ liệu với DVC

Git không hợp với file nặng. **DVC** cất file nặng ở kho riêng (S3, Google Cloud Storage, ổ mạng), còn trong Git chỉ có một file nhỏ chứa dấu vân tay. Dây chuyền khai báo trong `dvc.yaml`:

```yaml
stages:
  prepare:
    cmd: python src/prepare.py
    deps: [src/prepare.py, data/orders.csv]
    params: [prepare.seed]
    outs: [data/train.csv, data/test.csv]
  train:
    cmd: python src/train.py
    deps: [src/train.py, data/train.csv, data/test.csv]
    params: [train.max_depth]
    outs: [model.joblib]
    metrics:
      - metrics.json:
          cache: false
```

Tham số nằm riêng trong `params.yaml`, để sửa mà không đụng vào code:

```yaml
prepare:
  seed: 0
train:
  max_depth: 12
```

`deps`, `params` và `outs` chính là $h_u$, $\theta_v$ và $o_v$ trong (2). Một buổi làm việc với DVC 3.67 trông như sau (đã lược các dòng gợi ý). Đoạn này để đọc cho biết trình tự, vì khóa học không kèm `src/prepare.py`, `src/train.py` và `data/orders.csv`:

```bash
$ pip install dvc
$ git init                     # chỉ làm một lần cho mỗi dự án
$ dvc init
$ dvc add data/orders.csv      # tạo data/orders.csv.dvc chứa mã băm
$ dvc repro                    # lần đầu: chạy prepare rồi train
$ git add -A
$ git commit -m "Baseline, max_depth 12"

# Mở params.yaml, sửa max_depth từ 12 thành 4, rồi:
$ dvc repro
'data/orders.csv.dvc' didn't change, skipping
Stage 'prepare' didn't change, skipping
Running stage 'train':
> python src/train.py

$ dvc metrics diff
Path          Metric    HEAD    workspace    Change
metrics.json  auc       0.6228  0.7146       0.0918
metrics.json  log_loss  3.719   0.3397       -3.3793
```

Muốn về đúng trạng thái của ba tháng trước: `git checkout <commit>` rồi `dvc checkout`. Code, tham số, dữ liệu và mô hình cùng lùi về một lúc.

Muốn tự tay thử thì lấy khung code của [dự án tổng kết](/lesson/du-an-tong-ket), nơi có sẵn dữ liệu và code huấn luyện. Chạy `git init` và `dvc init` trong thư mục đó, rồi tạo file `dvc.yaml` chỉ có một bước:

```yaml title="dvc.yaml"
stages:
  train:
    cmd: python -m gia_thue.train
    deps:
      - data/nha-tro.csv
      - gia_thue/du_lieu.py
      - gia_thue/train.py
    outs:
      - models/gia-thue.joblib
```

Gõ `dvc repro` hai lần: lần đầu nó huấn luyện, lần sau nó báo "didn't change, skipping". Đổi `Ridge(1.0)` thành `Ridge(10.0)` trong `train.py` rồi chạy lại: nó học lại. Trả về `Ridge(1.0)` thì mô hình cũ được lấy ra từ kho ngay lập tức, không học nữa.

### CI/CD: máy kiểm tra thay bạn

**CI** (continuous integration) chạy kiểm tra cho mỗi thay đổi trước khi được gộp vào nhánh chính. Với ML, ngoài test code còn có test dữ liệu và cổng duyệt mô hình. Lưu file này vào `.github/workflows/` là GitHub tự chạy:

```yaml
name: Kiểm tra mô hình
on: pull_request
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: "3.13"
      - run: pip install -r requirements.lock
      - run: pytest tests/              # hàm đặc trưng, hàm loss
      - run: dvc pull                   # tải dữ liệu theo mã băm
      - run: dvc repro                  # chỉ chạy bước bị ảnh hưởng
      - run: python src/gate.py         # thoát mã khác 0 nếu bị từ chối
```

`src/gate.py` là hàm `gate` ở trên, kết thúc bằng `sys.exit(1)` khi mô hình không đạt, và lúc đó thay đổi bị chặn. **CD** (continuous delivery) làm phần còn lại: đóng gói, đăng ký phiên bản, đưa lên dần dần. Bạn sẽ tự làm cả hai trong [dự án tổng kết](/lesson/du-an-tong-ket).

## Bẫy thường gặp trong production

### Phụ thuộc mà không khai báo

Bước `load` chạy câu lệnh "lấy đơn hàng 90 ngày gần nhất". Tham số không đổi, code không đổi, nhưng kết quả mỗi ngày một khác. Kho trả về dữ liệu cũ mà không ai biết. Mọi thứ ảnh hưởng tới kết quả phải có mặt trong (2): đưa ngày chốt dữ liệu vào tham số, cố định phiên bản môi trường, truyền seed. Bước nào buộc phải đọc thế giới bên ngoài thì chụp lại ngay một bản, rồi mọi bước sau đọc bản chụp đó.

### Chạy lại làm dữ liệu nhân đôi

Đêm qua dây chuyền hỏng giữa chừng, tự chạy lại, và 30% đơn hàng xuất hiện hai lần. Bước ghi dữ liệu phải **idempotent**: chạy một lần hay năm lần đều cho cùng kết quả. Cách làm phổ biến là ghi đè cả phần của ngày đó, thay vì nối thêm:

```python title="Nối thêm và ghi đè phân vùng"
import pandas as pd

batch = pd.DataFrame({"day": ["12-01"] * 3, "order": [1, 2, 3]})
old = pd.DataFrame({"day": ["11-30"] * 2, "order": [8, 9]})


def append(table: pd.DataFrame, new: pd.DataFrame) -> pd.DataFrame:
    return pd.concat([table, new], ignore_index=True)


def overwrite(table: pd.DataFrame, new: pd.DataFrame) -> pd.DataFrame:
    """Bỏ các ngày có trong lô mới rồi mới ghi: idempotent."""
    kept = table[~table["day"].isin(new["day"].unique())]
    return pd.concat([kept, new], ignore_index=True)


for write in (append, overwrite):
    table = old
    for _ in range(3):  # lần chạy gốc và hai lần thử lại
        table = write(table, batch)
    print(f"{write.__name__:9s} sau 3 lần chạy: {len(table)} dòng")
```

```output
append    sau 3 lần chạy: 11 dòng
overwrite sau 3 lần chạy: 5 dòng
```

### Tin một file pickle

`pickle.loads` có thể chạy **code bất kỳ** giấu trong file. Tải mô hình `.pkl` từ nguồn lạ cũng nguy hiểm như chạy một chương trình lạ. Với mô hình từ bên ngoài, hãy dùng định dạng chỉ chứa số: safetensors cho trọng số mạng, ONNX cho mô hình. Đó cũng là lý do MLflow bắt bạn liệt kê rõ các kiểu dữ liệu mình tin.

Pickle còn dính chặt vào phiên bản thư viện. File lưu bằng scikit-learn 1.8 có thể không mở được ở bản sau, hoặc tệ hơn là mở được mà cho kết quả khác. Luôn lưu danh sách phiên bản thư viện cùng mô hình.

### So hai mô hình trên hai đề thi khác nhau

Champion có log loss 0,31, ghi từ tháng trước. Challenger đạt 0,29 trên tập test của tháng này. Số đẹp hơn có khi chỉ vì tháng này dễ đoán hơn. Phải chấm lại **cả hai** trên cùng một tập. Và nếu dùng mãi một tập test để duyệt năm này qua năm khác, bạn đang dần học vẹt chính nó, nên hãy thay bằng dữ liệu mới định kỳ.

### Mật khẩu nằm trong sổ thí nghiệm

`log_params(vars(config))` rất tiện, tới khi `config` chứa mật khẩu cơ sở dữ liệu. Giờ nó hiện trên giao diện cho cả công ty xem. Đọc bí mật từ biến môi trường, và chỉ ghi những tham số được liệt kê rõ.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "cache-cu",
    "prompt": "Bạn sửa một hằng số trong `utils.py`, file mà `train.py` có import. `dvc repro` báo \"Stage 'train' didn't change, skipping\". Vì sao?",
    "options": [
      { "text": "DVC chỉ theo dõi file dữ liệu, còn code thì phải dùng git để theo dõi", "explanation": "DVC theo dõi mọi thứ nằm trong `deps`, kể cả file code." },
      { "text": "`utils.py` không có trong `deps`, nên dấu vân tay của bước không đổi", "explanation": "Đúng. Công cụ chỉ biết những gì bạn khai báo, nó không tự đọc lệnh import. Thêm `utils.py` hoặc cả thư mục `src/` vào `deps`.", "correct": true },
      { "text": "Hai dấu vân tay của `utils.py` tình cờ trùng nhau", "explanation": "Theo (3), khả năng này nhỏ tới mức không cần nghĩ tới." }
    ]
  },
  {
    "id": "duong-gang",
    "prompt": "Dây chuyền có hai nhánh chạy song song rồi gộp lại: nhánh A mất 50 phút, nhánh B mất 20 phút, bước gộp 10 phút. Bạn rút nhánh B từ 20 xuống 5 phút. Tổng thời gian giảm bao nhiêu?",
    "options": [
      { "text": "15 phút", "explanation": "Đó là phần giảm của nhánh B, nhưng bước gộp vẫn phải chờ nhánh A." },
      { "text": "0 phút", "explanation": "Đúng. Đường găng là A rồi gộp, dài 60 phút cả trước lẫn sau. Muốn nhanh hơn thì phải rút ngắn A.", "correct": true },
      { "text": "7,5 phút, vì hai nhánh chia đôi", "explanation": "Các bước chạy song song thì lấy cái chậm nhất, không lấy trung bình." }
    ]
  },
  {
    "id": "su-co-dem",
    "prompt": "2 giờ sáng, phiên bản 7 vừa lên thay phiên bản 6 thì tỉ lệ lỗi tăng gấp ba. Việc đầu tiên nên làm?",
    "options": [
      { "text": "Trỏ alias `champion` về phiên bản 6, rồi mới tìm nguyên nhân", "explanation": "Đúng. Chỉ đổi một con trỏ nên mất vài giây. Khách hết bị ảnh hưởng, còn bạn có thời gian điều tra phiên bản 7 vẫn nằm nguyên trong sổ.", "correct": true },
      { "text": "Huấn luyện ngay phiên bản 8 trên dữ liệu mới nhất để thay thế", "explanation": "Mất nhiều giờ, trong khi chưa biết nguyên nhân. Phiên bản 8 có thể mắc đúng lỗi đó." },
      { "text": "Xóa phiên bản 7 khỏi sổ đăng ký để không ai dùng nhầm nữa", "explanation": "Xóa là mất bằng chứng để điều tra, và chưa chắc đã đưa phiên bản 6 trở lại." }
    ]
  },
  {
    "id": "khoang-tin-cay",
    "prompt": "Challenger có log loss thấp hơn champion 0,004 trên cùng tập test. Khoảng tin cậy 95% của mức chênh là $[-0{,}011;\\ +0{,}003]$. Hai mô hình tốn tài nguyên như nhau. Quyết định nào hợp lý?",
    "options": [
      { "text": "Đưa challenger lên, vì tính trung bình thì nó vẫn tốt hơn", "explanation": "Khoảng tin cậy chứa cả giá trị dương, tức là bản mới có thể tệ hơn. Mỗi lần thay mô hình cũng có rủi ro vận hành." },
      { "text": "Kết luận hai mô hình tốt bằng nhau, rồi chọn cái nào cũng được", "explanation": "Chưa đủ bằng chứng để nói khác nhau, không có nghĩa là đã chứng minh chúng bằng nhau." },
      { "text": "Giữ champion, gom thêm dữ liệu test nếu mức 0,004 đáng giá", "explanation": "Đúng. Khoảng hẹp dần theo $1/\\sqrt{n}$, nên thêm dữ liệu test sẽ trả lời được. Nếu 0,004 không đáng giá thì dừng ở đây.", "correct": true }
    ]
  }
]
```

### Bài tập

Dây chuyền chạy đêm phải xong trước 6 giờ sáng. Viết `critical_path(duration, needs)` trả về tổng thời gian khi có đủ máy, và danh sách các bước trên đường găng, theo công thức (1). Rồi trả lời: nếu được tăng tốc gấp đôi **một** bước, nên chọn bước nào?

````solution title="Lời giải"
Đi theo topological order, mỗi bước nhớ xem nó phải chờ ai lâu nhất. Từ bước xong cuối cùng, lần ngược lại là ra đường găng.

```python title="Đường găng và bước đáng tối ưu"
from graphlib import TopologicalSorter


def critical_path(duration: dict[str, float],
                  needs: dict[str, list[str]]) -> tuple[float, list[str]]:
    finish: dict[str, float] = {}
    waits_for: dict[str, str | None] = {}
    for v in TopologicalSorter(needs).static_order():
        last = max(needs[v], key=finish.__getitem__, default=None)
        waits_for[v] = last
        finish[v] = duration[v] + (finish[last] if last else 0.0)
    step = max(finish, key=finish.__getitem__)  # bước xong cuối cùng
    total, path = finish[step], []
    while step is not None:
        path.append(step)
        step = waits_for[step]
    return total, path[::-1]


needs = {"orders": [], "clicks": [], "clean": ["orders"],
         "sessions": ["clicks"], "features": ["clean", "sessions"],
         "train": ["features"], "report": ["train"]}
duration = {"orders": 10, "clicks": 25, "clean": 15, "sessions": 60,
            "features": 20, "train": 45, "report": 5}  # phút
total, path = critical_path(duration, needs)
print(f"tuần tự {sum(duration.values())} phút, song song {total:.0f} phút")
print("đường găng:", " -> ".join(path))
for step in duration:
    faster = {**duration, step: duration[step] / 2}
    new, new_path = critical_path(faster, needs)
    note = "" if new_path == path else ", đường găng đổi"
    print(f"  {step:9s} nhanh gấp đôi: {total:.0f} -> {new:g}{note}")
```

```output
tuần tự 180 phút, song song 155 phút
đường găng: clicks -> sessions -> features -> train -> report
  orders    nhanh gấp đôi: 155 -> 155
  clicks    nhanh gấp đôi: 155 -> 142.5
  clean     nhanh gấp đôi: 155 -> 155
  sessions  nhanh gấp đôi: 155 -> 125
  features  nhanh gấp đôi: 155 -> 145
  train     nhanh gấp đôi: 155 -> 132.5
  report    nhanh gấp đôi: 155 -> 152.5
```

Chọn `sessions`. Bước `orders` và `clean` nằm ngoài đường găng nên tối ưu chúng không đổi được gì. Hãy tính lại sau mỗi lần tối ưu: khi `sessions` đủ nhanh, đường găng có thể chuyển sang nhánh kia.
````

Luyện thêm:

- Viết code có máy chấm: [kiểm tra schema](/practice/kiem-tra-schema), [thử lại khi lỗi](/practice/thu-lai-khi-loi), [thứ tự môn học](/practice/thu-tu-mon-hoc) (sắp xếp một DAG).
- [Bộ đề thống kê](/problems/thong-ke): khoảng tin cậy và so sánh theo cặp.

Mô hình đã được duyệt và có tên trong sổ. Bài [serving và tối ưu inference](/lesson/serving-va-toi-uu-inference) đưa nó ra trước người dùng, đủ nhanh và đủ rẻ.
