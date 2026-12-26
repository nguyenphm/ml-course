## Một dự án thật trông như thế nào

Bạn đặt một tô bún bò qua ứng dụng. Màn hình ghi "giao trong 28 phút". Con số 28 đó là một mô hình ML đoán ra, và phía sau nó là việc của cả một nhóm người. Hãy đi theo nó từ đầu.

**1. Ai đó nêu vấn đề.** Bộ phận chăm sóc khách hàng báo: khách hủy đơn nhiều vì giao trễ hơn giờ hứa. Câu hỏi ban đầu rất mơ hồ: "làm cho giờ hứa đúng hơn được không?". Việc đầu tiên không phải viết code mà là hỏi lại: đúng hơn nghĩa là sao? Trễ 5 phút với sớm 5 phút có tệ như nhau không? Cả nhóm chốt được một mục tiêu đo được: 90% số đơn phải giao trước giờ hứa, mà giờ hứa trung bình không được dài thêm quá 2 phút.

**2. Đi tìm dữ liệu.** Dữ liệu nằm rải rác: giờ đặt ở hệ thống đơn hàng, giờ nấu xong ở máy của quán, vị trí tài xế ở hệ thống định vị. Gom lại thì thấy lỗi. Có quán bấm "đã nấu xong" ngay khi nhận đơn cho nhanh việc. Có đơn ghi giao mất âm 3 phút vì đồng hồ hai máy lệch nhau. Phần này hiếm khi lên báo, nhưng thường ngốn nhiều thời gian hơn phần huấn luyện.

**3. Làm cách đơn giản nhất trước.** Lấy trung bình thời gian giao của quán đó, giờ đó, trong 4 tuần gần nhất. Không có ML nào cả. Cách này gọi là **baseline** (mốc so sánh). Mọi mô hình về sau phải thắng được nó thì mới đáng giữ.

**4. Huấn luyện mô hình.** Thêm các thông tin như trời mưa, số đơn quán đang nấu dở, khoảng cách, tầng của căn hộ. Thử vài loại mô hình, so với baseline, xem nó sai ở đâu. Hay sai với chung cư cao tầng? Thêm thông tin "có phải chờ thang máy không".

**5. Đưa vào ứng dụng.** Mô hình đang nằm trong máy tính của một kỹ sư. Muốn ứng dụng dùng được thì phải gói nó thành một dịch vụ: hàng nghìn điện thoại hỏi cùng lúc giờ cơm trưa, và mỗi câu phải trả lời trong chưa tới một phần mười giây.

**6. Thử với một phần người dùng.** Cho 5% khách thấy giờ hứa mới, 95% còn lại thấy giờ cũ, rồi so tỉ lệ hủy đơn. Cách so này gọi là **A/B test**. Tốt thật thì mới mở cho tất cả.

**7. Trông nom.** Ba tháng sau trường học nghỉ hè, đường vắng, mô hình bắt đầu đoán dư giờ. Phải có người thấy chuyện đó, huấn luyện lại, rồi quay về bước 2.

![Bảy bước nối thành vòng: nêu vấn đề, tìm dữ liệu, baseline, huấn luyện, đưa vào sản phẩm, thử với ít người, trông nom, rồi quay lại bước tìm dữ liệu khi thực tế thay đổi.](/images/vong-doi-du-an-ml.svg)

Bảy bước này gọi là **vòng đời một dự án ML** (ML lifecycle). Nó là một vòng tròn chứ không phải đường thẳng. Để ý là huấn luyện mô hình chỉ là một bước trong bảy.

```video
{
  "title": "Công việc hàng ngày của 1 kỹ sư AI ở Đức",
  "source": "Việt Nguyễn AI",
  "youtubeId": "Xl6SZ7yu3mg",
  "searchQuery": "Việt Nguyễn AI Công việc hàng ngày của 1 kỹ sư AI ở Đức",
  "length": "18:37",
  "lang": "vi",
  "note": "Một kỹ sư AI người Việt ở Đức kể ngày làm việc thật của mình: họp gì, code gì, chờ gì."
}
```

## Ai làm phần nào?

Công ty lớn chia nhỏ các bước cho nhiều người, công ty nhỏ thì một người ôm hết. Tên gọi mỗi nơi mỗi khác, nên khi đọc tin tuyển dụng hãy nhìn phần mô tả công việc hơn là chức danh.

| Vị trí | Câu hỏi họ trả lời | Sản phẩm làm ra | Dùng nhiều nhất |
|---|---|---|---|
| Data Analyst | Chuyện gì đã xảy ra, vì sao? | báo cáo, biểu đồ, bảng theo dõi | SQL, Excel, công cụ vẽ biểu đồ |
| Data Engineer | Dữ liệu chảy về đâu cho đúng và đủ? | kho dữ liệu, đường ống dữ liệu | SQL, Python, Spark, Airflow |
| Data Scientist | Chuyện gì sẽ xảy ra, nên làm gì? | phân tích, thí nghiệm, mô hình | Python, thống kê, scikit-learn |
| **ML Engineer** | Làm sao để mô hình chạy ổn định trong sản phẩm? | mô hình đang phục vụ người dùng thật | Python, SQL, PyTorch, Docker, cloud |
| AI Engineer | Dùng mô hình có sẵn để làm ứng dụng gì? | chatbot, trợ lý, tìm kiếm thông minh | API của LLM, RAG, đánh giá |
| Research Scientist | Có cách nào tốt hơn mọi cách đang có không? | bài báo khoa học, phương pháp mới | toán, PyTorch, rất nhiều GPU |

Khóa học này nhắm tới **ML Engineer**, vị trí đứng giữa: đủ toán để hiểu mô hình, đủ kỹ năng phần mềm để đưa nó tới người dùng. Bạn cũng có nền tốt nếu muốn sang Data Scientist hay AI Engineer. Với AI Engineer, module 4 đi từ trong ruột ra ngoài: tự xây từng bộ phận của LLM bằng mô hình thu nhỏ, rồi [gọi một LLM thật bằng code](/lesson/prompt-va-llm-api), [đo xem nó trả lời đúng tới đâu](/lesson/danh-gia-llm), và làm [một trợ lý trả lời theo tài liệu](/lesson/du-an-tro-ly-tai-lieu). Với Data Scientist, đừng bỏ qua bài [thí nghiệm và nhân quả](/lesson/ab-test-va-nhan-qua) ở module 5.

```video
{
  "title": "4 công việc chính của 1 kỹ sư AI",
  "source": "Việt Nguyễn AI",
  "youtubeId": "WZuda3vezuE",
  "searchQuery": "Việt Nguyễn AI 4 công việc chính của 1 kỹ sư AI",
  "length": "9:23",
  "lang": "vi",
  "note": "Bốn mảng việc chính của một kỹ sư AI, xem để đối chiếu với bảng trên."
}
```

## Một tuần của ML Engineer

Không có tuần nào giống tuần nào, nhưng một tuần bình thường có thể thế này.

- **Thứ hai.** Họp đầu tuần. Xem bảng theo dõi: tuần qua mô hình có đoán lệch không. Thấy lỗi tăng ở quận 7. Viết một câu SQL lấy các chuyến ở đó ra xem, hóa ra một cây cầu đang sửa.
- **Thứ ba.** Viết đoạn code tính thêm một thông tin mới: tuyến đường có đi qua công trình không. Viết kèm bài kiểm tra tự động để lần sau người khác sửa mà không làm hỏng.
- **Thứ tư.** Chạy huấn luyện. Trong lúc chờ thì đọc code của đồng nghiệp và góp ý (code review). Kết quả về: lỗi giảm 4% ở quận 7 nhưng tăng nhẹ ở quận khác. Đi tìm lý do.
- **Thứ năm.** Ngồi với bên sản phẩm, giải thích vì sao không thể hứa "luôn đúng giờ", và thống nhất nên hiện một khoảng như 25 đến 35 phút.
- **Thứ sáu.** Đưa phiên bản mới cho 5% người dùng. Viết ghi chú: đã thử gì, kết quả ra sao, vì sao chọn cách này. Sáu tháng sau chính bạn sẽ cảm ơn tờ ghi chú đó.

Ba điều người mới hay bất ngờ: **đọc code và dữ liệu nhiều hơn viết**, **nói chuyện với người khác nhiều hơn tưởng**, và **phần lớn thử nghiệm thất bại**. Mười ý tưởng thì có khi hai ý giúp được. Đó là chuyện thường ngày, không phải dấu hiệu bạn kém.

## Cần học gì, tới mức nào?

Bạn không cần giỏi mọi thứ. Bảng này ghi mức **đủ dùng** cho người mới đi làm, và chỗ học trong khóa này.

| Kỹ năng | Đủ dùng nghĩa là | Học ở đâu |
|---|---|---|
| Python | tự viết được chương trình vài trăm dòng, đọc hiểu code người khác | module 0 |
| Dữ liệu | làm sạch một bảng lộn xộn, vẽ biểu đồ, đặt được câu hỏi đúng | module 0, module 2 |
| SQL | tự lấy được dữ liệu từ nhiều bảng, gom nhóm, không lấy lẫn dữ liệu của tương lai | module 0, từ [bài 0.13](/lesson/co-so-du-lieu-va-select) |
| Công cụ | gõ được dòng lệnh, lưu code bằng Git, viết test, lần ra được lỗi | module 0, từ [bài 0.20](/lesson/dong-lenh-va-git) |
| Toán | đọc được công thức, hiểu gradient, ma trận, xác suất có điều kiện | module 1 |
| ML cổ điển | chọn mô hình hợp bài toán, đánh giá mà không tự lừa mình | module 2 |
| Deep learning | huấn luyện được mạng nơ-ron bằng PyTorch, biết tìm lỗi khi nó không học | module 3 |
| LLM | hiểu Transformer, gọi được LLM bằng code, biết RAG và fine-tuning hoạt động ra sao, biết đo chất lượng | module 4 |
| Vận hành | gói mô hình thành dịch vụ, theo dõi nó, thiết kế được cả hệ thống | module 5 |
| Thuật toán | giải được bài mức dễ và vừa trên LeetCode | trang [Luyện tập](/practice) |

Hai câu hỏi hay gặp:

**Có cần giỏi toán không?** Cần hiểu, không cần thi học sinh giỏi. Nếu bạn quên sạch toán cấp ba, module 1 bắt đầu lại từ lũy thừa và logarit. Bạn chỉ cần kiên nhẫn làm bài tập.

**Không có bằng công nghệ thông tin thì sao?** Nhiều người trong nghề học trái ngành. Nhà tuyển dụng thường nhìn vào thứ bạn làm được, nên phần dự án ở dưới quan trọng hơn bạn nghĩ. Dù vậy, một số vị trí nghiên cứu vẫn yêu cầu bằng thạc sĩ hoặc tiến sĩ.

## Lên lịch học cho riêng bạn

Khóa học có 106 bài, nhưng bạn không phải học hết. Các bài chia làm hai loại:

- **Lộ trình chính**, 71 bài. Đi hết là đủ đồ nghề cho một ML Engineer mới vào nghề. Đọc và chạy code mất khoảng 95 giờ, cộng thêm bài tập và bốn dự án thì cỡ 270 giờ.
- **Đào sâu**, 35 bài. Mỗi bài mở rộng một mảng riêng, như dự báo doanh số, học tăng cường hay nhận giọng nói. Bỏ qua chúng thì bạn vẫn học tiếp và làm đủ các dự án được. Khi nào công việc cần tới, hoặc khi nào bạn tò mò, thì quay lại.

Trang chủ ghi chữ **Đào sâu** ngay cạnh những bài loại hai. Khi bài kế tiếp là bài đào sâu, cuối trang có thêm đường đi tắt tới bài sau nó của lộ trình chính.

Điền số giờ bạn rảnh mỗi tuần rồi bấm **Chạy**. Số giờ của mỗi chặng tính theo lộ trình chính, đã gồm bài tập và dự án:

```python title="Bao lâu thì học xong?"
import math

gio_moi_tuan = 8          # sửa số này thành số giờ của bạn

cac_chang = [
    ("Nhập môn, Python, công cụ", 51),
    ("SQL", 17),
    ("Toán", 70),
    ("ML cổ điển", 38),
    ("Deep learning", 33),
    ("Transformer và LLM", 36),
    ("Vận hành", 26),
]

da_hoc = 0
for ten, so_gio in cac_chang:
    da_hoc = da_hoc + so_gio
    tuan = math.ceil(da_hoc / gio_moi_tuan)    # làm tròn lên cho đủ giờ
    print(f"{ten:<26} xong vào cuối tuần {tuan:4}")
```

```output
Nhập môn, Python, công cụ  xong vào cuối tuần    7
SQL                        xong vào cuối tuần    9
Toán                       xong vào cuối tuần   18
ML cổ điển                 xong vào cuối tuần   22
Deep learning              xong vào cuối tuần   27
Transformer và LLM         xong vào cuối tuần   31
Vận hành                   xong vào cuối tuần   34
```

Thấy dài quá cũng đừng nản. Nhiều bài tập luyện cùng một kỹ năng, nên làm chừng một nửa cũng được, và khi đó lộ trình còn khoảng 205 giờ. Bạn cũng không cần đợi tới tuần cuối mới có thứ để khoe: hết chặng ML cổ điển là đã có dự án đầu tiên.

Vài lời khuyên rút ra từ những người học được tới cuối:

- **Đều quan trọng hơn nhiều.** Mỗi ngày 45 phút hơn hẳn chủ nhật cày 8 tiếng.
- **Tay phải làm.** Đọc xong một đoạn code thì sửa nó cho hỏng, rồi sửa lại cho đúng. Mỗi bài học ở đây có khung code để làm việc đó.
- **Kẹt quá 30 phút thì xem gợi ý.** Kẹt là một phần của việc học, nhưng kẹt cả ngày thì chỉ mất động lực.
- **Nói lại cho người khác.** Giải thích được cho bạn cùng phòng nghĩa là bạn đã hiểu thật.
- **Đừng học toán cho xong rồi mới học code.** Nếu module 1 làm bạn nản, cứ nhảy sang bài đầu của module 2 xem toán được dùng làm gì, rồi quay lại.

## Từ học tới đi làm

Hồ sơ của người mới cần chứng minh một điều: bạn làm được từ đầu tới cuối. Hai hoặc ba dự án nhỏ mà hoàn chỉnh tốt hơn mười dự án dở dang. Một dự án đáng khoe có:

1. **Vấn đề của người thật.** "Đoán giá phòng trọ quận Bình Thạnh từ tin đăng" hay hơn "phân loại hoa iris", vì nghìn người khác cũng nộp hoa iris.
2. **Baseline và con số so sánh.** Mô hình giảm sai số từ 1,1 triệu xuống 0,7 triệu so với cách đoán bằng trung bình khu vực.
3. **Phần nói thật.** Mô hình sai nhiều nhất ở đâu, vì sao, nếu có thêm thời gian thì làm gì.
4. **Chạy được.** Người khác tải về, gõ hai ba lệnh là ra kết quả. Có đường link bấm vào dùng thử thì càng tốt.

Khóa học có sẵn bốn dự án theo khuôn này: [dự đoán giá thuê nhà](/lesson/du-an-du-lieu-bang), [đoán giống chó mèo từ một tấm ảnh](/lesson/du-an-anh), [trợ lý trả lời theo tài liệu](/lesson/du-an-tro-ly-tai-lieu) và [dự án tổng kết](/lesson/du-an-tong-ket).

Phỏng vấn ML Engineer thường gồm bốn phần: viết code thuật toán, hỏi kiến thức ML, thiết kế một hệ thống ML, và hỏi về dự án bạn đã làm. Nhiều nơi thêm một vòng viết SQL. Phần nào cũng có chỗ luyện trong khóa học, và bài [phỏng vấn và xin việc](/lesson/phong-van-va-xin-viec) ở cuối khóa đi qua từng vòng một.

## Xem thêm bằng video

```video
{
  "title": "A Day in the Life of a Machine Learning Engineer (at a *small* startup)",
  "source": "Daniel Bourke",
  "youtubeId": "O0H2m_r-ZhI",
  "searchQuery": "Daniel Bourke A Day in the Life of a Machine Learning Engineer (at a small startup)",
  "length": "14:53",
  "lang": "en",
  "note": "Quay lại cả một ngày làm việc tại công ty nhỏ, thấy rõ phần lớn thời gian là xử lý dữ liệu và gỡ lỗi."
}
```

```video
{
  "title": "What I *actually* do as a Machine Learning Engineer (salary, job, reality)",
  "source": "Egor Howell",
  "youtubeId": "PFbXCIMlfc8",
  "searchQuery": "Egor Howell What I actually do as a Machine Learning Engineer (salary, job, reality)",
  "length": "12:35",
  "lang": "en",
  "note": "Nói thẳng về phần hay và phần chán của nghề."
}
```

## Kiểm tra hiểu bài

```quiz id="nghe-ml"
[
  {
    "id": "baseline",
    "prompt": "Vì sao nhóm giao đồ ăn làm cách \"lấy trung bình 4 tuần gần nhất\" trước khi dùng ML?",
    "options": [
      { "text": "Vì ML luôn kém hơn cách đơn giản khi bài toán có yếu tố thời gian", "explanation": "Không đúng. ML thường hơn, nhưng phải có mốc thì mới biết hơn bao nhiêu." },
      { "text": "Để có mốc so sánh: mô hình phức tạp phải thắng được nó thì mới đáng làm", "explanation": "Đúng. Không có baseline, bạn không biết sai số 6 phút là giỏi hay dở.", "correct": true },
      { "text": "Vì quy định trong nghề bắt buộc phải nộp một bản đơn giản trước", "explanation": "Không có luật nào. Đây là thói quen nghề nghiệp để khỏi tự lừa mình." },
      { "text": "Để có thêm dữ liệu huấn luyện: mỗi lần đoán thử là thêm một dòng", "explanation": "Baseline không sinh ra dữ liệu mới, nó chỉ là một cách đoán đơn giản." }
    ]
  },
  {
    "id": "vi-tri",
    "prompt": "Tin tuyển dụng ghi: \"gói mô hình thành dịch vụ, giữ thời gian trả lời dưới 100 mili giây, theo dõi chất lượng dự đoán\". Vị trí nào sát nhất?",
    "options": [
      { "text": "Data Analyst", "explanation": "Data Analyst chủ yếu trả lời chuyện gì đã xảy ra bằng báo cáo và biểu đồ." },
      { "text": "Research Scientist", "explanation": "Người nghiên cứu tìm phương pháp mới, ít khi trực tiếp vận hành dịch vụ." },
      { "text": "ML Engineer", "explanation": "Đúng. Đưa mô hình ra chạy thật và giữ cho nó chạy ổn là phần lõi của vị trí này.", "correct": true },
      { "text": "Data Engineer", "explanation": "Data Engineer lo đường đi của dữ liệu. Gần, nhưng trọng tâm ở đây là phục vụ mô hình." }
    ]
  },
  {
    "id": "sau-khi-ra-mat",
    "prompt": "Mô hình đoán giờ giao chạy tốt ba tháng rồi bắt đầu sai nhiều, dù không ai sửa code. Lý do hợp lý nhất?",
    "options": [
      { "text": "Máy chủ chạy lâu ngày bị cũ đi nên tính kém chính xác dần", "explanation": "Phần cứng cũ có thể chạy chậm, nhưng cùng phép tính thì vẫn ra cùng kết quả." },
      { "text": "Thực tế đã thay đổi so với lúc thu thập dữ liệu huấn luyện", "explanation": "Đúng. Đường sá, mùa, thói quen khách thay đổi, còn mô hình vẫn đoán theo quá khứ. Hiện tượng này gọi là drift.", "correct": true },
      { "text": "Mô hình tự quên dần những gì đã học nếu không được ôn lại", "explanation": "Tham số đứng yên sau khi huấn luyện, không tự thay đổi." },
      { "text": "Overfitting tăng dần theo thời gian", "explanation": "Overfitting xảy ra lúc huấn luyện. Sau đó mô hình không học nữa nên mức này cũng không tăng." }
    ]
  }
]
```

**Bài tập nhỏ.** Chọn một ứng dụng bạn dùng hằng ngày. Viết ra giấy: (1) nó đang đoán cái gì, (2) dữ liệu lấy từ đâu, (3) cách đơn giản nhất không dùng ML là gì, (4) đoán sai thì ai chịu thiệt, (5) khi nào nó sẽ bắt đầu sai nhiều hơn.

````solution title="Ví dụ với ứng dụng nghe nhạc"
1. Đoán bài nào bạn sẽ nghe hết mà không bấm bỏ qua.
2. Lịch sử nghe, bấm bỏ qua, thêm vào danh sách yêu thích của bạn và của hàng triệu người khác.
3. Phát những bài được nghe nhiều nhất tuần này. Cách này không cần biết gì về bạn, và khó thắng hơn bạn tưởng.
4. Bạn hơi khó chịu, còn nghệ sĩ mới thì thiệt nặng hơn: hệ thống ít gợi ý họ vì chưa có dữ liệu, và vì ít được gợi ý nên mãi không có dữ liệu.
5. Khi gu của bạn đổi, khi con bạn mượn máy nghe nhạc thiếu nhi, hoặc dịp Tết ai cũng nghe nhạc xuân.
````

Tiếp theo, trước khi viết dòng code đầu tiên, hãy xem [máy tính và ngôn ngữ lập trình hoạt động thế nào](/lesson/may-tinh-va-ngon-ngu-lap-trinh).
