Bạn mở code của một thư viện ML bất kỳ và gặp ngay những dòng như `@torch.no_grad()`, `with open(...) as f`, `yield`, `async def`. Chương trình nào cũng chạy được mà không cần chúng. Nhưng thiếu chúng, code của bạn sẽ dài gấp đôi, làm hỏng file khi máy tắt giữa chừng, và gọi 1.000 lượt API mất cả tiếng thay vì vài phút.

Bài này đi qua năm công cụ đó. Mỗi cái đều bắt đầu bằng việc **tự làm một bản nhỏ**, vì hiểu nó hoạt động thế nào thì khỏi phải học thuộc cú pháp.

Nếu bạn chưa quen với [generator và class](/lesson/python-cho-ml) thì xem lại bài đó trước.

## Hàm cũng là một món đồ

Trong Python, hàm là một giá trị như con số hay chuỗi: gán vào biến được, bỏ vào list được, truyền vào hàm khác được, và **trả về từ một hàm** cũng được. Chuyện cuối cùng này mở ra nhiều thứ hay:

```python title="Hàm mang theo ký ức"
from collections.abc import Callable


def tao_may_dem() -> Callable[[], int]:
    dem = 0

    def bam() -> int:
        nonlocal dem  # dùng biến của hàm bao ngoài, không tạo biến mới
        dem += 1
        return dem

    return bam  # trả về cái hàm, chưa gọi nó


cua, quay = tao_may_dem(), tao_may_dem()
print("cửa:", cua(), cua(), cua(), "| quầy:", quay())

nut = [lambda: f"tầng {i}" for i in range(3)]
print("bẫy:  ", [f() for f in nut])
nut = [lambda i=i: f"tầng {i}" for i in range(3)]
print("đã sửa:", [f() for f in nut])
```

```output
cửa: 1 2 3 | quầy: 1
bẫy:   ['tầng 2', 'tầng 2', 'tầng 2']
đã sửa: ['tầng 0', 'tầng 1', 'tầng 2']
```

`bam` vẫn nhớ biến `dem` dù `tao_may_dem` đã chạy xong từ lâu. Một hàm mang theo những biến của nơi nó sinh ra gọi là **closure** (bao đóng). Hai máy đếm có hai biến `dem` riêng.

Phần sau là một cái bẫy hay bị hỏi khi phỏng vấn. Closure nhớ **biến**, không nhớ *giá trị lúc đó*. Ba hàm cùng nhìn vào một biến `i`, và khi được gọi thì vòng lặp đã xong, `i` bằng 2. Viết `i=i` là chụp lại giá trị ngay lúc tạo hàm.

### Decorator: bọc thêm một lớp

Bạn muốn một hàm nhớ kết quả cũ, mà không muốn sửa ruột nó. Hãy viết một hàm nhận hàm đó, trả về bản đã được bọc thêm:

```python title="Thêm trí nhớ cho một hàm"
from functools import wraps

da_goi = 0


def nho(f):
    """Nhận một hàm, trả về hàm đó kèm thêm trí nhớ."""
    san = {}

    @wraps(f)  # giữ lại tên và lời chú thích của hàm gốc
    def boc(*tham_so):
        if tham_so not in san:
            san[tham_so] = f(*tham_so)
        return san[tham_so]

    return boc


@nho  # y như viết: vecto = nho(vecto) ở ngay dưới hàm
def vecto(cau: str) -> list[int]:
    """Giả làm một lượt gọi mô hình embedding, vừa chậm vừa tốn tiền."""
    global da_goi
    da_goi += 1
    return [ord(chu) % 7 for chu in cau]


cau_hoi = ["mở cửa mấy giờ", "đổi trả", "mở cửa mấy giờ", "đổi trả"] * 50
for cau in cau_hoi:
    vecto(cau)
print(f"{len(cau_hoi)} lượt hỏi, {da_goi} lượt gọi thật, hàm tên",
      vecto.__name__)
```

```output
200 lượt hỏi, 2 lượt gọi thật, hàm tên vecto
```

`@nho` chỉ là cách viết tắt của `vecto = nho(vecto)`. Hết. Mọi thứ có dấu `@` đứng trước hàm đều theo đúng khuôn này: `@app.post("/hoi")` của FastAPI, `@pytest.fixture`, `@st.cache_data` của Streamlit.

Python có sẵn `functools.lru_cache(maxsize=1000)`, làm cùng việc và biết [bỏ bớt cái lâu không dùng](/lesson/cau-truc-du-lieu). Hai điều cần nhớ khi dùng: tham số phải băm được, nên không truyền list hay mảng NumPy, và đừng nhớ kết quả của hàm có đáp án đổi theo thời gian.

Decorator có tham số thì thêm một tầng nữa. Đây là bản gọn của phần thử lại ở bài [lấy dữ liệu từ web](/lesson/lay-du-lieu-tu-web-va-api):

```python title="Decorator có tham số"
import time
from functools import wraps


def thu_lai(so_lan: int, *loi_nao, cho: float = 0.0):
    """Decorator có tham số là hàm trả về một decorator: ba tầng."""
    def goi(f):
        @wraps(f)
        def boc(*tham_so, **theo_ten):
            for lan in range(1, so_lan + 1):
                try:
                    return f(*tham_so, **theo_ten)
                except loi_nao as loi:
                    print(f"  lần {lan}: {loi}")
                    if lan == so_lan:
                        raise
                    time.sleep(cho * 2**lan)
        return boc
    return goi


tinh_hinh = iter(["máy bận", "máy bận", None])


@thu_lai(3, ConnectionError)
def tai_gia() -> int:
    if loi := next(tinh_hinh):
        raise ConnectionError(loi)
    return 6_370_000


print("giá:", tai_gia())
```

```output
  lần 1: máy bận
  lần 2: máy bận
giá: 6370000
```

```video
{
  "title": "LẬP TRÌNH PYTHON CƠ BẢN #23: DECORATORS LÀ GÌ ???",
  "source": "THANH IT",
  "youtubeId": "RqMV_eT8cbc",
  "searchQuery": "THANH IT LẬP TRÌNH PYTHON CƠ BẢN 23 DECORATORS LÀ GÌ",
  "length": "13:19",
  "lang": "vi",
  "note": "Decorator là gì, giảng tiếng Việt, đi từ ví dụ nhỏ."
}
```

```video
{
  "title": "Learn Python DECORATORS in 7 minutes! 🎊",
  "source": "Bro Code",
  "youtubeId": "U-G-mSd4KAE",
  "searchQuery": "Bro Code Learn Python DECORATORS in 7 minutes",
  "length": "7:22",
  "lang": "en",
  "note": "Decorator trong bảy phút, gõ code từ đầu tới cuối."
}
```

## `with`: dọn dẹp dù có chuyện gì

`with open(...) as f` hứa một điều: ra khỏi khối này thì file được đóng, **kể cả khi có lỗi**. Bạn tự làm được những lời hứa như vậy. Đây là cái mình nghĩ ai huấn luyện mô hình cũng nên có:

```python title="Ổ đĩa đầy giữa lúc lưu mô hình"
import os
from contextlib import contextmanager
from pathlib import Path


@contextmanager
def ghi_an_toan(dich: str):
    """Viết ra file nháp. Xong xuôi mới đổi tên đè lên file thật."""
    nhap = Path(dich + ".nhap")
    f = nhap.open("w", encoding="utf-8")
    try:
        yield f  # thân của câu with chạy ở đúng chỗ này
        f.close()
        os.replace(nhap, dich)  # đổi tên: hoặc xong hẳn, hoặc chưa gì
    finally:
        f.close()
        nhap.unlink(missing_ok=True)


def luu(mo) -> str:
    Path("mo-hinh.txt").write_text("trọng số tốt của hôm qua")
    try:
        with mo("mo-hinh.txt") as f:
            f.write("trọng số mới, mới ghi được một nử")
            raise OSError("hết ổ đĩa")
    except OSError:
        return Path("mo-hinh.txt").read_text()


print("open thường: ", luu(lambda ten: open(ten, "w")))
print("ghi an toàn:", luu(ghi_an_toan))
```

```output
open thường:  trọng số mới, mới ghi được một nử
ghi an toàn: trọng số tốt của hôm qua
```

Mở file bằng `"w"` là xóa sạch nội dung cũ **ngay lập tức**. Máy sập đúng lúc đó thì bạn mất cả bản cũ lẫn bản mới. Cách an toàn là viết ra file nháp, xong hẳn mới đổi tên. Đổi tên trong cùng một ổ đĩa là việc hoặc xong hoặc chưa, không có lưng chừng.

`@contextmanager` biến một generator có đúng một `yield` thành thứ dùng được với `with`. Phần trước `yield` là lúc bước vào, phần trong `finally` là lúc bước ra. Cùng khuôn này bạn sẽ gặp ở `torch.no_grad()` (tạm tắt tính đạo hàm rồi bật lại), `sqlite3.connect(...)` (thành công thì ghi, lỗi thì hủy), hay `tempfile.TemporaryDirectory()` (xong thì xóa thư mục).

```video
{
  "title": "Python Context Managers - Visually Explained",
  "source": "Visually Explained",
  "youtubeId": "LffQVBq3P9o",
  "searchQuery": "Visually Explained Python Context Managers - Visually Explained",
  "length": "13:30",
  "lang": "en",
  "note": "Context manager giải thích bằng hình: chuyện gì xảy ra khi bước vào và bước ra khỏi khối with."
}
```

## Đường ống: mười triệu dòng, một dòng trong bộ nhớ

[Generator](/lesson/python-cho-ml) sinh ra từng phần tử khi được hỏi. Nối nhiều generator lại, bạn được một đường ống như `cat | grep | cut` của [dòng lệnh](/lesson/dong-lenh-va-git):

```python title="Đọc tới đâu, làm tới đó"
from collections.abc import Iterable, Iterator
from itertools import batched, groupby, islice

da_doc = 0


def nhat_ky() -> Iterator[str]:
    """Giả làm một file mười triệu dòng, đọc tới đâu sinh ra tới đó."""
    global da_doc
    for i in range(10_000_000):
        da_doc += 1
        loai = "LỖI" if i % 50 == 7 else "ổn"
        yield f"{i}\t{loai}\tmay-{i // 100 % 3}"


def tach(dong: Iterable[str]) -> Iterator[list[str]]:
    for d in dong:
        yield d.split("\t")


loi = (o for o in tach(nhat_ky()) if o[1] == "LỖI")
print([o[0] for o in islice(loi, 5)], "| mới đọc", da_doc, "dòng")

for lo in batched(range(7), 3):  # chia lô, có sẵn từ Python 3.12
    print(lo, end=" ")
print()

may = ["a", "a", "b", "a"]
print("groupby khi chưa sắp:", [(k, len(list(g))) for k, g in groupby(may)])
print("sắp rồi mới groupby: ",
      [(k, len(list(g))) for k, g in groupby(sorted(may))])
```

```output
['7', '57', '107', '157', '207'] | mới đọc 208 dòng
(0, 1, 2) (3, 4, 5) (6,) 
groupby khi chưa sắp: [('a', 2), ('b', 1), ('a', 1)]
sắp rồi mới groupby:  [('a', 3), ('b', 1)]
```

File có mười triệu dòng nhưng máy chỉ đọc 208 dòng, vì tới đó đã đủ năm lỗi. Không ai yêu cầu thì không ai làm. Kiểu này gọi là **lazy evaluation** (tính trễ).

`itertools` là hộp đồ nghề cho các đường ống như vậy. Để ý hai dòng cuối: `groupby` của `itertools` chỉ gom những phần tử **đứng cạnh nhau**, khác hẳn `groupby` của pandas. Quên sắp xếp trước là nhóm "a" bị xé làm đôi, và không có thông báo lỗi nào.

```video
{
  "title": "Bài 06 Python nâng cao - Iterators và Generators | Advanced Python",
  "source": "Trác Hoàng Ẩn",
  "youtubeId": "Zocvd32pIRQ",
  "searchQuery": "Trác Hoàng Ẩn Bài 06 Python nâng cao - Iterators và Generators Advanced Python",
  "length": "32:41",
  "lang": "vi",
  "note": "Iterator và generator ở mức nâng cao, giảng tiếng Việt."
}
```

## Làm nhiều việc cùng lúc

Trước hết hãy hỏi: chương trình của bạn chậm vì **chờ** hay vì **tính**? Hai bệnh này có hai thuốc khác nhau.

### Chậm vì chờ: đi làm việc khác trong lúc chờ

Bạn nấu cơm. Bấm nút nồi cơm xong thì không ai đứng nhìn nồi 30 phút, bạn đi thái rau. Gọi API cũng vậy: gửi câu hỏi đi mất một phần nghìn giây, còn lại là *chờ*. Một người đầu bếp vẫn trông được năm cái nồi.

Hãy tự làm người đầu bếp đó. Mỗi việc là một generator, `yield 3` nghĩa là "tôi phải chờ 3 giây, cứ đi làm việc khác đi". Dùng đồng hồ giả để bạn thấy rõ thứ tự:

```python title="Vòng lặp sự kiện trong hai mươi dòng"
import heapq
from collections.abc import Generator


def chay(cac_viec: list[Generator], toi_da: int) -> float:
    """Vòng lặp sự kiện tí hon, đồng hồ giả. Trả về lúc xong hết."""
    cho = list(enumerate(cac_viec))[::-1]  # chưa bắt đầu
    ngu: list[tuple[float, int, Generator]] = []  # (giờ dậy, số, việc)
    gio = 0.0
    while cho or ngu:
        if cho and len(ngu) < toi_da:
            so, viec = cho.pop()  # còn chỗ: cho thêm một việc bắt đầu
        else:
            gio, so, viec = heapq.heappop(ngu)  # nhảy tới lúc có việc dậy
        try:
            giay = next(viec)  # chạy tới chỗ yield kế tiếp
            heapq.heappush(ngu, (gio + giay, so, viec))
        except StopIteration:
            pass  # việc này xong
    return gio


def goi_api(ten: str, nhat_ky: list[str]) -> Generator:
    nhat_ky.append(f"gửi {ten}")
    yield 3  # chờ mạng 3 giây, trong lúc đó nhường chỗ cho việc khác
    nhat_ky.append(f"nhận {ten}")


for toi_da in (1, 2, 5):
    nhat_ky: list[str] = []
    xong = chay([goi_api(t, nhat_ky) for t in "ABCDE"], toi_da)
    print(f"cùng lúc {toi_da}: {xong:4.0f} giây |", ", ".join(nhat_ky[:5]))
```

```output
cùng lúc 1:   15 giây | gửi A, nhận A, gửi B, nhận B, gửi C
cùng lúc 2:    9 giây | gửi A, gửi B, nhận A, gửi C, nhận B
cùng lúc 5:    3 giây | gửi A, gửi B, gửi C, gửi D, gửi E
```

Năm việc, mỗi việc chờ 3 giây. Làm lần lượt mất 15 giây, làm cùng lúc mất 3 giây, mà vẫn chỉ có **một** người làm. Cái hàm `chay` đó là **vòng lặp sự kiện** (event loop), trái tim của `asyncio`. Trong code thật, `yield` được viết là `await`:

```python no-run title="Ba mươi lượt gọi bằng asyncio"
import asyncio
import time


async def goi_api(so: int, cua: asyncio.Semaphore) -> int:
    async with cua:  # chỉ cho vài lượt vào cùng lúc
        await asyncio.sleep(0.2)  # thay bằng một lượt gọi mạng thật
        return so * so


async def chay(cung_luc: int) -> float:
    cua = asyncio.Semaphore(cung_luc)
    t0 = time.perf_counter()
    kq = await asyncio.gather(*(goi_api(i, cua) for i in range(30)))
    assert kq == [i * i for i in range(30)]  # trả về đúng thứ tự đã gửi
    return time.perf_counter() - t0


for cung_luc in (1, 10, 30):
    print(f"cùng lúc {cung_luc:2d}: {asyncio.run(chay(cung_luc)):.1f} giây")
```

```output
cùng lúc  1: 6.0 giây
cùng lúc 10: 0.6 giây
cùng lúc 30: 0.2 giây
```

`async def` khai báo một việc biết nhường chỗ, `await` là chỗ nó nhường, `gather` thả nhiều việc cùng chạy và chờ tất cả. `Semaphore` là người gác cửa: chỉ cho vài lượt vào cùng lúc. Đừng bỏ người gác cửa đi. Thả 10.000 lượt gọi cùng một lúc thì bạn sẽ nhận về một rổ lỗi 429.

Có một luật dễ quên: trong hàm `async`, **đừng gọi thứ gì bắt cả nhà phải chờ**, như `time.sleep(5)`, `requests.get(...)` hay một vòng lặp tính toán dài. Chỉ có một đầu bếp. Người đó mà đứng nhìn nồi thì năm cái nồi kia cháy hết. Dùng `asyncio.sleep`, `httpx.AsyncClient`, hoặc đẩy việc nặng đi chỗ khác bằng `asyncio.to_thread`.

```video
{
  "title": "Asyncio Finally Explained: What the Event Loop Really Does",
  "source": "ArjanCodes",
  "youtubeId": "RIVcqT2OGPA",
  "searchQuery": "ArjanCodes Asyncio Finally Explained What the Event Loop Really Does",
  "length": "13:34",
  "lang": "en",
  "note": "Vòng lặp sự kiện thật sự làm gì, giải thích bằng code."
}
```

```video
{
  "title": "Hiểu Rõ Lập Trình Bất Đồng Bộ Trong Python: Giải Thích Async/Await + Ví Dụ Thực Tế",
  "source": "TechVN24",
  "youtubeId": "tGZ103hUrQs",
  "searchQuery": "TechVN24 Hiểu Rõ Lập Trình Bất Đồng Bộ Trong Python Giải Thích Async Await Ví Dụ Thực Tế",
  "length": "12:17",
  "lang": "vi",
  "note": "Async và await, giảng tiếng Việt, có ví dụ thực tế."
}
```

### Chậm vì tính: thêm đầu bếp

Vòng lặp tính toán thì không có lúc nào chờ để mà nhường. Muốn nhanh hơn phải có thêm người. Có hai kiểu "thêm người":

- **Luồng** (thread): nhiều người trong cùng một bếp, dùng chung tủ lạnh. Nhẹ, dễ chia sẻ dữ liệu.
- **Tiến trình** (process): nhiều bếp riêng. Muốn đưa đồ qua lại thì phải đóng gói gửi đi.

Nghe thì luồng tiện hơn. Nhưng hãy đo thử:

```python no-run title="Luồng hay tiến trình?"
import time
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor


def nang(n: int) -> int:
    """Vòng lặp Python thuần: tính suốt, không chờ ai."""
    tong = 0
    for i in range(n):
        tong += i * i % 7
    return tong


def cho_mang(giay: float) -> None:
    time.sleep(giay)  # giả làm một lượt tải file


VIEC = {"tính nặng": (nang, [12_000_000] * 4),
        "chờ mạng": (cho_mang, [0.8] * 4)}

if __name__ == "__main__":  # bắt buộc khi dùng tiến trình
    for ten, (ham, viec) in VIEC.items():
        t0 = time.perf_counter()
        for v in viec:
            ham(v)
        print(f"{ten}: lần lượt {time.perf_counter() - t0:.1f} giây",
              end="")
        for loai, Pool in (("4 luồng", ThreadPoolExecutor),
                           ("4 tiến trình", ProcessPoolExecutor)):
            with Pool(4) as pool:
                t0 = time.perf_counter()
                list(pool.map(ham, viec))
                print(f", {loai} {time.perf_counter() - t0:.1f}", end="")
        print()
```

```output
tính nặng: lần lượt 3.0 giây, 4 luồng 2.9, 4 tiến trình 0.7
chờ mạng: lần lượt 3.2 giây, 4 luồng 0.8, 4 tiến trình 0.8
```

Dòng đầu là chỗ khiến nhiều người ngã ngửa: thuê bốn luồng để tính mà vẫn mất 2,9 giây, chẳng khác làm một mình. Chia cho bốn tiến trình thì còn 0,7 giây. Dòng dưới lại khác hẳn: việc chỉ ngồi chờ mạng thì luồng hay tiến trình đều rút còn một phần tư.

Thủ phạm là **GIL** (global interpreter lock): bản Python thông thường chỉ cho *một* luồng chạy lệnh Python tại một thời điểm, như thể cả bếp có đúng một con dao. Ai chờ mạng thì trả dao lại cho người khác, nên với việc chờ, luồng vẫn rất tốt. Với việc tính thì bốn người giành nhau một con dao.

Vậy sao NumPy và PyTorch vẫn chạy hết bốn nhân? Vì phần nặng của chúng viết bằng C++, và nó trả dao lại trước khi bắt đầu tính. Từ Python 3.14 còn có thêm một bản [không có GIL](https://peps.python.org/pep-0779/) được hỗ trợ chính thức, nhưng phải cài riêng, chưa phải bản mặc định.

| Chậm vì | Dùng | Ví dụ |
|---|---|---|
| Chờ mạng, vài chục lượt | `ThreadPoolExecutor` | Tải 200 tấm ảnh bằng `requests` |
| Chờ mạng, hàng nghìn lượt | `asyncio` | Chấm 5.000 câu trả lời qua API của LLM |
| Tính bằng Python thuần | `ProcessPoolExecutor` | Làm sạch 2 triệu đoạn văn |
| Tính trên mảng | NumPy, PyTorch, Polars | Để thư viện lo, đừng tự chia luồng |

`num_workers=4` trong `DataLoader` của PyTorch chính là bốn tiến trình như vậy, chuẩn bị ảnh sẵn trong lúc GPU đang tính.

```video
{
  "title": "AsyncIO VS Threading VS Multiprocessing in Python",
  "source": "Indently",
  "youtubeId": "QlkXji08lno",
  "searchQuery": "Indently AsyncIO VS Threading VS Multiprocessing in Python",
  "length": "13:10",
  "lang": "en",
  "note": "So asyncio, luồng và tiến trình trên cùng một bài toán."
}
```

```video
{
  "title": "#Python​ nâng cao- Đa luồng (Multithreading) trong Python |#KimLong #Howkteam",
  "source": "K team",
  "youtubeId": "o05FCbzWWzw",
  "searchQuery": "K team Python nâng cao- Đa luô ng Multithreading trong Python KimLong Howkteam",
  "length": "32:02",
  "lang": "vi",
  "note": "Đa luồng trong Python, giảng tiếng Việt, có cả chuyện khóa."
}
```

![Trái: năm cái nồi, mỗi nồi chờ 3 giây; làm lần lượt thì các thanh nối đuôi nhau hơn 15 giây, làm cùng lúc thì các thanh chồng lên nhau và xong sau hơn 3 giây, dù chỉ có một đầu bếp. Phải: bốn việc giống nhau; việc tính nặng mất 3,0 giây khi làm một mình, 2,9 giây với 4 luồng, 0,7 giây với 4 tiến trình; việc chờ mạng mất 3,2 giây khi làm một mình, 0,8 giây với cả hai cách còn lại.](/images/python-nang-cao.svg)

### Khi hai việc cùng sửa một thứ

```python title="Hai người cùng rút tiền"
from collections.abc import Generator

vi = {"tien": 100}


def rut(so: int) -> Generator:
    dang_co = vi["tien"]  # đọc
    yield  # nhường chỗ, ví dụ chờ ngân hàng xác nhận
    vi["tien"] = dang_co - so  # ghi lại, dựa trên con số đã cũ


hai_nguoi = [rut(70), rut(20)]
for luot in range(2):
    for nguoi in hai_nguoi:
        next(nguoi, None)
print("rút 70 và rút 20 từ 100, còn lại:", vi["tien"])
```

```output
rút 70 và rút 20 từ 100, còn lại: 80
```

Rút 70, rút 20, đáng lẽ còn 10. Nhưng cả hai đều đọc con số 100 *trước khi* người kia kịp ghi, nên lượt ghi sau đè mất lượt trước. Đây là **race condition** (tranh nhau). Nó ác ở chỗ chạy thử một trăm lần đều đúng, rồi sai vào đúng ngày đông khách.

Ba cách tránh, theo thứ tự nên thử: đừng dùng chung (mỗi người làm phần mình rồi gộp kết quả ở cuối), để cơ sở dữ liệu lo bằng [giao dịch](/lesson/sql-tao-bang-va-chi-muc), hoặc dùng khóa (`threading.Lock`, `asyncio.Lock`) quanh cả đoạn đọc rồi ghi.

## Đo trước khi sửa

Đừng đoán chỗ chậm, vì con người đoán chỗ chậm rất dở. `cProfile` đếm giúp mỗi hàm được gọi mấy lần, tốn bao lâu:

```python no-run title="Tìm đúng thủ phạm"
import cProfile
import pstats
import time

BO_QUA = [f"tu{i}" for i in range(3000)]  # list, và đó là vấn đề
CAU = [" ".join(f"tu{(i * j) % 9000}" for j in range(20))
       for i in range(2000)]


def loc(cau: str) -> list[str]:
    return [t for t in cau.split() if t not in BO_QUA]


def dem(tu: list[str], so: dict[str, int]) -> None:
    for t in tu:
        so[t] = so.get(t, 0) + 1


def chay() -> dict[str, int]:
    so: dict[str, int] = {}
    for cau in CAU:
        dem(loc(cau), so)
    return so


p = cProfile.Profile()
p.runcall(chay)
bang = pstats.Stats(p).get_stats_profile().func_profiles
for ten in sorted(bang, key=lambda t: -bang[t].tottime)[:3]:
    print(f"{ten:8s} {bang[ten].ncalls:>6s} lượt  {bang[ten].tottime:.2f} "
          "giây")

t0 = time.perf_counter()
chay()
t1 = time.perf_counter()
BO_QUA = set(BO_QUA)
chay()
t2 = time.perf_counter()
print(f"đổi một chữ list thành set: {t1 - t0:.2f} giây còn {t2 - t1:.3f}")
```

```output
loc        2000 lượt  0.66 giây
dem        2000 lượt  0.01 giây
<method 'get' of 'dict' objects>  21238 lượt  0.01 giây
đổi một chữ list thành set: 0.66 giây còn 0.005
```

Gần như toàn bộ thời gian nằm ở `loc`, hàm chỉ có đúng một dòng. Trong khi đó `dem`, hàm trông bận rộn hơn, tốn vỏn vẹn 0,01 giây. Thủ phạm là phép `not in` trên một list 3.000 phần tử, chuyện bạn đã gặp ở [bài cấu trúc dữ liệu](/lesson/cau-truc-du-lieu). Đổi list thành set thì 0,66 giây còn 0,005: nhanh hơn cả trăm lần, sửa đúng một chỗ, không cần luồng nào.

Đó cũng là thứ tự nên làm mỗi khi code chậm:

1. **Đo** để biết chậm ở hàm nào.
2. **Đổi cách làm** trước: đúng [cấu trúc dữ liệu](/lesson/cau-truc-du-lieu), bỏ việc tính lại, [vector hóa](/lesson/numpy-va-vectorization).
3. **Rồi mới chia việc** cho nhiều luồng hay tiến trình. Bốn nhân nhanh nhất cũng chỉ gấp bốn, còn đổi list thành set có khi nhanh gấp cả trăm.

Chương trình đang chạy trên máy chủ mà tự nhiên chậm thì dùng `py-spy top --pid 1234`: nó nhìn vào chương trình từ bên ngoài, không cần dừng, không cần sửa code.

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "cham-api",
    "prompt": "Bạn cần gửi 5.000 đoạn văn tới một API, mỗi lượt chờ khoảng 2 giây, máy chủ cho tối đa 50 lượt cùng lúc. Cách nào hợp lý nhất?",
    "options": [
      { "text": "`ProcessPoolExecutor` với 50 tiến trình", "explanation": "Chạy được, nhưng 50 tiến trình Python tốn vài GB bộ nhớ chỉ để ngồi chờ." },
      { "text": "`asyncio` với `Semaphore(50)`", "explanation": "Đúng. Việc này toàn là chờ. Một luồng trông được cả 50 lượt, xong trong khoảng 200 giây thay cho gần ba tiếng.", "correct": true },
      { "text": "`asyncio.gather` cả 5.000 lượt cùng lúc", "explanation": "Máy chủ sẽ trả 429 cho phần lớn, và bạn phải thử lại từng đợt." },
      { "text": "Vòng lặp thường, vì máy chủ mới là chỗ chậm", "explanation": "Máy chủ nhận được 50 lượt một lúc mà bạn chỉ gửi một." }
    ]
  },
  {
    "id": "gil",
    "prompt": "Một hàm làm sạch chữ viết bằng Python thuần chạy 40 giây. Bạn chia cho 4 luồng thì vẫn 40 giây. Vì sao?",
    "options": [
      { "text": "Máy chỉ có một nhân nên không thể chạy song song", "explanation": "Có thể kiểm tra được, nhưng máy bốn nhân cũng cho kết quả y như vậy." },
      { "text": "Bốn luồng chờ nhau đọc cùng một file trên đĩa", "explanation": "Bài toán đang tính toán, không phải đọc đĩa." },
      { "text": "Dữ liệu quá nhỏ nên thời gian tạo luồng chiếm hết", "explanation": "Tạo một luồng tốn chưa tới một phần nghìn giây, không đáng kể so với 40 giây." },
      { "text": "GIL chỉ cho một luồng chạy lệnh Python tại một thời điểm", "explanation": "Đúng. Dùng tiến trình, hoặc chuyển phần nặng sang thư viện viết bằng C++ hay Rust.", "correct": true }
    ]
  },
  {
    "id": "ghi-file",
    "prompt": "Mỗi vòng huấn luyện bạn lưu mô hình đè lên `tot-nhat.pt`. Có hôm mất điện, mở file ra thì hỏng. Sửa thế nào?",
    "options": [
      { "text": "Lưu hai lần liên tiếp vào cùng một file cho chắc", "explanation": "Mất điện ở lần thứ hai thì vẫn hỏng." },
      { "text": "Bọc lệnh lưu trong `try` và `except` để bắt lỗi", "explanation": "Mất điện thì không còn ai chạy phần `except` nữa." },
      { "text": "Lưu ra file nháp, xong rồi mới đổi tên thành `tot-nhat.pt`", "explanation": "Đúng. Lúc nào cũng có một file nguyên vẹn mang tên `tot-nhat.pt`.", "correct": true },
      { "text": "Tăng số vòng giữa hai lần lưu để ít gặp hơn", "explanation": "Xác suất giảm, nhưng khi gặp thì mất nhiều công hơn." }
    ]
  },
  {
    "id": "groupby",
    "prompt": "Bạn dùng `itertools.groupby` để gom nhật ký theo tên máy và được 312 nhóm, trong khi chỉ có 3 máy. Vì sao?",
    "options": [
      { "text": "Nhật ký chưa sắp theo tên máy, nên mỗi lần đổi máy là một nhóm mới", "explanation": "Đúng. Hàm này chỉ gom các phần tử đứng liền nhau. Sắp trước, hoặc dùng `defaultdict`.", "correct": true },
      { "text": "Tên máy có khoảng trắng thừa nên bị coi là 312 tên khác nhau", "explanation": "Có thể gây thêm vài nhóm, nhưng khó mà ra hàng trăm." },
      { "text": "`groupby` chỉ dùng được với số, tên máy là chữ nên bị tính sai", "explanation": "Nó dùng được với mọi thứ so sánh bằng nhau được." },
      { "text": "Generator đã cạn nên các nhóm sau bị tách ra ngẫu nhiên", "explanation": "Generator cạn thì hết dữ liệu, không sinh thêm nhóm." }
    ]
  }
]
```

### Bài tập

Viết decorator `dem_loi` để đếm số lần một hàm được gọi và số lần nó ném lỗi. Số đếm xem được qua thuộc tính của hàm: `f.goi` và `f.hong`. Lỗi vẫn phải ném ra ngoài như cũ.

````solution title="Lời giải"
```python title="Đếm lượt gọi và lượt hỏng"
from functools import wraps


def dem_loi(f):
    @wraps(f)
    def boc(*tham_so, **theo_ten):
        boc.goi += 1
        try:
            return f(*tham_so, **theo_ten)
        except Exception:
            boc.hong += 1
            raise

    boc.goi = boc.hong = 0
    return boc


@dem_loi
def doi_so(chu: str) -> int:
    return int(chu)


for chu in ("12", "x", "7", "", "0"):
    try:
        doi_so(chu)
    except ValueError:
        pass
print(f"gọi {doi_so.goi} lần, hỏng {doi_so.hong} lần")
```

```output
gọi 5 lần, hỏng 2 lần
```

Hàm cũng là một món đồ, nên gắn thuộc tính lên nó được. Chữ `raise` trần ném lại đúng lỗi vừa bắt, giữ nguyên dấu vết ban đầu. Quên dòng đó thì hàm lặng lẽ trả về `None`, và bạn vừa giấu mất một lỗi thật.
````

Luyện thêm có chấm tự động: [Trí nhớ có hạn dùng](/practice/tri-nho-co-han), [Đổi tạm rồi trả lại](/practice/doi-tam-cau-hinh) và [Tối đa k việc cùng lúc](/practice/toi-da-k-viec).

Vậy là hết module 0. Module 1 trả lời câu hỏi còn lại: các mô hình hoạt động nhờ đâu? Bắt đầu nhẹ nhàng với [ôn toán phổ thông](/lesson/toan-pho-thong-cho-ml).
