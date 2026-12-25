## Từ danh sách việc tới chương trình biết quyết định

Tới giờ, code của bạn chạy thẳng một mạch từ trên xuống. Cuộc sống thì không thẳng: *nếu* trời mưa thì đi xe buýt, *nếu không* thì đi xe máy. *Lặp lại* việc khuấy *cho tới khi* nước sôi.

Chỉ cần thêm hai khả năng, **rẽ nhánh** và **lặp lại**, là đủ để viết mọi chương trình trên đời. Không phóng đại đâu, đó là một định lý. Kể cả vòng huấn luyện của mô hình ngôn ngữ lớn cũng chỉ là một vòng lặp, và cuối bài này bạn sẽ tự viết một vòng huấn luyện thu nhỏ.

```video
{
  "title": "Lập trình Python - 14. Câu lệnh rẻ nhánh if else trong Lập trình Python",
  "source": "TITV",
  "youtubeId": "D3S6uIUKB_w",
  "searchQuery": "TITV Lập trình Python - 14. Câu lệnh rẻ nhánh if else trong Lập trình Python",
  "length": "16:32",
  "lang": "vi",
  "note": "Câu lệnh if, else bằng tiếng Việt, gõ từng dòng cho bạn làm theo."
}
```

## Hỏi đúng hay sai

Muốn rẽ nhánh thì trước hết phải biết hỏi. Câu hỏi trong Python trả lời bằng `True` (đúng) hoặc `False` (sai):

```python title="So sánh"
tuoi = 17
print(tuoi >= 18)        # lớn hơn hoặc bằng
print(tuoi == 17)        # bằng nhau: hai dấu =
print(tuoi != 20)        # khác nhau
print(10 <= tuoi <= 20)  # nằm trong khoảng
```

```output
False
True
True
True
```

Nối nhiều câu hỏi bằng ba từ `and` (cả hai đều đúng), `or` (ít nhất một cái đúng), `not` (đảo ngược):

```python title="Nối điều kiện"
tuoi, co_bang_lai = 20, False

print(tuoi >= 18 and co_bang_lai)
print(tuoi >= 18 or co_bang_lai)
print(not co_bang_lai)
```

```output
False
True
True
```

## if, elif, else

```python title="Xếp loại điểm"
diem = 7.4

if diem >= 8:
    print("Giỏi")
elif diem >= 6.5:
    print("Khá")
elif diem >= 5:
    print("Trung bình")
else:
    print("Chưa đạt")
print("Xong")
```

```output
Khá
Xong
```

Python hỏi từ trên xuống và **dừng ở câu đúng đầu tiên**. Điểm 7,4 không đạt câu đầu, đạt câu thứ hai, in "Khá" rồi bỏ qua phần còn lại. `elif` là viết tắt của "else if", có bao nhiêu cái cũng được. `else` hứng mọi trường hợp còn lại.

Hai điểm về hình thức mà bạn bắt buộc phải theo:

- Cuối dòng `if`, `elif`, `else` có dấu hai chấm.
- Những dòng thuộc về nhánh phải **thụt vào 4 dấu cách**. Python dùng khoảng thụt để biết đâu là bên trong, đâu là bên ngoài. Dòng `print("Xong")` không thụt nên luôn chạy.

Thử đổi thứ tự hai câu hỏi đầu, để `diem >= 6.5` lên trước, rồi cho `diem = 9`. Kết quả là "Khá", vì câu đó đúng trước. **Điều kiện hẹp phải đứng trước điều kiện rộng.**

Khi chỉ cần chọn một trong hai giá trị, Python cho viết gọn trên một dòng:

```python title="Chọn một trong hai"
tong = 80
phi_giao = 0 if tong >= 100 else 15    # nghìn đồng
print("Phí giao hàng:", phi_giao)
```

```output
Phí giao hàng: 15
```

Đọc y như câu nói: phí giao là 0 *nếu* tổng từ 100 nghìn trở lên, *nếu không thì* 15. Bạn sẽ gặp kiểu viết này rất nhiều khi đọc code của người khác.

## for: làm một việc với từng thứ

```python title="Lặp với for"
for mon in ["phở", "bún chả", "cơm tấm"]:
    print("Đã gọi món:", mon)
print("Hết danh sách")
```

```output
Đã gọi món: phở
Đã gọi món: bún chả
Đã gọi món: cơm tấm
Hết danh sách
```

Đọc là: "với mỗi `mon` trong danh sách này, làm những việc thụt bên dưới". Vòng thứ nhất `mon` là phở, vòng thứ hai là bún chả, cứ thế tới hết.

Muốn lặp theo số đếm thì dùng `range`. Lưu ý nó **bắt đầu từ 0 và dừng trước số cuối**:

```python title="range đếm thế nào?"
print(list(range(5)))          # 5 số, từ 0 tới 4
print(list(range(1, 6)))       # từ 1 tới 5
print(list(range(0, 20, 5)))   # bước nhảy 5
print(list(range(5, 0, -1)))   # đếm ngược
```

```output
[0, 1, 2, 3, 4]
[1, 2, 3, 4, 5]
[0, 5, 10, 15]
[5, 4, 3, 2, 1]
```

Vì sao không lấy số cuối? Vì như vậy `range(n)` có đúng `n` phần tử, và đoạn 0 tới 5 nối tiếp đoạn 5 tới 10 mà không trùng nhau. Ban đầu hơi khó chịu, một tuần là quen.

### Mẫu dùng nhiều nhất: gom dần

Tính tổng từ 1 tới 100, bạn làm giống như bấm máy tính: bắt đầu từ 0, cộng thêm từng số.

```python title="Cộng dồn"
tong = 0                      # chuẩn bị chỗ chứa
for so in range(1, 101):
    tong = tong + so          # mỗi vòng cộng thêm một số
print(tong)                   # ngoài vòng lặp: chỉ in một lần
```

```output
5050
```

Mẫu ba bước này xuất hiện khắp nơi: **chuẩn bị chỗ chứa, đi qua từng phần tử và cập nhật, dùng kết quả**. Đổi một chút là ra đếm, tìm lớn nhất, tính trung bình:

```python title="Đếm và tìm lớn nhất"
nhiet_do = [31, 35, 29, 38, 33]

so_ngay_nong = 0
cao_nhat = nhiet_do[0]        # tạm coi ngày đầu là cao nhất
for t in nhiet_do:
    if t >= 33:
        so_ngay_nong += 1
    if t > cao_nhat:
        cao_nhat = t
print(so_ngay_nong, "ngày nóng, cao nhất", cao_nhat, "độ")
```

```output
3 ngày nóng, cao nhất 38 độ
```

### Khi không hiểu vòng lặp đang làm gì

Vẽ bảng và chạy bằng tay, mỗi vòng một dòng:

| Vòng | `t` | `so_ngay_nong` | `cao_nhat` |
|---|---|---|---|
| trước khi lặp | | 0 | 31 |
| 1 | 31 | 0 | 31 |
| 2 | 35 | 1 | 35 |
| 3 | 29 | 1 | 35 |
| 4 | 38 | 2 | 38 |
| 5 | 33 | 3 | 38 |

Lười vẽ thì chèn `print` vào trong vòng lặp cho nó tự kể. Người đi làm mười năm vẫn dùng cách này.

## while: lặp cho tới khi

Dùng `for` khi biết trước số lần. Dùng `while` khi chỉ biết **điều kiện dừng**. Gửi tiết kiệm 100 triệu, lãi 6% một năm, bao lâu thì thành 200 triệu?

```python title="Bao lâu thì tiền gấp đôi?"
tien = 100
nam = 0
while tien < 200:             # còn chưa đủ thì làm tiếp
    tien = tien * 1.06
    nam += 1
print(f"Sau {nam} năm có {tien:.1f} triệu")
```

```output
Sau 12 năm có 201.2 triệu
```

Vòng `while` có một cái bẫy: nếu điều kiện không bao giờ sai thì nó chạy mãi. Quên dòng `tien = tien * 1.06` là dính ngay. Trong khóa học, code chạy quá lâu sẽ có nút **Dừng**. Trong terminal thì bấm `Ctrl + C`.

Hai lệnh giúp điều khiển vòng lặp:

- `break`: thoát khỏi vòng lặp ngay.
- `continue`: bỏ phần còn lại của vòng này, sang vòng kế.

```python title="break và continue"
don_hang = [120, 0, 85, -1, 300]   # -1 nghĩa là hết dữ liệu
tong = 0
for tien in don_hang:
    if tien == -1:
        break                      # gặp dấu hiệu kết thúc thì thôi
    if tien == 0:
        continue                   # đơn 0 đồng thì bỏ qua
    tong += tien
print("Doanh thu:", tong)
```

```output
Doanh thu: 205
```

```video
{
  "title": "Lập trình Python - 21. Vòng lặp while trong lặp trình Python",
  "source": "TITV",
  "youtubeId": "jGIkirt7JmE",
  "searchQuery": "TITV Lập trình Python - 21. Vòng lặp while trong lặp trình Python",
  "length": "17:47",
  "lang": "vi",
  "note": "Vòng lặp while, giải thích chậm kèm ví dụ."
}
```

## Vòng lặp trong vòng lặp

Muốn đi qua một bảng có hàng và cột, đặt một vòng lặp trong vòng lặp khác. Vòng ngoài đi từng hàng, với mỗi hàng thì vòng trong đi hết các cột:

```python title="Bảng cửu chương thu nhỏ"
for hang in range(1, 5):
    dong = ""
    for cot in range(1, 5):
        dong += f"{hang * cot:4}"
    print(dong)
```

```output
   1   2   3   4
   2   4   6   8
   3   6   9  12
   4   8  12  16
```

Vòng ngoài chạy 4 lần, mỗi lần vòng trong chạy 4 lần, vậy dòng bên trong chạy 16 lần. Bảng 1000 × 1000 là một triệu lần. Khi code chạy chậm, chỗ đáng nghi đầu tiên là các vòng lặp lồng nhau.

## Trò chơi đoán số

Gom `while`, `if` và `input` lại là đủ làm một trò chơi. Máy giấu một số từ 1 tới 100, bạn đoán, máy chỉ nói cao hơn hay thấp hơn. Khung dưới điền sẵn ba lần đoán là 50, 75 và 62. Bấm **Sửa** rồi thay dãy số trong ô nhập bằng nước đoán của bạn, mỗi dòng một số.

```python stdin="50|75|62" title="Máy giấu một số, bạn đoán"
so_bi_mat = 62
so_lan = 0
while True:                        # lặp mãi, chỉ thoát nhờ break
    doan = int(input("Bạn đoán số mấy? "))
    so_lan += 1
    if doan == so_bi_mat:
        print(f"Đúng rồi, sau {so_lan} lần")
        break
    if doan < so_bi_mat:
        print("Thấp quá")
    else:
        print("Cao quá")
```

```output
Bạn đoán số mấy? 50
Thấp quá
Bạn đoán số mấy? 75
Cao quá
Bạn đoán số mấy? 62
Đúng rồi, sau 3 lần
```

Bạn có để ý mình thường đoán số ở giữa khoảng còn lại không? Mỗi lần đoán như thế loại được một nửa số khả năng, nên với 100 số thì nhiều nhất 7 lần là trúng. Cách làm này có tên hẳn hoi, là **tìm kiếm nhị phân**, và bài [tư duy thuật toán](/lesson/tu-duy-thuat-toan) sẽ cho thấy vì sao nó quan trọng tới mức nhà tuyển dụng nào cũng hỏi.

## Vòng huấn luyện đầu tiên của bạn

Bài đầu tiên có ví dụ đoán giá thuê nhà bằng công thức `w * diện tích + 2`. Lúc đó bạn thử tay từng giá trị `w`. Giờ bạn đã đủ đồ nghề để máy tự làm: thử nhích `w` lên một chút, đỡ sai hơn thì giữ, tệ hơn thì quay lại và đổi hướng.

```python title="Máy tự tìm w"
dien_tich = [30, 45, 60, 75, 90]
gia_that = [6.0, 8.1, 9.8, 12.4, 13.7]


def do_sai(w):
    """Lệch trung bình (triệu đồng) khi dùng công thức w * x + 2."""
    tong = 0
    for x, y in zip(dien_tich, gia_that):
        tong += abs(w * x + 2 - y)
    return tong / len(dien_tich)


w = 0.0
buoc = 0.05
so_vong = 0
while abs(buoc) > 0.0001:
    if do_sai(w + buoc) < do_sai(w):
        w += buoc              # đỡ sai hơn: đi tiếp hướng này
    else:
        buoc = -buoc / 2       # tệ hơn: quay lại, bước ngắn hơn
    so_vong += 1
print(f"Sau {so_vong} vòng: w = {w:.4f}, lệch {do_sai(w):.3f} triệu")
```

```output
Sau 16 vòng: w = 0.1320, lệch 0.200 triệu
```

Đoạn này dùng `def` để gói phần đo độ sai lại thành một **hàm**, chuyện đó để [bài về hàm](/lesson/python-ham-file-va-class) nói kỹ. `zip` đi song song hai danh sách, mỗi vòng lấy ra một cặp.

Hãy nhìn khung sườn: *bắt đầu từ một giá trị bất kỳ, đo độ sai, chỉnh, lặp lại tới khi hết cải thiện*. Mô hình hàng tỉ tham số cũng huấn luyện theo đúng khung sườn này. Khác ở chỗ người ta không thử mò để biết nên chỉnh theo hướng nào, mà dùng đạo hàm để tính thẳng ra hướng đó.

## Những lỗi ai cũng từng mắc

1. **Lệch một đơn vị.** Muốn đi từ 1 tới 10 mà viết `range(1, 10)` thì thiếu số 10. Kiểm tra bằng cách thử với số nhỏ như 3.
2. **Đặt lại chỗ chứa bên trong vòng lặp.** Viết `tong = 0` ở trong `for` thì mỗi vòng lại về 0, cuối cùng chỉ còn phần tử cuối.
3. **Dùng `=` thay cho `==`** trong câu `if`. Python báo `SyntaxError`, may là nó bắt được.
4. **Thụt sai một dòng.** `print` nằm trong vòng lặp thì in 100 lần, nằm ngoài thì in 1 lần. Cả hai đều chạy được, nên Python không báo gì.
5. **Viết `if x == 1 or 2`.** Python hiểu là `(x == 1) or 2`, và `2` luôn được coi là đúng, nên nhánh này luôn chạy. Phải viết `x == 1 or x == 2`, gọn hơn thì `x in (1, 2)`.

```python title="Lỗi số 5, nhìn tận mắt"
x = 7
if x == 1 or 2:
    print("Dòng này vẫn chạy dù x là 7")
if x in (1, 2):
    print("Dòng này thì không")
```

```output
Dòng này vẫn chạy dù x là 7
```

## Xem thêm bằng video

```video
{
  "title": "Python Tutorial for Beginners 7: Loops and Iterations - For/While Loops",
  "source": "Corey Schafer",
  "youtubeId": "6iF8Xb7Z3wQ",
  "searchQuery": "Corey Schafer Python Tutorial for Beginners 7: Loops and Iterations - For/While Loops",
  "length": "10:14",
  "lang": "en",
  "note": "Vòng lặp for và while trong 10 phút, nói rõ break và continue."
}
```

## Kiểm tra hiểu bài

```quiz id="python-dieu-kien"
[
  {
    "id": "thu-tu-elif",
    "prompt": "`diem = 9`. Đoạn code hỏi `if diem >= 5` in \"Đạt\", rồi `elif diem >= 8` in \"Giỏi\". In ra gì?",
    "options": [
      { "text": "Giỏi", "explanation": "Python không tìm câu khớp nhất, nó dừng ở câu đúng đầu tiên." },
      { "text": "Đạt", "explanation": "Đúng. Điểm 9 đã thỏa câu đầu nên câu elif không được xét. Phải đặt điều kiện hẹp lên trước.", "correct": true },
      { "text": "Đạt rồi Giỏi", "explanation": "Chỉ có một nhánh trong chuỗi if, elif, else được chạy." },
      { "text": "Không in gì", "explanation": "Câu điều kiện đầu tiên đúng nên chắc chắn có in." }
    ]
  },
  {
    "id": "so-vong",
    "prompt": "`for i in range(2, 10, 3)` chạy bao nhiêu vòng?",
    "options": [
      { "text": "8", "explanation": "Đó là số vòng khi bước nhảy là 1." },
      { "text": "2", "explanation": "Bạn bỏ sót một giá trị. Hãy viết ra: 2, 5, rồi gì nữa?" },
      { "text": "3", "explanation": "Đúng. Các giá trị là 2, 5, 8. Số kế tiếp là 11, vượt quá 10 nên dừng.", "correct": true },
      { "text": "4", "explanation": "Số 11 không nhỏ hơn 10 nên không được tính." }
    ]
  },
  {
    "id": "khoi-tao",
    "prompt": "Bạn tính tổng danh sách bằng vòng lặp nhưng kết quả luôn bằng phần tử cuối cùng. Nguyên nhân dễ gặp nhất?",
    "options": [
      { "text": "Danh sách chỉ có một phần tử", "explanation": "Có thể, nhưng khi đó kết quả vẫn đúng." },
      { "text": "Quên dấu hai chấm ở cuối dòng for", "explanation": "Thiếu dấu hai chấm thì chương trình không chạy." },
      { "text": "Dòng tong = 0 nằm bên trong vòng lặp", "explanation": "Đúng. Mỗi vòng tổng bị đưa về 0 rồi mới cộng, nên chỉ còn lại phần tử cuối.", "correct": true },
      { "text": "Dùng range sai nên bỏ sót phần tử đầu", "explanation": "range sai thường làm thiếu hoặc thừa phần tử, không cho đúng phần tử cuối." }
    ]
  },
  {
    "id": "while-vo-han",
    "prompt": "Vòng `while n > 0:` chạy mãi không dừng. Bạn kiểm tra gì trước tiên?",
    "options": [
      { "text": "Trong thân vòng lặp có dòng nào làm n giảm xuống không", "explanation": "Đúng. Nếu không có gì thay đổi n thì điều kiện mãi đúng.", "correct": true },
      { "text": "n có phải số thực không, vì số thực không bao giờ bằng 0", "explanation": "Số thực vẫn dừng được, miễn là nó giảm tới 0 hoặc thấp hơn." },
      { "text": "Máy có đủ RAM không, vì thiếu RAM thì Python lặp lại", "explanation": "Thiếu RAM gây lỗi khác, không làm vòng lặp chạy mãi." },
      { "text": "Có quên dấu ngoặc quanh điều kiện không", "explanation": "Python không cần ngoặc quanh điều kiện của while." }
    ]
  }
]
```

**Bài tập nhỏ.** In tam giác sao có `n` hàng. Với `n = 4`:

```text
*
**
***
****
```

Làm xong thì thử bản khó hơn: canh giữa để thành hình cây thông.

````solution
```python title="Tam giác và cây thông"
n = 4
for hang in range(1, n + 1):
    print("*" * hang)

print()
for hang in range(1, n + 1):
    dau_cach = " " * (n - hang)        # càng xuống dưới càng ít
    sao = "*" * (2 * hang - 1)         # 1, 3, 5, 7
    print(dau_cach + sao)
```

```output
*
**
***
****

   *
  ***
 *****
*******
```

Mẹo khi kẹt: viết bảng "hàng thứ mấy, mấy dấu cách, mấy ngôi sao" ra giấy rồi tìm công thức cho từng cột. Đó là cách nghĩ dùng được cho mọi bài vẽ hình.
````

Bài tập code nào ở dưới cũng yêu cầu viết một hàm. Chưa quen khung `def` và `return` thì xem lại [cách đọc đề bài tập code](/lesson/python-bien-va-kieu-du-lieu?muc=doc-de-bai-tap-code) ở bài trước.

Bài sau: cất [nhiều dữ liệu cùng lúc](/lesson/python-list-dict-chuoi) bằng danh sách và từ điển.
