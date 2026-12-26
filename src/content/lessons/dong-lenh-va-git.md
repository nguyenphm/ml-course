An thuê một máy có GPU để huấn luyện mô hình. Thư gửi về chỉ có một dòng: `ssh an@203.0.113.7`. An gõ vào, màn hình đen hiện ra, con trỏ nhấp nháy. Không có biểu tượng, không có chuột, không có nút Start. Máy đang tính tiền theo giờ.

Chín phần mười máy chủ trên đời trông như vậy. Làm ML thì sớm muộn bạn cũng phải nói chuyện với chúng, và cách duy nhất là gõ chữ. Bài này dạy đủ để bạn không hoảng: đi lại, đọc file, ghép lệnh, để máy chạy qua đêm. Nửa sau dạy kỹ về git, thứ giúp bạn không bao giờ mất bài.

[Bài về máy tính](/lesson/may-tinh-va-ngon-ngu-lap-trinh) đã cho bạn làm quen với cửa sổ dòng lệnh. Trên macOS và Linux nó tên là Terminal. Trên Windows, hãy cài [WSL](https://learn.microsoft.com/en-us/windows/wsl/install) để có một Linux thật nằm bên trong, vì mọi lệnh trong bài đều là lệnh Linux.

```video
{
  "title": "Tự học Linux #1: Các lệnh cơ bản trong linux và các thủ thuật khi gõ lệnh",
  "source": "Sharky Lập Trình",
  "youtubeId": "FCYkyJVmxDg",
  "searchQuery": "Sharky Lập Trình Tự học Linux 1 Các lệnh cơ bản trong linux và các thủ thuật khi gõ lệnh",
  "length": "19:12",
  "lang": "vi",
  "note": "Các lệnh Linux cơ bản, gõ thật trên màn hình. Xem năm phút đầu rồi mở terminal gõ theo."
}
```

## Đi lại trong một ngôi nhà không có đèn

Thư mục lồng nhau như phòng trong nhà. Lúc nào bạn cũng đang đứng trong *một* phòng. Ba câu hỏi bạn sẽ gõ hàng trăm lần:

```bash title="Tôi đang ở đâu, trong này có gì, đi sang kia"
pwd                  # tôi đang đứng ở đâu
# /home/an
ls -lh               # trong phòng này có gì, to bao nhiêu
# drwxr-xr-x 2 an an 4.0K Mar  2 08:00 du-an
# -rw-r--r-- 1 an an  81K Mar  2 10:40 train.log
cd du-an             # đi vào phòng du-an
cd ..                # lùi ra phòng bên ngoài
cd ~                 # về thẳng nhà mình, đứng đâu cũng được
```

**Đường dẫn tuyệt đối** bắt đầu bằng `/`, chỉ đường từ cổng nhà: `/home/an/du-an/train.py`. **Đường dẫn tương đối** chỉ đường từ chỗ đang đứng: `du-an/train.py`. Lỗi "No such file or directory" chín lần trong mười là do bạn đang đứng nhầm phòng. Gõ `pwd` trước khi nghi ngờ điều gì khác.

| Muốn | Gõ | Ghi nhớ |
|---|---|---|
| Tạo thư mục, kể cả lồng nhau | `mkdir -p ket-qua/lan-1` | Có rồi thì không báo lỗi |
| Chép, đổi tên hoặc dời chỗ | `cp a.py b.py`, `mv a.py cu/` | Ghi đè **không hỏi** nếu đích đã có |
| Xóa file, xóa cả thư mục | `rm a.py`, `rm -r cu/` | Không có thùng rác, xóa là mất |
| Tìm file theo tên | `find . -name "*.csv"` | Dấu chấm là "từ phòng này trở vào" |
| Xem lệnh làm gì | `man ls` hoặc `ls --help` | Gõ `q` để thoát `man` |

Hai phím đáng giá hơn mọi mẹo: **Tab** để máy gõ nốt tên file, **mũi tên lên** để gọi lại lệnh cũ. Muốn dừng một lệnh đang chạy thì bấm Ctrl+C.

## Ghép những lệnh nhỏ thành dây chuyền

Đêm qua An huấn luyện mô hình, nhật ký ghi ra `train.log`. Sáng nay cần biết: có chuyện gì hỏng không, và hỏng kiểu gì nhiều nhất? Đừng mở file bằng trình soạn thảo rồi cuộn. Hãy *hỏi* nó:

```bash title="Hỏi một file 2.400 dòng"
wc -l train.log                    # bao nhiêu dòng
# 2400 train.log
head -2 train.log                  # hai dòng đầu, xem nó ghi kiểu gì
# 08:00:04 INFO loss=2.268 buoc=1
# 08:00:08 INFO loss=2.284 buoc=2
tail -1 train.log                  # dòng cuối, chạy xong chưa
# 10:40:00 INFO loss=0.294 buoc=2400
grep -c ERROR train.log            # đếm dòng có chữ ERROR
# 71
grep ERROR train.log | tail -2     # hai lỗi gần nhất
# 10:37:00 ERROR nhan_trong buoc=2355
# 10:38:48 ERROR mat_mang buoc=2382
```

Dấu `|` gọi là **đường ống** (pipe): những gì lệnh bên trái in ra thì chảy thẳng vào lệnh bên phải. Mỗi lệnh chỉ biết làm một việc nhỏ. Nối lại thì trả lời được câu hỏi mà không ai viết sẵn chương trình cho:

```bash title="Loại lỗi nào nhiều nhất?"
grep ERROR train.log | cut -d' ' -f3 | sort | uniq -c | sort -rn
#      43 anh_hong
#      16 mat_mang
#       6 nhan_trong
#       6 het_bo_nho
```

Đọc từ trái sang: giữ dòng có ERROR, cắt lấy cột thứ ba, xếp cho các chữ giống nhau đứng cạnh nhau, đếm từng cụm, xếp lại từ nhiều xuống ít. 43 lần `anh_hong`, vậy việc đầu tiên sáng nay là đi tìm mấy tấm ảnh hỏng.

Bên trong dây chuyền có gì mà hay vậy? Bạn đã biết [generator](/lesson/python-cho-ml): thứ chỉ làm ra từng món khi có người hỏi. Dây chuyền dòng lệnh chính là generator nối đuôi nhau. Tự viết lại bằng Python:

```python title="Tự viết grep, cut, uniq -c"
import random
from collections.abc import Iterable, Iterator
from itertools import groupby, islice


def tao_nhat_ky(n: int = 2400) -> Iterator[str]:
    """Sinh ra đúng nội dung file train.log ở trên."""
    random.seed(3)
    ten = ["anh_hong", "het_bo_nho", "mat_mang", "nhan_trong"]
    for i in range(1, n + 1):
        global da_doc
        da_doc = i  # đếm xem người ta đã đọc tới dòng nào
        gio = f"{8 + i // 900:02d}:{i // 15 % 60:02d}:{i * 4 % 60:02d}"
        x = random.random()
        if x < 0.03:
            loi = random.choices(ten, [6, 1, 3, 2])[0]
            yield f"{gio} ERROR {loi} buoc={i}"
        elif x < 0.08:
            yield f"{gio} WARN lo_cham buoc={i}"
        else:
            loss = 0.3 + 2 * 0.998**i + random.gauss(0, 0.03)
            yield f"{gio} INFO loss={loss:.3f} buoc={i}"


def grep(mau: str, dong: Iterable[str]) -> Iterator[str]:
    return (d for d in dong if mau in d)


def cut(cot: int, dong: Iterable[str]) -> Iterator[str]:
    return (d.split(" ")[cot - 1] for d in dong)


def uniq_c(dong: Iterable[str]) -> Iterator[tuple[int, str]]:
    """Gộp những dòng giống nhau *đứng cạnh nhau*, kèm số lần."""
    return ((len(list(nhom)), chu) for chu, nhom in groupby(dong))


loi = sorted(cut(3, grep("ERROR", tao_nhat_ky())))  # đoạn "| sort"
for so, ten in sorted(uniq_c(loi), reverse=True):   # "| sort -rn"
    print(f"{so:7d} {ten}")

quen = list(uniq_c(cut(3, grep("ERROR", tao_nhat_ky()))))
print("quên sort trước uniq thì ra", len(quen), "cụm thay vì 4")

ba_dong = list(islice(grep("ERROR", tao_nhat_ky()), 3))  # "| head -3"
print("lấy 3 lỗi đầu chỉ phải đọc", da_doc, "trên 2400 dòng")
```

```output
     43 anh_hong
     16 mat_mang
      6 nhan_trong
      6 het_bo_nho
quên sort trước uniq thì ra 41 cụm thay vì 4
lấy 3 lỗi đầu chỉ phải đọc 122 trên 2400 dòng
```

Hai dòng cuối đáng nhớ. `uniq` chỉ gộp các dòng **đứng cạnh nhau**, quên `sort` là đếm sai mà không ai báo. Và `head` lấy đủ thì dừng cả dây chuyền, nên hỏi ba dòng đầu của một file 100 GB vẫn xong ngay.

![Hai hình. Bên trái là dây chuyền năm lệnh: 2.400 dòng vào grep còn 71 dòng, qua cut còn 71 chữ, sort xếp lại, uniq đếm thành 4 cụm, dẫn đầu là anh_hong với 43 lần. Bên phải là lịch sử git gồm sáu vòng tròn nối nhau, nhánh khuyen-mai tách ra rồi gộp lại, hai mảnh giấy ghi tên nhánh dán vào hai commit.](/images/dong-lenh-va-git.svg)

Muốn cất kết quả vào file thì dùng `>`. Có ba loại, nhầm là mất dữ liệu:

- `lệnh > file` ghi **đè** từ đầu. `lệnh >> file` ghi nối vào cuối.
- `python train.py > train.log 2>&1` hứng cả lời thường lẫn lời báo lỗi. Thiếu `2>&1` thì lỗi vẫn hiện ra màn hình rồi trôi mất, còn trong file không có gì.

```video
{
  "title": "How to use the Command Line | Terminal Basics for Beginners",
  "source": "Jesse Showalter",
  "youtubeId": "5XgBd6rjuDQ",
  "searchQuery": "Jesse Showalter How to use the Command Line Terminal Basics for Beginners",
  "length": "13:51",
  "lang": "en",
  "note": "Dòng lệnh cho người mới hoàn toàn, chậm và rõ. Hợp nếu bạn thấy phần trên hơi nhanh."
}
```

## Khi máy nằm ở nơi khác

**SSH** là đường dây điện thoại có mã hóa tới một máy khác. Gõ gì ở máy bạn thì chạy ở máy kia. Thay vì mật khẩu, người ta dùng một cặp khóa. Hãy hình dung bạn đặt làm một loại ổ khóa chỉ mình bạn có chìa, rồi phát ổ khóa cho mọi nhà. Ai cũng có thể gắn ổ của bạn lên cửa, nhưng chỉ bạn mở được. Ổ khóa là **khóa công khai** (`.pub`), gửi cho ai cũng được. Chìa là **khóa riêng**, không bao giờ rời khỏi máy bạn.

```bash title="Lần đầu tới một máy ở xa"
ssh-keygen -t ed25519              # tạo cặp khóa, chỉ làm một lần
ssh-copy-id an@203.0.113.7         # gắn ổ khóa của bạn vào máy kia
ssh an@203.0.113.7                 # vào nhà
scp mo-hinh.pt an@203.0.113.7:~/   # chép một file sang
rsync -av du-lieu/ an@203.0.113.7:~/du-lieu/   # chép phần còn thiếu
```

Bạn chạy huấn luyện 8 tiếng rồi gập laptop đi về. Đường dây đứt, và máy chủ *giết* luôn chương trình của bạn, vì nó được sinh ra từ cuộc gọi đó. Cách tránh là mở một căn phòng riêng trên máy chủ, căn phòng này không đóng cửa khi bạn rời đi:

```bash title="Chạy qua đêm với tmux"
tmux new -s train                  # mở phòng tên train
python train.py 2>&1 | tee train.log   # vừa xem vừa ghi ra file
# bấm Ctrl+B rồi bấm D để bước ra, chương trình vẫn chạy
tmux attach -t train               # sáng mai quay lại phòng
tail -f train.log                  # hoặc chỉ đứng ngoài nhìn nhật ký
```

Khi có chuyện, đây là bốn câu đầu tiên cần hỏi:

| Triệu chứng | Gõ | Nhìn vào |
|---|---|---|
| Máy ì ạch | `htop` (hoặc `top`) | Ai chiếm CPU, ai chiếm RAM |
| Chương trình tự biến mất | `free -h` | Hết RAM thì hệ điều hành giết kẻ ăn nhiều nhất |
| "No space left on device" | `df -h`, rồi `du -sh * \| sort -h` | Thư mục nào phình to |
| GPU báo hết bộ nhớ | `nvidia-smi` | Còn chương trình cũ nào quên tắt không |

Tắt một chương trình thì tìm số của nó (cột PID) rồi `kill 12345`. Nó sẽ được báo trước để lưu dở dang. `kill -9` thì không báo gì, chỉ dùng khi hết cách.

### Biến môi trường: chỗ để bí mật

Khóa API không được nằm trong code. Nó nằm trong **biến môi trường**, một mẩu giấy ghi chú mà mọi chương trình chạy từ cửa sổ này đều đọc được:

```bash title="Đặt và đọc biến môi trường"
export KHOA_API="abc123"           # chỉ sống trong cửa sổ này
python -c "import os; print(os.environ['KHOA_API'][:3] + '...')"
# abc...
```

### Gói các lệnh lại thành một file

Dây chuyền nào gõ tới lần thứ ba thì cất vào file `dem.sh`:

```bash title="dem.sh"
#!/usr/bin/env bash
set -euo pipefail                  # có lỗi là dừng, đừng chạy tiếp
FILE="${1:?cách dùng: ./dem.sh <file nhật ký>}"
grep ERROR "$FILE" | cut -d' ' -f3 | sort | uniq -c | sort -rn
```

Chạy `chmod +x dem.sh` một lần để cho phép nó chạy, rồi gõ `./dem.sh train.log`. Dòng `set -euo pipefail` nhìn như thần chú, nhưng thiếu nó thì có ngày bạn trả giá. Hai màn dưới đây đều chạy thật:

```bash title="Hai tai nạn kinh điển"
# 1. Huấn luyện hỏng (mã thoát 3) mà cả dây chuyền vẫn báo thành công
python -c "raise SystemExit(3)" | tee train.log; echo "mã thoát: $?"
# mã thoát: 0
set -o pipefail
python -c "raise SystemExit(3)" | tee train.log; echo "mã thoát: $?"
# mã thoát: 3

# 2. Quên đặt biến THU_MUC, lệnh xóa nhắm vào gốc của ổ đĩa
echo rm -rf $THU_MUC/ket-qua
# rm -rf /ket-qua
echo rm -rf "${THU_MUC:?chưa đặt tên thư mục}"/ket-qua
# bash: THU_MUC: chưa đặt tên thư mục
```

**Mã thoát** là con số mỗi chương trình để lại khi kết thúc: 0 là ổn, khác 0 là hỏng. Máy kiểm tra tự động, Docker, bộ lên lịch đều chỉ nhìn con số này. Để ý mình viết `echo rm` chứ không viết `rm`: trước một lệnh xóa có biến bên trong, hãy cho nó *in ra* đã.

## Git thật ra cất cái gì?

[Bài về hệ sinh thái](/lesson/he-sinh-thai-mle) đã dạy `git add`, `git commit`. Nhiều người dùng git năm năm vẫn sợ nó, vì chỉ thuộc lệnh mà không biết bên trong có gì. Bên trong đơn giản đến bất ngờ.

Mỗi **commit** là một tờ giấy ghi bốn thứ: ảnh chụp toàn bộ thư mục, commit đứng trước nó, ai viết lúc nào, và lời nhắn. Không phải "những dòng đã đổi", mà là *cả bức ảnh*. Tên của tờ giấy là mã băm của chính nội dung ghi trên đó.

```bash title="Mở một commit ra xem"
git commit -am "Cà phê lên 20 nghìn"
# [main e112f44] Cà phê lên 20 nghìn
#  1 file changed, 1 insertion(+), 1 deletion(-)
git log --oneline
# e112f44 Cà phê lên 20 nghìn
# 825e591 Bảng giá đầu tiên
git cat-file -p HEAD               # in nguyên tờ giấy ra
# tree d77920dc858174e75e53df46f1a2085191801f72
# parent 825e591a4872741c484b7393daa97645fd446632
# author An <an@example.com> 1772416800 +0700
# committer An <an@example.com> 1772416800 +0700
#
# Cà phê lên 20 nghìn
```

Nếu tên chỉ là mã băm của nội dung, thì ta phải tự tính ra được `e112f44` mà không cần git. Thử xem:

```python title="Git viết lại trong 25 dòng"
import hashlib


def ma_git(loai: str, noi_dung: bytes) -> str:
    """Loại, số byte, một byte 0, nội dung, rồi băm bằng SHA-1."""
    dau = f"{loai} {len(noi_dung)}\0".encode()
    return hashlib.sha1(dau + noi_dung).hexdigest()


def anh_chup(thu_muc: dict[str, str]) -> str:
    """tree: mỗi file một dòng, gồm quyền, tên và mã của nội dung."""
    dong = b""
    for ten in sorted(thu_muc):
        ma = ma_git("blob", thu_muc[ten].encode())
        dong += f"100644 {ten}\0".encode() + bytes.fromhex(ma)
    return ma_git("tree", dong)


def commit(thu_muc: dict[str, str], cha: str, gio: int, nhan: str) -> str:
    ai = f"An <an@example.com> {gio} +0700"
    giay = f"tree {anh_chup(thu_muc)}\n"
    giay += f"parent {cha}\n" if cha else ""
    giay += f"author {ai}\ncommitter {ai}\n\n{nhan}\n"
    return ma_git("commit", giay.encode())


def lich_su(gia_dau: int) -> tuple[str, str]:
    gia = "ca phe {}\ntra dao 25\nsua chua 20\nnuoc cam 30\nbac xiu 29\n"
    a = commit({"gia.txt": gia.format(gia_dau)}, "", 1772413200,
               "Bảng giá đầu tiên")
    b = commit({"gia.txt": gia.format(20)}, a, 1772416800,
               "Cà phê lên 20 nghìn")
    return a, b


a, b = lich_su(18)
print("commit 1:", a[:7], "| commit 2:", b[:7])
a2, b2 = lich_su(17)  # lén sửa một chữ số trong commit đầu tiên
print("sau khi sửa lén:", a2[:7], "|", b2[:7])
```

```output
commit 1: 825e591 | commit 2: e112f44
sau khi sửa lén: 0ddb7e7 | f7a6be7
```

Khớp từng ký tự với git thật. Dòng cuối cho thấy vì sao lịch sử git không thể sửa lén: đổi một chữ số ở commit đầu là mọi commit phía sau đổi tên theo, vì mỗi tờ giấy có ghi tên tờ trước nó.

SHA-1 đã cũ. Từ [Git 3.0](https://git-scm.com/docs/BreakingChanges), kho mới sẽ mặc định dùng SHA-256, còn ý tưởng vẫn y nguyên.

### Ba chỗ đứng của một thay đổi

| Chỗ | Nghĩa là | Đi tiếp bằng |
|---|---|---|
| Thư mục làm việc | File bạn đang sửa | `git add` |
| Khu chờ (staging) | Những gì sẽ vào commit tới | `git commit` |
| Kho | Đã thành commit, gần như không mất được nữa | `git push` |

Khu chờ có ích khi bạn sửa một lúc hai việc. `git add -p` hỏi từng mẩu một, để tách thành hai commit gọn gàng.

```video
{
  "title": "Tất tần tật về Git trong 10 phút",
  "source": "Việt Nguyễn AI",
  "youtubeId": "gxYajhD2bOE",
  "searchQuery": "Việt Nguyễn AI Tất tần tật về Git trong 10 phút",
  "length": "12:30",
  "lang": "vi",
  "note": "Ôn lại toàn bộ lệnh git hay dùng trong mười phút, bằng tiếng Việt."
}
```

## Nhánh, gộp, và xung đột

**Nhánh** nghe to tát nhưng chỉ là *một mảnh giấy dán* ghi tên, dán lên một commit. Tạo nhánh mới là dán thêm một mảnh giấy, nên nó xong trong chớp mắt dù dự án to cỡ nào. Commit thêm thì mảnh giấy tự nhích lên. `HEAD` là mũi tên "tôi đang đứng ở mảnh giấy này".

An mở nhánh `khuyen-mai` để giảm giá trà đào còn 22. Cùng lúc ở nhánh `main`, Bình tăng trà đào lên 27 và bạc xỉu lên 32. Gộp lại thì sao?

```bash title="Hai người sửa cùng một dòng"
git log --oneline --graph --all
# * 6b4f27c Tăng giá trà đào và bạc xỉu
# | * 624f2fd Trà đào giảm còn 22
# |/
# * e112f44 Cà phê lên 20 nghìn
# * 825e591 Bảng giá đầu tiên
git merge khuyen-mai
# Auto-merging gia.txt
# CONFLICT (content): Merge conflict in gia.txt
# Automatic merge failed; fix conflicts and then commit the result.
cat gia.txt
# ca phe 20
# <<<<<<< HEAD
# tra dao 27
# =======
# tra dao 22
# >>>>>>> khuyen-mai
# sua chua 20
# nuoc cam 30
# bac xiu 32
```

Bạc xỉu 32 được nhận luôn, chỉ trà đào bị giữ lại. Git không đoán bừa. Nó nhìn **ba** phiên bản: của mình, của bạn, và bản *chung* gần nhất trước khi tách ra. Quy tắc chỉ có ba dòng:

```python title="Gộp ba bản"
goc = ["ca phe 20", "tra dao 25", "sua chua 20", "nuoc cam 30",
       "bac xiu 29"]
minh = ["ca phe 20", "tra dao 27", "sua chua 20", "nuoc cam 30",
        "bac xiu 32"]
ban = ["ca phe 20", "tra dao 22", "sua chua 20", "nuoc cam 30",
       "bac xiu 29"]


def gop(goc: list[str], minh: list[str], ban: list[str]) -> list[str]:
    """Bản rút gọn: ba phiên bản có cùng số dòng."""
    kq = []
    for g, m, b in zip(goc, minh, ban, strict=True):
        if m == b or b == g:  # giống nhau, hoặc chỉ mình sửa
            kq.append(m)
        elif m == g:          # chỉ bạn sửa
            kq.append(b)
        else:                 # cả hai cùng sửa, mỗi người một kiểu
            kq += ["<<<<<<< HEAD", m, "=======", b, ">>>>>>> khuyen-mai"]
    return kq


print("\n".join(gop(goc, minh, ban)))
```

```output
ca phe 20
<<<<<<< HEAD
tra dao 27
=======
tra dao 22
>>>>>>> khuyen-mai
sua chua 20
nuoc cam 30
bac xiu 32
```

Gặp xung đột thì đừng hoảng: mở file, xóa ba dòng dấu, giữ lại nội dung *đúng ý cả hai* (có khi là một dòng thứ ba), chạy test, rồi `git add` và `git commit`. Muốn bỏ cuộc thì `git merge --abort`, mọi thứ trở về như trước khi gộp.

Git chỉ so chữ, không hiểu nghĩa. An đổi tên hàm `tinh_gia` thành `gia_ban`, Bình thêm một chỗ mới gọi `tinh_gia` ở file khác. Gộp êm ru, không xung đột, và chương trình hỏng. Vì vậy sau mỗi lần gộp phải chạy lại test.

Bạn cũng sẽ nghe tới **rebase**: thay vì nối hai nhánh bằng một commit gộp, git *viết lại* các commit của bạn như thể bạn vừa bắt đầu từ bản mới nhất. Lịch sử thẳng và dễ đọc hơn. Đổi lại, commit cũ bị thay bằng commit mới có tên khác. Quy tắc an toàn: chỉ rebase những commit **chưa ai khác lấy về**.

```video
{
  "title": "How Git Works: Explained in 4 Minutes",
  "source": "ByteByteGo",
  "youtubeId": "e9lnsKot_SQ",
  "searchQuery": "ByteByteGo How Git Works Explained in 4 Minutes",
  "length": "4:18",
  "lang": "en",
  "note": "Bốn chỗ mà code của bạn đi qua, từ thư mục tới GitHub, bằng hình động."
}
```

## Lỡ tay rồi, cứu thế nào?

| Chuyện xảy ra | Cứu bằng |
|---|---|
| Sửa hỏng một file, muốn về bản commit gần nhất | `git restore gia.txt` (phần đang sửa mất hẳn) |
| Lỡ `git add` nhầm file | `git restore --staged .env` |
| Lời nhắn commit viết sai, chưa push | `git commit --amend` |
| Đang sửa dở mà phải đổi nhánh gấp | `git stash`, xong việc thì `git stash pop` |
| Commit hỏng đã push, người khác đã lấy về | `git revert <mã>` tạo một commit *đảo ngược* |
| Lỡ `git reset --hard`, mất commit | `git reflog` |

Hàng cuối là chiếc phao mà ít người biết. Git ghi nhật ký mọi chỗ `HEAD` từng đứng:

```bash title="Mất một commit rồi tìm lại"
git reset --hard HEAD~1            # lùi một commit, xóa sạch dấu vết?
# HEAD is now at 51bb825 Gộp khuyến mãi, trà đào giữ 22
tail -1 gia.txt                    # món sinh tố vừa thêm đã biến mất
# bac xiu 32
git reflog -3
# 51bb825 HEAD@{0}: reset: moving to HEAD~1
# 22121eb HEAD@{1}: commit: Thêm sinh tố
# 51bb825 HEAD@{2}: commit (merge): Gộp khuyến mãi, trà đào giữ 22
git reset --hard 22121eb           # tờ giấy cũ vẫn còn đó
tail -1 gia.txt
# sinh to 35
```

Commit không bị xóa khi bạn lùi lại, chỉ là không còn mảnh giấy nào dán vào nó. Git để yên vài tuần rồi mới dọn. Từ đó suy ra một thói quen: *cứ commit thường xuyên*, kể cả khi code còn xấu. Thứ duy nhất git không cứu được là thứ bạn chưa bao giờ commit.

## Làm chung với người khác

Quy trình ở hầu hết các công ty chỉ có năm bước: lấy bản mới nhất (`git pull`), mở nhánh, commit, đẩy lên (`git push -u origin ten-nhanh`), rồi mở một **pull request** để người khác đọc trước khi gộp. Vài điều giúp bạn dễ thương hơn trong mắt đồng nghiệp:

- **Mỗi pull request một việc.** Dưới 300 dòng thì người ta đọc thật. Trên 1.000 dòng thì người ta bấm "đồng ý" cho xong.
- **Lời nhắn nói vì sao.** "Sửa lỗi" không giúp ai. "Bỏ ảnh dưới 32 điểm vì làm hỏng bước thu nhỏ" giúp chính bạn sáu tháng sau.
- **Notebook thì xóa kết quả trước khi commit**, hoặc cài `nbstripout`. Nếu không, mỗi lần chạy lại là một nghìn dòng thay đổi vô nghĩa.
- **File trên 100 MB** thì GitHub từ chối. Dữ liệu và trọng số mô hình để ở kho riêng, dùng [DVC](/lesson/pipeline-va-experiment-tracking) ghi lại phiên bản.
- **Đừng `git push --force` lên nhánh chung.** Nó xóa commit của người khác khỏi nhánh. Trên nhánh riêng của bạn thì dùng `--force-with-lease`, nó dừng lại nếu có ai vừa đẩy lên.

```video
{
  "title": "Từ gà tới pro Git và Github trong 20 phút - Tự học Git siêu tốc",
  "source": "Phạm Huy Hoàng",
  "youtubeId": "1JuYQgpbrW0",
  "searchQuery": "Phạm Huy Hoàng Từ gà tới pro Git và Github trong 20 phút - Tự học Git siêu tốc",
  "length": "17:40",
  "lang": "vi",
  "note": "Git và GitHub, từ lúc tạo kho tới lúc mở pull request."
}
```

## Kiểm tra hiểu bài

```quiz id="kiem-tra"
[
  {
    "id": "pipefail",
    "prompt": "Lệnh `python train.py | tee train.log` chạy trong một bước kiểm tra tự động. Huấn luyện chết giữa chừng, bước này vẫn xanh. Vì sao?",
    "options": [
      { "text": "`tee` xóa mất lời báo lỗi nên không ai thấy", "explanation": "`tee` chỉ chép lại, không xóa gì. Lời báo lỗi thậm chí không đi qua nó nếu thiếu `2>&1`." },
      { "text": "Python luôn trả mã thoát 0 dù chương trình gặp lỗi", "explanation": "Chương trình chết vì lỗi thì Python trả mã khác 0." },
      { "text": "Mã thoát của cả dây chuyền là của lệnh cuối, và `tee` thì chạy tốt", "explanation": "Đúng. Thêm `set -o pipefail` thì một mắt xích hỏng là cả dây báo hỏng.", "correct": true },
      { "text": "Máy kiểm tra chỉ nhìn chữ trong nhật ký, không nhìn mã thoát", "explanation": "Ngược lại, nó chỉ nhìn mã thoát." }
    ]
  },
  {
    "id": "mat-commit",
    "prompt": "Bạn lỡ `git reset --hard HEAD~3`, ba commit của ngày hôm nay biến mất khỏi `git log`. Làm gì đầu tiên?",
    "options": [
      { "text": "Gõ `git reflog`, tìm mã commit cuối rồi quay về đó", "explanation": "Đúng. Commit vẫn nằm trong kho, chỉ là không còn nhánh nào trỏ tới.", "correct": true },
      { "text": "Viết lại từ trí nhớ, vì `--hard` đã xóa hẳn các commit khỏi máy", "explanation": "`--hard` xóa phần *chưa commit*. Những gì đã commit thì còn." },
      { "text": "Chạy `git pull` để lấy lại từ GitHub", "explanation": "Chỉ có ích nếu bạn đã push, mà đề bài không nói vậy." },
      { "text": "Chạy `git revert` ba lần để đảo ngược lệnh reset", "explanation": "`revert` đảo ngược một commit, không đảo ngược được lệnh `reset`." }
    ]
  },
  {
    "id": "chua-xung-dot",
    "prompt": "Hai nhánh gộp vào nhau không có xung đột nào. Kết luận nào đúng?",
    "options": [
      { "text": "Chương trình chắc chắn chạy đúng, vì git đã kiểm tra hai bên", "explanation": "Git chỉ so từng dòng chữ, không chạy và không hiểu code." },
      { "text": "Hai người đã sửa những file hoàn toàn khác nhau", "explanation": "Có thể cùng một file, miễn là khác chỗ." },
      { "text": "Một bên không có thay đổi nào so với bản chung", "explanation": "Đó chỉ là một trong nhiều khả năng." },
      { "text": "Không có chỗ nào bị sửa hai kiểu, nhưng vẫn phải chạy lại test", "explanation": "Đúng. Đổi tên hàm ở một bên và gọi tên cũ ở bên kia là ví dụ kinh điển.", "correct": true }
    ]
  },
  {
    "id": "may-xa",
    "prompt": "Bạn SSH vào máy chủ, chạy `python train.py`, rồi gập laptop. Sáng ra chương trình đã chết từ đêm. Cách nào chắc ăn nhất cho lần sau?",
    "options": [
      { "text": "Thêm `sudo` phía trước để chương trình có quyền cao hơn", "explanation": "Quyền cao hơn không giúp nó sống sót khi cuộc gọi bị cắt." },
      { "text": "Mở `tmux` trên máy chủ rồi chạy trong đó, kèm lưu checkpoint đều đặn", "explanation": "Đúng. `tmux` sống trên máy chủ, còn checkpoint lo cho trường hợp chính máy chủ tắt.", "correct": true },
      { "text": "Đổi sang mạng dây cho kết nối ổn định", "explanation": "Bớt được vài lần rớt mạng, nhưng gập máy là vẫn đứt." },
      { "text": "Tăng số lần thử lại của SSH ở laptop", "explanation": "Nối lại được thì chương trình cũ cũng đã bị dừng rồi." }
    ]
  }
]
```

### Bài tập

Viết hàm `di_lai(bat_dau, lenh)`: từ thư mục `bat_dau` (đường dẫn tuyệt đối), thực hiện lần lượt các lệnh `cd` rồi trả về thư mục cuối cùng. Phải hiểu `..`, `.`, đường dẫn nhiều khúc như `a/b/../c`, và đường dẫn tuyệt đối. Đứng ở gốc `/` mà lùi thì vẫn ở `/`.

````solution title="Lời giải"
Giữ đường đi dưới dạng danh sách tên phòng. Gặp tên thì thêm vào cuối, gặp `..` thì bỏ phần tử cuối.

```python title="Đi lại bằng một danh sách"
def di_lai(bat_dau: str, lenh: list[str]) -> str:
    duong = [p for p in bat_dau.split("/") if p]
    for dich in lenh:
        if dich.startswith("/"):  # đường tuyệt đối: đi lại từ cổng
            duong = []
        for khuc in dich.split("/"):
            if khuc == "..":
                duong = duong[:-1]  # danh sách rỗng thì vẫn rỗng
            elif khuc not in ("", "."):
                duong.append(khuc)
    return "/" + "/".join(duong)


print(di_lai("/home/an", ["du-an", "../anh/./cho", ".."]))
print(di_lai("/home/an", ["../../..", "etc"]))
print(di_lai("/home/an", ["/var//log/", "nginx"]))
```

```output
/home/an/anh
/etc
/var/log/nginx
```

Đây là bài toán ngăn xếp: chỉ thêm và bớt ở một đầu. Bài tập [Dấu ngoặc có khớp không?](/practice/ngoac-hop-le) dùng lại đúng ý này, còn bài [cấu trúc dữ liệu](/lesson/cau-truc-du-lieu) sẽ đẩy nó đi xa hơn.
````

Luyện thêm có chấm tự động: [Gộp ba bản](/practice/gop-ba-ban), [Tổ tiên chung của hai commit](/practice/to-tien-chung) và [Đếm lỗi trong nhật ký](/practice/dem-loi-nhat-ky). Tiếp theo là kỹ năng quyết định bạn mất mười phút hay mất cả đêm: [gỡ lỗi và kiểm thử](/lesson/go-loi-va-kiem-thu).
