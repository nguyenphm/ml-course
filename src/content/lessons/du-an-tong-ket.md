Đây là bài cuối của lộ trình chính, và là dự án dài nhất của khóa học. Bạn sẽ làm ra một sản phẩm ML chạy thật: có dữ liệu, có mô hình, có địa chỉ để người khác gọi vào, có kiểm tra tự động, và có một trang giới thiệu mà bạn tự tin gửi cho nhà tuyển dụng.

Để bạn không phải bắt đầu từ thư mục trống, khóa học có sẵn một **khung code chạy được ngay**: dịch vụ gợi ý giá thuê nhà, làm tiếp từ [dự án ở Module 2](/lesson/du-an-du-lieu-bang). Hãy chạy thử nó trước, hiểu từng phần, rồi thay dần bằng đề tài của bạn.

```video
{
  "title": "Hướng dẫn triển khai mô hình Machine Learning siêu đơn giản",
  "source": "Việt Nguyễn AI",
  "youtubeId": "o9Si96339Ig",
  "searchQuery": "Việt Nguyễn AI Hướng dẫn triển khai mô hình Machine Learning siêu đơn giản",
  "length": "22:01",
  "lang": "vi",
  "note": "Đưa một mô hình ML thành trang web chạy được, bằng tiếng Việt. Xem trước để hình dung sản phẩm cuối cùng trông ra sao."
}
```

## Sau bốn tuần bạn có gì

- Một kho code trên GitHub mà người lạ làm theo hướng dẫn là chạy được trong mười phút.
- Một **API**: chương trình khác gửi thông tin vào, nhận dự đoán ra.
- Một con số cho biết mô hình tốt tới đâu, đặt cạnh cách làm đơn giản nhất.
- Test và kiểm tra tự động mỗi lần bạn sửa code.
- Một cách biết khi nào mô hình đã cũ.
- Một trang viết kể lại câu chuyện, đọc trong hai phút là hiểu.

Phần lớn những thứ này đã có trong Module 5. Bài này nối chúng lại với nhau.

## Chạy thử khung code

Khung code chạy được với Python từ 3.11 đến 3.14. Gõ `python --version` xem máy bạn đang có bản nào; nếu là 3.15 thì cài thêm bản 3.14 theo [hướng dẫn ở bài 0.3](/lesson/may-tinh-va-ngon-ngu-lap-trinh?muc=can-cai-gi-de-hoc-khoa-nay), vì NumPy, pandas và scikit-learn ở đúng phiên bản của bài chưa có bản cài sẵn cho 3.15.

Mở terminal và gõ lần lượt. Dòng nào chỉ dành cho Windows thì có ghi chú bên cạnh.

```bash title="Lấy khung code về và chạy"
git clone --depth 1 https://github.com/nguyenphm/ml-course.git
cp -r ml-course/capstone gia-thue
cd gia-thue
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt

python -m gia_thue.train           # học, chấm điểm, lưu mô hình
python -m pytest -q                # chạy 11 test
uvicorn gia_thue.app:app --reload  # bật dịch vụ
```

Lệnh huấn luyện chạy khoảng hai giây và in ra:

```json
{
  "phien_ban": "72a09ecc",
  "so_tin_hoc": 946,
  "so_tin_thi": 254,
  "mae": 0.318,
  "ti_le_dat": 0.89
}
```

Nghĩa là: học trên 946 tin trước tháng 10, thi trên 254 tin từ tháng 10 trở đi, và 89% số tin đoán lệch không quá 15%. Nếu nhân giá mỗi mét vuông của khu với diện tích như người môi giới hay làm, con số đó chỉ là 64%. Mã phiên bản trên máy bạn có thể khác, và bạn sẽ hiểu vì sao ở phần dưới.

Dịch vụ bật xong thì mở `http://localhost:8000/docs`. Đây là trang FastAPI tự tạo từ code của bạn: chọn `POST /goi-y`, bấm **Try it out**, điền thông tin một căn phòng rồi bấm **Execute**. Phòng trọ 22 m² ở Gò Sen, nội thất cơ bản, có máy lạnh, cách trung tâm 3 km, sẽ nhận về:

```json
{"gia": 3.3, "thap": 3.1, "cao": 3.9, "phien_ban": "72a09ecc"}
```

Gọi vào tháng 8 hay tháng 9 thì giá cao hơn một chút, vì mô hình biết đó là mùa nhập học.

Dữ liệu ở đây là mô phỏng, thành phố và các khu đều không có thật. Đừng dùng nó để định giá nhà ngoài đời.

## Các phần nối với nhau ra sao

![Sơ đồ khung code. Hàng trên, lúc huấn luyện: nha-tro.csv đi qua du_lieu.py, tới train.py học và chấm, đạt 80% thì lưu gia-thue.joblib. Hàng dưới, lúc phục vụ: chủ nhà điền form, đi qua cùng file du_lieu.py, tới app.py nhận yêu cầu POST /goi-y rồi trả về giá gợi ý. app.py nạp gia-thue.joblib lúc khởi động. giam_sat.py đọc nhật ký của app.py và báo khi nào cần huấn luyện lại.](/images/kien-truc-du-an-tong-ket.svg)

Hình có hai con đường. Đường xanh dương chạy khi bạn có dữ liệu mới. Đường cam chạy suốt ngày, mỗi khi có người hỏi. Chỗ dễ hỏng nhất là nơi hai đường phải giống nhau, và đó là ô xanh lá ở giữa.

### Một hàm tạo đặc trưng, hai nơi cùng gọi

```python no-run title="gia_thue/du_lieu.py" file="capstone/gia_thue/du_lieu.py"
def dac_trung(df: pd.DataFrame) -> pd.DataFrame:
    """Từ các cột người dùng điền thành các cột mô hình đọc."""
    X = df[list(KIEU)].astype(KIEU)
    X["log_dt"] = np.log(X["dien_tich"])
    for t in TIEN_ICH:
        X[t] = X["mo_ta"].str.contains(t, regex=False).astype(int)
    X["tang_tro"] = X["tang"] * (X["loai"] == "phòng trọ")
    X["tang_mini"] = X["tang"] * (X["loai"] == "căn hộ mini")
    X["xa_nha"] = X["cach_trung_tam"] * (X["loai"] == "nhà nguyên căn")
    X["mua_nhap_hoc"] = X["ngay_dang"].dt.month.isin([8, 9]).astype(int)
    return X[SO + NHOM]
```

Lỗi hay gặp nhất khi đưa mô hình ra chạy thật là **training-serving skew**: lúc huấn luyện tính đặc trưng một kiểu, lúc phục vụ tính một kiểu khác. Không có gì báo lỗi, chỉ là dự đoán sai dần. Cách phòng đơn giản nhất: chỉ có một hàm, và cả hai nơi đều gọi nó.

`KIEU` là bảng ghi kiểu dữ liệu của từng cột. Ô để trống trong yêu cầu gửi lên sẽ thành `None`, và cả cột biến thành kiểu lạ. Dòng `astype(KIEU)` kéo mọi thứ về đúng kiểu mà mô hình đã thấy khi học.

Nếu vừa làm [bài 2.8](/lesson/du-an-du-lieu-bang), bạn sẽ thấy ở đây thiếu cột `so_ngay`, và đó là cố ý. Ở bài 2.8, mô hình chỉ đoán cho ba tháng kế tiếp. Còn dịch vụ này có thể được bật vào năm sau hoặc năm sau nữa, trong khi dữ liệu dừng ở cuối năm 2025. Kéo một đường thẳng đi xa như vậy là đoán mò. Khung code chọn giữ mức giá của lúc học, chịu 89% thay vì 91%, và trông vào việc huấn luyện lại đều đặn.

### Huấn luyện có cổng chặn

```python no-run title="gia_thue/train.py" file="capstone/gia_thue/train.py"
def phien_ban() -> str:
    """Đổi dữ liệu hoặc đổi code huấn luyện thì mã này đổi theo."""
    ma = hashlib.sha256(DU_LIEU.read_bytes())
    for ten in ("du_lieu.py", "train.py"):
        ma.update((Path(__file__).parent / ten).read_bytes())
    return ma.hexdigest()[:8]


def main() -> None:
    df = lam_sach(pd.read_csv(DU_LIEU, parse_dates=["ngay_dang"]))
    hoc = df[df["ngay_dang"] < TU_NGAY_THI]
    thi = df[df["ngay_dang"] >= TU_NGAY_THI]
    m = tao_mo_hinh().fit(dac_trung(hoc), hoc["gia"])
    y, doan = thi["gia"].to_numpy(), m.predict(dac_trung(thi))

    ket_qua = {
        "phien_ban": phien_ban(),
        "so_tin_hoc": len(hoc),
        "so_tin_thi": len(thi),
        "mae": round(float(np.abs(doan - y).mean()), 3),
        "ti_le_dat": round(ti_le_dat(y, doan), 3),
    }
    print(json.dumps(ket_qua, ensure_ascii=False, indent=2))
    if ket_qua["ti_le_dat"] < MUC_TIEU:
        sys.exit("Chưa đạt tiêu chí nên không lưu mô hình.")

    MO_HINH.parent.mkdir(exist_ok=True)
    khoang = np.quantile(y / doan, [0.1, 0.9]).tolist()
    joblib.dump({"mo_hinh": m, "khoang": khoang, **ket_qua}, MO_HINH)
```

Ba điều nên chép sang dự án của bạn:

- **Thi trên tương lai.** Tin từ ngày 1/10 trở đi không được đụng tới khi học.
- **Có cổng.** Dưới 80% thì chương trình thoát với mã lỗi và không lưu gì. Nhờ vậy không ai lỡ tay đưa một mô hình kém ra ngoài.
- **Có mã phiên bản.** Mã được tính từ dữ liệu và code huấn luyện, nên đổi một trong hai là mã đổi theo. Mỗi dự đoán trả về đều kèm mã này. Ba tháng sau có người hỏi "sao hôm đó hệ thống báo 3,3 triệu", bạn biết chính xác mô hình nào đã trả lời.

Còn một lựa chọn bạn phải tự cân nhắc. Mô hình được lưu chỉ học tin trước 1/10, nên vừa đưa lên đã cũ ba tháng. Có hai cách làm, cách nào cũng có lý:

- **Lưu đúng mô hình vừa thi**, như khung code. 89% là điểm của chính nó.
- **Thi đạt rồi thì học lại trên toàn bộ 1.200 tin, xong mới lưu.** Mô hình biết cả quý cuối năm, nhưng không còn tin nào để chấm nó. 89% lúc này là điểm của cách làm, không phải của mô hình đang chạy.

Nơi nào dữ liệu đổi nhanh thì hay chọn cách thứ hai. Nếu bạn cũng vậy, hãy giữ nguyên mọi thiết lập đã thi đạt, và theo dõi sát mấy tuần đầu.

### API từ chối dữ liệu sai ngay từ cửa

```python no-run title="gia_thue/app.py" file="capstone/gia_thue/app.py"
class Tin(BaseModel):
    """Những gì chủ nhà điền. Sai kiểu, sai khoảng thì bị từ chối ngay."""
    khu: str = Field(min_length=1, max_length=50)
    loai: Literal["phòng trọ", "căn hộ mini", "nhà nguyên căn"]
    cach_trung_tam: float = Field(ge=0, le=50)
    dien_tich: float | None = Field(default=None, ge=4, le=500)
    tang: int = Field(default=0, ge=0, le=50)
    noi_that: Literal["trống", "cơ bản", "đầy đủ"] | None = None
    wc_rieng: bool = True
    gac_lung: bool = False
    tuoi_nha: float | None = Field(default=None, ge=0, le=150)
    mo_ta: str = Field(default="", max_length=500)
```

Lớp `Tin` mô tả một yêu cầu hợp lệ. Gửi `"loai": "lâu đài"` hay diện tích âm thì người gọi nhận mã lỗi 422 kèm lời giải thích sai ở ô nào, còn mô hình không phải chạy. Những ô có `| None` được phép bỏ trống, vì ngoài đời chủ nhà hay quên điền.

```python no-run title="gia_thue/app.py" file="capstone/gia_thue/app.py"
@app.post("/goi-y")
def goi_y(tin: Tin, request: Request) -> GoiY:
    goi, luc = request.app.state.goi, datetime.now()
    hang = tin.model_dump() | {"ngay_dang": luc}
    gia = float(goi["mo_hinh"].predict(dac_trung(pd.DataFrame([hang])))[0])
    # Mỗi yêu cầu một dòng JSON, để sau này còn biết người dùng gửi gì
    ghi = tin.model_dump() | {"luc": luc.isoformat(), "gia": round(gia, 2),
                              "phien_ban": goi["phien_ban"]}
    nhat_ky.info(json.dumps(ghi))
    thap, cao = goi["khoang"]
    return GoiY(gia=round(gia, 1), thap=round(gia * thap, 1),
                cao=round(gia * cao, 1), phien_ban=goi["phien_ban"])
```

Mỗi yêu cầu để lại một dòng nhật ký dạng JSON. Dòng đó trông có vẻ thừa cho tới ngày bạn cần biết người dùng thật đang gửi gì. Phần giám sát ở dưới sống nhờ nó.

### Test những thứ sẽ hỏng

```python no-run title="tests/test_app.py" file="capstone/tests/test_app.py"
def test_phong_rong_hon_thi_dat_hon(client):
    assert goi_y(client, dien_tich=40)["gia"] > goi_y(client)["gia"]


@pytest.mark.parametrize("doi", [
    {"khu": "Khu Chưa Có"}, {"dien_tich": None}, {"noi_that": None},
    {"mo_ta": "🙂 (đẹp*"},
])
def test_khong_sap_khi_dau_vao_la(client, doi):
    assert goi_y(client, **doi)["gia"] > 0


@pytest.mark.parametrize("doi", [
    {"dien_tich": -5}, {"loai": "lâu đài"}, {"cach_trung_tam": "xa"},
])
def test_tu_choi_dau_vao_sai(client, doi):
    assert client.post("/goi-y", json=PHONG | doi).status_code == 422
```

Không cần test rằng scikit-learn cộng trừ đúng. Hãy test ba loại: kết quả có hợp lẽ thường không (phòng rộng hơn thì đắt hơn), đầu vào lạ có làm sập không (khu chưa từng thấy, ô trống, ký tự đặc biệt), và đầu vào sai có bị từ chối không.

### Đóng gói, rồi để máy kiểm tra giúp

```docker title="Dockerfile" file="capstone/Dockerfile"
FROM python:3.14-slim
WORKDIR /app

# Cài thư viện trước khi chép code: sửa code thì không phải cài lại
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY gia_thue/ gia_thue/
COPY models/ models/

# Không chạy bằng quyền root
RUN useradd --system app
USER app

EXPOSE 8000
CMD ["uvicorn", "gia_thue.app:app", "--host", "0.0.0.0", "--port", "8000"]
```

Docker gói Python, thư viện, code và mô hình thành một **image**: chép sang máy nào cũng chạy y như nhau. Image của khung code nặng 674 MB, phần lớn là NumPy, SciPy, pandas và scikit-learn. Khi chạy, dịch vụ dùng khoảng 180 MB bộ nhớ.

```yaml title=".github/workflows/ci.yml" file="capstone/.github/workflows/ci.yml"
name: CI
on: [push, pull_request]

jobs:
  kiem-tra:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: "3.14"
          cache: pip
      - run: pip install -r requirements-dev.txt
      - run: python -m gia_thue.train    # chưa đạt tiêu chí thì dừng tại đây
      - run: python -m pytest -q
      - run: docker build -t gia-thue .
      - name: Khởi động thử image
        run: |
          docker run -d --name api -p 8000:8000 gia-thue
          curl --retry 20 --retry-delay 1 --retry-all-errors -fsS \
            http://localhost:8000/health
```

Mỗi lần bạn đẩy code lên, GitHub mượn một máy trống, cài lại từ đầu, huấn luyện, chạy test, đóng gói, bật thử. Bước nào hỏng thì bạn nhận email. Cách này gọi là **CI** (continuous integration, tích hợp liên tục). Nó bắt được đúng cái lỗi kinh điển "trên máy em chạy bình thường mà".

```video
{
  "title": "How to Deploy ML Solutions with FastAPI, Docker, & AWS",
  "source": "Shaw Talebi",
  "youtubeId": "pJ_nCklQ65w",
  "searchQuery": "Shaw Talebi How to Deploy ML Solutions with FastAPI, Docker, & AWS",
  "length": "28:48",
  "lang": "en",
  "note": "Đi từ FastAPI, qua Docker, tới một máy chủ trên AWS. Xem phần FastAPI và Docker trước, phần AWS để dành tới lúc triển khai."
}
```

## Giám sát: thử ngay tại đây

Mô hình học từ tin đăng tới hết tháng 9. Vài tháng sau, người dùng có còn giống như vậy không? Ta so phân phối của từng cột bằng PSI, đã học ở [bài giám sát](/lesson/giam-sat-va-drift): dưới 0,1 là yên tâm, trên 0,25 là phải xem lại.

Khối dưới đây dựng ba tình huống từ dữ liệu của khóa học.

```python title="Ba tuần, ba câu chuyện khác nhau"
import numpy as np
import pandas as pd

df = pd.read_csv("data/nha-tro-sach.csv")
goc = df[df["ngay_dang"] < "2025-10-01"]          # mô hình học ở đây
moi = df[df["ngay_dang"] >= "2025-10-01"]


def psi(goc: pd.Series, moi: pd.Series, so_khoang: int = 5) -> float:
    """Chia khoảng theo dữ liệu gốc, rồi so tỉ lệ rơi vào từng khoảng."""
    moc = np.unique(goc.quantile(np.arange(1, so_khoang) / so_khoang))
    ti_le = []
    for cot in (goc.dropna(), moi.dropna()):
        o = np.searchsorted(moc, cot, side="right")
        dem = np.bincount(o, minlength=len(moc) + 1)
        ti_le.append(np.clip(dem / len(cot), 1e-3, None))
    p, q = ti_le
    return float(((q - p) * np.log(q / p)).sum())


ngoai_thanh = moi[moi["cach_trung_tam"] > 8]
tuan = {
    "Tuần bình thường": moi,
    "Quảng cáo ở ngoại thành": pd.concat(
        [moi, ngoai_thanh.sample(200, replace=True, random_state=0)]),
    "Bản app mới": moi.assign(dien_tich=moi["dien_tich"] * 10.764),
}
for ten, yeu_cau in tuan.items():
    print(ten)
    for c in ("dien_tich", "cach_trung_tam", "tang"):
        v = psi(goc[c], yeu_cau[c])
        print(f"  {c:15s} PSI {v:.2f}" + "  <- xem lại" * (v > 0.25))
```

```output
Tuần bình thường
  dien_tich       PSI 0.01
  cach_trung_tam  PSI 0.03
  tang            PSI 0.01
Quảng cáo ở ngoại thành
  dien_tich       PSI 0.04
  cach_trung_tam  PSI 0.39  <- xem lại
  tang            PSI 0.12
Bản app mới
  dien_tich       PSI 5.47  <- xem lại
  cach_trung_tam  PSI 0.03
  tang            PSI 0.01
```

Hai tuần sau đều có chuông báo, nhưng cách xử lý trái ngược nhau.

- **Quảng cáo ở ngoại thành.** Người dùng thật sự thay đổi: nhiều phòng ở xa hơn hẳn. Hãy kiểm tra xem mô hình đoán nhóm đó tốt tới đâu, gom thêm dữ liệu ngoại thành, rồi huấn luyện lại.
- **Bản app mới.** Diện tích trung bình tăng gấp mười chỉ sau một đêm. Nhà không tự rộng ra như vậy. Bản cập nhật đã gửi diện tích theo feet vuông thay vì mét vuông. Việc cần làm là sửa app. Nếu huấn luyện lại trên dữ liệu này, bạn đang dạy mô hình học theo một lỗi.

Chuông báo chỉ nói "có gì đó khác". Hiểu nó khác vì sao vẫn là việc của bạn.

Trong khung code, `python -m gia_thue.giam_sat yeu-cau.jsonl` làm đúng việc này trên nhật ký thật của dịch vụ, và thoát với mã lỗi khi có cột vượt ngưỡng để bạn hẹn giờ cho nó tự chạy.

## Chọn đề tài của bạn

Một đề tài tốt trả lời được "có" cho cả bốn câu:

1. Có ai đó, kể cả chính bạn, thật sự cần nó không?
2. Dữ liệu có trong tay hôm nay chưa, hay còn phải "sẽ đi thu thập"?
3. Có biết đáp án đúng để chấm điểm không?
4. Bản đơn giản nhất có làm xong trong một buổi không?

Chưa nghĩ ra gì thì chọn một trong ba đề sau:

| Đề tài | Dữ liệu | Bản đầu tiên | Chỗ khó |
|---|---|---|---|
| Gợi ý giá thuê nhà | Có sẵn trong khung code, hoặc bảng bạn tự ghi từ tin đăng ở khu mình | Ridge, như khung code | Tin thật bẩn hơn dữ liệu mô phỏng nhiều |
| Phân loại góp ý của sinh viên | [UIT-VSFC](https://huggingface.co/datasets/uitnlp/vietnamese_students_feedback), 16.175 câu tiếng Việt có nhãn cảm xúc và chủ đề | TF-IDF và hồi quy logistic | Nhãn trung tính chỉ chiếm 4,3%, nên đừng nhìn accuracy |
| Hỏi đáp trên tài liệu của bạn | Quy chế của trường, sổ tay công ty, luật giao thông | Tìm bằng BM25, chưa cần LLM | Phải tự soạn khoảng 50 câu hỏi có đáp án để chấm |

Hai lưu ý về dữ liệu. Trước khi tự động lấy tin từ một trang web, đọc điều khoản của trang đó, và bỏ hết tên người, số điện thoại. Còn với bộ dữ liệu có sẵn, xem giấy phép: trang của UIT-VSFC ghi giấy phép là "unknown", nghĩa là dùng để học thì ổn, muốn dùng cho sản phẩm bán tiền thì phải hỏi tác giả.

```video
{
  "title": "The BEST ML Projects That Actually Land Jobs",
  "source": "Egor Howell",
  "youtubeId": "S0XIVb26Y7s",
  "searchQuery": "Egor Howell The BEST ML Projects That Actually Land Jobs",
  "length": "15:52",
  "lang": "en",
  "note": "Loại dự án nào khiến người tuyển dụng dừng lại đọc, và vì sao dự án Titanic thì không."
}
```

## Kế hoạch bốn tuần

Mỗi tuần dành khoảng 8 tới 10 giờ. Nguyên tắc quan trọng nhất: **cho cả con đường chạy thông trước, rồi mới làm từng đoạn tốt lên**. Ngay tuần đầu, API đã phải trả lời được, dù phía sau chỉ là một mô hình luôn đoán trung vị.

| Tuần | Việc | Xong khi |
|---|---|---|
| 1. Chạy thông | Viết nửa trang: ai dùng, đo bằng gì, bao nhiêu là đạt. Dọn dữ liệu, chia tập, thay dữ liệu và baseline vào khung code | `python -m ... .train` in ra điểm của baseline, API trả lời được |
| 2. Mô hình | Thử hai tới ba mô hình. Đọc kỹ 50 dự đoán sai nhất, sửa dữ liệu và đặc trưng theo đó | Vượt baseline rõ ràng, README có bảng so sánh |
| 3. Dịch vụ | Kiểm tra đầu vào, test, Docker, CI | Máy khác chạy được bằng một lệnh `docker run`, CI xanh |
| 4. Vận hành và kể lại | Đo tải, giám sát, đưa lên mạng, viết README, quay video ba phút | Một người bạn gọi được API từ máy của họ |

Bị trễ thì cắt độ phức tạp của mô hình trước, đừng cắt test hay README. Một mô hình tuyến tính có đủ các phần còn lại vẫn là sản phẩm. Một mạng nơ-ron nằm trong notebook thì chưa.

### Đưa lên mạng

Có Docker rồi thì chỗ nào cũng chạy được. Để thử nghiệm, có thể dùng gói miễn phí của Render: 512 MB bộ nhớ, tự ngủ sau 15 phút không ai gọi và mất khoảng một phút để thức dậy. Dịch vụ của ta dùng 180 MB nên vừa. Các gói miễn phí hay đổi, nên xem lại trang giá trước khi chọn.

```video
{
  "title": "Deploy ML models with FastAPI, Docker, and Heroku | Tutorial",
  "source": "AssemblyAI",
  "youtubeId": "h5wLuVDr0oc",
  "searchQuery": "AssemblyAI Deploy ML models with FastAPI, Docker, and Heroku Tutorial",
  "length": "18:45",
  "lang": "en",
  "note": "Một ví dụ khác, trọn vẹn trong 19 phút: FastAPI, Docker rồi đưa lên mạng. Heroku đã bỏ gói miễn phí nên hãy thay bằng nhà cung cấp khác."
}
```

## Tự chấm trước khi gửi ai xem

| Phần | Điểm | Được trọn điểm khi |
|---|---|---|
| Bài toán | 10 | README nói rõ ai dùng, đo bằng gì, bao nhiêu là đạt |
| Dữ liệu | 15 | Chia tập đúng cách, không rò rỉ, hàm dọn dữ liệu có test |
| Mô hình | 20 | Có baseline, có bảng so sánh, có đoạn phân tích lỗi |
| Dịch vụ | 20 | Đầu vào lạ không làm sập, đầu vào sai bị từ chối, có test cho cả hai |
| Làm lại được | 15 | Người khác làm theo README ra đúng con số của bạn |
| Vận hành | 10 | Có nhật ký, có số đo độ trễ, biết cách quay về bản cũ |
| Trình bày | 10 | Đọc README trong hai phút là hiểu, có nói thẳng giới hạn |

Từ 80 điểm là gửi đi được. Dưới 80 thì sửa phần thấp nhất trước, đừng thêm tính năng mới. Mục "Làm lại được" nên nhờ người khác chấm: đưa đường link cho một người bạn rồi ngồi xem họ làm, không nhắc gì cả.

## Kể lại dự án

README cần sáu mục, theo thứ tự này: dự án làm gì trong hai câu, một ảnh hoặc đường link chạy thử, cách chạy, bảng kết quả, sơ đồ, giới hạn đã biết. File `README.md` trong khung code là một mẫu để bạn sửa.

Trong CV, hãy viết kết quả thay cho danh sách công cụ:

> **Trước:** Làm project dự đoán giá nhà dùng Python, scikit-learn, FastAPI, Docker.
>
> **Sau:** Xây dịch vụ gợi ý giá thuê: 89% tin lệch không quá 15% trên dữ liệu ba tháng sau, so với 64% của cách tính theo mét vuông. Trả lời trong 206 ms ở p95 khi 8 người gọi cùng lúc. CI tự chặn mô hình dưới chuẩn.

Người phỏng vấn sẽ hỏi xoáy vào chính những con số đó. Tập trả lời năm câu này thành tiếng, rồi mới mở gợi ý:

1. Vì sao chia dữ liệu theo thời gian mà không chia ngẫu nhiên?
2. Có một tin đoán lệch 40%. Bạn đi tìm nguyên nhân thế nào?
3. Lượng người gọi tăng 20 lần thì chỗ nào hỏng trước?
4. Làm sao bạn biết mô hình đã cũ?
5. Nếu làm lại từ đầu, bạn đổi điều gì?

````solution
**Câu 1.** Khi chạy thật, mô hình luôn học từ quá khứ và đoán cho tương lai. Chia ngẫu nhiên để lộ giá của tháng 11 khi đoán tháng 10, nên điểm đẹp hơn thực tế.

**Câu 2.** Đi từ dữ liệu tới mô hình. Xem lại tin gốc trước: có gõ nhầm diện tích hay giá không? Dữ liệu đúng thì xem tin đó thuộc nhóm nào, nhóm đó có nhiều mẫu lúc học không, các tin giống nó có cùng sai một chiều không. Sai một mình là nhiễu, sai cả nhóm mới là việc phải sửa.

**Câu 3.** Phải đo rồi mới trả lời. Trên máy dùng để viết bài này, `tai_thu.py` đo được 56 yêu cầu mỗi giây. Một yêu cầu tốn khoảng 10 ms tính toán: 6,4 ms để dựng bảng pandas và tạo đặc trưng, 3,7 ms cho cả pipeline của scikit-learn, trong đó phép nhân của Ridge chỉ có 0,03 ms. Vậy mô hình gần như miễn phí, phần chậm là dựng bảng cho từng yêu cầu một. Dự đoán 1.000 hàng cùng lúc chỉ mất 5 ms. Ba hướng xử lý, từ dễ tới khó: chạy thêm vài tiến trình, gom nhiều yêu cầu thành một lô, viết lại phần đặc trưng không dùng pandas.

**Câu 4.** Theo dõi hai thứ. Đầu vào thì so bằng PSI mỗi tuần, biết ngay. Chất lượng thì so giá gợi ý với giá thật khi nhà được thuê, biết trễ vài tuần nhưng đó mới là câu trả lời cuối cùng.

**Câu 5.** Không có đáp án mẫu. Một câu trả lời hay kể ra được một quyết định cụ thể đã làm mất thời gian, và dấu hiệu nào lần sau sẽ giúp bạn nhận ra sớm hơn.
````

## Bẫy thường gặp

**Ba tuần cho mô hình, ba ngày cho phần còn lại.** Kết quả là một notebook điểm cao mà không ai chạy được. Hãy nối thông từ tuần đầu.

**Đưa mật khẩu và khóa API lên GitHub.** Có những chương trình quét các kho công khai cả ngày để tìm chúng. Để khóa trong biến môi trường, và ghi file `.env` vào `.gitignore` trước lần commit đầu tiên. Lỡ đưa lên rồi thì hủy khóa đó ngay. Xóa file ở commit sau là không đủ, vì lịch sử git vẫn còn giữ.

**Nạp file mô hình của người lạ.** File `.joblib` và `.pkl` có thể chứa code, và code đó chạy ngay khi bạn gọi `joblib.load`. Chỉ nạp file do chính bạn tạo ra. Phiên bản scikit-learn lúc nạp cũng phải trùng lúc lưu, vì vậy `requirements.txt` ghi rõ từng số phiên bản.

**Ghi dữ liệu cá nhân vào nhật ký.** Với đề tài hỏi đáp, câu hỏi của người dùng có thể chứa tên, địa chỉ, bệnh tình. Chỉ ghi những gì cần để giám sát, và đặt hạn xóa.

## Học gì tiếp theo?

Làm xong dự án này là bạn đã đi hết lộ trình chính. Những bài **Đào sâu** mà bạn bỏ qua dọc đường, giờ là lúc mở ra. Chọn **một** hướng gần với việc bạn muốn làm, đừng ôm hết:

| Bạn muốn làm | Học trong khóa này | Rồi đi xa hơn |
|---|---|---|
| Gợi ý sản phẩm, phim, bài hát | [Hệ gợi ý](/lesson/he-goi-y), [mạng cho đồ thị](/lesson/mang-do-thi) | [Khóa hệ gợi ý của Google](https://developers.google.com/machine-learning/recommendation) |
| Dự báo doanh số, lượng khách từng ngày | [Chuỗi thời gian](/lesson/chuoi-thoi-gian), [ARIMA và máy học](/lesson/arima-va-du-bao-bang-ml) | [Forecasting: Principles and Practice](https://otexts.com/fpppy/), bản dùng Python |
| Phân tích, thử nghiệm, khuyên sếp nên làm gì | [Thí nghiệm và nhân quả](/lesson/ab-test-va-nhan-qua), [suy luận Bayes](/lesson/suy-luan-bayes) | Khóa Statistical Rethinking ở [trang Video](/videos) |
| Bắt gian lận, đoán máy sắp hỏng | [Phát hiện bất thường](/lesson/phat-hien-bat-thuong), [giải thích mô hình](/lesson/giai-thich-mo-hinh) | Đề chống gian lận ở bài [thiết kế theo tình huống](/lesson/thiet-ke-he-thong-tinh-huong) |
| Camera soi lỗi sản phẩm, ảnh y tế | [Phát hiện vật thể và phân vùng](/lesson/phat-hien-vat-the-va-phan-vung), [ViT và CLIP](/lesson/vit-clip-da-phuong-thuc) | Khóa CS231N ở [trang Video](/videos) |
| Máy nghe, máy nói, tổng đài tự động | [Âm thanh và giọng nói](/lesson/am-thanh-va-giong-noi) | [Khóa audio của Hugging Face](https://huggingface.co/learn/audio-course) |
| Robot, trò chơi, chuỗi quyết định nối tiếp nhau | [Học tăng cường](/lesson/hoc-tang-cuong), [policy gradient](/lesson/policy-gradient) | [Deep RL Course](https://huggingface.co/learn/deep-rl-course/en/unit0/introduction) của Hugging Face |
| Trợ lý tự làm việc bằng công cụ | [Agent và công cụ](/lesson/agent-va-cong-cu) | Khóa Agentic AI của UC Berkeley ở [trang Video](/videos) |
| Tự huấn luyện mô hình ngôn ngữ | [Bên trong LLM hiện đại](/lesson/llm-hien-dai), [căn chỉnh và suy luận](/lesson/can-chinh-va-suy-luan), [nhiều GPU](/lesson/huan-luyen-phan-tan) | Khóa CS336 ở [trang Video](/videos) |
| Vận hành dịch vụ đông người dùng | [Dữ liệu lớn](/lesson/du-lieu-lon), [Docker và Kubernetes](/lesson/docker-cloud-kubernetes), [nén mô hình](/lesson/nen-mo-hinh) | [Kubernetes là gì](https://kubernetes.io/vi/docs/concepts/overview/what-is-kubernetes/), tiếng Việt |

Phân vân thì mở mười tin tuyển dụng mà bạn thích, gạch chân những thứ lặp lại nhiều nhất, rồi học cái đứng đầu. Và cứ mỗi mảng mới, hãy làm lại đúng điều bạn vừa làm ở bài này: một dự án nhỏ, chạy được từ đầu tới cuối.

Dù chọn hướng nào, trước khi gửi hồ sơ hãy đọc bài [phỏng vấn và xin việc](/lesson/phong-van-va-xin-viec).

## Kiểm tra hiểu bài

```quiz id="du-an-tong-ket"
[
  {
    "id": "cung-mot-ham",
    "prompt": "Đồng nghiệp viết lại phần tạo đặc trưng bằng JavaScript ngay trên form cho nhanh, còn huấn luyện vẫn dùng `du_lieu.py`. Rủi ro lớn nhất là gì?",
    "options": [
      { "text": "JavaScript tính chậm hơn Python nên người dùng phải chờ lâu hơn ở mỗi lần bấm", "explanation": "Vài phép tính trên một dòng dữ liệu thì ngôn ngữ nào cũng xong tức thì." },
      { "text": "Hai bản tính lệch nhau ở một chi tiết nhỏ, dự đoán sai mà không có lỗi nào hiện ra", "explanation": "Đúng. Ví dụ một bên dùng log tự nhiên, một bên dùng log cơ số 10. Không có gì sập, chỉ có con số sai.", "correct": true },
      { "text": "Mô hình học bằng Python nên không đọc được dữ liệu tạo bằng ngôn ngữ khác", "explanation": "Mô hình chỉ nhận các con số. Nó không biết và không quan tâm số đó đến từ đâu." },
      { "text": "Không có rủi ro nào, miễn là mỗi bản đều có bộ test riêng và test nào cũng xanh", "explanation": "Test riêng chỉ kiểm tra từng bản có chạy đúng ý người viết không. Phải có test so hai bản trên cùng đầu vào thì mới thấy chỗ lệch." }
    ]
  },
  {
    "id": "cong-chan",
    "prompt": "`train.py` thoát với mã lỗi khi tỉ lệ đạt dưới 80%. Trong CI, điều đó dẫn tới chuyện gì?",
    "options": [
      { "text": "CI tự huấn luyện lại cho tới khi mô hình đạt 80%, rồi mới đi tiếp", "explanation": "CI chỉ chạy đúng những bước bạn ghi. Dữ liệu và code như cũ thì chạy lại vẫn ra kết quả như cũ." },
      { "text": "CI ghi một cảnh báo, bỏ qua bước này rồi đóng gói mô hình như thường", "explanation": "Ngược lại. Một bước lỗi thì mọi bước sau đều dừng." },
      { "text": "Mô hình cũ trong image đang chạy bị gỡ xuống cho tới khi có bản đạt", "explanation": "Image đã đóng gói trước đó vẫn còn nguyên và vẫn phục vụ người dùng." },
      { "text": "Các bước sau dừng lại, nên không có image nào chứa mô hình kém được tạo ra", "explanation": "Đúng. Bản đang chạy giữ nguyên, và bạn nhận thông báo để vào xem.", "correct": true }
    ]
  },
  {
    "id": "bao-dong",
    "prompt": "Giám sát báo cột `tang` có PSI bằng 0,31. Việc đầu tiên nên làm là gì?",
    "options": [
      { "text": "Huấn luyện lại ngay với dữ liệu tuần này để mô hình kịp thích nghi", "explanation": "Nếu nguyên nhân là lỗi ở form thì bạn vừa dạy mô hình học theo lỗi đó." },
      { "text": "Nâng ngưỡng lên 0,35 cho chuông khỏi kêu", "explanation": "Chuông im không làm dữ liệu trở lại bình thường. Chỉ đổi ngưỡng khi đã biết chắc cảnh báo này vô hại." },
      { "text": "Xem cột đó đổi ra sao, và form hay nguồn dữ liệu có gì vừa thay đổi", "explanation": "Đúng. Phải biết người dùng thay đổi hay hệ thống bị lỗi, vì hai trường hợp cần hai cách xử lý khác hẳn nhau.", "correct": true },
      { "text": "Bỏ cột `tang` khỏi mô hình, vì một cột hay đổi thì không còn đáng tin", "explanation": "Bỏ một đặc trưng có ích vì nó thay đổi là vội. Số tầng vẫn ảnh hưởng tới giá thuê." }
    ]
  },
  {
    "id": "het-gio",
    "prompt": "Còn một tuần. API chạy với hồi quy tuyến tính đạt 81%. Bạn nên dùng tuần cuối vào việc gì?",
    "options": [
      { "text": "Thử thêm năm mô hình nữa, vì 85% sẽ gây ấn tượng mạnh hơn trong README", "explanation": "Bốn điểm phần trăm khó thấy được trong README, còn thiếu test và hướng dẫn chạy thì ai mở ra cũng thấy." },
      { "text": "Viết lại toàn bộ cho code gọn và đẹp hơn, vì người xem sẽ đọc code trước", "explanation": "Code đang chạy được. Viết lại vào tuần cuối là cách chắc chắn nhất để không còn gì chạy." },
      { "text": "Hoàn thiện test, CI, README, và nhờ một người lạ chạy thử theo hướng dẫn", "explanation": "Đúng. Mô hình đã vượt tiêu chí. Thứ người khác nhìn thấy đầu tiên là chạy được hay không.", "correct": true },
      { "text": "Thu thập thêm dữ liệu cho tới khi đủ lớn", "explanation": "Không bao giờ có lúc \"đủ lớn\", và thêm dữ liệu vào tuần cuối là phải kiểm tra lại từ đầu." }
    ]
  }
]
```

Muốn luyện riêng từng kỹ năng trong dự án, làm các bài tập nhỏ có chấm tự động: [đo độ lệch PSI](/practice/do-lech-psi), [phân vị độ trễ](/practice/phan-vi-do-tre), [kiểm tra schema](/practice/kiem-tra-schema), [thử lại khi lỗi](/practice/thu-lai-khi-loi), [chia tập bằng hash](/practice/chia-tap-bang-hash).

Bạn đã đi từ câu hỏi "ML là gì" tới một dịch vụ chạy thật. Từ đây trở đi, thứ dạy bạn nhiều nhất là người dùng của chính dự án này. Khi cần đi sâu thêm một mảng, quay lại bảng [Học gì tiếp theo?](#hoc-gi-tiep-theo) ở trên, hoặc mở trang [nguồn học](/resources), nơi có sách, khóa học và kho bài tập đã chọn sẵn.
