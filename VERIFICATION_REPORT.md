# Báo cáo hậu kiểm

Bảng dưới do `npm run verify` tự ghi. Các phần sau bảng viết tay.

<!-- verify:start -->
Chạy lúc 2026-12-26 18:34 UTC bằng `npm run verify`.

| Lớp | Kết quả | Số liệu |
|---|---|---|
| 1. Build, type safety, GitHub Pages | **PASS** | lỗi TypeScript: 0<br>bản build thành công: 2/2<br>địa chỉ file tĩnh trong HTML và CSS: 198 |
| 2. Nội dung, KaTeX và link nội bộ | **PASS** | bài học: 106/106<br>từ trong bài học: 228246<br>công thức KaTeX: 12793<br>câu quiz: 444<br>bài tập code: 394<br>bài toán có lời giải: 379<br>thẻ công thức: 530<br>thuật ngữ: 1017<br>link nội bộ: 1257<br>notebook cho Colab khớp với bài học: đạt |
| 3. Code Python, SQL và công thức cốt lõi | **PASS** | khối Python qua kiểm tra cú pháp: 729<br>khối Python đã chạy và khớp output: 604<br>khối SQL đã chạy: 124<br>khối `no-run` không chạy trong lệnh này: 126<br>bài tập code có lời giải đạt mọi test: 394<br>phép đối soát của 6 công thức: 29/29<br>unit test: 60 |
| 4. Video và link ngoài | **PASS** | video trong bài học: 592<br>khóa học trọn bộ: 65<br>địa chỉ YouTube đã xác nhận nhúng được: 645/645<br>nguồn học thêm mở được từ máy này: 0/71 |
| 5. E2E bằng Playwright | **PASS** | lượt mở trang: 1707<br>link kiểm tra trên trang: 279143<br>lượt trả lời quiz: 1332<br>ảnh đã tải: 303<br>mô phỏng: 14<br>thao tác trên mô phỏng: 290<br>chức năng dùng thử: 24<br>chức năng cần Python thật: 7 |
<!-- verify:end -->

## Đối soát 6 công thức trọng yếu

Đọc lại công thức trong bài, rồi chép vào `scripts/verify/formulas.py` để so với một cách tính độc lập. Không tìm thấy công thức sai.

| Công thức | Bài | Cách đối soát | Kết quả |
|---|---|---|---|
| Gradient descent, Adam | 1.10, (1), (2), (7) | Nghiệm đóng của hàm bậc hai; trung bình có trọng số tính trên toàn bộ lịch sử gradient | Khớp, sai lệch dưới 1e-10 |
| Backpropagation | 3.1, (3) | Sai phân cho cả 4 nhóm tham số | Khớp, sai lệch dưới 1e-7 |
| BCE, CE, log-sum-exp | 2.2, (3), (4), (6) đến (9) | Định nghĩa trực tiếp, sai phân, logit bằng 1000 | Khớp, không tràn số |
| Bayes, MAP | 1.12, (2), (3), (4); 1.14, (7), (8), (9) | Phép đếm 99/1098, tìm đỉnh posterior trên lưới, gradient tại nghiệm ridge | Khớp |
| Scaled dot-product attention | 4.1, (2) đến (6) | Vòng lặp từng token, có và không có mask; phương sai của tích vô hướng; sai phân của softmax | Khớp |
| Bộ nhớ KV-cache | 5.3, (6), (7) | Cộng số byte của tensor thật; Llama 3 8B: 128 KiB mỗi token, 1 GiB cho 8.192 token | Khớp |

Đáp án của bộ đề toán được tự chấm bằng chính bộ chấm của trang, và mọi đáp án dạng số đã được tính lại bằng Python khi soạn.

## Chạy code trong trình duyệt thật

`npm run check:browser` bấm nút Chạy ở từng khối code Python và SQL trong bài và trong sổ tay, rồi nộp lời giải mẫu của từng bài tập, trong Chromium. Python là Pyodide 314.0.8 tải từ jsDelivr, SQL là SQLite 3.54.1 nằm sẵn trong trang.

Khi khóa học lên 106 bài, lượt chạy đủ gồm 684 khối và 372 lời giải tìm ra 8 khối in khác, đã sửa. Những gì thêm hoặc đổi sau đó được chạy tiếp cùng cách: 353 lượt khối và 22 lời giải, 0 chỗ sai khác. Như vậy mọi khối chạy được và cả 394 lời giải của bản này đều đã qua trình duyệt. Khối gradient boosting tự viết của bài 2.6 được phép lệch ở vài dòng, vì các cách chia hòa nhau và sai số làm tròn quyết định; bài đã ghi chú.

## Nhóm bài SQL

Bảy bài 0.13 đến 0.19, 43 bài tập và chương SQL của sổ tay được soát bằng máy ở các lệnh trên, rồi đọc lại từng câu. Kiểm tra thêm:

- **Bộ chấm:** ngoài 43 câu tham khảo, 63 câu viết theo cách khác cũng được chấm đạt. Cả 104 cách làm sai mà các bài dự liệu trước đều trượt, và nhận đúng lời nhắc của mình.
- **Notebook:** cả 7 file và notebook mẫu "Hỏi dữ liệu bằng SQL" chạy trọn ở trang Notebook. Bảy file đó cũng chạy trọn bằng Python 3.14 trên máy.
- **Khác nhau giữa các cơ sở dữ liệu:** bài học chạy trên SQLite. Những câu nói về PostgreSQL, MySQL, BigQuery được đối chiếu với tài liệu, chưa chạy thử trên máy chủ thật.

Những lỗi tìm ra lúc đọc lại và chạy thử:

| Lỗi | Cách sửa |
|---|---|
| Thư viện `sql.js` tự thêm `MEDIAN`, `STDEV` và đổi `LOG` sang cơ số e, nên có câu chạy được trên trang mà không chạy ở nơi khác | Tắt bộ hàm thêm đó, có test giữ lại |
| Một lời giải của bài 0.13 ra cột toàn số 0, vì SQLite nối chữ trước khi chia | Thêm ngoặc, và giải thích thứ tự phép tính |
| Lời giải bài cộng điểm thưởng báo lỗi "ambiguous" trên PostgreSQL | Viết rõ tên bảng trước tên cột |
| Lời giải bài xóa phiếu trùng không chạy trên MySQL | Thêm cách viết cho MySQL |
| Một phương án nhiễu trong câu quiz về `BETWEEN` thật ra gần đúng | Thay bằng phương án sai rõ ràng |
| `LIKE` có dấu `\` làm hỏng ô code của notebook | Notebook dùng chuỗi `r"..."` khi câu SQL có dấu đó |

## Đợt sửa theo hai báo cáo review

Hai agent độc lập nêu 80 lỗi: 28 về sản phẩm, 52 về nội dung. Từng lỗi được tái hiện hoặc tính lại trước khi sửa, rồi đối chiếu lại với bài sau khi sửa. Những chỗ đo được bằng số:

| Lỗi | Trước | Sau |
|---|---|---|
| Bộ chấm dừng giữa chừng khi hàm trả về `None` | 31/136 bài | 0/137. `npm run check` nay thử khung trống và một kết quả méo mó ở mọi bài |
| Dung lượng phải tải để chạy khối code đầu tiên của khóa | khoảng 27 MB | khoảng 6 MB, có hiện số MB đã tải |
| Câu trắc nghiệm có đáp án đúng dài hơn hẳn các lựa chọn khác | 91/199 câu | 0/201. `npm run check` nay chặn câu như vậy, và thứ tự lựa chọn được xáo |
| Thời gian trang bị chặn khi mở bài 1.8, CPU chậm 4 lần, 390px | 1.689 ms | 527 ms |
| Lúc nội dung chính của bài 1.8 hiện ra, cùng điều kiện | 3.120 ms | khoảng 1.760 ms |

Việc đọc bài theo từng mục được so với bản cũ trên cả 50 bài: 4.400 khối nội dung, mục lục và chiều cao trang đều giống nhau.

## Lỗi bộ kiểm tra bắt được trong đợt nâng cấp

| Lỗi | Cách sửa |
|---|---|
| Trang Công thức sập trên Chrome mới: `scrollIntoView()` nay trả về Promise, và một effect đã trả luôn giá trị đó cho React | Không trả về gì từ effect; lớp 5 mở mọi trang bằng link tới từng mục |
| Gõ nhanh vào ô tìm kiếm ngay khi mở bị mất vài chữ đầu | Ô nhập có sẵn trước khi dữ liệu tìm kiếm tải xong |
| Khối code có `input()` không chạy được trong trình duyệt | Thêm ô nhập dữ liệu cho `input()`, điền sẵn câu trả lời mẫu |
| NumPy trong trình duyệt nghịch đảo ma trận suy biến ra `nan` thay vì báo `LinAlgError` | Kiểm tra kết quả và báo lỗi như NumPy trên máy, trong `src/lib/python/worker.ts` |
| Hai khối ra kết quả khác bản ghi vì Pyodide dùng `int32` | Ghi rõ `dtype` trong bài |
| Công thức rộng hơn cột chữ trên laptop 1280px | Tách dòng, và bỏ khoảng trống thừa hai bên cột chữ |
| Trang Video nói mọi video xem được tại chỗ, trong khi 10 bài giảng không cho nhúng | Sửa câu chữ, các video đó có link tìm trên YouTube |

22 lỗi sản phẩm trong báo cáo giao diện, tính năng và cài đặt cũng đã sửa, trong đó có các lỗi làm `npm run verify` không chạy được trên Windows.

## Đợt lấp phần thiếu: lỗi tìm ra lúc hậu kiểm

| Lỗi | Tìm ra bằng | Cách sửa |
|---|---|---|
| 8 khối code in ra khác bản ghi khi chạy trong trình duyệt | `npm run check:browser` | Sửa code hoặc cách in, chạy lại khớp |
| Hai notebook hỏng khi bấm chạy hết từ trên xuống: khối kiểm thử nhặt nhầm test của ô trước (0.21), khối GAN ghi đè biến mà ô sau còn dùng (3.8) | Chạy trọn cả 106 file | Đổi tên biến và cách gom test |
| Hai link tải dữ liệu trong dự án 4.14 dẫn vào trang trống | Lớp 5 | Trỏ sang file trên GitHub |
| Phần chú thích của bài 4.2 ghi một con số thay đổi theo số luồng CPU | Chạy lại bằng PyTorch 2.16 | Ghi rõ khoảng dao động |
| Bài 0.21 nói nhóm quy tắc B của ruff không bật sẵn, đúng với bản cũ mà sai với bản 0.17 | Chạy ruff thật với cấu hình mặc định | Viết lại đoạn đó |
| Trục số trong 7 hình cũ dùng dấu chấm thập phân | Xem bằng mắt | Vẽ lại bằng dấu phẩy |

## Kiểm tra thêm, chạy riêng ngoài `npm run verify`

- **Khối cần thư viện mà trình duyệt không có:** cả 97 khối `no-run` có output đã chạy thật trên CPU, với PyTorch 2.16.0, transformers 5.27.1, XGBoost 3.5.0, MLflow 3.19.0, ONNX Runtime 1.32.0, PySpark 4.3.0 và DuckDB 2.0.1. Output trong bài khớp với lần chạy đó. Vài khối huấn luyện của bài 3.3, 3.4 và 4.2 ra số hơi khác khi đổi số luồng CPU; bài đã ghi chú.
- **Khối `no-run` không có output:** 29 khối. File của ba dự án (3.13, 4.14, 5.5) và của ứng dụng Streamlit ở bài 0.23 trùng từng ký tự với bản đã chạy thật. `serve.py` và `khoa.py` của bài 5.3 đã gọi thử: đầu vào sai trả 422, thiếu khóa hoặc sai khóa trả 401. Hai khối gọi Claude bằng thư viện chính thức chỉ chạy với máy chủ giả, vì máy kiểm tra không có khóa API. Các khối còn lại chỉ để minh họa.
- **Dịch vụ của bài 5.5** đã huấn luyện, chạy test, đóng gói Docker và đo tải thật từ đợt trước: MAE 0,318, đạt 89%, 11 test qua.
- **Notebook:** cả 106 file chạy trọn từ đầu tới cuối trong một tiến trình, 537 ô Python, 0 ô lệch output. Ba ô `%pip install` là lệnh của Jupyter nên cách chạy này bỏ qua. Ô SQL và ô `no-run` được kiểm tra bằng các đường ở trên.
- **Loại CPU:** 582 khối Python và 124 khối SQL chạy lại khi giả lập AMD Zen, Intel Cooper Lake và Intel Haswell, 0 lỗi. 223 khối của 38 bài sửa sau đó cũng chạy lại ở cả ba loại, 0 lỗi.
- **Video:** 550 video đều đúng kênh ghi trong bài, 603 ảnh bìa tải được. Các video thêm sau đó đều qua oEmbed, và lớp 4 kiểm tra lại toàn bộ địa chỉ.
- **Xem bằng mắt:** các mục mới trong 38 bài sửa cuối cùng được xem ở 1280 và 390px; bốn bài toán 1.1, 1.4, 1.11, 1.16 cũng vậy. Ngoài ra xem một số bài, bộ đề, bài tập và chương công thức ở một trong hai cỡ. Lớp 5 mở mọi trang ở cả hai cỡ để bắt lỗi tràn ngang, link hỏng và lỗi console.
- **Câu chữ:** mọi bài mới được soát bằng máy để tìm âm tiết lạ và con số trong câu văn không có trong output, rồi đọc lại những chỗ bị nêu.
- **Kiểm tra tự động trên GitHub:** mỗi pull request chạy `npm run lint` và lớp 1, 2, 3 bằng `.github/workflows/check.yml`. Đẩy lên `main` cũng phải qua đúng các bước đó rồi mới deploy.
- **Đường dẫn có dấu cách và chữ có dấu:** build, test, kiểm tra nội dung và lớp 5 từng chạy được trong một thư mục như vậy, trên Linux.

## Chưa kiểm tra được

- **Nội dung video:** lời giới thiệu viết theo tiêu đề, kênh và thời lượng. Chưa ai xem hết từng video.
- **Số đo trên GPU:** mọi thí nghiệm chạy trên CPU. Những câu nói về GPU lấy từ tài liệu của hãng hoặc tính bằng công thức trong bài.
- **Link mở bằng Google Colab:** máy kiểm tra không vào được Colab. Đợt review trước đã mở thử 2 notebook trên Windows, đều hiện đúng.
- **71 link ở trang Nguồn học thêm:** mạng của máy kiểm tra không cho mở thẳng các trang này. Lớp 4 sẽ thử lại khi chạy ở máy có mạng bình thường.
- **Safari và điện thoại thật.** Đầu mũi tên của mô phỏng Backpropagation từng thành màu đen trên WebKit; cách tô đã đổi sang kiểu mà WebKit hiểu, nhưng chưa chụp lại được trên WebKit.
- **PostgreSQL, MySQL, BigQuery:** những câu nói về các hệ này được đối chiếu với tài liệu, chưa chạy trên máy chủ thật.
- **Workflow CI mẫu** trong bài 5.2 và trong `capstone/` chưa chạy trên GitHub.
