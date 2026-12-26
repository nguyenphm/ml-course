Hai giờ sáng, mô hình của An in ra `nan`. An đổi learning rate, vẫn `nan`. Cộng thêm một số rất nhỏ vào mẫu số, vẫn `nan`. Cài lại thư viện, khởi động lại máy, đổi lại learning rate. Bốn giờ sáng, An không nhớ mình đã sửa những gì nữa.

Bình đi ngang, hỏi ba câu: "Dữ liệu vào có `nan` không? Sau lớp đầu tiên có chưa? Sau lớp thứ ba thì sao?" Mười phút sau thấy một phép chia cho 0.

Bình không giỏi đoán hơn. Bình chỉ *không đoán*. Mỗi câu hỏi loại đi một nửa số chỗ có thể hỏng. Gỡ lỗi thật ra là [tìm kiếm nhị phân](/lesson/tu-duy-thuat-toan): 1.000 dòng code, mỗi lần hỏi bỏ được một nửa, thì mười câu là tới nơi. Còn sửa bừa là bốc thăm trong 1.000 lá, mà mỗi lần bốc lại làm rối thêm.

```video
{
  "title": "Tìm Bug, gỡ lỗi (Debug) Python trên Visual Studio Code",
  "source": "ZendVN - Học Lập Trình Online",
  "youtubeId": "5ZccNI96yk4",
  "searchQuery": "ZendVN - Học Lập Trình Online Ti m Bug gơ lô i Debug Python trên Visual Studio Code",
  "length": "23:24",
  "lang": "vi",
  "note": "Đặt điểm dừng và đi từng dòng bằng trình gỡ lỗi của VS Code, có thao tác thật trên màn hình."
}
```

## Đọc thông báo lỗi từ dưới lên

Lỗi của Python dài, và đa số người mới chỉ nhìn thấy "một đống chữ đỏ". Đây là một lỗi thật, giữ nguyên phần sau:

```bash title="python bao_cao.py"
# Traceback (most recent call last):
#   File "/home/an/quan/bao_cao.py", line 10, in <module>
#     print(doanh_thu(bang, "trà đào"))
#           ~~~~~~~~~^^^^^^^^^^^^^^^^^
#   File "/home/an/quan/bao_cao.py", line 6, in doanh_thu
#     return (chon["gia"] * chon["so_luong"]).sum()
#                           ~~~~^^^^^^^^^^^^
#   File ".venv/lib/pandas/core/frame.py", line 4378, in __getitem__
#     indexer = self.columns.get_loc(key)
#   File ".venv/lib/pandas/core/indexes/base.py", line 3648, in get_loc
#     raise KeyError(key) from err
# KeyError: 'so_luong'
```

Đọc theo ba bước:

1. **Dòng cuối cùng**: chuyện gì xảy ra. `KeyError: 'so_luong'` nghĩa là không có khóa nào tên như vậy.
2. **Đi ngược lên, tìm dòng cuối cùng nằm trong file *của bạn***. Các dòng `.venv/lib/...` là thư viện, gần như không bao giờ là thủ phạm. Ở đây là `bao_cao.py` dòng 6, dấu `^^^^` còn chỉ đúng chỗ.
3. **Hỏi giá trị lúc đó là gì.** Gõ `print(list(bang.columns))` ra `['mon', 'gia', 'so luong']`. File CSV viết `so luong` có dấu cách, code viết `so_luong` có gạch dưới.

Chép dòng cuối lên công cụ tìm kiếm thì bỏ phần riêng của bạn đi (tên file, tên cột), giữ phần chung. Hỏi trợ lý AI thì ngược lại, đưa *cả* traceback, đoạn code, và vài dòng dữ liệu.

## Thu nhỏ trước, sửa sau

Đêm qua chương trình chạy tốt với 5 đơn thử, sáng nay sập với 1.000 đơn thật. Nhìn 1.000 đơn thì không thấy gì lạ. Vậy đừng nhìn, hãy *bỏ bớt*: bỏ nửa đầu, còn sập không? Còn thì vứt hẳn nửa đầu. Việc này máy làm được:

```python title="Máy tự thu nhỏ dữ liệu gây lỗi"
import random
from collections.abc import Callable


def thu_nho(ds: list, hong: Callable[[list], bool]) -> list:
    """Bỏ thử từng khúc. Phần còn lại vẫn hỏng thì bỏ luôn khúc đó."""
    khuc = len(ds) // 2
    while khuc >= 1:
        i = 0
        while i < len(ds):
            con = ds[:i] + ds[i + khuc:]
            if hong(con):
                ds = con
            else:
                i += khuc
        khuc //= 2
    return ds


def xep_theo_gio(don: list[dict]) -> list[dict]:
    """Code đang sập với 1.000 đơn hôm qua. Thử 5 đơn thì vẫn chạy."""
    return [d for _, d in sorted((d["gio"], d) for d in don)]


random.seed(4)
don = []
for so in range(1, 1001):
    s = random.randrange(8 * 3600, 20 * 3600)  # từ 8 giờ tới 20 giờ
    don.append({"so": so, "gio": f"{s // 3600:02d}:{s // 60 % 60:02d}:"
                                 f"{s % 60:02d}"})
lan = 0


def hong(ds: list[dict]) -> bool:
    global lan
    lan += 1
    try:
        xep_theo_gio(ds)
    except TypeError:
        return True
    return False


try:
    xep_theo_gio(don)
except TypeError as loi:
    print("TypeError:", loi)
it = thu_nho(don, hong)
print(f"từ {len(don)} đơn còn {len(it)}, sau {lan} lần chạy thử:")
for d in it:
    print(" ", d)
```

```output
TypeError: '<' not supported between instances of 'dict' and 'dict'
từ 1000 đơn còn 2, sau 26 lần chạy thử:
  {'so': 712, 'gio': '14:37:14'}
  {'so': 718, 'gio': '14:37:14'}
```

Từ 1.000 đơn còn đúng hai, và câu trả lời hiện ra ngay: hai đơn đặt **cùng một giây**. Khi sắp xếp các bộ đôi `(giờ, đơn)`, giờ bằng nhau thì Python so tiếp phần thứ hai, mà hai `dict` thì không so lớn bé được. Năm đơn thử không bao giờ trùng giây nên không ai thấy. Sửa bằng một chữ: `sorted(don, key=lambda d: d["gio"])`.

Ý tưởng này áp dụng cho mọi thứ, không chỉ dữ liệu. Mô hình 40 lớp hỏng thì thử 1 lớp. Notebook 60 ô hỏng thì chép sang notebook mới, bỏ dần từng ô. Tới khi còn 10 dòng mà vẫn hỏng, bạn có một **ví dụ tối thiểu**. Nửa số lần, bạn tự thấy lỗi ngay lúc thu nhỏ. Nửa còn lại, 10 dòng đó là thứ duy nhất người khác chịu đọc khi bạn nhờ giúp.

### Hôm qua còn chạy, hôm nay hỏng, ở giữa có 100 commit

Vẫn là chia đôi. Git làm hộ bạn, chỉ cần một file nhỏ biết trả lời "tốt hay hỏng" bằng [mã thoát](/lesson/dong-lenh-va-git):

```bash title="git bisect tìm thủ phạm trong 100 commit"
cat kiem_tra.py
# from tinh_tien import tinh_tien
#
# assert tinh_tien([(50_000, 2)]) == 90_000
git bisect start
git bisect bad HEAD                # bản mới nhất thì hỏng
git bisect good HEAD~99            # bản này còn tốt
git bisect run python kiem_tra.py
# Bisecting: 49 revisions left to test after this (roughly 6 steps)
# Bisecting: 24 revisions left to test after this (roughly 5 steps)
# Bisecting: 12 revisions left to test after this (roughly 4 steps)
# ...
# 37314337cecd87b4e291206649f64005693cafce is the first bad commit
#     Dọn dẹp code tính tiền
#  tinh_tien.py | 2 +-
git bisect reset                   # trở lại bản mới nhất
```

Bảy lần chạy là ra. Thủ phạm là một commit tên "Dọn dẹp", đã đổi `>=` thành `>`. Đây cũng là lý do nên commit nhỏ: tìm ra commit 2 dòng thì coi như xong, tìm ra commit 2.000 dòng thì mới xong một nửa.

## Nhìn vào bên trong lúc đang chạy

**In ra.** `print(f"{x.shape=} {x.dtype=} {x.min()=}")` là công cụ gỡ lỗi được dùng nhiều nhất thế giới, không có gì phải ngại. Dấu `=` trong f-string in luôn cả tên biến.

**Dừng lại và đi từng bước.** Đặt `breakpoint()` vào chỗ nghi ngờ. Chương trình dừng ở đó và đưa bạn một dấu nhắc:

```bash title="Một buổi gỡ lỗi với pdb"
python diem.py                     # có breakpoint() trong vòng lặp
# > /home/an/diem.py(4)trung_binh()
# -> breakpoint()
# (Pdb) p d, tong                  xem hai biến
# (8, 0)
# (Pdb) c                          chạy tiếp tới lần dừng sau
# (Pdb) c
# (Pdb) p d, type(d)
# ('7', <class 'str'>)
```

Phần tử thứ ba là chữ `'7'` chứ không phải số. Vài lệnh là đủ sống: `p` in, `n` sang dòng kế, `s` chui vào hàm, `w` xem ai gọi tới đây, `c` chạy tiếp, `q` thoát. Chương trình đã sập rồi thì chạy lại bằng `python -m pdb -c continue diem.py`, nó dừng đúng chỗ sập. Trong notebook thì gõ `%debug` ở ô kế tiếp.

**Biến cảnh báo thành lỗi.** `nan` là loại lỗi khó chịu nhất, vì nó sinh ra ở một chỗ rồi lan đi khắp nơi mới lộ ra. NumPy có báo, nhưng chỉ báo khẽ. Hãy bắt nó báo to:

```bash title="Cùng một file, thêm -W error"
python canh.py                     # e = np.exp(z); print(e / e.sum())
# RuntimeWarning: overflow encountered in exp
# RuntimeWarning: invalid value encountered in divide
# [ 0. nan  0.]
python -W error canh.py
#   File "canh.py", line 4, in <module>
#     e = np.exp(z)
# RuntimeWarning: overflow encountered in exp
```

Lần chạy thứ hai dừng đúng ở phép tính *đầu tiên* hỏng. Trong PyTorch, công cụ tương tự là `torch.autograd.set_detect_anomaly(True)`. Còn vì sao `exp` lại tràn thì xem bài [số thực trên máy](/lesson/so-thuc-va-on-dinh-so).

```video
{
  "title": "python debugger crash course: pdb / breakpoint (beginner - intermediate) anthony explains #097",
  "source": "anthonywritescode",
  "youtubeId": "0LPuG825eAk",
  "searchQuery": "anthonywritescode python debugger crash course pdb breakpoint beginner - intermediate anthony explains 097",
  "length": "15:01",
  "lang": "en",
  "note": "Dùng pdb từ con số 0: dừng, xem biến, đi từng dòng, leo lên hàm gọi."
}
```

### Ghi nhật ký thay cho print

`print` hợp với năm phút gỡ lỗi. Chương trình chạy hằng đêm thì cần **logging**: mỗi dòng có giờ, có mức độ, và bật tắt được mà không phải xóa code.

```python title="Nhật ký có mức độ"
import logging
import sys

logging.basicConfig(stream=sys.stdout, level=logging.INFO, force=True,
                    format="%(levelname)-7s %(name)s: %(message)s")
nhat_ky = logging.getLogger("nap_don")

for so, tien in ((101, 45_000), (102, None), (103, -20_000)):
    nhat_ky.debug("đang đọc đơn %s", so)  # mức INFO nên dòng này ẩn
    if tien is None:
        nhat_ky.warning("đơn %s thiếu tiền, bỏ qua", so)
    elif tien < 0:
        nhat_ky.error("đơn %s có tiền âm: %s", so, tien)
    else:
        nhat_ky.info("đơn %s xong", so)
```

```output
INFO    nap_don: đơn 101 xong
WARNING nap_don: đơn 102 thiếu tiền, bỏ qua
ERROR   nap_don: đơn 103 có tiền âm: -20000
```

Quy ước chung: `DEBUG` cho người đang gỡ lỗi, `INFO` cho cột mốc bình thường, `WARNING` cho chuyện lạ nhưng vẫn chạy tiếp được, `ERROR` cho việc đã hỏng. Đừng bao giờ ghi mật khẩu, khóa API hay số điện thoại khách vào nhật ký.

```video
{
  "title": "Modern Python logging",
  "source": "mCoding",
  "youtubeId": "9L77QExPmI0",
  "searchQuery": "mCoding Modern Python logging",
  "length": "21:32",
  "lang": "en",
  "note": "Cấu hình logging đúng kiểu cho chương trình thật. Xem sau khi bạn đã quen với khối code ở trên."
}
```

## Những lỗi không kêu

Lỗi có traceback là lỗi tốt bụng. Loại đáng sợ là chương trình chạy xong, in ra một con số đẹp, và con số đó sai:

```python title="Bốn lỗi không báo gì cả"
import io

import numpy as np
import pandas as pd

# 1. Mã đơn dài đi qua số thực là sai mấy chữ số cuối
bang = pd.read_csv(io.StringIO("ma,diem\n1234567890123456789,5\n,4\n"))
print("1.", bang["ma"].dtype, int(bang["ma"][0]))

# 2. groupby lặng lẽ bỏ các hàng không có tên nhóm
ban = pd.DataFrame({"quan": ["A", "B", None, "A"], "tien": [10, 20, 70, 5]})
print("2. tổng thật", ban["tien"].sum(), "| tổng các nhóm",
      ban.groupby("quan")["tien"].sum().sum())

# 3. Cộng hai cột đã lọc khác nhau: pandas ghép theo nhãn hàng
gia = pd.Series([10, 20, 30])
ship = pd.Series([1, 2, 3])[lambda s: s > 1]
print("3.", (gia + ship).tolist())

# 4. zip dừng ở danh sách ngắn hơn, không nói gì
that, doan = [1, 0, 1, 1], [1, 0, 1]
print("4. đúng", np.mean([a == b for a, b in zip(that, doan)]))
```

```output
1. float64 1234567890123456768
2. tổng thật 105 | tổng các nhóm 35
3. [nan, 22.0, 33.0]
4. đúng 1.0
```

| Chuyện gì vừa xảy ra | Cách chặn |
|---|---|
| Cột mã có một ô trống nên pandas đổi cả cột sang số thực, và số thực chỉ giữ được chừng 16 chữ số | Đọc mã bằng `dtype=str`. Mã là *tên gọi*, không phải con số |
| 70 đồng của hàng thiếu tên quán biến mất khỏi báo cáo | `groupby(..., dropna=False)`, và luôn so tổng trước với tổng sau |
| pandas ghép theo nhãn hàng chứ không theo vị trí, hàng không có bạn thì thành `nan` | Lọc cả hai cột cùng lúc, trên cùng một bảng |
| Thiếu mất một dự đoán mà vẫn báo đúng 100% | `zip(that, doan, strict=True)` sẽ báo lỗi ngay |

Vũ khí chung để chống loại này là **assert**: viết điều bạn tin là đúng thành một dòng code, sai thì dừng ngay tại chỗ.

```python no-run title="Rải assert ở những chỗ dữ liệu đổi hình"
assert len(sau) == len(truoc), f"mất {len(truoc) - len(sau)} hàng"
assert X.shape == (len(y), 12), X.shape
assert not np.isnan(X).any(), "còn ô trống sau khi điền"
assert 0 <= p.min() and p.max() <= 1, (p.min(), p.max())
```

## Kiểm thử: để máy nhớ thay bạn

Bạn vừa sửa xong một lỗi. Làm sao biết tháng sau nó không quay lại? Viết một **test**: đoạn code gọi hàm của bạn với đầu vào đã biết đáp án. Công cụ phổ biến nhất là pytest, và quy tắc thì đơn giản: file tên `test_*.py`, hàm tên `test_*`, bên trong dùng `assert`.

```python no-run title="tinh_tien.py"
def tinh_tien(mon: list[tuple[int, int]]) -> int:
    """Tổng tiền. Từ 100 nghìn giảm 10%. Làm tròn tới nghìn đồng."""
    tong = sum(gia * so_luong for gia, so_luong in mon)
    if tong > 100_000:
        tong *= 0.9
    return round(tong, -3)
```

Đọc qua thấy ổn. Giờ viết test, và nhắm vào *các mép*: đơn trống, vừa chạm mốc, lẻ đúng một nửa.

```python no-run title="test_tinh_tien.py"
import pytest

from tinh_tien import tinh_tien


@pytest.mark.parametrize("mon, dung", [
    ([], 0),                        # đơn trống
    ([(20_000, 2)], 40_000),        # chuyện thường ngày
    ([(50_000, 2)], 90_000),        # vừa chạm mốc giảm giá
    ([(50_000, 3)], 135_000),       # vượt mốc
    ([(22_500, 1)], 23_000),        # lẻ đúng 500 đồng
])
def test_tinh_tien(mon, dung):
    assert tinh_tien(mon) == dung
```

```bash title="pytest -q (rút gọn)"
# ..F.F                                                          [100%]
# >       assert tinh_tien(mon) == dung
# E       assert 100000 == 90000
# E        +  where 100000 = tinh_tien([(50000, 2)])
# >       assert tinh_tien(mon) == dung
# E       assert 22000 == 23000
# E        +  where 22000 = tinh_tien([(22500, 1)])
# 2 failed, 3 passed in 0.02s
```

Hai lỗi trong bảy dòng code. Lỗi đầu là "từ 100 nghìn" mà viết `>`. Lỗi sau thì ít ai ngờ: `round` của Python làm tròn số nằm *đúng giữa* về phía số chẵn, nên 22.500 thành 22.000. Cách này tốt cho thống kê, nhưng không đúng ý chủ quán. Bản sửa dùng toàn số nguyên nằm ở khối bên dưới.

Thứ tự tốt nhất khi gặp lỗi thật: viết test tái hiện lỗi và thấy nó **đỏ**, rồi mới sửa cho nó **xanh**. Test chưa từng đỏ thì chưa chắc nó kiểm tra được gì.

```video
{
  "title": "Please Learn How To Write Tests in Python… • Pytest Tutorial",
  "source": "Tech With Tim",
  "youtubeId": "EgpLj86ZHFQ",
  "searchQuery": "Tech With Tim Please Learn How To Write Tests in Python Pytest Tutorial",
  "length": "33:10",
  "lang": "en",
  "note": "pytest cho người mới: viết test, dùng fixture, thay một phần chương trình bằng đồ giả."
}
```

### Kiểm tra tính chất thay vì từng đáp án

Năm ví dụ nghĩ bằng đầu thì vẫn chỉ là năm ví dụ. Có cách khác: nói ra những điều **luôn luôn phải đúng**, rồi để máy ném vào hàng nghìn đơn ngẫu nhiên. Khối sau có luôn một pytest tí hon tự viết:

```python title="Hai nghìn đơn ngẫu nhiên cho mỗi tính chất"
import random


def tinh_tien(mon: list[tuple[int, int]]) -> int:
    """Bản đã sửa, năm test ở trên đều xanh."""
    tong = sum(gia * so_luong for gia, so_luong in mon)
    if tong >= 100_000:
        tong = tong * 9 // 10
    return (tong + 500) // 1000 * 1000


def don_bat_ky(rng: random.Random) -> list[tuple[int, int]]:
    return [(rng.randrange(5, 60) * 1000, rng.randint(1, 3))
            for _ in range(rng.randint(0, 4))]


def test_luon_tron_nghin(don):
    assert tinh_tien(don) % 1000 == 0, don


def test_khong_dat_hon_gia_goc(don):
    assert tinh_tien(don) <= sum(g * s for g, s in don), don


def test_them_mon_khong_re_di(don):
    them = don + [(5000, 1)]
    a, b = tinh_tien(don), tinh_tien(them)
    assert a <= b, f"{don} giá {a}, thêm món 5000 còn {b}"


def chay(cac_test: list, so_lan: int = 2000) -> None:
    """pytest tí hon: thử mỗi test với nhiều đơn ngẫu nhiên."""
    for test in cac_test:
        rng, hong = random.Random(0), []
        for _ in range(so_lan):
            try:
                test(don_bat_ky(rng))
            except AssertionError as loi:
                hong.append(str(loi))
        print("đạt " if not hong else "HỎNG", test.__name__,
              f"({len(hong)} trên {so_lan} đơn)")
        if hong:
            print("     gọn nhất:", min(hong, key=len))


chay([test_luon_tron_nghin, test_khong_dat_hon_gia_goc,
      test_them_mon_khong_re_di])
```

```output
đạt  test_luon_tron_nghin (0 trên 2000 đơn)
đạt  test_khong_dat_hon_gia_goc (0 trên 2000 đơn)
HỎNG test_them_mon_khong_re_di (36 trên 2000 đơn)
     gọn nhất: [(33000, 3)] giá 99000, thêm món 5000 còn 94000
```

Tính chất thứ ba hỏng, và không phải do code. Khách mua 99.000 đồng thì trả 99.000, thêm một món 5.000 thì chỉ còn trả 94.000. *Luật giảm giá* có lỗ hổng. Chuyện này phải hỏi chủ quán chứ lập trình viên không tự quyết được, và tìm ra trước khi khách tìm ra thì vẫn hơn. Thư viện `hypothesis` làm việc này bài bản, kèm cả bước tự thu nhỏ ví dụ.

![Hai hình. Bên trái là số đơn còn lại sau mỗi lần chạy thử khi máy tự thu nhỏ dữ liệu: từ 1.000 đơn xuống còn 2 sau 26 lần. Bên phải là tiền khách trả theo tiền hàng: đường thẳng đi lên, tới mốc 100 nghìn thì tụt xuống 90 nghìn rồi mới lên tiếp, phần từ 90 tới 100 nghìn được tô màu là vùng mua thêm lại rẻ hơn.](/images/go-loi-va-kiem-thu.svg)

## Kiểm thử một mô hình

"Mô hình là ngẫu nhiên, làm gì có đáp án đúng mà test?" Vẫn có rất nhiều thứ phải đúng. Lớp `GiaPhong` dưới đây đạt R² 0,939 trên tập thi, nhìn qua không ai nghi ngờ gì:

```python title="Điểm cao không có nghĩa là không có lỗi"
import numpy as np


class GiaPhong:
    """Hồi quy tuyến tính, chuẩn hóa đầu vào. Có một lỗi."""

    def fit(self, X: np.ndarray, y: np.ndarray) -> "GiaPhong":
        self.tb, self.dl = X.mean(0), X.std(0)
        Z = np.c_[np.ones(len(X)), (X - self.tb) / self.dl]
        self.w = np.linalg.lstsq(Z, y, rcond=None)[0]
        return self

    def predict(self, X: np.ndarray) -> np.ndarray:
        Z = np.c_[np.ones(len(X)), (X - X.mean(0)) / X.std(0)]
        return Z @ self.w


class GiaPhongSua(GiaPhong):
    def predict(self, X: np.ndarray) -> np.ndarray:
        Z = np.c_[np.ones(len(X)), (X - self.tb) / self.dl]
        return Z @ self.w


def test_tung_can_giong_ca_lo(may, X):
    le = np.concatenate([may.predict(X[i:i + 2]) for i in range(0, 8, 2)])
    assert np.allclose(le, may.predict(X)[:8])


def test_doi_thu_tu_khong_doi_gia(may, X):
    assert np.allclose(may.predict(X[::-1])[::-1], may.predict(X))


def test_rong_hon_thi_khong_re_hon(may, X):
    rong = X.copy()
    rong[0, 0] += 20  # căn đầu tiên rộng thêm 20 mét vuông
    assert may.predict(rong)[0] > may.predict(X)[0]


rng = np.random.default_rng(0)
X = np.c_[rng.normal(45, 15, 800), rng.integers(1, 12, 800)]  # m2, tầng
y = 1.5 + 0.08 * X[:, 0] - 0.05 * X[:, 1] + rng.normal(0, 0.3, 800)
for Lop in (GiaPhong, GiaPhongSua):
    may = Lop().fit(X[:500], y[:500])
    sai = y[500:] - may.predict(X[500:])
    print(f"{Lop.__name__}: R2 trên 300 căn chưa thấy "
          f"{1 - sai.var() / y[500:].var():.3f}")
    for test in (test_tung_can_giong_ca_lo, test_doi_thu_tu_khong_doi_gia,
                 test_rong_hon_thi_khong_re_hon):
        try:
            test(may, X[500:])
            print("  đạt ", test.__name__)
        except AssertionError:
            print("  HỎNG", test.__name__)
```

```output
GiaPhong: R2 trên 300 căn chưa thấy 0.939
  HỎNG test_tung_can_giong_ca_lo
  đạt  test_doi_thu_tu_khong_doi_gia
  đạt  test_rong_hon_thi_khong_re_hon
GiaPhongSua: R2 trên 300 căn chưa thấy 0.940
  đạt  test_tung_can_giong_ca_lo
  đạt  test_doi_thu_tu_khong_doi_gia
  đạt  test_rong_hon_thi_khong_re_hon
```

Hàm `predict` chuẩn hóa bằng trung bình của **chính lô đang chấm** thay vì của tập học. Với 300 căn cùng lúc, hai trung bình đó gần như nhau nên điểm chỉ kém 0,001. Lên web, mỗi lần khách hỏi có một căn, độ lệch chuẩn bằng 0, và câu trả lời là `nan`. Con số tổng không bao giờ cho bạn thấy điều này, còn một test ba dòng thì có.

Danh sách nên có trong mọi dự án ML:

| Test | Bắt được gì |
|---|---|
| Từng dòng cho kết quả giống cả lô | Chuẩn hóa sai chỗ, quên `model.eval()` |
| Đổi thứ tự hàng, kết quả không đổi | Lấy nhầm vị trí, ghép lệch nhãn |
| Tăng diện tích thì giá không giảm | Đảo dấu, tráo cột |
| Loss lúc chưa học xấp xỉ `log(số lớp)` | Khởi tạo sai, softmax hai lần |
| Học thuộc được 10 mẫu, loss về gần 0 | Quên bước cập nhật, gradient bị cắt |
| Tính đặc trưng lúc học và lúc chạy ra cùng số | [Lệch giữa huấn luyện và phục vụ](/lesson/giam-sat-va-drift) |

### Để máy soát hộ trước mỗi lần commit

Có những lỗi không cần chạy mới thấy: thư viện nhập vào mà không dùng, gõ nhầm tên biến, lấy list làm giá trị mặc định. **Ruff** đọc code và chỉ ra chúng trong chớp mắt. Thử với một hàm có đủ các lỗi ấy:

```python no-run title="gia.py: nhìn thì ổn, thật ra có bốn lỗi"
import os
import pandas as pd

def gia_tb(duong_dan, ket_qua=[]):
    df = pd.read_csv(duong_dan)
    for cot in df.columns:
        if df[cot].dtype == None:
            continue
        ket_qua.append(df[cot].mean())
    return kq
```

```bash
$ ruff check gia.py --output-format concise
gia.py:1:8: F401 [*] `os` imported but unused
gia.py:4:31: B006 Do not use mutable data structures for parameter defaults
gia.py:7:29: E711 Comparison to `None` should be `cond is None`
gia.py:10:12: F821 Undefined name `kq`
Found 4 errors.
```

Lỗi cuối là lỗi thật: hàm chạy tới dòng `return` mới nổ. Lỗi B006 còn khó chịu hơn vì không nổ: list mặc định được dùng chung giữa các lần gọi, nên lần gọi sau mang theo kết quả của lần trước.

Mỗi phiên bản ruff bật sẵn một bộ quy tắc khác nhau. Muốn máy ai trong nhóm cũng soát giống nhau thì ghi rõ bộ quy tắc vào `pyproject.toml`. Kết quả ở trên dùng bộ này, trong đó E và F lo lỗi cơ bản, còn B lo những cái bẫy như list mặc định:

```toml
[tool.ruff.lint]
select = ["E", "F", "B"]
```

Người thì hay quên, nên hãy để Git tự gọi. Cài `pre-commit`, đặt file này ở gốc dự án rồi gõ `pre-commit install` một lần:

```yaml title=".pre-commit-config.yaml"
repos:
  - repo: local
    hooks:
      - id: ruff-check
        name: ruff soát lỗi
        entry: ruff check --fix
        language: system
        types: [python]
      - id: ruff-format
        name: ruff sắp lại dòng
        entry: ruff format
        language: system
        types: [python]
```

Từ đó mỗi lần `git commit`, máy soát các file vừa đổi trước. Còn lỗi thì commit bị chặn, sửa xong mới đi tiếp. Muốn chặt hơn thì thêm **mypy** hoặc pyright để kiểm tra type hint: khai báo hàm nhận số mà đưa chữ vào thì bị báo ngay.

### Bao nhiêu test thì đủ?

Đừng chạy theo con số phần trăm dòng code được chạy qua. Test không có `assert` vẫn cho 100%. Một phép thử hay hơn: cố tình đảo một dấu trong code, `>` thành `>=`. Nếu mọi test vẫn xanh thì chỗ đó coi như chưa được kiểm tra.

Ưu tiên theo thứ tự: chỗ dính tới tiền, chỗ từng hỏng, chỗ nhiều người sửa. Giữ cho cả bộ chạy dưới một phút, vì bộ test chậm là bộ test không ai chạy. Test lúc xanh lúc đỏ thì cố định seed hoặc sửa ngay, để lâu là mọi người quen lờ nó đi.

```video
{
  "title": "CÁCH VIẾT UNITTEST -  MOCK API PYTHON VỚI PYTEST  (P1)",
  "source": "THANH IT",
  "youtubeId": "PLIs6L8F_tw",
  "searchQuery": "THANH IT CÁCH VIẾT UNITTEST - MOCK API PYTHON VỚI PYTEST P1",
  "length": "10:23",
  "lang": "vi",
  "note": "Viết unit test bằng pytest và giả lập một API, giảng tiếng Việt."
}
```

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "doc-loi",
    "prompt": "Traceback dài 40 dòng, 35 dòng nằm trong thư viện, dòng cuối là `ValueError: could not convert string to float: '1.200'`. Việc đầu tiên nên làm?",
    "options": [
      { "text": "Mở mã nguồn thư viện ở dòng gần cuối để xem nó sai chỗ nào", "explanation": "Thư viện chỉ báo lại rằng nó nhận được thứ không đọc nổi." },
      { "text": "Tìm dòng cuối cùng thuộc file của mình, xem dữ liệu ở đó", "explanation": "Đúng. Có một ô viết kiểu Việt Nam, `1.200` là một nghìn hai trăm.", "correct": true },
      { "text": "Nâng cấp thư viện lên bản mới nhất rồi chạy lại", "explanation": "Dữ liệu vẫn vậy thì lỗi vẫn vậy, có khi còn thêm lỗi mới." },
      { "text": "Bọc cả đoạn trong `try` rồi bỏ qua mọi lỗi", "explanation": "Lỗi hết kêu, nhưng những dòng đó bị mất mà không ai biết." }
    ]
  },
  {
    "id": "hai-dong",
    "prompt": "Dữ liệu 1 triệu dòng làm sập chương trình, 100 dòng đầu thì không. Cách nào nhanh nhất để hiểu lỗi?",
    "options": [
      { "text": "Đọc kỹ code từ đầu tới cuối cho tới khi thấy chỗ sai", "explanation": "Có thể thấy, nhưng code nhìn đúng với những dữ liệu bạn *nghĩ tới*." },
      { "text": "In ra mọi dòng trước khi xử lý rồi xem dòng cuối", "explanation": "Chỉ bắt được khi đúng một dòng có lỗi, và 1 triệu dòng in ra rất chậm." },
      { "text": "Bỏ các dòng làm sập bằng `try` để chạy cho xong", "explanation": "Bạn chưa biết vì sao chúng sập, nên cũng không biết mình vừa bỏ cái gì." },
      { "text": "Bỏ dần từng nửa, giữ lại phần vẫn sập, tới khi còn vài dòng", "explanation": "Đúng. Khoảng vài chục lần chạy là còn đúng những dòng gây lỗi.", "correct": true }
    ]
  },
  {
    "id": "diem-dep",
    "prompt": "Mô hình đạt R² 0,94 trên tập thi. Lên web thì trả `nan` khi khách hỏi một căn. Test nào đáng lẽ phải có từ trước?",
    "options": [
      { "text": "Đoán từng dòng một rồi so với đoán cả lô", "explanation": "Đúng. Lệch nhau nghĩa là câu trả lời cho một khách phụ thuộc vào những khách đi cùng.", "correct": true },
      { "text": "Đo R² trên một tập thi lớn hơn mười lần", "explanation": "Lô càng lớn thì lỗi này càng khó thấy." },
      { "text": "Kiểm tra mô hình có học thuộc được mười mẫu không", "explanation": "Test tốt, nhưng mô hình này học đúng, nó chỉ đoán sai." },
      { "text": "Chạy lại với năm seed khác nhau", "explanation": "Seed nào cũng ra điểm đẹp như vậy." }
    ]
  },
  {
    "id": "xanh-het",
    "prompt": "Bạn sửa một lỗi, viết test cho nó, chạy thì xanh ngay. Còn thiếu bước nào?",
    "options": [
      { "text": "Viết thêm vài test khác cho chắc", "explanation": "Có ích, nhưng chưa biết test vừa viết có bắt được lỗi không." },
      { "text": "Chạy đi chạy lại mười lần xem có lúc nào đỏ không", "explanation": "Chỉ cần với test có yếu tố ngẫu nhiên." },
      { "text": "Quay về code cũ, xem test đó có đỏ không", "explanation": "Đúng. Test chưa từng đỏ có thể đang kiểm tra nhầm chỗ.", "correct": true },
      { "text": "Đo xem test chạy qua bao nhiêu phần trăm số dòng", "explanation": "Chạy qua một dòng không có nghĩa là đã kiểm tra nó." }
    ]
  }
]
```

### Bài tập

Hàm `ti_le_khach_quay_lai(don)` nhận danh sách `(ngày, mã khách)` và trả về phần khách có từ hai **ngày khác nhau** trở lên. Đồng nghiệp viết như sau. Hãy viết ba test nhắm vào các mép, tìm ra hai lỗi, rồi sửa.

```python no-run title="Bản của đồng nghiệp"
def ti_le_khach_quay_lai(don):
    lan = {}
    for ngay, khach in don:
        lan[khach] = lan.get(khach, 0) + 1
    return sum(n >= 2 for n in lan.values()) / len(lan)
```

````solution title="Lời giải"
Ba mép đáng thử: danh sách trống, một khách mua hai lần trong cùng một ngày, và khách mua ở hai ngày. Mép thứ nhất làm hàm chia cho 0. Mép thứ hai bị đếm nhầm là khách quay lại, vì code đếm số *đơn* chứ không đếm số *ngày*.

```python title="Đếm ngày khác nhau"
def ti_le_khach_quay_lai(don: list[tuple[str, str]]) -> float:
    ngay_cua = {}
    for ngay, khach in don:
        ngay_cua.setdefault(khach, set()).add(ngay)
    if not ngay_cua:
        return 0.0
    return sum(len(s) >= 2 for s in ngay_cua.values()) / len(ngay_cua)


assert ti_le_khach_quay_lai([]) == 0.0
assert ti_le_khach_quay_lai([("t2", "An"), ("t2", "An")]) == 0.0
assert ti_le_khach_quay_lai(
    [("t2", "An"), ("t3", "An"), ("t3", "Bình")]) == 0.5
print("ba test đều qua")
```

```output
ba test đều qua
```

Trả về 0 khi không có khách nào là một *lựa chọn*, trả về `nan` cũng hợp lý. Điều quan trọng là lựa chọn đó được viết thành test, để người sau biết đây là cố ý.
````

Luyện thêm có chấm tự động: [Tìm commit hỏng](/practice/tim-commit-hong), [Sửa hàm trung bình trượt](/practice/sua-trung-binh-truot) và [Máy tìm phản ví dụ](/practice/phan-vi-du). Tiếp theo, bài [lấy dữ liệu từ web và API](/lesson/lay-du-lieu-tu-web-va-api) sẽ cho bạn một nguồn lỗi bất tận: máy chủ của người khác.
