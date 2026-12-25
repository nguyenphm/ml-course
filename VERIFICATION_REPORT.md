# Báo cáo hậu kiểm

Bảng dưới do `npm run verify` tự ghi. Các phần sau bảng viết tay.

<!-- verify:start -->
Chạy lúc 2026-12-25 02:34 UTC bằng `npm run verify`.

| Lớp | Kết quả | Số liệu |
|---|---|---|
| 1. Build, type safety, GitHub Pages | **PASS** | lỗi TypeScript: 0<br>bản build: 2<br>địa chỉ file tĩnh trong HTML và CSS: 194 |
| 2. Nội dung và KaTeX | **PASS** | bài học: 28/28<br>từ: 68407<br>công thức KaTeX: 2576<br>câu quiz: 112 |
| 3. Python và công thức cốt lõi | **PASS** | khối Python qua kiểm tra cú pháp: 193<br>khối đã chạy và khớp output: 157<br>khối `no-run` không chạy trong lệnh này: 36<br>phép đối soát của 6 công thức: 29/29<br>test phần tính toán của visualizer: 11 |
| 4. Link nội bộ và video | **PASS** | link nội bộ trong bài: 127<br>video: 77<br>YouTube ID đã xác nhận: 67/67<br>video dùng link tìm kiếm: 10 |
| 5. E2E bằng Playwright | **PASS** | route: 37<br>lượt mở trang (2 bản build, 2 cỡ màn hình): 148<br>link kiểm tra trên trang: 16032<br>lượt trả lời quiz: 448<br>ảnh đã tải: 96<br>visualizer (desktop + mobile): 14<br>thao tác trên visualizer: 290<br>chức năng chung: 8<br>nút Chạy với Pyodide thật: đạt: output trong trình duyệt khớp kết quả mong đợi |
<!-- verify:end -->

## Đối soát 6 công thức trọng yếu

Đọc lại công thức trong bài, rồi chép vào `scripts/verify/formulas.py` để so với một cách tính độc lập. Không tìm thấy công thức sai.

| Công thức | Bài | Cách đối soát | Kết quả |
|---|---|---|---|
| Gradient descent, Adam | 1.6, (1), (2), (7) | Nghiệm đóng của hàm bậc hai; trung bình có trọng số tính trên toàn bộ lịch sử gradient | Khớp, sai lệch dưới 1e-10 |
| Backpropagation | 3.1, (3) | Sai phân cho cả 4 nhóm tham số | Khớp, sai lệch dưới 1e-7 |
| BCE, CE, log-sum-exp | 2.2, (3), (4), (6), (7), (8) | Định nghĩa trực tiếp, sai phân, logit bằng 1000 | Khớp, không tràn số |
| Bayes, MAP | 1.4, (5), (6); 1.5, (7), (8), (9) | Phép đếm 99/1098, tìm đỉnh posterior trên lưới, gradient tại nghiệm ridge | Khớp |
| Scaled dot-product attention | 4.1, (2) đến (6) | Vòng lặp từng token, có và không có mask; phương sai của tích vô hướng; sai phân của softmax | Khớp |
| Bộ nhớ KV-cache | 5.3, (6), (7) | Cộng số byte của tensor thật; Llama 3 8B: 128 KiB mỗi token, 1 GiB cho 8.192 token | Khớp |

## Lỗi đã phát hiện và sửa

| Lỗi | Cách sửa |
|---|---|
| Công thức, bảng và code dài cuộn ngang được bằng chuột nhưng không chắc tới được bằng bàn phím (axe-core báo 257 chỗ) | Thêm `src/components/ScrollArea.tsx`: khung chỉ nhận focus khi nội dung tràn. Lớp 5 nay kiểm tra điều này trên mọi trang |
| Bài 4.2: "bỏ residual thì mô hình hai lớp học rất chậm" dựa trên một lần chạy và không lặp lại được (8,6% trong bài, 100% khi chạy lại) | Đo lại với 5 seed: 2 lớp thường vẫn học được, 4 lớp thì cả 5 lần đều hỏng. Đổi ví dụ sang 4 lớp, viết lại kết luận và ghi mức dao động theo seed |
| Khối dùng scikit-learn in thêm cảnh báo `JsProxy.as_object_map() is deprecated` khi chạy trong trình duyệt | Tắt riêng cảnh báo này trong `src/lib/pyodide.worker.ts` |
| 67 video chỉ có link tìm kiếm | Nhúng video đã xác nhận, đổi tiêu đề ở những chỗ chưa khớp với video thật |
| Bài 3.3: số trong ví dụ mạng 20 lớp đổi theo số luồng CPU, người học có thể tưởng mình làm sai | Thêm một câu giải thích ngay dưới kết quả |
| Phép đo tràn ngang trong prompt (`scrollWidth` so với `window.innerWidth`) luôn đạt khi giả lập điện thoại, vì `innerWidth` giãn theo trang | So với cỡ màn hình đã đặt. Đo lại: không trang nào tràn |

Bộ kiểm định cũng được thử ngược trên một bản sao có cài sẵn lỗi: placeholder, công thức sai cú pháp, link hỏng, ảnh thiếu, output sai, lỗi cú pháp Python, công thức attention sai, slider không phản ứng, nút Play gây lỗi, đường dẫn viết cứng, `console.error`, bảng tràn ngang. Mọi lỗi đều bị báo, riêng tràn ngang chỉ sau khi sửa phép đo ở trên.

## Kiểm tra thêm, chạy riêng ngoài `npm run verify`

- 33 trong 36 khối `no-run` có output đã chạy lại bằng PyTorch 2.15.0 (CPU), XGBoost 3.4.1, MLflow 3.19.0 và ONNX Runtime 1.32.0. 31 khối khớp output sau khi sửa bài 4.2. Hai khối lệch do máy: mạng 20 lớp của bài 3.3 (đã ghi chú trong bài) và `export.py` của bài 5.3, chỉ khác sai số làm tròn của ONNX (2e-07 so với 4e-07). Khi chạy 4 luồng, ví dụ AdamW của bài 3.3 lệch ở chữ số cuối.
- Kết luận rút từ một lần huấn luyện mới được thử nhiều seed ở bài 4.2; các ví dụ PyTorch khác chỉ được chạy lại với đúng seed trong bài.
- Ba khối không có output: `serve.py` (bài 5.3) đã chạy trong Docker; khối vẽ EDA (bài 0.3) chạy không lỗi; ví dụ "Cách viết làm sập máy" (bài 0.1) cố ý không chạy.
- `Dockerfile` bài 5.3: build được, `/healthz` và `/predict` trả đúng như trong bài, đầu vào sai trả 422, không chạy bằng root. Image nền có thêm chứng chỉ của mạng nơi kiểm tra.
- Nút Chạy: đã bấm cả 157 khối trong Chromium với Pyodide 314.0.8 tải từ jsDelivr. 156 khối khớp kết quả mong đợi. Khối còn lại, gradient boosting tự viết của bài 2.4, lệch từ chữ số thứ hai ở vài dòng vì các cách chia hòa nhau; bài đã ghi chú.
- Video: 67 trong 77 video có YouTube ID, ID nào cũng trả về 200 từ oEmbed và đúng tiêu đề, đúng kênh.

## Chưa kiểm tra được

- 10 video vẫn dùng link tìm kiếm: phần lớn là bài giảng Stanford và PyCon không cho nhúng, còn lại là video chưa tìm được bản khớp.
- Workflow CI mẫu của bài 5.2 mới qua `actionlint`, chưa chạy trên GitHub. Phần DVC không chạy lại trong phase này.
- Deploy thật lên GitHub Pages: chưa có, vì chưa merge vào `main`.
- Chỉ thử trên Chromium, chưa thử Safari và Firefox.
