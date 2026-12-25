## Bạn đã dùng ML bao nhiêu lần hôm nay?

Sáng ngủ dậy, điện thoại nhận ra mặt bạn và mở khóa. Bạn lướt TikTok, video nào hiện tiếp theo là do máy chọn. Mở bản đồ, nó báo đi làm mất 27 phút. Gmail lặng lẽ đẩy ba thư quảng cáo vào mục Spam. Bạn chụp tấm menu tiếng Nhật và chữ tiếng Việt hiện đè lên. Tối về, bạn nhờ ChatGPT viết giúp cái email.

Sáu việc đó trông chẳng liên quan gì nhau, nhưng bên dưới dùng chung một ý tưởng: **machine learning** (viết tắt ML, tiếng Việt là **học máy**). Bài này trả lời ba câu hỏi: ý tưởng đó là gì, bên trong một cái máy "biết học" có gì, và khi nào nên dùng, khi nào không. Bạn chưa cần biết lập trình hay toán.

```video
{
  "title": "Tổng quan về AI, Machine Learning, Deep Learning và Data Science",
  "source": "Việt Nguyễn AI",
  "youtubeId": "LScZ2o1Sclg",
  "searchQuery": "Việt Nguyễn AI Tổng quan về AI, Machine Learning, Deep Learning và Data Science",
  "length": "4:48",
  "lang": "vi",
  "note": "Bắt đầu bằng video này nếu bạn muốn nghe tổng quan bằng tiếng Việt trong 5 phút."
}
```

## Hai cách bắt máy tính làm một việc

### Cách 1: người viết ra quy tắc

Lập trình kiểu truyền thống là bạn nghĩ ra quy tắc rồi viết lại cho máy làm theo. Ví dụ tính tiền taxi:

- 2 km đầu giá 12.000 đồng,
- mỗi km sau giá 15.000 đồng.

Quy tắc rõ ràng, viết vài dòng code là xong, và máy luôn tính đúng. Phần lớn phần mềm trên đời chạy theo cách này.

Bây giờ thử việc khác: viết quy tắc để nhận ra **tin nhắn rác**. Bạn nghĩ ngay: có chữ "trúng thưởng" thì là rác. Nhưng bạn thân nhắn "ê tao vừa trúng thưởng ở công ty" thì sao? Thêm quy tắc: có chữ "trúng thưởng" *và* có link. Kẻ gửi rác đổi thành "tr.ú.n.g th.ư.ở.n.g". Bạn lại thêm quy tắc. Sau một tháng bạn có 200 quy tắc chồng chéo, và thư rác vẫn lọt.

Với việc nhận ra con mèo trong ảnh thì còn tệ hơn. Bạn nhìn là biết ngay, nhưng thử mô tả bằng quy tắc xem: có tai nhọn? Con chó cũng có. Có ria? Ảnh chụp từ sau lưng thì không thấy ria.

### Cách 2: đưa ví dụ, để máy tự tìm quy tắc

Machine learning lật ngược bài toán. Bạn không viết quy tắc nữa. Bạn gom 10.000 tin nhắn, mỗi tin đánh dấu "rác" hay "thường", rồi để một thuật toán tự tìm ra điểm nào phân biệt hai loại.

| | Lập trình truyền thống | Machine learning |
|---|---|---|
| Bạn đưa vào | quy tắc và dữ liệu | dữ liệu và đáp án |
| Máy trả ra | đáp án | quy tắc (gọi là **mô hình**) |
| Hợp với | việc có quy tắc rõ ràng: tính lương, chuyển khoản | việc người làm được nhưng khó nói thành quy tắc: nhìn ảnh, hiểu câu chữ, đoán sở thích |
| Khi thế giới thay đổi | người sửa lại quy tắc | thêm ví dụ mới rồi cho học lại |

Gói lại thành một câu: **machine learning là cách làm ra chương trình mà quy tắc bên trong được rút ra từ dữ liệu, thay vì do người viết từng dòng.**

### Thử ngay một bộ lọc tin rác

Dưới đây là một mô hình thật, học từ đúng 8 tin nhắn. Bấm **Chạy**. Chưa cần hiểu từng dòng, chỉ cần để ý: không có dòng nào nói "trúng thưởng nghĩa là rác". Máy tự suy ra điều đó.

Trên trang web này, lần chạy đầu tiên phải tải Python về trình duyệt, khoảng 6 MB. Mạng nhanh thì mất vài giây, mạng chậm có thể hơn một phút, và trang luôn hiện đã tải tới đâu. Các lần sau thì có sẵn rồi, bấm là chạy.

```python title="Bộ lọc tin rác học từ 8 ví dụ"
from collections import Counter

tin_rac = [
    "chúc mừng bạn trúng thưởng xe máy nhấn link nhận ngay",
    "vay tiền nhanh không cần thế chấp giải ngân trong ngày",
    "khuyến mãi sốc nhấn link nhận thưởng hôm nay",
    "trúng thưởng điện thoại nạp thẻ để nhận quà",
]
tin_thuong = [
    "tối nay ăn cơm nhà không con",
    "mai họp nhóm lúc 9 giờ nhé",
    "con nhớ mang áo mưa chiều nay mưa to",
    "gửi mình bài tập toán hôm qua với",
]

# Máy học: đếm xem mỗi từ xuất hiện bao nhiêu lần trong từng loại tin
lan_rac = Counter(" ".join(tin_rac).split())
lan_thuong = Counter(" ".join(tin_thuong).split())

# Dùng: từ nào hay nằm trong tin rác thì cộng điểm, ngược lại thì trừ
tin_moi = ["nhấn link nhận quà", "tối nay họp nhóm không"]
for tin in tin_moi:
    diem = sum(lan_rac[tu] - lan_thuong[tu] for tu in tin.split())
    ket_qua = "rác" if diem > 0 else "thường"
    print(f"{tin}  ->  {ket_qua} ({diem:+d} điểm)")
```

```output
nhấn link nhận quà  ->  rác (+8 điểm)
tối nay họp nhóm không  ->  thường (-4 điểm)
```

Hai tin mới không có trong 8 ví dụ, vậy mà máy vẫn trả lời được. Nó làm được nhờ hai bảng đếm rút ra từ ví dụ: chữ "nhận" gặp ba lần trong tin rác và không lần nào trong tin thường, nên được cộng 3 điểm. Đổi 8 ví dụ thì bảng đếm đổi theo, câu trả lời cũng đổi, dù bạn không sửa quy tắc nào.

Giờ bấm **Sửa**, thay hai câu trong `tin_moi` bằng câu của bạn rồi chạy lại. Bạn sẽ sớm tìm ra câu làm nó đoán sai. Điều đó bình thường: 8 ví dụ thì học được bao nhiêu.

## Bên trong chữ "học" có gì?

Chữ "học" nghe bí ẩn, nhưng cơ chế rất cụ thể. Lấy ví dụ đoán giá thuê nhà. Bạn hỏi được 5 căn:

| Diện tích (m²) | 30 | 45 | 60 | 75 | 90 |
|---|---|---|---|---|---|
| Giá thuê (triệu đồng/tháng) | 6,0 | 8,1 | 9,8 | 12,4 | 13,7 |

Có một căn 70 m², giá bao nhiêu là hợp lý? Máy sẽ làm bốn bước.

**Bước 1. Chọn dạng công thức, chừa chỗ trống.** Ta đoán rằng giá tăng đều theo diện tích:

$$
\hat{y} = w \times x + b
$$

Ở đây $x$ là diện tích, $\hat{y}$ (đọc là "y mũ") là giá mà máy đoán. Hai chữ $w$ và $b$ là hai chỗ trống chưa biết. $w$ là số tiền phải trả thêm cho mỗi mét vuông, $b$ là phần tiền cố định dù nhà nhỏ tới đâu. Người ta gọi chúng là **tham số** (parameter). Cả công thức gọi là **mô hình** (model).

Bạn cứ hình dung mô hình là một cái máy có vài núm vặn. Vặn khác đi thì máy trả lời khác đi. Mô hình ở đây có 2 núm. Mô hình đằng sau ChatGPT có hàng trăm tỉ núm, nhưng nguyên tắc vẫn vậy.

**Bước 2. Đo xem đang sai bao nhiêu.** Đặt đại $w = 0{,}1$ và $b = 2$. Căn 60 m² sẽ được đoán là $0{,}1 \times 60 + 2 = 8$ triệu, trong khi giá thật là 9,8 triệu, vậy lệch 1,8 triệu. Làm thế với cả 5 căn rồi lấy trung bình, ta được một con số nói rằng mô hình đang sai cỡ nào. Con số này gọi là **loss** (độ mất mát, tức độ sai).

**Bước 3. Vặn núm để sai ít đi.** Tăng $w$ lên một chút, đo lại loss. Giảm thì đi tiếp, tăng thì quay lại. Lặp đi lặp lại tới khi không giảm được nữa. Quá trình này gọi là **huấn luyện** (training), và đó chính xác là toàn bộ ý nghĩa của chữ "học" trong machine learning.

**Bước 4. Đem ra dùng.** Núm đã vặn xong thì giữ nguyên. Ai hỏi căn 70 m² thì thay số vào công thức. Bước này gọi là **dự đoán** (inference hoặc prediction).

### Tự tay vặn núm

Đoạn code này cố định $b = 2$ rồi thử vài giá trị $w$. Hãy sửa danh sách số trong ngoặc vuông để tìm ra $w$ tốt hơn.

```python title="Vặn một núm và xem độ sai thay đổi"
dien_tich = [30, 45, 60, 75, 90]
gia_that = [6.0, 8.1, 9.8, 12.4, 13.7]
b = 2

for w in [0.05, 0.10, 0.13, 0.20]:        # sửa các số này rồi chạy lại
    tong_do_lech = 0
    for x, y in zip(dien_tich, gia_that):
        doan = w * x + b
        tong_do_lech = tong_do_lech + abs(doan - y)
    print(f"w = {w:.2f}  lệch trung bình {tong_do_lech / 5:.2f} triệu")

print("Căn 70 m2 với w = 0.13:", round(0.13 * 70 + b, 1), "triệu")
```

```output
w = 0.05  lệch trung bình 5.00 triệu
w = 0.10  lệch trung bình 2.00 triệu
w = 0.13  lệch trung bình 0.20 triệu
w = 0.20  lệch trung bình 4.00 triệu
Căn 70 m2 với w = 0.13: 11.1 triệu
```

![Trái: năm căn nhà là năm chấm trắng, ba đường thẳng ứng với w bằng 0,05, 0,10 và 0,13; đường 0,13 đi sát các chấm nhất. Phải: độ sai trung bình theo w có hình chữ V, thấp nhất ở khoảng 0,13.](/images/van-num-w.svg)

$w = 0{,}13$ lệch trung bình chỉ khoảng 0,2 triệu, tốt nhất trong bốn số đã thử. Bạn vừa huấn luyện mô hình bằng tay. Các bài sau sẽ dạy cách để máy tự biết nên vặn theo hướng nào, thay vì thử mò. Cách đó tên là **gradient descent**, và nó nằm sau gần như mọi thứ trong khóa học này.

### Học thuộc lòng không phải là học

Giả sử có một "mô hình" chỉ làm đúng một việc: ghi nhớ bảng 5 căn nhà ở trên. Hỏi căn 60 m², nó trả lời 9,8 triệu, đúng tuyệt đối. Hỏi căn 70 m², nó im lặng.

Học sinh thuộc hết đáp án đề cũ vẫn có thể trượt đề mới. Vì vậy người làm ML luôn cất riêng một phần dữ liệu, không cho mô hình nhìn thấy khi huấn luyện, để cuối cùng đem ra **kiểm tra**. Một mô hình chỉ đáng dùng nếu nó làm tốt trên dữ liệu **chưa từng thấy**. Khả năng đó gọi là **tổng quát hóa** (generalization). Còn việc học thuộc cả những thứ vụn vặt trong dữ liệu huấn luyện gọi là **overfitting**. Bạn sẽ gặp lại hai từ này rất nhiều.

## Ba kiểu học

Người ta chia ML thành ba nhóm, dựa vào việc bạn đưa cho máy cái gì.

**Học có giám sát** (supervised learning): mỗi ví dụ đi kèm đáp án. Tin nhắn kèm nhãn rác hay thường, căn nhà kèm giá thuê. Đây là kiểu dùng nhiều nhất trong thực tế. Bên trong nó lại có hai loại câu hỏi:

- *Hồi quy* (regression): đáp án là một con số. Giá nhà bao nhiêu? Đơn hàng giao mất mấy phút?
- *Phân loại* (classification): đáp án là một trong vài nhóm. Rác hay thường? Ảnh này là mèo, chó hay chim?

**Học không giám sát** (unsupervised learning): chỉ có dữ liệu, không có đáp án. Máy tự tìm cấu trúc bên trong. Ví dụ đưa lịch sử mua hàng của 50.000 khách rồi hỏi: có những nhóm khách nào? Máy có thể tách ra nhóm mua tã sữa đều đặn và nhóm chỉ mua khi giảm giá, dù chưa ai đặt tên cho hai nhóm đó.

**Học tăng cường** (reinforcement learning): không có đáp án sẵn, nhưng có thưởng và phạt. Máy thử một hành động, thấy kết quả, rồi điều chỉnh, giống bạn học đi xe đạp. Kiểu này dùng để dạy máy chơi cờ, điều khiển robot, và là một bước trong việc dạy ChatGPT trả lời cho hữu ích.

Các mô hình ngôn ngữ lớn còn dùng một mẹo hay: lấy câu chữ có sẵn trên mạng, che từ kế tiếp đi, và bắt máy đoán. Đáp án nằm sẵn trong câu nên không cần người đánh nhãn. Cách này gọi là **tự giám sát** (self-supervised learning).

## AI, ML, deep learning: từ nào nằm trong từ nào?

Báo chí dùng ba từ này lẫn lộn. Thật ra chúng lồng vào nhau như ba vòng tròn:

![Bốn khung lồng nhau. Ngoài cùng là AI, bên trong là machine learning, trong nữa là deep learning, và trong cùng là LLM.](/images/ai-ml-deep-learning.svg)

- **AI** (trí tuệ nhân tạo) là vòng ngoài cùng: mọi cách làm cho máy làm được việc cần tới trí khôn. Một chương trình chơi cờ caro viết hoàn toàn bằng quy tắc cũng là AI.
- **Machine learning** nằm trong AI: những cách làm mà quy tắc được học từ dữ liệu.
- **Deep learning** (học sâu) nằm trong ML: những mô hình gọi là **mạng nơ-ron**, gồm rất nhiều lớp phép tính xếp chồng lên nhau. Chúng mạnh nhất với ảnh, âm thanh và ngôn ngữ.
- **LLM** (mô hình ngôn ngữ lớn, như GPT, Claude, Gemini) nằm trong deep learning: mạng nơ-ron rất lớn chuyên đoán chữ tiếp theo.

Còn **khoa học dữ liệu** (data science) là một nghề nằm bắc ngang: lấy dữ liệu, phân tích, trả lời câu hỏi kinh doanh, có khi dùng ML, có khi chỉ cần một bảng tính.

Khóa học này đi từ ngoài vào trong: ML cổ điển ở module 2, deep learning ở module 3, Transformer và LLM ở module 4. Module 0 và 1 chuẩn bị lập trình và toán. Module 5 dạy cách đưa mô hình ra cho người dùng thật.

## Khi nào nên và không nên dùng ML

ML là một công cụ, và nhiều khi là công cụ sai. Hãy tự hỏi bốn câu trước khi bắt đầu.

1. **Có viết được quy tắc đơn giản không?** Nếu được thì viết quy tắc. Tính thuế, kiểm tra số điện thoại đủ 10 số, đuổi khách quá hạn: không cần ML.
2. **Có đủ dữ liệu, và dữ liệu có đáp án không?** Muốn đoán máy nào sắp hỏng mà cả nhà máy mới hỏng 3 lần thì chưa có gì để học.
3. **Sai thì có sao không?** Mô hình ML luôn có lúc sai. Gợi ý nhầm một bộ phim thì vô hại. Nhầm một chẩn đoán ung thư thì phải có bác sĩ kiểm tra lại.
4. **Thế giới có đứng yên không?** Mô hình đoán nhu cầu gọi xe học trước dịch sẽ sai bét khi dịch tới. Dùng ML nghĩa là chấp nhận chăm sóc nó lâu dài.

Còn một điểm yếu khó thấy hơn: **mô hình học cả định kiến trong dữ liệu.** Năm 2018, Reuters đưa tin Amazon đã bỏ một công cụ chấm hồ sơ xin việc, vì nó học từ hồ sơ của những người được nhận trước đó, đa số là nam, nên tự trừ điểm hồ sơ có chữ "women's". Máy không ác ý. Nó chỉ lặp lại quá khứ mà ta đưa cho nó.

## Xem thêm bằng video

```video
{
  "title": "Machine Learning Là Gì? Giải Thích Đơn Giản cho Beginner",
  "source": "Gà AI",
  "youtubeId": "T3Az85XpyUo",
  "searchQuery": "Gà AI Machine Learning Là Gì Giải Thích Đơn Giản cho Beginner",
  "length": "11:37",
  "lang": "vi",
  "note": "Giải thích lại ML là gì bằng ví dụ khác, hợp để xem lần hai sau khi đọc bài."
}
```

```video
{
  "title": "Tổng hợp 25 khái niệm AI & Machine Learning trong 10 phút",
  "source": "Việt Nguyễn AI",
  "youtubeId": "avgc1rigwec",
  "searchQuery": "Việt Nguyễn AI Tổng hợp 25 khái niệm AI & Machine Learning trong 10 phút",
  "length": "14:13",
  "lang": "vi",
  "note": "Điểm nhanh 25 từ hay gặp. Chưa cần nhớ hết, xem để quen tai."
}
```

```video
{
  "title": "Machine Learning Explained in 100 Seconds",
  "source": "Fireship",
  "youtubeId": "PeMlggyqz0Y",
  "searchQuery": "Fireship Machine Learning Explained in 100 Seconds",
  "length": "2:35",
  "lang": "en",
  "note": "Hai phút rưỡi, nhịp nhanh, tóm đúng các bước dữ liệu, mô hình, loss, dự đoán."
}
```

```video
{
  "title": "Large Language Models explained briefly",
  "source": "3Blue1Brown",
  "youtubeId": "LPZh9BOjkQs",
  "searchQuery": "3Blue1Brown Large Language Models explained briefly",
  "length": "7:58",
  "lang": "en",
  "note": "Nếu bạn tò mò ChatGPT hoạt động thế nào thì đây là lời giải thích ngắn hay nhất."
}
```

## Kiểm tra hiểu bài

```quiz id="nhap-mon-ml"
[
  {
    "id": "khac-lap-trinh",
    "prompt": "Điểm khác cốt lõi giữa machine learning và lập trình truyền thống là gì?",
    "options": [
      { "text": "ML chạy nhanh hơn chương trình viết tay thông thường", "explanation": "Không hẳn. Một công thức viết tay thường chạy nhanh hơn mô hình ML nhiều lần." },
      { "text": "Quy tắc được rút ra từ dữ liệu thay vì do người viết ra", "explanation": "Đúng. Người vẫn chọn dạng mô hình và chuẩn bị dữ liệu, nhưng các con số quyết định câu trả lời thì do máy tìm.", "correct": true },
      { "text": "ML không cần lập trình viên, máy tự lo hết từ đầu tới cuối", "explanation": "Vẫn cần người viết code để lấy dữ liệu, huấn luyện, kiểm tra và đưa mô hình vào sản phẩm." },
      { "text": "ML luôn cho kết quả chính xác hơn quy tắc do người viết", "explanation": "Với việc có quy tắc rõ ràng như tính tiền, chương trình thường đúng 100%, còn ML thì có thể sai." }
    ]
  },
  {
    "id": "kieu-hoc",
    "prompt": "Shop online có danh sách 20.000 khách kèm lịch sử mua hàng, và muốn biết khách tự nhiên chia thành những nhóm nào. Chưa ai đặt tên nhóm trước. Đây là kiểu học nào?",
    "options": [
      { "text": "Học có giám sát, bài toán phân loại", "explanation": "Phân loại cần đáp án sẵn: khách A thuộc nhóm nào. Ở đây chưa có nhóm nào cả." },
      { "text": "Học không giám sát", "explanation": "Đúng. Chỉ có dữ liệu, không có đáp án, máy tự tìm cấu trúc. Bài toán này gọi là phân cụm (clustering).", "correct": true },
      { "text": "Học tăng cường", "explanation": "Học tăng cường cần hành động rồi nhận thưởng phạt. Ở đây máy chỉ quan sát dữ liệu có sẵn." },
      { "text": "Học có giám sát, bài toán hồi quy", "explanation": "Hồi quy đoán một con số và cũng cần đáp án sẵn cho từng ví dụ." }
    ]
  },
  {
    "id": "hoc-thuoc",
    "prompt": "Mô hình đúng 100% trên dữ liệu huấn luyện nhưng chỉ đúng 60% trên dữ liệu mới. Chuyện gì đang xảy ra?",
    "options": [
      { "text": "Mô hình rất tốt, chỉ là dữ liệu mới bị lỗi hoặc quá khó", "explanation": "Có thể dữ liệu mới có vấn đề, nhưng khoảng cách lớn thế này trước hết là dấu hiệu của học thuộc." },
      { "text": "Mô hình chưa học đủ lâu, cứ cho học thêm là đúng hết", "explanation": "Đã đúng 100% trên dữ liệu huấn luyện thì học thêm cũng không còn gì để sửa." },
      { "text": "Mô hình đang học thuộc dữ liệu huấn luyện (overfitting)", "explanation": "Đúng. Nó nhớ từng ví dụ, kể cả chi tiết ngẫu nhiên, thay vì nắm quy luật chung.", "correct": true },
      { "text": "Đây là chuyện bình thường, cứ đem ra dùng", "explanation": "Người dùng thật chỉ gặp dữ liệu mới, nên con số họ nhận được là 60%." }
    ]
  },
  {
    "id": "co-nen-dung",
    "prompt": "Việc nào dưới đây KHÔNG nên dùng machine learning?",
    "options": [
      { "text": "Đoán khách nào sắp ngừng dùng dịch vụ để gọi hỏi thăm", "explanation": "Hợp với ML: có nhiều dữ liệu quá khứ, và rất khó viết thành quy tắc." },
      { "text": "Đọc biển số xe trong ảnh chụp từ camera ở bãi giữ xe", "explanation": "Hợp với ML: người nhìn là đọc được nhưng khó mô tả bằng quy tắc." },
      { "text": "Tính tiền điện theo bảng giá bậc thang của nhà nước", "explanation": "Đúng. Quy tắc đã rõ từng đồng, viết thẳng vào code vừa nhanh vừa không bao giờ sai.", "correct": true },
      { "text": "Gợi ý bài hát tiếp theo dựa vào những bài đã nghe", "explanation": "Hợp với ML: sở thích khó nói thành quy tắc, và gợi ý nhầm thì không gây hại." }
    ]
  }
]
```

**Bài tập nhỏ.** Với mỗi việc sau, hãy trả lời: có nên dùng ML không, nếu có thì là kiểu học nào, đáp án là số hay nhóm, và cần dữ liệu gì?

1. Đoán số ly trà sữa quán sẽ bán vào ngày mai.
2. Kiểm tra mật khẩu có đủ 8 ký tự không.
3. Từ ảnh lá lúa, cho biết cây bị bệnh gì.
4. Dạy một con robot hút bụi tìm đường đi hết căn nhà mà ít va vào đồ đạc.

````solution title="Gợi ý trả lời"
1. **Nên dùng.** Học có giám sát, hồi quy vì đáp án là một con số. Dữ liệu cần có: số ly bán mỗi ngày trong quá khứ, kèm thứ trong tuần, thời tiết, ngày lễ, khuyến mãi. Trước khi dùng ML, hãy thử cách ngây thơ nhất là lấy số bán của cùng thứ tuần trước. Nếu ML không hơn được cách đó thì không đáng làm.
2. **Không.** Đếm ký tự là một quy tắc rõ ràng, một dòng code là xong.
3. **Nên dùng.** Học có giám sát, phân loại vì đáp án là một trong vài loại bệnh. Dữ liệu cần có: nhiều ảnh lá, mỗi ảnh được người có chuyên môn ghi tên bệnh. Nhớ có cả ảnh lá khỏe.
4. **Có thể dùng** học tăng cường: thưởng khi hút được chỗ mới, phạt khi va chạm. Nhưng nhiều robot hút bụi thật chỉ cần quy tắc đi zigzag cộng với cảm biến, rẻ và dễ kiểm soát hơn. Nêu được cả hai phương án là bạn đã nghĩ đúng kiểu người làm nghề.
````

Bài tiếp theo kể chuyện nghề: [người làm ML làm gì mỗi ngày](/lesson/nghe-machine-learning), ai làm phần nào, và bạn cần học tới đâu để đi làm được.
