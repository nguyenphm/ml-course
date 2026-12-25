## Trực giác

Thứ Hai, mô hình dự đoán bom hàng bắt đầu cho kết quả lạ. Bạn mở máy chủ và thấy file `model_final_v2_THAT_SU_CUOI.pkl`. Ai huấn luyện nó? Trên dữ liệu ngày nào? Bản tốt của tuần trước nằm ở đâu? Người biết câu trả lời đang nghỉ phép.

Bài [Hệ sinh thái MLE](/lesson/he-sinh-thai-mle) đã cho biết kết quả là hàm của năm thứ: code, dữ liệu, môi trường, cấu hình và seed. Ghi tay cả năm thì làm được vài lần. Khi cả đội huấn luyện lại mỗi tuần, cần máy ghi thay người.

Hãy nghĩ tới bếp của một chuỗi nhà hàng. Đầu bếp giỏi nấu ngon ở nhà là chuyện của notebook. Chuỗi nhà hàng cần: công thức viết ra giấy (**pipeline**), nhãn ngày trên từng lô nguyên liệu (**data versioning**), sổ ghi mọi lần nấu thử (**experiment tracking**), và bảng ghi món nào đang được bán (**model registry**). Khi khách kêu ca, quản lý lần ngược được tới đúng lô nguyên liệu, và đổi lại món cũ trong một phút.

| Thành phần | Câu hỏi nó trả lời | Công cụ hay gặp |
|---|---|---|
| Orchestration | Bước nào chạy trước, hỏng thì làm sao? | Airflow, Dagster, Prefect |
| Data versioning | Mô hình học từ đúng dữ liệu nào? | DVC, lakeFS, bảng Delta hoặc Iceberg |
| Experiment tracking | Đã thử gì, kết quả ra sao? | MLflow, Weights & Biases |
| Model registry | Bản nào đang phục vụ, quay lại bản nào? | MLflow Model Registry |
| CI/CD | Thay đổi này có an toàn để đưa lên không? | GitHub Actions, GitLab CI |

Bạn không cần tất cả ngay từ ngày đầu. Bài này tự viết bản tí hon của từng phần, để bạn thấy bên trong không có phép màu nào, rồi mới dùng công cụ thật.

## Nền tảng toán học

### Pipeline là một đồ thị có hướng

Mỗi bước là một đỉnh, mỗi cạnh $u \to v$ nghĩa là $v$ cần đầu ra của $u$. Đồ thị không được có vòng, nên gọi là **DAG** (directed acyclic graph). Không có vòng thì luôn xếp được các bước thành hàng sao cho bước nào cũng đứng sau thứ nó cần (**topological order**).

Các bước không phụ thuộc nhau có thể chạy song song. Khi đủ máy, thời điểm sớm nhất mà bước $v$ xong là:

$$
f_v = a_v + \max_{u \in \operatorname{pre}(v)} f_u
\tag{1}
$$

- $a_v$: thời gian chạy bước $v$. $\operatorname{pre}(v)$: tập các bước mà $v$ cần; nếu rỗng thì phần $\max$ bằng 0. $f_v$: vô hướng.

Tổng thời gian của pipeline là $\max_v f_v$, tức độ dài của **đường găng** (critical path). Tối ưu một bước nằm ngoài đường găng không làm pipeline nhanh hơn một giây nào.

### Dấu vân tay và cache

Chạy lại từ đầu mỗi khi sửa một tham số thì quá chậm. Ta gán cho mỗi bước một **dấu vân tay** tính từ mọi thứ ảnh hưởng tới kết quả:

$$
k_v = H\left(c_v \,\|\, \theta_v \,\|\, h_{u_1} \,\|\, \cdots \,\|\, h_{u_m}\right),
\qquad
h_u = H(o_u)
\tag{2}
$$

- $H$: hàm băm SHA-256, trả về 256 bit. $\|$: phép nối chuỗi. $c_v$: code của bước $v$. $\theta_v$: tham số mà bước đó dùng. $o_u$: đầu ra của bước $u$, với $u_1, \dots, u_m$ là các bước mà $v$ cần.

Nếu $k_v$ đã có trong kho thì lấy kết quả cũ, không chạy. Vì $k_v$ dùng mã băm của **nội dung** đầu ra chứ không phải thời gian sửa file, một thay đổi không ảnh hưởng tới kết quả sẽ không lan xuống dưới. Đây cũng là cách DVC và Git lưu dữ liệu: địa chỉ của một file chính là mã băm của nó, nên hai phiên bản giống nhau chỉ tốn chỗ một lần.

Hai nội dung khác nhau có thể trùng mã không? Với $n$ đối tượng, xác suất có ít nhất một cặp trùng xấp xỉ:

$$
P \approx \frac{n^2}{2^{257}}
\tag{3}
$$

Với một nghìn tỉ file ($n = 10^{12}$), con số là khoảng $4 \times 10^{-54}$. Bạn có thể yên tâm.

### Cổng duyệt mô hình

Mô hình mới (**challenger**) chỉ được thay mô hình đang chạy (**champion**) khi có bằng chứng. So hai mô hình trên **cùng** tập test, tính hiệu loss từng mẫu:

$$
d_i = \ell\left(y_i, \hat{p}_i^{\text{new}}\right) - \ell\left(y_i, \hat{p}_i^{\text{old}}\right),
\qquad
\bar{d} \pm 1.96 \, \frac{s_d}{\sqrt{n}}
\tag{4}
$$

- $\ell$: loss của một mẫu, ví dụ log loss. $\hat{\mathbf{p}}^{\text{new}}, \hat{\mathbf{p}}^{\text{old}}, \mathbf{d}$: $(n)$. $\bar{d}, s_d$: trung bình và độ lệch chuẩn của $\mathbf{d}$, vô hướng.

Duyệt khi **cận trên** của khoảng tin cậy nhỏ hơn 0: ngay cả trong trường hợp xấu, mô hình mới vẫn tốt hơn. So theo cặp nhạy hơn nhiều so với so hai con số trung bình riêng lẻ, vì mẫu khó thì khó với cả hai và phần đó triệt tiêu trong $d_i$.

Có lúc bạn chỉ cần mô hình mới **không tệ hơn đáng kể**, ví dụ khi nó rẻ hơn mười lần. Khi đó so cận trên với một mức chấp nhận được $\epsilon > 0$ thay cho 0.

## Trực quan hóa và video

![Trái: một pipeline gồm năm bước, đổi tham số huấn luyện thì chỉ hai bước train và evaluate phải chạy lại, ba bước đầu lấy từ cache. Phải: model registry với ba phiên bản, alias champion trỏ vào phiên bản 2, phiên bản 3 bị cổng duyệt từ chối, và mũi tên rollback về phiên bản 1.](/images/dag-va-registry.svg)

**Tự thử:**

1. Ở hình trái, nếu có thêm một dòng dữ liệu thô thì những bước nào phải chạy lại? Nếu chỉ đổi định dạng của báo cáo trong bước evaluate thì sao?
2. Ở hình phải, rollback thay đổi điều gì? Có file mô hình nào bị chép hay xóa không?
3. Vẽ pipeline của dự án gần nhất bạn làm. Bước nào hiện đang được làm bằng tay?

### Video tham khảo

```video
{
  "title": "MLOps Zoomcamp 2.2: Getting started with MLflow",
  "source": "DataTalksClub",
  "youtubeId": "cESCQE9J3ZE",
  "searchQuery": "DataTalksClub MLOps Zoomcamp experiment tracking MLflow"
}
```

```video
{
  "title": "Versioning Data with DVC (Hands-On Tutorial!)",
  "source": "DVC",
  "youtubeId": "kLKBcPonMYw",
  "searchQuery": "DVC versioning data tutorial DVCorg"
}
```

```video
{
  "title": "MLOps Zoomcamp: orchestration và ML pipelines",
  "source": "DataTalksClub",
  "searchQuery": "DataTalksClub MLOps Zoomcamp orchestration ML pipelines"
}
```

## Code thực hành

### Một bộ chạy pipeline có cache

Năm bước, mỗi bước là một hàm thuần: cùng đầu vào thì cùng đầu ra. `version` đóng vai mã băm của code, tăng lên mỗi khi bạn sửa hàm.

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

Đổi `lam` thì chỉ `train` và `evaluate` chạy lại. Hàng thứ năm thú vị hơn: hàm `clean` được viết lại nên phải chạy, nhưng đầu ra không đổi, nên mã băm $h_u$ không đổi và mọi bước sau dùng lại cache. Hàng cuối cho thấy kho nhớ cả các phiên bản cũ, quay về một thí nghiệm trước không tốn gì.

Các công cụ thật thêm vào đây lịch chạy, thử lại khi lỗi, chạy song song trên nhiều máy và giao diện xem log. Ý tưởng cốt lõi không khác.

### Kiểm tra dữ liệu trước khi huấn luyện

Code có unit test, dữ liệu cũng cần. Mỗi lô mới phải qua một danh sách kỳ vọng, và pipeline **dừng** nếu có lỗi, thay vì lặng lẽ huấn luyện trên rác.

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

Bốn lô lỗi đều đúng kiểu dữ liệu và không có ô trống, nên code huấn luyện sẽ chạy trơn tru trên cả bốn. Lô "đổi mã thành phố" là loại hiểm nhất: sau one-hot, mọi đơn ở TP.HCM thành hàng toàn số 0.

Các ngưỡng 0,5 và 2 cố tình rất rộng. Bước này để chặn dữ liệu **hỏng**. Phát hiện dữ liệu **trôi dần** là việc của [bài về drift](/lesson/giam-sat-va-drift).

### Registry và cổng duyệt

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

Bản 2 thắng vì dữ liệu có tương tác mà hồi quy logistic không biểu diễn được. Bản 3 học trên nhãn lệch hàng và bị chặn lại dù pipeline chạy không báo lỗi gì. Rollback chỉ đổi một con trỏ nên xong ngay lập tức, không phải huấn luyện lại.

Trong thực tế, cổng duyệt còn kiểm tra thêm: loss trên từng nhóm người dùng quan trọng, độ trễ, kích thước mô hình.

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

Đây là MLflow 3.19. Mỗi `run` lưu tham số, metric và mô hình, và `mlflow ui` cho xem, lọc, so sánh trên trình duyệt. Code phục vụ gọi `models:/bom-hang@champion` nên đổi mô hình không cần sửa code. Nếu đọc hướng dẫn cũ, bạn sẽ gặp các **stage** như "Staging" và "Production": chúng đã bị deprecated, và alias là cách thay thế.

Hai metric chọn hai mô hình khác nhau: AUC cao nhất ở `max_depth=5`, log loss thấp nhất ở `max_depth=2`. Cây sâu hơn xếp hạng tốt hơn nhưng có những lá toàn một lớp, cho xác suất đúng bằng 0 hoặc 1, và log loss phạt rất nặng khi chúng sai. Chọn metric nào phải quay về [quyết định cần đưa ra](/lesson/thiet-ke-he-thong-ml): cần thứ hạng hay cần xác suất đúng?

### Phiên bản hóa dữ liệu với DVC

**DVC** giữ file lớn ở kho riêng (S3, Google Cloud Storage, ổ mạng) và chỉ commit vào Git một file nhỏ chứa mã băm. Pipeline khai báo trong `dvc.yaml`:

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

`deps`, `params` và `outs` chính là $h_u$, $\theta_v$ và $o_v$ trong (2). Phiên làm việc dưới đây chạy bằng DVC 3.67, đã lược các dòng gợi ý:

```bash
$ dvc add data/orders.csv      # tạo data/orders.csv.dvc chứa mã băm
$ dvc repro                    # lần đầu: chạy prepare rồi train
$ git add -A && git commit -m "Baseline, max_depth 12"

$ sed -i 's/max_depth: 12/max_depth: 4/' params.yaml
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

Muốn quay về đúng trạng thái của ba tháng trước: `git checkout <commit>` rồi `dvc checkout`. Code, tham số, dữ liệu và mô hình cùng lùi về một lúc.

### CI/CD: máy kiểm tra thay bạn

**CI** (continuous integration) chạy kiểm tra cho mỗi thay đổi. Với ML, ngoài test code còn có test dữ liệu và cổng duyệt mô hình:

```yaml
name: Kiểm tra mô hình
on: pull_request
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v6
        with:
          python-version: "3.13"
      - run: pip install -r requirements.lock
      - run: pytest tests/              # hàm đặc trưng, hàm loss
      - run: dvc pull                   # tải dữ liệu theo mã băm
      - run: dvc repro                  # chỉ chạy bước bị ảnh hưởng
      - run: python src/gate.py         # thoát mã khác 0 nếu bị từ chối
```

`src/gate.py` là hàm `gate` ở trên, kết thúc bằng `sys.exit(1)` khi mô hình không đạt. Khi đó pull request bị chặn. **CD** (continuous delivery) làm phần còn lại sau khi merge: đóng gói, đăng ký phiên bản và triển khai dần, chủ đề của [bài cuối](/lesson/giam-sat-va-drift).

## Bẫy thường gặp trong production

### Phụ thuộc không khai báo

Bước `load` chạy `SELECT * FROM orders WHERE day >= now() - 90`. Tham số không đổi, code không đổi, nhưng kết quả mỗi ngày một khác. Cache trả về dữ liệu cũ mà không ai biết, còn chạy lại thì không ra kết quả cũ. Mọi thứ ảnh hưởng tới đầu ra phải nằm trong (2): truyền ngày chốt dữ liệu làm tham số, cố định phiên bản image, truyền seed. Nếu một bước buộc phải đọc thế giới bên ngoài, hãy lưu ngay một bản chụp bất biến rồi cho mọi bước sau đọc bản chụp đó.

### Chạy lại làm dữ liệu nhân đôi

Job đêm qua hỏng giữa chừng, orchestrator tự chạy lại, và 30% đơn hàng xuất hiện hai lần. Bước ghi dữ liệu phải **idempotent**: chạy một lần hay năm lần đều cho cùng kết quả. Cách làm phổ biến là ghi đè cả phân vùng của ngày đó, thay vì nối thêm.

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

### Tin tưởng một file pickle

`pickle.loads` có thể chạy **code bất kỳ** nằm trong file. Tải mô hình `.pkl` từ nguồn lạ cũng nguy hiểm như chạy một chương trình lạ. Mã băm trong registry ở trên chỉ chứng minh file không bị sửa sau khi đăng ký, không chứng minh nó an toàn. Với mô hình từ bên ngoài, hãy dùng định dạng chỉ chứa số: safetensors cho trọng số mạng, ONNX cho đồ thị tính toán. Đó cũng là lý do MLflow lưu mô hình scikit-learn bằng skops và bắt bạn liệt kê rõ các kiểu dữ liệu mình tin.

Pickle còn gắn với phiên bản thư viện. File lưu bằng scikit-learn 1.8 có thể không mở được, hoặc tệ hơn là mở được mà cho kết quả khác, ở phiên bản sau. Ngay cả code huấn luyện cũng vậy: từ scikit-learn 1.10, tham số `C` quen thuộc của `LogisticRegression` đã bị deprecated để thay bằng `alpha`. Luôn lưu lockfile cùng mô hình.

### So hai mô hình trên hai tập test khác nhau

Champion có log loss 0,31 ghi từ tháng trước. Challenger đạt 0,29 trên tập test của tháng này. Con số đẹp hơn có thể chỉ vì tháng này dễ đoán hơn. Cổng duyệt phải chấm lại **cả hai** trên cùng một tập, như hàm `gate` ở trên. Và nếu dùng cùng một tập test để duyệt năm này qua năm khác, bạn đang dần overfit vào nó, nên hãy thay bằng dữ liệu mới định kỳ.

### Mật khẩu nằm trong tham số thí nghiệm

`log_params(vars(config))` rất tiện, tới khi `config` chứa chuỗi kết nối cơ sở dữ liệu. Giờ mật khẩu hiện trên giao diện cho cả công ty xem. Đọc bí mật từ biến môi trường hoặc secret manager, và chỉ ghi các tham số được liệt kê rõ.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "cache-cu",
    "prompt": "Bạn sửa một hằng số trong `utils.py`, file được `train.py` import. `dvc repro` báo \"Stage 'train' didn't change, skipping\". Vì sao?",
    "options": [
      { "text": "DVC chỉ theo dõi file dữ liệu, không theo dõi code", "explanation": "DVC theo dõi mọi thứ nằm trong `deps`, kể cả file code." },
      { "text": "`utils.py` không có trong `deps`, nên dấu vân tay của bước không đổi", "explanation": "Đúng. Công cụ chỉ biết những gì bạn khai báo, nó không tự phân tích lệnh import. Thêm `utils.py` hoặc cả thư mục `src/` vào `deps`.", "correct": true },
      { "text": "Hai mã băm của `utils.py` tình cờ trùng nhau", "explanation": "Theo (3), khả năng này nhỏ tới mức không cần nghĩ tới." }
    ]
  },
  {
    "id": "duong-gang",
    "prompt": "Pipeline có hai nhánh song song rồi gộp lại: nhánh A mất 50 phút, nhánh B mất 20 phút, bước gộp 10 phút. Kỹ sư tối ưu nhánh B từ 20 xuống 5 phút. Tổng thời gian giảm bao nhiêu?",
    "options": [
      { "text": "15 phút", "explanation": "Đó là phần giảm của nhánh B, nhưng bước gộp vẫn phải chờ nhánh A." },
      { "text": "0 phút", "explanation": "Đúng. Đường găng là A rồi gộp, dài 60 phút trước và sau. Nhánh B rẻ hơn về tiền máy, nhưng muốn nhanh hơn thì phải rút ngắn A.", "correct": true },
      { "text": "7,5 phút, vì hai nhánh chia đôi", "explanation": "Thời gian của các bước song song là giá trị lớn nhất, không phải trung bình." }
    ]
  },
  {
    "id": "su-co-dem",
    "prompt": "2 giờ sáng, phiên bản 7 vừa lên thay phiên bản 6 thì tỉ lệ lỗi tăng gấp ba. Việc đầu tiên nên làm?",
    "options": [
      { "text": "Trỏ alias `champion` về phiên bản 6, rồi mới tìm nguyên nhân", "explanation": "Đúng. Rollback chỉ đổi một con trỏ nên mất vài giây và không cần huấn luyện gì. Người dùng hết bị ảnh hưởng, còn bạn có thời gian điều tra phiên bản 7 vẫn nằm nguyên trong registry.", "correct": true },
      { "text": "Huấn luyện lại phiên bản 8 trên dữ liệu mới nhất", "explanation": "Mất nhiều giờ, trong khi chưa biết nguyên nhân. Phiên bản 8 có thể mắc đúng lỗi đó." },
      { "text": "Xóa phiên bản 7 khỏi registry", "explanation": "Xóa làm mất bằng chứng để điều tra, và chưa chắc đã đưa phiên bản 6 trở lại phục vụ." }
    ]
  },
  {
    "id": "khoang-tin-cay",
    "prompt": "Challenger có log loss thấp hơn champion 0,004 trên tập test chung. Khoảng tin cậy 95% của hiệu là $[-0.011,\\ +0.003]$. Hai mô hình tốn tài nguyên như nhau. Quyết định nào hợp lý?",
    "options": [
      { "text": "Triển khai, vì trung bình tốt hơn", "explanation": "Khoảng tin cậy chứa 0 và cả giá trị dương, tức là mô hình mới có thể tệ hơn. Mỗi lần thay mô hình cũng có rủi ro vận hành." },
      { "text": "Kết luận hai mô hình tốt bằng nhau", "explanation": "Chưa đủ bằng chứng để nói khác nhau không phải là bằng chứng rằng chúng bằng nhau." },
      { "text": "Giữ champion, gom thêm dữ liệu test nếu mức cải thiện 0,004 đáng giá", "explanation": "Đúng. Độ rộng của khoảng giảm theo $1/\\sqrt{n}$, nên thêm dữ liệu test sẽ trả lời được câu hỏi. Nếu 0,004 không đáng giá thì dừng ở đây.", "correct": true }
    ]
  }
]
```

### Bài tập

Pipeline đêm phải xong trước 6 giờ sáng. Viết `critical_path(duration, needs)` trả về tổng thời gian khi có đủ máy và danh sách các bước trên đường găng, theo công thức (1). Rồi trả lời: nếu được phép tăng tốc gấp đôi **một** bước, nên chọn bước nào?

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

### Mang theo sang bài sau

- Pipeline là DAG. Dấu vân tay từ code, tham số và dữ liệu cho phép chỉ chạy lại phần bị ảnh hưởng.
- Kiểm tra dữ liệu trước khi huấn luyện, và cho pipeline dừng khi dữ liệu sai.
- Registry giữ các phiên bản bất biến. Triển khai và rollback chỉ là đổi một alias.
- Mô hình mới phải thắng mô hình cũ trên cùng tập test, với khoảng tin cậy.

Mô hình đã được duyệt và có tên trong registry. Bài tiếp theo, [Serving mô hình và tối ưu inference](/lesson/serving-va-toi-uu-inference), đưa nó ra trước người dùng với độ trễ và chi phí chấp nhận được.
