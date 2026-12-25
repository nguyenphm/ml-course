# Báo cáo hậu kiểm

Bảng dưới do `npm run verify` tự ghi. Các phần sau bảng viết tay.

<!-- verify:start -->
Chạy lúc 2026-12-25 13:47 UTC bằng `npm run verify`.

| Lớp | Kết quả | Số liệu |
|---|---|---|
| 1. Build, type safety, GitHub Pages | **PASS** | lỗi TypeScript: 0<br>bản build thành công: 2/2<br>địa chỉ file tĩnh trong HTML và CSS: 194 |
| 2. Nội dung, KaTeX và link nội bộ | **PASS** | bài học: 50/50<br>từ trong bài học: 88386<br>công thức KaTeX: 6207<br>câu quiz: 199<br>bài tập code: 136<br>bài toán có lời giải: 231<br>thẻ công thức: 289<br>thuật ngữ: 357<br>link nội bộ: 369<br>notebook cho Colab khớp với bài học: đạt |
| 3. Python và công thức cốt lõi | **PASS** | khối Python qua kiểm tra cú pháp: 325<br>khối đã chạy và khớp output: 284<br>khối `no-run` không chạy trong lệnh này: 41<br>bài tập code có lời giải đạt mọi test: 136<br>phép đối soát của 6 công thức: 29/29<br>unit test: 35 |
| 4. Video và link ngoài | **PASS** | video trong bài học: 253<br>khóa học trọn bộ: 41<br>địa chỉ YouTube đã xác nhận nhúng được: 284/284<br>nguồn học thêm mở được từ máy này: 0/52 |
| 5. E2E bằng Playwright | **PASS** | lượt mở trang: 711<br>link kiểm tra trên trang: 69195<br>lượt trả lời quiz: 597<br>ảnh đã tải: 132<br>mô phỏng: 14<br>thao tác trên mô phỏng: 290<br>chức năng dùng thử: 15<br>chức năng cần Python thật: 6 |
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

## Chạy bằng Pyodide thật

`npm run check:browser` bấm nút Chạy ở cả 284 khối code trong bài và nộp 136 lời giải mẫu, trong Chromium với Pyodide 314.0.8 tải từ jsDelivr. Lần chạy cuối trên bản này: 0 chỗ sai khác. Khối gradient boosting tự viết của bài 2.6 được phép lệch ở vài dòng, vì các cách chia hòa nhau và sai số làm tròn quyết định; bài đã ghi chú.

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

## Kiểm tra thêm, chạy riêng ngoài `npm run verify`

- **Khối cần PyTorch, XGBoost, MLflow, ONNX Runtime:** cả 33 khối `no-run` có output đã chạy lại trên bản này bằng PyTorch 2.15.0 (CPU, 4 luồng), XGBoost 3.5.0, MLflow 3.19.0 và ONNX Runtime 1.32.0, khớp output. Khi chạy 1 hoặc 2 luồng thì ba khối huấn luyện của bài 3.3 và 3.4 ra số hơi khác; bài đã ghi chú. Kết luận của ví dụ mạng 40 lớp được thử lại với 8 seed.
- **Khối `no-run` không có output:** `serve.py` của bài 5.3 chạy đúng với mô hình do `export.py` bản này xuất ra, đầu vào sai trả 422; `Dockerfile` của bài không đổi từ lần build thật ở Phase 4. Hai khối còn lại chỉ để minh họa.
- **Đoạn trích của bài 5.5** được so từng ký tự với file trong `capstone/`. Dịch vụ này đã huấn luyện, chạy test, đóng gói Docker và đo tải thật.
- **Notebook:** cả 50 file đã chạy trọn từ đầu tới cuối trong Jupyter, không ô nào lỗi, trừ 2 ô `input()` cần người ngồi gõ. File nào đổi code sau lần đó thì đã chạy lại. Một số ít con số lệch ở chữ số cuối vì Colab và Jupyter dùng phiên bản thư viện mới hơn.
- **Báo cáo review nội dung:** đối chiếu từng mục với bài hiện tại. Phần cuối cùng được bổ sung là hiệu chuẩn xác suất ở bài 5.1.
- **Ảnh bìa video:** tải được cả 278 ảnh khác nhau từ máy chủ của YouTube. Mở trang Video trong Chromium thì hiện đủ 243 ảnh của video theo bài và 41 ảnh của khóa học.
- **Kiểm tra tự động trên GitHub:** mỗi pull request chạy lớp 1, 2 và 3 bằng `.github/workflows/check.yml`. Đã tập dượt đúng các bước đó trong một bản clone sạch, với Python chỉ có năm thư viện ghi trong file.
- **Xem bằng mắt:** đủ 50 bài và mọi trang khác ở 1280px; các trang chính và một số bài ở 390px, cả nền tối lẫn nền sáng.
- **Đường dẫn có dấu cách và chữ có dấu:** build, test, kiểm tra nội dung và lớp 5 chạy được trong một thư mục như vậy, trên Linux.

## Chưa kiểm tra được

- Trang đã deploy và link mở bằng Google Colab: tới lúc viết báo cáo này, bản mới chưa được merge vào `main`.
- 52 link ở trang Nguồn học thêm: mạng của máy kiểm tra không cho mở các trang này. Lớp 4 sẽ thử lại khi chạy ở máy có mạng bình thường.
- Windows thật, Safari và Firefox.
- Workflow CI mẫu trong bài 5.2 và trong `capstone/` chưa chạy trên GitHub.
