An muốn đoán giá xe đạp cũ. Mô hình thì An biết làm rồi, chỉ thiếu mỗi dữ liệu. Trên mạng có một chợ xe với hàng nghìn tin đăng, giá ghi rõ ràng. Mở từng tin rồi chép tay thì chắc tới Tết.

An viết một vòng lặp tải trang, chạy hết tốc độ. Hai phút sau máy chủ của người ta nghẽn, địa chỉ của An bị chặn, và trong tay An là 40 tin, trùng nhau gần hết.

Bài này dạy cách làm cho đúng: nói chuyện với máy chủ bằng thứ tiếng nó hiểu, chờ khi nó mệt, bóc dữ liệu từ trang web khi không còn cách nào khác, và biết chỗ nào thì **không được lấy**.

## Một lượt hỏi, một lượt đáp

Trình duyệt, ứng dụng điện thoại, hay code của bạn đều nói với máy chủ bằng cùng một thứ tiếng tên là **HTTP**. Nó chỉ là chữ. Bên này gửi một câu hỏi, bên kia trả một câu đáp, xong. Lệnh `curl -i` cho bạn xem nguyên câu đáp:

```bash title="Hỏi một máy chủ bằng dòng lệnh"
curl -i "http://127.0.0.1:8080/api/xe?sau=93"
# HTTP/1.0 200 OK
# Content-Type: application/json; charset=utf-8
#
# {"xe": [{"ma": 94, "ten": "Xe leo núi", "gia": "7.250.000 đ"},
#         {"ma": 95, "ten": "Xe gấp", "gia": "3.080.000 đ"}],
#  "tiep": null}
```

Câu hỏi có địa chỉ (`/api/xe`) và **tham số** sau dấu `?`. Câu đáp có ba phần: **mã trạng thái** ở dòng đầu, vài dòng **header** ghi chú, rồi một dòng trống và nội dung. Mã trạng thái là thứ phải nhìn đầu tiên:

| Mã | Máy chủ đang nói | Bạn làm gì |
|---|---|---|
| 200 | Đây, của bạn | Dùng |
| 301, 302 | Dời nhà rồi, sang đây | Thư viện tự đi theo |
| 400 | Bạn hỏi sai cú pháp | Sửa code, đừng thử lại |
| 401, 403 | Bạn là ai? / Biết bạn là ai rồi, nhưng không được | Kiểm tra khóa và quyền |
| 404 | Không có thứ này | Ghi lại rồi bỏ qua |
| 429 | Hỏi nhanh quá, chậm lại | Chờ rồi thử lại |
| 500, 502, 503 | Lỗi ở phía tôi | Chờ rồi thử lại |

Nhớ gọn: **4xx là lỗi của bạn, 5xx là lỗi của họ**. Thử lại một câu hỏi sai thì vẫn sai, chỉ có 429 là ngoại lệ.

**API** là cửa dành riêng cho máy: trả JSON gọn gàng thay cho trang web có màu mè. Có API thì luôn dùng API. Lấy dữ liệu thì gửi `GET`. Gửi `POST` khi muốn *tạo* hay *thay đổi* thứ gì đó, và gửi hai lần là có thể tạo ra hai đơn hàng.

```video
{
  "title": "Thư viện Requests python #1: tìm hiểu phương thức GET",
  "source": "Gà Python",
  "youtubeId": "bjvabwt_tPM",
  "searchQuery": "Gà Python Thư viện Requests python 1 tìm hiểu phương thức GET",
  "length": "10:26",
  "lang": "vi",
  "note": "Gửi yêu cầu GET đầu tiên bằng thư viện Requests, giảng tiếng Việt."
}
```

```video
{
  "title": "What Is REST API? Examples And How To Use It: Crash Course System Design #3",
  "source": "ByteByteGo",
  "youtubeId": "-mN3VyJuCjM",
  "searchQuery": "ByteByteGo What Is REST API Examples And How To Use It Crash Course System Design 3",
  "length": "5:21",
  "lang": "en",
  "note": "REST API là gì, các động từ và mã trạng thái, bằng hình động."
}
```

## Tập với một máy chủ giả

Đừng tập trên trang của người khác. File dưới đây là một chợ xe tí hon chạy trên máy bạn, cố tình khó tính: quá ba lượt mỗi giây thì mắng, và cứ năm lượt lại có một lượt "đang bận".

```python no-run title="may_chu_gia.py"
"""Trang bán xe cũ giả để tập, chạy ngay trên máy bạn ở cổng 8080."""
import json
import random
import time
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlparse

rng = random.Random(1)
LOAI = ["Xe thành phố", "Xe leo núi", "Xe điện", "Xe gấp"]
XE = [{"ma": i, "ten": rng.choice(LOAI),
       "gia": f"{rng.randrange(80, 950) * 10:,}.000 đ".replace(",", ".")}
      for i in range(1, 96)]
vua_goi: list[float] = []  # thời điểm các lượt gọi trong giây vừa qua


class Trang(BaseHTTPRequestHandler):
    def tra(self, ma: int, chu: str, loai: str, **them: str) -> None:
        self.send_response(ma)
        self.send_header("Content-Type", f"{loai}; charset=utf-8")
        for ten, gia_tri in them.items():
            self.send_header(ten.replace("_", "-"), gia_tri)
        self.end_headers()
        self.wfile.write(chu.encode())

    def do_GET(self) -> None:
        duong = urlparse(self.path)
        sau = int(parse_qs(duong.query).get("sau", ["0"])[0])
        lo = [x for x in XE if x["ma"] > sau][:20]
        if duong.path == "/xe":  # trang cho người xem
            the = "".join(
                f'<li class="xe" data-ma="{x["ma"]}"><h3>{x["ten"]}</h3>'
                f'<span class="gia">{x["gia"]}</span></li>' for x in lo)
            return self.tra(200, f"<ul>{the}</ul>", "text/html")
        if duong.path != "/api/xe":
            return self.tra(404, '{"loi": "không có"}', "application/json")
        nay = time.monotonic()
        vua_goi[:] = [t for t in vua_goi if nay - t < 1] + [nay]
        if len(vua_goi) > 3:  # quá 3 lượt mỗi giây
            return self.tra(429, '{"loi": "chậm lại"}', "application/json",
                            Retry_After="1")
        if rng.random() < 0.2:
            return self.tra(503, '{"loi": "đang bận"}', "application/json")
        tiep = lo[-1]["ma"] if len(lo) == 20 else None
        self.tra(200, json.dumps({"xe": lo, "tiep": tiep},
                                 ensure_ascii=False), "application/json")


HTTPServer(("127.0.0.1", 8080), Trang).serve_forever()
```

Chạy nó trong một cửa sổ: `python may_chu_gia.py`. Cửa sổ thứ hai cài `pip install requests beautifulsoup4` rồi chạy file sau:

```python no-run title="lay.py"
import random
import time

import requests

phien = requests.Session()  # giữ một đường dây cho mọi lượt gọi
phien.headers["User-Agent"] = "bai-tap-hoc-ml/1.0"
NEN_THU_LAI = {429, 500, 502, 503, 504}


def lay(url: str, so_lan: int = 5, **tham_so) -> dict:
    """GET, chờ rồi thử lại nếu lỗi là loại sẽ tự hết."""
    for i in range(so_lan):
        try:
            tl = phien.get(url, params=tham_so, timeout=(3, 10))
        except (requests.ConnectionError, requests.Timeout) as loi:
            ly_do, cho = type(loi).__name__, 2**i
        else:
            if tl.status_code not in NEN_THU_LAI:
                tl.raise_for_status()  # 400, 401, 404: dừng luôn
                return tl.json()
            ly_do = tl.status_code
            cho = float(tl.headers.get("Retry-After", 2**i))
        cho *= random.uniform(1, 1.5)  # xê dịch để khỏi dồn cục
        print(f"  {ly_do}, chờ {cho:.1f} giây")
        time.sleep(cho)
    raise RuntimeError(f"thử {so_lan} lần vẫn hỏng: {url}")


random.seed(0)
xe, sau = [], 0
while sau is not None:  # máy chủ bảo còn thì hỏi tiếp
    tra_loi = lay("http://127.0.0.1:8080/api/xe", sau=sau)
    xe += tra_loi["xe"]
    print(f"sau mã {sau}: thêm {len(tra_loi['xe'])}, có {len(xe)} xe")
    sau = tra_loi["tiep"]
print(xe[0])
try:
    lay("http://127.0.0.1:8080/api/xee")
except requests.HTTPError as loi:
    print("dừng ngay:", loi)
```

```output
sau mã 0: thêm 20, có 20 xe
  503, chờ 1.4 giây
sau mã 20: thêm 20, có 40 xe
sau mã 40: thêm 20, có 60 xe
sau mã 60: thêm 20, có 80 xe
  429, chờ 1.4 giây
sau mã 80: thêm 15, có 95 xe
{'ma': 1, 'ten': 'Xe leo núi', 'gia': '6.620.000 đ'}
dừng ngay: 404 Client Error: Not Found for url: http://127.0.0.1:8080/api/xee
```

Có năm chi tiết phân biệt code này với vòng lặp của An:

- **`timeout`**: không có nó, máy chủ treo thì code của bạn chờ tới vô tận. Con số đầu là thời gian chờ nối máy, con số sau là chờ trả lời.
- **Chỉ thử lại loại lỗi sẽ tự hết.** Gặp 404 thì dừng ngay, như dòng cuối cùng.
- **Nghe lời máy chủ.** `Retry-After` ghi rõ phải chờ mấy giây.
- **`Session`** giữ một đường dây cho mọi lượt, đỡ bắt tay lại từ đầu.
- **`User-Agent`** xưng tên tử tế. Trên trang thật, nhiều người ghi thêm cách liên lạc để quản trị trang nhắn được thay vì chặn.

API cần khóa thì khóa đi trong header, đọc từ [biến môi trường](/lesson/dong-lenh-va-git): `phien.headers["Authorization"] = f"Bearer {os.environ['KHOA_API']}"`. Đừng đặt khóa vào địa chỉ, vì địa chỉ bị ghi lại trong nhật ký ở khắp nơi.

### Vì sao phải chờ gấp đôi, và phải xê dịch?

Máy chủ sập năm giây rồi sống lại. 500 khách đang chờ, ai cũng muốn thử lại, mà máy chỉ phục vụ nổi 40 lượt mỗi giây. Hãy mô phỏng ba cách xử sự, giả sử việc *từ chối* một lượt cũng tốn một phần mười sức của việc phục vụ:

```python title="Cơn bão thử lại"
from collections import defaultdict
from collections.abc import Callable

import numpy as np


def mo_phong(cho: Callable[[int], float], khach: int = 500, suc: int = 40,
             sap: int = 5, het: int = 300) -> tuple[int, int, list[int]]:
    """Máy chủ sập 5 giây đầu. Từ chối một lượt cũng tốn 1/10 sức."""
    toi = defaultdict(list, {0: [0] * khach})  # giây -> số lần đã trượt
    xong, tong, tai = 0, 0, []
    for t in range(het):
        luot = toi.pop(t, [])
        tong += len(luot)
        tai.append(len(luot))
        ranh = max(0, int((suc - 0.1 * len(luot)) / 0.9))
        phuc_vu = 0 if t < sap else min(len(luot), ranh)
        rng.shuffle(luot)
        xong += phuc_vu
        for truot in luot[phuc_vu:]:
            toi[t + 1 + int(cho(truot))].append(truot + 1)
        if xong == khach:
            return t, tong, tai
    return -1, tong, tai


rng = np.random.default_rng(0)
CACH = {
    "thử lại ngay mỗi giây": lambda n: 0,
    "chờ 1, 2, 4, 8... giây": lambda n: 2**min(n, 5) - 1,
    "như trên, xê dịch ngẫu nhiên": lambda n: rng.uniform(0, 2**min(n, 5)),
}
print("                              xong sau   số lượt gọi   đông nhất")
for ten, cho in CACH.items():
    xong, tong, tai = mo_phong(cho)
    luc = f"{xong} giây" if xong >= 0 else "không bao giờ"
    print(f"{ten:29s} {luc:>13s} {tong:10,d} {max(tai[6:]):10,d}")
```

```output
                              xong sau   số lượt gọi   đông nhất
thử lại ngay mỗi giây         không bao giờ    150,000        500
chờ 1, 2, 4, 8... giây        không bao giờ      7,000        500
như trên, xê dịch ngẫu nhiên        38 giây      2,679        164
```

Hai cách đầu không bao giờ xong. Cả 500 khách luôn tới **cùng một giây**, máy chủ dồn hết sức chỉ để từ chối, nên không phục vụ được ai. Nó đã khỏe lại từ lâu mà vẫn trông như đang sập. Chờ gấp đôi mà không xê dịch thì chỉ biến đám đông thành từng đợt sóng, đợt nào cũng đủ 500 người.

Cách thứ ba rải khách ra, nên 38 giây là xong. Phần ngẫu nhiên đó tên là **jitter**. Nó không giúp riêng bạn, nó giúp *mọi người* cùng qua được. Trong thực tế, thư viện `tenacity` hoặc `urllib3.Retry` làm sẵn việc này.

![Hai hình. Bên trái là số lượt gọi tới mỗi giây: chờ gấp đôi không xê dịch thì cứ thành từng cột cao 500 lượt cách xa dần, còn có xê dịch thì cột thấp dần rồi hết sau 38 giây. Bên phải là danh sách tin xếp từ mới tới cũ ở hai thời điểm: có hai tin mới chen vào đầu, nên trang 2 bắt đầu bằng hai tin đã thấy ở trang 1.](/images/lay-du-lieu-tu-web-va-api.svg)

### Lật trang mà không trùng, không sót

Dữ liệu nhiều thì máy chủ chia trang. Cách quen thuộc là hỏi `trang=1`, `trang=2`. Nhưng trong lúc bạn lật, có người đăng tin mới lên đầu, và mọi tin bị đẩy xuống:

```python title="Lật trang trên một danh sách đang thay đổi"
import random


class Cho:
    """Chợ xe: tin mới nằm trên cùng, và cứ vài giây lại có tin mới."""

    def __init__(self) -> None:
        self.tin = list(range(100, 0, -1))  # mã tin, mới nhất đứng đầu
        self.rng = random.Random(0)

    def co_tin_moi(self) -> None:
        for _ in range(self.rng.randint(0, 3)):
            self.tin.insert(0, len(self.tin) + 1)

    def theo_trang(self, trang: int) -> list[int]:
        self.co_tin_moi()
        return self.tin[(trang - 1) * 10:trang * 10]

    def sau_ma(self, ma: float) -> list[int]:
        self.co_tin_moi()
        return [t for t in self.tin if t < ma][:10]


cho, theo_trang = Cho(), []
for trang in range(1, 11):
    theo_trang += cho.theo_trang(trang)

cho, theo_ma, ma = Cho(), [], float("inf")
while lo := cho.sau_ma(ma):  # := vừa gán vừa hỏi có rỗng không
    theo_ma += lo
    ma = lo[-1]

for ten, ds in (("lật theo số trang", theo_trang),
                ("hỏi tiếp từ mã cuối", theo_ma)):
    thieu = set(range(1, 101)) - set(ds)
    print(f"{ten:20s} lấy {len(ds)} tin, trùng {len(ds) - len(set(ds))}, "
          f"sót {len(thieu)} trong 100 tin ban đầu")
```

```output
lật theo số trang    lấy 100 tin, trùng 19, sót 22 trong 100 tin ban đầu
hỏi tiếp từ mã cuối  lấy 103 tin, trùng 0, sót 0 trong 100 tin ban đầu
```

Tin mới chen vào thì tin cuối trang 1 trượt sang đầu trang 2, thế là bạn gặp nó hai lần. Bạn vẫn đếm đủ 100 tin và tưởng đã xong, trong khi 22 tin cũ nằm lại ở những trang bạn không hỏi tới. Hỏi "cho tôi những tin *cũ hơn mã 73*" thì không có chuyện đó. Kiểu này gọi là **con trỏ** (cursor), chính là tham số `sau` của máy chủ giả. API nào cho chọn thì hãy chọn nó. API chỉ có số trang thì phải khử trùng theo mã, và lật thêm vài trang sau khi hết.

## Khi không có API: đọc trang web

Trước khi bóc trang, hãy thử một mẹo: mở trang bằng trình duyệt, bấm F12, vào mục Network, chọn Fetch/XHR rồi tải lại trang. Rất nhiều trang tự gọi một API để lấy dữ liệu, và bạn sẽ thấy ngay địa chỉ JSON của nó.

Không có thì mới đọc **HTML**. Trang web là các thẻ lồng nhau, giống thư mục lồng nhau. Bóc dữ liệu là đi tìm đúng thẻ. Bộ đọc nhỏ sau đây chỉ dùng thư viện có sẵn của Python:

```python title="Bóc ba chiếc xe khỏi một trang web"
import re
from html.parser import HTMLParser

TRANG = """
<html><body><h1>Xe cũ hôm nay</h1>
<ul>
  <li class="xe" data-ma="93"><h3>Xe gấp</h3>
      <span class="gia">6.370.000 đ</span></li>
  <li class="xe" data-ma="94"><h3>Xe leo núi &amp; phụ kiện</h3>
      <span class="gia">7,2 triệu</span></li>
  <li class="quang-cao">Vay mua xe lãi 0%</li>
  <li class="xe" data-ma="95"><h3>Xe điện</h3>
      <span class="gia">Liên hệ</span></li>
</ul></body></html>
"""


class BocXe(HTMLParser):
    """Nhớ mình đang đứng trong thẻ nào để biết chữ này là gì."""

    def __init__(self) -> None:
        super().__init__()
        self.xe, self.o = [], None

    def handle_starttag(self, the, thuoc_tinh):
        tt = dict(thuoc_tinh)
        if the == "li" and tt.get("class") == "xe":
            self.xe.append({"ma": int(tt["data-ma"]), "ten": "", "gia": ""})
        self.o = {"h3": "ten", "span": "gia"}.get(the)

    def handle_endtag(self, the):
        self.o = None

    def handle_data(self, chu):
        if self.o and self.xe:
            self.xe[-1][self.o] += chu


def doi_gia(chu: str) -> int | None:
    """'6.370.000 đ' và '7,2 triệu' thành số đồng. Không đọc được: None."""
    m = re.search(r"\d[\d.,]*", chu)
    if not m:
        return None
    if "triệu" in chu or "tr" in chu.split():
        so = m[0].replace(".", "").replace(",", ".")
        return round(float(so) * 1_000_000)
    return int(re.sub(r"\D", "", m[0]))


may = BocXe()
may.feed(TRANG)
for x in may.xe:
    print(x["ma"], "|", x["ten"], "|", x["gia"], "|", doi_gia(x["gia"]))
```

```output
93 | Xe gấp | 6.370.000 đ | 6370000
94 | Xe leo núi & phụ kiện | 7,2 triệu | 7200000
95 | Xe điện | Liên hệ | None
```

Phần bóc thẻ dễ hơn bạn tưởng. Phần khổ là *con người viết giá*: "6.370.000 đ", "7,2 triệu", "Liên hệ". Trong tiếng Việt, dấu chấm ngăn hàng nghìn còn dấu phẩy là phần thập phân, ngược với tiếng Anh. Đọc không ra thì trả về `None` rồi đếm xem có bao nhiêu, đừng đoán.

Ngoài đời, bạn dùng **BeautifulSoup** cho gọn:

```python no-run title="Cùng việc đó, trên máy chủ giả"
import requests
from bs4 import BeautifulSoup

tl = requests.get("http://127.0.0.1:8080/xe", params={"sau": 92},
                  timeout=10)
trang = BeautifulSoup(tl.text, "html.parser")
for the in trang.select("li.xe"):  # cú pháp chọn giống CSS
    print(the["data-ma"], the.h3.get_text(strip=True),
          the.select_one(".gia").get_text(strip=True), sep=" | ")
```

```output
93 | Xe gấp | 6.370.000 đ
94 | Xe leo núi | 7.250.000 đ
95 | Xe gấp | 3.080.000 đ
```

`li.xe` nghĩa là "thẻ `li` có class `xe`", `.gia` là "thẻ nào cũng được, có class `gia`". Trang mà mở mã nguồn ra trống trơn, chữ chỉ hiện sau khi JavaScript chạy, thì cần một trình duyệt thật do code điều khiển, ví dụ Playwright. Nó chậm hơn hàng chục lần nên hãy để làm phương án cuối.

```video
{
  "title": "Hướng Dẫn Lập Trình Crawl (Thu Thập) Dữ Liệu Web với Python",
  "source": "CodeXplore",
  "youtubeId": "uylWF4lERv0",
  "searchQuery": "CodeXplore Hướng Dẫn Lập Trình Crawl Thu Thập Dữ Liệu Web với Python",
  "length": "21:40",
  "lang": "vi",
  "note": "Thu thập dữ liệu từ một trang web bằng Python, làm từ đầu tới cuối."
}
```

```video
{
  "title": "BeautifulSoup + Requests | Web Scraping in Python",
  "source": "Alex The Analyst",
  "youtubeId": "bargNl2WeN4",
  "searchQuery": "Alex The Analyst BeautifulSoup Requests Web Scraping in Python",
  "length": "6:58",
  "lang": "en",
  "note": "BeautifulSoup và Requests trong bảy phút, đi thẳng vào thao tác."
}
```

## Có được phép lấy không?

Lấy *được* không có nghĩa là *được* lấy. Hỏi theo thứ tự:

1. **Có API hay file tải sẵn không?** Có thì dùng, vừa hợp lệ vừa đỡ khổ.
2. **`robots.txt` nói gì?** Đây là tờ nội quy dán ở cổng, nằm tại `địa-chỉ-trang/robots.txt`.
3. **Điều khoản sử dụng nói gì?** Nhiều trang cấm hẳn việc thu thập tự động, nhất là phần nằm sau đăng nhập.
4. **Có dữ liệu cá nhân không?** Tên, số điện thoại, ảnh mặt người là chuyện khác hẳn. Người ta đăng công khai để bán xe, không phải để vào tập huấn luyện của bạn. Luật Việt Nam về việc này có ở bài [AI có trách nhiệm](/lesson/ai-co-trach-nhiem).
5. **Có bản quyền không?** Giá và thông số là sự kiện. Bài viết, ảnh chụp là tác phẩm có chủ.

```python title="Để máy đọc nội quy"
from urllib.robotparser import RobotFileParser

ROBOTS = """
User-agent: *
Disallow: /tai-khoan
Disallow: /tim-kiem
Crawl-delay: 5

User-agent: HungBot
Disallow: /
"""
luat = RobotFileParser()
luat.parse(ROBOTS.splitlines())
for ai, dau in (("bai-tap-hoc-ml", "/xe/93"),
                ("bai-tap-hoc-ml", "/tai-khoan"), ("HungBot", "/xe/93")):
    duoc = luat.can_fetch(ai, f"https://cho-xe.example{dau}")
    print(f"{ai:15s} {dau:11s} {'được' if duoc else 'không'}")
print("nghỉ giữa hai lượt:", luat.crawl_delay("bai-tap-hoc-ml"), "giây")
```

```output
bai-tap-hoc-ml  /xe/93      được
bai-tap-hoc-ml  /tai-khoan  không
HungBot         /xe/93      không
nghỉ giữa hai lượt: 5 giây
```

Khi đã được phép, hãy làm khách lịch sự: một lượt mỗi vài giây, chạy lúc vắng, cất lại những gì đã tải để không hỏi hai lần. Một dự án cá nhân cần 2.000 tin thì ba tiếng là xong, không việc gì phải vội.

## Cất cho cẩn thận

Sai lầm hay gặp là tải trang, bóc, làm sạch rồi chỉ lưu kết quả cuối. Tuần sau phát hiện hàm đọc giá bị sai, và trang gốc đã đổi mất rồi. Quy tắc: **cất bản thô trước, bóc sau**. Bản thô cũng giúp chạy tiếp khi đứt giữa chừng:

```python title="Rớt mạng thì chạy lại, không hỏi lại từ đầu"
import json
from pathlib import Path

THO = Path("xe-tho.jsonl")  # mỗi dòng một tin, đúng như máy chủ trả
THO.unlink(missing_ok=True)
da_goi = 0


def tai(ma: int) -> dict:
    """Giả làm một lượt gọi mạng. Lượt thứ 61 thì rớt mạng."""
    global da_goi
    da_goi += 1
    if da_goi == 61:
        raise ConnectionError("rớt mạng")
    return {"ma": ma, "gia": f"{ma * 37 % 90 + 10}00.000 đ"}


def da_co() -> set[int]:
    if not THO.exists():
        return set()
    dong = THO.read_text(encoding="utf-8").splitlines()
    return {json.loads(d)["ma"] for d in dong}


def chay(can: range) -> None:
    co = da_co()
    with THO.open("a", encoding="utf-8") as f:  # "a": ghi nối vào cuối
        for ma in can:
            if ma not in co:
                f.write(json.dumps(tai(ma), ensure_ascii=False) + "\n")


for lan in (1, 2):
    try:
        chay(range(1, 101))
        print(f"lần {lan}: xong")
    except ConnectionError as loi:
        print(f"lần {lan}: {loi}")
    print(f"   đã có {len(da_co())} tin sau {da_goi} lượt gọi")
```

```output
lần 1: rớt mạng
   đã có 60 tin sau 61 lượt gọi
lần 2: xong
   đã có 100 tin sau 101 lượt gọi
```

Định dạng **JSON Lines** (mỗi dòng một JSON) hợp với việc này vì chỉ cần ghi nối vào cuối. Kèm theo mỗi dòng nên có giờ tải và địa chỉ. Sau đó mới tới một bước riêng đọc bản thô, bóc ra bảng, và [kiểm tra](/lesson/pipeline-va-experiment-tracking): số tin có tụt đột ngột không, bao nhiêu phần trăm giá là `None`. Trang web đổi giao diện thì code của bạn không báo lỗi, nó chỉ lặng lẽ trả về danh sách rỗng.

### Đừng tải thứ người ta đã dọn sẵn

| Nguồn | Có gì |
|---|---|
| [Open-Meteo](https://open-meteo.com/en/docs/historical-weather-api) | Thời tiết hiện tại và quá khứ, không cần khóa, miễn phí cho việc không kinh doanh |
| [Ngân hàng Thế giới](https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api) | Hàng nghìn chỉ số kinh tế xã hội theo nước, theo năm, qua API |
| [Cơ quan Thống kê Quốc gia](https://www.nso.gov.vn/du-lieu-va-so-lieu-thong-ke/) | Số liệu dân số, giá cả, lao động của Việt Nam |
| Kaggle, Hugging Face Datasets, UCI | Bộ dữ liệu cho ML, kèm giấy phép ghi rõ |

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "thu-lai",
    "prompt": "Code của bạn nhận mã 401 khi gọi một API. Nên làm gì?",
    "options": [
      { "text": "Chờ gấp đôi rồi thử lại tối đa năm lần", "explanation": "Chờ bao lâu thì khóa sai vẫn là khóa sai. Thử nhiều còn dễ bị khóa tài khoản." },
      { "text": "Dừng lại, kiểm tra khóa và cách gửi khóa", "explanation": "Đúng. 4xx nghĩa là câu hỏi có vấn đề, trừ 429 thì phải sửa rồi mới gửi lại.", "correct": true },
      { "text": "Bỏ qua lượt này rồi tải trang tiếp theo", "explanation": "Các lượt sau cũng sẽ nhận 401 hết." },
      { "text": "Báo cho bên API là máy chủ của họ đang hỏng", "explanation": "Máy chủ hỏng thì trả 5xx. 401 nghĩa là nó chạy tốt và không nhận ra bạn." }
    ]
  },
  {
    "id": "jitter",
    "prompt": "1.000 thiết bị cùng mất mạng rồi cùng có lại. Tất cả thử lại sau 1, 2, 4, 8 giây. Thiếu điều gì?",
    "options": [
      { "text": "Tăng số lần thử lại để thiết bị nào cũng có cơ hội", "explanation": "Đám đông vẫn tới cùng lúc, chỉ là nhiều đợt hơn." },
      { "text": "Chờ gấp ba thay cho gấp đôi để máy chủ kịp nghỉ", "explanation": "Các đợt cách xa nhau hơn, nhưng mỗi đợt vẫn đủ 1.000 thiết bị." },
      { "text": "Giảm thời gian chờ để xong sớm hơn", "explanation": "Càng dồn dập thì máy chủ càng khó gượng dậy." },
      { "text": "Thêm phần ngẫu nhiên vào thời gian chờ", "explanation": "Đúng. Khách tới rải rác thì máy chủ mới có chỗ thở để phục vụ.", "correct": true }
    ]
  },
  {
    "id": "lat-trang",
    "prompt": "Bạn tải 50 trang tin, mỗi trang 20 tin, được đúng 1.000 tin. Kiểm tra mã thì có 87 mã bị trùng. Chuyện gì đã xảy ra?",
    "options": [
      { "text": "Có tin mới chen vào trong lúc lật trang, nên còn sót tin cũ", "explanation": "Đúng. Trùng bao nhiêu thì gần như sót bấy nhiêu. Lật tiếp vài trang nữa hoặc dùng con trỏ.", "correct": true },
      { "text": "Trang web cố ý trả dữ liệu trùng để phá người thu thập", "explanation": "Có thể xảy ra, nhưng danh sách bị đẩy xuống là lý do thường gặp hơn nhiều." },
      { "text": "Có 87 người đăng cùng một chiếc xe hai lần", "explanation": "Đăng hai lần thì là hai mã khác nhau." },
      { "text": "Code bóc trang bị lỗi nên ghi mỗi tin hai lần", "explanation": "Nếu vậy thì tin nào cũng trùng, không phải chỉ 87 tin." }
    ]
  },
  {
    "id": "cat-tho",
    "prompt": "Vì sao nên lưu nguyên câu trả lời của máy chủ trước khi bóc dữ liệu?",
    "options": [
      { "text": "Vì bản thô nhẹ hơn bảng đã bóc, đỡ tốn chỗ trên ổ đĩa", "explanation": "Ngược lại, bản thô thường nặng hơn nhiều." },
      { "text": "Vì các mô hình ML học trên bản thô tốt hơn trên bảng", "explanation": "Mô hình vẫn dùng bảng đã bóc và làm sạch." },
      { "text": "Vì khi hàm bóc bị sai, ta sửa rồi chạy lại, khỏi tải lại", "explanation": "Đúng. Trang gốc có thể đã đổi hoặc biến mất, bản thô thì còn đó.", "correct": true },
      { "text": "Vì luật yêu cầu phải giữ bản gốc của mọi trang", "explanation": "Không có yêu cầu nào như vậy. Với dữ liệu cá nhân thì giữ lâu quá mức cần thiết còn là sai." }
    ]
  }
]
```

### Bài tập

Viết hàm `cho_bao_lau(ma, lan, header)` trả về số giây phải chờ trước khi thử lại, hoặc `None` nếu không nên thử lại:

- Mã 429, 500, 502, 503, 504 thì được thử lại, các mã khác thì không.
- `lan` là số lần đã thử (bắt đầu từ 0). Quá 4 lần thì thôi.
- Có `Retry-After` trong `header` thì nghe theo nó. Không thì chờ `2 ** lan` giây, tối đa 30.

````solution title="Lời giải"
```python title="Khi nào thử lại, và chờ bao lâu"
def cho_bao_lau(ma: int, lan: int,
                header: dict[str, str]) -> float | None:
    if ma not in {429, 500, 502, 503, 504} or lan > 4:
        return None
    if "Retry-After" in header:
        return float(header["Retry-After"])
    return float(min(30, 2**lan))


for thu in ((503, 0, {}), (503, 3, {}), (429, 1, {"Retry-After": "12"}),
            (404, 0, {}), (500, 5, {})):
    print(thu, "->", cho_bao_lau(*thu))
```

```output
(503, 0, {}) -> 1.0
(503, 3, {}) -> 8.0
(429, 1, {'Retry-After': '12'}) -> 12.0
(404, 0, {}) -> None
(500, 5, {}) -> None
```

Hàm này cố ý không có phần ngẫu nhiên, để kiểm thử được. Nơi gọi nó sẽ nhân thêm `random.uniform(1, 1.5)`. Tách phần tính toán khỏi phần may rủi là mẹo nên nhớ: phần đầu viết test dễ, phần sau thì đơn giản tới mức không cần test.

Ngoài đời, `Retry-After` có thể là một ngày giờ thay cho số giây. Thư viện `urllib3` đọc được cả hai kiểu.
````

Luyện thêm có chấm tự động: [Đọc giá tiền kiểu Việt Nam](/practice/doc-gia-tien), [Lấy hết các trang](/practice/lay-het-trang) và [Xô thẻ](/practice/xo-the). Có dữ liệu rồi thì phải *nhìn* nó: bài tiếp theo là [trực quan hóa dữ liệu](/lesson/truc-quan-hoa-du-lieu).
