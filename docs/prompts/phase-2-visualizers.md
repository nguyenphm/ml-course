# PHASE 2: XÂY DỰNG 7 INTERACTIVE VISUALIZERS & TRANG PLAYGROUND

## BỐI CẢNH
Đọc file `PROGRESS.md`, `src/data/curriculum.json` và `src/components/lesson/VisualizerSlot.tsx` để nắm kiến trúc hiện tại.
Trong phiên này, bạn **CHỈ thực hiện Phase 2**: tự code hoàn chỉnh 7 bộ mô phỏng tương tác mượt mà bằng React + TypeScript + HTML5 Canvas / SVG (tuyệt đối không dùng ảnh tĩnh thay thế) và đấu nối chúng vào `VisualizerSlot.tsx` + trang `/playground`.

## YÊU CẦU CHUNG CHO MỌI VISUALIZER
- Chạy mượt 60fps trên trình duyệt (dùng `requestAnimationFrame` hoặc memoization hợp lý, xử lý `devicePixelRatio` cho Canvas sắc nét trên màn Retina).
- Giao diện đồng bộ Dark/Light mode của ứng dụng, không bị vỡ layout trên Mobile (390px) lẫn Desktop (1440px).
- Có sẵn các preset mẫu (ví dụ nút "Reset", "Preset: Saddle Point", "Preset: Overfitting"...) để người học bấm thử ngay, kèm chú thích trực quan giải thích điều đang xảy ra theo thời gian thực.

## DANH SÁCH 7 VISUALIZERS BẮT BUỘC (`src/components/visualizers/`)
1. **`LinearTransformLab.tsx` (Linear Transformation & Eigenvector Lab):**
   - Lưới tọa độ 2D cho phép kéo trực tiếp đầu mút 2 vector cơ sở $\hat{i}, \hat{j}$ (hoặc nhập trực tiếp ma trận $2\times2$).
   - Hiển thị animation biến đổi lưới, diện tích hình bình hành đơn vị ($\det(A)$), và tự động tính/vẽ các **Eigenvector** thực (giữ nguyên phương) kèm giá trị **Eigenvalue** ($\lambda_1, \lambda_2$).
2. **`ProbabilityMleMapLab.tsx` (Probability & MLE/MAP Playground):**
   - Chọn phân phối (Gaussian hoặc Bernoulli/Beta), nút "Sample +1 / +10 điểm dữ liệu".
   - Hiển thị đồng thời: đường cong Log-Likelihood (MLE), Prior (chỉnh được độ mạnh prior), và Posterior (MAP) cập nhật real-time khi số mẫu $N$ tăng dần.
3. **`OptimizerArena.tsx` (Gradient Descent & Optimizer Arena):**
   - Vẽ contour plot 2D của 3 bề mặt loss tùy chọn: Convex Bowl, Saddle Point, và Rosenbrock Valley.
   - Cho phép click đặt điểm khởi tạo bất kỳ, chỉnh Learning Rate ($\eta$), bấm Play/Pause/Step để xem **SGD, Momentum, RMSProp, và Adam** cùng chạy đua và vẽ quỹ đạo + biểu đồ Loss theo iteration.
4. **`DecisionBoundarySandbox.tsx` (Decision Boundary & Overfitting Sandbox):**
   - Click chuột trái/phải để thêm điểm dữ liệu 2 lớp (hoặc chọn dataset preset: Linear, Circles, Moons, XOR).
   - Chỉnh bậc đa thức ($d = 1 \dots 8$) và hệ số Regularization L2 ($\lambda$); vẽ real-time vùng phân lớp (heatmap xác suất) + biểu đồ so sánh Train Loss vs Validation Loss.
5. **`BackpropStepper.tsx` (Backpropagation Computational Graph Stepper):**
   - Đồ thị tính toán tương tác của một mạng mini (ví dụ 2 inputs -> 2 hidden neurons với ReLU/Tanh -> 1 output -> MSE/BCE Loss).
   - Nút **"Forward Step"** và **"Backward Step"**: tô sáng từng cạnh/nút theo thứ tự topo, hiện rõ giá trị kích hoạt ở lượt đi và đạo hàm cục bộ $\times$ upstream gradient ($\frac{\partial L}{\partial w}$) ở lượt về.
6. **`SelfAttentionLab.tsx` (Self-Attention & Q/K/V Visualizer):**
   - Cho chọn 3 câu mẫu (có tính mơ hồ ngữ nghĩa như *"Con mèo không ăn cá vì nó quá no"*).
   - Hover hoặc click vào từng token để thấy đường nối cường độ attention, heatmap ma trận $QK^T / \sqrt{d_k}$, thanh chỉnh Temperature ($\tau$) và phân phối xác suất sau Softmax (kèm nút bật/tắt Causal Mask của Decoder).
7. **`ServingMemoryCalc.tsx` (LLM / ML Serving Memory & Throughput Calculator):**
   - Thanh trượt chỉnh: Số tham số (1B – 70B), Precision (FP32 / FP16 / INT8 / INT4), Context Length, Batch Size, số Layers/Heads (có preset sẵn cho Llama-8B, Qwen-14B, Llama-70B).
   - Biểu đồ thanh chồng (stacked bar) phân tách rõ VRAM cho **Model Weights + KV-Cache + Activations**, so sánh tự động với ngưỡng các GPU phổ biến (RTX 3090/4090 24GB, A100 80GB, H100 80GB) và cảnh báo OOM.

## TIÊU CHÍ HOÀN THÀNH PHASE 2
- Đấu nối đủ 7 visualizer vào `VisualizerSlot.tsx` và trang `/playground` (có tab/filter chọn từng visualizer).
- Chạy `npx tsc --noEmit` và `npm run build` -> 0 lỗi.
- Cập nhật `PROGRESS.md` (Phase 2 = DONE) và dừng lại chờ lệnh sang Phase 3.
